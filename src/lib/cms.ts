import { useCallback, useEffect, useRef, useState } from "react";
import { isSupabaseReady } from "@/integrations/supabase/client";
import { fetchSettings, fetchNotices, fetchClasses, fetchResults, fetchPublicResults, fetchGallery, fetchSocialLinks, saveSettings as dsSaveSettings, saveNotices as dsSaveNotices, saveClasses as dsSaveClasses, saveResults as dsSaveResults, savePublicResults as dsSavePublicResults, saveSocialLinks as dsSaveSocialLinks, type SiteSettingsRow } from "@/lib/data-service";
import { useLanguage, type Lang } from "@/lib/i18n";

export const SCHOOL = {
  name: "রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়",
  nameEn: "Robertsonganj Girls' High School & College",
  established: "১৯৭১",
  eiin: "১২৭৫০৫",
  address: "রবার্টসনগঞ্জ, আলমনগর, রংপুর",
  phone: "০৫২১-৬৩২৪৫",
  email: "info@rgghs.edu.bd",
};

/**
 * Returns the school name in the requested language. If a CMS data object is
 * supplied its (admin-editable) name is used; otherwise it falls back to the
 * built-in SCHOOL constant so call sites without CMS data still work.
 */
export function schoolName(lang: Lang, cms?: Pick<CmsData, "name" | "nameEn">): string {
  if (cms?.name || cms?.nameEn) return lang === "en" ? (cms.nameEn || cms.name) : (cms.name || cms.nameEn);
  return lang === "en" ? SCHOOL.nameEn : SCHOOL.name;
}

export type Notice = {
  id: string;
  title: string;
  titleEn?: string;
  date: string;
  category: string;
  pdf?: string;
  body?: string;
  bodyEn?: string;
};

export type GalleryItem = { id: string; url: string; caption: string; captionEn?: string };

export type SubjectMark = {
  subject: string;
  marks: number;
};

export const EXAM_TYPES_INTERNAL = ["অর্ধ-বার্ষিক", "বার্ষিক", "মডেল টেস্ট", "ত্রৈমাসিক", "সাময়িক পরীক্ষা"];
export const EXAM_TYPES_PUBLIC = ["JSC", "SSC", "HSC"];
/** Flat list of every supported exam type (internal + public). */
export const EXAM_TYPES = [...EXAM_TYPES_INTERNAL, ...EXAM_TYPES_PUBLIC];

/** English labels for known exam types; unknown/custom names fall back to the original key. */
export const EXAM_TYPE_EN: Record<string, string> = {
  "অর্ধ-বার্ষিক": "Half-Yearly",
  "বার্ষিক": "Annual",
  "মডেল টেস্ট": "Model Test",
  "ত্রৈমাসিক": "Quarterly",
  "সাময়িক পরীক্ষা": "Periodical",
  JSC: "JSC",
  SSC: "SSC",
  HSC: "HSC",
};

/** Returns the exam type label localized for the site language. */
export function localizeExamType(name: string, lang: Lang): string {
  if (lang === "en") return EXAM_TYPE_EN[name] ?? name;
  return name;
}

// ─── Bengali numeral helpers & dynamic academic year range ─────
const BN_DIGITS: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

export function toBnNum(num: number | string): string {
  return String(num).split("").map((c) => BN_DIGITS[c] ?? c).join("");
}

