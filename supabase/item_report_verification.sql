-- Admin Item Report Verification migration.
-- This documents the migration already applied to the Supabase database.

BEGIN;

ALTER TABLE public.items
  ADD COLUMN IF NOT EXISTS verification_status text NOT NULL DEFAULT 'pending';

ALTER TABLE public.items
  ADD CONSTRAINT items_verification_status_check
  CHECK (verification_status IN ('pending', 'approved', 'rejected'));

GRANT SELECT (verification_status)
  ON TABLE public.items TO authenticated;

GRANT UPDATE (verification_status)
  ON TABLE public.items TO authenticated;

CREATE POLICY items_select_admin
  ON public.items
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS items_select_visible ON public.items;

CREATE POLICY items_select_visible
  ON public.items
  FOR SELECT
  TO authenticated
  USING (
    status IN ('Lost', 'Found', 'In Vault', 'Claimed')
    AND verification_status = 'approved'
  );

CREATE INDEX IF NOT EXISTS idx_items_verification_status_created_at
  ON public.items (verification_status, created_at DESC);

COMMIT;
