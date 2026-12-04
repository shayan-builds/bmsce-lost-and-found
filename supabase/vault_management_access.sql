-- Reviewable SQL migration for Workflow 6 (Vault Management) read and write RPCs.
-- Do NOT execute against the shared database without project lead review and approval.
--
-- Verified live database context:
--   - `public.items` has an admin UPDATE policy (`Admins can update items`) using
--     `public.is_admin()`, and no broader student UPDATE policy.
--   - Authenticated column-level UPDATE grants on `public.items` cover only
--     `verification_status`, and authenticated SELECT grants exclude
--     `vault_location` and `updated_at`.
--   - Rather than granting broad direct UPDATE/SELECT on `status`, `tone`,
--     `vault_location`, and `updated_at` to `authenticated`, this migration
--     provides narrowly scoped, admin-authorized SECURITY DEFINER RPCs.
--   - `public.is_admin()` already exists; do not create a duplicate.

BEGIN;

CREATE OR REPLACE FUNCTION public.get_vault_items()
RETURNS TABLE (
  id uuid,
  title text,
  category text,
  category_code text,
  description text,
  location text,
  location_id text,
  floor text,
  parent_block text,
  status text,
  tone text,
  image_path text,
  is_perishable boolean,
  disposal_deadline timestamptz,
  created_at timestamptz,
  vault_location text,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can view vault inventory.'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  SELECT
    i.id,
    i.title,
    i.category,
    i.category_code,
    i.description,
    i.location,
    i.location_id,
    i.floor,
    i.parent_block,
    i.status,
    i.tone,
    i.image_path,
    i.is_perishable,
    i.disposal_deadline,
    i.created_at,
    i.vault_location,
    i.updated_at
  FROM public.items AS i
  WHERE i.status IN ('In Vault', 'Found', 'Lost', 'Claimed')
  ORDER BY i.created_at DESC;
END;
$$;

ALTER FUNCTION public.get_vault_items() OWNER TO postgres;
REVOKE ALL ON FUNCTION public.get_vault_items() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_vault_items() TO authenticated;

CREATE OR REPLACE FUNCTION public.assign_item_to_vault(
  p_item_id uuid,
  p_vault_id text,
  p_shelf text,
  p_bin text,
  p_staff_name text
)
RETURNS TABLE (
  id uuid,
  title text,
  category text,
  category_code text,
  description text,
  location text,
  location_id text,
  floor text,
  parent_block text,
  status text,
  tone text,
  image_path text,
  is_perishable boolean,
  disposal_deadline timestamptz,
  created_at timestamptz,
  vault_location text,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id uuid := auth.uid();
  v_clean_vault_id text := pg_catalog.btrim(COALESCE(p_vault_id, ''));
  v_clean_shelf text := pg_catalog.btrim(COALESCE(p_shelf, ''));
  v_clean_bin text := pg_catalog.btrim(COALESCE(p_bin, ''));
  v_clean_staff text := COALESCE(NULLIF(pg_catalog.btrim(COALESCE(p_staff_name, '')), ''), 'Campus Security');
  v_current_status text;
  v_existing_vault_raw text;
  v_existing_json jsonb;
  v_qr_code text;
  v_checked_in_date text;
  v_checked_in_by text;
  v_new_vault_location text;
BEGIN
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required.'
      USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(public.is_admin(), false) THEN
    RAISE EXCEPTION 'Only authorized administrators can assign vault storage.'
      USING ERRCODE = '42501';
  END IF;

  IF p_item_id IS NULL OR v_clean_vault_id = '' OR v_clean_shelf = '' OR v_clean_bin = '' THEN
    RAISE EXCEPTION 'Item, vault unit, shelf, and bin are all required.'
      USING ERRCODE = 'P0001';
  END IF;

  -- Lock the target item row and verify its current status inside the database.
  SELECT i.status, i.vault_location
    INTO v_current_status, v_existing_vault_raw
    FROM public.items AS i
   WHERE i.id = p_item_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item not found.'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_current_status NOT IN ('Lost', 'Found', 'In Vault') THEN
    RAISE EXCEPTION 'Only Lost, Found, or In Vault items can be assigned to vault storage (current status: %).', v_current_status
      USING ERRCODE = 'P0001';
  END IF;

  -- Preserve existing check-in metadata when updating a vaulted item's location.
  v_qr_code := 'QR-' || p_item_id::text || '-VAULT';
  v_checked_in_date := to_char(pg_catalog.now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_checked_in_by := v_clean_staff;

  IF v_existing_vault_raw IS NOT NULL AND pg_catalog.btrim(v_existing_vault_raw) LIKE '{%' THEN
    BEGIN
      v_existing_json := v_existing_vault_raw::jsonb;
      IF COALESCE(v_existing_json->>'qrCode', '') <> '' THEN
        v_qr_code := v_existing_json->>'qrCode';
      END IF;
      IF COALESCE(v_existing_json->>'checkedInDate', '') <> '' THEN
        v_checked_in_date := v_existing_json->>'checkedInDate';
      END IF;
      IF COALESCE(v_existing_json->>'checkedInBy', '') <> '' THEN
        v_checked_in_by := v_existing_json->>'checkedInBy';
      END IF;
    EXCEPTION
      WHEN invalid_text_representation THEN
        -- Ignore malformed legacy vault_location text and generate fresh metadata.
        NULL;
    END;
  END IF;

  v_new_vault_location := pg_catalog.jsonb_build_object(
    'vaultId', v_clean_vault_id,
    'shelf', v_clean_shelf,
    'bin', v_clean_bin,
    'qrCode', v_qr_code,
    'checkedInDate', v_checked_in_date,
    'checkedInBy', v_checked_in_by
  )::text;

  UPDATE public.items AS i
     SET status = 'In Vault',
         tone = 'blue',
         vault_location = v_new_vault_location,
         updated_at = pg_catalog.now()
   WHERE i.id = p_item_id
     AND i.status IN ('Lost', 'Found', 'In Vault');

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item is no longer eligible for vault storage.'
      USING ERRCODE = 'P0001';
  END IF;

  RETURN QUERY
  SELECT
    i.id,
    i.title,
    i.category,
    i.category_code,
    i.description,
    i.location,
    i.location_id,
    i.floor,
    i.parent_block,
    i.status,
    i.tone,
    i.image_path,
    i.is_perishable,
    i.disposal_deadline,
    i.created_at,
    i.vault_location,
    i.updated_at
  FROM public.items AS i
  WHERE i.id = p_item_id;
END;
$$;

ALTER FUNCTION public.assign_item_to_vault(uuid, text, text, text, text) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.assign_item_to_vault(uuid, text, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.assign_item_to_vault(uuid, text, text, text, text) TO authenticated;

COMMIT;
