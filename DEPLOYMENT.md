# রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় — ডিপ্লয়মেন্ট ও ডেটাবেস ডকুমেন্টেশন

এই ডকুমেন্টটি ওয়েবসাইটের ডেটাবেস আপলোড/মাইগ্রেশন, ডোমেইন কানেক্ট এবং হোস্টিং
(Netlify) ডিপ্লয় ও আপডেটের ধাপ ধাপে নির্দেশনা দেয়। সব নাম (Supabase প্রজেক্ট,
ডোমেইন) স্থানীয়ভাবে আপনার নিজের।

---

## ১. সিস্টেম ওভারভিউ

- **ফ্রন্টএন্ড/ব্যাকএন্ড:** TanStack Start + React (Vite build), বাংলা/ইংরেজি।
- **ডেটাবেস (DB):** Supabase (Postgres) — সংযোগ `VITE_SUPABASE_URL` +
  `VITE_SUPABASE_ANON_KEY` দিয়ে হয়।
- **ভূমিকা (roles):** সাইটটি **শুধুমাত্র anon key** দিয়ে পড়ে ও লেখে (কোনো
  লগইন/RLS-প্রতি-ইউজার নেই)। তাই `anon`-কে read/write অনুমতি দিয়ে সব টেবিল খোলা।
- **ছবি/PDF:** Supabase Storage-এর বদলে **Base64 data-URL** হিসেবে ডেটাবেসের টেক্সট
  কলামে সংরক্ষিত হয় (Storage bucket/আপলোড এড়িয়ে যায়)।

আপনি যেখানেই হোস্ট করুন, **ডেটাবেস সবসময় Supabase-এ থাকে** — শুধু সাইটের কোড
হোস্টিং পরিবর্তন হয়।

---

## ২. Supabase ডেটাবেস সেটআপ (প্রথমবার / নতুন প্রজেক্ট)

সব ডেটাবেস কাঠামো `supabase/migrations/*.sql` ফাইলে আছে। যেকোনো নতুন (বা খালি)
Supabase প্রজেক্টে চালানোর পদ্ধতি:

1. supabase.com → **New project** → তৈরি করুন।
2. Dashboard → **Project Settings → Data API** থেকে দুটি জিনিস কপি করুন:
   - **Project URL** (যেমন `https://xxxx.supabase.co`)
   - **anon public key** (`eyJ...`)
3. **SQL Editor → New query** খুলুন।
4. `supabase/migrations/` ফোল্ডারের ফাইলগুলো **সংখ্যার ক্রমে (001 → 016)** একে একে
   পেস্ট করে **Run** করুন। প্রতিটি ফাইল স্বয়ংসম্পূর্ণ — টেবিল, RLS policy এবং
   anon GRANT সবই ভেতরে থাকে।
5. পরে `.env` ফাইলে URL ও key বসান (নিচের ধাপ ৩ দেখুন)।

> **মাইগ্রেশন ফাইল তালিকা ও তৈরি করা টেবিল:**
>
> | ফাইল | টেবিল / কাজ |
> |---|---|
> | `001_initial_schema.sql` | `site_settings`, `notices`, `school_classes`, `student_results`, `public_results`, `gallery`, `social_links` + সিড ডেটা |
> | `002..011` | RLS, anon GRANT, id → text, নতুন টেবিল, schema ঠিক করা |
> | `012_remaining_ids_to_text.sql` | বাকি id গুলো text |
> | `013_drop_result_pdfs.sql` | অব্যবহৃত `result_pdfs` টেবিল ড্রপ |
> | `014_ensure_created_at_defaults.sql` | `created_at` ডিফল্ট |
> | `015_drop_exam_category_add_student_id_rank.sql` | `exam_category` ড্রপ, `student_id`/`rank` যোগ |
> | `016_student_fees.sql` | **`student_fees`** — প্রতি-শিক্ষার্থী-প্রতি-বছর ফি (ভর্তি/সেশন/অর্ধবার্ষিক/ফাইনাল + ১২ মাস) |

