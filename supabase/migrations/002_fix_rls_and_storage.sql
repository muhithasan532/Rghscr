-- =============================================================
-- RGGHS Bangla Portal — Fix RLS & Storage Policies
-- Run this SQL AFTER 001_initial_schema.sql in Supabase SQL Editor
-- =============================================================

-- ─── Enable RLS on all tables (allow anon read/write) ──────
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.student_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;

-- Policies: allow anon full access (school portal, not banking)
CREATE POLICY "anon_all_site_settings" ON public.site_settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_notices" ON public.notices FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_school_classes" ON public.school_classes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_student_results" ON public.student_results FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_public_results" ON public.public_results FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_gallery" ON public.gallery FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "anon_all_social_links" ON public.social_links FOR ALL USING (true) WITH CHECK (true);

-- ─── Fix Storage: allow anon uploads ──────────────────────
-- Drop the old authenticated-only upload policies
DROP POLICY IF EXISTS "Authenticated upload for media" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated upload for pdfs" ON storage.objects;

-- Allow anon uploads to media bucket
CREATE POLICY "anon_insert_media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'media');

-- Allow anon uploads to pdfs bucket
CREATE POLICY "anon_insert_pdfs" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'pdfs');

-- Allow anon updates (for upsert)
CREATE POLICY "anon_update_media" ON storage.objects
  FOR UPDATE USING (bucket_id = 'media');

CREATE POLICY "anon_update_pdfs" ON storage.objects
  FOR UPDATE USING (bucket_id = 'pdfs');

-- Allow anon deletes (for replacing files)
CREATE POLICY "anon_delete_media" ON storage.objects
  FOR DELETE USING (bucket_id = 'media');

CREATE POLICY "anon_delete_pdfs" ON storage.objects
  FOR DELETE USING (bucket_id = 'pdfs');
