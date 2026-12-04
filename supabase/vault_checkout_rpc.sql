-- Reviewable SQL migration for Workflow 6 (Vault Management) checkout enforcement.
-- Do NOT execute against the shared database without project lead review and approval.
--
-- Prerequisites:
--   1. public.is_admin() must already exist in the database.
--   2. supabase/claim_approval_rpc.sql must be applied (claims_one_approved_per_item_idx).
--   3. supabase/audit_logs.sql (from Workflow 8) must be applied before or with
--      this migration so public.audit_logs exists with the item.handed_over contract.
--   4. public.claims(id uuid, item_id uuid, claimant_id uuid, status text) must exist.
--
-- SECURITY DEFINER Ownership & Privilege Model:
--   - Both RPC functions use SECURITY DEFINER with SET search_path = ''.
--   - Trusted owner: `postgres` (the standard Supabase database owner role).
--   - EXECUTE is revoked from PUBLIC and granted only to `authenticated`.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_approved_claim_for_vault_item(
  p_item_id uuid
)
RETURNS TABLE (
  approved_count integer,
  claim_id uuid,
  item_id uuid,
  claimant_id uuid,
  claimant_name text,
  claimant_email text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_count integer;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can inspect vault checkout claims.'
      USING ERRCODE = '42501';
  END IF;

  SELECT COUNT(*)::integer
    INTO v_count
    FROM public.claims AS c
   WHERE c.item_id = p_item_id
     AND c.status = 'approved';

  IF v_count <> 1 THEN
    RETURN QUERY
    SELECT
      v_count,
      NULL::uuid,
      p_item_id,
      NULL::uuid,
      NULL::text,
      NULL::text;
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    v_count,
    c.id,
    c.item_id,
    c.claimant_id,
    p.full_name,
    p.email
  FROM public.claims AS c
  LEFT JOIN public.profiles AS p
    ON p.user_id = c.claimant_id
  WHERE c.item_id = p_item_id
    AND c.status = 'approved'
  LIMIT 1;
END;
$$;

ALTER FUNCTION public.get_approved_claim_for_vault_item(uuid) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.get_approved_claim_for_vault_item(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_approved_claim_for_vault_item(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.complete_vault_checkout(
  p_item_id uuid,
  p_claimant_id uuid,
  p_confirmed boolean
)
RETURNS TABLE (
  item_id uuid,
  claim_id uuid,
  claimant_id uuid,
  status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_item_status text;
  v_approved_count integer;
  v_claim_id uuid;
  v_claim_item_id uuid;
  v_claim_claimant_id uuid;
BEGIN
  -- 5. Require a non-NULL authenticated administrator and explicit confirmation.
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can complete vault checkout.'
      USING ERRCODE = '42501';
  END IF;

  IF p_confirmed IS NOT TRUE THEN
    RAISE EXCEPTION 'Explicit handover confirmation is required before completing checkout.'
      USING ERRCODE = 'P0001';
  END IF;

  -- 1. Lock the item row and verify it exists and is currently 'In Vault'.
  SELECT i.status
    INTO v_item_status
    FROM public.items AS i
   WHERE i.id = p_item_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Checkout blocked: item not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_item_status IS DISTINCT FROM 'In Vault' THEN
    RAISE EXCEPTION 'Checkout blocked: item status must be In Vault (current status: %).', v_item_status
      USING ERRCODE = 'P0001';
  END IF;

  -- 2. Verify exactly one persisted approved claim exists for this item.
  SELECT COUNT(*)::integer
    INTO v_approved_count
    FROM public.claims AS c
   WHERE c.item_id = p_item_id
     AND c.status = 'approved';

  IF v_approved_count = 0 THEN
    RAISE EXCEPTION 'Checkout blocked: no approved claim exists for this item.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_approved_count > 1 THEN
    RAISE EXCEPTION 'Checkout blocked: multiple approved claims exist for this item.'
      USING ERRCODE = 'P0001';
  END IF;

  -- 3 & 4. Lock and verify the approved claim's item_id and claimant_id match.
  SELECT c.id, c.item_id, c.claimant_id
    INTO v_claim_id, v_claim_item_id, v_claim_claimant_id
    FROM public.claims AS c
   WHERE c.item_id = p_item_id
     AND c.status = 'approved'
   FOR UPDATE;

  IF v_claim_item_id IS DISTINCT FROM p_item_id THEN
    RAISE EXCEPTION 'Checkout blocked: approved claim does not match the selected item.'
      USING ERRCODE = 'P0001';
  END IF;

  IF v_claim_claimant_id IS NULL OR p_claimant_id IS NULL OR v_claim_claimant_id IS DISTINCT FROM p_claimant_id THEN
    RAISE EXCEPTION 'Checkout blocked: claimant does not match the approved claim.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Update ONLY items.status from 'In Vault' to 'Claimed'.
  UPDATE public.items AS i
     SET status = 'Claimed'
   WHERE i.id = p_item_id
     AND i.status = 'In Vault';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Checkout blocked: item is no longer in the vault.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Insert item.handed_over in the same transaction; errors propagate to roll back.
  -- Omit occurred_at so the database default (clock_timestamp()) generates it.
  INSERT INTO public.audit_logs (
    event_type,
    entity_type,
    entity_id,
    actor_id,
    metadata
  ) VALUES (
    'item.handed_over',
    'item',
    p_item_id::text,
    v_caller_id,
    pg_catalog.jsonb_build_object(
      'claim_id', v_claim_id::text,
      'previous_status', 'In Vault',
      'new_status', 'Claimed'
    )
  );

  RETURN QUERY
  SELECT p_item_id, v_claim_id, v_claim_claimant_id, 'Claimed'::text;
END;
$$;

ALTER FUNCTION public.complete_vault_checkout(uuid, uuid, boolean) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.complete_vault_checkout(uuid, uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.complete_vault_checkout(uuid, uuid, boolean) TO authenticated;

COMMIT;
