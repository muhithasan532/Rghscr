-- =============================================================
-- RGGHS Bangla Portal - Migration 012: Convert remaining id columns to text
--
-- The Admin Panel sends STRING ids (uid() base36 strings) for every content
-- record. After migration 011 fixed RLS, the last four tables that still used
-- `uuid` ids (result_pdfs, students, teachers_staff, governing_body) failed on
-- new rows with: "null value in column \"id\" ... violates not-null constraint"
-- (PostgREST upsert + a stripped id -> no id sent -> uuid NOT NULL blocked).
--
-- Converting these ids to TEXT lets the app always send its string ids (no null
-- id ever), matching notices/school_classes/student_results/public_results.
-- Existing rows keep their original UUID strings. SAFE TO RE-RUN.
-- =============================================================

DO $$
DECLARE
  t text;
  tables text[] := ARRAY['result_pdfs', 'students', 'teachers_staff', 'governing_body'];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      EXECUTE format('ALTER TABLE public.%I DROP CONSTRAINT IF EXISTS %I_pkey', t, t);
      -- column id is currently uuid -> text (bigint identity note doesn't apply here)
      EXECUTE format('ALTER TABLE public.%I ALTER COLUMN id TYPE text', t);
      EXECUTE format('ALTER TABLE public.%I ALTER COLUMN id DROP NOT NULL', t);
      EXECUTE format('ALTER TABLE public.%I ALTER COLUMN id SET DEFAULT gen_random_uuid()::text', t);
      EXECUTE format('ALTER TABLE public.%I ADD PRIMARY KEY (id)', t);
    END IF;
  END LOOP;
END $$;

-- Reload PostgREST's schema cache.
NOTIFY pgrst, 'reload schema';
