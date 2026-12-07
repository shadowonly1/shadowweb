"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TEXT = {
  fr: { title: "Page introuvable", body: "La page que vous cherchez n'existe pas ou a été déplacée.", cta: "Retour à l'accueil" },
  en: { title: "Page not found", body: "The page you're looking for doesn't exist or has moved.", cta: "Back to home" },
};

/** 404 localisée (composant client : la langue est lue dans l'URL, ce qui préserve le rendu statique des pages). */
export default function NotFound() {
  const pathname = usePathname() || "/fr";
  const lang = pathname.startsWith("/en") ? "en" : "fr";
  const t = TEXT[lang];
  return (
    <section className="cinematic-bg grain relative flex min-h-[80vh] items-center overflow-hidden pt-24">
      <div aria-hidden className="grid-lines absolute inset-0" />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <p className="font-display text-[9rem] font-bold leading-none text-gradient md:text-[12rem]">404</p>
        <h1 className="mt-2 text-4xl font-semibold">{t.title}</h1>
        <p className="mt-4 text-mist">{t.body}</p>
        <Link href={`/${lang}`} className="btn btn-gold mt-10">
          {t.cta}
        </Link>
      </div>
    </section>
  );
}
