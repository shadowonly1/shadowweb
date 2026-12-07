import type { Lang, RouteKey } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import type { ContentKey } from "@/i18n/content";
import { getContent, getSettings } from "@/server/settings";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { PageHero } from "./PageHero";
import { Markdown } from "./Markdown";

const TITLES: Record<"privacy" | "legal" | "terms", "privacy" | "legal" | "terms"> = { privacy: "privacy", legal: "legal", terms: "terms" };
const CONTENT: Record<"privacy" | "legal" | "terms", ContentKey> = { privacy: "legal.privacy", legal: "legal.notice", terms: "legal.terms" };

export async function legalMetadata(lang: Lang, key: "privacy" | "legal" | "terms") {
  const dict = getDictionary(lang);
  return buildMetadata({ lang, pageKey: key, title: dict.legal[TITLES[key]], description: dict.legal[TITLES[key]], alternates: staticAlternates(key as RouteKey) });
}

export async function LegalPage({ lang, page }: { lang: Lang; page: "privacy" | "legal" | "terms" }) {
  const dict = getDictionary(lang);
  const [c, settings] = await Promise.all([getContent(lang), getSettings()]);
  let body = c(CONTENT[page]);
  // Durée de conservation des prospects : reprise automatique du paramètre du CMS
  const years = Math.round((settings.leadRetentionDays / 365) * 10) / 10;
  const duration = lang === "fr" ? `${settings.leadRetentionDays} jours (environ ${years} an${years >= 2 ? "s" : ""})` : `${settings.leadRetentionDays} days (about ${years} year${years >= 2 ? "s" : ""})`;
  body = body.replace("[durée configurée dans le CMS]", duration).replace("[period configured in the CMS]", duration);
  if (settings.contactEmail) body = body.replaceAll("[email de contact à compléter]", settings.contactEmail).replaceAll("[contact email to be completed]", settings.contactEmail);
  return (
    <>
      <PageHero eyebrow={dict.footer.legal} title={dict.legal[TITLES[page]]} />
      <section className="pb-28">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <Markdown>{body}</Markdown>
        </div>
      </section>
    </>
  );
}
