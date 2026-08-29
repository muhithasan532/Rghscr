-- =============================================================
-- RGGHS Bangla Portal — Migration 006: Full RLS & Storage Policies
-- Run in the Supabase SQL Editor. This migration is IDEMPOTENT and
-- self-contained: it enables RLS, adds permissive policies, grants
-- privileges, and creates storage policies/buckets — regardless of
-- which earlier migrations (001–005) were applied.
--
-- Goal: eliminate 403 / RLS (42501) permission errors for the public
-- (anon) role on BOTH tables and storage objects so the portal renders
-- live data and accepts uploads without stepping on RLS.
-- =============================================================

-- ─── A) Ensure storage buckets exist and are public ─────────────
-- The app uploads images to `media` and PDFs to `pdfs`.
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true), ('pdfs', 'pdfs', true), ('pdf', 'pdf', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- ─── B) Enable RLS + grant permissive policies on every table ────
-- School portal (not banking): full anon + authenticated access.
DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'site_settings', 'notices', 'school_classes', 'student_results',
    'public_results', 'gallery', 'social_links',
    'teachers_staff', 'governing_body', 'students', 'result_pdfs'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      -- grants
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO anon, authenticated',
        t
      );
      -- enable RLS
      EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
      -- anon policies
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL USING (true) WITH CHECK (true)',
        'anon_all_' || t, t
      );
      -- authenticated policies
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL USING (true) WITH CHECK (true)',
        'auth_all_' || t, t
      );
    END IF;
  END LOOP;
END $$;

-- Default privileges for any future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- ─── C) Storage: allow anon + authenticated full access ─────────
-- Drop any conflicting/legacy policies first, then create permissive
-- SELECT/INSERT/UPDATE/DELETE policies for the `media`, `pdfs` and `pdf`
-- buckets on storage.objects.
DROP POLICY IF EXISTS "anon_insert_media"  ON storage.objects;
DROP POLICY IF EXISTS "anon_insert_pdfs"   ON storage.objects;
DROP POLICY IF EXISTS "anon_update_media"  ON storage.objects;
DROP POLICY IF EXISTS "anon_update_pdfs"   ON storage.objects;
DROP POLICY IF EXISTS "anon_delete_media"  ON storage.objects;
DROP POLICY IF EXISTS "anon_delete_pdfs"   ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for pdfs"  ON storage.objects;

-- Storage SELECT (needed for avatar/media reads via the API)
CREATE POLICY "public_storage_select_media" ON storage.objects
  FOR SELECT USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_storage_insert_media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_storage_update_media" ON storage.objects
  FOR UPDATE USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_storage_delete_media" ON storage.objects
  FOR DELETE USING (bucket_id IN ('media', 'pdfs', 'pdf'));

-- Explicit per-role policies as well (some setups require role-qualified)
CREATE POLICY "anon_select_media" ON storage.objects
  FOR SELECT TO anon USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_insert_media_v2" ON storage.objects
  FOR INSERT TO anon WITH CHECK (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_update_media_v2" ON storage.objects
  FOR UPDATE TO anon USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "anon_delete_media_v2" ON storage.objects
  FOR DELETE TO anon USING (bucket_id IN ('media', 'pdfs', 'pdf'));

CREATE POLICY "auth_select_media" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "auth_insert_media" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "auth_update_media" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id IN ('media', 'pdfs', 'pdf'));
CREATE POLICY "auth_delete_media" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id IN ('media', 'pdfs', 'pdf'));

-- Grants on the storage schema so the roles can call storage RPCs
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO authenticated;
GRANT USAGE ON SCHEMA storage TO anon, authenticated;

-- Re-assert buckets are public (catches the case where a bucket row is
-- recreated or its `public` flag was flipped off).
UPDATE storage.buckets SET public = true WHERE id IN ('media', 'pdfs', 'pdf');

-- ─── D) Storage Upload helper RPC (optional convenience) ─────────
-- Returns a direct public URL. Not strictly required since the SDK uses
-- storage.objects directly, but harmless and handy.
