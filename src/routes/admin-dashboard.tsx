import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import {
  Bell,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Plus,
  Save,
  Trash2,
  GraduationCap,
  Pencil,
  Check,
  X,
  Users,
  Shield,
  FileArchive,
  Upload,
  IdCard,
  Wallet,
  RefreshCw,
  Info,
  Download,
} from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { DropZone, MultiDropZone, PdfDropZone } from "@/components/ui/DropZone";
import { BengaliInput, BengaliTextarea } from "@/components/ui/BengaliInput";
import {
  AUTH_KEY,
  SCHOOL,
  isLoggedIn,
  uid,
  useCms,
  resolveResult,
  subjectRulesFor,
  classDivisionList,
  classSubjectsFor,
  effectiveRule,
  RESULT_RULES,
  SUBJECT_FULL_MARKS,
  PASSING_MARKS,
  ACADEMIC_YEARS,
  ACADEMIC_YEARS_WIDE,
  DEFAULT_ACADEMIC_YEAR,
  toBnNum,
  GROUPS,
  EXAM_TYPES,
  type CmsData,
  type StudentResult,
  type SubjectMark,
  type StudentFee,
} from "@/lib/cms";
import {
  fetchSettings,
  saveSettings as dsSaveSettings,
  saveNotices,
  saveResults,
  savePublicResults,
  saveSocialLinks,
  fetchTeachers,
  upsertTeachers,
  deleteTeacher,
  fetchGoverningBody,
  upsertGoverningBody,
  deleteGoverningBody,
  fetchStudents,
  upsertStudents,
  deleteStudent,
  fetchStudentFees,
  saveStudentFees,
  rolloverStudentFees,
  toStudentFee,
  type TeacherStaffRow,
  type GoverningBodyRow,
  type StudentRow,
  type StudentFeeRow,
} from "@/lib/data-service";
import { BNG_CLASSES, STREAM_OPTIONS } from "@/lib/cms";
import type { Json } from "@/integrations/supabase/types";
import { FeePanel } from "@/components/FeePanel";

