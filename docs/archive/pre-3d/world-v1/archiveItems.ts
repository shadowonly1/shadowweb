import { localePath, type Lang } from "@/i18n/config";
import type { PublicArticleCard } from "@/server/queries";
import type { ArchiveItem } from "./store";

/** Articles publics → dossiers de la salle des archives (données simples, sérialisables). */
export function toArchiveItems(lang: Lang, fallbackCategory: string, minutesRead: string, articles: PublicArticleCard[]): ArchiveItem[] {
  return articles.map((a) => ({
    id: a.id,
    title: a.title,
    excerpt: a.excerpt,
    href: localePath(lang, "insights", a.slug),
    meta: `${a.category?.name ?? fallbackCategory} · ${a.readingMinutes} ${minutesRead}`,
    cover: a.cover?.url ?? null,
    date: a.publishedAt ? a.publishedAt.toISOString() : null,
  }));
}
