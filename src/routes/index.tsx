import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  FileText,
  GraduationCap,
  Quote,
  Users,
} from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SkeletonHero, SkeletonGrid, SkeletonCard } from "@/components/ui/skeleton";
import { SCHOOL, useCms } from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";
import slide1 from "@/assets/slide-1.jpg";
import slide2 from "@/assets/slide-2.jpg";
import slide3 from "@/assets/slide-3.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয় | অফিসিয়াল ওয়েবসাইট" },
      {
        name: "description",
        content:
          "১৯৭১ সালে প্রতিষ্ঠিত রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের অফিসিয়াল ওয়েবসাইট। নোটিশ, ফলাফল, ভর্তি তথ্য ও শিক্ষা কার্যক্রম।",
      },
      { property: "og:title", content: "রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        property: "og:description",
        content: "EIIN ১২৭৫০৫ — নোটিশ বোর্ড, ফলাফল কর্নার ও ভর্তি তথ্য এক ঠিকানায়।",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

const FALLBACK_SLIDES = [slide1, slide2, slide3];

function HomePage() {
  const { data, loading } = useCms();
  const { t } = useLanguage();
  const slides = data.hero.slides.length ? data.hero.slides : FALLBACK_SLIDES;
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t2 = setInterval(() => setActive((i) => (i + 1) % slides.length), 5500);
    return () => clearInterval(t2);
  }, [slides.length]);

  const quickLinks = [
    { to: "/notice", label: t("nav.notice"), desc: t("home.noticeDesc"), icon: Bell },
    { to: "/results", label: t("nav.results"), desc: t("home.resultsDesc"), icon: FileText },
    { to: "/academics", label: t("nav.academics"), desc: t("home.routineDesc"), icon: CalendarDays },
    { to: "/about", label: t("nav.about"), desc: t("home.historyDesc"), icon: BookOpen },
  ];

  const features = [
    { icon: GraduationCap, t2: t("home.qualityEducation"), d: t("home.qualityEducationDesc") },
    { icon: Users, t2: t("home.coCurricular"), d: t("home.coCurricularDesc") },
    { icon: BookOpen, t2: t("home.library"), d: t("home.libraryDesc") },
    { icon: Bell, t2: t("home.digitalNotice"), d: t("home.digitalNoticeDesc") },
  ];

  return (
    <SiteLayout>
      {loading ? (
        <div className="space-y-10 pb-20 pt-10">
          <SkeletonHero />
          <div className="mx-auto max-w-7xl px-4">
            <SkeletonGrid count={4} lines={2} />
          </div>
          <div className="mx-auto max-w-7xl px-4">
            <SkeletonCard lines={4} />
          </div>
        </div>
      ) : (
      <>
      {/* Hero slider */}
      <section className="relative isolate min-h-[78vh] overflow-hidden">
        {slides.map((src, i) => (
          <img
            key={`${src}-${i}`}
            src={src}
            alt="বিদ্যালয় প্রাঙ্গণ"
            width={1600}
            height={900}
            className="absolute inset-0 size-full object-cover transition-opacity duration-1000"
            style={{ opacity: i === active ? 1 : 0 }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/70 to-accent/60" />
        <div className="relative mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-4 py-20 text-primary-foreground">
          <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-6xl">
            {data.hero.title}
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed opacity-95 sm:text-lg">
            {data.hero.subtitle}
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              to="/results"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-elegant transition-transform hover:scale-105 hover:bg-emerald-600"
            >
              {t("home.viewResults")} <ArrowRight className="size-4" />
            </Link>
            <Link
              to="/notice"
              className="glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-105"
            >
              {t("home.noticeBoard")}
            </Link>
          </div>
          <div className="mt-10 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                aria-label={`স্লাইড ${i + 1}`}
                onClick={() => setActive(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? "w-10 bg-emerald-400" : "w-4 bg-primary-foreground/50"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Marquee */}
      <section className="gradient-royal overflow-hidden py-2.5 text-primary-foreground">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4">
          <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            {t("home.latestNews")}
          </span>
          <div className="relative flex-1 overflow-hidden">
            <div className="animate-marquee flex w-max gap-10 whitespace-nowrap text-sm">
              {[...data.marquee, ...data.marquee].map((m, i) => (
                <span key={i}>◆ {m}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="mx-auto mt-20 grid max-w-7xl items-center gap-10 px-4 lg:grid-cols-2">
        <div>
          <span className="text-sm font-bold uppercase tracking-widest text-accent">{t("home.introLabel")}</span>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">{data.homeIntro.heading}</h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">{data.homeIntro.text}</p>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-105"
          >
            {t("home.learnMore")} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((c) => (
            <div key={c.t2} className="glass card-hover rounded-2xl p-6">
              <c.icon className="size-7 text-accent" />
              <h3 className="mt-4 font-bold">{c.t2}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick links */}
      <section className="mx-auto mt-20 max-w-7xl px-4">
        <h2 className="text-center text-3xl font-bold">{t("home.quickServices")}</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="glass card-hover group rounded-2xl p-6"
            >
              <span className="gradient-royal grid size-11 place-items-center rounded-xl text-primary-foreground">
                <q.icon className="size-5" />
              </span>
              <h3 className="mt-4 font-bold">{q.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{q.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Principal message */}
      <section className="mx-auto mt-20 max-w-4xl px-4">
        <div className="glass rounded-3xl p-8 sm:p-12">
          <div className="flex flex-wrap items-center gap-5">
            {data.headmaster.photo ? (
              <img
                src={data.headmaster.photo}
                alt={data.headmaster.name}
                loading="lazy"
                className="size-20 rounded-2xl object-cover"
              />
            ) : (
              <span className="gradient-royal grid size-20 place-items-center rounded-2xl text-2xl font-bold text-primary-foreground">
                প্র
              </span>
            )}
            <div>
              <h2 className="text-2xl font-bold">{t("about.headmasterMsg")}</h2>
              <p className="text-sm text-muted-foreground">
                {data.headmaster.name} — {data.headmaster.designation}
              </p>
            </div>
          </div>
          <Quote className="mt-8 size-8 text-accent" />
          <p className="mt-3 whitespace-pre-line text-lg leading-relaxed">
            {data.headmaster.message}
          </p>
        </div>
      </section>

      {/* Stats */}
      {data.stats.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-4 pb-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.stats.map((s) => (
              <div key={s.label} className="glass card-hover rounded-2xl p-6 text-center">
                <p className="text-3xl font-bold text-primary">{s.value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      </>
      )}
    </SiteLayout>
  );
}
