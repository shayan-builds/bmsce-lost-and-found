-- Workflow 8: append-only audit history for persisted report and claim events.
-- Disposal events remain omitted until that operation is persisted and its event
-- point is coordinated with the owner.
-- Vault check-in integration contract: persist items.status = 'In Vault' and
-- items.vault_location together. The item trigger below is the sole audit writer;
-- do not also insert item.vault_checked_in from the RPC.
-- Vault Checkout RPC contract: reject NULL auth.uid(), require public.is_admin(),
-- set actor_id = auth.uid(), then insert item.handed_over in the same transaction
-- as the successful state change, with only claim_id, previous_status, and new_status.
BEGIN;
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL CHECK (event_type IN (
    'item.report_submitted','item.report_approved','item.report_rejected',
    'item.vault_checked_in','item.handed_over',
    'claim.submitted','claim.approved','claim.rejected'
  )),
  entity_type text NOT NULL CHECK (entity_type IN ('item','claim')),
  entity_id text NOT NULL,
  actor_id uuid,
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  CONSTRAINT audit_logs_metadata_object CHECK (jsonb_typeof(metadata) = 'object'),
  CONSTRAINT audit_logs_handover_contract CHECK (
    event_type <> 'item.handed_over'
    OR (
      entity_type = 'item'
      AND actor_id IS NOT NULL
      AND metadata ?& ARRAY['claim_id','previous_status','new_status']
      AND metadata - ARRAY['claim_id','previous_status','new_status'] = '{}'::jsonb
      AND jsonb_typeof(metadata->'claim_id') = 'string'
      AND jsonb_typeof(metadata->'previous_status') = 'string'
      AND jsonb_typeof(metadata->'new_status') = 'string'
      AND length(metadata->>'claim_id') > 0
      AND length(metadata->>'previous_status') > 0
      AND length(metadata->>'new_status') > 0
    )
  ),
  CONSTRAINT audit_logs_vault_checkin_contract CHECK (
    event_type <> 'item.vault_checked_in'
    OR (
      entity_type = 'item'
      AND actor_id IS NOT NULL
      AND metadata ?& ARRAY['previous_status','new_status','vault_location']
      AND metadata - ARRAY['previous_status','new_status','vault_location'] = '{}'::jsonb
      AND jsonb_typeof(metadata->'previous_status') = 'string'
      AND jsonb_typeof(metadata->'new_status') = 'string'
      AND jsonb_typeof(metadata->'vault_location') IN ('object','string')
      AND length(metadata->>'previous_status') > 0
      AND length(metadata->>'new_status') > 0
    )
  )
);
CREATE INDEX IF NOT EXISTS audit_logs_occurred_at_idx ON public.audit_logs (occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_event_type_occurred_at_idx ON public.audit_logs (event_type, occurred_at DESC);
CREATE INDEX IF NOT EXISTS audit_logs_entity_idx ON public.audit_logs (entity_type, entity_id, occurred_at DESC);
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
REVOKE ALL PRIVILEGES ON TABLE public.audit_logs FROM anon, authenticated, service_role, PUBLIC;
REVOKE TRUNCATE ON TABLE public.audit_logs FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON TABLE public.audit_logs TO authenticated;
CREATE POLICY audit_logs_admin_read ON public.audit_logs FOR SELECT TO authenticated USING (public.is_admin());

-- Fail if an API role retains effective write or truncate privileges.
DO $$
BEGIN
  IF has_table_privilege('anon', 'public.audit_logs', 'INSERT')
    OR has_table_privilege('anon', 'public.audit_logs', 'SELECT')
    OR has_table_privilege('anon', 'public.audit_logs', 'UPDATE')
    OR has_table_privilege('anon', 'public.audit_logs', 'DELETE')
    OR has_table_privilege('anon', 'public.audit_logs', 'TRUNCATE')
    OR has_table_privilege('authenticated', 'public.audit_logs', 'INSERT')
    OR has_table_privilege('authenticated', 'public.audit_logs', 'UPDATE')
    OR has_table_privilege('authenticated', 'public.audit_logs', 'DELETE')
    OR has_table_privilege('authenticated', 'public.audit_logs', 'TRUNCATE')
    OR has_table_privilege('service_role', 'public.audit_logs', 'SELECT')
    OR has_table_privilege('service_role', 'public.audit_logs', 'INSERT')
    OR has_table_privilege('service_role', 'public.audit_logs', 'UPDATE')
    OR has_table_privilege('service_role', 'public.audit_logs', 'DELETE')
    OR has_table_privilege('service_role', 'public.audit_logs', 'TRUNCATE') THEN
    RAISE EXCEPTION 'audit_logs privileges are broader than the admin-read, append-only policy';
  END IF;
END;
$$;

CREATE FUNCTION public.audit_item_changes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE event_name text; old_verification text; new_verification text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('Lost','Found') THEN
      INSERT INTO public.audit_logs (event_type,entity_type,entity_id,actor_id,metadata)
      VALUES ('item.report_submitted','item',NEW.id::text,auth.uid(),
        jsonb_build_object('report_type',NEW.status));
    END IF;
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
    old_verification := lower(coalesce(OLD.verification_status,''));
    new_verification := lower(coalesce(NEW.verification_status,''));
    IF old_verification = 'pending' AND new_verification IN ('approved','rejected') THEN
      event_name := 'item.report_' || new_verification;
      INSERT INTO public.audit_logs (event_type,entity_type,entity_id,actor_id,metadata)
      VALUES (event_name,'item',NEW.id::text,auth.uid(),
        jsonb_build_object('from',old_verification,'to',new_verification));
    END IF;
  END IF;
  IF TG_OP = 'UPDATE'
    AND lower(coalesce(OLD.status,'')) <> 'in vault'
    AND lower(coalesce(NEW.status,'')) = 'in vault' THEN
    IF auth.uid() IS NULL OR NOT public.is_admin() THEN
      RAISE EXCEPTION 'Vault check-in requires an authenticated admin';
    END IF;
    IF NEW.vault_location IS NULL THEN
      RAISE EXCEPTION 'Vault check-in requires a persisted vault location';
    END IF;
    INSERT INTO public.audit_logs (event_type,entity_type,entity_id,actor_id,metadata)
    VALUES ('item.vault_checked_in','item',NEW.id::text,auth.uid(),
      jsonb_build_object(
        'previous_status',OLD.status,
        'new_status',NEW.status,
        'vault_location',to_jsonb(NEW.vault_location)
      ));
  END IF;
  RETURN NEW;
END;
$$;

CREATE FUNCTION public.audit_claim_changes()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE old_status text; new_status text; event_name text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.audit_logs (event_type,entity_type,entity_id,actor_id,metadata)
    VALUES ('claim.submitted','claim',NEW.id::text,auth.uid(),'{}'::jsonb);
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    old_status := lower(coalesce(OLD.status,''));
    new_status := lower(coalesce(NEW.status,''));
    IF old_status = 'pending' AND new_status IN ('approved','rejected') THEN
      event_name := 'claim.' || new_status;
      INSERT INTO public.audit_logs (event_type,entity_type,entity_id,actor_id,metadata)
      VALUES (event_name,'claim',NEW.id::text,auth.uid(),
        jsonb_build_object('from',old_status,'to',new_status));
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.audit_item_changes() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.audit_claim_changes() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_item_changes_trigger AFTER INSERT OR UPDATE OF verification_status, status ON public.items
FOR EACH ROW EXECUTE FUNCTION public.audit_item_changes();
CREATE TRIGGER audit_claim_changes_trigger AFTER INSERT OR UPDATE OF status ON public.claims
FOR EACH ROW EXECUTE FUNCTION public.audit_claim_changes();

CREATE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog AS $$
BEGIN RAISE EXCEPTION 'audit_logs is append-only'; END;
$$;
REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER audit_logs_no_mutation BEFORE UPDATE OR DELETE ON public.audit_logs
FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();
CREATE TRIGGER audit_logs_no_truncate BEFORE TRUNCATE ON public.audit_logs
FOR EACH STATEMENT EXECUTE FUNCTION public.prevent_audit_log_mutation();
COMMIT;
