import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getArticleCategoriesInUse, getPublicArticles } from "@/server/queries";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { PageHero } from "@/components/site/PageHero";
import { ArticleList } from "@/components/site/ArticleList";
import { DepthStack } from "@/components/motion/DepthStack";
import { stackLabels } from "@/components/motion/stackLabels";
import { WorldArchives } from "@/components/world/WorldShell";
import { toArchiveItems } from "@/components/world/archiveItems";

export async function generateMetadata({ params }: PageProps<"/[lang]/insights">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  return buildMetadata({ lang, pageKey: "insights", title: dict.insights.label, description: dict.insights.intro, alternates: staticAlternates("insights") });
}

export default async function InsightsPage({ params }: PageProps<"/[lang]/insights">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const [articles, categories] = await Promise.all([getPublicArticles(lang), getArticleCategoriesInUse(lang)]);
  const stackItems = articles
    .slice(0, 7)
    .map((a) => ({
      id: a.id,
      href: localePath(lang, "insights", a.slug),
      title: a.title,
      meta: `${a.category?.name ?? dict.insights.label} · ${a.readingMinutes} ${dict.common.minutesRead}`,
      image: a.cover?.url,
      alt: a.title,
    }));
  return (
    <>
      <WorldArchives items={toArchiveItems(lang, dict.insights.label, dict.common.minutesRead, articles)} />
      <PageHero eyebrow={dict.insights.label} title={dict.insights.title} intro={dict.insights.intro} watermark="JOURNAL" />
      {stackItems.length >= 2 && <DepthStack id="insights-stack" items={stackItems} labels={stackLabels(dict, dict.insights.label, dict.insights.title)} />}
      <section className="pb-28 pt-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ArticleList articles={articles} categories={categories} lang={lang} dict={dict} />
        </div>
      </section>
    </>
  );
}
