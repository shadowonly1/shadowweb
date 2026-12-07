import Link from "next/link";
import { localePath, type Lang } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import type { SiteSettings } from "@/server/settings";
import { Logo } from "./Logo";
import { Arrow } from "./Arrow";
import { GhostFooter } from "@/components/ghost/GhostFooter";
import { getGhost } from "@/i18n/ghost";

const SOCIAL_LABELS: Record<keyof SiteSettings["socials"], string> = {
  linkedin: "LinkedIn",
  instagram: "Instagram",
  behance: "Behance",
  dribbble: "Dribbble",
  github: "GitHub",
  facebook: "Facebook",
  x: "X",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export function Footer({ lang, dict, settings }: { lang: Lang; dict: Dictionary; settings: SiteSettings }) {
  const socials = (Object.keys(SOCIAL_LABELS) as (keyof SiteSettings["socials"])[]).filter((k) => settings.socials[k]);
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-line bg-night">
      <GhostFooter copy={getGhost(lang).footer} homeHref={`/${lang}`} ctaHref={localePath(lang, "contact")} />
      <div aria-hidden className="pointer-events-none absolute -bottom-10 left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-brand text-[16vw] font-bold leading-none outline-text">
        SHADOW
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-12 md:px-8 md:py-20">
        <div className="md:col-span-5">
          <Logo href={`/${lang}`} logoUrl={settings.logoUrl} logoDarkUrl={settings.logoDarkUrl} label={settings.siteName} />
          <p className="mt-6 max-w-sm font-display text-2xl leading-tight">
            We Design. We Build. <span className="text-gold">We Innovate.</span>
          </p>
          <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-mist">{dict.footer.tagline}</p>
          <p className="font-serif mt-4 text-lg italic text-gold/90">{dict.home.signature}</p>
          <p className="mt-6 text-sm text-mist">
            {dict.footer.founder}{" "}
            <a href={settings.founderPortfolio} target="_blank" rel="noopener noreferrer" className="link-underline text-ice">
              {settings.founderName}
            </a>
            {" — "}
            {settings.founderTitle}
          </p>
        </div>

        <nav aria-label={dict.footer.navigation} className="md:col-span-3">
          <h2 className="eyebrow">{dict.footer.navigation}</h2>
          <ul className="mt-5 space-y-3 text-sm">
            {(["studio", "services", "projects", "insights", "contact"] as const).map((k) => (
              <li key={k}>
                <Link href={localePath(lang, k)} className="link-underline text-mist hover:text-ice">
                  {dict.nav[k]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <h2 className="eyebrow">{dict.contact.detailsTitle}</h2>
          <ul className="mt-5 space-y-3 text-sm text-mist">
            {settings.contactEmail && (
              <li>
                <a href={`mailto:${settings.contactEmail}`} className="link-underline text-ice">
                  {settings.contactEmail}
                </a>
              </li>
            )}
            {settings.phone && (
              <li>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="link-underline">
                  {settings.phone}
                </a>
              </li>
            )}
            {(settings.address || settings.city) && <li>{[settings.address, settings.city].filter(Boolean).join(", ")}</li>}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2" aria-label={dict.contact.socials}>
              {socials.map((k) => (
                <li key={k}>
                  <a href={settings.socials[k]} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs text-mist transition-colors hover:border-mist hover:text-ice">
                    {SOCIAL_LABELS[k]}
                    <Arrow className="size-3" direction="up-right" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="relative border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-6 text-xs text-mist md:flex-row md:items-center md:justify-between md:px-8">
          <p>
            © {year} {settings.siteName}. {dict.footer.rights}
          </p>
          <nav aria-label={dict.footer.legal}>
            <ul className="flex flex-wrap gap-5">
              <li>
                <Link href={localePath(lang, "legal")} className="hover:text-ice">
                  {dict.footer.legalNotice}
                </Link>
              </li>
              <li>
                <Link href={localePath(lang, "privacy")} className="hover:text-ice">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={localePath(lang, "terms")} className="hover:text-ice">
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