---

## ৩. পরিবেশ ভেরিয়েবল (`.env`)

`npm`/`vite build` চলার সময় এই দুটি ভেরিয়েবল বিল্ড-এ জুড়ে দেওয়া হয়:

```env
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

- প্রকল্পের রুটে `.env` (সত্যিকারের) এবং `.env.example` (নমুনা) আছে।
- `.env` **git এ commit করবেন না** (`.gitignore`-এ আছে)।
- **হোস্টিং ড্যাশবোর্ডেও** এই দুটি Environment Variable সেট করতে হবে (ধাপ ৫)।

> ⚠️ এগুলো `VITE_`-প্রিফিক্স → ব্রাউজার বান্ডলে চলে যায়। ডিজাইন অনুযায়ী
> ঠিক আছে, কিন্তু **কখনো real service_role key ব্যবহার করবেন না** — শুধু anon key।

---

## ৪. কীভাবে এখনই পরীক্ষা করবেন (লোকাল ডেভ)

```bash
npm install
npm run dev        # ডেভ সার্ভার (localhost)
npm run build      # প্রোডাকশন বিল্ড → .output/
npm run preview    # বিল্ড পূর্ব-দর্শন
```

ডেটাবেস না বসালেও সাইট localStorage ফলব্যাক দিয়ে চলে — কিন্তু সত্যিকারের সব
কনটেন্ট সুপাবেজে থাকবে যখন URL/key ঠিকভাবে সেট করা হবে।

---

## ৫. হোস্টিং ডিপ্লয় (Netlify) — নতুন/প্রথমবার

> **বিঃদ্র:** বর্তমানে প্রকল্পটি Cloudflare Workers (`cloudflare-module`) হিসেবে
> কনফিগারড। Netlify-তে যেতে চাইলে নিচের ধাপগুলো অনুসরণ করুন; এখনো কোনো
> `netlify.toml` নেই, তাই এটি একটি নতুন সেটআপ।

1. **Netlify-এ অ্যাকাউন্ট তৈরি / লগইন** করুন।
2. প্রজেক্ট রুট থেকে বিল্ড:
   ```bash
   npm install
   npm run build   # আউটপুট .output/ ফোল্ডারে
   ```
3. **Netlify ড্যাশবোর্ড → `Deploys` → ড্র্যাগ-এন্ড-ড্রপ** ` .output` ফোল্ডার
   টেনে আনে ফেলা — অথবা Git (GitHub) সংযুক্ত করলে Netlify নিজে বিল্ড করবে:
   - **Build command:** `npm run build`
   - **Publish directory:** `.output`
4. **Environment Variables** সেট করুন (Site → Site configuration):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - Git-deploy হলে **Build → Build settings → Environment variables**-এও দিন,
     কারণ এগুলো build-time-এ inline হয়।
5. Depoy হলে Netlify একটি `https://<site>.netlify.app` URL দেবে।

---

## ৬. ডোমেইন কানেক্ট (Netlify)

1. Netlify ড্যাশবোর্ড → **Site configuration → Domain management → Add a domain**।
2. আপনার ডোমেইন টাইপ করুন (যেমন `rggs.school.bd` বা খালি সাবডোমেইন)।
3. Netlify জিজ্ঞাসা করবে register/transfer বা externally-managed — **externally
   managed** বেছে নিন (আপনার বর্তমান রেজিস্ট্রারে রাখলে)।
4. আপনার **DNS প্রোভাইডারে** (যে কোম্পানিতে ডোমেইন কিনেছেন) Netlify দেখানো
   রেকর্ড বসান:
   - মূল ডোমেইন → `A` বা `ALIAS`/`ANAME` রেকর্ড → Netlify-এর IP-তে
   - `www` সাবডোমেইন → `CNAME` → `<site>.netlify.app`