const BN_AS_ASCII: Record<string, string> = {
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

/**
 * Normalizes Bengali/Arabic digits in a string to ASCII digits. Used for
 * comparisons so that values entered as either Bengali (১২৩) or English (123)
 * always match each other.
 */
export function normDigits(s: string | number): string {
  return String(s).split("").map((c) => BN_AS_ASCII[c] ?? c).join("");
}

/**
 * Localizes the digits of a string for display — Bengali digits when the site
 * is in Bengali, ASCII digits when in English.
 */
export function localizeDigits(s: string | number, lang: Lang): string {
  return lang === "bn" ? toBnNum(s) : normDigits(s);
}

/**
 * Generates a wide year range as Bengali numerals — from (currentYear - 50)
 * to (currentYear + 50), newest first. Replaces the old rigid [2024..2028].
 */
export function academicYearRange(span = 50): string[] {
  const current = new Date().getFullYear();
  const years: string[] = [];
  for (let y = current + span; y >= current - span; y--) {
    years.push(toBnNum(y));
  }
  return years;
}

export const ACADEMIC_YEARS = academicYearRange();

/** Default academic year the year scrollbars should land on. */
export const DEFAULT_ACADEMIC_YEAR = "২০২৭";

/** Wide academic-year range (±100 years) for the Students year dropdown. */
export const ACADEMIC_YEARS_WIDE = academicYearRange(100);

/** Streams — 'ব্যবসায়িক' corrected to 'ব্যবসায় শিক্ষা'. */
export const GROUPS = ["সাধারণ", "বিজ্ঞান", "মানবিক", "ব্যবসায় শিক্ষা"];
export const STREAM_OPTIONS = ["বিজ্ঞান", "মানবিক", "ব্যবসায় শিক্ষা"];

export const BNG_CLASSES = [
  "১ম", "২য়", "৩য়", "৪র্থ", "৫ম", "৬ষ্ঠ", "৭ম", "৮ম",
  "৯ম", "১০ম", "১১শ", "১২শ",
];

/** Bengali → English class-name mapping (used when the site is in English). */
export const CLASS_NAME_EN: Record<string, string> = {
  "১ম": "Class One",
  "১": "Class One",
  "2nd": "Class Two",
  "২য়": "Class Two",
  "২": "Class Two",
  "৩য়": "Class Three",
  "৩": "Class Three",
  "৪র্থ": "Class Four",
  "৪": "Class Four",
  "৫ম": "Class Five",
  "৫": "Class Five",
  "৬ষ্ঠ": "Class Six",
  "৬": "Class Six",
  "৭ম": "Class Seven",
  "৭": "Class Seven",
  "৮ম": "Class Eight",
  "৮": "Class Eight",
  "৯ম": "Class Nine",
  "৯": "Class Nine",
  "১০ম": "Class Ten",
  "১০": "Class Ten",
  "১১শ": "Class Eleven",
  "১১": "Class Eleven",
  "১২শ": "Class Twelve",
  "১২": "Class Twelve",
};

/** Returns the English name for a Bengali class name, or the original if unmapped. */
export function classNameEn(name: string | undefined | null): string {
  if (!name) return "";
  return CLASS_NAME_EN[name.trim()] ?? name;
}

export const DEFAULT_SUBJECTS: Record<string, string[]> = {
  "১ম": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "ধর্ম ও নৈতিক শিক্ষা"],
  "২য়": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "ধর্ম ও নৈতিক শিক্ষা"],
  "৩য়": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"],
  "৪র্থ": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"],
  "৫ম": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ইসলাম শিক্ষা", "ICT"],
  "৬ষ্ঠ": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ইসলাম শিক্ষা", "ICT"],
  "৭ম": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ইসলাম শিক্ষা", "ICT"],
  "৮ম": ["বাংলা", "ইংরেজি", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ইসলাম শিক্ষা", "ICT"],
  "৯ম": ["বাংলা", "ইংরেজি", "গণিত", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "ICT"],
  "১০ম": ["বাংলা", "ইংরেজি", "গণিত", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "ICT"],
  "১১শ": ["বাংলা", "ইংরেজি", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
  "১২শ": ["বাংলা", "ইংরেজি", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
};

export type SchoolClass = {
  id: string;
  name: string;
  subjects: string[];
};

export type StudentResult = {
  id: string;
  name: string;
  roll: string;
  studentId: string;
  className: string;
  examType: string;
  year: string;
  group: string;
  rank: string;
  subjects: SubjectMark[];
  photo: string;
  overrideGrade?: string | undefined;
  overridePassed?: boolean | undefined;
};

export type PublicResultPdf = {
  id: string;
  title: string;
  titleEn?: string;
  pdf: string;
};

/** One fixed-fee item on a student's fee card. */
export type FeeItem = {
  key: string;
  labelBn: string;
  labelEn: string;
  amount: number;
};

/** Month entries for the monthly-fee grid (জানুয়ারি–ডিসেম্বর). */
export type FeeMonthCell = {
  key: string; // jan_fee … dec_fee
  labelBn: string;
  labelEn: string;
  amount: number;
};

/** A student's fees for one academic year. */
export type StudentFee = {
  id: string;
  studentId: string;
  academicYear: string;
  admissionFee: number;
  sessionFee: number;
  halfyearlyFee: number;
  finalFee: number;
  months: Record<string, number>; // jan_fee … dec_fee
};

export const FIXED_FEE_KEYS = [
  "admission_fee",
  "session_fee",
  "halfyearly_fee",
  "final_fee",
] as const;

export const BN_MONTHS = [
  "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
  "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
];
export const EN_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export type SocialLinks = {
  facebook: string;
  youtube: string;
  messenger: string;
  whatsapp: string;
};

export type CmsData = {
  name: string;
  nameEn: string;
  siteLogo: string;
  hero: { title: string; subtitle: string; slides: string[] };
  marquee: string[];
  homeIntro: { heading: string; text: string };
  about: { history: string; mission: string };
  headmaster: { name: string; designation: string; message: string; photo: string };
  academics: { routine: string; syllabus: string; facilities: { title: string; text: string }[] };
  notices: Notice[];
  results: StudentResult[];
  publicResults: PublicResultPdf[];
  gallery: GalleryItem[];
  stats: { label: string; value: string }[];
  footerContact: { location: string; phone: string; email: string };
  eiin: string;
  address: string;
  academicYear: string;
  socialLinks: SocialLinks;
  schoolClasses: SchoolClass[];
};

const STORAGE_KEY = "rgghs_cms_v4";
export const AUTH_KEY = "rgghs_admin_session";
export const ADMIN_PASSWORD = "@127505@";

// ─── Module-level CMS cache ─────────────────────────────────────
// Shared across every useCms() mount so navigating Home → About →
// Academics reuses already-fetched Supabase data instead of making
// fresh network requests on each page. The `rgghs-cms-updated`
// event (fired after an admin save) clears the cache so the next
// load refetches the fresh data.
type RawCmsCache = {
  settings: Record<string, { bn: string; en: string }>;
  notices: Awaited<ReturnType<typeof fetchNotices>>;
  classes: Awaited<ReturnType<typeof fetchClasses>>;
  results: Awaited<ReturnType<typeof fetchResults>>;
  publicResults: Awaited<ReturnType<typeof fetchPublicResults>>;
  gallery: Awaited<ReturnType<typeof fetchGallery>>;
  socialLinks: Awaited<ReturnType<typeof fetchSocialLinks>>;
  fetchedAt: number;
};

let rawCache: RawCmsCache | null = null;
const CACHE_TTL_MS = 60_000;

async function loadAllSupabase(): Promise<Omit<RawCmsCache, "fetchedAt">> {
  // Parallel data fetching — all requests fired simultaneously.
  const [settings, notices, classes, results, publicResults, gallery, socialLinks] = await Promise.all([
    fetchSettings(),
    fetchNotices(),
    fetchClasses(),
    fetchResults(),
    fetchPublicResults(),
    fetchGallery(),
    fetchSocialLinks(),
  ]);
  return { settings, notices, classes, results, publicResults, gallery, socialLinks };
}

function getCachedAll(): RawCmsCache | null {
  if (!rawCache) return null;
  if (Date.now() - rawCache.fetchedAt > CACHE_TTL_MS) return null;
  return rawCache;
}

function clearCache() {
  rawCache = null;
}

export const defaultData: CmsData = {
  name: SCHOOL.name,
  nameEn: SCHOOL.nameEn,
  siteLogo: "",
  hero: {
    title: "জ্ঞান, মূল্যবোধ ও নেতৃত্বের ৫৫ বছরের ঐতিহ্য",
    subtitle:
      "১৯৭১ সালে প্রতিষ্ঠিত রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয় উত্তরবঙ্গের নারীশিক্ষার অন্যতম শ্রেষ্ঠ প্রতিষ্ঠান। EIIN: ১২৭৫০৫",
    slides: [],
  },
  marquee: [
    "২০২৬ শিক্ষাবর্ষে ষষ্ঠ শ্রেণিতে ভর্তির অনলাইন আবেদন চলছে।",
    "অর্ধ-বার্ষিক পরীক্ষার ফলাফল প্রকাশিত হয়েছে — ফলাফল কর্নার দেখুন।",
    "২১ ফেব্রুয়ারি অমর একুশে উদযাপন উপলক্ষে বিদ্যালয়ে বিশেষ অনুষ্ঠান।",
  ],
  homeIntro: {
    heading: "আমাদের বিদ্যালয় সম্পর্কে",
    text: "রংপুর শহরের প্রাণকেন্দ্রে অবস্থিত এই বিদ্যালয়টি প্রায় ৫৫ বছর ধরে নারীশিক্ষা বিস্তারে অগ্রণী ভূমিকা পালন করছে। অভিজ্ঞ শিক্ষকমণ্ডলী, সমৃদ্ধ গ্রন্থাগার, বিজ্ঞান ও কম্পিউটার ল্যাব এবং সহশিক্ষা কার্যক্রমের মাধ্যমে আমরা প্রতিটি শিক্ষার্থীর সর্বাঙ্গীন বিকাশ নিশ্চিত করি।",
  },
  about: {
    history:
      "১৯৭১ সালে রংপুরে নারীশিক্ষার প্রসারে এই বিদ্যালয়টি প্রতিষ্ঠিত হয়। প্রতিষ্ঠালগ্নে হাতেগোনা কয়েকজন ছাত্রী নিয়ে যাত্রা শুরু করে আজ এটি দুই সহস্রাধিক শিক্ষার্থীর প্রাণকেন্দ্র। পরবর্তীতে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা শাখায় পাঠদান শুরু হয়। প্রশস্ত খেলার মাঠ ও ঐতিহ্যবাহী গ্রন্থাগার আজও এই প্রতিষ্ঠানের গৌরবের সাক্ষী।",
    mission:
      "আমাদের লক্ষ্য — নৈতিকতা, দেশপ্রেম ও বিজ্ঞানমনস্কতায় সমৃদ্ধ আত্মবিশ্বাসী নারী প্রজন্ম গড়ে তোলা, যারা পরিবার, সমাজ ও রাষ্ট্রের উন্নয়নে নেতৃত্ব দিতে সক্ষম।",
  },
  headmaster: {
    name: "প্রফেসর মোসাম্মৎ নাজমুন নাহার",
    designation: "অধ্যক্ষ",
    message:
      "প্রিয় শিক্ষার্থী ও অভিভাবকবৃন্দ, রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের ওয়েবসাইটে আপনাদের স্বাগতম। দীর্ঘ ঐতিহ্যের এই প্রতিষ্ঠানে আমরা কেবল পাঠ্যপুস্তকের জ্ঞান নয়, বরং মানবিক মূল্যবোধ, শৃঙ্খলা ও সৃজনশীলতার চর্চাকে সমান গুরুত্ব দিই। শিক্ষার্থীদের সুপ্ত প্রতিভা বিকাশে অভিভাবকদের নিরন্তর সহযোগিতা আমাদের পাথেয়।",
    photo: "",
  },
  academics: {
    routine:
      "প্রভাতী শিফট: সকাল ৭:৩০ – ১১:৩০ (ষষ্ঠ–অষ্টম শ্রেণি)। দিবা শিফট: দুপুর ১২:০০ – বিকাল ৫:০০ (নবম–দশম শ্রেণি)। শুক্রবার ও সরকারি ছুটির দিন বিদ্যালয় বন্ধ।",
    syllabus:
      "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB) অনুমোদিত সিলেবাস অনুসরণ করা হয়। নবম শ্রেণি থেকে বিজ্ঞান, মানবিক ও ব্যবসায় শিক্ষা — তিনটি বিভাগে পাঠদান হয়। প্রতি ত্রৈমাসিকে ধারাবাহিক মূল্যায়ন ও বার্ষিক পরীক্ষা অনুষ্ঠিত হয়।",
    facilities: [
      { title: "বিজ্ঞান গবেষণাগার", text: "পদার্থ, রসায়ন ও জীববিজ্ঞানের সুসজ্জিত পৃথক ল্যাব।" },
      { title: "কম্পিউটার ল্যাব", text: "কম্পিউটার ও উচ্চগতির ইন্টারনেট সংযোগ।" },
      { title: "সমৃদ্ধ গ্রন্থাগার", text: "২০০০+ বইয়ের ঐতিহ্যবাহী সংগ্রহ।" },
      { title: "ক্রীড়া ও সাংস্কৃতিক", text: "প্রশস্ত খেলার মাঠ, বিতর্ক ক্লাব ও সাংস্কৃতিক দল।" },
      { title: "গার্ল গাইড ও স্কাউট", text: "নেতৃত্ব ও স্বেচ্ছাসেবী কার্যক্রমে নিয়মিত অংশগ্রহণ।" },
      { title: "স্বাস্থ্যসেবা কর্নার", text: "প্রাথমিক চিকিৎসা ও নিয়মিত স্বাস্থ্য পরীক্ষা।" },
    ],
  },
  notices: [
    {
      id: "n1",
      title: "২০২৬ শিক্ষাবর্ষে ষষ্ঠ শ্রেণিতে ভর্তি বিজ্ঞপ্তি",
      date: "২০২৬-০৮-১০",
      category: "ভর্তি",
      pdf: "",
      body: "অনলাইনে আবেদনের শেষ তারিখ ৩০ আগস্ট ২০২৬। লটারির ফলাফল ওয়েবসাইটে প্রকাশ করা হবে।",
    },
    {
      id: "n2",
      title: "অর্ধ-বার্ষিক পরীক্ষার ফলাফল প্রকাশ",
      date: "২০২৬-০৮-০৫",
      category: "পরীক্ষা",
      pdf: "",
      body: "ফলাফল কর্নারে শ্রেণি ও রোল নম্বর দিয়ে ফলাফল দেখা যাবে।",
    },
    {
      id: "n3",
      title: "অভিভাবক সমাবেশ — নবম ও দশম শ্রেণি",
      date: "২০২৬-০৭-২২",
      category: "সাধারণ",
      pdf: "",
      body: "আগামী শনিবার সকাল ১০টায় বিদ্যালয় মিলনায়তনে অভিভাবক সমাবেশ অনুষ্ঠিত হবে।",
    },
  ],
  results: [],
  publicResults: [],
  gallery: [],
  stats: [
    { label: "প্রতিষ্ঠাকাল", value: "১৯৭১" },
    { label: "শিক্ষার্থী", value: "২১০০+" },
    { label: "শিক্ষক-শিক্ষিকা", value: "৫৮" },
    { label: "পাশের হার", value: "৯৯%" },
  ],
  footerContact: {
    location: "রবার্টসনগঞ্জ, আলমনগর, রংপুর",
    phone: "০৫২১-৬৩২৪৫",
    email: "info@rgghs.edu.bd",
  },
  eiin: "১২৭৫০৫",
  address: "রবার্টসনগঞ্জ, আলমনগর, রংপুর",
  academicYear: DEFAULT_ACADEMIC_YEAR,
  socialLinks: {
    facebook: "",
    youtube: "",
    messenger: "",
    whatsapp: "",
  },
  schoolClasses: Object.entries(DEFAULT_SUBJECTS).map(([name, subjects]) => ({
    id: name,
    name,
    subjects,
  })),
};

function merge(saved: unknown): CmsData {
  if (!saved || typeof saved !== "object") return defaultData;
  const s = saved as Partial<CmsData>;
  return {
    ...defaultData,
    ...s,
    hero: { ...defaultData.hero, ...(s.hero ?? {}) },
    homeIntro: { ...defaultData.homeIntro, ...(s.homeIntro ?? {}) },
    about: { ...defaultData.about, ...(s.about ?? {}) },
    headmaster: { ...defaultData.headmaster, ...(s.headmaster ?? {}) },
    academics: { ...defaultData.academics, ...(s.academics ?? {}) },
    footerContact: { ...defaultData.footerContact, ...(s.footerContact ?? {}) },
    socialLinks: { ...defaultData.socialLinks, ...(s.socialLinks ?? {}) },
    schoolClasses: s.schoolClasses ?? defaultData.schoolClasses,
    results: s.results ?? defaultData.results,
    publicResults: s.publicResults ?? defaultData.publicResults,
    notices: s.notices ?? defaultData.notices,
    gallery: s.gallery ?? defaultData.gallery,
  };
}

export function loadCms(): CmsData {
  if (typeof window === "undefined") return defaultData;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? merge(JSON.parse(raw)) : defaultData;
  } catch {
    return defaultData;
  }
}

export function saveCms(data: CmsData) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event("rgghs-cms-updated"));
}

