import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLang, LOCALE_COOKIE, localePath, resolvePublicPath, routeKeyFromSegment, type Lang } from "@/i18n/config";

/**
 * Proxy (ex-middleware) — routage bilingue :
 *  - /            → /fr ou /en selon le cookie puis Accept-Language
 *  - /projets     → /fr/projets (chemin sans langue)
 *  - /fr/projets  → réécriture interne vers /fr/projects
 *  - /fr/projects → redirection 308 vers la forme canonique /fr/projets
 * L'authentification de l'administration est vérifiée côté serveur (layouts + actions), pas ici.
 */
function preferredLocale(req: NextRequest): Lang {
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLang(cookie)) return cookie;
  const header = req.headers.get("accept-language") || "";
  const langs = header
    .split(",")
    .map((p) => {
      const [tag, q] = p.trim().split(";q=");
      return { tag: tag.toLowerCase().slice(0, 2), q: q ? parseFloat(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of langs) if (isLang(tag)) return tag;
  return defaultLocale;
}

export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const resolved = resolvePublicPath(pathname);

  if (resolved.type === "redirect") {
    return NextResponse.redirect(new URL(resolved.to + search, req.url), 308);
  }

  if (resolved.type === "no-locale") {
    const lang = preferredLocale(req);
    const [first, ...rest] = pathname.split("/").filter(Boolean);
    let target = `/${lang}`;
    if (first) {
      const key = routeKeyFromSegment("fr", first) ?? routeKeyFromSegment("en", first);
      target = key ? localePath(lang, key, ...rest) : `/${lang}/${[first, ...rest].join("/")}`;
    }
    return NextResponse.redirect(new URL(target + search, req.url), 307);
  }

  const headers = new Headers(req.headers);
  headers.set("x-site-lang", resolved.lang);
  if (resolved.internal) {
    return NextResponse.rewrite(new URL(resolved.internal + search, req.url), { request: { headers } });
  }
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: [
    // Tout sauf l'administration, les API, les fichiers statiques et les métadonnées
    "/((?!admin|api|_next|media-files|brand|demo|favicon|icon|apple-icon|og-default|robots.txt|sitemap.xml|manifest|.*\\.[a-zA-Z0-9]{2,5}$).*)",
  ],
};
