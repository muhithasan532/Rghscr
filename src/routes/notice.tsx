import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FileDown, Search, ChevronRight } from "lucide-react";
import { PageHero, SiteLayout } from "@/components/site/SiteLayout";
import { SkeletonHero, SkeletonCard } from "@/components/ui/skeleton";
import { PdfPreviewButton } from "@/components/ui/PdfPreview";
import { useCms } from "@/lib/cms";
import { useLanguage } from "@/lib/i18n";

export const Route = createFileRoute("/notice")({
  head: () => ({
    meta: [
      { title: "নোটিশ বোর্ড | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      {
        name: "description",
        content:
          "ভর্তি, পরীক্ষা ও সাধারণ বিজ্ঞপ্তিসহ রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়ের সর্বশেষ সব নোটিশ এক জায়গায়।",
      },
      { property: "og:title", content: "নোটিশ বোর্ড | রবার্টসনগঞ্জ বালিকা উচ্চ বিদ্যালয় ও মহাবিদ্যালয়" },
      { property: "og:description", content: "সর্বশেষ বিজ্ঞপ্তি, ভর্তি ও পরীক্ষার নোটিশ।" },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/og-image.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: NoticePage,
});

function NoticePage() {
  const { data, loading } = useCms();
  const { t } = useLanguage();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("সব");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = useMemo(
    () => ["সব", ...Array.from(new Set(data.notices.map((n) => n.category)))],
    [data.notices],
  );

  const list = data.notices.filter(
    (n) => (cat === "সব" || n.category === cat) && n.title.toLowerCase().includes(q.toLowerCase()),
  );

  if (loading) {
    return (
      <SiteLayout>
        <SkeletonHero />
        <div className="mx-auto mt-10 max-w-5xl space-y-4 px-4">
          <div className="glass h-14 rounded-2xl" />
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonCard key={i} lines={3} />
          ))}
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <PageHero title={t("notice.hero")} subtitle={t("notice.heroSub")} />

      <section className="mx-auto mt-10 max-w-5xl px-4">
        <div className="glass flex flex-wrap items-center gap-3 rounded-2xl p-4">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-input bg-background px-3 py-2">
            <Search className="size-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("notice.search")}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setCat(c)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                  cat === c
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent hover:text-accent-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {list.length === 0 && (
            <p className="glass rounded-2xl p-10 text-center text-muted-foreground">
              {t("notice.noNotice")}
            </p>
          )}
          {list.map((n) => {
            const isOpen = expandedId === n.id;
            const hasPdf = Boolean(n.pdf);
            return (
              <article key={n.id} className="glass card-hover overflow-hidden rounded-2xl">
                <div
                  className="cursor-pointer p-6"
                  onClick={() => setExpandedId(isOpen ? null : n.id)}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                      {n.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{n.date}</span>
                    {hasPdf && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">
                        PDF
                      </span>
                    )}
                  </div>
                  <h2 className="mt-3 text-lg font-bold">{n.title}</h2>
                  {n.body && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{n.body}</p>}
                  {hasPdf && (
                    <div className="mt-3 flex items-center gap-2 text-xs text-primary">
                      <span>{t("notice.pdfView")}</span>
                      <ChevronRight className={`size-3 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    </div>
                  )}
                </div>
                {isOpen && hasPdf && (
                  <div className="border-t px-6 pb-5 pt-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-muted-foreground">{t("notice.pdfPreview")}</p>
                      <div className="flex shrink-0 items-center gap-2">
                        <PdfPreviewButton
                          url={n.pdf!}
                          title={n.title || "নোটিশ"}
                          label={t("notice.preview")}
                          className="px-3 py-1.5"
                        />
                        <a
                          href={n.pdf}
                          download={`${n.title || "নোটিশ"}.pdf`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground transition-transform hover:scale-105"
                        >
                          <FileDown className="size-3" /> {t("notice.download")}
                        </a>
                      </div>
                    </div>
                    <div className="overflow-hidden rounded-xl border">
                      <iframe
                        src={n.pdf}
                        title={n.title}
                        className="h-[500px] w-full bg-white"
                      />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </SiteLayout>
  );
}