function pickLang(val: { bn: string; en: string } | undefined, lang: Lang, fallback = ""): string {
  if (!val) return fallback;
  // Media fields (logo, principal photo, hero slides) are Base64 data URLs that
  // are language-neutral. They may only be stored in one language column, so if
  // the requested language is empty, fall back to the other language rather than
  // returning a blank — otherwise those media disappear when toggling the language.
  const primary = lang === "en" ? val.en : val.bn;
  const secondary = lang === "en" ? val.bn : val.en;
  return primary || secondary || fallback;
}

/**
 * Strict language picker for TEXT fields. Text must always be shown in the
 * selected language (never the other language — that is what makes the site
 * look half-Bengali / half-English). If the requested language's value is
 * empty, fall back to the neutral default text so the field is never blank.
 */
function pickText(val: { bn: string; en: string } | undefined, lang: Lang, fallback = ""): string {
  if (!val) return fallback;
  const primary = lang === "en" ? val.en : val.bn;
  return primary || fallback;
}

function buildFromSupabase(
  settings: Record<string, { bn: string; en: string }>,
  notices: Awaited<ReturnType<typeof fetchNotices>>,
  classes: Awaited<ReturnType<typeof fetchClasses>>,
  results: Awaited<ReturnType<typeof fetchResults>>,
  publicResults: Awaited<ReturnType<typeof fetchPublicResults>>,
  gallery: Awaited<ReturnType<typeof fetchGallery>>,
  socialLinks: Awaited<ReturnType<typeof fetchSocialLinks>>,
  lang: Lang,
): CmsData {
  const s = (key: string, fallback = "") => pickText(settings[key], lang, fallback);
  // Media lookup — logo / principal photo / hero slides are language-neutral,
  // so they are allowed to fall back across languages.
  const sm = (key: string) => pickLang(settings[key], lang, "");
  // Notice titles feed the marquee so newly added notices appear immediately.
  const marqueeFromNotices = notices
    .slice(0, 8)
    .map((n) => (lang === "en" && n.title_en ? n.title_en : n.title_bn))
    .filter((tt): tt is string => Boolean(tt && tt.trim().length > 0));
  const marqueeSources: string[] = [];
  for (let i = 1; i <= 5; i++) {
    const v = s(`marquee.${i}`);
    if (v) marqueeSources.push(v);
  }
  const marquee = marqueeFromNotices.length > 0 ? marqueeFromNotices : marqueeSources;

  // Hero slides are persisted to site_settings as a JSON array under
  // `hero.slides`. Parse it so uploaded slider images render on the site.
  const slidesRaw = sm("hero.slides");
  let slides: string[] = [];
  if (slidesRaw) {
    try {
      const parsed = JSON.parse(slidesRaw);
      if (Array.isArray(parsed)) {
        slides = parsed.filter((x): x is string => typeof x === "string" && x.length > 0);
      }
    } catch {
      slides = [];
    }
  }

  const facilityKeys = ["facility.scienceLab", "facility.computerLab", "facility.library", "facility.sportsCulture", "facility.girlGuides", "facility.healthCorner"];
  const defaultFacilities = defaultData.academics.facilities;
  const facilities = facilityKeys.map((key, i) => ({
    title: s(`${key}.title`, defaultFacilities[i]?.title ?? ""),
    text: s(`${key}.text`, defaultFacilities[i]?.text ?? ""),
  })).filter((f) => f.title || f.text);

  return {
    name: s("school.name", defaultData.name),
    nameEn: s("school.name_en", defaultData.nameEn),
    siteLogo: sm("school.logo_url"),
    hero: {
      title: s("hero.title", defaultData.hero.title),
      subtitle: s("hero.subtitle", defaultData.hero.subtitle),
      slides: slides.length > 0 ? slides : defaultData.hero.slides,
    },
    marquee: marquee.length > 0 ? marquee : defaultData.marquee,
    homeIntro: { heading: s("homeIntro.heading", defaultData.homeIntro.heading), text: s("homeIntro.text", defaultData.homeIntro.text) },
    about: { history: s("about.history", defaultData.about.history), mission: s("about.mission", defaultData.about.mission) },
    headmaster: {
      name: s("headmaster.name", defaultData.headmaster.name),
      designation: s("headmaster.designation", defaultData.headmaster.designation),
      message: s("headmaster.message", defaultData.headmaster.message),
      photo: sm("headmaster.photo_url"),
    },
    academics: {
      routine: s("academics.routine", defaultData.academics.routine),
      syllabus: s("academics.syllabus", defaultData.academics.syllabus),
      facilities: facilities.length > 0 ? facilities : defaultData.academics.facilities,
    },
    notices: notices.map((n) => ({
      id: n.id,
      title: lang === "en" ? (n.title_en || n.title_bn) : n.title_bn,
      titleEn: n.title_en,
      date: n.date,
      category: n.category,
      pdf: n.pdf_url,
      body: lang === "en" ? (n.body_en || n.body_bn) : n.body_bn,
      bodyEn: n.body_en,
    })),
    results: results.map((r) => ({
      id: r.id, name: r.name, roll: r.roll, studentId: r.student_id ?? "",
      className: r.class_name, rank: r.rank ?? "",
      examType: r.exam_type, year: r.year, group: r.group_name,
      subjects: (Array.isArray(r.subjects) ? r.subjects : []) as SubjectMark[], photo: r.photo_url,
      overrideGrade: r.override_grade ?? undefined,
      overridePassed: r.override_passed ?? undefined,
    })),
    publicResults: publicResults.map((pr) => ({
      id: pr.id,
      title: lang === "en" ? (pr.title_en || pr.title_bn) : pr.title_bn,
      titleEn: pr.title_en,
      pdf: pr.pdf_url,
    })),
    gallery: gallery.map((g) => ({
      id: g.id, url: g.url,
      caption: lang === "en" ? (g.caption_en || g.caption_bn) : g.caption_bn,
      captionEn: g.caption_en,
    })),
    stats: [
      { label: s("stats.established.label", "প্রতিষ্ঠাকাল"), value: s("stats.established", "১৯৭১") },
      { label: s("stats.students.label", "শিক্ষার্থী"), value: s("stats.students", "২১০০+") },
      { label: s("stats.teachers.label", "শিক্ষক-শিক্ষিকা"), value: s("stats.teachers", "৫৮") },
      { label: s("stats.passRate.label", "পাশের হার"), value: s("stats.passRate", "৯৯%") },
    ],
    footerContact: { location: s("footer.location", defaultData.footerContact.location), phone: s("footer.phone", defaultData.footerContact.phone), email: s("footer.email", defaultData.footerContact.email) },
    eiin: s("school.eiin", "১২৭৫০৫"),
    address: s("school.address", defaultData.address),
    academicYear: s("academic.currentYear", DEFAULT_ACADEMIC_YEAR),
    socialLinks: {
      facebook: socialLinks.find((l) => l.platform === "facebook")?.url ?? "",
      youtube: socialLinks.find((l) => l.platform === "youtube")?.url ?? "",
      messenger: socialLinks.find((l) => l.platform === "messenger")?.url ?? "",
      whatsapp: socialLinks.find((l) => l.platform === "whatsapp")?.url ?? "",
    },
    schoolClasses: classes.map((c) => ({ id: c.id, name: c.name, subjects: c.subjects })),
  };
}

