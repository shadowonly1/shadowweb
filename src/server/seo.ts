import "server-only";
import type { Metadata } from "next";
import { localePath, OG_LOCALE, type Lang, type RouteKey } from "@/i18n/config";
import { siteUrl } from "@/lib/utils";
import { getPageSeo } from "./queries";
import { getSettings } from "./settings";

type Alternates = Partial<Record<Lang, string>>;

export function staticAlternates(key: RouteKey): Alternates {
  return { fr: localePath("fr", key), en: localePath("en", key) };
}

/**
 * Métadonnées localisées : titre, description, canonique, hreflang (fr / en / x-default), Open Graph et Twitter.
 * Les valeurs saisies dans Shadow CMS (module SEO) priment sur les valeurs par défaut.
 */
export async function buildMetadata(input: {
  lang: Lang;
  pageKey?: string;
  title: string;
  description: string;
  alternates: Alternates;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  publishedTime?: string;
}): Promise<Metadata> {
  const settings = await getSettings();
  const override = input.pageKey ? await getPageSeo(input.pageKey, input.lang) : null;
  const title = override?.title || input.title;
  const description = override?.description || input.description;
  const image = override?.ogImageUrl || input.image || "/og-default.png";
  const imageUrl = image.startsWith("http") ? image : siteUrl(image);
  const canonical = input.alternates[input.lang];

  const languages: Record<string, string> = {};
  if (input.alternates.fr) languages.fr = siteUrl(input.alternates.fr);
  if (input.alternates.en) languages.en = siteUrl(input.alternates.en);
  const xDefault = input.alternates[settings.defaultLocale] ?? input.alternates.fr ?? input.alternates.en;
  if (xDefault) languages["x-default"] = siteUrl(xDefault);

  return {
    title,
    description,
    alternates: { canonical: canonical ? siteUrl(canonical) : undefined, languages },
    robots: input.noindex || override?.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? "website",
      siteName: settings.siteName,
      title,
      description,
      url: canonical ? siteUrl(canonical) : undefined,
      locale: OG_LOCALE[input.lang],
      alternateLocale: [OG_LOCALE[input.lang === "fr" ? "en" : "fr"]],
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [imageUrl] },
  };
}
