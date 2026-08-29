-- =============================================================
-- RGGHS Bangla Portal - Migration 013: Drop result_pdfs
--
-- The "সকল ফলাফল" (All Results PDF) feature has been removed from the
-- app (admin tab + public list). This drops the now-unused table.
-- SAFE TO RE-RUN.
-- =============================================================

DROP TABLE IF EXISTS public.result_pdfs;

NOTIFY pgrst, 'reload schema';