/**
 * useCms — language-aware CMS state with module-level caching.
 *
 * The raw Supabase payloads live in a module-scope `rawCache` shared by
 * every `useCms()` mount. Navigating between pages (Home → About →
 * Academics) therefore reuses the already-fetched data instead of firing
 * fresh network requests each time, as long as the cache is younger than
 * `CACHE_TTL_MS`. On the `rgghs-cms-updated` event (dispatched after an
 * admin save) the cache is cleared and data is re-fetched.
 */
function buildData(raw: Omit<RawCmsCache, "fetchedAt">, lang: Lang): CmsData {
  return buildFromSupabase(
    raw.settings,
    raw.notices,
    raw.classes,
    raw.results,
    raw.publicResults,
    raw.gallery,
    raw.socialLinks,
    lang,
  );
}

export function useCms() {
  const [data, setData] = useState<CmsData>(defaultData);
  const [loading, setLoading] = useState(true);
  const { lang } = useLanguage();
  // Always holds the CURRENT language so a network response that resolves
  // after the user toggled language is still localized correctly.
  const langRef = useRef(lang);
  langRef.current = lang;

  useEffect(() => {
    let cancelled = false;

    const apply = (raw: Omit<RawCmsCache, "fetchedAt">) => {
      if (cancelled) return;
      setData(buildData(raw, langRef.current));
    };

    // Render whatever raw data we already have (of any age) immediately,
    // localized to the current language. The raw payload is language-neutral
    // ({bn,en} pairs + DB rows), so it can always be rebuilt for any language.
    // This is what makes every page show a complete, consistent site and
    // keeps header/footer/media all loading together.
    if (rawCache) {
      apply(rawCache);
      setLoading(false);
    }

    const ensure = async () => {
      if (!isSupabaseReady()) {
        setData(loadCms());
        setLoading(false);
        return;
      }
      if (getCachedAll()) {
        // Fresh cache already rendered above; nothing else to do.
        setLoading(false);
        return;
      }
      try {
        const raw = await loadAllSupabase();
        if (cancelled) return;
        rawCache = { ...raw, fetchedAt: Date.now() };
        apply(raw);
      } catch {
        setLoading(false);
      }
      setLoading(false);
    };

    ensure();

    // Refetch (and clear the stale module cache) when the admin saves.
    const sync = async () => {
      clearCache();
      if (!isSupabaseReady()) {
        setData(loadCms());
        return;
      }
      try {
        const raw = await loadAllSupabase();
        if (cancelled) return;
        rawCache = { ...raw, fetchedAt: Date.now() };
        apply(raw);
      } catch {
        setData(loadCms());
      }
    };

    window.addEventListener("rgghs-cms-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      cancelled = true;
      window.removeEventListener("rgghs-cms-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // On language change, rebuild the ENTIRE site from the language-neutral raw
  // cache so every field flips to the selected language together (header,
  // footer, hero, media — consistently, never gated by a TTL).
  useEffect(() => {
    if (rawCache) {
      setData(buildData(rawCache, lang));
      return;
    }
    // No raw data available yet — fall back to localStorage so the UI is never
    // empty; a real fetch will overwrite it once it lands.
    setData(loadCms());
  }, [lang]);

  const update = useCallback((next: CmsData | ((prev: CmsData) => CmsData)) => {
    setData((prev) => {
      const value = typeof next === "function" ? (next as (p: CmsData) => CmsData)(prev) : next;
      saveCms(value);
      window.dispatchEvent(new Event("rgghs-cms-updated"));
      return value;
    });
  }, []);

  return { data, update, loading };
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export function isLoggedIn() {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(AUTH_KEY) === "true";
}

/** Full marks per subject (Bangladesh board standard for the theory paper). */
export const SUBJECT_FULL_MARKS = 100;

/** Passing marks per subject (Bangladesh education board). */
export const PASSING_MARKS = 33;

/**
 * Letter grade & grade point per Bangladesh education board grading system.
 * Operates on a PERCENTAGE (0–100) of a subject's full marks, so it works
 * identically for 100‑mark and 50‑mark (e.g. ICT) papers. This mirrors the
 * official board table:
 *   80–100 → A+ (5.00), 70–79 → A (4.00), 60–69 → A- (3.50),
 *   50–59 → B (3.00), 40–49 → C (2.00), 33–39 → D (1.00), 0–32 → F (0.00).
 */
export function getGradePct(pct: number): { grade: string; gpa: number } {
  if (pct >= 80) return { grade: "A+", gpa: 5.0 };
  if (pct >= 70) return { grade: "A", gpa: 4.0 };
  if (pct >= 60) return { grade: "A-", gpa: 3.5 };
  if (pct >= 50) return { grade: "B", gpa: 3.0 };
  if (pct >= 40) return { grade: "C", gpa: 2.0 };
  if (pct >= 33) return { grade: "D", gpa: 1.0 };
  return { grade: "F", gpa: 0.0 };
}

/** Grade from absolute marks on a given full-marks scale (default 100). */
export function getLetterGrade(marks: number, full = 100): { grade: string; gpa: number } {
  return getGradePct(full > 0 ? (marks / full) * 100 : 0);
}

/**
 * Passing marks = 33% of a subject's full marks (rounds up for odd totals).
 */
export function passMarksFor(full: number): number {
  return Math.max(1, Math.ceil(full * 0.33));
}

// ─── Per-exam subject rules (Bangladesh board structure) ────────
/**
 * One subject as defined by the board for a given exam/group.
 *  - name: Bengali subject name (matches the CSV column / stored subject),
 *  - full: full marks (e.g. 200 for the combined Bangla/English first+second
 *    paper, 100 for most subjects, 50 for ICT),
 *  - optional: true ⇒ this is the 4th / optional subject — its grade points
 *    above 2.00 add a bonus, but failing it does NOT fail the whole exam.
 */
export type SubjectRule = {
  name: string;
  full: number;
  optional?: boolean;
};

/**
 * The subject set for one exam type. `groups` holds per-stream (বিভাগ) lists;
 * when a group key is missing, `subjects` is used as an exam-wide default.
 * Internal (school) exams are NOT listed here — they keep using the class's
 * DEFAULT_SUBJECTS (all 100 marks, pass 33).
 */
export type ExamSubjectRules = {
  default?: SubjectRule[];
  groups?: Record<string, SubjectRule[]>;
};

export const RESULT_RULES: Record<string, ExamSubjectRules> = {
  // JSC (ক্লাস ৮) — currently follows the Junior Scholarship 5-subject structure.
  JSC: {
    default: [
      { name: "বাংলা", full: 100 },
      { name: "ইংরেজি", full: 100 },
      { name: "গণিত", full: 100 },
      { name: "বিজ্ঞান", full: 50 },
      { name: "বাংলাদেশ ও বিশ্বপরিচয়", full: 50 },
      { name: "বাংলাদেশ ও বিশ্বপরিচিতি", full: 50 },
    ],
  },

  // SSC (ক্লাস ৯-১০) — 1000 compulsory + group electives + optional ≈ 1300 total.
  SSC: {
    default: [
      { name: "বাংলা", full: 200 },
      { name: "ইংরেজি", full: 200 },
      { name: "গণিত", full: 100 },
      { name: "ধর্ম ও নৈতিক শিক্ষা", full: 100 },
      { name: "বাংলাদেশ ও বিশ্বপরিচয়", full: 100 },
      { name: "ICT", full: 50 },
      { name: "তথ্য ও যোগাযোগ প্রযুক্তি", full: 50 },
      { name: "শারীরিক শিক্ষা ও স্বাস্থ্য", full: 50 },
      { name: "কর্ম ও জীবনমুখী শিক্ষা", full: 50 },
    ],
    groups: {
      বিজ্ঞান: [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "গণিত", full: 100 },
        { name: "ধর্ম ও নৈতিক শিক্ষা", full: 100 },
        { name: "বাংলাদেশ ও বিশ্বপরিচয়", full: 100 },
        { name: "ICT", full: 50 },
        { name: "পদার্থবিজ্ঞান", full: 100 },
        { name: "রসায়ন", full: 100 },
        { name: "জীববিজ্ঞান", full: 100 },
        { name: "উচ্চতর গণিত", full: 100, optional: true },
      ],
      মানবিক: [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "গণিত", full: 100 },
        { name: "ধর্ম ও নৈতিক শিক্ষা", full: 100 },
        { name: "বাংলাদেশ ও বিশ্বপরিচয়", full: 100 },
        { name: "ICT", full: 50 },
        { name: "ভূগোল ও পরিবেশ", full: 100 },
        { name: "ইতিহাস ও বিশ্বসভ্যতা", full: 100 },
        { name: "পৌরনীতি ও নাগরিকতা", full: 100 },
        { name: "অর্থনীতি", full: 100 },
        { name: "কৃষি শিক্ষা", full: 100, optional: true },
      ],
      "ব্যবসায় শিক্ষা": [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "গণিত", full: 100 },
        { name: "ধর্ম ও নৈতিক শিক্ষা", full: 100 },
        { name: "বাংলাদেশ ও বিশ্বপরিচয়", full: 100 },
        { name: "ICT", full: 50 },
        { name: "হিসাববিজ্ঞান", full: 100 },
        { name: "ফিন্যান্স ও ব্যাংকিং", full: 100 },
        { name: "ব্যবসায় উদ্যোগ", full: 100 },
        { name: "কৃষি শিক্ষা", full: 100, optional: true },
      ],
    },
  },

  // HSC (ক্লাস ১১-১২) — 3 compulsory + 3 group + optional (4th).
  HSC: {
    default: [
      { name: "বাংলা", full: 200 },
      { name: "ইংরেজি", full: 200 },
      { name: "ICT", full: 100 },
      { name: "তথ্য ও যোগাযোগ প্রযুক্তি", full: 100 },
    ],
    groups: {
      বিজ্ঞান: [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "ICT", full: 100 },
        { name: "পদার্থবিজ্ঞান", full: 200 },
        { name: "রসায়ন", full: 200 },
        { name: "জীববিজ্ঞান", full: 200 },
        { name: "উচ্চতর গণিত", full: 200 },
        { name: "কৃষি শিক্ষা", full: 200, optional: true },
      ],
      মানবিক: [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "ICT", full: 100 },
        { name: "ইতিহাস", full: 200 },
        { name: "সমাজবিজ্ঞান", full: 200 },
        { name: "অর্থনীতি", full: 200 },
        { name: "পৌরনীতি", full: 200 },
        { name: "ভূগোল", full: 200 },
        { name: "ইসলামের ইতিহাস", full: 200 },
        { name: "লজিক", full: 200 },
        { name: "কৃষি শিক্ষা", full: 200, optional: true },
        { name: "গার্হস্থ্য বিজ্ঞান", full: 200, optional: true },
      ],
      "ব্যবসায় শিক্ষা": [
        { name: "বাংলা", full: 200 },
        { name: "ইংরেজি", full: 200 },
        { name: "ICT", full: 100 },
        { name: "হিসাববিজ্ঞান", full: 200 },
        { name: "ব্যবস্থাপনা", full: 200 },
        { name: "ফিন্যান্স ও ব্যাংকিং", full: 200 },
        { name: "অর্থনীতি", full: 200 },
        { name: "কৃষি শিক্ষা", full: 200, optional: true },
        { name: "গার্হস্থ্য বিজ্ঞান", full: 200, optional: true },
      ],
    },
  },
};