5. Netlify-এ ফিরে **Verify** করুন। HTTPS (SSL) স্বয়ংক্রিয় চালু হবে
   (কিছুক্ষণ লাগে)।

> ডোমেইন পরিবর্তন করলে **সাইটের কোডে কিছু বদলাতে হয় না** — শুধু DNS।

---

## ৭. ভবিষ্যতে আপডেট (নতুন কনটেন্ট/কোড আপলোড)

ডেটাবেস Supabase-এ স্থায়ী; প্রতি আপডেটে শুধু **সাইটের কোড/ডিপ্লয়** আবার করবেন:

- **কোড বদলান → আপলোড:**
  ```bash
  npm run build
  ```
  তারপর ` .output` ফোল্ডারটি Netlify-এ Re-deploy (ড্র্যাগ-এন্ড-ড্রপ) করুন,
  অথবা Git-push করলে স্বয়ংক্রিয় ডিপ্লয় হবে।
- **কনটেন্ট বদলান** (নোটিশ, ফলাফল, শিক্ষার্থী, ফি): অ্যাডমিন প্যানেলে
  (`/admin-login`) এডিট করে **Save** চাপুন — Supabase-এ সেভ হবে, লোকাল
  ডিপ্লয়/রিবিল্ড লাগে না।
- **তথ্য স্থানান্তর (নতুন Supabase প্রজেক্টে):**
  1. নতুন প্রজেক্টে ধাপ ২-এর মতো মাইগ্রেশন ফাইলগুলো ক্রমে Run করুন।
  2. সুপাবেজ Table Editor থেকে পুরনো সব টেবিলের ডেটা Export → নতুন প্রজেক্টের
     টেবিলে Import করুন।
  3. `.env` ও হোস্টিং env আপডেট করুন।

---

## ৮. রোলওভার ও শিক্ষাবর্ষ (নতুন)

- অ্যাডমিন **Settings → চলমান শিক্ষাবর্ষ**-এ সবচেয়ে উপরের বছরটি সিলেক্ট করা যায়।
- **“পরবর্তী বছরে রোলওভার”** বাটনে ক্লিক করলে একটি পপআপ আসে — সেখানে **নতুন বছরটি
  টাইপ করে** নিশ্চিত করতে হয় (এক-ক্লিকে পরিবর্তন হয় না)।
- রোলওভার চালু হলে:
  - `academic.currentYear` সেটিং নতুন বছরে যায়,
  - প্রতিটি শিক্ষার্থীর জন্য নতুন বছরে **ফি-শূন্য** `student_fees` এন্ট্রি তৈরি হয়,
  - পাবলিক ওয়েবসাইটের ডিফল্ট বছর নতুন শিক্ষাবর্ষ দেখায়।
- রোলওভার **অপরিবর্তনীয়** — সাবধানে করুন।

---

## ৯. সাধারণ সমস্যা ও সমাধান

| সমস্যা | কারণ / সমাধান |
|---|---|
| সাইটে সব কনটেন্ট খালি | `VITE_SUPABASE_URL`/`_ANON_KEY` ঠিক সেট করা নেই, বা মাইগ্রেশন না চালানো |
| ছবি/ফি Save-এ দেখা না | অ্যাডমিনে **Save** চাপুন (delete-all + insert প্যাটার্ন), অথবা ব্রাউজারে কোনো ক্যাশে আটকে 
| বছর পরিবর্তন করলে পাবলিক সাইট বদলায় না | নিশ্চিত করুন Rollover বাটনের পপআপে বছর টাইপ করে পরিবর্তন করা হয়েছে |
| build ব্যর্থ | `npm install` পরে `npx tsc --noEmit` দিয়ে টাইপ এরর দেখুন |

---

## ১০. লোকাল 필수 কমান্ড

```bash
npx tsc --noEmit     # টাইপসক্রিপ্ট চেক
npm run lint         # eslint
npm run build        # প্রোডাকশন বিল্ড
npm run dev          # ডেভ সার্ভার
```
