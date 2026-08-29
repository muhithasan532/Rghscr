-- 008_fix_teachers_index_and_notices.sql
-- 1) Rename `teachers_staff.index_number` -> `index` (the teacher's INDEX / MI number).
--    `index` is quoted because it is a SQL reserved word.
--    Idempotent: only rename when `index_number` still exists AND `index` does not,
--    so this migration can be safely re-run (e.g. by different teammates). If the
--    rename already happened, the column is already `index` and this block is a no-op.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'teachers_staff' AND column_name = 'index_number'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'teachers_staff' AND column_name = 'index'
  ) THEN
    ALTER TABLE public.teachers_staff RENAME COLUMN index_number TO "index";
  END IF;
END $$;

-- 2) Defensively ensure the `notices` bilingual columns exist. This fixes
--    "Could not find the 'body_bn' column of 'notices' in the schema cache"
--    when the remote table is missing columns or PostgREST's cache is stale.
ALTER TABLE public.notices
  ADD COLUMN IF NOT EXISTS title_bn  text not null default '',
  ADD COLUMN IF NOT EXISTS title_en  text not null default '',
  ADD COLUMN IF NOT EXISTS body_bn   text not null default '',
  ADD COLUMN IF NOT EXISTS body_en   text not null default '',
  ADD COLUMN IF NOT EXISTS date      text not null default '',
  ADD COLUMN IF NOT EXISTS category  text not null default '',
  ADD COLUMN IF NOT EXISTS pdf_url   text not null default '';

-- Reload PostgREST's schema cache so every column is immediately visible.
NOTIFY pgrst, 'reload schema';