/**
 * Official (NCTB / government website) subject lists per class (Bengali name).
 * Classes ৯-১০ and ১১-১২ are division-driven (বিভাগ): each class has a
 * different official subject set per stream. This drives the per-class CSV
 * columns (and the subject inputs) so that switching class/division updates
 * the subjects automatically. বাংলা/ইংরেজি are listed as separate পত্র.
 */
export const CLASS_SUBJECTS: Record<
  string,
  { subjects?: string[]; divisions?: Record<string, string[]> }
> = {
  "১ম": { subjects: ["বাংলা", "ইংরেজি", "গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"] },
  "২য়": { subjects: ["বাংলা", "ইংরেজি", "গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"] },
  "৩য়": { subjects: ["বাংলা", "ইংরেজি", "গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"] },
  "৪র্থ": { subjects: ["বাংলা", "ইংরেজি", "গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"] },
  "৫ম": { subjects: ["বাংলা", "ইংরেজি", "গণিত", "প্রাথমিক বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা"] },
  "৬ষ্ঠ": { subjects: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা", "তথ্য ও যোগাযোগ প্রযুক্তি"] },
  "৭ম": { subjects: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা", "তথ্য ও যোগাযোগ প্রযুক্তি"] },
  "৮ম": { subjects: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "বিজ্ঞান", "বাংলাদেশ ও বিশ্বপরিচয়", "ধর্ম ও নৈতিক শিক্ষা", "তথ্য ও যোগাযোগ প্রযুক্তি"] },
  "৯ম": {
    divisions: {
      বিজ্ঞান: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
      মানবিক: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "বাংলাদেশ ও বিশ্বপরিচয়", "ভূগোল ও পরিবেশ", "ইতিহাস ও বিশ্বসভ্যতা", "পৌরনীতি ও নাগরিকতা", "অর্থনীতি"],
      "ব্যবসায় শিক্ষা": ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "হিসাববিজ্ঞান", "ফিন্যান্স ও ব্যাংকিং", "ব্যবসায় উদ্যোগ", "কৃষি শিক্ষা"],
    },
  },
  "১০ম": {
    divisions: {
      বিজ্ঞান: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
      মানবিক: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "বাংলাদেশ ও বিশ্বপরিচয়", "ভূগোল ও পরিবেশ", "ইতিহাস ও বিশ্বসভ্যতা", "পৌরনীতি ও নাগরিকতা", "অর্থনীতি"],
      "ব্যবসায় শিক্ষা": ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "গণিত", "তথ্য ও যোগাযোগ প্রযুক্তি", "ধর্ম ও নৈতিক শিক্ষা", "হিসাববিজ্ঞান", "ফিন্যান্স ও ব্যাংকিং", "ব্যবসায় উদ্যোগ", "কৃষি শিক্ষা"],
    },
  },
  "১১শ": {
    divisions: {
      বিজ্ঞান: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
      মানবিক: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "ইতিহাস", "সমাজবিজ্ঞান", "অর্থনীতি", "পৌরনীতি", "ভূগোল", "ইসলামের ইতিহাস", "লজিক"],
      "ব্যবসায় শিক্ষা": ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "হিসাববিজ্ঞান", "ব্যবস্থাপনা", "ফিন্যান্স ও ব্যাংকিং", "অর্থনীতি"],
    },
  },
  "১২শ": {
    divisions: {
      বিজ্ঞান: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "পদার্থবিজ্ঞান", "রসায়ন", "জীববিজ্ঞান", "উচ্চতর গণিত"],
      মানবিক: ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "ইতিহাস", "সমাজবিজ্ঞান", "অর্থনীতি", "পৌরনীতি", "ভূগোল", "ইসলামের ইতিহাস", "লজিক"],
      "ব্যবসায় শিক্ষা": ["বাংলা ১ম পত্র", "বাংলা ২য় পত্র", "ইংরেজি ১ম পত্র", "ইংরেজি ২য় পত্র", "তথ্য ও যোগাযোগ প্রযুক্তি", "হিসাববিজ্ঞান", "ব্যবস্থাপনা", "ফিন্যান্স ও ব্যাংকিং", "অর্থনীতি"],
    },
  },
};

