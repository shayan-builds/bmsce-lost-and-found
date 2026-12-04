-- Reviewable SQL migration for Workflow 4 (Admin Claim Approval) concurrency
-- and eligibility enforcement.
-- Do NOT execute against the shared database without project lead review and approval.
--
-- Prerequisites:
--   1. public.is_admin() must already exist in the database.
--   2. supabase/item_report_verification.sql must be applied (items.verification_status).
--   3. public.claims(id uuid, item_id uuid, claimant_id uuid, status text) must exist.
--
-- Read-Only Preflight Query (run before applying this migration):
--   SELECT item_id, COUNT(*) AS approved_count, ARRAY_AGG(id ORDER BY id) AS claim_ids
--   FROM public.claims
--   WHERE status = 'approved'
--   GROUP BY item_id
--   HAVING COUNT(*) > 1;
--
--   If this query returns any rows, STOP and resolve the duplicate approved claims
--   manually with an administrator before applying this migration. Do NOT
--   automatically delete or modify claim records.

BEGIN;

-- Preflight guard: stop migration immediately if duplicate approved claims exist.
-- Does not modify or delete any claim rows.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM public.claims
     WHERE status = 'approved'
     GROUP BY item_id
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Migration aborted: duplicate approved claims exist in public.claims. Run the read-only preflight query and resolve duplicates manually before retrying.'
      USING ERRCODE = 'P0001';
  END IF;
END
$$;

-- Enforce at most one approved claim per item_id so concurrent approvals cannot
-- create multiple approved claims for the same item.
CREATE UNIQUE INDEX IF NOT EXISTS claims_one_approved_per_item_idx
  ON public.claims (item_id)
  WHERE status = 'approved';

CREATE OR REPLACE FUNCTION public.approve_claim(
  p_claim_id uuid
)
RETURNS TABLE (
  id uuid,
  item_id uuid,
  status text,
  rejection_reason text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_item_id uuid;
  v_item_status text;
  v_verification_status text;
  v_claim_id uuid;
  v_claim_item_id uuid;
  v_claim_status text;
  v_rejection_reason text;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can approve claims.'
      USING ERRCODE = '42501';
  END IF;

  -- Resolve item_id first so we can lock public.items before public.claims,
  -- matching complete_vault_checkout's lock order to prevent deadlocks.
  SELECT c.item_id
    INTO v_item_id
    FROM public.claims AS c
   WHERE c.id = p_claim_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Claim not found.'
      USING ERRCODE = 'P0002';
  END IF;

  -- Lock the item row first.
  SELECT i.status, i.verification_status
    INTO v_item_status, v_verification_status
    FROM public.items AS i
   WHERE i.id = v_item_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Associated item not found.'
      USING ERRCODE = 'P0002';
  END IF;

  -- Lock the claim row second.
  SELECT c.id, c.item_id, c.status, c.rejection_reason
    INTO v_claim_id, v_claim_item_id, v_claim_status, v_rejection_reason
    FROM public.claims AS c
   WHERE c.id = p_claim_id
   FOR UPDATE;

  IF NOT FOUND OR v_claim_item_id IS DISTINCT FROM v_item_id THEN
    RAISE EXCEPTION 'Claim record changed concurrently; please refresh and try again.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Accept only claims whose current persisted status is 'pending'.
  IF v_claim_status IS DISTINCT FROM 'pending' THEN
    RAISE EXCEPTION 'Only pending claims can be approved (current status: %).', v_claim_status
      USING ERRCODE = 'P0001';
  END IF;

  -- Enforce Shayan's item eligibility rules.
  IF v_item_status NOT IN ('Found', 'In Vault') THEN
    RAISE EXCEPTION 'Claims can only be approved for items with status Found or In Vault (current status: %).', v_item_status
      USING ERRCODE = 'P0001';
  END IF;

  IF v_verification_status IS DISTINCT FROM 'approved' THEN
    RAISE EXCEPTION 'Claims can only be approved after the item report is verified (verification_status: %).', v_verification_status
      USING ERRCODE = 'P0001';
  END IF;

  -- Ensure no other claim for this item is already approved.
  IF EXISTS (
    SELECT 1
      FROM public.claims AS c
     WHERE c.item_id = v_item_id
       AND c.status = 'approved'
       AND c.id <> p_claim_id
  ) THEN
    RAISE EXCEPTION 'Another claim is already approved for this item.'
      USING ERRCODE = '23505';
  END IF;

  -- Change only the claim status to 'approved' and clear any prior rejection_reason
  -- (preserving merged approval behavior without altering items.status).
  UPDATE public.claims AS c
     SET status = 'approved',
         rejection_reason = NULL
   WHERE c.id = p_claim_id
     AND c.status = 'pending'
  RETURNING c.id, c.item_id, c.status, c.rejection_reason
    INTO v_claim_id, v_claim_item_id, v_claim_status, v_rejection_reason;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Claim is no longer pending and could not be approved.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN QUERY
  SELECT v_claim_id, v_claim_item_id, v_claim_status, v_rejection_reason;
END;
$$;

ALTER FUNCTION public.approve_claim(uuid) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.approve_claim(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_claim(uuid) TO authenticated;

COMMIT;
