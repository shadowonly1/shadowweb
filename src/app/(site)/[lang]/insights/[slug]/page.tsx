import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath, otherLang } from "@/i18n/config";
import { findArticleInOtherLang, getPublicArticle, getPublicArticles, altFor } from "@/server/queries";
import { getSettings } from "@/server/settings";
import { buildMetadata } from "@/server/seo";
import { formatDate, readingTime, siteUrl } from "@/lib/utils";
import { HeroTitle } from "@/components/motion/HeroTitle";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { SetAlternates } from "@/components/site/Alternates";
import { JsonLd } from "@/components/site/JsonLd";
import { Markdown } from "@/components/site/Markdown";
import { SmartImage } from "@/components/site/SmartImage";
import { DemoBadge } from "@/components/site/DemoBadge";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow } from "@/components/site/Arrow";

/** Pages détaillées générées à la première visite puis mises en cache (ISR), revalidées par le CMS. */
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/insights/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const { isEnabled } = await draftMode();
  const data = await getPublicArticle(lang, slug, isEnabled);
  if (!data) return {};
  const { t, altSlug, article } = data;
  return buildMetadata({
    lang,
    title: t.seoTitle || t.title,
    description: t.seoDescription || t.excerpt,
    image: article.cover?.url,
    type: "article",
    noindex: article.isDemo,
    publishedTime: article.publishedAt?.toISOString(),
    alternates: { [lang]: localePath(lang, "insights", t.slug), ...(altSlug ? { [otherLang(lang)]: localePath(otherLang(lang), "insights", altSlug) } : {}) },
  });
}

export default async function ArticlePage({ params }: PageProps<"/[lang]/insights/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const { isEnabled: preview } = await draftMode();
  const data = await getPublicArticle(lang, slug, preview);
  if (!data) {
    const other = await findArticleInOtherLang(lang, slug);
    if (other) redirect(other.slugInLang ? localePath(lang, "insights", other.slugInLang) : localePath(lang, "insights"));
    notFound();
  }
  const { article, t, altSlug } = data;
  const settings = await getSettings();
  const related = await getPublicArticles(lang, { excludeId: article.id, limit: 3 });
  const alternates = { [lang]: localePath(lang, "insights", t.slug), [otherLang(lang)]: altSlug ? localePath(otherLang(lang), "insights", altSlug) : localePath(otherLang(lang), "insights") };
  const author = article.author?.name ?? settings.founderName;

  return (
    <>
      <SetAlternates {...alternates} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: t.title,
          description: t.excerpt,
          datePublished: article.publishedAt?.toISOString(),
          dateModified: article.updatedAt.toISOString(),
          inLanguage: lang,
          author: { "@type": "Person", name: author },
          publisher: { "@id": siteUrl("/#organization") },
          mainEntityOfPage: siteUrl(localePath(lang, "insights", t.slug)),
          ...(article.cover ? { image: article.cover.url.startsWith("http") ? article.cover.url : siteUrl(article.cover.url) } : {}),
        }}
      />
      <article>
        <header className="cinematic-bg grain relative overflow-hidden pb-12 pt-32 md:pt-40">
          <div aria-hidden className="grid-lines absolute inset-0" />
          <div className="relative mx-auto max-w-4xl px-5 md:px-8">
            <div data-hero-fade>
              <Breadcrumbs
                label={dict.common.breadcrumb}
                items={[
                  { name: dict.nav.home, href: `/${lang}` },
                  { name: dict.nav.insights, href: localePath(lang, "insights") },
                  { name: t.title, href: localePath(lang, "insights", t.slug) },
                ]}
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3" data-hero-fade>
              {article.category && <span className="eyebrow">{lang === "fr" ? article.category.nameFr : article.category.nameEn}</span>}
              {article.isDemo && <DemoBadge label={dict.common.demo} title={dict.common.demoTitle} />}
            </div>
            <HeroTitle className="mt-5 text-4xl font-semibold leading-[1.05] md:text-6xl" lines={[{ text: t.title }]} />
            <p className="mt-6 text-xl text-mist" data-hero-fade>
              {t.excerpt}
            </p>
            <p className="mt-8 font-mono text-xs uppercase tracking-[0.16em] text-mist" data-hero-fade>
              {dict.insights.by} {author} · <time dateTime={article.publishedAt?.toISOString()}>{formatDate(article.publishedAt ?? article.createdAt, lang)}</time> · {readingTime(t.content)} {dict.common.minutesRead}
            </p>
          </div>
        </header>
        {article.cover && (
          <div className="mx-auto max-w-6xl px-5 md:px-8">
            <div className="relative aspect-[16/8] overflow-hidden rounded-[2rem] border border-line">
              <SmartImage src={article.cover.url} alt={altFor(article.cover, lang, t.title)} fill priority sizes="(min-width: 1152px) 1152px, 100vw" className="object-cover" />
            </div>
          </div>
        )}
        <div className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
          <Markdown>{t.content}</Markdown>
          <div className="mt-16 border-t border-line pt-8">
            <Link href={localePath(lang, "insights")} className="inline-flex items-center gap-2 text-sm text-mist hover:text-ice">
              <Arrow direction="left" />
              {dict.insights.all}
            </Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="border-t border-line py-20">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2 className="text-3xl font-semibold">{dict.insights.related}</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((a) => (
                <li key={a.id}>
                  <Link href={localePath(lang, "insights", a.slug)} className="card-tilt group block h-full rounded-3xl border border-line bg-deep/30 p-7">
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-gold">{a.category?.name ?? dict.insights.label}</p>
                    <h3 className="mt-3 text-xl font-semibold">{a.title}</h3>
                    <p className="mt-3 line-clamp-2 text-sm text-mist">{a.excerpt}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      <CtaBand title={dict.home.finalTitle} body={dict.home.finalBody} cta={dict.home.finalCta} href={localePath(lang, "contact")} />
    </>
  );
}