/** Returns the list of divisions (বিভাগ) for a class, or null if the class has no streams. */
export function classDivisionList(className?: string | null): string[] | null {
  const c = className ? CLASS_SUBJECTS[className.trim()] : undefined;
  if (!c?.divisions) return null;
  return Object.keys(c.divisions);
}

/** Official subject list for a class (with an optional division, if the class has streams). */
export function classSubjectsFor(className?: string | null, division?: string): string[] {
  const c = className ? CLASS_SUBJECTS[className.trim()] : undefined;
  if (c?.divisions) {
    if (division) {
      const byDiv = c.divisions[division];
      if (byDiv) return byDiv;
    }
    const first = Object.keys(c.divisions)[0];
    const fallback = first ? c.divisions[first] : undefined;
    return fallback ?? [];
  }
  return c?.subjects ?? [];
}

/**
 * Strips a পত্র suffix ("বাংলা ১ম পত্র" → "বাংলা") so split subjects can be
 * matched against the combined board rules (e.g. SSC "বাংলা" 200).
 */
const stripPatra = (name: string) =>
  name.replace(/\s*(১ম|২য়|৩য়|৪র্থ|প্রথম|দ্বিতীয়|তৃতীয়|চতুর্থ)\s*পত্র\s*$/, "");

/**
 * Finds the board rule that governs a subject, tolerating পত্র-split names.
 * A combined rule's full marks (e.g. বাংলা 200) is split across its parts on a
 * ১ম/২য় পত্র subject, giving each part the expected 100-mark paper.
 */