export const Route = createFileRoute("/admin-dashboard")({
  head: () => ({
    meta: [
      { title: "এডমিন ড্যাশবোর্ড | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content:
          "নোটিশ, ফলাফল, স্লাইডার ছবি ও ওয়েবসাইটের কনটেন্ট পরিচালনার জন্য বিদ্যালয়ের এডমিন ড্যাশবোর্ড।",
      },
      {
        property: "og:title",
        content: "এডমিন ড্যাশবোর্ড | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়",
      },
      { property: "og:description", content: "কনটেন্ট, নোটিশ ও ফলাফল ব্যবস্থাপনা।" },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboard,
});

const TABS = [
  { id: "settings", label: "সেটিংস ও মিডিয়া", icon: LayoutDashboard },
  { id: "homepage", label: "হোমপেজ", icon: ImageIcon },
  { id: "aboutAcademics", label: "আমাদের সম্পর্কে ও শিক্ষা", icon: GraduationCap },
  { id: "notices", label: "নোটিশ", icon: Bell },
  { id: "results", label: "ফলাফল", icon: FileText },
  { id: "students", label: "শিক্ষার্থী", icon: IdCard },
  { id: "management", label: "ব্যবস্থাপনা", icon: Users },
  { id: "contact", label: "যোগাযোগ ও সোশ্যাল", icon: MapPin },
] as const;

const input =
  "mt-2 w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm leading-relaxed outline-none focus:ring-2 focus:ring-ring min-h-[2.5rem]";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]";
const btnSm =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground transition-transform hover:scale-[1.02]";
const btnGhost =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-bold text-secondary-foreground transition-colors hover:bg-accent";

function Field({
  label,
  value,
  onChange,
  rows,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="font-bold">{label}</span>
      {rows ? (
        <BengaliTextarea
          rows={rows}
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          className={input}
        />
      ) : (
        <BengaliInput
          value={value}
          placeholder={placeholder}
          onChange={onChange}
          className={input}
        />
      )}
    </label>
  );
}

function BiField({
  labelBn,
  labelEn,
  valueBn,
  valueEn,
  onChangeBn,
  onChangeEn,
  rows,
  placeholder,
}: {
  labelBn: string;
  labelEn: string;
  valueBn: string;
  valueEn: string;
  onChangeBn: (v: string) => void;
  onChangeEn: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field
        label={`${labelBn} (বাংলা)`}
        value={valueBn}
        onChange={onChangeBn}
        {...(rows !== undefined ? { rows } : {})}
        {...(placeholder !== undefined ? { placeholder } : {})}
      />
      <Field
        label={`${labelEn} (English)`}
        value={valueEn}
        onChange={onChangeEn}
        {...(rows !== undefined ? { rows } : {})}
        placeholder={placeholder ?? "English version"}
      />
    </div>
  );
}

type SettingsMap = Record<string, { bn: string; en: string }>;

function AdminDashboard() {
  const navigate = useNavigate();
  const { data, update } = useCms();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("settings");
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<SettingsMap>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  // Current academic year configured in Settings & Media (academic.currentYear).
  const currentYear =
    settings["academic.currentYear"]?.bn ?? settings["academic.currentYear"]?.en ?? DEFAULT_ACADEMIC_YEAR;

  useEffect(() => {
    if (!isLoggedIn()) navigate({ to: "/admin-login" });
    else setReady(true);
  }, [navigate]);

  useEffect(() => {
    if (!ready) return;
    fetchSettings().then((s) => {
      if (Object.keys(s).length > 0) setSettings(s);
    });
  }, [ready]);

  const flash = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const logout = () => {
    window.sessionStorage.removeItem(AUTH_KEY);
    navigate({ to: "/admin-login" });
  };

  const saveSettingsTab = async (
    entries: { key: string; value_bn: string; value_en: string }[],
  ) => {
    setSaving(true);
    try {
      const res = await dsSaveSettings(entries);
      if (res.ok) {
        flash("সফলভাবে সংরক্ষিত হয়েছে!");
        setSettings((prev) => {
          const next = { ...prev };
          for (const e of entries) next[e.key] = { bn: e.value_bn, en: e.value_en };
          return next;
        });
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else {
        flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।"}`, false);
      }
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  const sv = (key: string) => settings[key]?.bn ?? "";
  const svEn = (key: string) => settings[key]?.en ?? "";

  const updateSetting = (key: string, lang: "bn" | "en", val: string) => {
    setSettings((prev) => ({
      ...prev,
      [key]: {
        bn: lang === "bn" ? val : (prev[key]?.bn ?? ""),
        en: lang === "en" ? val : (prev[key]?.en ?? ""),
      },
    }));
  };

  if (!ready) return null;

  return (
    <SiteLayout>
      <section lang="bn" className="mx-auto max-w-7xl px-4 py-12">
        <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
          <div>
            <h1 className="text-2xl font-bold">এডমিন ড্যাশবোর্ড</h1>
            <p className="text-sm text-muted-foreground">{SCHOOL.name} — কনটেন্ট ব্যবস্থাপনা</p>
          </div>
          <button
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full bg-destructive px-5 py-2.5 text-sm font-bold text-destructive-foreground"
          >
            <LogOut className="size-4" /> লগআউট
          </button>
        </div>

        {toast && (
          <div
            className={`animate-fade-up mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${toast.ok ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400" : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"}`}
          >
            {toast.ok ? <Check className="size-4" /> : <X className="size-4" />} {toast.msg}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                tab === t.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
              }`}
            >
              <t.icon className="size-4" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "settings" && (
          <SettingsTab
            settings={settings}
            updateSetting={updateSetting}
            sv={sv}
            svEn={svEn}
            saveSettingsTab={saveSettingsTab}
            saving={saving}
            data={data}
            update={update}
            flash={flash}
          />
        )}
        {tab === "homepage" && (
          <HomepageTab
            settings={settings}
            updateSetting={updateSetting}
            sv={sv}
            svEn={svEn}
            saveSettingsTab={saveSettingsTab}
            saving={saving}
            data={data}
            update={update}
            flash={flash}
          />
        )}
        {tab === "aboutAcademics" && (
          <AboutAcademicsTab
            settings={settings}
            updateSetting={updateSetting}
            sv={sv}
            svEn={svEn}
            saveSettingsTab={saveSettingsTab}
            saving={saving}
            data={data}
            update={update}
            flash={flash}
          />
        )}
        {tab === "notices" && (
          <NoticesTab data={data} update={update} flash={flash} />
        )}
        {tab === "results" && (
          <ResultsTab data={data} update={update} flash={flash} currentYear={currentYear} />
        )}
        {tab === "students" && <StudentsPanel flash={flash} currentYear={currentYear} />}
        {tab === "management" && <ManagementTab flash={flash} />}
        {tab === "contact" && (
          <ContactTab
            settings={settings}
            updateSetting={updateSetting}
            sv={sv}
            svEn={svEn}
            saveSettingsTab={saveSettingsTab}
            saving={saving}
            data={data}
            update={update}
            flash={flash}
          />
        )}
      </section>
    </SiteLayout>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab 1: Settings & Media
// ═══════════════════════════════════════════════════════════════
function SettingsTab({
  settings,
  updateSetting,
  sv,
  svEn,
  saveSettingsTab,
  saving,
  data,
  update,
  flash,
}: {
  settings: SettingsMap;
  updateSetting: (k: string, l: "bn" | "en", v: string) => void;
  sv: (k: string) => string;
  svEn: (k: string) => string;
  saveSettingsTab: (e: { key: string; value_bn: string; value_en: string }[]) => Promise<void>;
  saving: boolean;
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
}) {
  const [local, setLocal] = useState(data);

  const [rolloverBusy, setRolloverBusy] = useState(false);
  const [rolloverConfirm, setRolloverConfirm] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");
  const curYear = sv("academic.currentYear") || DEFAULT_ACADEMIC_YEAR;
  const nextYear = (() => {
    // ACADEMIC_YEARS_WIDE is ordered newest → oldest, so the NEXT (newer) year
    // is at index yi - 1. Failing that, fall back to plain numeric +1.
    const yi = ACADEMIC_YEARS_WIDE.indexOf(curYear);
    if (yi > 0) return ACADEMIC_YEARS_WIDE[yi - 1] ?? toBnNum(Number(curYear) + 1);
    return toBnNum(Number(curYear) + 1);
  })();

  const doRollover = async () => {
    setRolloverBusy(true);
    try {
      const res = await rolloverStudentFees(nextYear);
      if (!res.ok) { flash(`Rollover Error: ${res.error ?? "ব্যর্থ হয়েছে।"}`, false); return; }
      await saveSettingsTab([
        { key: "academic.currentYear", value_bn: nextYear, value_en: nextYear },
      ]);
      update({ ...data, academicYear: nextYear });
      flash(`বর্ষ পরিবর্তন সম্পন্ন: ${curYear} → ${nextYear} (ফি-রোলআউট: ${res.created} জন)`);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally { setRolloverBusy(false); }
  };


  const save = async () => {
    const slidesJson = sv("hero.slides") || JSON.stringify(local.hero.slides);
    await saveSettingsTab([
      { key: "school.name", value_bn: sv("school.name"), value_en: svEn("school.name") },
      { key: "school.name_en", value_bn: sv("school.name_en"), value_en: svEn("school.name_en") },
      { key: "school.address", value_bn: sv("school.address"), value_en: svEn("school.address") },
      { key: "school.eiin", value_bn: sv("school.eiin"), value_en: svEn("school.eiin") },
      { key: "stats.established", value_bn: sv("stats.established"), value_en: svEn("stats.established") },
      {
        key: "school.logo_url",
        value_bn: sv("school.logo_url"),
        value_en: svEn("school.logo_url"),
      },
      { key: "hero.slides", value_bn: slidesJson, value_en: slidesJson },
      {
        key: "headmaster.photo_url",
        value_bn: sv("headmaster.photo_url"),
        value_en: svEn("headmaster.photo_url"),
      },
      { key: "academic.currentYear", value_bn: sv("academic.currentYear"), value_en: svEn("academic.currentYear") },
    ]);
    update(local);
  };

  return (
    <div className="space-y-4">
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="glass space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">বিদ্যালয়ের তথ্য</h2>
          <button onClick={save} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
          </button>
        </div>
        <BiField
          labelBn="বিদ্যালয়ের নাম"
          labelEn="School Name"
          valueBn={sv("school.name")}
          valueEn={sv("school.name_en")}
          onChangeBn={(v) => updateSetting("school.name", "bn", v)}
          onChangeEn={(v) => updateSetting("school.name_en", "bn", v)}
        />
        <BiField
          labelBn="ঠিকানা"
          labelEn="Address"
          valueBn={sv("school.address")}
          valueEn={svEn("school.address")}
          onChangeBn={(v) => updateSetting("school.address", "bn", v)}
          onChangeEn={(v) => updateSetting("school.address", "en", v)}
        />
        <BiField
          labelBn="EIIN"
          labelEn="EIIN"
          valueBn={sv("school.eiin")}
          valueEn={svEn("school.eiin")}
          onChangeBn={(v) => updateSetting("school.eiin", "bn", v)}
          onChangeEn={(v) => updateSetting("school.eiin", "en", v)}
        />
        <BiField
          labelBn="প্রতিষ্ঠাকাল"
          labelEn="Established"
          valueBn={sv("stats.established")}
          valueEn={svEn("stats.established")}
          onChangeBn={(v) => updateSetting("stats.established", "bn", v)}
          onChangeEn={(v) => updateSetting("stats.established", "en", v)}
        />
      </div>
      <div className="glass space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-bold">লোগো ও মিডিয়া</h2>
        <DropZone
          value={local.siteLogo}
          onChange={(siteLogo) => {
            setLocal({ ...local, siteLogo });
            // Media is language-neutral: store in both columns so toggling
            // language never makes the logo disappear.
            updateSetting("school.logo_url", "bn", siteLogo);
            updateSetting("school.logo_url", "en", siteLogo);
          }}
          label="ওয়েবসাইট লোগো"
          hint="১:১ (বর্গাকার) লোগো ব্যবহার করুন, কমপক্ষে ২৫৬×২৫৬ পিক্সেল"
        />
        <h2 className="mt-4 text-lg font-bold">স্লাইডার ছবি</h2>
        <MultiDropZone
          values={local.hero.slides}
          onChange={(slides) => {
            setLocal({ ...local, hero: { ...local.hero, slides } });
            const json = JSON.stringify(slides);
            updateSetting("hero.slides", "bn", json);
            updateSetting("hero.slides", "en", json);
          }}
          label="হিরো স্লাইডার"
          max={10}
          hint="১৬:৯ (ল্যান্ডস্কেপ) ছবি ব্যবহার করুন, প্রস্তাবিত ১৯২০×৮০০ পিক্সেল"
        />
        <h2 className="mt-4 text-lg font-bold">অধ্যক্ষের ছবি</h2>
        <DropZone
          value={local.headmaster.photo}
          onChange={(photo) => {
            setLocal({ ...local, headmaster: { ...local.headmaster, photo } });
            updateSetting("headmaster.photo_url", "bn", photo);
            updateSetting("headmaster.photo_url", "en", photo);
          }}
          label="অধ্যক্ষের ছবি"
          hint="সেরা মানের জন্য ৪:৫ (পোর্ট্রেট) অনুপাতের ছবি ব্যবহার করুন"
        />
      </div>
    </div>

      <div className="glass space-y-4 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">চলমান শিক্ষাবর্ষ</h2>
          <button
            onClick={() => { setConfirmInput(nextYear); setRolloverConfirm(true); }}
            disabled={rolloverBusy}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            <RefreshCw className="size-4" /> {rolloverBusy ? "চলছে..." : "পরবর্তী বছরে রোলওভার"}
          </button>
        </div>
        <label className="block">
          <span className="text-sm font-bold">বর্তমান শিক্ষাবর্ষ</span>
          <select
            value={curYear}
            onChange={(e) => {
              const v = e.target.value;
              updateSetting("academic.currentYear", "bn", v);
              updateSetting("academic.currentYear", "en", v);
            }}
            className={input}
          >
            {ACADEMIC_YEARS_WIDE.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-muted-foreground">
          ওয়েবসাইটে শিক্ষার্থী-তালিকা, ফলাফল ও বেতন এই শিক্ষাবর্ষের জন্য দেখানো হবে। শিক্ষাবর্ষ পরিবর্তন
          করলে তালিকা আপডেট হয় এবং পুরাতন বছরের তথ্য সংরক্ষিত থাকে।
        </p>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900/40 dark:bg-amber-900/10">
          <p className="font-bold text-amber-800 dark:text-amber-300">রোলওভার পূর্বরূপ</p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-amber-700 dark:text-amber-200">
            <li>
              নতুন শিক্ষাবর্ষ: <b>{nextYear}</b> (বর্তমান: <b>{curYear}</b>)
            </li>
            <li>
              প্রতিটি শিক্ষার্থীর আইডি ও মৌলিক তথ্য ধরে রেখে বেতন শূন্য (০) করে <b>{nextYear}</b>-এ
              নতুন এন্ট্রি তৈরি হবে।
            </li>
            <li>পুরাতন শিক্ষাবর্ষের তথ্য আর্কাইভ আকারে সংরক্ষিত থাকবে।</li>
            <li>
              "পরবর্তী বছরে রোলওভার" চাপলে <b>{curYear} → {nextYear}</b> পরিবর্তন সম্পন্ন হয় এবং তা
              সংরক্ষিত হয়ে যায়।
            </li>
          </ul>
        </div>
      </div>

      {rolloverConfirm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setRolloverConfirm(false)}
        >
          <div
            className="glass w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-elegant"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-destructive">আপনি নিশ্চিত?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              এটি শিক্ষাবর্ষ <b>{curYear}</b> থেকে <b>{nextYear}</b>-এ পরিবর্তন করবে এবং প্রতিটি
              শিক্ষার্থীর জন্য নতুন বছরে বেতন-শূন্য এন্ট্রি তৈরি করবে। এই কাজটি অপরিবর্তনীয়।
            </p>
            <p className="mt-4 text-sm font-bold">
              নিশ্চিত করতে চলমান শিক্ষাবর্ষটি লিখুন: <b className="text-primary">{nextYear}</b>
            </p>
            <input
              value={confirmInput}
              onChange={(e) => setConfirmInput(e.target.value)}
              className={`${input} mt-2`}
              placeholder={nextYear}
              autoFocus
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setRolloverConfirm(false)}
                className="rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground"
              >
                বাতিল
              </button>
              <button
                onClick={() => { setRolloverConfirm(false); doRollover(); }}
                disabled={confirmInput.trim() !== nextYear || rolloverBusy}
                className="inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground disabled:opacity-40"
              >
                <RefreshCw className="size-4" /> {rolloverBusy ? "চলছে..." : "পরিবর্তন করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab 2: Homepage
// ═══════════════════════════════════════════════════════════════
function HomepageTab({
  settings,
  updateSetting,
  sv,
  svEn,
  saveSettingsTab,
  saving,
  data,
  update,
  flash,
}: {
  settings: SettingsMap;
  updateSetting: (k: string, l: "bn" | "en", v: string) => void;
  sv: (k: string) => string;
  svEn: (k: string) => string;
  saveSettingsTab: (e: { key: string; value_bn: string; value_en: string }[]) => Promise<void>;
  saving: boolean;
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
}) {
  const save = async () => {
    await saveSettingsTab([
      { key: "hero.title", value_bn: sv("hero.title"), value_en: svEn("hero.title") },
      { key: "hero.subtitle", value_bn: sv("hero.subtitle"), value_en: svEn("hero.subtitle") },
      {
        key: "homeIntro.heading",
        value_bn: sv("homeIntro.heading"),
        value_en: svEn("homeIntro.heading"),
      },
      { key: "homeIntro.text", value_bn: sv("homeIntro.text"), value_en: svEn("homeIntro.text") },
      {
        key: "headmaster.name",
        value_bn: sv("headmaster.name"),
        value_en: svEn("headmaster.name"),
      },
      {
        key: "headmaster.designation",
        value_bn: sv("headmaster.designation"),
        value_en: svEn("headmaster.designation"),
      },
      {
        key: "headmaster.message",
        value_bn: sv("headmaster.message"),
        value_en: svEn("headmaster.message"),
      },
      {
        key: "headmaster.photo_url",
        value_bn: sv("headmaster.photo_url"),
        value_en: svEn("headmaster.photo_url"),
      },
      {
        key: "stats.established",
        value_bn: sv("stats.established"),
        value_en: svEn("stats.established"),
      },
      { key: "stats.students", value_bn: sv("stats.students"), value_en: svEn("stats.students") },
      { key: "stats.teachers", value_bn: sv("stats.teachers"), value_en: svEn("stats.teachers") },
      { key: "stats.passRate", value_bn: sv("stats.passRate"), value_en: svEn("stats.passRate") },
    ]);
    update({
      ...data,
      hero: { ...data.hero, title: sv("hero.title"), subtitle: sv("hero.subtitle") },
    });
    flash("হোমপেজ সংরক্ষিত হয়েছে!");
  };

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-2">
      <div className="glass space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">হিরো ও পরিচিতি</h2>
          <button onClick={save} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ করুন"}
          </button>
        </div>
        <BiField
          labelBn="হিরো শিরোনাম"
          labelEn="Hero Title"
          valueBn={sv("hero.title")}
          valueEn={svEn("hero.title")}
          onChangeBn={(v) => updateSetting("hero.title", "bn", v)}
          onChangeEn={(v) => updateSetting("hero.title", "en", v)}
          rows={2}
        />
        <BiField
          labelBn="হিরো বিবরণ"
          labelEn="Hero Subtitle"
          valueBn={sv("hero.subtitle")}
          valueEn={svEn("hero.subtitle")}
          onChangeBn={(v) => updateSetting("hero.subtitle", "bn", v)}
          onChangeEn={(v) => updateSetting("hero.subtitle", "en", v)}
          rows={3}
        />
        <BiField
          labelBn="পরিচিতি শিরোনাম"
          labelEn="Intro Heading"
          valueBn={sv("homeIntro.heading")}
          valueEn={svEn("homeIntro.heading")}
          onChangeBn={(v) => updateSetting("homeIntro.heading", "bn", v)}
          onChangeEn={(v) => updateSetting("homeIntro.heading", "en", v)}
        />
        <BiField
          labelBn="পরিচিতি লেখা"
          labelEn="Intro Text"
          valueBn={sv("homeIntro.text")}
          valueEn={svEn("homeIntro.text")}
          onChangeBn={(v) => updateSetting("homeIntro.text", "bn", v)}
          onChangeEn={(v) => updateSetting("homeIntro.text", "en", v)}
          rows={4}
        />
      </div>
      <div className="glass space-y-4 rounded-2xl p-6">
        <h2 className="text-lg font-bold">অধ্যক্ষের বাণী</h2>
        <BiField
          labelBn="নাম"
          labelEn="Name"
          valueBn={sv("headmaster.name")}
          valueEn={svEn("headmaster.name")}
          onChangeBn={(v) => updateSetting("headmaster.name", "bn", v)}
          onChangeEn={(v) => updateSetting("headmaster.name", "en", v)}
        />
        <BiField
          labelBn="পদবি"
          labelEn="Designation"
          valueBn={sv("headmaster.designation")}
          valueEn={svEn("headmaster.designation")}
          onChangeBn={(v) => updateSetting("headmaster.designation", "bn", v)}
          onChangeEn={(v) => updateSetting("headmaster.designation", "en", v)}
        />
        <BiField
          labelBn="বাণী"
          labelEn="Message"
          valueBn={sv("headmaster.message")}
          valueEn={svEn("headmaster.message")}
          onChangeBn={(v) => updateSetting("headmaster.message", "bn", v)}
          onChangeEn={(v) => updateSetting("headmaster.message", "en", v)}
          rows={5}
        />
        <hr className="border-border" />
        <h3 className="text-sm font-bold">পরিসংখ্যান</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { key: "stats.established", labelBn: "প্রতিষ্ঠাকাল", labelEn: "Established" },
            { key: "stats.students", labelBn: "শিক্ষার্থী", labelEn: "Students" },
            { key: "stats.teachers", labelBn: "শিক্ষক", labelEn: "Teachers" },
            { key: "stats.passRate", labelBn: "পাশের হার", labelEn: "Pass Rate" },
          ].map((s) => (
            <BiField
              key={s.key}
              labelBn={s.labelBn}
              labelEn={s.labelEn}
              valueBn={sv(s.key)}
              valueEn={svEn(s.key)}
              onChangeBn={(v) => updateSetting(s.key, "bn", v)}
              onChangeEn={(v) => updateSetting(s.key, "en", v)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab 3: About & Academics
// ═══════════════════════════════════════════════════════════════
function AboutAcademicsTab({
  settings,
  updateSetting,
  sv,
  svEn,
  saveSettingsTab,
  saving,
  data,
  update,
  flash,
}: {
  settings: SettingsMap;
  updateSetting: (k: string, l: "bn" | "en", v: string) => void;
  sv: (k: string) => string;
  svEn: (k: string) => string;
  saveSettingsTab: (e: { key: string; value_bn: string; value_en: string }[]) => Promise<void>;
  saving: boolean;
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
}) {
  const facilityKeys = [
    "facility.scienceLab",
    "facility.computerLab",
    "facility.library",
    "facility.sportsCulture",
    "facility.girlGuides",
    "facility.healthCorner",
  ];
  const defaultTitles = [
    "বিজ্ঞান গবেষণাগার",
    "কম্পিউটার ল্যাব",
    "সমৃদ্ধ গ্রন্থাগার",
    "ক্রীড়া ও সাংস্কৃতিক",
    "গার্ল গাইড ও স্কাউট",
    "স্বাস্থ্যসেবা কর্নার",
  ];
  const defaultTexts = [
    "পদার্থ, রসায়ন ও জীববিজ্ঞানের সুসজ্জিত পৃথক ল্যাব।",
    "কম্পিউটার ও উচ্চগতির ইন্টারনেট সংযোগ।",
    "২০০০+ বইয়ের ঐতিহ্যবাহী সংগ্রহ।",
    "প্রশস্ত খেলার মাঠ, বিতর্ক ক্লাব ও সাংস্কৃতিক দল।",
    "নেতৃত্ব ও স্বেচ্ছাসেবী কার্যক্রমে নিয়মিত অংশগ্রহণ।",
    "প্রাথমিক চিকিৎসা ও নিয়মিত স্বাস্থ্য পরীক্ষা।",
  ];

  const save = async () => {
    const entries: { key: string; value_bn: string; value_en: string }[] = [
      { key: "about.history", value_bn: sv("about.history"), value_en: svEn("about.history") },
      { key: "about.mission", value_bn: sv("about.mission"), value_en: svEn("about.mission") },
      {
        key: "academics.routine",
        value_bn: sv("academics.routine"),
        value_en: svEn("academics.routine"),
      },
      {
        key: "academics.syllabus",
        value_bn: sv("academics.syllabus"),
        value_en: svEn("academics.syllabus"),
      },
    ];
    for (let i = 0; i < facilityKeys.length; i++) {
      entries.push({
        key: `${facilityKeys[i]}.title`,
        value_bn: sv(`${facilityKeys[i]}.title`) || defaultTitles[i] || "",
        value_en: svEn(`${facilityKeys[i]}.title`) || "",
      });
      entries.push({
        key: `${facilityKeys[i]}.text`,
        value_bn: sv(`${facilityKeys[i]}.text`) || defaultTexts[i] || "",
        value_en: svEn(`${facilityKeys[i]}.text`) || "",
      });
    }
    await saveSettingsTab(entries);
    flash("শিক্ষা কার্যক্রম সংরক্ষিত হয়েছে!");
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">আমাদের সম্পর্কে</h2>
          <button onClick={save} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ করুন"}
          </button>
        </div>
        <div className="mt-4 space-y-4">
          <BiField
            labelBn="ইতিহাস"
            labelEn="History"
            valueBn={sv("about.history")}
            valueEn={svEn("about.history")}
            onChangeBn={(v) => updateSetting("about.history", "bn", v)}
            onChangeEn={(v) => updateSetting("about.history", "en", v)}
            rows={6}
          />
          <BiField
            labelBn="লক্ষ্য ও উদ্দেশ্য"
            labelEn="Mission"
            valueBn={sv("about.mission")}
            valueEn={svEn("about.mission")}
            onChangeBn={(v) => updateSetting("about.mission", "bn", v)}
            onChangeEn={(v) => updateSetting("about.mission", "en", v)}
            rows={4}
          />
        </div>
      </div>
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-bold">শিক্ষা কার্যক্রম</h2>
        <div className="mt-4 space-y-4">
          <BiField
            labelBn="ক্লাস রুটিন"
            labelEn="Class Routine"
            valueBn={sv("academics.routine")}
            valueEn={svEn("academics.routine")}
            onChangeBn={(v) => updateSetting("academics.routine", "bn", v)}
            onChangeEn={(v) => updateSetting("academics.routine", "en", v)}
            rows={3}
          />
          <BiField
            labelBn="সিলেবাস"
            labelEn="Syllabus"
            valueBn={sv("academics.syllabus")}
            valueEn={svEn("academics.syllabus")}
            onChangeBn={(v) => updateSetting("academics.syllabus", "bn", v)}
            onChangeEn={(v) => updateSetting("academics.syllabus", "en", v)}
            rows={3}
          />
        </div>
      </div>
      <div className="glass rounded-2xl p-6">
        <h2 className="text-lg font-bold">সুযোগ-সুবিধা (Facilities)</h2>
        <div className="mt-4 space-y-4">
          {facilityKeys.map((key, i) => (
            <div key={key} className="rounded-xl border p-4">
              <p className="mb-2 text-xs font-bold text-muted-foreground">ফ্যাসিলিটি {i + 1}</p>
              <BiField
                labelBn="শিরোনাম"
                labelEn="Title"
                valueBn={sv(`${key}.title`) || defaultTitles[i] || ""}
                valueEn={svEn(`${key}.title`)}
                onChangeBn={(v) => updateSetting(`${key}.title`, "bn", v)}
                onChangeEn={(v) => updateSetting(`${key}.title`, "en", v)}
              />
              <div className="mt-2">
                <BiField
                  labelBn="বিবরণ"
                  labelEn="Description"
                  valueBn={sv(`${key}.text`) || defaultTexts[i] || ""}
                  valueEn={svEn(`${key}.text`)}
                  onChangeBn={(v) => updateSetting(`${key}.text`, "bn", v)}
                  onChangeEn={(v) => updateSetting(`${key}.text`, "en", v)}
                  rows={2}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab: Notices
// ═══════════════════════════════════════════════════════════════
function NoticesTab({
  data,
  update,
  flash,
}: {
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
}) {
  const [local, setLocal] = useState(data);
  const [saving, setSaving] = useState(false);

  const saveNoticesTab = async () => {
    setSaving(true);
    try {
      const rows = local.notices.map((n) => ({
        id: n.id,
        title_bn: n.title,
        title_en: n.titleEn ?? "",
        body_bn: n.body ?? "",
        body_en: n.bodyEn ?? "",
        date: n.date,
        category: n.category,
        pdf_url: n.pdf ?? "",
      }));
      const res = await saveNotices(rows);
      if (res.ok) {
        update(local);
        flash("নোটিশ সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="glass space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">নোটিশ ব্যবস্থাপনা</h2>
          <div className="flex items-center gap-2">
            <button
              className={btnSm}
              onClick={() =>
                setLocal({
                  ...local,
                  notices: [
                    {
                      id: uid(),
                      title: "",
                      titleEn: "",
                      date: new Date().toISOString().slice(0, 10),
                      category: "সাধারণ",
                      pdf: "",
                      body: "",
                      bodyEn: "",
                    },
                    ...local.notices,
                  ],
                })
              }
            >
              <Plus className="size-3" /> নতুন
            </button>
            <button onClick={saveNoticesTab} disabled={saving} className={btn}>
              <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
            </button>
          </div>
        </div>
        {local.notices.map((n) => (
          <div key={n.id} className="space-y-3 rounded-xl border p-4">
            <BiField
              labelBn="শিরোনাম"
              labelEn="Title"
              valueBn={n.title}
              valueEn={n.titleEn ?? ""}
              onChangeBn={(v) =>
                setLocal({
                  ...local,
                  notices: local.notices.map((x) => (x.id === n.id ? { ...x, title: v } : x)),
                })
              }
              onChangeEn={(v) =>
                setLocal({
                  ...local,
                  notices: local.notices.map((x) => (x.id === n.id ? { ...x, titleEn: v } : x)),
                })
              }
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field
                label="তারিখ"
                value={n.date}
                onChange={(v) =>
                  setLocal({
                    ...local,
                    notices: local.notices.map((x) => (x.id === n.id ? { ...x, date: v } : x)),
                  })
                }
              />
              <Field
                label="ক্যাটাগরি"
                value={n.category}
                onChange={(v) =>
                  setLocal({
                    ...local,
                    notices: local.notices.map((x) =>
                      x.id === n.id ? { ...x, category: v } : x,
                    ),
                  })
                }
              />
            </div>
            <BiField
              labelBn="বিবরণ"
              labelEn="Body"
              valueBn={n.body ?? ""}
              valueEn={n.bodyEn ?? ""}
              onChangeBn={(v) =>
                setLocal({
                  ...local,
                  notices: local.notices.map((x) => (x.id === n.id ? { ...x, body: v } : x)),
                })
              }
              onChangeEn={(v) =>
                setLocal({
                  ...local,
                  notices: local.notices.map((x) => (x.id === n.id ? { ...x, bodyEn: v } : x)),
                })
              }
              rows={3}
            />
            <PdfDropZone
              value={n.pdf ?? ""}
              onChange={(pdf) =>
                setLocal({
                  ...local,
                  notices: local.notices.map((x) => (x.id === n.id ? { ...x, pdf } : x)),
                })
              }
              label="পিডিএফ"
            />
            <button
              onClick={() =>
                setLocal({ ...local, notices: local.notices.filter((x) => x.id !== n.id) })
              }
              className="inline-flex w-fit items-center gap-1 text-xs font-bold text-destructive"
            >
              <Trash2 className="size-3" /> মুছুন
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab: Results (ফলাফল) — includes public exam results.
// ═══════════════════════════════════════════════════════════════
function ResultsTab({
  data,
  update,
  flash,
  currentYear,
}: {
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
  currentYear: string;
}) {
  const [local, setLocal] = useState(data);
  const [subTab, setSubTab] = useState<"results" | "publicResults">("results");
  const [saving, setSaving] = useState(false);

  const saveResultsTab = async () => {
    setSaving(true);
    try {
      const rows = local.results.map((r) => ({
        id: r.id,
        name: r.name,
        roll: r.roll,
        student_id: r.studentId,
        class_name: r.className,
        rank: r.rank,
        exam_type: r.examType,
        year: r.year,
        group_name: r.group,
        subjects: r.subjects as unknown as Json,
        photo_url: r.photo,
        override_grade: r.overrideGrade ?? null,
        override_passed: r.overridePassed ?? null,
      }));
      const res = await saveResults(rows);
      if (res.ok) {
        update(local);
        flash("ফলাফল সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  const savePublicTab = async () => {
    setSaving(true);
    try {
      const rows = local.publicResults.map((pr) => ({
        id: pr.id,
        title_bn: pr.title,
        title_en: pr.titleEn ?? "",
        pdf_url: pr.pdf,
      }));
      const res = await savePublicResults(rows);
      if (res.ok) {
        update(local);
        flash("পাবলিক ফলাফল সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "results", label: "ফলাফল" },
            { id: "publicResults", label: "পাবলিক পরীক্ষার ফলাফল" },
          ] as const
        ).map((st) => (
          <button
            key={st.id}
            onClick={() => setSubTab(st.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${subTab === st.id ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
          >
            {st.label}
          </button>
        ))}
      </div>

      {subTab === "results" && (
        <ResultsSection
          local={local}
          setLocal={setLocal}
          saving={saving}
          onSave={saveResultsTab}
          currentYear={currentYear}
        />
      )}

      {subTab === "publicResults" && (
        <div className="glass space-y-5 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold">পাবলিক পরীক্ষার ফলাফল</h2>
            <div className="flex items-center gap-2">
              <button
                className={btnSm}
                onClick={() =>
                  setLocal({
                    ...local,
                    publicResults: [
                      { id: uid(), title: "", titleEn: "", pdf: "" },
                      ...local.publicResults,
                    ],
                  })
                }
              >
                <Plus className="size-3" /> নতুন
              </button>
              <button onClick={savePublicTab} disabled={saving} className={btn}>
                <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
              </button>
            </div>
          </div>
          {local.publicResults.map((pr) => (
            <div key={pr.id} className="grid gap-3 rounded-xl border p-4 sm:grid-cols-2">
              <BiField
                labelBn="শিরোনাম"
                labelEn="Title"
                valueBn={pr.title}
                valueEn={pr.titleEn ?? ""}
                onChangeBn={(v) =>
                  setLocal({
                    ...local,
                    publicResults: local.publicResults.map((x) =>
                      x.id === pr.id ? { ...x, title: v } : x,
                    ),
                  })
                }
                onChangeEn={(v) =>
                  setLocal({
                    ...local,
                    publicResults: local.publicResults.map((x) =>
                      x.id === pr.id ? { ...x, titleEn: v } : x,
                    ),
                  })
                }
              />
              <PdfDropZone
                value={pr.pdf}
                onChange={(pdf) =>
                  setLocal({
                    ...local,
                    publicResults: local.publicResults.map((x) =>
                      x.id === pr.id ? { ...x, pdf } : x,
                    ),
                  })
                }
                label="ফলাফল PDF"
              />
              <button
                onClick={() =>
                  setLocal({
                    ...local,
                    publicResults: local.publicResults.filter((x) => x.id !== pr.id),
                  })
                }
                className="inline-flex w-fit items-center gap-1 text-xs font-bold text-destructive"
              >
                <Trash2 className="size-3" /> মুছুন
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ClassesSection({
  local,
  setLocal,
  saving,
  onSave,
}: {
  local: CmsData;
  setLocal: (d: CmsData) => void;
  saving: boolean;
  onSave: () => Promise<void>;
}) {
  const [editClass, setEditClass] = useState<string | null>(null);
  const [newSubject, setNewSubject] = useState("");
  const [newClassName, setNewClassName] = useState("");

  return (
    <div className="space-y-6">
      <div className="glass flex flex-wrap items-center justify-between gap-3 rounded-2xl p-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold">শ্রেণি যোগ করুন</h2>
          <BengaliInput
            value={newClassName}
            onChange={setNewClassName}
            placeholder="যেমন: ১৩শ"
            className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
          <button
            onClick={() => {
              if (!newClassName.trim()) return;
              setLocal({
                ...local,
                schoolClasses: [
                  ...local.schoolClasses,
                  { id: uid(), name: newClassName.trim(), subjects: ["বাংলা", "ইংরেজি", "গণিত"] },
                ],
              });
              setNewClassName("");
            }}
            className={btnSm}
          >
            <Plus className="size-3" /> যোগ
          </button>
        </div>
        <button onClick={onSave} disabled={saving} className={btn}>
          <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
        </button>
      </div>
      {local.schoolClasses.map((cls) => (
        <div key={cls.id} className="glass space-y-3 rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {editClass === cls.id ? (
                <div className="flex items-center gap-2">
                  <BengaliInput
                    value={cls.name}
                    onChange={(v) =>
                      setLocal({
                        ...local,
                        schoolClasses: local.schoolClasses.map((c) =>
                          c.id === cls.id ? { ...c, name: v } : c,
                        ),
                      })
                    }
                    className="rounded-lg border border-input bg-background px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button onClick={() => setEditClass(null)} className="text-primary">
                    <Check className="size-4" />
                  </button>
                </div>
              ) : (
                <h3 className="text-lg font-bold">{cls.name} শ্রেণি</h3>
              )}
              <button
                onClick={() => setEditClass(editClass === cls.id ? null : cls.id)}
                className="text-muted-foreground hover:text-primary"
              >
                <Pencil className="size-3" />
              </button>
            </div>
            <button
              onClick={() =>
                setLocal({
                  ...local,
                  schoolClasses: local.schoolClasses.filter((c) => c.id !== cls.id),
                })
              }
              className="text-xs font-bold text-destructive"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {cls.subjects.map((sub, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1 rounded-full border px-3 py-1 text-xs"
              >
                <BengaliInput
                  value={sub}
                  onChange={(v) =>
                    setLocal({
                      ...local,
                      schoolClasses: local.schoolClasses.map((c) =>
                        c.id === cls.id
                          ? { ...c, subjects: c.subjects.map((s, i) => (i === idx ? v : s)) }
                          : c,
                      ),
                    })
                  }
                  className="w-28 bg-transparent text-xs outline-none"
                />
                <button
                  onClick={() =>
                    setLocal({
                      ...local,
                      schoolClasses: local.schoolClasses.map((c) =>
                        c.id === cls.id
                          ? { ...c, subjects: c.subjects.filter((_, i) => i !== idx) }
                          : c,
                      ),
                    })
                  }
                  className="text-destructive"
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <BengaliInput
              value={newSubject}
              onChange={setNewSubject}
              placeholder="নতুন বিষয়"
              className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (newSubject.trim()) {
                    setLocal({
                      ...local,
                      schoolClasses: local.schoolClasses.map((c) =>
                        c.id === cls.id
                          ? { ...c, subjects: [...c.subjects, newSubject.trim()] }
                          : c,
                      ),
                    });
                    setNewSubject("");
                  }
                }
              }}
            />
            <button
              onClick={() => {
                if (newSubject.trim()) {
                  setLocal({
                    ...local,
                    schoolClasses: local.schoolClasses.map((c) =>
                      c.id === cls.id ? { ...c, subjects: [...c.subjects, newSubject.trim()] } : c,
                    ),
                  });
                  setNewSubject("");
                }
              }}
              className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-secondary-foreground"
            >
              <Plus className="size-3" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── CSV helpers (result upload) ─────────────────────────────────
const BN_ASCII: Record<string, string> = {
  "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4",
  "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9",
  "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4",
  "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9",
};

/** Normalizes Bengali/Arabic digits in a string to ASCII digits (for matching). */
function normalizeDigits(s: string): string {
  return String(s)
    .split("")
    .map((c) => BN_ASCII[c] ?? c)
    .join("");
}

/** Converts ASCII digits in a string to Bengali digits (for storage/display). */
const ASCII_BN: Record<string, string> = {
  "0": "০", "1": "১", "2": "২", "3": "৩", "4": "৪",
  "5": "৫", "6": "৬", "7": "৭", "8": "৮", "9": "৯",
};

function toBnDigits(s: string): string {
  return String(s)
    .split("")
    .map((c) => ASCII_BN[c] ?? c)
    .join("");
}

/** Simple CSV parser handling double-quoted fields and commas inside quotes. */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let field = "";
  let inQuotes = false;
  let row: string[] = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field.trim());
      field = "";
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== "")) rows.push(row);
  }
  return rows;
}

function RuleGroup({
  title,
  rules,
  explanation,
}: {
  title: string;
  rules: { name: string; full: number; optional?: boolean }[];
  explanation?: string;
}) {
  return (
    <div className="rounded-lg border p-3">
      <p className="font-bold">{title}</p>
      {explanation && <p className="mb-1 text-xs text-muted-foreground">{explanation}</p>}
      <ul className="mt-1 grid gap-1 sm:grid-cols-2">
        {rules.map((r) => (
          <li
            key={r.name}
            className="flex items-center justify-between rounded-md bg-muted/40 px-2.5 py-1 text-xs"
          >
            <span>{r.name}</span>
            <span className="font-bold">{r.full} নম্বর{r.optional ? " (ঐচ্ছিক)" : ""}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ResultsSection({
  local,
  setLocal,
  saving,
  onSave,
  currentYear,
}: {
  local: CmsData;
  setLocal: (d: CmsData) => void;
  saving: boolean;
  onSave: () => Promise<void>;
  currentYear: string;
}) {
  const [selClass, setSelClass] = useState(local.schoolClasses[0]?.name ?? "");
  const [selYear, setSelYear] = useState(currentYear);
  const [selExamType, setSelExamType] = useState(EXAM_TYPES[0] ?? "");
  const [selDivision, setSelDivision] = useState("");
  const [showRules, setShowRules] = useState(false);

  const classDivs = classDivisionList(selClass);
  const divisions = classDivs ?? [];
  // Subjects come from the selected class (and division, if the class has streams),
  // using the official NCTB lists. Switching class/division updates the CSV columns too.
  const subjects = classSubjectsFor(selClass, selDivision);
  const filtered = local.results.filter(
    (r) => r.className === selClass && r.year === selYear && r.examType === selExamType,
  );

  const changeClass = (name: string) => {
    setSelClass(name);
    const divs = classDivisionList(name);
    setSelDivision(divs?.[0] ?? "");
  };

  const addStudent = () => {
    setLocal({
      ...local,
      results: [
        {
          id: uid(),
          name: "",
          roll: "",
          studentId: "",
          className: selClass,
          examType: selExamType,
          year: selYear,
          group: selDivision || "সাধারণ",
          rank: "",
          subjects: subjects.map((s) => ({ subject: s, marks: 0 })),
          photo: "",
        },
        ...local.results,
      ],
    });
  };

  const updateStudent = (
    id: string,
    field: string,
    value: string | SubjectMark[] | number | boolean | undefined,
  ) => {
    setLocal({
      ...local,
      results: local.results.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    });
  };

  // ─── CSV result upload ─────────────────────────────────────────
  const [csvStatus, setCsvStatus] = useState("");
  const csvInputRef = useRef<HTMLInputElement>(null);

  const onCsvFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCsvStatus("CSV পড়া হচ্ছে...");
    try {
      const text = await file.text();
      const rows = parseCsv(text);
      if (rows.length < 2) {
        setCsvStatus("CSV-তে কোনো ডেটা পাওয়া যায়নি।");
        return;
      }
      const header = rows[0]!.map((h) => h.trim());

      // Column layout (0-indexed):
      //   0 = student ID (আইডি), 1 = group (বিভাগ — blank → "সাধারণ"),
      //   2 = roll (রোল — may be blank), 3.. = subjects.
      // Exam type, year and class are NOT in the CSV — they are taken from the
      // selectors at the top of this section (পরীক্ষা / বছর / শ্রেণি) and applied
      // to every imported row.
      const examType = selExamType;
      const year = selYear;
      const className = selClass;
      const subjectCols = header.slice(3).filter((h) => h !== "");
      if (subjectCols.length === 0) {
        setCsvStatus(
          "বিষয় কলাম পাওয়া যায়নি। ক্রম: আইডি, বিভাগ, রোল, [বিষয়...] — ওপর থেকে পরীক্ষা/বছর/শ্রেণি ম্যাপ করা হবে।",
        );
        return;
      }

      // Build a student lookup by student ID only to pull name + photo.
      let lookup = new Map<string, { name: string; photo: string }>();
      try {
        const students = await fetchStudents();
        lookup = new Map(
          students.map((s) => [
            normalizeDigits(s.student_id ?? ""),
            { name: s.name, photo: s.photo_url ?? "" },
          ]),
        );
      } catch {
        setCsvStatus(
          "CSV পড়া হয়েছে, কিন্তু Students ডেটা লোড হয়নি — নাম/ছবি বসানো যায়নি। ইন্টারনেট/লগইন ঠিক করে আবার চেষ্টা করুন।",
        );
      }

      const imported: StudentResult[] = [];
      for (let i = 1; i < rows.length; i++) {
        const r = rows[i]!;
        const studentId = (r[0] ?? "").trim();
        const groupRaw = (r[1] ?? "").trim();
        const roll = (r[2] ?? "").trim();
        if (!studentId) continue;

        const group = groupRaw || "সাধারণ";
        const stu = lookup.get(normalizeDigits(studentId));

        const subjects: SubjectMark[] = subjectCols.map((s, ci) => ({
          subject: s,
          marks: Number((r[3 + ci] ?? "").trim()) || 0,
        }));

        imported.push({
          id: uid(),
          name: stu?.name ?? "",
          roll: toBnDigits(roll),
          studentId: toBnDigits(studentId),
          className: toBnDigits(className),
          examType,
          year: toBnDigits(year),
          group,
          rank: "",
          subjects,
          photo: stu?.photo ?? "",
        });
      }

      if (imported.length === 0) {
        setCsvStatus("কোনো বৈধ রেকর্ড পাওয়া যায়নি (আইডি ফাঁকা নয় এমন সারি দরকার)।");
        return;
      }

      // ── Board-rule validation for the selected exam/group ──
      // Split-পত্র names ("বাংলা ১ম পত্র") resolve to the combined board rule
      // via effectiveRule, so they don't produce false warnings.
      const rules = RESULT_RULES[examType];
      let unrecognized = new Set<string>();
      if (rules) {
        const checked = new Set<string>();
        for (const stu of imported) {
          const list =
            (rules.groups && (rules.groups as Record<string, { name: string }[]>)[stu.group]) ??
            rules.default ??
            [];
          const flat: { name: string; full: number; optional: boolean }[] = (list as {
            name: string;
            full?: number;
            optional?: boolean;
          }[]).map((x) => ({ name: x.name, full: x.full ?? 100, optional: x.optional ?? false }));
          for (const s of subjectCols) {
            if (checked.has(s)) continue;
            checked.add(s);
            if (!effectiveRule(flat, s)) unrecognized.add(s);
          }
        }
      }
      const ruleNote = rules
        ? unrecognized.size > 0
          ? ` সতর্কতা: "${[...unrecognized].join('", "')}" বোর্ডের তালিকায় নেই — এগুলো ডিফল্ট ১০০ নম্বর ও ৩৩ পাস ধরা হবে।`
          : ` বিষয়/পূর্ণমান ${examType} বোর্ডের নিয়ম অনুযায়ী হিসাব হবে।`
        : "";

      setLocal({ ...local, results: [...imported, ...local.results] });
      setCsvStatus(
        `${imported.length}টি ফলাফল যুক্ত হয়েছে (${className} - ${examType} - ${year})। সংরক্ষণ বাটনে চাপুন। শ্রেণীতে অবস্থান নিজে নিজে হিসাব হবে।${ruleNote}`,
      );
    } catch (err) {
      setCsvStatus(`CSV পড়তে সমস্যা: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // ─── Board-rule aware helpers ─────────────────────────────────
  const examRules = RESULT_RULES[selExamType];
  const demoGroups = examRules?.groups ? Object.keys(examRules.groups) : null;

  /** Downloads a sample CSV whose subject columns match the selected class (+division) official list. */
  const downloadDemoCsv = (division?: string) => {
    const div = division ?? selDivision;
    const subjList = classSubjectsFor(selClass, div);
    if (subjList.length === 0) {
      setCsvStatus("এই শ্রেণির জন্য বিষয়ের তালিকা পাওয়া যায়নি। আগে শ্রেণি/বিভাগ ঠিক করুন।");
      return;
    }
    const header = ["আইডি", "বিভাগ", "রোল", ...subjList];
    const sample = [1, 2, 3].map((n) => {
      const row = [String(n), div || "সাধারণ", String(n)];
      // Row 1 & 2 pass; row 3 has a fail (low marks) to show how 탈 affects GPA.
      for (const s of subjList) row.push(n === 3 ? "12" : n === 2 ? "45" : "78");
      return row;
    });
    const csv = [header, ...sample].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selClass}${div ? `_${div}` : ""}_নমুনা_CSV.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setCsvStatus(
      `${selClass}${div ? ` (${div})` : ""} − বিষয়: ${subjList.join(" • ")}। নম্বর বসিয়ে আপলোড করুন।`,
    );
  };

  /** Renders the "how results are calculated" window for the current exam+group. */
  const renderRulesPopup = () => {
    const isPublic = Boolean(examRules);
    const groups = demoGroups;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowRules(false)}>
        <div
          className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-background p-6 shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold">ফলাফল কীভাবে হিসাব হয়</h3>
            <button onClick={() => setShowRules(false)} className="text-muted-foreground hover:text-foreground">
              <X className="size-5" />
            </button>
          </div>

          {isPublic ? (
            <div className="space-y-4 text-sm">
              <p className="rounded-lg bg-muted/40 p-3">
                <b>{selExamType}</b> হলো বোর্ড পরীক্ষা — এখানে বাংলাদেশ শিক্ষা বোর্ডের সঠিক নিয়ম প্রয়োগ
                করা হয়। পরীক্ষাভেদে বিষয়ের পূর্ণমান ও পাসনম্বর আলাদা (যেমন ICT ৫০, বাংলা/পদার্থবিজ্ঞান
                ২০০)।
              </p>

              {examRules?.default && (
                <RuleGroup
                  title="সাধারণ বিষয়"
                  rules={examRules.default}
                  explanation="সব বিভাগের জন্য আবশ্যক বিষয়।"
                />
              )}

              {groups
                ? groups.map((g) => (
                    <RuleGroup
                      key={g}
                      title={` বিভাগ - ${g}`}
                      rules={subjectRulesFor(selExamType, g) ?? []}
                    />
                  ))
                : examRules?.default && (
                    <RuleGroup title="বিষয় ও পূর্ণমান" rules={examRules.default} />
                  )}

              <div className="rounded-lg border border-primary/20 bg-primary/5 p-3">
                <p className="font-bold">জিপিএ (GPA) হিসাব:</p>
                <ul className="mt-1 list-disc space-y-1 pl-5">
                  <li>প্রতিটি বিষয়ের নম্বরকে তার পূর্ণমানের শতকরা হিসেবে গ্রেড-পয়েন্টে রূপান্তর করা হয় (৮০%+ → A+ = ৫.০০)।</li>
                  <li>আবশ্যক/মূল বিষয়ের গ্রেড-পয়েন্টের গড়ই জিপিএ।</li>
                  <li>চতুর্থ (ঐচ্ছিক) বিষয়ের গ্রেড-পয়েন্ট ২.০০-এর বেশি হলে (গ্রেড-পয়েন্ট − ২.০০) বোনাস যোগ হয়; ২.০০ বা তার কম হলে কোনো বোনাস নেই।</li>
                  <li>ঐচ্ছিক বিষয়ে ফেল করলে পরীক্ষা ফেল হয় না — শুধু বোনাস মেলে না।</li>
                  <li>কোনো আবশ্যক/মূল বিষয়ে পাসনম্বরের কম হলে পুরো পরীক্ষায় ফেল।</li>
                </ul>
              </div>

              <p className="text-xs text-muted-foreground">
                পূর্ণমান ও পাসনম্বর বোর্ডের ২০২৫-২৬ নিয়ম অনুযায়ী। অভ্যন্তরীণ (স্কুল) পরীক্ষাগুলো
                (অর্ধ-বার্ষিক, বার্ষিক ইত্যাদি) এই নিয়মের বাইরে — সেগুলোতে শ্রেণির বিষয়গুলো ১০০ নম্বর
                ধরে গড় হিসাব হয়।
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <p className="rounded-lg bg-muted/40 p-3">
                <b>{selExamType}</b> হলো অভ্যন্তরীণ (স্কুল) পরীক্ষা। এখানে নির্বাচিত শ্রেণির বিষয়গুলো
                (<b>{subjects.length}</b>টি) ১০০ নম্বর করে ধরা হয়:
              </p>
              <ul className="list-disc space-y-1 pl-5">
                <li>আবশ্যক ন্যূনতম পাসনম্বর: {PASSING_MARKS} (৩৩%)।</li>
                <li>যেকোনো বিষয়ে {PASSING_MARKS}–এর কম হলে ওই ছাত্রী অনুত্তীর্ণ।</li>
                <li>জিপিএ = সব বিষয়ের গ্রেড-পয়েন্টের গড় (৫.০০ স্কেলে)।</li>
              </ul>
              {subjects.length > 0 && (
                <p className="text-xs text-muted-foreground">
                  বিষয়সমূহ: {subjects.join(", ")}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                বোর্ড পরীক্ষা (JSC/SSC/HSC) নির্বাচনে পরিবর্তন করলে বোর্ডের সঠিক পূর্ণমান/পাস/ঐচ্ছিক
                নিয়ম স্বয়ংক্রিয়ভাবে প্রয়োগ হবে।
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="glass space-y-5 rounded-2xl p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">ফলাফল ব্যবস্থাপনা</h2>
        <button onClick={onSave} disabled={saving} className={btn}>
          <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm">
          <span className="font-bold">পরীক্ষা</span>
          <select
            value={selExamType}
            onChange={(e) => setSelExamType(e.target.value)}
            className={input}
          >
            {EXAM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        {divisions.length > 0 && (
          <label className="block text-sm">
            <span className="font-bold">বিভাগ</span>
            <select
              value={selDivision}
              onChange={(e) => setSelDivision(e.target.value)}
              className={input}
            >
              {divisions.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm">
          <span className="font-bold">বছর</span>
          <select value={selYear} onChange={(e) => setSelYear(e.target.value)} className={input}>
            {ACADEMIC_YEARS.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-bold">শ্রেণি</span>
          <select
            value={selClass}
            onChange={(e) => changeClass(e.target.value)}
            className={input}
          >
            {local.schoolClasses.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end">
          <button onClick={addStudent} className={btn}>
            <Plus className="size-4" /> শিক্ষার্থী
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border p-3">
        <button
          type="button"
          onClick={() => csvInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90"
        >
          <Upload className="size-3.5" /> CSV ফাইল আপলোড
        </button>
        <span className="text-xs text-muted-foreground">
          কলাম: আইডি, বিভাগ(ফাঁকা=সাধারণ), রোল(ফাঁকা রাখা যায়), এরপর প্রতিটি বিষয় এক কলাম।
          পরীক্ষা/বছর/শ্রেণি ওপর থেকে ম্যাপ হয়; নাম/ছবি আইডি দিয়ে মেলে; শ্রেণীতে অবস্থান, জিপিএ ও
          গ্রেড নিজে নিজে হিসাব হবে।
        </span>
        <input
          ref={csvInputRef}
          type="file"
          accept=".csv,.txt,text/csv"
          className="hidden"
          onChange={onCsvFile}
        />
        {csvStatus && <span className="text-xs font-bold text-primary">{csvStatus}</span>}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-border p-3">
        <button
          type="button"
          onClick={() => setShowRules(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-bold text-secondary-foreground hover:bg-secondary/80"
        >
          <Info className="size-3.5" /> ফলের হিসাবের নিয়ম দেখুন
        </button>

        {divisions.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold">নমুনা CSV (বিভাগ):</span>
            {divisions.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => downloadDemoCsv(d)}
                className="rounded-full border px-3 py-1.5 text-xs font-bold hover:bg-accent"
              >
                <Download className="mr-1 inline size-3.5" />
                {d}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => downloadDemoCsv(undefined)}
            className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold hover:bg-accent"
          >
            <Download className="size-3.5" /> নমুনা CSV ডাউনলোড
          </button>
        )}
        <span className="text-xs text-muted-foreground">
          {divisions.length > 0
            ? `${selClass} (${selDivision}) − সরকারি বিষয়তালিকা অনুযায়ী নমুনা CSV।`
            : `${selClass} − সরকারি বিষয়তালিকা অনুযায়ী নমুনা CSV।`}
        </span>
      </div>

      {showRules && renderRulesPopup()}

      {filtered.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">এই বিকল্পে কোনো ফলাফল নেই।</p>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => {
            const calc = resolveResult(r);
            return (
              <div key={r.id} className="space-y-3 rounded-xl border p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <DropZone
                    value={r.photo}
                    onChange={(photo) => updateStudent(r.id, "photo", photo)}
                    className="w-20 shrink-0"
                  />
                  <div className="flex flex-1 flex-wrap gap-2">
                    <BengaliInput
                      value={r.name}
                      onChange={(v) => updateStudent(r.id, "name", v)}
                      placeholder="নাম"
                      className="w-40 rounded-lg border border-input bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                    />
                    <BengaliInput
                      value={r.studentId}
                      onChange={(v) => updateStudent(r.id, "studentId", v)}
                      placeholder="আইডি"
                      className="w-28 rounded-lg border border-input bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                    />
                    <BengaliInput
                      value={r.roll}
                      onChange={(v) => updateStudent(r.id, "roll", v)}
                      placeholder="রোল"
                      className="w-20 rounded-lg border border-input bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                    />
                    <select
                      value={r.group}
                      onChange={(e) => updateStudent(r.id, "group", e.target.value)}
                      className="w-24 rounded-lg border border-input bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                    >
                      {GROUPS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                    <BengaliInput
                      value={r.rank}
                      onChange={(v) => updateStudent(r.id, "rank", v)}
                      placeholder="অবস্থান"
                      className="w-24 rounded-lg border border-input bg-background px-2 py-1.5 text-xs outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span>
                      মোট: <b>{calc.total}</b>
                    </span>
                    <span>
                      GPA: <b>{calc.gpa.toFixed(2)}</b>
                    </span>
                    <button
                      onClick={() =>
                        setLocal({ ...local, results: local.results.filter((x) => x.id !== r.id) })
                      }
                      className="text-destructive"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {r.subjects.map((sm, si) => {
                    const fullBySubject =
                      subjectRulesFor(r.examType, r.group)?.find((x) => x.name === sm.subject)?.full ??
                      SUBJECT_FULL_MARKS;
                    return (
                      <div key={si} className="flex items-center gap-1 rounded-lg border px-2 py-1">
                        <span className="flex-1 truncate text-xs">{sm.subject}</span>
                        <input
                          type="number"
                          min={0}
                          max={fullBySubject}
                          value={sm.marks}
                          onChange={(e) => {
                            const v = parseInt(e.target.value) || 0;
                            updateStudent(
                              r.id,
                              "subjects",
                              r.subjects.map((s, i) =>
                                i === si
                                  ? {
                                      subject: s.subject,
                                      marks: Math.min(fullBySubject, Math.max(0, v)),
                                    }
                                  : s,
                              ),
                            );
                          }}
                          className="w-14 rounded border border-input bg-background px-1 py-0.5 text-center text-xs outline-none focus:ring-1 focus:ring-ring"
                        />
                        <span className="text-[10px] text-muted-foreground">/{fullBySubject}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-3 rounded-lg bg-muted/30 px-3 py-2">
                  <span className="text-xs font-bold">ওভাররাইড:</span>
                  <label className="flex items-center gap-1 text-xs">
                    <span>গ্রেড:</span>
                    <select
                      value={r.overrideGrade ?? ""}
                      onChange={(e) =>
                        updateStudent(r.id, "overrideGrade", e.target.value || undefined)
                      }
                      className="rounded border border-input bg-background px-1.5 py-0.5 text-xs outline-none"
                    >
                      <option value="">স্বয়ংক্রিয়</option>
                      {["A+", "A", "A-", "B+", "B", "C", "F"].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-1 text-xs">
                    <span>স্ট্যাটাস:</span>
                    <select
                      value={
                        r.overridePassed === undefined ? "" : r.overridePassed ? "pass" : "fail"
                      }
                      onChange={(e) =>
                        updateStudent(
                          r.id,
                          "overridePassed",
                          e.target.value === "" ? undefined : e.target.value === "pass",
                        )
                      }
                      className="rounded border border-input bg-background px-1.5 py-0.5 text-xs outline-none"
                    >
                      <option value="">স্বয়ংক্রিয়</option>
                      <option value="pass">উত্তীর্ণ</option>
                      <option value="fail">অনুত্তীর্ণ</option>
                    </select>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Management tab: Teachers/Staff, Governing Body, Students, Result PDFs
// ═══════════════════════════════════════════════════════════════
function ManagementTab({ flash }: { flash: (m: string, ok?: boolean) => void }) {
  const [subTab, setSubTab] = useState<"teachers" | "governing">("teachers");

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "teachers", label: "শিক্ষক ও কর্মচারী", icon: Users },
            { id: "governing", label: "গভর্নিং বডি", icon: Shield },
          ] as const
        ).map((st) => (
          <button
            key={st.id}
            onClick={() => setSubTab(st.id)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${subTab === st.id ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground"}`}
          >
            <st.icon className="size-3" /> {st.label}
          </button>
        ))}
      </div>

      {subTab === "teachers" && <TeachersManager flash={flash} />}
      {subTab === "governing" && <GoverningManager flash={flash} />}
    </div>
  );
}

function TeachersManager({ flash }: { flash: (m: string, ok?: boolean) => void }) {
  const [rows, setRows] = useState<TeacherStaffRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchTeachers().then((r) => {
      if (alive) {
        setRows(r);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!loaded)
    return <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">লোড হচ্ছে...</div>;

  const blank = (): TeacherStaffRow => ({
    id: uid(),
    name: "",
    designation: "",
    index: "",
    mobile_number: "",
    photo_url: "",
    created_at: new Date().toISOString(),
  });

  const save = async () => {
    setSaving(true);
    try {
      const res = await upsertTeachers(rows);
      if (res.ok) {
        flash("শিক্ষক ও কর্মচারী সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  const set = (id: string, patch: Partial<TeacherStaffRow>) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const remove = async (id: string) => {
    const res = await deleteTeacher(id);
    if (res.ok) {
      setRows(rows.filter((r) => r.id !== id));
      flash("মুছে ফেলা হয়েছে।");
      window.dispatchEvent(new Event("rgghs-cms-updated"));
    } else flash(`Error: ${res.error ?? "মোছা যায়নি।"}`, false);
  };

  return (
    <div className="glass space-y-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">শিক্ষক ও কর্মচারী ব্যবস্থাপনা</h2>
        <div className="flex items-center gap-2">
          <button className={btnSm} onClick={() => setRows([blank(), ...rows])}>
            <Plus className="size-3" /> নতুন
          </button>
          <button onClick={save} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
          </button>
        </div>
      </div>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">কোনো শিক্ষক যোগ করা হয়নি।</p>
      )}
      {rows.map((r) => (
        <div key={r.id} className="relative space-y-3 rounded-xl border p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="নাম" value={r.name ?? ""} onChange={(v) => set(r.id, { name: v })} />
            <Field
              label="পদবি"
              value={r.designation ?? ""}
              onChange={(v) => set(r.id, { designation: v })}
            />
            <Field
              label="INDEX"
              value={r.index ?? ""}
              onChange={(v) => set(r.id, { index: v })}
            />
            <Field
              label="মোবাইল"
              value={r.mobile_number ?? ""}
              onChange={(v) => set(r.id, { mobile_number: v })}
            />
          </div>
          <DropZone
            value={r.photo_url ?? ""}
            onChange={(v) => set(r.id, { photo_url: v })}
            label="ছবি"
          />
          <button
            onClick={() => remove(r.id)}
            className="inline-flex w-fit items-center gap-1 text-xs font-bold text-destructive"
          >
            <Trash2 className="size-3" /> মুছুন
          </button>
        </div>
      ))}
    </div>
  );
}

function GoverningManager({ flash }: { flash: (m: string, ok?: boolean) => void }) {
  const [rows, setRows] = useState<GoverningBodyRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchGoverningBody().then((r) => {
      if (alive) {
        setRows(r);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!loaded)
    return <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">লোড হচ্ছে...</div>;

  const blank = (): GoverningBodyRow => ({
    id: uid(),
    name: "",
    designation: "",
    mobile_number: "",
    photo_url: "",
    created_at: new Date().toISOString(),
  });

  const save = async () => {
    setSaving(true);
    try {
      const res = await upsertGoverningBody(rows);
      if (res.ok) {
        flash("গভর্নিং বডি সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  const set = (id: string, patch: Partial<GoverningBodyRow>) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const remove = async (id: string) => {
    const res = await deleteGoverningBody(id);
    if (res.ok) {
      setRows(rows.filter((r) => r.id !== id));
      flash("মুছে ফেলা হয়েছে।");
      window.dispatchEvent(new Event("rgghs-cms-updated"));
    } else flash(`Error: ${res.error ?? "মোছা যায়নি।"}`, false);
  };

  return (
    <div className="glass space-y-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">গভর্নিং বডি ব্যবস্থাপনা</h2>
        <div className="flex items-center gap-2">
          <button className={btnSm} onClick={() => setRows([blank(), ...rows])}>
            <Plus className="size-3" /> নতুন
          </button>
          <button onClick={save} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
          </button>
        </div>
      </div>
      {rows.length === 0 && (
        <p className="text-sm text-muted-foreground">কোনো সদস্য যোগ করা হয়নি।</p>
      )}
      {rows.map((r) => (
        <div key={r.id} className="space-y-3 rounded-xl border p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="নাম" value={r.name ?? ""} onChange={(v) => set(r.id, { name: v })} />
            <Field
              label="পদবি"
              value={r.designation ?? ""}
              onChange={(v) => set(r.id, { designation: v })}
            />
            <Field
              label="মোবাইল"
              value={r.mobile_number ?? ""}
              onChange={(v) => set(r.id, { mobile_number: v })}
            />
          </div>
          <DropZone
            value={r.photo_url ?? ""}
            onChange={(v) => set(r.id, { photo_url: v })}
            label="ছবি"
          />
          <button
            onClick={() => remove(r.id)}
            className="inline-flex w-fit items-center gap-1 text-xs font-bold text-destructive"
          >
            <Trash2 className="size-3" /> মুছুন
          </button>
        </div>
      ))}
    </div>
  );
}

function StudentsPanel({
  flash,
  currentYear,
}: {
  flash: (m: string, ok?: boolean) => void;
  currentYear: string;
}) {
  const [rows, setRows] = useState<StudentRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selYear, setSelYear] = useState<string>(currentYear);
  const [selClass, setSelClass] = useState<string>("১ম");
  const [feeMode, setFeeMode] = useState<"list" | "fees">("list");
  const [feeRows, setFeeRows] = useState<StudentFeeRow[]>([]);
  const [feeSaving, setFeeSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchStudents().then((r) => {
      if (alive) {
        setRows(r);
        setLoaded(true);
      }
    });
    fetchStudentFees().then((r) => {
      if (alive) {
        setFeeRows(r);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!loaded)
    return <div className="glass rounded-2xl p-6 text-sm text-muted-foreground">লোড হচ্ছে...</div>;

  const blank = (): StudentRow => ({
    id: uid(),
    name: "",
    class_name: selClass,
    group_name: "",
    academic_year: selYear,
    roll: "",
    student_id: "",
    reg_number: "",
    father_name: "",
    mother_name: "",
    mobile_number: "",
    photo_url: "",
    created_at: new Date().toISOString(),
  });

  const filtered = rows.filter(
    (r) =>
      (r.academic_year ?? "").toString() === selYear &&
      (r.class_name ?? "").toString() === selClass,
  );

  const save = async () => {
    setSaving(true);
    try {
      const res = await upsertStudents(rows);
      if (res.ok) {
        flash("শিক্ষার্থী সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSaving(false);
    }
  };

  const set = (id: string, patch: Partial<StudentRow>) =>
    setRows(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const remove = async (id: string) => {
    const res = await deleteStudent(id);
    if (res.ok) {
      setRows(rows.filter((r) => r.id !== id));
      flash("মুছে ফেলা হয়েছে।");
      window.dispatchEvent(new Event("rgghs-cms-updated"));
    } else flash(`Error: ${res.error ?? "মোছা যায়নি।"}`, false);
  };

  const feeMap = new Map<string, StudentFee>();
  feeRows
    .filter((f) => (f.academic_year ?? "").toString() === selYear)
    .forEach((f) => feeMap.set(f.student_id, toStudentFee(f as StudentFeeRow)));

  const setFee = (studentId: string, feeKey: string, value: number) => {
    setFeeRows((prev) => {
      const next = [...prev];
      const existing = prev.find(
        (f) => f.student_id === studentId && (f.academic_year ?? "").toString() === selYear,
      );
      if (existing) {
        const i = next.indexOf(existing);
        next[i] = { ...existing, [feeKey]: value } as StudentFeeRow;
      } else {
        next.push({
          id: uid(),
          student_id: studentId,
          academic_year: selYear,
          admission_fee: 0,
          session_fee: 0,
          halfyearly_fee: 0,
          final_fee: 0,
          jan_fee: 0, feb_fee: 0, mar_fee: 0, apr_fee: 0, may_fee: 0, jun_fee: 0,
          jul_fee: 0, aug_fee: 0, sep_fee: 0, oct_fee: 0, nov_fee: 0, dec_fee: 0,
          created_at: new Date().toISOString(),
          [feeKey]: value,
        } as unknown as StudentFeeRow);
      }
      return next;
    });
  };

  const saveFees = async () => {
    setFeeSaving(true);
    try {
      const rowsToSave = feeRows
        .filter((f) => (f.academic_year ?? "").toString() === selYear)
        .map((f) => ({ ...f }));
      const res = await saveStudentFees(rowsToSave as never[]);
      if (res.ok) {
        flash("বেতন সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setFeeSaving(false);
    }
  };

  return (
    <div className="glass space-y-5 rounded-2xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">শিক্ষার্থী প্যানেল</h2>
        <div className="flex items-center gap-2">
          <div className="flex rounded-full bg-secondary p-0.5">
            <button
              onClick={() => setFeeMode("list")}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${feeMode === "list" ? "bg-primary text-primary-foreground" : "text-secondary-foreground hover:text-foreground"}`}
            >
              <Users className="mr-1 inline size-3" />
              শিক্ষার্থী
            </button>
            <button
              onClick={() => setFeeMode("fees")}
              className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${feeMode === "fees" ? "bg-primary text-primary-foreground" : "text-secondary-foreground hover:text-foreground"}`}
            >
              <Wallet className="mr-1 inline size-3" />
              বেতন
            </button>
          </div>
          {feeMode === "list" ? (
            <>
              <button className={btnSm} onClick={() => setRows([blank(), ...rows])}>
                <Plus className="size-3" /> নতুন
              </button>
              <button onClick={save} disabled={saving} className={btn}>
                <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
              </button>
            </>
          ) : (
            <button onClick={saveFees} disabled={feeSaving} className={btn}>
              <Save className="size-4" /> {feeSaving ? "..." : "বেতন সংরক্ষণ"}
            </button>
          )}
        </div>
      </div>

      {feeMode === "list" ? (
        <>
          {/* শিক্ষাবর্ষ — separate section */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">শিক্ষাবর্ষ</h3>
            <select
              value={selYear}
              onChange={(e) => setSelYear(e.target.value)}
              className={input}
            >
              {ACADEMIC_YEARS.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          {/* শ্রেণি — separate section */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">শ্রেণি</h3>
            <div className="flex flex-wrap gap-2">
              {BNG_CLASSES.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelClass(c)}
                  className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${selClass === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            দেখানো হচ্ছে: <b>{selYear}</b> — <b>{selClass}</b> শ্রেণি ({filtered.length} জন)। নতুন
            শিক্ষার্থী এই শিক্ষাবর্ষ ও শ্রেণিতে যুক্ত হবে।
          </p>

          {filtered.length === 0 && (
            <p className="text-sm text-muted-foreground">এই শিক্ষাবর্ষ ও শ্রেণিতে কোনো শিক্ষার্থী নেই।</p>
          )}
          {filtered.map((r) => (
            <div key={r.id} className="space-y-3 rounded-xl border p-4">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Field label="নাম" value={r.name ?? ""} onChange={(v) => set(r.id, { name: v })} />
                <label className="block text-sm">
                  <span className="font-bold">গ্রুপ/শাখা</span>
                  <select
                    value={r.group_name ?? ""}
                    onChange={(e) => set(r.id, { group_name: e.target.value })}
                    className={input}
                  >
                    <option value="">—</option>
                    {STREAM_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
                <Field label="রোল" value={r.roll ?? ""} onChange={(v) => set(r.id, { roll: v })} />
                <Field
                  label="শিক্ষার্থী আইডি"
                  value={r.student_id ?? ""}
                  onChange={(v) => set(r.id, { student_id: v })}
                />
                <Field
                  label="নিবন্ধন নং"
                  value={r.reg_number ?? ""}
                  onChange={(v) => set(r.id, { reg_number: v })}
                />
                <Field
                  label="পিতার নাম"
                  value={r.father_name ?? ""}
                  onChange={(v) => set(r.id, { father_name: v })}
                />
                <Field
                  label="মাতার নাম"
                  value={r.mother_name ?? ""}
                  onChange={(v) => set(r.id, { mother_name: v })}
                />
                <Field
                  label="মোবাইল"
                  value={r.mobile_number ?? ""}
                  onChange={(v) => set(r.id, { mobile_number: v })}
                />
              </div>
              <DropZone
                value={r.photo_url ?? ""}
                onChange={(v) => set(r.id, { photo_url: v })}
                label="ছবি"
              />
              <button
                onClick={() => remove(r.id)}
                className="inline-flex w-fit items-center gap-1 text-xs font-bold text-destructive"
              >
                <Trash2 className="size-3" /> মুছুন
              </button>
            </div>
          ))}
        </>
      ) : (
        <>
          {/* বেতন — year + class selectors */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">শিক্ষাবর্ষ</h3>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {ACADEMIC_YEARS_WIDE.map((y) => (
                <button
                  key={y}
                  onClick={() => setSelYear(y)}
                  className={`inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${selYear === y ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-muted-foreground">শ্রেণি</h3>
            <div className="flex flex-wrap gap-2">
              {BNG_CLASSES.map((c) => (
                <button
                  key={c}
                  onClick={() => setSelClass(c)}
                  className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${selClass === c ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-accent"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <FeePanel students={filtered} feeMap={feeMap} editing onChange={setFee} />

          <p className="text-xs text-muted-foreground">
            {selYear} শিক্ষাবর্ষের জন্য {filtered.length} জন শিক্ষার্থীর বেতন দেখানো হচ্ছে। সম্পাদনার
            পর "বেতন সংরক্ষণ" বাটনে ক্লিক করুন।
          </p>
        </>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// Tab 5: Contact & Social
// ═══════════════════════════════════════════════════════════════
function ContactTab({
  settings,
  updateSetting,
  sv,
  svEn,
  saveSettingsTab,
  saving,
  data,
  update,
  flash,
}: {
  settings: SettingsMap;
  updateSetting: (k: string, l: "bn" | "en", v: string) => void;
  sv: (k: string) => string;
  svEn: (k: string) => string;
  saveSettingsTab: (e: { key: string; value_bn: string; value_en: string }[]) => Promise<void>;
  saving: boolean;
  data: CmsData;
  update: (d: CmsData) => void;
  flash: (m: string, ok?: boolean) => void;
}) {
  const [local, setLocal] = useState(data);
  const [savingSocial, setSavingSocial] = useState(false);

  const saveContact = async () => {
    await saveSettingsTab([
      {
        key: "footer.location",
        value_bn: sv("footer.location"),
        value_en: svEn("footer.location"),
      },
      { key: "footer.phone", value_bn: sv("footer.phone"), value_en: svEn("footer.phone") },
      { key: "footer.email", value_bn: sv("footer.email"), value_en: svEn("footer.email") },
    ]);
    update(local);
    flash("যোগাযোগ সংরক্ষিত হয়েছে!");
  };

  const saveSocial = async () => {
    setSavingSocial(true);
    try {
      const res = await saveSocialLinks([
        { platform: "facebook", url: local.socialLinks.facebook },
        { platform: "youtube", url: local.socialLinks.youtube },
        { platform: "messenger", url: local.socialLinks.messenger },
        { platform: "whatsapp", url: local.socialLinks.whatsapp },
      ]);
      if (res.ok) {
        update(local);
        flash("সোশ্যাল লিংক সংরক্ষিত হয়েছে!");
        window.dispatchEvent(new Event("rgghs-cms-updated"));
      } else flash(`Error: ${res.error ?? "সংরক্ষণে সমস্যা।"}`, false);
    } catch (e) {
      flash(`Error: ${e instanceof Error ? e.message : "নেটওয়ার্ক সমস্যা।"}`, false);
    } finally {
      setSavingSocial(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="glass space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">যোগাযোগ তথ্য</h2>
          <button onClick={saveContact} disabled={saving} className={btn}>
            <Save className="size-4" /> {saving ? "..." : "সংরক্ষণ"}
          </button>
        </div>
        <BiField
          labelBn="ঠিকানা"
          labelEn="Location"
          valueBn={sv("footer.location")}
          valueEn={svEn("footer.location")}
          onChangeBn={(v) => updateSetting("footer.location", "bn", v)}
          onChangeEn={(v) => updateSetting("footer.location", "en", v)}
        />
        <BiField
          labelBn="ফোন"
          labelEn="Phone"
          valueBn={sv("footer.phone")}
          valueEn={svEn("footer.phone")}
          onChangeBn={(v) => updateSetting("footer.phone", "bn", v)}
          onChangeEn={(v) => updateSetting("footer.phone", "en", v)}
        />
        <BiField
          labelBn="ইমেইল"
          labelEn="Email"
          valueBn={sv("footer.email")}
          valueEn={svEn("footer.email")}
          onChangeBn={(v) => updateSetting("footer.email", "bn", v)}
          onChangeEn={(v) => updateSetting("footer.email", "en", v)}
        />
      </div>
      <div className="glass space-y-4 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">সোশ্যাল মিডিয়া লিংক</h2>
            <p className="text-xs text-muted-foreground">শূন্য রাখলে ফুটারে সেই আইকন দেখাবে না।</p>
          </div>
          <button onClick={saveSocial} disabled={savingSocial} className={btn}>
            <Save className="size-4" /> {savingSocial ? "..." : "সংরক্ষণ"}
          </button>
        </div>
        <Field
          label="Facebook URL"
          value={local.socialLinks.facebook}
          onChange={(v) =>
            setLocal({ ...local, socialLinks: { ...local.socialLinks, facebook: v } })
          }
          placeholder="https://facebook.com/..."
        />
        <Field
          label="YouTube URL"
          value={local.socialLinks.youtube}
          onChange={(v) =>
            setLocal({ ...local, socialLinks: { ...local.socialLinks, youtube: v } })
          }
          placeholder="https://youtube.com/..."
        />
        <Field
          label="Messenger"
          value={local.socialLinks.messenger}
          onChange={(v) =>
            setLocal({ ...local, socialLinks: { ...local.socialLinks, messenger: v } })
          }
          placeholder="https://m.me/..."
        />
        <Field
          label="WhatsApp"
          value={local.socialLinks.whatsapp}
          onChange={(v) =>
            setLocal({ ...local, socialLinks: { ...local.socialLinks, whatsapp: v } })
          }
          placeholder="https://wa.me/880..."
        />
      </div>
    </div>
  );
}

