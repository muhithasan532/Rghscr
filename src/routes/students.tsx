import { createFileRoute } from "@tanstack/react-router";
import { Users, X, Search, Phone, BookOpen, Wallet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { SkeletonHero, SkeletonCard } from "@/components/ui/skeleton";
import { SCHOOL, schoolName, useCms } from "@/lib/cms";
import { BNG_CLASSES, ACADEMIC_YEARS, STREAM_OPTIONS, DEFAULT_ACADEMIC_YEAR, localizeDigits } from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";
import { fetchStudents, fetchStudentFees, toStudentFee, type StudentRow, type StudentFeeRow } from "@/lib/data-service";
import { FeePanel } from "@/components/FeePanel";

export const Route = createFileRoute("/students")({
  head: () => ({
    meta: [
      { title: "শিক্ষার্থী তালিকা | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content: "রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের শিক্ষার্থীদের তালিকা।",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const { t, lang } = useLanguage();
  const { data } = useCms();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [fees, setFees] = useState<StudentFeeRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [mode, setMode] = useState<"list" | "fees">("list");
  const [klass, setKlass] = useState<string>("১ম");
  const [year, setYear] = useState<string>(data.academicYear ?? DEFAULT_ACADEMIC_YEAR);
  const [group, setGroup] = useState<string>("সব");
  const [selected, setSelected] = useState<StudentRow | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () => {
      Promise.all([fetchStudents(), fetchStudentFees()]).then(([srows, frows]) => {
        if (alive) {
          setStudents(srows);
          setFees(frows);
          setLoaded(true);
        }
      });
    };
    load();
    window.addEventListener("rgghs-cms-updated", load);
    return () => {
      alive = false;
      window.removeEventListener("rgghs-cms-updated", load);
    };
  }, []);

  const feeMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof toStudentFee>>();
    fees
      .filter((f) => (f.academic_year ?? "") === year)
      .forEach((f) => map.set((f.student_id ?? "").trim(), toStudentFee(f)));
    return map;
  }, [fees, year]);

  const filtered = useMemo(
    () =>
      students.filter(
        (s) =>
          (s.class_name ?? "").toString() === klass &&
          (group === "সব" || (s.group_name ?? "").toString() === group) &&
          (s.academic_year ?? "").toString() === year,
      ),
    [students, klass, group, year],
  );

  if (!loaded) {
    return (
      <SiteLayout>
        <SkeletonHero />
        <div className="mx-auto mt-10 max-w-7xl space-y-6 px-4">
          <SkeletonCard lines={2} />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} lines={3} />
            ))}
          </div>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero
        title={t("nav.students")}
        subtitle={`${schoolName(lang, data)} — ${lang === "en" ? "Student Directory" : "শিক্ষার্থী ডিরেক্টরি"}`}
      />

      <section className="mx-auto mt-10 max-w-7xl px-4">
        {/* Mode toggle: student list vs fees */}
        <div className="flex flex-wrap gap-2 rounded-2xl glass p-2">
          <button
            onClick={() => setMode("list")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${mode === "list" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
          >
            <Users className="size-4" /> {lang === "en" ? "Student List" : "শিক্ষার্থী তালিকা"}
          </button>
          <button
            onClick={() => setMode("fees")}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition-colors ${mode === "fees" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
          >
            <Wallet className="size-4" /> {lang === "en" ? "Fees" : "বেতন"}
          </button>
        </div>
        {/* Class tabs */}
        <div className="flex flex-wrap gap-2 rounded-2xl glass p-2">
          {BNG_CLASSES.map((cls) => (
            <button
              key={cls}
              onClick={() => setKlass(cls)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                klass === cls
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent"
              }`}
            >
              {cls}
            </button>
          ))}
        </div>

        {/* Filters + counter */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-bold outline-none focus:ring-2 focus:ring-primary"
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            {mode === "list" && (
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                className="h-10 rounded-xl border border-border bg-card px-3 text-sm font-bold outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="সব">সকল গ্রুপ</option>
                {STREAM_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            )}
          </div>

          {mode === "list" && (
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-bold text-primary">
              <Users className="size-4" />
              মোট শিক্ষার্থী: {localizeDigits(filtered.length, lang)}
            </div>
          )}
        </div>

        {/* List mode: student grid */}
        {mode === "list" && filtered.length === 0 ? (
          <div className="glass mt-8 flex flex-col items-center gap-2 rounded-3xl p-12 text-center">
            <Search className="size-10 text-muted-foreground" />
            <p className="text-muted-foreground">এই শ্রেণিতে কোনো শিক্ষার্থী পাওয়া যায়নি।</p>
          </div>
        ) : mode === "list" ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelected(s)}
                className="glass card-hover rounded-2xl p-5 text-left transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center gap-4">
                  {s.photo_url ? (
                    <img
                      src={s.photo_url}
                      alt={s.name}
                      loading="lazy"
                      className="size-16 rounded-full object-cover"
                    />
                  ) : (
                    <span className="gradient-royal grid size-16 shrink-0 place-items-center rounded-full text-2xl font-bold text-primary-foreground">
                      {s.name?.[0] ?? "?"}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate font-bold">{s.name}</h3>
                    <p className="text-sm text-muted-foreground">রোল: {localizeDigits(s.roll ?? "—", lang)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <FeePanel students={filtered} feeMap={feeMap} showTotal={false} />
          </div>
        )}
      </section>

      <StudentModal student={selected} onClose={() => setSelected(null)} />
    </SiteLayout>
  );
}

function StudentModal({ student, onClose }: { student: StudentRow | null; onClose: () => void }) {
  const { lang } = useLanguage();
  useEffect(() => {
    if (!student) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [student, onClose]);

  if (!student) return null;

  const rows: { label: string; value: string }[] = [
    { label: "শ্রেণি", value: student.class_name ?? "—" },
    { label: "শিক্ষাবর্ষ", value: student.academic_year ?? "—" },
    { label: "শাখা/গ্রুপ", value: student.group_name ?? "—" },
    { label: "শিক্ষার্থী আইডি", value: student.student_id ?? "—" },
    { label: "নিবন্ধন নং", value: student.reg_number ?? "—" },
    { label: "রোল", value: localizeDigits(student.roll ?? "—", lang) },
    { label: "পিতার নাম", value: student.father_name ?? "—" },
    { label: "মাতার নাম", value: student.mother_name ?? "—" },
  ];

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="glass animate-fade-up w-full max-w-lg overflow-hidden rounded-3xl border border-border bg-card shadow-elegant"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="gradient-royal relative flex items-center gap-4 p-6 text-primary-foreground">
          {student.photo_url ? (
            <img
              src={student.photo_url}
              alt={student.name}
              className="size-20 rounded-2xl object-cover"
            />
          ) : (
            <span className="grid size-20 place-items-center rounded-2xl bg-white/20 text-4xl font-bold">
              {student.name?.[0] ?? "?"}
            </span>
          )}
          <div className="min-w-0">
            <h2 className="text-xl font-bold">{student.name}</h2>
            <p className="text-sm opacity-90">
              {student.class_name} — {student.group_name ?? student.academic_year}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="ml-auto grid size-9 place-items-center rounded-full bg-white/20 transition-colors hover:bg-white/30"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6">
          <ul className="space-y-2.5">
            {rows.map((r) => (
              <li
                key={r.label}
                className="flex items-start justify-between gap-4 border-b border-border/60 pb-2 last:border-0"
              >
                <span className="text-sm text-muted-foreground">{r.label}</span>
                <span className="text-right text-sm font-bold">{r.value}</span>
              </li>
            ))}
          </ul>
          {student.mobile_number && (
            <a
              href={`tel:${student.mobile_number}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Phone className="size-4" />
              {student.mobile_number}
            </a>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 border-t border-border/60 p-3 text-[11px] text-muted-foreground">
          <BookOpen className="size-3" />
          {schoolName(lang)}
        </div>
      </div>
    </div>
  );
}
