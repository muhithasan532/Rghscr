-- =============================================================
-- RGGHS Bangla Portal — Supabase Schema Migration
-- Run this SQL in the Supabase SQL Editor (Dashboard > SQL)
-- =============================================================

-- ─── 1. Site Settings (bilingual key-value store) ──────────────
create table if not exists public.site_settings (
  id          uuid primary key default gen_random_uuid(),
  key         text not null unique,
  value_bn    text not null default '',
  value_en    text not null default '',
  section     text not null default 'general',
  updated_at  timestamptz not null default now()
);

comment on table public.site_settings is 'Bilingual site-wide content (hero, about, academics, etc.)';

-- ─── 2. Notices ────────────────────────────────────────────────
create table if not exists public.notices (
  id          uuid primary key default gen_random_uuid(),
  title_bn    text not null default '',
  title_en    text not null default '',
  body_bn     text not null default '',
  body_en     text not null default '',
  date        text not null default '',
  category    text not null default 'সাধারণ',
  pdf_url     text not null default '',
  created_at  timestamptz not null default now()
);

-- ─── 3. School Classes ────────────────────────────────────────
create table if not exists public.school_classes (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  subjects    jsonb not null default '[]'::jsonb,
  pdf_url     text not null default '',
  updated_at  timestamptz not null default now()
);

-- ─── 4. Student Results ───────────────────────────────────────
create table if not exists public.student_results (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  roll            text not null,
  class_name      text not null,
  exam_category   text not null,
  exam_type       text not null,
  year            text not null,
  group_name      text not null default '',
  subjects        jsonb not null default '[]'::jsonb,
  photo_url       text not null default '',
  override_grade  text,
  override_passed boolean,
  created_at      timestamptz not null default now()
);

create index if not exists idx_results_class_year on public.student_results (class_name, year, exam_type);

-- ─── 5. Public Results (PDF) ─────────────────────────────────
create table if not exists public.public_results (
  id          uuid primary key default gen_random_uuid(),
  title_bn    text not null default '',
  title_en    text not null default '',
  pdf_url     text not null default '',
  created_at  timestamptz not null default now()
);

-- ─── 6. Gallery ──────────────────────────────────────────────
create table if not exists public.gallery (
  id          uuid primary key default gen_random_uuid(),
  url         text not null,
  caption_bn  text not null default '',
  caption_en  text not null default '',
  created_at  timestamptz not null default now()
);

-- ─── 7. Social Links ────────────────────────────────────────
create table if not exists public.social_links (
  id          uuid primary key default gen_random_uuid(),
  platform    text not null unique,
  url         text not null default '',
  updated_at  timestamptz not null default now()
);

-- Seed social link platforms
insert into public.social_links (platform, url) values
  ('facebook', ''),
  ('youtube', ''),
  ('messenger', ''),
  ('whatsapp', '')
on conflict (platform) do nothing;

-- ─── 8. Storage Buckets ──────────────────────────────────────
insert into storage.buckets (id, name, public)
  values ('media', 'media', true)
  on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
  values ('pdfs', 'pdfs', true)
  on conflict (id) do nothing;

-- Storage policies: allow authenticated uploads, public reads
create policy "Public read access for media"
  on storage.objects for select
  using (bucket_id = 'media');

create policy "Authenticated upload for media"
  on storage.objects for insert
  with check (bucket_id = 'media' and auth.role() = 'authenticated');

create policy "Public read access for pdfs"
  on storage.objects for select
  using (bucket_id = 'pdfs');

create policy "Authenticated upload for pdfs"
  on storage.objects for insert
  with check (bucket_id = 'pdfs' and auth.role() = 'authenticated');

-- ─── 9. Seed default site settings ──────────────────────────
-- Section: hero
insert into public.site_settings (key, value_bn, value_en, section) values
  ('hero.title', 'জ্ঞান, মূল্যবোধ ও নেতৃত্বের ৫৫ বছরের ঐতিহ্য', '55 Years of Knowledge, Values & Leadership', 'hero'),
  ('hero.subtitle', '১৯৭১ সালে প্রতিষ্ঠিত রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয় উত্তরবঙ্গের নারীশিক্ষার অন্যতম শ্রেষ্ঠ প্রতিষ্ঠা�ন। EIIN: ১২৭৫০৫', 'Founded in 1971, Robertsonganj Girls High School & College is one of the leading institutions for women''s education in Northern Bangladesh. EIIN: 127505', 'hero'),
  ('school.name', 'রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়', 'Robertsonganj Girls'' High School & College', 'school'),
  ('school.name_en', 'Robertsonganj Girls'' High School & College', 'Robertsonganj Girls'' High School & College', 'school'),
  ('school.address', 'রবার্টসনগঞ্জ, আলমনগর, রংপুর', 'Robertsonganj, Almnagar, Rangpur', 'school'),
  ('school.logo_url', '', '', 'school')
