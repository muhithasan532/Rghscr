-- =============================================================
-- RGGHS Bangla Portal - Migration 014: Ensure created_at defaults
--
-- Fixes: null value in column "created_at" ... violates not-null
-- constraint when adding new students (remote students table was
-- missing its `default now()`).
--
-- Adds `default now()` to created_at on every content table that has
-- the column, so the DB self-fills it when the app ever omits it.
-- SAFE TO RE-RUN (idempotent, skips missing tables/columns).
-- =============================================================

DO $$
DECLARE
  t text;
  tables text[] := ARRAY[
    'notices', 'school_classes', 'student_results', 'public_results',
    'gallery', 'students', 'teachers_staff', 'governing_body', 'site_settings'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
      IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = t
          AND column_name = 'created_at'
      ) THEN
        EXECUTE format('ALTER TABLE public.%I ALTER COLUMN created_at SET DEFAULT now()', t);
      END IF;
    END IF;
  END LOOP;
END $$;

NOTIFY pgrst, 'reload schema';
