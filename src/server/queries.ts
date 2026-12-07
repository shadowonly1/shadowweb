import "server-only";
import { and, asc, desc, eq, inArray, isNotNull, lte, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  articleCategories,
  articles,
  articleTranslations,
  projects,
  projectTranslations,
  services,
  serviceTranslations,
  testimonials,
  type ProjectCategory,
} from "@/db/schema";
import type { Lang } from "@/i18n/config";
import { otherLang } from "@/i18n/config";
import { getSettings } from "./settings";

type MediaLite = { id: string; url: string; width: number | null; height: number | null; altFr: string | null; altEn: string | null } | null;

function pick<T extends { locale: string }>(items: T[], lang: Lang): T | undefined {
  return items.find((t) => t.locale === lang);
}

export function altFor(m: MediaLite | undefined, lang: Lang, fallback: string) {
  if (!m) return fallback;
  return (lang === "fr" ? m.altFr : m.altEn) || m.altFr || m.altEn || fallback;
}

// ───────────────────────────── Projets

export type PublicProjectCard = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: ProjectCategory;
  isDemo: boolean;
  year: number | null;
  cover: MediaLite;
};

async function demoFilter() {
  const s = await getSettings();
  return s.showDemoContent;
}

export async function getPublicProjects(lang: Lang, opts: { category?: ProjectCategory; featured?: boolean; limit?: number; excludeId?: string } = {}) {
  const showDemo = await demoFilter();
  const conds = [eq(projects.status, "PUBLISHED"), eq(projects.confidential, false)];
  if (!showDemo) conds.push(eq(projects.isDemo, false));
  if (opts.category) conds.push(eq(projects.category, opts.category));
  if (opts.featured) conds.push(eq(projects.featured, true));
  if (opts.excludeId) conds.push(ne(projects.id, opts.excludeId));
  const rows = await db.query.projects.findMany({
    where: and(...conds),
    with: { translations: true, cover: true },
    orderBy: [asc(projects.sortOrder), desc(projects.publishedAt)],
    limit: opts.limit ? opts.limit * 2 : undefined,
  });
  const cards: PublicProjectCard[] = [];
  for (const p of rows) {
    const t = pick(p.translations, lang);
    if (!t) continue;
    cards.push({ id: p.id, slug: t.slug, title: t.title, summary: t.summary, category: p.category, isDemo: p.isDemo, year: p.year, cover: p.cover });
  }
  return opts.limit ? cards.slice(0, opts.limit) : cards;
}

export async function getPublicProject(lang: Lang, slug: string, preview = false) {
  const tr = await db.query.projectTranslations.findFirst({
    where: and(eq(projectTranslations.locale, lang), eq(projectTranslations.slug, slug)),
  });
  if (!tr) return null;
  const project = await db.query.projects.findFirst({
    where: eq(projects.id, tr.projectId),
    with: {
      translations: true,
      cover: true,
      gallery: { with: { media: true }, orderBy: (g, { asc }) => [asc(g.sortOrder)] },
    },
  });
  if (!project) return null;
  if (!preview) {
    if (project.status !== "PUBLISHED" || project.confidential) return null;
    if (project.isDemo && !(await demoFilter())) return null;
  }
  const alt = pick(project.translations, otherLang(lang));
  return { project, t: tr, altSlug: alt?.slug ?? null };
}

/** Recherche d'un slug dans l'autre langue (repli de traduction). */
export async function findProjectInOtherLang(lang: Lang, slug: string) {
  const other = otherLang(lang);
  const tr = await db.query.projectTranslations.findFirst({
    where: and(eq(projectTranslations.locale, other), eq(projectTranslations.slug, slug)),
  });
  if (!tr) return null;
  const mine = await db.query.projectTranslations.findFirst({
    where: and(eq(projectTranslations.projectId, tr.projectId), eq(projectTranslations.locale, lang)),
  });
  return { slugInLang: mine?.slug ?? null };
}

// ───────────────────────────── Services

export type PublicService = {
  id: string;
  key: string;
  icon: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  cover: MediaLite;
};

export async function getPublicServices(lang: Lang): Promise<PublicService[]> {
  const rows = await db.query.services.findMany({
    where: eq(services.status, "PUBLISHED"),
    with: { translations: true, cover: true },
    orderBy: [asc(services.sortOrder)],
  });
  return rows.flatMap((s) => {
    const t = pick(s.translations, lang);
    if (!t) return [];
    return [{ id: s.id, key: s.key, icon: s.icon, slug: t.slug, title: t.title, tagline: t.tagline, description: t.description, cover: s.cover }];
  });
}

export async function getPublicService(lang: Lang, slug: string) {
  const tr = await db.query.serviceTranslations.findFirst({
    where: and(eq(serviceTranslations.locale, lang), eq(serviceTranslations.slug, slug)),
  });
  if (!tr) return null;
  const service = await db.query.services.findFirst({
    where: eq(services.id, tr.serviceId),
    with: { translations: true, cover: true, projects: true },
  });
  if (!service || service.status !== "PUBLISHED") return null;
  const projectIds = service.projects.map((p) => p.projectId);
  let related: PublicProjectCard[] = [];
  if (projectIds.length) {
    const all = await getPublicProjects(lang);
    related = all.filter((p) => projectIds.includes(p.id)).slice(0, 3);
  }
  const alt = pick(service.translations, otherLang(lang));
  return { service, t: tr, altSlug: alt?.slug ?? null, related };
}

