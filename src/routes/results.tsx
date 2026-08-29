import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  Search,
  Award,
  Download,
  Users,
  User,
  ChevronRight,
  FileDown,
  FileText,
} from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { BengaliInput } from "@/components/ui/BengaliInput";
import { SkeletonHero, SkeletonCard, SkeletonTable } from "@/components/ui/skeleton";
import { PdfPreviewButton } from "@/components/ui/PdfPreview";
import {
  SCHOOL,
  schoolName,
  useCms,
  resolveResult,
  subjectLetterGrade,
  ACADEMIC_YEARS,
  DEFAULT_ACADEMIC_YEAR,
  EXAM_TYPES,
  normDigits,
  localizeDigits,
  localizeExamType,
  classNameEn,
  type StudentResult,
} from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";

/**
 * Computes the class position (শ্রেণীতে অবস্থান) for a roster.
 * Sorted by GPA (desc) then total marks (desc), breaking ties by name.
 * Rank 1 = highest GPA. Failing students rank after all passing students
 * (they are still numbered in GPA order). Ties share no rank (each row is
 * assigned its concrete position).
 */
function withRanks(
  roster: StudentResult[],
): { r: StudentResult; pos: number }[] {
  const scored = roster.map((r) => {
    const { gpa, total } = resolveResult(r);
    return { r, gpa, total };
  });
  scored.sort((a, b) => {
    if (b.gpa !== a.gpa) return b.gpa - a.gpa;
    if (b.total !== a.total) return b.total - a.total;
    return a.r.name.localeCompare(b.r.name);
  });
  return scored.map((s, i) => ({ r: s.r, pos: i + 1 }));
}

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "ফলাফল কর্নার | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content:
          "শ্রেণি ও রোল নম্বর দিয়ে রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের পরীক্ষার ফলাফল অনলাইনে দেখুন।",
      },
      {
        property: "og:title",
        content: "ফলাফল কর্নার | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়",
      },
      { property: "og:description", content: "রোল নম্বর দিয়ে দ্রুত ফলাফল অনুসন্ধান।" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResultsPage,
});

type Mode = "individual" | "classwise" | "publicPdf";

