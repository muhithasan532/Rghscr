-- =============================================================
-- RGGHS Bangla Portal — Sync table id columns with the frontend
-- Run this AFTER 001, 002, 003 in the Supabase SQL Editor.
--
-- WHY THIS EXISTS (root cause of the "text saving" error):
-- The Admin Panel assigns human/string identifiers to new and
-- seeded records, e.g. notices seeded as 'n1','n2','n3', class ids
-- like '১ম','৬ষ্ঠ', and newly added rows using uid() which returns
-- `Math.random().toString(36).slice(2,10)`. Those are NOT valid
-- UUIDs, so inserting them into a `uuid` column fails with:
--   "invalid input syntax for type uuid".
--
-- The frontend treats `id` as an opaque string key throughout
-- (React keys, in-place updates, delete-by-id). We therefore convert
-- the `id` columns from `uuid` to `text` so the UI payload and the
-- database columns are perfectly synchronized and text saves succeed.
-- =============================================================

-- ─── Drop uuid default generators first (text cols can't keep them) ─
ALTER TABLE public.site_settings    ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.notices          ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.school_classes   ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.student_results  ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.public_results   ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.gallery          ALTER COLUMN id DROP DEFAULT;
ALTER TABLE public.social_links     ALTER COLUMN id DROP DEFAULT;

-- ─── Convert id columns from uuid to text ────────────────────
ALTER TABLE public.site_settings    ALTER COLUMN id TYPE text;
ALTER TABLE public.notices          ALTER COLUMN id TYPE text;
ALTER TABLE public.school_classes   ALTER COLUMN id TYPE text;
ALTER TABLE public.student_results  ALTER COLUMN id TYPE text;
ALTER TABLE public.public_results   ALTER COLUMN id TYPE text;
ALTER TABLE public.gallery          ALTER COLUMN id TYPE text;
ALTER TABLE public.social_links     ALTER COLUMN id TYPE text;

-- ─── Drop uuid-dependent primary keys, re-add as text PKs ─────
-- (The existing PK constraint objects carry the uuid opclass; drop
--  and re-add to keep them clean on the new text columns.)
ALTER TABLE public.site_settings    DROP CONSTRAINT IF EXISTS site_settings_pkey;
ALTER TABLE public.notices          DROP CONSTRAINT IF EXISTS notices_pkey;
ALTER TABLE public.school_classes   DROP CONSTRAINT IF EXISTS school_classes_pkey;
ALTER TABLE public.student_results  DROP CONSTRAINT IF EXISTS student_results_pkey;
ALTER TABLE public.public_results   DROP CONSTRAINT IF EXISTS public_results_pkey;
ALTER TABLE public.gallery          DROP CONSTRAINT IF EXISTS gallery_pkey;
ALTER TABLE public.social_links     DROP CONSTRAINT IF EXISTS social_links_pkey;

ALTER TABLE public.site_settings    ADD PRIMARY KEY (id);
ALTER TABLE public.notices          ADD PRIMARY KEY (id);
ALTER TABLE public.school_classes   ADD PRIMARY KEY (id);
ALTER TABLE public.student_results  ADD PRIMARY KEY (id);
ALTER TABLE public.public_results   ADD PRIMARY KEY (id);
ALTER TABLE public.gallery          ADD PRIMARY KEY (id);
ALTER TABLE public.social_links     ADD PRIMARY KEY (id);

-- =============================================================
-- NOTE: After running this, already-stored rows keep their original
-- UUID strings as text. New inserts from the Admin Panel use the
-- string ids the UI generates, which now save cleanly.
-- =============================================================
