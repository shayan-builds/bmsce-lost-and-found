-- Workflow 7: persist disposal executions and enforce authorization, eligibility,
-- claim exclusion, item state, and audit insertion in one transaction.
-- Do not apply to the shared database without the project team's migration review.

BEGIN;

CREATE TABLE public.disposal_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL UNIQUE REFERENCES public.items(id) ON DELETE RESTRICT,
  disposal_method text NOT NULL CHECK (
    disposal_method IN ('Safe Waste Disposal', 'Donation', 'Recycled')
  ),
  executed_by uuid NOT NULL,
  executed_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  status text NOT NULL DEFAULT 'disposed' CHECK (status = 'disposed')
);

CREATE INDEX disposal_records_executed_at_idx
  ON public.disposal_records (executed_at DESC);

ALTER TABLE public.disposal_records ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.disposal_records FROM anon, authenticated, service_role, PUBLIC;
REVOKE TRUNCATE ON TABLE public.disposal_records FROM PUBLIC, anon, authenticated, service_role;
CREATE POLICY disposal_records_admin_read
  ON public.disposal_records
  FOR SELECT TO authenticated
  USING (public.is_admin());
GRANT SELECT ON TABLE public.disposal_records TO authenticated;

-- Locate the event-type CHECK by its existing event values, not by assuming the
-- generated name of the inline constraint in audit_logs.sql.
DO $$
DECLARE
  matching_constraints text[];
BEGIN
  SELECT array_agg(con.conname)
    INTO matching_constraints
    FROM pg_catalog.pg_constraint AS con
   WHERE con.conrelid = 'public.audit_logs'::regclass
     AND con.contype = 'c'
     AND pg_catalog.pg_get_constraintdef(con.oid) ILIKE '%event_type%'
     AND pg_catalog.pg_get_constraintdef(con.oid) ILIKE '%item.report_submitted%'
     AND pg_catalog.pg_get_constraintdef(con.oid) ILIKE '%claim.rejected%';

  IF COALESCE(pg_catalog.cardinality(matching_constraints), 0) <> 1 THEN
    RAISE EXCEPTION 'Expected exactly one existing audit_logs event_type constraint; found %.',
      COALESCE(pg_catalog.cardinality(matching_constraints), 0);
  END IF;

  EXECUTE pg_catalog.format(
    'ALTER TABLE public.audit_logs DROP CONSTRAINT %I',
    matching_constraints[1]
  );
END;
$$;

ALTER TABLE public.audit_logs
  ADD CONSTRAINT audit_logs_event_type_check CHECK (event_type IN (
    'item.report_submitted', 'item.report_approved', 'item.report_rejected',
    'item.vault_checked_in', 'item.handed_over', 'item.disposed',
    'claim.submitted', 'claim.approved', 'claim.rejected'
  ));

ALTER TABLE public.audit_logs
  ADD CONSTRAINT audit_logs_disposal_contract CHECK (
    event_type <> 'item.disposed'
    OR (
      entity_type = 'item'
      AND actor_id IS NOT NULL
      AND metadata ?& ARRAY['disposal_record_id', 'disposal_method', 'previous_status', 'new_status']
      AND metadata - ARRAY['disposal_record_id', 'disposal_method', 'previous_status', 'new_status'] = '{}'::jsonb
      AND jsonb_typeof(metadata->'disposal_record_id') = 'string'
      AND jsonb_typeof(metadata->'disposal_method') = 'string'
      AND jsonb_typeof(metadata->'previous_status') = 'string'
      AND jsonb_typeof(metadata->'new_status') = 'string'
      AND length(metadata->>'disposal_record_id') > 0
      AND metadata->>'disposal_method' IN ('Safe Waste Disposal', 'Donation', 'Recycled')
      AND metadata->>'previous_status' = 'In Vault'
      AND metadata->>'new_status' = 'Disposed'
    )
  );

-- Claim insertion takes the same item-first lock as disposal and existing claim
-- approval/checkout RPCs. If disposal wins the lock, the resumed insert observes
-- Disposed and fails; if claim insertion wins, disposal sees the committed claim.
CREATE OR REPLACE FUNCTION public.lock_item_before_claim_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_item_status text;
BEGIN
  IF NEW.item_id IS NULL THEN
    RAISE EXCEPTION 'A claim must reference an item.' USING ERRCODE = '23502';
  END IF;

  SELECT i.status
    INTO v_item_status
    FROM public.items AS i
   WHERE i.id = NEW.item_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'The item for this claim does not exist.' USING ERRCODE = '23503';
  END IF;

  IF v_item_status = 'Disposed' THEN
    RAISE EXCEPTION 'A claim cannot be submitted for a disposed item.' USING ERRCODE = 'P0001';
  END IF;

  RETURN NEW;
END;
$$;

