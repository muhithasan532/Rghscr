-- 015: student_results — remove exam_category, add student_id & rank.
-- Result lookup now uses student_id (the learner ID) instead of roll+class.
-- `rank` = শ্রেণীতে অবস্থান; may be empty for rows where it is not recorded.

ALTER TABLE IF EXISTS public.student_results
  DROP COLUMN IF EXISTS exam_category;

ALTER TABLE IF EXISTS public.student_results
  ADD COLUMN IF NOT EXISTS student_id text NOT NULL DEFAULT '';

ALTER TABLE IF EXISTS public.student_results
  ADD COLUMN IF NOT EXISTS rank text NOT NULL DEFAULT '';
