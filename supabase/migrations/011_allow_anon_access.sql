-- =============================================================
-- RGGHS Bangla Portal - Migration 011: Allow anon/authenticated access
--
-- The tables created by migration 009 (school_classes, student_results,
-- public_results) are new and have Supabase's default RLS enabled with NO
-- policies, so the anon key gets: "new row violates row-level security
-- policy for table ...".
--
-- This app is managed entirely through the Admin Panel using the anon key
-- (no per-user auth flow), so we add permissive policies for BOTH `anon`
-- and `authenticated` on every content table. SAFE TO RE-RUN.
-- =============================================================

DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'site_settings','notices','school_classes','student_results',
    'public_results','gallery','social_links','teachers_staff',
    'governing_body','students','result_pdfs'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      -- Enable RLS if not already (harmless) and add permissive policies.
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
      EXECUTE format('DROP POLICY IF EXISTS "app_full_access_anon" ON public.%I', t);
      EXECUTE format('DROP POLICY IF EXISTS "app_full_access_auth" ON public.%I', t);
      EXECUTE format(
        'CREATE POLICY "app_full_access_anon" ON public.%I FOR ALL TO anon USING (true) WITH CHECK (true)', t);
      EXECUTE format(
        'CREATE POLICY "app_full_access_auth" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
    END IF;
  END LOOP;
END $$;

-- Reload PostgREST's schema cache.
NOTIFY pgrst, 'reload schema';
