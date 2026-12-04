-- Reviewable SQL migration for Workflow 5 (Image Storage).
-- Do NOT execute against the shared database without project lead review and approval.
--
-- Prerequisites:
--   - public.is_admin() must already exist in the database.
--   - supabase/item_report_verification.sql must be applied (verification_status column).

BEGIN;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'item-images',
  'item-images',
  false,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Uploaders can insert images only inside their own auth.uid() folder.
DROP POLICY IF EXISTS item_images_insert_own ON storage.objects;
CREATE POLICY item_images_insert_own
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'item-images'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can read (sign URLs for) images they uploaded, images on
-- approved visible items, or any item image if they are an admin.
DROP POLICY IF EXISTS item_images_select_authorized ON storage.objects;
CREATE POLICY item_images_select_authorized
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'item-images'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR COALESCE(public.is_admin(), false)
      OR EXISTS (
        SELECT 1
          FROM public.items AS i
         WHERE i.image_path = name
           AND i.status IN ('Lost', 'Found', 'In Vault', 'Claimed')
           AND i.verification_status = 'approved'
      )
    )
  );

COMMIT;