ALTER FUNCTION public.lock_item_before_claim_insert() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.lock_item_before_claim_insert() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS claims_lock_item_before_insert ON public.claims;
CREATE TRIGGER claims_lock_item_before_insert
  BEFORE INSERT ON public.claims
  FOR EACH ROW EXECUTE FUNCTION public.lock_item_before_claim_insert();

CREATE OR REPLACE FUNCTION public.get_disposal_schedule()
RETURNS TABLE (
  disposal_record_id uuid,
  item_id uuid,
  item_title text,
  category text,
  category_code text,
  reported_at timestamptz,
  deadline timestamptz,
  is_perishable boolean,
  status text,
  disposal_method text,
  executed_by uuid,
  executed_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;
  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can view the disposal schedule.' USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    NULL::uuid,
    i.id,
    i.title,
    i.category,
    i.category_code,
    i.created_at,
    i.disposal_deadline,
    i.is_perishable,
    CASE
      WHEN i.disposal_deadline IS NOT NULL AND i.disposal_deadline < pg_catalog.clock_timestamp() THEN 'overdue'
      WHEN i.disposal_deadline IS NOT NULL AND i.disposal_deadline <= pg_catalog.clock_timestamp() + interval '6 hours' THEN 'approaching'
      ELSE 'active'
    END,
    NULL::text,
    NULL::uuid,
    NULL::timestamptz
  FROM public.items AS i
  WHERE i.status = 'In Vault'
    AND (i.is_perishable OR i.disposal_deadline IS NOT NULL)

  UNION ALL

  SELECT
    d.id,
    i.id,
    i.title,
    i.category,
    i.category_code,
    i.created_at,
    i.disposal_deadline,
    i.is_perishable,
    d.status,
    d.disposal_method,
    d.executed_by,
    d.executed_at
  FROM public.disposal_records AS d
  JOIN public.items AS i ON i.id = d.item_id

  ORDER BY 7 NULLS LAST;
END;
$$;

ALTER FUNCTION public.get_disposal_schedule() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.get_disposal_schedule() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_disposal_schedule() TO authenticated;

CREATE OR REPLACE FUNCTION public.execute_item_disposal(
  p_item_id uuid,
  p_disposal_method text
)
RETURNS TABLE (
  disposal_record_id uuid,
  item_id uuid,
  disposal_method text,
  executed_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_item_status text;
  v_disposal_id uuid;
  v_executed_at timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.' USING ERRCODE = '42501';
  END IF;
  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can execute disposal.' USING ERRCODE = '42501';
  END IF;
  IF p_item_id IS NULL THEN
    RAISE EXCEPTION 'An item is required for disposal.' USING ERRCODE = 'P0001';
  END IF;
  IF p_disposal_method IS NULL OR p_disposal_method NOT IN ('Safe Waste Disposal', 'Donation', 'Recycled') THEN
    RAISE EXCEPTION 'A valid disposal method is required.' USING ERRCODE = 'P0001';
  END IF;

  SELECT i.status
    INTO v_item_status
    FROM public.items AS i
   WHERE i.id = p_item_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item not found.' USING ERRCODE = 'P0002';
  END IF;
  IF v_item_status IS DISTINCT FROM 'In Vault' THEN
    RAISE EXCEPTION 'Item status must be exactly In Vault to execute disposal (current status: %).', v_item_status
      USING ERRCODE = 'P0001';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.claims AS c
     WHERE c.item_id = p_item_id
       AND c.status IS DISTINCT FROM 'rejected'
  ) THEN
    RAISE EXCEPTION 'Disposal blocked: an associated claim is not rejected.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.disposal_records (item_id, disposal_method, executed_by, executed_at, status)
  VALUES (p_item_id, p_disposal_method, v_caller_id, v_executed_at, 'disposed')
  RETURNING id INTO v_disposal_id;

  UPDATE public.items AS i
     SET status = 'Disposed'
   WHERE i.id = p_item_id
     AND i.status = 'In Vault';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item is no longer eligible for disposal.' USING ERRCODE = 'P0001';
  END IF;

  INSERT INTO public.audit_logs (event_type, entity_type, entity_id, actor_id, metadata)
  VALUES (
    'item.disposed',
    'item',
    p_item_id::text,
    v_caller_id,
    pg_catalog.jsonb_build_object(
      'disposal_record_id', v_disposal_id::text,
      'disposal_method', p_disposal_method,
      'previous_status', 'In Vault',
      'new_status', 'Disposed'
    )
  );

  RETURN QUERY SELECT v_disposal_id, p_item_id, p_disposal_method, v_executed_at;
END;
$$;

ALTER FUNCTION public.execute_item_disposal(uuid, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.execute_item_disposal(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.execute_item_disposal(uuid, text) TO authenticated;

COMMIT;
