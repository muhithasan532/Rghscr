-- =============================================================
-- RGGHS Bangla Portal — Fix "permission denied" on Upsert/RLS
-- Run this SQL AFTER 001 and 002 in the Supabase SQL Editor.
--
-- WHY THIS EXISTS:
-- RLS policies only REFINE access that the role already has at the
-- table level. In a fresh Supabase project the `anon` role usually
-- has only SELECT on public tables, so even though migration 002 adds
-- `FOR ALL ... USING (true)` policies, INSERT/UPDATE/DELETE still
-- fail with "permission denied for table <tbl>". These explicit
-- GRANTs work together with 002's policies to let the anon JWT write.
-- =============================================================

-- ─── GRANT anon full read/write on all public tables ──────────
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.site_settings   TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.notices        TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.school_classes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.student_results TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.public_results TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gallery        TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.social_links  TO anon;

-- The `anon` role is the default for the public JWT. Supabase may also
-- use `authenticated` when a user signs in; grant it too so both work.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.site_settings    TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.notices        TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.school_classes TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.student_results TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.public_results TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.gallery        TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.social_links  TO authenticated;

-- ─── GRANT supers for newly inserted rows on default privileges ──
-- Ensures future tables/rows keep these privileges too.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- ─── GRANT storage object privileges to anon ────────────────────
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO authenticated;

-- ─── Ensure the storage buckets exist as public ─────────────────
UPDATE storage.buckets SET public = true WHERE id IN ('media', 'pdfs');

-- =============================================================
-- NOTE: The task text referenced `school_settings` and `results`
-- tables. This project's actual schema (migration 001) uses
-- `site_settings`, `student_results` and `public_results`; those are
-- the real tables the app reads/writes, so they are what we grant.
-- =============================================================
