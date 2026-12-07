"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localePath, LOCALE_COOKIE, otherLang, switchPathLang, toPublicPath, type Lang, type RouteKey } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { useAlternates } from "./Alternates";
import { Arrow } from "./Arrow";
import { BrandLogo } from "./BrandLogo";

const NAV: RouteKey[] = ["studio", "services", "projects", "insights", "contact"];
const pad = (v: number) => String(v).padStart(2, "0");

/**
 * Navigation premium : capsule de verre flottante à bordure lumineuse animée, mot-signature « SHADOW »,
 * indicateur glissant, progression de lecture, masquage au défilement vers le bas.
 */
export function Header({ lang, dict, siteName }: { lang: Lang; dict: Dictionary; logoUrl?: string; logoDarkUrl?: string; siteName: string }) {
  const pathname = toPublicPath(usePathname() || `/${lang}`);
  const alternates = useAlternates();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [indicator, setIndicator] = useState<{ left: number; width: number; visible: boolean }>({ left: 0, width: 0, visible: false });
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const target = otherLang(lang);
  const switchHref = alternates[target] ?? switchPathLang(pathname, target);

  const isActive = (key: RouteKey) => {
    const href = localePath(lang, key);
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Défilement : état compact, masquage vers le bas, progression de lecture
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 240);
        last = y;
      }
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Indicateur glissant : se place sur la rubrique survolée, sinon sur la rubrique active
  const moveTo = (el: HTMLElement | null) => {
    const list = listRef.current;
    if (!list || !el) return setIndicator((s) => ({ ...s, visible: false }));
    const a = el.getBoundingClientRect();
    const b = list.getBoundingClientRect();
    setIndicator({ left: a.left - b.left, width: a.width, visible: true });
  };
  const resetIndicator = () => moveTo(listRef.current?.querySelector<HTMLElement>("[aria-current='page']") ?? null);
  useEffect(() => {
    resetIndicator();
    window.addEventListener("resize", resetIndicator);
    return () => window.removeEventListener("resize", resetIndicator);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  // Menu mobile : Échap, verrouillage du défilement, piège de focus
  useEffect(() => {
    if (!open) return;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a,button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
      if (e.key === "Tab" && menuRef.current) {
        const els = Array.from(menuRef.current.querySelectorAll<HTMLElement>("a,button"));
        const [f, l] = [els[0], els[els.length - 1]];
        if (e.shiftKey && document.activeElement === f) {
          e.preventDefault();
          l.focus();
        } else if (!e.shiftKey && document.activeElement === l) {
          e.preventDefault();
          f.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      lenis?.start();
    };
  }, [open]);

  const rememberLang = () => {
    document.cookie = `${LOCALE_COOKIE}=${target}; path=/; max-age=31536000; samesite=lax`;
  };

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded-full bg-gold px-4 py-2 font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {dict.nav.skip}
      </a>

      <header
        className={`nav-float fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:px-6 md:pt-4 ${hidden && !open ? "-translate-y-[130%]" : ""}`}
      >
        <div className={`nav-shell mx-auto max-w-6xl rounded-full p-px transition-[max-width] duration-700 ${scrolled ? "is-scrolled" : ""}`}>
          <div className="nav-glass relative flex h-14 items-center justify-between gap-3 overflow-hidden rounded-full pl-5 pr-2 md:h-[60px] md:pl-6">
            {/* Mot-signature (lien vers l'accueil) */}
            <Link href={`/${lang}`} aria-label={`${siteName} — ${dict.nav.home}`} className="nav-mark group relative flex items-center gap-2.5">
              <BrandLogo title={siteName} className="h-7 w-auto transition-transform duration-500 group-hover:scale-[1.03] md:h-8" />
            </Link>

            {/* Navigation principale */}
            <nav aria-label={dict.nav.primary} className="hidden lg:block">
              <ul ref={listRef} className="relative flex items-center" onMouseLeave={resetIndicator}>
                <span
                  aria-hidden
                  className="nav-indicator pointer-events-none absolute inset-y-0 rounded-full"
                  style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width, opacity: indicator.visible ? 1 : 0 }}
                />
                {NAV.map((key, i) => (
                  <li key={key} className="relative">
                    <Link
                      href={localePath(lang, key)}
                      aria-current={isActive(key) ? "page" : undefined}
                      onMouseEnter={(e) => moveTo(e.currentTarget)}
                      onFocus={(e) => moveTo(e.currentTarget)}
                      className={`relative flex items-baseline gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-colors duration-300 ${isActive(key) ? "text-ice" : "text-mist hover:text-ice"}`}
                    >
                      <span aria-hidden className={`font-mono text-[9px] ${isActive(key) ? "text-gold" : "text-mist/50"}`}>{pad(i + 1)}</span>
                      {dict.nav[key as "studio"]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5">
              <Link
                href={switchHref}
                hrefLang={target}
                lang={target}
                onClick={rememberLang}
                className="nav-lang relative grid h-10 place-items-center rounded-full px-3 font-mono text-[11px] tracking-[0.2em] text-mist transition-colors hover:text-ice"
                aria-label={dict.nav.switchTo}
              >
                <span className="flex items-center gap-1.5">
                  <span className={lang === "fr" ? "text-ice" : ""}>FR</span>
                  <span aria-hidden className="h-3 w-px bg-ice/20" />
                  <span className={lang === "en" ? "text-ice" : ""}>EN</span>
                </span>
              </Link>
              <Link href={localePath(lang, "contact")} className="nav-cta group relative hidden h-10 items-center gap-2 overflow-hidden rounded-full px-5 text-[13px] font-semibold text-night md:inline-flex">
                <span className="relative z-10">{dict.nav.cta}</span>
                <Arrow className="relative z-10 size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
              <button
                ref={toggleRef}
                type="button"
                className="relative grid size-10 place-items-center rounded-full border border-white/10 bg-white/5 lg:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? dict.nav.close : dict.nav.menu}
                onClick={() => setOpen((v) => !v)}
              >
                <span aria-hidden className={`absolute h-px w-4 bg-ice transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-1"}`} />
                <span aria-hidden className={`absolute h-px bg-ice transition-all duration-300 ${open ? "w-4 -rotate-45" : "w-2.5 translate-x-[3px] translate-y-1"}`} />
              </button>
            </div>

            {/* Progression de lecture */}
            <span aria-hidden className="absolute inset-x-6 bottom-0 h-px overflow-hidden">
              <span ref={progressRef} className="nav-progress block h-full origin-left" style={{ transform: "scaleX(0)" }} />
            </span>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-menu"
          ref={menuRef}
          role="dialog"
          aria-modal="true"
          aria-label={dict.nav.menu}
          className="menu-enter fixed inset-0 z-40 flex flex-col overflow-hidden bg-[#050707]/97 px-6 pb-10 pt-28 backdrop-blur-2xl lg:hidden"
        >
          <div aria-hidden className="grid-lines pointer-events-none absolute inset-0 opacity-60" />
          <div aria-hidden className="pointer-events-none absolute -right-24 top-24 size-80 rounded-full bg-electric/30 blur-[100px]" />
          <p className="relative font-mono text-[10px] uppercase tracking-[0.4em] text-gold">{dict.nav.menu} · Born in the dark. Built to create.</p>
          <nav aria-label={dict.nav.primary} className="relative mt-6">
            <ul>
              {NAV.map((key, i) => (
                <li key={key} className="menu-item-enter" style={{ animationDelay: `${0.12 + i * 0.06}s` }}>
                  <Link
                    href={localePath(lang, key)}
                    aria-current={isActive(key) ? "page" : undefined}
                    className={`group flex items-baseline gap-4 border-b border-white/10 py-4 ${isActive(key) ? "text-gold" : "text-ice"}`}
                  >
                    <span className="font-mono text-xs text-mist/60">{pad(i + 1)}</span>
                    <span className="font-display text-4xl font-semibold uppercase tracking-[-0.03em]">{dict.nav[key as "studio"]}</span>
                    <Arrow className="ml-auto size-5 self-center opacity-60" direction="up-right" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="relative mt-auto space-y-4">
            <Link href={localePath(lang, "contact")} className="btn btn-gold w-full">
              {dict.nav.cta}
              <Arrow />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
