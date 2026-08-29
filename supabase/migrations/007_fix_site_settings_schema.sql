-- 007_fix_site_settings_schema.sql
-- Fixes "Could not find the 'value_bn'/'section' column of 'site_settings'
-- in the schema cache" errors.
--
-- The remote `site_settings` table may be missing the bilingual columns
-- (or PostgREST's schema cache is stale). This migration defensively adds any
-- missing columns, then reloads the PostgREST schema cache.

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS value_bn    text not null default '',
  ADD COLUMN IF NOT EXISTS value_en    text not null default '',
  ADD COLUMN IF NOT EXISTS section     text not null default 'general';

-- Reload PostgREST's schema cache so every column is immediately visible
-- without needing a manual Dashboard restart.
NOTIFY pgrst, 'reload schema';
