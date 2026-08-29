-- =============================================================
-- RGGHS Bangla Portal - Migration 009: Reconcile schema to match the frontend
--
-- WHY THIS EXISTS:
-- The app's Admin Panel sends STRING ids for its content records
-- (seeded ids like 'n1', plus `uid()` short base36 strings). The current
-- database uses bigint/uuid id columns for some tables and is missing
-- several tables entirely, which caused errors like:
--   "invalid input syntax for type bigint: \"n1\""
--   "relation \"school_classes\" does not exist"
--
-- This migration makes the DB match the frontend's save calls:
--   * content tables use TEXT primary-key ids (forgiving: accepts any
--     string id, and auto-generates a UUID-as-text if one is omitted)
--   * creates the missing tables (school_classes, student_results, public_results)
--   * fixes the `gallery` columns to what the app reads/writes
--
-- SAFE TO RE-RUN (idempotent).
-- =============================================================

-- ─── 1. notices.id: bigint identity -> text PK with a text default ──
-- The current `notices.id` is a GENERATED ... AS IDENTITY bigint column,
-- which can ONLY be bigint/integer/smallint, so it must be converted to a
-- plain column FIRST (dropping the identity + its backing sequence) before
-- changing the type. Then we set a text default and re-add the PK.
ALTER TABLE public.notices DROP CONSTRAINT IF EXISTS notices_pkey;
ALTER TABLE public.notices ALTER COLUMN id DROP IDENTITY IF EXISTS;
ALTER TABLE public.notices ALTER COLUMN id TYPE text;
ALTER TABLE public.notices ALTER COLUMN id DROP NOT NULL;
ALTER TABLE public.notices ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.notices ADD PRIMARY KEY (id);

-- ─── 2. site_settings.updated_at ────────────────────────────────────
-- (optional, for parity with the Row type) — no-op if it already exists.
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- ─── 3. school_classes (missing) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.school_classes (
  id         text primary key default gen_random_uuid()::text,
  name       text not null default '',
  subjects   jsonb not null default '[]'::jsonb,
  pdf_url    text not null default '',
  updated_at timestamptz not null default now()
);

-- ─── 4. student_results (missing) ───────────────────────────────────
CREATE TABLE IF NOT EXISTS public.student_results (
  id              text primary key default gen_random_uuid()::text,
  name            text not null default '',
  roll            text not null default '',
  class_name      text not null default '',
  exam_category   text not null default '',
  exam_type       text not null default '',
  year            text not null default '',
  group_name      text not null default '',
  subjects        jsonb not null default '[]'::jsonb,
  photo_url       text not null default '',
  override_grade  text,
  override_passed boolean,
  created_at      timestamptz not null default now()
);
CREATE INDEX IF NOT EXISTS idx_student_results_class_year
  ON public.student_results (class_name, year, exam_type);

-- ─── 5. public_results (missing) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.public_results (
  id         text primary key default gen_random_uuid()::text,
  title_bn   text not null default '',
  title_en   text not null default '',
  pdf_url    text not null default '',
  created_at timestamptz not null default now()
);

-- ─── 6. gallery (uuid id -> text, and fix columns) ──────────────────
-- The current `gallery` table uses `title`/`image_url`/`category`, but the app
-- reads/writes `url`/`caption_bn`/`caption_en`. Migrate existing data and drop
-- the obsolete columns. Also convert the id to text so string ids work.
-- (The table is currently almost empty; any legacy rows are mapped, then the
--  old columns are removed.)
ALTER TABLE public.gallery DROP CONSTRAINT IF EXISTS gallery_pkey;
ALTER TABLE public.gallery ALTER COLUMN id TYPE text;
ALTER TABLE public.gallery ALTER COLUMN id SET DEFAULT gen_random_uuid()::text;
ALTER TABLE public.gallery ADD PRIMARY KEY (id);

ALTER TABLE public.gallery ADD COLUMN IF NOT EXISTS url         text;
ALTER TABLE public.gallery ADD COLUMN IF NOT EXISTS caption_bn  text not null default '';
ALTER TABLE public.gallery ADD COLUMN IF NOT EXISTS caption_en  text not null default '';

-- map legacy columns into the new ones (only if present)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='gallery' AND column_name='image_url') THEN
    UPDATE public.gallery SET url = image_url WHERE (url IS NULL OR url = '');
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='gallery' AND column_name='title') THEN
    UPDATE public.gallery SET caption_bn = title WHERE caption_bn = '';
  END IF;
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='gallery' AND column_name='category') THEN
    UPDATE public.gallery SET caption_en = category WHERE caption_en = '';
  END IF;
END $$;

ALTER TABLE public.gallery DROP COLUMN IF EXISTS title;
ALTER TABLE public.gallery DROP COLUMN IF EXISTS image_url;
ALTER TABLE public.gallery DROP COLUMN IF EXISTS category;

-- ─── 7. Grants (defensive) ──────────────────────────────────────────
DO $$
DECLARE
  g_tbl text;
  g_tables text[] := ARRAY[
    'site_settings','notices','school_classes','student_results',
    'public_results','gallery','social_links','teachers_staff',
    'governing_body','students','result_pdfs'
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

-- ─── 8. Reload PostgREST schema cache ───────────────────────────────
NOTIFY pgrst, 'reload schema';
