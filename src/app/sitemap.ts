import type { MetadataRoute } from "next";
import { and, eq, isNotNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { articles, projects, services } from "@/db/schema";
import { localePath, type Lang, type RouteKey } from "@/i18n/config";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

type Entry = MetadataRoute.Sitemap[number];

function entry(paths: Partial<Record<Lang, string>>, lang: Lang, lastModified?: Date, priority = 0.7): Entry {
  const languages: Record<string, string> = {};
  if (paths.fr) languages.fr = siteUrl(paths.fr);
  if (paths.en) languages.en = siteUrl(paths.en);
  return { url: siteUrl(paths[lang]!), lastModified, priority, alternates: { languages } };
}

/** Sitemap bilingue avec alternates hreflang. Les contenus de démonstration et confidentiels sont exclus. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = [];
  const staticKeys: [RouteKey, number][] = [
    ["home", 1],
    ["studio", 0.8],
    ["services", 0.9],
    ["projects", 0.9],
    ["insights", 0.7],
    ["contact", 0.8],
    ["privacy", 0.2],
    ["legal", 0.2],
    ["terms", 0.2],
  ];
  for (const [key, priority] of staticKeys) {
    const paths = { fr: localePath("fr", key), en: localePath("en", key) };
    out.push(entry(paths, "fr", undefined, priority), entry(paths, "en", undefined, priority));
  }

  try {
    const svc = await db.query.services.findMany({ where: eq(services.status, "PUBLISHED"), with: { translations: true } });
    for (const s of svc) {
      const paths: Partial<Record<Lang, string>> = {};
      for (const t of s.translations) paths[t.locale] = localePath(t.locale, "services", t.slug);
      for (const t of s.translations) out.push(entry(paths, t.locale, s.updatedAt, 0.8));
    }
    const prj = await db.query.projects.findMany({
      where: and(eq(projects.status, "PUBLISHED"), eq(projects.confidential, false), eq(projects.isDemo, false)),
      with: { translations: true },
    });
    for (const p of prj) {
      const paths: Partial<Record<Lang, string>> = {};
      for (const t of p.translations) paths[t.locale] = localePath(t.locale, "projects", t.slug);
      for (const t of p.translations) out.push(entry(paths, t.locale, p.updatedAt, 0.7));
    }
    const art = await db.query.articles.findMany({
      where: and(eq(articles.status, "PUBLISHED"), eq(articles.isDemo, false), isNotNull(articles.publishedAt), lte(articles.publishedAt, new Date())),
      with: { translations: true },
    });
    for (const a of art) {
      const paths: Partial<Record<Lang, string>> = {};
      for (const t of a.translations) paths[t.locale] = localePath(t.locale, "insights", t.slug);
      for (const t of a.translations) out.push(entry(paths, t.locale, a.updatedAt, 0.6));
    }
  } catch (err) {
    console.error("[sitemap] contenus dynamiques indisponibles", err);
  }
  return out;
}