export async function findServiceInOtherLang(lang: Lang, slug: string) {
  const tr = await db.query.serviceTranslations.findFirst({
    where: and(eq(serviceTranslations.locale, otherLang(lang)), eq(serviceTranslations.slug, slug)),
  });
  if (!tr) return null;
  const mine = await db.query.serviceTranslations.findFirst({
    where: and(eq(serviceTranslations.serviceId, tr.serviceId), eq(serviceTranslations.locale, lang)),
  });
  return { slugInLang: mine?.slug ?? null };
}

// ───────────────────────────── Articles

export type PublicArticleCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  isDemo: boolean;
  publishedAt: Date | null;
  category: { name: string; slug: string } | null;
  cover: MediaLite;
  readingMinutes: number;
};

function articleVisible(now = new Date()) {
  return and(eq(articles.status, "PUBLISHED"), isNotNull(articles.publishedAt), lte(articles.publishedAt, now));
}

export async function getPublicArticles(lang: Lang, opts: { categorySlug?: string; limit?: number; excludeId?: string } = {}) {
  const showDemo = await demoFilter();
  const conds = [articleVisible()];
  if (!showDemo) conds.push(eq(articles.isDemo, false));
  if (opts.excludeId) conds.push(ne(articles.id, opts.excludeId));
  if (opts.categorySlug) {
    const col = lang === "fr" ? articleCategories.slugFr : articleCategories.slugEn;
    const cat = await db.query.articleCategories.findFirst({ where: eq(col, opts.categorySlug) });
    if (!cat) return [];
    conds.push(eq(articles.categoryId, cat.id));
  }
  const rows = await db.query.articles.findMany({
    where: and(...conds),
    with: { translations: true, cover: true, category: true },
    orderBy: [desc(articles.publishedAt)],
  });
  const out: PublicArticleCard[] = [];
  for (const a of rows) {
    const t = pick(a.translations, lang);
    if (!t) continue;
    out.push({
      id: a.id,
      slug: t.slug,
      title: t.title,
      excerpt: t.excerpt,
      isDemo: a.isDemo,
      publishedAt: a.publishedAt,
      cover: a.cover,
      readingMinutes: Math.max(1, Math.round(t.content.split(/\s+/).length / 220)),
      category: a.category ? { name: lang === "fr" ? a.category.nameFr : a.category.nameEn, slug: lang === "fr" ? a.category.slugFr : a.category.slugEn } : null,
    });
  }
  return opts.limit ? out.slice(0, opts.limit) : out;
}

export async function getPublicArticle(lang: Lang, slug: string, preview = false) {
  const tr = await db.query.articleTranslations.findFirst({
    where: and(eq(articleTranslations.locale, lang), eq(articleTranslations.slug, slug)),
  });
  if (!tr) return null;
  const article = await db.query.articles.findFirst({
    where: eq(articles.id, tr.articleId),
    with: { translations: true, cover: true, category: true, author: { columns: { name: true } } },
  });
  if (!article) return null;
  if (!preview) {
    const visible = article.status === "PUBLISHED" && article.publishedAt && article.publishedAt <= new Date();
    if (!visible) return null;
    if (article.isDemo && !(await demoFilter())) return null;
  }
  const alt = pick(article.translations, otherLang(lang));
  return { article, t: tr, altSlug: alt?.slug ?? null };
}

export async function findArticleInOtherLang(lang: Lang, slug: string) {
  const tr = await db.query.articleTranslations.findFirst({
    where: and(eq(articleTranslations.locale, otherLang(lang)), eq(articleTranslations.slug, slug)),
  });
  if (!tr) return null;
  const mine = await db.query.articleTranslations.findFirst({
    where: and(eq(articleTranslations.articleId, tr.articleId), eq(articleTranslations.locale, lang)),
  });
  return { slugInLang: mine?.slug ?? null };
}

export async function getArticleCategoriesInUse(lang: Lang) {
  const used = await db
    .selectDistinct({ id: articles.categoryId })
    .from(articles)
    .where(and(articleVisible(), isNotNull(articles.categoryId)));
  const ids = used.map((u) => u.id).filter((x): x is string => !!x);
  if (!ids.length) return [];
  const cats = await db.query.articleCategories.findMany({ where: inArray(articleCategories.id, ids) });
  return cats.map((c) => ({ id: c.id, name: lang === "fr" ? c.nameFr : c.nameEn, slug: lang === "fr" ? c.slugFr : c.slugEn }));
}

// ───────────────────────────── Témoignages

export async function getPublishedTestimonials(lang: Lang) {
  const rows = await db.query.testimonials.findMany({
    where: and(eq(testimonials.status, "PUBLISHED"), isNotNull(testimonials.validatedAt)),
    with: { photo: true },
    orderBy: [asc(testimonials.sortOrder), desc(testimonials.createdAt)],
  });
  return rows.flatMap((r) => {
    const quote = lang === "fr" ? r.quoteFr || r.quoteEn : r.quoteEn || r.quoteFr;
    if (!quote) return [];
    return [{ id: r.id, quote, authorName: r.authorName, authorRole: r.authorRole, organization: r.showOrganization ? r.organization : null, photo: r.photo }];
  });
}

// ───────────────────────────── SEO des pages statiques

export async function getPageSeo(pageKey: string, lang: Lang) {
  try {
    return (await db.query.pageSeo.findFirst({ where: (p, { and, eq }) => and(eq(p.pageKey, pageKey), eq(p.locale, lang)) })) ?? null;
  } catch {
    return null;
  }
}

/** Services proposés dans le formulaire de projet. */
export async function getServiceOptions(lang: Lang) {
  const list = await getPublicServices(lang);
  return list.map((s) => ({ id: s.id, title: s.title }));
}
