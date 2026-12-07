/**
 * Configuration bilingue FR / EN.
 * Les dossiers internes de l'App Router utilisent les segments anglais ;
 * le proxy réécrit les URL françaises localisées (/fr/projets → /fr/projects).
 */
export const locales = ["fr", "en"] as const;
export type Lang = (typeof locales)[number];
export const defaultLocale: Lang = "fr";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLang(value: string | undefined | null): value is Lang {
  return value === "fr" || value === "en";
}

export function otherLang(lang: Lang): Lang {
  return lang === "fr" ? "en" : "fr";
}

/** Segments publics par langue. La valeur `en` est aussi le nom du dossier interne. */
export const ROUTES = {
  home: { fr: "", en: "" },
  studio: { fr: "studio", en: "studio" },
  services: { fr: "services", en: "services" },
  projects: { fr: "projets", en: "projects" },
  insights: { fr: "journal", en: "insights" },
  contact: { fr: "contact", en: "contact" },
  privacy: { fr: "confidentialite", en: "privacy" },
  legal: { fr: "mentions-legales", en: "legal-notice" },
  terms: { fr: "conditions", en: "terms" },
  world: { fr: "monde", en: "world" },
} as const satisfies Record<string, Record<Lang, string>>;

export type RouteKey = keyof typeof ROUTES;

/** Construit une URL publique localisée : localePath("fr", "projects", "mon-projet") → /fr/projets/mon-projet */
export function localePath(lang: Lang, key: RouteKey, ...rest: (string | undefined)[]): string {
  const seg = ROUTES[key][lang];
  const parts = [lang, seg, ...rest.filter(Boolean)].filter((p) => p !== "");
  return "/" + parts.join("/");
}

/** Segment public → clé de route, pour une langue donnée. */
export function routeKeyFromSegment(lang: Lang, segment: string): RouteKey | null {
  for (const key of Object.keys(ROUTES) as RouteKey[]) {
    if (ROUTES[key][lang] === segment && segment !== "") return key;
  }
  return null;
}

/** Segment interne (dossier) → clé de route. */
export function routeKeyFromInternal(segment: string): RouteKey | null {
  for (const key of Object.keys(ROUTES) as RouteKey[]) {
    if (ROUTES[key].en === segment && segment !== "") return key;
  }
  return null;
}

export type ResolvedPath =
  | { type: "ok"; lang: Lang; internal: string | null }
  | { type: "redirect"; to: string }
  | { type: "no-locale" };

/**
 * Résout un chemin public :
 *  - "ok" + `internal` : chemin interne à réécrire (null si identique)
 *  - "redirect" : forme non canonique (ex. /fr/projects → /fr/projets)
 *  - "no-locale" : pas de préfixe de langue
 */
export function resolvePublicPath(pathname: string): ResolvedPath {
  const parts = pathname.split("/").filter(Boolean);
  const [first, second, ...rest] = parts;
  if (!isLang(first)) return { type: "no-locale" };
  const lang = first;
  if (!second) return { type: "ok", lang, internal: null };

  const publicKey = routeKeyFromSegment(lang, second);
  if (publicKey) {
    const internalSeg = ROUTES[publicKey].en;
    if (internalSeg === second) return { type: "ok", lang, internal: null };
    return { type: "ok", lang, internal: "/" + [lang, internalSeg, ...rest].join("/") };
  }

  // Segment d'une autre langue utilisé par erreur (ex. /fr/projects ou /en/projets)
  const otherKey = routeKeyFromSegment(otherLang(lang), second) ?? routeKeyFromInternal(second);
  if (otherKey) {
    return { type: "redirect", to: "/" + [lang, ROUTES[otherKey][lang], ...rest].join("/") };
  }
  return { type: "ok", lang, internal: null };
}

/**
 * Forme publique d'un chemin. Lors d'un rendu serveur réécrit par le proxy, usePathname() renvoie
 * le chemin interne (/fr/projects) alors que le navigateur affiche /fr/projets : on normalise pour
 * que serveur et client produisent le même HTML.
 */
export function toPublicPath(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  const [first, second, ...rest] = parts;
  if (!isLang(first) || !second) return pathname;
  const key = routeKeyFromSegment(first, second) ?? routeKeyFromInternal(second);
  if (!key) return pathname;
  return "/" + [first, ROUTES[key][first], ...rest].join("/");
}

/** Équivalent d'un chemin public dans l'autre langue (pages statiques uniquement). */
export function switchPathLang(pathname: string, target: Lang): string {
  const parts = pathname.split("/").filter(Boolean);
  const [first, second] = parts;
  if (!isLang(first)) return `/${target}`;
  if (!second) return `/${target}`;
  const key = routeKeyFromSegment(first, second);
  if (!key) return `/${target}`;
  // Les pages détaillées (slug) ont des slugs traduits : retour à la liste par défaut
  if (parts.length > 2) return localePath(target, key);
  return localePath(target, key);
}

export const OG_LOCALE: Record<Lang, string> = { fr: "fr_FR", en: "en_US" };
export const HTML_LANG: Record<Lang, string> = { fr: "fr", en: "en" };
