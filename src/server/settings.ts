import "server-only";
import { cache } from "react";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { DEFAULT_CONTENT, type ContentKey } from "@/i18n/content";
import type { Lang } from "@/i18n/config";

export type AnalyticsProvider = "none" | "plausible" | "umami" | "ga4";

export type SiteSettings = {
  siteName: string;
  contactEmail: string;
  notificationEmail: string;
  phone: string;
  whatsapp: string;
  address: string;
  city: string;
  socials: Record<"linkedin" | "instagram" | "behance" | "dribbble" | "github" | "facebook" | "x" | "tiktok" | "youtube", string>;
  founderName: string;
  founderTitle: string;
  founderPortfolio: string;
  founderPhotoUrl: string;
  /** Logo officiel (pour fonds clairs). Sur fond sombre, il est posé sur une plaque claire. */
  logoUrl: string;
  /** Déclinaison approuvée pour fonds sombres (facultative). */
  logoDarkUrl: string;
  defaultLocale: Lang;
  phoneRequired: boolean;
  budgetRanges: Record<Lang, string[]>;
  timelines: Record<Lang, string[]>;
  technologies: string[];
  analytics: {
    provider: AnalyticsProvider;
    plausibleDomain: string;
    plausibleSrc: string;
    umamiWebsiteId: string;
    umamiSrc: string;
    ga4Id: string;
  };
  showDemoContent: boolean;
  leadRetentionDays: number;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Shadow Design",
  contactEmail: "",
  notificationEmail: "",
  phone: "",
  whatsapp: "",
  address: "",
  city: "Dakar, Sénégal",
  socials: { linkedin: "", instagram: "", behance: "", dribbble: "", github: "", facebook: "", x: "", tiktok: "", youtube: "" },
  founderName: "Elimane BA",
  founderTitle: "Founder & CEO",
  founderPortfolio: "https://www.elimaneba.dev",
  founderPhotoUrl: "",
  logoUrl: "/brand/shadow-logo-petrol.png",
  logoDarkUrl: "",
  defaultLocale: "fr",
  phoneRequired: false,
  budgetRanges: {
    fr: ["Moins de 500 000 FCFA", "500 000 – 1 500 000 FCFA", "1 500 000 – 5 000 000 FCFA", "Plus de 5 000 000 FCFA", "À définir ensemble"],
    en: ["Under 500,000 XOF", "500,000 – 1,500,000 XOF", "1,500,000 – 5,000,000 XOF", "Over 5,000,000 XOF", "To be defined together"],
  },
  timelines: {
    fr: ["Moins d'un mois", "1 à 3 mois", "3 à 6 mois", "Plus de 6 mois", "Pas de date précise"],
    en: ["Under a month", "1–3 months", "3–6 months", "Over 6 months", "No fixed date"],
  },
  technologies: [
    "Next.js",
    "React",
    "TypeScript",
    "Node.js",
    "Express.js",
    "Laravel",
    "PHP",
    "Flutter",
    "PostgreSQL",
    "Redis",
    "Firebase",
    "Python",
    "Tailwind CSS",
    "WordPress",
    "Adobe Photoshop",
    "Adobe Illustrator",
    "Figma",
  ],
  analytics: { provider: "none", plausibleDomain: "", plausibleSrc: "https://plausible.io/js/script.js", umamiWebsiteId: "", umamiSrc: "", ga4Id: "" },
  showDemoContent: true,
  leadRetentionDays: 730,
};

const SITE_KEY = "site";
const CONTENT_KEY = "content";

function merge<T extends Record<string, unknown>>(base: T, value: unknown): T {
  if (!value || typeof value !== "object") return base;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
    if (!(k in base)) continue;
    const b = (base as Record<string, unknown>)[k];
    if (b && typeof b === "object" && !Array.isArray(b) && v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = merge(b as Record<string, unknown>, v);
    } else if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out as T;
}

/** Paramètres globaux (fusionnés avec les valeurs par défaut). Mis en cache pour la durée d'une requête. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const row = await db.query.settings.findFirst({ where: (s, { eq }) => eq(s.key, SITE_KEY) });
    return merge(DEFAULT_SETTINGS, row?.value);
  } catch (err) {
    console.error("[settings] lecture impossible, valeurs par défaut utilisées", err);
    return DEFAULT_SETTINGS;
  }
});

export async function saveSettings(value: SiteSettings) {
  await db
    .insert(settings)
    .values({ key: SITE_KEY, value })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}

export type ContentOverrides = Record<Lang, Partial<Record<ContentKey, string>>>;

export const getContentOverrides = cache(async (): Promise<ContentOverrides> => {
  try {
    const row = await db.query.settings.findFirst({ where: (s, { eq }) => eq(s.key, CONTENT_KEY) });
    const v = (row?.value ?? {}) as Partial<ContentOverrides>;
    return { fr: v.fr ?? {}, en: v.en ?? {} };
  } catch {
    return { fr: {}, en: {} };
  }
});

export async function saveContentOverrides(value: ContentOverrides) {
  await db
    .insert(settings)
    .values({ key: CONTENT_KEY, value })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: new Date() } });
}

/** Retourne un texte institutionnel : valeur CMS si renseignée, sinon texte par défaut. */
export async function getContent(lang: Lang) {
  const overrides = await getContentOverrides();
  return (key: ContentKey): string => {
    const v = overrides[lang]?.[key];
    return v && v.trim() ? v : DEFAULT_CONTENT[lang][key];
  };
}
