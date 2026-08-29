import { createFileRoute } from "@tanstack/react-router";
import { Clock, BookMarked, Sparkles } from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { SkeletonHero, SkeletonCard, SkeletonGrid } from "@/components/ui/skeleton";
import { useCms } from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/academics")({
  head: () => ({
    meta: [
      { title: "শিক্ষা কার্যক্রম, রুটিন ও সিলেবাস | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content:
          "ক্লাস রুটিন, শিফট সময়সূচি, NCTB সিলেবাস এবং বিদ্যালয়ের ল্যাব, গ্রন্থাগার ও সহশিক্ষা সুযোগ-সুবিধার তথ্য।",
      },
      { property: "og:title", content: "শিক্ষা কার্যক্রম | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      { property: "og:description", content: "রুটিন, সিলেবাস ও সুযোগ-সুবিধার বিস্তারিত তথ্য।" },
      { property: "og:type", content: "article" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AcademicsPage,
});

function AcademicsPage() {
  const { data, loading } = useCms();
  const { t } = useLanguage();

  if (loading) {
    return (
      <SiteLayout>
        <SkeletonHero />
        <div className="mx-auto mt-14 max-w-7xl space-y-6 px-4">
          <div className="grid gap-6 md:grid-cols-2">
            <SkeletonCard lines={4} />
            <SkeletonCard lines={4} />
          </div>
          <SkeletonGrid count={3} lines={2} />
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero
        title={t("academics.hero")}
        subtitle={t("academics.heroSub")}
      />

      <section className="mx-auto mt-14 grid max-w-7xl gap-6 px-4 md:grid-cols-2">
        <article className="glass card-hover rounded-2xl p-8">
          <Clock className="size-8 text-accent" />
          <h2 className="mt-4 text-2xl font-bold">{t("academics.routine")}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
            {data.academics.routine}
          </p>
        </article>
        <article className="glass card-hover rounded-2xl p-8">
          <BookMarked className="size-8 text-accent" />
          <h2 className="mt-4 text-2xl font-bold">{t("academics.syllabus")}</h2>
          <p className="mt-4 whitespace-pre-line leading-relaxed text-muted-foreground">
            {data.academics.syllabus}
          </p>
        </article>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <div className="flex items-center gap-3">
          <Sparkles className="size-6 text-accent" />
          <h2 className="text-3xl font-bold">{t("academics.facilities")}</h2>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.academics.facilities.map((f) => (
            <div key={f.title} className="glass card-hover rounded-2xl p-6">
              <h3 className="font-bold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}
