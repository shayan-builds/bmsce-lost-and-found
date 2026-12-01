-- Review the current policies before running this script:
-- SELECT policyname, cmd, roles, qual, with_check
-- FROM pg_policies
-- WHERE schemaname = 'public' AND tablename = 'profiles'
-- ORDER BY policyname;
--
-- This app only reads the signed-in user's profile. It does not insert profiles
-- from the browser. Any profile creation trigger should remain server-side and
-- must set role safely (for example, default to 'student').

BEGIN;

-- The browser needs schema visibility and read access to only these fields.
GRANT USAGE ON SCHEMA public TO authenticated;

-- Remove table and per-column grants for browser roles before granting the
-- precise read set. RESTRICT makes unexpected dependent grants stop the script.
REVOKE ALL PRIVILEGES ON TABLE public.profiles
  FROM authenticated, anon, PUBLIC RESTRICT;

DO $$
DECLARE
  profile_column record;
BEGIN
  FOR profile_column IN
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles'
  LOOP
    EXECUTE format(
      'REVOKE ALL PRIVILEGES (%I) ON TABLE public.profiles FROM authenticated, anon, PUBLIC RESTRICT',
      profile_column.column_name
    );
  END LOOP;
END
$$;

GRANT SELECT (user_id, full_name, email, role)
  ON TABLE public.profiles TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- An ALL policy also applies to SELECT and could widen this policy's access.
-- Stop for manual review instead of silently removing unrelated write policy.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND cmd = 'ALL'
  ) THEN
    RAISE EXCEPTION 'profiles has an ALL policy. Review it and replace or remove it before applying the own-profile SELECT policy.';
  END IF;
END
$$;

-- Remove duplicate or conflicting SELECT policies; permissive policies combine
-- with OR, so leaving a broad SELECT policy would defeat own-row isolation.
DO $$
DECLARE
  profile_policy record;
BEGIN
  FOR profile_policy IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND cmd = 'SELECT'
  LOOP
    EXECUTE format('DROP POLICY %I ON public.profiles', profile_policy.policyname);
  END LOOP;
END
$$;

CREATE POLICY profiles_select_own
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

COMMIT;