export function effectiveRule(
  rules: SubjectRule[] | null | undefined,
  subject: string,
): SubjectRule | null {
  if (!rules) return null;
  const exact = rules.find((r) => r.name === subject);
  if (exact) return exact;
  const base = stripPatra(subject);
  const combined = rules.find((r) => stripPatra(r.name) === base);
  if (!combined) return null;
  const isPart = /(১ম|২য়|৩য়|৪র্থ|প্রথম|দ্বিতীয়|তৃতীয়|চতুর্থ) পত্র/.test(subject);
  return isPart && combined.full > 0 ? { ...combined, full: combined.full / 2 } : combined;
}

/**
 * Flattens the rule list to apply for an exam type + group (বিভাগ).
 * Falls back: group missing → exam-wide default → null (no board rules).
 * Returns an array of subject rules with a small default full marks (100)
 * applied so callers always have a safe list.
 */
export function subjectRulesFor(examType: string, group?: string): SubjectRule[] | null {
  const exam = RESULT_RULES[examType];
  if (!exam) return null;
  const groupRule = exam.groups && group ? exam.groups[group] : undefined;
  const list = groupRule ?? exam.default;
  if (!list) return null;
  return list.map((r) => ({ name: r.name, full: r.full, optional: r.optional ?? false }));
}/**
 * Result summary per Bangladesh board rules. When board subject rules exist for
 * the exam (+group), it uses the accurate per-subject full marks, separate
 * passing (33% per subject) and the optional/4th-subject bonus:
 *   GPA = (Σ GP of main subjects + optionalBonus) / (# main subjects)
 *   optionalBonus = max(0, optionalGP − 2.00)   [0 if the optional subject failed]
 * Failing an optional subject does NOT fail the exam; failing a main subject does.
 *
 * Without board rules (internal/school exams) it falls back to a simple average
 * over the listed subjects, failing the student if any subject is < 33.
 */
