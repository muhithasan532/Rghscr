-- =============================================================
-- RGGHS Bangla Portal — Migration 005: New tables & expanded schema
-- Run AFTER 001–004 in the Supabase SQL Editor.
--
-- Adds:
--   1. teachers_staff   — staff/directory management
--   2. governing_body   — managing committee members
--   3. students         — full student directory (Class 1–12, streams)
--   4. result_pdfs      — result PDFs with title + upload date
--   5. social_links     — extra platforms (instagram, linkedin, x,
--                         telegram) added as new rows
--   6. Full GRANTs to `anon` and `authenticated`
-- =============================================================

-- ─── 1. Teachers & Staff ──────────────────────────────────────
create table if not exists public.teachers_staff (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default '',
  designation   text not null default '',
  index_number  text not null default '',
  mobile_number text not null default '',
  photo_url     text not null default '',
  created_at    timestamptz not null default now()
);

-- ─── 2. Governing Body ────────────────────────────────────────
create table if not exists public.governing_body (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default '',
  designation   text not null default '',
  mobile_number text not null default '',
  photo_url     text not null default '',
  created_at    timestamptz not null default now()
);

-- ─── 3. Students ──────────────────────────────────────────────
-- class_name: ১ম … ১২শ (1st–12th). group_name: বিজ্ঞান/মানবিক/ব্যবসায় শিক্ষা.
-- roll: number. student_id: internal id. reg_number: registration number.
create table if not exists public.students (
  id            uuid primary key default gen_random_uuid(),
  name          text not null default '',
  class_name    text not null default '',
  group_name    text not null default '',
  academic_year text not null default '',
  roll          text not null default '',
  student_id    text not null default '',
  reg_number    text not null default '',
  father_name   text not null default '',
  mother_name   text not null default '',
  mobile_number text not null default '',
  photo_url     text not null default '',
  created_at    timestamptz not null default now()
);

create index if not exists idx_students_class_year
  on public.students (class_name, academic_year, group_name);

-- ─── 4. Result PDFs ───────────────────────────────────────────
create table if not exists public.result_pdfs (
  id          uuid primary key default gen_random_uuid(),
  title       text not null default '',
  pdf_url     text not null default '',
  created_at  timestamptz not null default now()
);

-- ─── 5. Social Links — create if absent, then add missing platforms ──
create table if not exists public.social_links (
  id          text primary key default gen_random_uuid()::text,
  platform    text not null unique,
  url         text not null default '',
  updated_at  timestamptz not null default now()
);

insert into public.social_links (platform, url) values
  ('instagram', ''),
  ('linkedin', ''),
  ('x', ''),
  ('telegram', '')
on conflict (platform) do nothing;

-- ─── 6. GRANT full access to anon + authenticated ─────────────
-- Defensive: grants run only on tables that actually exist, so this
-- migration never fails if a referenced table is absent.
DO $$
DECLARE
  g_tbl text;
  g_tables text[] := ARRAY[
    'teachers_staff', 'governing_body', 'students', 'result_pdfs',
    'social_links', 'site_settings', 'notices', 'school_classes',
    'student_results', 'public_results', 'gallery'
  ];
BEGIN
  FOREACH g_tbl IN ARRAY g_tables LOOP
    IF to_regclass(format('public.%I', g_tbl)) IS NOT NULL THEN
      EXECUTE format(
        'GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO anon, authenticated',
        g_tbl
      );
    END IF;
  END LOOP;
END $$;

-- Default privileges so future tables/rows keep working for anon/authenticated
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO anon;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO authenticated;

-- Storage grants
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA storage TO authenticated;

-- Ensure buckets are public
UPDATE storage.buckets SET public = true WHERE id IN ('media', 'pdfs');
