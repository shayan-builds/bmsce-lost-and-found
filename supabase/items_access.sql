-- Final reviewable SQL migration for Workflow 1 (student item browsing).
-- Confirmed schema facts:
--   - public.items.status is text NOT NULL DEFAULT 'pending'::text
--   - No CHECK constraints exist on public.items
--   - RLS is enabled on public.items
--   - Existing broad SELECT policy: "Authenticated users can browse items" (qual = true)

BEGIN;

-- Ensure the authenticated role can resolve objects in public.
GRANT USAGE ON SCHEMA public TO authenticated;

-- Clear only SELECT privileges for browser roles before applying the exact
-- column-scoped SELECT grant. Unrelated privileges (e.g., REFERENCES, INSERT,
-- UPDATE, DELETE) are left untouched.
REVOKE SELECT ON TABLE public.items
  FROM authenticated, anon, PUBLIC;

-- Grant SELECT only on non-sensitive columns required for student item browsing.
-- Excluded: reporter_id, serial_number, vault_location, updated_at.
GRANT SELECT (
  id,
  title,
  category,
  category_code,
  description,
  location,
  location_id,
  floor,
  parent_block,
  status,
  tone,
  image_path,
  is_perishable,
  disposal_deadline,
  created_at
) ON TABLE public.items TO authenticated;

ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;

-- Targeted removal of the broad SELECT policy only.
-- Preserves all other SELECT, INSERT, UPDATE, and DELETE policies.
DROP POLICY IF EXISTS "Authenticated users can browse items" ON public.items;

-- 1. Signed-in users can browse student-visible item statuses only
--    (allows Lost, Found, In Vault, Claimed; excludes pending and Disposed).
CREATE POLICY items_select_visible
  ON public.items
  FOR SELECT
  TO authenticated
  USING (status IN ('Lost', 'Found', 'In Vault', 'Claimed'));

-- 2. Reporters retain read access to their own submitted rows (including pending).
CREATE POLICY items_select_own
  ON public.items
  FOR SELECT
  TO authenticated
  USING (auth.uid() = reporter_id);

COMMIT;
