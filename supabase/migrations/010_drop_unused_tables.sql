-- =============================================================
-- RGGHS Bangla Portal - Migration 010: Drop unused legacy tables
--
-- The old app created `results` and `school_settings` tables that are no
-- longer used by the current frontend (which uses `student_results`,
-- `public_results`, and `site_settings` instead). They hold a single
-- placeholder row each, so dropping them safely removes dead weight.
--
-- SAFE TO RE-RUN (idempotent). Run AFTER migration 009.
-- =============================================================

DROP TABLE IF EXISTS public.school_settings;
DROP TABLE IF EXISTS public.results;

-- Reload PostgREST's schema cache so the removed tables disappear immediately.
NOTIFY pgrst, 'reload schema';
