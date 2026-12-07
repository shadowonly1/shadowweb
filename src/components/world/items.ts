import { localePath, type Lang } from "@/i18n/config";
import type { getDictionary } from "@/i18n";
import type { PublicArticleCard, PublicProjectCard, PublicService } from "@/server/queries";
import type { Story } from "@/i18n/story";
import type { WorldItem } from "./store";

/**
 * Contenus des pages → objets des salles 3D (données simples, sérialisables).
 * Les textes viennent des mêmes sources que la version classique : un seul contenu, deux façons de le parcourir.
 */
type Dict = ReturnType<typeof getDictionary>;

export function articleItems(lang: Lang, fallbackCategory: string, minutesRead: string, articles: PublicArticleCard[]): WorldItem[] {
  return articles.map((a) => ({
    id: a.id,
    title: a.title,
    excerpt: a.excerpt,
    href: localePath(lang, "insights", a.slug),
    meta: `${a.category?.name ?? fallbackCategory} · ${a.readingMinutes} ${minutesRead}`,
    cover: a.cover?.url ?? null,
  }));
}

export function projectItems(lang: Lang, dict: Dict, projects: PublicProjectCard[]): WorldItem[] {
  return projects.map((p) => ({
    id: p.id,
    title: p.title,
    excerpt: p.summary,
    href: localePath(lang, "projects", p.slug),
    meta: [dict.categories[p.category], p.year].filter(Boolean).join(" · "),
    cover: p.cover?.url ?? null,
  }));
}

export function serviceItems(lang: Lang, services: PublicService[]): WorldItem[] {
  return services.map((s) => ({
    id: s.id,
    title: s.title,
    excerpt: s.description,
    href: localePath(lang, "services", s.slug),
    meta: s.tagline,
    cover: s.cover?.url ?? null,
  }));
}

/** Le Studio : le récit (pupitre) et les trois univers (monolithes). La lecture longue ouvre la version classique. */
export function storyItems(story: Story): WorldItem[] {
  return [
    { id: "story", title: story.title, excerpt: `${story.origin.lead} ${story.origin.body[0] ?? ""}`.trim(), meta: story.eyebrow, href: null, cover: null, classicHash: "" },
    ...story.universes.items.map((u) => ({
      id: u.key,
      title: u.name,
      excerpt: u.body[0] ?? "",
      meta: u.motto,
      href: null,
      cover: null,
      color: u.color,
      tags: u.domains.slice(0, 6),
      classicHash: `univers-${u.key}`,
    })),
  ];
}

/** Le Signal : les canaux directs configurés dans l'administration (aucun canal vide n'est affiché). */
export function channelItems(dict: Dict, s: { contactEmail: string; phone: string; whatsapp: string; address: string; city: string }): WorldItem[] {
  const out: WorldItem[] = [];
  if (s.contactEmail) out.push({ id: "email", meta: dict.contact.email, title: s.contactEmail, excerpt: "", href: `mailto:${s.contactEmail}`, external: true, cover: null });
  if (s.phone) out.push({ id: "phone", meta: dict.contact.phone, title: s.phone, excerpt: "", href: `tel:${s.phone.replace(/\s/g, "")}`, external: true, cover: null });
  const wa = s.whatsapp.replace(/[^\d]/g, "");
  if (wa) out.push({ id: "whatsapp", meta: "WhatsApp", title: s.whatsapp, excerpt: "", href: `https://wa.me/${wa}`, external: true, cover: null });
  const place = [s.address, s.city].filter(Boolean).join(", ");
  if (place) out.push({ id: "address", meta: dict.contact.address, title: place, excerpt: "", href: null, cover: null });
  return out;
}