on conflict (key) do nothing;

-- Section: marquee
insert into public.site_settings (key, value_bn, value_en, section) values
  ('marquee.1', '২০২৬ শিক্ষাবর্ষে ষষ্ঠ শ্রেণিতে ভর্তির অনলাইন আবেদন চলছে।', 'Online admission for Class 6 in 2026 academic year is open.', 'marquee'),
  ('marquee.2', 'অর্ধ-বার্ষিক পরীক্ষার ফলাফল প্রকাশিত হয়েছে।', 'Half-yearly exam results have been published.', 'marquee'),
  ('marquee.3', '২১ ফেব্রুয়ারি অমর একুশে উদযাপন উপলক্ষে বিদ্যালয়ে বিশেষ অনুষ্ঠান।', 'Special program at school on 21st February Ekushey observance.', 'marquee')
on conflict (key) do nothing;

-- Section: homeIntro
insert into public.site_settings (key, value_bn, value_en, section) values
  ('homeIntro.heading', 'আমাদের বিদ্যালয় সম্পর্কে', 'About Our School', 'homeIntro'),
  ('homeIntro.text', 'রংপুর শহরের প্রাণকেন্দ্রে অবস্থিত এই বিদ্যালয়টি প্রায় ৫৫ বছর ধরে নারীশিক্ষা বিস্তারে অগ্রণী ভূমিকা পালন করছে।', 'Located in the heart of Rangpur, this institution has been playing a leading role in spreading women''s education for nearly 55 years.', 'homeIntro')
on conflict (key) do nothing;

-- Section: headmaster
insert into public.site_settings (key, value_bn, value_en, section) values
  ('headmaster.name', 'প্রফেসর মোসাম্মৎ নাজমুন নাহার', 'Professor Mosammat Nazmun Nahar', 'headmaster'),
  ('headmaster.designation', 'অধ্যক্ষ', 'Principal', 'headmaster'),
  ('headmaster.message', 'প্রিয় শিক্ষার্থী ও অভিভাবকবৃন্দ, রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের ওয়েবসাইটে আপনাদের স্বাগতম।', 'Dear students and guardians, welcome to the Robertsonganj Girls High School & College website.', 'headmaster'),
  ('headmaster.photo_url', '', '', 'headmaster')
on conflict (key) do nothing;

-- Section: about
insert into public.site_settings (key, value_bn, value_en, section) values
  ('about.history', '১৯৭১ সালে রংপুরে নারীশিক্ষার প্রসারে এই বিদ্যালয়টি প্রতিষ্ঠিত হয়।', 'This school was founded in 1971 to spread women''s education in Rangpur.', 'about'),
  ('about.mission', 'আমাদের লক্ষ্য — নৈতিকতা, দেশপ্রেম ও বিজ্ঞানমনস্কতায় সমৃদ্ধ আত্মবিশ্বাসী নারী প্রজন্ম গড়ে তোলা।', 'Our mission is to build confident generations of women enriched with morality, patriotism and scientific temperament.', 'about')
on conflict (key) do nothing;

-- Section: academics
insert into public.site_settings (key, value_bn, value_en, section) values
  ('academics.routine', 'প্রভাতী শিফট: সকাল ৭:৩০ – ১১:৩০। দিবা শিফট: দুপুর ১২:০০ – বিকাল ৫:০০।', 'Morning Shift: 7:30 AM – 11:30 AM. Day Shift: 12:00 PM – 5:00 PM.', 'academics'),
  ('academics.syllabus', 'জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত সিলেবাস।', 'NCTB approved curriculum.', 'academics')
on conflict (key) do nothing;

-- Section: footer
insert into public.site_settings (key, value_bn, value_en, section) values
  ('footer.location', 'রবার্টসনগঞ্জ, আলমনগর, রংপুর', 'Robertsonganj, Almnagar, Rangpur', 'footer'),
  ('footer.phone', '০৫২১-৬৩২৪৫', '0521-63245', 'footer'),
  ('footer.email', 'info@rgghs.edu.bd', 'info@rgghs.edu.bd', 'footer')
on conflict (key) do nothing;

-- Section: stats
insert into public.site_settings (key, value_bn, value_en, section) values
  ('stats.established', '১৯৭১', '1971', 'stats'),
  ('stats.students', '২১০০+', '2100+', 'stats'),
  ('stats.teachers', '৫৮', '58', 'stats'),
  ('stats.passRate', '৯৯%', '99%', 'stats')
on conflict (key) do nothing;