export function calcGpa(
  subjects: SubjectMark[],
  rules?: SubjectRule[] | null,
): { gpa: number; total: number; letterGrade: string; passed: boolean } {
  const total = subjects.reduce((s, m) => s + m.marks, 0);
  if (subjects.length === 0) return { gpa: 0, total: 0, letterGrade: "F", passed: false };

  // No board rules → simpler school-exam logic (100‑mark papers, average GPA).
  if (!rules) {
    const hasFail = subjects.some((m) => m.marks < PASSING_MARKS);
    if (hasFail) {
      const avg = total / subjects.length;
      const { grade } = getLetterGrade(avg);
      return { gpa: 0, total, letterGrade: `${grade} (F)`, passed: false };
    }
    const gpa = subjects.reduce((s, m) => s + getLetterGrade(m.marks, 100).gpa, 0) / subjects.length;
    const { grade } = getLetterGrade(total / subjects.length);
    return { gpa: Math.round(gpa * 100) / 100, total, letterGrade: grade, passed: true };
  }

  // Board-rule path: a rule lookup that tolerates পত্র-split subject names
  // (e.g. "বাংলা ১ম পত্র" matches the combined "বাংলা" rule with half the full).
  const ruleFor = (m: SubjectMark) => effectiveRule(rules, m.subject);
  const mainSubjects = subjects.filter((m) => !ruleFor(m)?.optional);
  if (mainSubjects.length === 0) return { gpa: 0, total, letterGrade: "F", passed: false };

  const subjectGp = (sm: SubjectMark): number => {
    const full = ruleFor(sm)?.full ?? 100;
    return getLetterGrade(sm.marks, full).gpa;
  };

  const mainFailed = mainSubjects.some((m) => {
    const full = ruleFor(m)?.full ?? 100;
    return m.marks < passMarksFor(full);
  });
  if (mainFailed) {
    const avg = total / mainSubjects.length;
    const { grade } = getGradePct(avg <= 0 ? 0 : avg);
    return { gpa: 0, total, letterGrade: `${grade} (F)`, passed: false };
  }

  // Optional / 4th subject bonus.
  let bonus = 0;
  const optional = subjects.filter((m) => ruleFor(m)?.optional);
  for (const sm of optional) {
    const gp = subjectGp(sm);
    if (gp > 2.0) bonus += gp - 2.0;
  }

  const baseGp =
    mainSubjects.reduce((s, m) => s + subjectGp(m), 0) / mainSubjects.length;
  const gpaRaw = baseGp + bonus / mainSubjects.length;
  const gpa = Math.round(gpaRaw * 100) / 100;
  const { grade } = getGradePct(gpa * 20);
  return { gpa, total, letterGrade: grade, passed: true };
}

/**
 * Letter grade for a single subject using the board full-marks rules for an
 * exam (+group). Falls back to 100-mark grading when no rule matches.
 */
export function subjectLetterGrade(
  sm: SubjectMark,
  examType?: string,
  group?: string,
): { grade: string; gpa: number } {
  const rules = examType ? subjectRulesFor(examType, group) : null;
  const full = effectiveRule(rules, sm.subject)?.full ?? 100;
  return getLetterGrade(sm.marks, full);
}

export function resolveResult(r: StudentResult) {
  const rules = subjectRulesFor(r.examType, r.group);
  const calc = calcGpa(r.subjects, rules);
  return {
    gpa: r.overridePassed === false ? 0 : r.overridePassed === true ? (calc.gpa || 0) : calc.gpa,
    total: calc.total,
    letterGrade: r.overrideGrade ?? calc.letterGrade,
    passed: r.overridePassed ?? calc.passed,
  };
}
