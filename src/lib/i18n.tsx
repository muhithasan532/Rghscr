import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "bn" | "en";

const LANG_KEY = "rgghs-lang";

const translations: Record<string, { bn: string; en: string }> = {
  // ─── Nav ───────────────────────────────────────────────────────
  "nav.home": { bn: "হোম", en: "Home" },
  "nav.about": { bn: "আমাদের সম্পর্কে", en: "About Us" },
  "nav.academics": { bn: "শিক্ষা কার্যক্রম", en: "Academics" },
  "nav.notice": { bn: "নোটিশ বোর্ড", en: "Notice Board" },
  "nav.results": { bn: "ফলাফল", en: "Results" },
  "nav.students": { bn: "শিক্ষার্থী", en: "Students" },
  "nav.teachers": { bn: "শিক্ষক ও কর্মচারী", en: "Teachers & Staff" },
  "nav.governingBody": { bn: "গভর্নিং বডি", en: "Governing Body" },
  "nav.admin": { bn: "এডমিন প্যানেল", en: "Admin Panel" },

  // ─── Header / Address ──────────────────────────────────────────
  "school.address": { bn: "রবার্টসনগঞ্জ, আলমনগর, রংপুর", en: "Robertsonganj, Almnagar, Rangpur" },

  // ─── Footer ────────────────────────────────────────────────────
  "footer.established": { bn: "স্থাপিত", en: "Established" },
  "footer.quickLinks": { bn: "দ্রুত লিংক", en: "Quick Links" },
  "footer.contact": { bn: "যোগাযোগ", en: "Contact" },
  "footer.copyright": { bn: "সর্বস্বত্ব সংরক্ষিত।", en: "All rights reserved." },

  // ─── Home ──────────────────────────────────────────────────────
  "home.viewResults": { bn: "ফলাফল দেখুন", en: "View Results" },
  "home.noticeBoard": { bn: "নোটিশ বোর্ড", en: "Notice Board" },
  "home.latestNews": { bn: "নোটিশ", en: "Notice" },
  "home.introLabel": { bn: "পরিচিতি", en: "Introduction" },
  "home.aboutSchool": { bn: "আমাদের বিদ্যালয় সম্পর্কে", en: "About Our School" },
  "home.learnMore": { bn: "বিস্তারিত জানুন", en: "Learn More" },
  "home.qualityEducation": { bn: "গুণগত শিক্ষা", en: "Quality Education" },
  "home.qualityEducationDesc": {
    bn: "NCTB সিলেবাসে অভিজ্ঞ শিক্ষকমণ্ডলীর পাঠদান।",
    en: "Expert teachers delivering NCTB curriculum.",
  },
  "home.coCurricular": { bn: "সহশিক্ষা কার্যক্রম", en: "Co-curricular Activities" },
  "home.coCurricularDesc": {
    bn: "বিতর্ক, বিজ্ঞান ক্লাব, গার্ল গাইড ও ক্রীড়া।",
    en: "Debate, science club, girl guides & sports.",
  },
  "home.library": { bn: "সমৃদ্ধ গ্রন্থাগার", en: "Rich Library" },
  "home.libraryDesc": {
    bn: "২০০০+ বইয়ের ঐতিহ্যবাহী সংগ্রহ।",
    en: "Heritage collection of 2000+ books.",
  },
  "home.digitalNotice": { bn: "ডিজিটাল নোটিশ", en: "Digital Notices" },
  "home.digitalNoticeDesc": {
    bn: "সব বিজ্ঞপ্তি ও ফলাফল অনলাইনে।",
    en: "All notices & results online.",
  },
  "home.quickServices": { bn: "দ্রুত সেবা", en: "Quick Services" },
  "home.noticeDesc": { bn: "সর্বশেষ বিজ্ঞপ্তি ও সংবাদ", en: "Latest announcements & news" },
  "home.resultsDesc": { bn: "রোল নম্বর দিয়ে ফলাফল দেখুন", en: "Check results by roll number" },
  "home.routineDesc": { bn: "শিফট, সিলেবাস ও সুযোগ-সুবিধা", en: "Shift, syllabus & facilities" },
  "home.historyDesc": { bn: "৫৫ বছরের পথ চলা", en: "55 years of journey" },

  // ─── About ─────────────────────────────────────────────────────
  "about.hero": { bn: "আমাদের সম্পর্কে", en: "About Us" },
  "about.history": { bn: "বিদ্যালয়ের ইতিহাস", en: "School History" },
  "about.mission": { bn: "লক্ষ্য ও উদ্দেশ্য", en: "Mission & Vision" },
  "about.headmasterMsg": { bn: "অধ্যক্ষের বাণী", en: "Principal's Message" },

  // ─── Academics ─────────────────────────────────────────────────
  "academics.hero": { bn: "শিক্ষা কার্যক্রম", en: "Academics" },
  "academics.heroSub": {
    bn: "ক্লাস রুটিন, সিলেবাস এবং বিদ্যালয়ের সুযোগ-সুবিধা",
    en: "Class routine, syllabus & school facilities",
  },
  "academics.routine": { bn: "ক্লাস রুটিন", en: "Class Routine" },
  "academics.syllabus": { bn: "সিলেবাস", en: "Syllabus" },
  "academics.facilities": { bn: "সুযোগ-সুবিধা", en: "Facilities" },

  // ─── Notice ────────────────────────────────────────────────────
  "notice.hero": { bn: "নোটিশ বোর্ড", en: "Notice Board" },
  "notice.heroSub": {
    bn: "বিদ্যালয়ের সকল সরকারি বিজ্ঞপ্তি ও ঘোষণা",
    en: "All official announcements & declarations",
  },
  "notice.search": { bn: "নোটিশ খুঁজুন...", en: "Search notices..." },
  "notice.all": { bn: "সব", en: "All" },
  "notice.noNotice": { bn: "কোনো নোটিশ পাওয়া যায়নি।", en: "No notices found." },
  "notice.pdfView": { bn: "পিডিএফ দেখুন", en: "View PDF" },
  "notice.pdfPreview": { bn: "PDF প্রিভিউ:", en: "PDF Preview:" },
  "notice.download": { bn: "ডাউনলোড", en: "Download" },
  "notice.preview": { bn: "প্রিভিউ", en: "Preview" },

  // ─── Results ───────────────────────────────────────────────────
  "results.hero": { bn: "ফলাফল কর্নার", en: "Results Corner" },
  "results.heroSub": {
    bn: "শিক্ষার্থীদের পরীক্ষার ফলাফল অনলাইনে দেখুন",
    en: "View student exam results online",
  },
  "results.examType": { bn: "পরীক্ষার ধরন", en: "Exam Category" },
  "results.internal": { bn: "অভ্যন্তরীণ পরীক্ষা", en: "Internal Exam" },
  "results.public": { bn: "পাবলিক পরীক্ষা", en: "Public Exam" },
  "results.exam": { bn: "পরীক্ষা", en: "Exam" },
  "results.year": { bn: "শিক্ষাবর্ষ", en: "Academic Year" },
  "results.individual": { bn: "ব্যক্তিগত ফলাফল", en: "Individual Result" },
  "results.classwise": { bn: "শ্রেণিভিত্তিক ফলাফল", en: "Class-wise Result" },
  "results.publicResults": { bn: "পাবলিক পরীক্ষার ফলাফল", en: "Public Exam Results" },
  "results.class": { bn: "শ্রেণি", en: "Class" },
  "results.selectClass": { bn: "নির্বাচন করুন", en: "Select" },
  "results.rollNo": { bn: "রোল নম্বর", en: "Roll Number" },
  "results.rollPlaceholder": { bn: "যেমন: ১০১", en: "e.g. 101" },
  "results.studentId": { bn: "শিক্ষার্থী আইডি", en: "Student ID" },
  "results.studentIdPlaceholder": { bn: "যেমন: 85-4567", en: "e.g. 85-4567" },
  "results.rank": { bn: "শ্রেণীতে অবস্থান", en: "Class Rank" },
  "results.viewResult": { bn: "ফলাফল দেখুন", en: "View Result" },
  "results.noResult": {
    bn: "এই আইডি নম্বরের জন্য কোনো ফলাফল পাওয়া যায়নি। শ্রেণি ও আইডি যাচাই করে আবার চেষ্টা করুন।",
    en: "No result found for this student ID. Please verify the class and ID and try again.",
  },
  "results.noClassResult": {
    bn: "এই পরীক্ষা ও বছরের জন্য কোনো ফলাফল পাওয়া যায়নি।",
    en: "No results available for this exam and year.",
  },
  "results.noClassData": { bn: "এই শ্রেণিতে কোনো ফলাফল নেই।", en: "No results for this class." },
  "results.resultSheet": { bn: "ফলাফল শিট", en: "Result Sheet" },
  "results.pdfDownload": { bn: "PDF ডাউনলোড করুন", en: "Download PDF" },
  "results.publicDesc": {
    bn: "JSC, SSC, HSC সহ পাবলিক পরীক্ষার অফিসিয়াল ফলাফল দেখুন ও ডাউনলোড করুন।",
    en: "View & download official public exam results including JSC, SSC, HSC.",
  },
  "results.noPublic": {
    bn: "এখনো কোনো পাবলিক পরীক্ষার ফলাফল যোগ করা হয়নি।",
    en: "No public exam results added yet.",
  },
  "results.hasPdf": { bn: "PDF উপলব্ধ", en: "PDF Available" },
  "results.noPdf": { bn: "PDF আপলোড করা হয়নি", en: "PDF not uploaded" },
  "results.downloadPdf": { bn: "ডাউনলোড", en: "Download" },
  "results.subMarks": { bn: "বিষয়ভিত্তিক নম্বর", en: "Subject-wise Marks" },
  "results.totalMarks": { bn: "মোট নম্বর", en: "Total Marks" },
  "results.averageMarks": { bn: "গড় নম্বর", en: "Average Marks" },
  "results.gpa": { bn: "জিপিএ", en: "GPA" },
  "results.grade": { bn: "গ্রেড", en: "Grade" },
  "results.status": { bn: "স্ট্যাটাস", en: "Status" },
  "results.passed": { bn: "উত্তীর্ণ", en: "Passed" },
  "results.failed": { bn: "অনুত্তীর্ণ", en: "Failed" },
  "results.downloading": { bn: "ডাউনলোড হচ্ছে...", en: "Downloading..." },
  "results.downloadBtn": { bn: "ডাউনলোড করুন", en: "Download" },
  "results.downloadCard": { bn: "ডাউনলোড রেজাল্ট কার্ড", en: "Download Result Card" },
  "results.preview": { bn: "প্রিভিউ", en: "Preview" },
  "results.pdfFailed": {
    bn: "PDF ডাউনলোড ব্যর্থ হয়েছে। আবার চেষ্টা করুন।",
    en: "PDF download failed. Please try again.",
  },
  "results.totalStudents": { bn: "মোট ছাত্রী", en: "Total Students" },
  "results.passCount": { bn: "উত্তীর্ণ", en: "Passed" },
  "results.failCount": { bn: "অনুত্তীর্ণ", en: "Failed" },

  // ─── Admin ─────────────────────────────────────────────────────
  "admin.tab.content": { bn: "কনটেন্ট", en: "Content" },
  "admin.tab.media": { bn: "মিডিয়া", en: "Media" },
  "admin.tab.notices": { bn: "নোটিশ", en: "Notices" },
  "admin.tab.classes": { bn: "শ্রেণি ও বিষয়", en: "Classes & Subjects" },
  "admin.tab.results": { bn: "ফলাফল", en: "Results" },
  "admin.tab.publicResults": { bn: "পাবলিক পরীক্ষার ফলাফল", en: "Public Exam Results" },
  "admin.tab.contact": { bn: "যোগাযোগ ও সোশ্যাল মিডিয়া", en: "Contact & Social Media" },
  "admin.save": { bn: "তথ্য সংরক্ষণ করুন", en: "Save Changes" },
  "admin.saved": { bn: "তথ্য সফলভাবে আপডেট হয়েছে!", en: "Changes saved successfully!" },
  "admin.logout": { bn: "লগ আউট", en: "Logout" },
  "admin.welcome": { bn: "স্বাগতম", en: "Welcome" },
};

type TranslationMap = typeof translations;

const languageContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: keyof TranslationMap) => string;
}>({ lang: "bn", setLang: () => {}, t: (k) => k as string });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "bn";
    return (window.localStorage.getItem(LANG_KEY) as Lang) || "bn";
  });

  useEffect(() => {
    window.localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang === "bn" ? "bn" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => setLangState(l), []);

  const t = useCallback(
    (key: keyof TranslationMap): string => {
      const entry = translations[key];
      if (!entry) return key;
      return entry[lang] ?? entry.bn;
    },
    [lang],
  );

  return (
    <languageContext.Provider value={{ lang, setLang, t }}>{children}</languageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(languageContext);
}
