import { createFileRoute } from "@tanstack/react-router";
import { Quote, Target, History, Users, Shield, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { Skeleton, SkeletonHero, SkeletonCard } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/ui/FadeIn";
import { SCHOOL, useCms, schoolName, localizeDigits } from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";
import {
  fetchTeachers,
  fetchGoverningBody,
  type TeacherStaffRow,
  type GoverningBodyRow,
} from "@/lib/data-service";

type AboutSearch = { tab?: string };

export const Route = createFileRoute("/about")({
  validateSearch: (search: Record<string, unknown>): AboutSearch => {
    const tab = search["tab"];
    return typeof tab === "string" && tab ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: "আমাদের সম্পর্কে | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content:
          "রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের ইতিহাস, লক্ষ্য-উদ্দেশ্য এবং অধ্যক্ষের বাণী।",
      },
      {
        property: "og:title",
        content: "আমাদের সম্পর্কে | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়",
      },
      { property: "og:description", content: "১৯৭১ সাল থেকে নারীশিক্ষার ঐতিহ্যবাহী পথচলা।" },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { data, loading } = useCms();
  const { t, lang } = useLanguage();
  const { tab } = Route.useSearch();

  if (loading) {
    return (
      <SiteLayout>
        <SkeletonHero />
        <div className="mx-auto mt-14 max-w-7xl space-y-6 px-4">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SkeletonCard lines={5} />
            </div>
            <SkeletonCard lines={5} />
          </div>
          <SkeletonCard lines={4} />
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero
        title={t("about.hero")}
        subtitle={`${schoolName(lang, data)} — ${t("footer.established")} ${localizeDigits(data.stats[0]?.value ?? "", lang)}, EIIN ${localizeDigits(data.eiin, lang)}`}
      />

      <section className="mx-auto mt-8 max-w-7xl px-4">
        <AboutTabs active={tab} />
      </section>

      {tab === "teachers" ? (
        <TeachersSection />
      ) : tab === "governing" ? (
        <GoverningSection />
      ) : (
        <CoreAbout data={data} />
      )}
    </SiteLayout>
  );
}

function AboutTabs({ active }: { active: string | undefined }) {
  const { t } = useLanguage();
  const items = [
    { id: undefined, label: t("nav.about") },
    { id: "teachers", label: t("nav.teachers") },
    { id: "governing", label: t("nav.governingBody") },
  ];
  return (
    <div className="flex flex-wrap gap-2 rounded-2xl glass p-2">
      {items.map((it) => (
        <button
          key={it.id ?? "main"}
          onClick={() => {
            const url = it.id ? `/about?tab=${it.id}` : "/about";
            window.history.pushState({}, "", url);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
            (active ?? undefined) === it.id
              ? "bg-primary text-primary-foreground"
              : "bg-secondary text-secondary-foreground hover:bg-accent"
          }`}
        >
          {it.id === "teachers" ? (
            <Users className="size-4" />
          ) : it.id === "governing" ? (
            <Shield className="size-4" />
          ) : (
            <History className="size-4" />
          )}
          {it.label}
        </button>
      ))}
    </div>
  );
}

function TeachersSection() {
  const { t } = useLanguage();
  const [teachers, setTeachers] = useState<TeacherStaffRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () => {
      fetchTeachers().then((rows) => {
        if (alive) {
          setTeachers(rows);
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

  if (!loaded) {
    return (
      <div className="mx-auto mt-8 max-w-7xl px-4">
        <SkeletonCard lines={6} />
      </div>
    );
  }

  return (
    <section className="mx-auto mt-8 max-w-7xl px-4">
      <h2 className="text-2xl font-bold">{t("nav.teachers")}</h2>
      {teachers.length === 0 ? (
        <p className="glass mt-4 rounded-2xl p-8 text-center text-muted-foreground">
          কোনো তথ্য পাওয়া যায়নি।
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {teachers.map((tr) => (
            <div key={tr.id} className="glass card-hover rounded-2xl p-5 text-center">
              {tr.photo_url ? (
                <img
                  src={tr.photo_url}
                  alt={tr.name}
                  loading="lazy"
                  className="mx-auto size-24 rounded-full object-cover"
                />
              ) : (
                <span className="gradient-royal mx-auto grid size-24 place-items-center rounded-full text-3xl font-bold text-primary-foreground">
                  {tr.name?.[0] ?? "?"}
                </span>
              )}
              <h3 className="mt-4 font-bold">{tr.name}</h3>
              <p className="text-sm text-muted-foreground">{tr.designation}</p>
              {tr.index && (
                <p className="mt-1 text-xs text-muted-foreground">INDEX: {tr.index}</p>
              )}
              {tr.mobile_number && (
                <a
                  href={`tel:${tr.mobile_number}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary"
                >
                  <Phone className="size-3" /> {tr.mobile_number}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function GoverningSection() {
  const { t } = useLanguage();
  const [members, setMembers] = useState<GoverningBodyRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    const load = () => {
      fetchGoverningBody().then((rows) => {
        if (alive) {
          setMembers(rows);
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

  if (!loaded) {
    return (
      <div className="mx-auto mt-8 max-w-7xl px-4">
        <SkeletonCard lines={6} />
      </div>
    );
  }

  return (
    <section className="mx-auto mt-8 max-w-7xl px-4">
      <h2 className="text-2xl font-bold">{t("nav.governingBody")}</h2>
      {members.length === 0 ? (
        <p className="glass mt-4 rounded-2xl p-8 text-center text-muted-foreground">
          কোনো তথ্য পাওয়া যায়নি।
        </p>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((m) => (
            <div key={m.id} className="glass card-hover rounded-2xl p-5 text-center">
              {m.photo_url ? (
                <img
                  src={m.photo_url}
                  alt={m.name}
                  loading="lazy"
                  className="mx-auto size-24 rounded-full object-cover"
                />
              ) : (
                <span className="gradient-royal mx-auto grid size-24 place-items-center rounded-full text-3xl font-bold text-primary-foreground">
                  {m.name?.[0] ?? "?"}
                </span>
              )}
              <h3 className="mt-4 font-bold">{m.name}</h3>
              <p className="text-sm text-muted-foreground">{m.designation}</p>
              {m.mobile_number && (
                <a
                  href={`tel:${m.mobile_number}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary"
                >
                  <Phone className="size-3" /> {m.mobile_number}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function CoreAbout({ data }: { data: ReturnType<typeof useCms>["data"] }) {
  const { t } = useLanguage();
  return (
    <>
      <section className="mx-auto mt-14 grid max-w-7xl gap-6 px-4 lg:grid-cols-3">
        <article className="glass card-hover rounded-2xl p-8 lg:col-span-2">
          <History className="size-8 text-accent" />
          <h2 className="mt-4 text-2xl font-bold">{t("about.history")}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
            {data.about.history}
          </p>
        </article>
        <article className="glass card-hover rounded-2xl p-8">
          <Target className="size-8 text-accent" />
          <h2 className="mt-4 text-2xl font-bold">{t("about.mission")}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
            {data.about.mission}
          </p>
        </article>
      </section>

      <section className="mx-auto mt-8 max-w-7xl px-4">
        <FadeIn y={12}>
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
        </FadeIn>
      </section>
    </>
  );
}