function ResultsPage() {
  const { data, loading } = useCms();
  const { t, lang } = useLanguage();
  const [mode, setMode] = useState<Mode>("individual");
  const [selYear, setSelYear] = useState(data.academicYear ?? DEFAULT_ACADEMIC_YEAR);
  const [selExamType, setSelExamType] = useState(EXAM_TYPES[0] ?? "");

  const availableClasses = useMemo(() => {
    const set = new Set(
      data.results
        .filter((r) => r.year === selYear && r.examType === selExamType)
        .map((r) => r.className),
    );
    return [...set];
  }, [data.results, selYear, selExamType]);

  if (loading) {
    return (
      <SiteLayout>
        <SkeletonHero />
        <section className="mx-auto mt-12 max-w-7xl space-y-6 px-4">
          <div className="glass h-28 rounded-3xl" />
          <SkeletonTable rows={6} cols={7} />
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero title={t("results.hero")} subtitle={t("results.heroSub")} />

      <section lang="bn" className="mx-auto mt-12 max-w-7xl px-4">
        <div className="glass rounded-3xl p-6 sm:p-8">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-sm">
              <span className="font-bold">{t("results.exam")}</span>
              <select
                value={selExamType}
                onChange={(e) => setSelExamType(e.target.value)}
                className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {EXAM_TYPES.map((et) => (
                  <option key={et} value={et}>
                    {localizeExamType(et, lang)}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="font-bold">{t("results.year")}</span>
              <select
                value={selYear}
                onChange={(e) => setSelYear(e.target.value)}
                className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
              >
                {ACADEMIC_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => setMode("individual")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${mode === "individual" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
            >
              <User className="size-4" /> {t("results.individual")}
            </button>
            <button
              onClick={() => setMode("classwise")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${mode === "classwise" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
            >
              <Users className="size-4" /> {t("results.classwise")}
            </button>
            {data.publicResults.length > 0 && (
              <button
                onClick={() => setMode("publicPdf")}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${mode === "publicPdf" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
              >
                <FileText className="size-4" /> {t("results.publicResults")}
              </button>
            )}
          </div>
        </div>

        {mode === "individual" ? (
          <IndividualSearch data={data} selYear={selYear} selExamType={selExamType} />
        ) : mode === "classwise" ? (
          <ClasswiseRoster
            data={data}
            selYear={selYear}
            selExamType={selExamType}
            availableClasses={availableClasses}
          />
        ) : mode === "publicPdf" ? (
          <PublicResultsSection publicResults={data.publicResults} />
        ) : null}
      </section>
    </SiteLayout>
  );
}

function IndividualSearch({
  data,
  selYear,
  selExamType,
}: {
  data: ReturnType<typeof useCms>["data"];
  selYear: string;
  selExamType: string;
}) {
  const { t } = useLanguage();
  const [studentId, setStudentId] = useState("");
  const [selClass, setSelClass] = useState("");
  const [result, setResult] = useState<StudentResult | null>(null);
  const [searched, setSearched] = useState(false);

  const classes = useMemo(() => {
    const set = new Set(
      data.results
        .filter((r) => r.year === selYear && r.examType === selExamType)
        .map((r) => r.className),
    );
    return [...set];
  }, [data.results, selYear, selExamType]);

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const found = data.results.find(
      (r) =>
        r.className === selClass &&
        normDigits(r.studentId).trim() === normDigits(studentId).trim() &&
        r.year === selYear &&
        r.examType === selExamType,
    );
    setResult(found ?? null);
    setSearched(true);
  };

  return (
    <div className="mt-6">
      <form onSubmit={onSearch} className="glass rounded-2xl p-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block text-sm">
            <span className="font-bold">{t("results.class")}</span>
            <select
              value={selClass}
              onChange={(e) => setSelClass(e.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">{t("results.selectClass")}</option>
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-bold">{t("results.studentId")}</span>
            <BengaliInput
              required
              value={studentId}
              onChange={setStudentId}
              placeholder={t("results.studentIdPlaceholder")}
              className="mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
            >
              <Search className="size-4" /> {t("results.viewResult")}
            </button>
          </div>
        </div>
      </form>

      {searched && !result && (
        <p className="glass mt-6 rounded-2xl p-8 text-center text-muted-foreground">
          {t("results.noResult")}
        </p>
      )}

      {result && <ResultCard result={result} />}
    </div>
  );
}

function ClasswiseRoster({
  data,
  selYear,
  selExamType,
  availableClasses,
}: {
  data: ReturnType<typeof useCms>["data"];
  selYear: string;
  selExamType: string;
  availableClasses: string[];
}) {
  const { t, lang } = useLanguage();
  const [activeClass, setActiveClass] = useState(availableClasses[0] ?? "");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (availableClasses.length > 0 && !availableClasses.includes(activeClass)) {
      setActiveClass(availableClasses[0] ?? "");
    }
  }, [availableClasses, activeClass]);

  const roster = useMemo(
    () =>
      data.results
        .filter(
          (r) => r.className === activeClass && r.year === selYear && r.examType === selExamType,
        )
        .sort((a, b) => {
          const ar = normDigits(a.roll);
          const br = normDigits(b.roll);
          if (ar && br) return ar.localeCompare(br, undefined, { numeric: true });
          if (ar) return -1;
          if (br) return 1;
          return normDigits(a.studentId).localeCompare(normDigits(b.studentId));
        }),
    [data.results, activeClass, selYear, selExamType],
  );

  const rosterHasRoll = useMemo(() => roster.some((r) => (r.roll ?? "").trim() !== ""), [roster]);

  // Class position (শ্রেণীতে অবস্থান), computed automatically by GPA then total.
  const ranked = useMemo(() => withRanks(roster), [roster]);

  const cls = data.schoolClasses.find((c) => c.name === activeClass);
  const classSubjects = cls?.subjects ?? [];

  // Prefer subjects present in the actual roster (covers CSV/manual data even when
  // the class's subject list is empty in schoolClasses), else fall back to classSubjects.
  const rosterSubjects = useMemo(() => {
    const set = new Set<string>();
    roster.forEach((r) => (r.subjects ?? []).forEach((m) => set.add(m.subject)));
    return set.size > 0 ? Array.from(set) : classSubjects;
  }, [roster, classSubjects]);

  const downloadClassPdf = useCallback(async () => {
    if (roster.length === 0) return;
    setDownloading(true);
    try {
      const el = buildClassPdfElement({
        ranked,
        schoolName: schoolName(lang, data),
        className: lang === "en" ? classNameEn(activeClass) : activeClass,
        examType: localizeExamType(selExamType, lang),
        year: selYear,
        subjects: rosterSubjects,
        includeRoll: rosterHasRoll,
        lang,
      });
      await elementToPdf(
        el,
        `${lang === "en" ? classNameEn(activeClass) : activeClass}_${selExamType}_${selYear}_ফলাফল.pdf`,
        "landscape",
      );
    } catch (err) {
      console.error("Class PDF generation error:", err);
      const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      alert(`PDF ব্যর্থ: ${detail}`);
    } finally {
      setDownloading(false);
    }
  }, [roster, ranked, activeClass, selExamType, selYear, rosterSubjects, rosterHasRoll, lang, data]);

  return (
    <div className="mt-6">
      {availableClasses.length === 0 ? (
        <p className="glass rounded-2xl p-8 text-center text-muted-foreground">
          {t("results.noClassResult")}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {availableClasses.map((clsName) => (
              <button
                key={clsName}
                onClick={() => setActiveClass(clsName)}
                className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold transition-colors ${activeClass === clsName ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
              >
                {lang === "en" ? classNameEn(clsName) : clsName} {t("results.class")} <ChevronRight className="size-3" />
              </button>
            ))}
          </div>

          {roster.length > 0 && (
            <div className="glass mt-4 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold">
                  {lang === "en" ? classNameEn(activeClass) : activeClass} {t("results.class")} — {t("results.resultSheet")}
                </h4>
                <button
                  onClick={downloadClassPdf}
                  disabled={downloading}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-105 disabled:opacity-50"
                >
                  <FileDown className="size-3" />{" "}
                  {downloading ? t("results.downloading") : t("results.pdfDownload")}
                </button>
              </div>
            </div>
          )}

          {roster.length === 0 ? (
            <p className="glass mt-6 rounded-2xl p-8 text-center text-muted-foreground">
              {t("results.noClassData")}
            </p>
          ) : (
            <div className="glass mt-6 overflow-hidden rounded-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4">
                <h3 className="font-bold">
                  {lang === "en" ? classNameEn(activeClass) : activeClass} {t("results.class")} — {localizeExamType(selExamType, lang)} ({selYear})
                </h3>
                <p className="text-sm font-bold text-muted-foreground">
                  {t("results.totalStudents")}: {roster.length} | {t("results.passCount")}:{" "}
                  {roster.filter((r) => resolveResult(r).passed).length} |{" "}
                  {t("results.failCount")}: {roster.filter((r) => !resolveResult(r).passed).length}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-t bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-bold">
                        {t("results.studentId")}
                      </th>
                      {rosterHasRoll && (
                        <th className="px-4 py-3 text-left text-xs font-bold">
                          {t("results.rollNo")}
                        </th>
                      )}
                      <th className="px-4 py-3 text-left text-xs font-bold">নাম</th>
                      <th className="px-4 py-3 text-left text-xs font-bold">বিভাগ</th>
                      {rosterSubjects.map((s) => (
                        <th key={s} className="px-4 py-3 text-center text-xs font-bold">
                          {s}
                        </th>
                      ))}
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.totalMarks")}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.averageMarks")}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.gpa")}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.grade")}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.rank")}
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-bold">
                        {t("results.status")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ranked.map(({ r, pos }) => {
                      const { gpa, total, letterGrade, passed } = resolveResult(r);
                      const avg =
                        r.subjects.length > 0
                          ? Math.round((total / r.subjects.length) * 100) / 100
                          : 0;
                      return (
                        <tr key={r.id} className="border-t transition-colors hover:bg-muted/30">
                          <td className="px-4 py-3 font-bold">
                            {localizeDigits(r.studentId, lang)}
                          </td>
                          {rosterHasRoll && (
                            <td className="px-4 py-3">{localizeDigits(r.roll, lang)}</td>
                          )}
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {r.photo ? (
                                <img
                                  src={r.photo}
                                  alt=""
                                  className="size-8 rounded-full object-cover"
                                />
                              ) : (
                                <span className="grid size-8 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                  {r.name[0]}
                                </span>
                              )}
                              {r.name}
                            </div>
                          </td>
                          <td className="px-4 py-3">{r.group}</td>
                          {rosterSubjects.map((s) => {
                            const sm = r.subjects.find((m) => m.subject === s);
                            return (
                              <td key={s} className="px-4 py-3 text-center">
                                {sm != null ? sm.marks : "—"}
                              </td>
                            );
                          })}
                          <td className="px-4 py-3 text-center font-bold">{localizeDigits(total, lang)}</td>
                          <td className="px-4 py-3 text-center font-bold">{localizeDigits(String(avg), lang)}</td>
                          <td className="px-4 py-3 text-center font-bold">{gpa.toFixed(2)}</td>
                          <td className="px-4 py-3 text-center font-bold">{letterGrade}</td>
                          <td className="px-4 py-3 text-center font-bold">
                            {passed ? localizeDigits(pos, lang) : "—"}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-bold ${passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                            >
                              {passed ? t("results.passed") : t("results.failed")}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function PublicResultsSection({
  publicResults,
}: {
  publicResults: { id: string; title: string; pdf: string }[];
}) {
  const { t } = useLanguage();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="mt-6 space-y-4">
      <div className="glass rounded-2xl p-6">
        <h3 className="text-lg font-bold">{t("results.publicResults")}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{t("results.publicDesc")}</p>
      </div>

      {publicResults.length === 0 && (
        <p className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
          {t("results.noPublic")}
        </p>
      )}

      {publicResults.map((pr) => {
        const isOpen = expandedId === pr.id;
        const hasPdf = Boolean(pr.pdf);
        return (
          <div key={pr.id} className="glass overflow-hidden rounded-2xl">
            <button
              onClick={() => setExpandedId(isOpen ? null : pr.id)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-muted/30"
            >
              <div className="flex items-center gap-3">
                <span className="gradient-royal grid size-11 shrink-0 place-items-center rounded-xl text-primary-foreground">
                  <FileText className="size-5" />
                </span>
                <div className="min-w-0">
                  <h4 className="font-bold leading-snug">{pr.title || "শিরোনাহীন"}</h4>
                  <p className="text-xs text-muted-foreground">
                    {hasPdf ? t("results.hasPdf") : t("results.noPdf")}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {hasPdf && (
                  <>
                    <span onClick={(e) => e.stopPropagation()}>
                      <PdfPreviewButton
                        url={pr.pdf}
                        title={pr.title || "ফলাফল"}
                        label={t("results.preview")}
                      />
                    </span>
                    <a
                      href={pr.pdf}
                      download={pr.title ? `${pr.title}.pdf` : "ফলাফল.pdf"}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-105"
                    >
                      <FileDown className="size-3" /> {t("results.downloadPdf")}
                    </a>
                  </>
                )}
                <ChevronRight
                  className={`size-5 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`}
                />
              </div>
            </button>

            {isOpen && hasPdf && (
              <div className="border-t px-5 pb-5 pt-4">
                <p className="mb-3 text-xs font-bold text-muted-foreground">
                  {t("notice.pdfPreview")}
                </p>
                <div className="overflow-hidden rounded-xl border">
                  <iframe src={pr.pdf} title={pr.title} className="h-[600px] w-full bg-white" />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Renders a detached HTMLElement to a multi-page A4 PDF using the modern
 * html2canvas + jsPDF. html2canvas cannot parse the page's oklch() theme colors,
 * so we temporarily override every theme custom-property to plain hex for the
 * duration of the capture, then remove the override. Bengali text rasterizes
 * correctly through the canvas.
 */
async function elementToPdf(
  el: HTMLElement,
  filename: string,
  orientation: "portrait" | "landscape" = "portrait",
): Promise<void> {
  let styleEl: HTMLStyleElement | null = null;
  try {
    const html2canvas = (await import("html2canvas")).default;
    const { jsPDF } = await import("jspdf");

    document.body.appendChild(el);

    styleEl = document.createElement("style");
    styleEl.id = "pdf-oklch-neutralizer";
    styleEl.textContent = `:root{
      --background:#f7f9fc;--foreground:#0f172a;--card:#ffffff;--card-foreground:#0f172a;
      --popover:#ffffff;--popover-foreground:#0f172a;--primary:#1d4ed8;--primary-foreground:#f8fafc;
      --primary-glow:#2563eb;--secondary:#eef2f7;--secondary-foreground:#22304a;--muted:#eef3f8;
      --muted-foreground:#55657d;--accent:#3f8f9f;--accent-foreground:#f8fafc;--gold:#d9b34a;
      --gold-foreground:#3b2f1a;--destructive:#c04040;--destructive-foreground:#f8fafc;
      --border:#dbe4ee;--input:#dbe4ee;--ring:#2f6bdb;--glass-bg:rgba(255,255,255,.62);
      --glass-border:rgba(255,255,255,.55);}
      .dark{--background:#1a2030;--foreground:#f1f5f9;--card:#222a3d;--card-foreground:#f1f5f9;
      --popover:#222a3d;--popover-foreground:#f1f5f9;--primary:#4f7df0;--primary-foreground:#0f1b2e;
      --primary-glow:#6d8ff0;--secondary:#2a3450;--secondary-foreground:#f1f5f9;--muted:#27324a;
      --muted-foreground:#aebbd1;--accent:#58b5c4;--accent-foreground:#11222b;--gold:#d9b34a;
      --gold-foreground:#33291a;--destructive:#c65b5b;--destructive-foreground:#11222b;
      --border:rgba(255,255,255,.12);--input:rgba(255,255,255,.16);--ring:#5f83f0;
      --glass-bg:rgba(35,45,70,.6);--glass-border:rgba(255,255,255,.12);}`;
    document.head.appendChild(styleEl);

    await new Promise((r) => setTimeout(r, 120));

    const canvas = await html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
    });

    const img = canvas.toDataURL("image/jpeg", 0.95);
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 8;
    const imgW = pageW - margin * 2;
    const imgH = (canvas.height * imgW) / canvas.width;
    let heightLeft = imgH;
    let position = margin;
    pdf.addImage(img, "JPEG", margin, position, imgW, imgH);
    heightLeft -= pageH - margin * 2;
    while (heightLeft > 0) {
      position = heightLeft - imgH;
      pdf.addPage();
      pdf.addImage(img, "JPEG", margin, position, imgW, imgH);
      heightLeft -= pageH - margin * 2;
    }
    pdf.save(filename);
  } finally {
    if (el?.parentNode) el.parentNode.removeChild(el);
    if (styleEl?.parentNode) styleEl.parentNode.removeChild(styleEl);
  }
}

function buildPdfElement(
  result: StudentResult,
  o: { gpa: number; total: number; avg: number; letterGrade: string; passed: boolean },
  lang: "en" | "bn",
  schoolName: string,
): HTMLElement {
  const el = document.createElement("div");
  el.style.position = "absolute";
  el.style.left = "-9999px";
  el.style.top = "0";
  el.style.width = "720px";
  el.style.background = "#ffffff";
  el.style.color = "#111827";
  el.style.fontFamily = "'Hind Siliguri','Noto Sans Bengali','Baloo Da 2',sans-serif";
  el.style.fontSize = "14px";
  el.style.padding = "24px";

  const row = (label: string, value: string) =>
    `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;">
       <div style="font-size:11px;color:#64748b;">${label}</div>
       <div style="font-weight:700;margin-top:2px;">${value}</div>
     </div>`;

  let marksHtml = "";
  if (result.subjects.length > 0) {
    const rowsHtml = result.subjects
      .map((sm) => {
        const { grade: g } = subjectLetterGrade(sm, result.examType, result.group);
        return `<tr>
          <td style="border:1px solid #e2e8f0;padding:7px 10px;">${sm.subject}</td>
          <td style="border:1px solid #e2e8f0;padding:7px 10px;text-align:center;">${sm.marks}</td>
          <td style="border:1px solid #e2e8f0;padding:7px 10px;text-align:center;">${g}</td>
        </tr>`;
      })
      .join("");
    marksHtml = `
      <div style="margin-top:18px;">
        <div style="font-weight:700;font-size:13px;margin-bottom:8px;">বিষয় ও নম্বর</div>
        <table style="width:100%;border-collapse:collapse;font-size:12px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="border:1px solid #e2e8f0;padding:7px 10px;text-align:left;">বিষয়</th>
              <th style="border:1px solid #e2e8f0;padding:7px 10px;">প্রাপ্ত নম্বর</th>
              <th style="border:1px solid #e2e8f0;padding:7px 10px;">গ্রেড</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
  }

  const infoHtml = [
    ["আইডি", result.studentId],
    ["শ্রেণি", lang === "en" ? classNameEn(result.className) : result.className],
    ["রোল", result.roll],
    ["বিভাগ", result.group],
    ["পরীক্ষা", localizeExamType(result.examType, lang)],
    ["সাল", result.year],
  ]
    .map(([k, v]) => row(k ?? "", v ?? ""))
    .join("");

  const statusColor = o.passed ? "#16a34a" : "#dc2626";
  const statusText = o.passed ? "উত্তীর্ণ" : "অনুত্তীর্ণ";

  el.innerHTML = `
    <div style="text-align:center;border-bottom:2px solid #1d4ed8;padding-bottom:12px;margin-bottom:16px;">
      <div style="font-size:19px;font-weight:800;color:#1d4ed8;">${schoolName}</div>
      <div style="font-size:11px;color:#475569;margin-top:3px;">রেজাল্ট কার্ড</div>
    </div>
    <div style="display:flex;gap:16px;align-items:flex-start;">
      <div style="width:110px;height:132px;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;flex:none;background:#f8fafc;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;color:#1d4ed8;">
        ${
          result.photo
            ? `<img src="${result.photo}" alt="" style="width:100%;height:100%;object-fit:cover;" />`
            : `${(result.name || "ছাত্রী")[0] ?? ""}`
        }
      </div>
      <div style="flex:1;">
        <div style="font-size:17px;font-weight:800;">${result.name}</div>
        <div style="font-size:11px;color:#64748b;margin-top:2px;">${localizeExamType(result.examType, lang)} — ${result.year}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:12px;">${infoHtml}</div>
      </div>
    </div>
    ${marksHtml}
    <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-top:18px;">
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:20px;font-weight:800;color:#1d4ed8;">${o.total}</div>
        <div style="font-size:11px;color:#64748b;">মোট নম্বর</div>
      </div>
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:20px;font-weight:800;color:#1d4ed8;">${o.gpa.toFixed(2)}</div>
        <div style="font-size:11px;color:#64748b;">গ্রেড পয়েন্ট</div>
      </div>
      <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:20px;font-weight:800;color:#1d4ed8;">${o.letterGrade}</div>
        <div style="font-size:11px;color:#64748b;">গ্রেড</div>
      </div>
      <div style="background:#fef3c7;border:1px solid #fcd34d;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:20px;font-weight:800;color:#92400e;">${result.rank || "—"}</div>
        <div style="font-size:11px;color:#92400e;">শ্রেণীতে অবস্থান</div>
      </div>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px;text-align:center;">
        <div style="font-size:20px;font-weight:800;color:${statusColor};">${statusText}</div>
        <div style="font-size:11px;color:#64748b;">ফলাফল</div>
      </div>
    </div>
    <div style="text-align:center;font-size:10px;color:#94a3b8;margin-top:20px;border-top:1px solid #e2e8f0;padding-top:10px;">
      ${schoolName}
    </div>
  `;

  return el;
}

/** Builds a class-wise result sheet element (hex colors only) for PDF download. */
function buildClassPdfElement({
  ranked,
  schoolName,
  className,
  examType,
  year,
  subjects,
  includeRoll,
  lang,
}: {
  ranked: { r: StudentResult; pos: number }[];
  schoolName: string;
  className: string;
  examType: string;
  year: string;
  subjects: string[];
  includeRoll: boolean;
  lang: "bn" | "en";
}): HTMLElement {
  const el = document.createElement("div");
  el.style.position = "absolute";
  el.style.left = "-9999px";
  el.style.top = "0";
  el.style.width = "1200px";
  el.style.background = "#ffffff";
  el.style.color = "#111827";
  el.style.fontFamily = "'Hind Siliguri','Noto Sans Bengali',sans-serif";
  el.style.fontSize = "11px";
  el.style.padding = "20px";

  const thStyle = "border:1px solid #cbd5e1;padding:5px 7px;text-align:center;background:#eef2f7;font-weight:700;";
  const tdStyle = "border:1px solid #e2e8f0;padding:4px 7px;text-align:center;";
  const tdLeft = "border:1px solid #e2e8f0;padding:4px 7px;text-align:left;";

  const L = (bn: string, en: string) => (lang === "en" ? en : bn);

  const headCols =
    `<th style="${thStyle}">${L("আইডি", "ID")}</th>` +
    (includeRoll ? `<th style="${thStyle}">${L("রোল", "Roll")}</th>` : "") +
    `<th style="${thStyle}">${L("নাম", "Name")}</th>` +
    `<th style="${thStyle}">${L("বিভাগ", "Group")}</th>` +
    subjects.map((s) => `<th style="${thStyle}">${s}</th>`).join("") +
    `<th style="${thStyle}">${L("মোট", "Total")}</th>` +
    `<th style="${thStyle}">${L("গড় নম্বর", "Average")}</th>` +
    `<th style="${thStyle}">GPA</th>` +
    `<th style="${thStyle}">${L("গ্রেড", "Grade")}</th>` +
    `<th style="${thStyle}">${L("শ্রেণীতে অবস্থান", "Position")}</th>` +
    `<th style="${thStyle}">${L("ফলাফল", "Status")}</th>`;

  const bodyRows = ranked
    .map(({ r, pos }) => {
      const { gpa, total, letterGrade, passed } = resolveResult(r);
      const avg = r.subjects.length > 0 ? Math.round((total / r.subjects.length) * 100) / 100 : 0;
      const marks = subjects
        .map((s) => {
          const sm = r.subjects.find((m) => m.subject === s);
          const val = sm != null ? sm.marks : "—";
          return `<td style="${tdStyle}">${val}</td>`;
        })
        .join("");
      const status = passed ? `<b style="color:#15803d;">${L("পাস", "Pass")}</b>` : `<b style="color:#b91c1c;">${L("ফেল", "Fail")}</b>`;
      return (
        `<tr>` +
        `<td style="${tdStyle}">${r.studentId || "—"}</td>` +
        (includeRoll ? `<td style="${tdStyle}">${r.roll || "—"}</td>` : "") +
        `<td style="${tdLeft}">${r.name}</td>` +
        `<td style="${tdStyle}">${r.group}</td>` +
        `${marks}` +
        `<td style="${tdStyle};font-weight:700;">${localizeDigits(total, lang)}</td>` +
        `<td style="${tdStyle}">${localizeDigits(String(avg), lang)}</td>` +
        `<td style="${tdStyle};font-weight:700;">${gpa.toFixed(2)}</td>` +
        `<td style="${tdStyle}">${letterGrade}</td>` +
        `<td style="${tdStyle};font-weight:700;">${passed ? localizeDigits(pos, lang) : "—"}</td>` +
        `<td style="${tdStyle}">${status}</td>` +
        `</tr>`
      );
    })
    .join("");

  el.innerHTML = `
    <div style="text-align:center;border-bottom:2px solid #1d4ed8;padding-bottom:10px;margin-bottom:14px;">
      <div style="font-size:18px;font-weight:800;color:#1d4ed8;">${schoolName}</div>
      <div style="font-size:12px;font-weight:700;color:#334155;margin-top:4px;">
        ${className} ${L("শ্রেণি", "Class")} — ${examType} (${year})
      </div>
      <div style="font-size:10px;color:#64748b;margin-top:2px;">${L("ফলাফলের তালিকা", "Merit List")}</div>
    </div>
    <table style="width:100%;border-collapse:collapse;">
      <thead><tr>${headCols}</tr></thead>
      <tbody>${bodyRows}</tbody>
    </table>
  `;

  return el;
}

function ResultCard({ result }: { result: StudentResult }) {
  const { gpa, total, letterGrade, passed } = resolveResult(result);
  const avg = result.subjects.length > 0 ? total / result.subjects.length : 0;
  const { t, lang } = useLanguage();
  const { data } = useCms();
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      const el = buildPdfElement(
        result,
        { gpa, total, avg, letterGrade, passed },
        lang,
        schoolName(lang, data),
      );
      const filename = `${result.name || "ছাত্রী"}_${result.className}_${result.roll}_ফলাফল.pdf`;
      await elementToPdf(el, filename);
    } catch (err) {
      console.error("PDF generation error:", err);
      const detail = err instanceof Error ? `${err.name}: ${err.message}` : String(err);
      alert(`PDF ব্যর্থ: ${detail}`);
    } finally {
      setDownloading(false);
    }
  }, [result, t]);

  return (
    <div className="animate-fade-up mt-6">
      <div className="glass overflow-hidden rounded-3xl">
        <div
          ref={cardRef}
          style={{ fontFamily: "'Hind Siliguri', 'Noto Sans Bengali', sans-serif" }}
        >
          <div className="gradient-royal flex items-center justify-between px-6 py-5 text-primary-foreground">
            <div className="flex items-center gap-3">
              <Award className="size-7" />
              <div>
                <p
                  style={{ fontFamily: "'Baloo Da 2', 'Hind Siliguri', sans-serif" }}
                  className="text-xl font-bold"
                >
                  {result.name}
                </p>
                <p className="text-xs opacity-90">
                  {localizeExamType(result.examType, lang)} — {result.year}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-start gap-4">
              {result.photo ? (
                <img
                  src={result.photo}
                  alt={result.name}
                  className="w-36 h-44 rounded-xl object-cover"
                />
              ) : (
                <span className="grid w-36 h-44 place-items-center rounded-xl bg-primary/10 text-3xl font-bold text-primary">
                  {result.name[0]}
                </span>
              )}
              <dl className="grid flex-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
                {[
                  [t("results.studentId"), localizeDigits(result.studentId, lang)],
                  [t("results.class"), lang === "en" ? classNameEn(result.className) : result.className],
                  [t("results.rollNo"), localizeDigits(result.roll, lang)],
                  ["বিভাগ", result.group],
                  [t("results.exam"), localizeExamType(result.examType, lang)],
                  [t("results.year"), result.year],
                ].map(([k, v]) => (
                  <div key={k} className="bg-card px-4 py-3">
                    <dt className="text-xs text-muted-foreground">{k}</dt>
                    <dd className="mt-1 font-bold">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {result.subjects.length > 0 && (
              <div className="mt-5">
                <h4 className="text-sm font-bold">{t("results.subMarks")}</h4>
                <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {result.subjects.map((sm, i) => {
                    const { grade: subGrade } = subjectLetterGrade(
                      sm,
                      result.examType,
                      result.group,
                    );
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"
                      >
                        <span>{sm.subject}</span>
                        <span className="font-bold">
                          {sm.marks}{" "}
                          <span className="text-xs text-muted-foreground">({subGrade})</span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-primary/5 p-4 text-center">
                <p className="text-2xl font-bold text-primary">{total}</p>
                <p className="text-xs text-muted-foreground">{t("results.totalMarks")}</p>
              </div>
              <div className="rounded-xl bg-primary/5 p-4 text-center">
                <p className="text-2xl font-bold text-primary">{gpa.toFixed(2)}</p>
                <p className="text-xs text-muted-foreground">{t("results.gpa")}</p>
              </div>
              <div className="rounded-xl bg-primary/5 p-4 text-center">
                <p className="text-2xl font-bold text-primary">{letterGrade}</p>
                <p className="text-xs text-muted-foreground">{t("results.grade")}</p>
              </div>
              <div className={`rounded-xl p-4 text-center ${passed ? "bg-green-50" : "bg-red-50"}`}>
                <p
                  className={`text-2xl font-bold ${passed ? "text-green-600" : "text-destructive"}`}
                >
                  {passed ? t("results.passed") : t("results.failed")}
                </p>
                <p className="text-xs text-muted-foreground">{t("results.status")}</p>
              </div>
            </div>
          </div>

          <div className="border-t px-6 py-3 text-center text-xs text-muted-foreground">
            {schoolName(lang, data)} • EIIN: {localizeDigits(data.eiin, lang)}
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-end">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-50"
        >
          <Download className="size-4" />{" "}
          {downloading ? t("results.downloading") : t("results.downloadCard")}
        </button>
      </div>
    </div>
  );
}
