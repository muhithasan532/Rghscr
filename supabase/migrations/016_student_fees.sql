-- 016: student_fees — per-student fee records keyed by academic year.
-- Each student has one row per academic year holding the fixed fees
-- (admission, session, half-yearly & final exam) plus one column per
-- calendar month (January–December). On a year rollover the admin
-- advances the current academic year; new rows are created for the new
-- year with all fees zeroed, while previous years remain as history.
-- SAFE TO RE-RUN (idempotent).

CREATE TABLE IF NOT EXISTS public.student_fees (
  id text PRIMARY KEY,
  student_id text NOT NULL DEFAULT '',
  academic_year text NOT NULL DEFAULT '',
  admission_fee numeric NOT NULL DEFAULT 0,
  session_fee numeric NOT NULL DEFAULT 0,
  halfyearly_fee numeric NOT NULL DEFAULT 0,
  final_fee numeric NOT NULL DEFAULT 0,
  jan_fee numeric NOT NULL DEFAULT 0,
  feb_fee numeric NOT NULL DEFAULT 0,
  mar_fee numeric NOT NULL DEFAULT 0,
  apr_fee numeric NOT NULL DEFAULT 0,
  may_fee numeric NOT NULL DEFAULT 0,
  jun_fee numeric NOT NULL DEFAULT 0,
  jul_fee numeric NOT NULL DEFAULT 0,
  aug_fee numeric NOT NULL DEFAULT 0,
  sep_fee numeric NOT NULL DEFAULT 0,
  oct_fee numeric NOT NULL DEFAULT 0,
  nov_fee numeric NOT NULL DEFAULT 0,
  dec_fee numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Permissive access for anon + authenticated (managed via Admin Panel with the anon key).
ALTER TABLE public.student_fees ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "app_full_access_anon" ON public.student_fees;
DROP POLICY IF EXISTS "app_full_access_auth" ON public.student_fees;
CREATE POLICY "app_full_access_anon" ON public.student_fees
  FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "app_full_access_auth" ON public.student_fees
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Reload PostgREST's schema cache.
NOTIFY pgrst, 'reload schema';
