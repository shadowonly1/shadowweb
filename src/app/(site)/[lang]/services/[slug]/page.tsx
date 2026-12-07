import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath, otherLang } from "@/i18n/config";
import { findServiceInOtherLang, getPublicService, getPublicServices } from "@/server/queries";
import { buildMetadata } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { ProjectCard } from "@/components/site/ProjectCard";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { SetAlternates } from "@/components/site/Alternates";
import { JsonLd } from "@/components/site/JsonLd";
import { Markdown } from "@/components/site/Markdown";
import { Arrow } from "@/components/site/Arrow";

/** Pages détaillées générées à la première visite puis mises en cache (ISR), revalidées par le CMS. */
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const data = await getPublicService(lang, slug);
  if (!data) return {};
  const { t, altSlug } = data;
  return buildMetadata({
    lang,
    title: t.seoTitle || t.title,
    description: t.seoDescription || t.description,
    image: data.service.cover?.url,
    alternates: { [lang]: localePath(lang, "services", t.slug), ...(altSlug ? { [otherLang(lang)]: localePath(otherLang(lang), "services", altSlug) } : {}) },
  });
}

export default async function ServicePage({ params }: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const data = await getPublicService(lang, slug);
  if (!data) {
    // Repli : slug de l'autre langue → page équivalente ou liste
    const other = await findServiceInOtherLang(lang, slug);
    if (other) redirect(other.slugInLang ? localePath(lang, "services", other.slugInLang) : localePath(lang, "services"));
    notFound();
  }
  const { service, t, altSlug, related } = data;
  const others = (await getPublicServices(lang)).filter((s) => s.id !== service.id);
  const alternates = { [lang]: localePath(lang, "services", t.slug), [otherLang(lang)]: altSlug ? localePath(otherLang(lang), "services", altSlug) : localePath(otherLang(lang), "services") };

  return (
    <>
      <SetAlternates {...alternates} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: t.title,
          description: t.description,
          serviceType: t.title,
          provider: { "@id": siteUrl("/#organization") },
          areaServed: ["SN", "Africa", "Worldwide"],
          url: siteUrl(localePath(lang, "services", t.slug)),
        }}
      />
      <PageHero eyebrow={dict.services.label} title={t.title} intro={t.tagline}>
        <div className="mt-8">
          <Breadcrumbs
            label={dict.common.breadcrumb}
            items={[
              { name: dict.nav.home, href: `/${lang}` },
              { name: dict.nav.services, href: localePath(lang, "services") },
              { name: t.title, href: localePath(lang, "services", t.slug) },
            ]}
          />
        </div>
      </PageHero>

      <section className="py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <span className="grid size-16 place-items-center rounded-2xl bg-gold text-night">
                <ServiceIcon name={service.icon} className="size-8" />
              </span>
              <p className="mt-8 text-2xl leading-relaxed text-ice/90">{t.description}</p>
            </Reveal>
            {t.approach && (
              <Reveal className="mt-16">
                <h2 className="eyebrow">{dict.services.approach}</h2>
                <div className="mt-6">
                  <Markdown>{t.approach}</Markdown>
                </div>
              </Reveal>
            )}
          </div>
          <aside className="space-y-6 lg:col-span-5">
            {t.needs.length > 0 && (
              <Reveal className="glass rounded-3xl p-8">
                <h2 className="eyebrow">{dict.services.needs}</h2>
                <ul className="mt-6 space-y-3">
                  {t.needs.map((n) => (
                    <li key={n} className="flex gap-3 text-ice/90">
                      <span aria-hidden className="mt-2.5 h-px w-4 shrink-0 bg-gold" />
                      {n}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {t.deliverables.length > 0 && (
              <Reveal className="glass rounded-3xl p-8" delay={0.05}>
                <h2 className="eyebrow">{dict.services.deliverables}</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {t.deliverables.map((d) => (
                    <li key={d} className="rounded-full border border-line px-3.5 py-1.5 text-sm text-ice/90">
                      {d}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            {service.technologies.length > 0 && (
              <Reveal className="glass rounded-3xl p-8" delay={0.1}>
                <h2 className="eyebrow">{dict.services.technologies}</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {service.technologies.map((d) => (
                    <li key={d} className="rounded-full bg-white/5 px-3.5 py-1.5 font-mono text-xs text-ice/90">
                      {d}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
            <Link href={`${localePath(lang, "contact")}?service=${service.id}`} className="btn btn-gold w-full !py-4">
              {dict.services.cta}
              <Arrow />
            </Link>
          </aside>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2 className="text-3xl font-semibold md:text-4xl">{dict.services.related}</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} lang={lang} dict={dict} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="border-t border-line py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <h2 className="eyebrow">{dict.services.otherServices}</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {others.map((s) => (
              <li key={s.id}>
                <Link href={localePath(lang, "services", s.slug)} className="group flex h-full items-center gap-3 rounded-2xl border border-line p-4 transition-colors hover:border-gold">
                  <ServiceIcon name={s.icon} className="size-5 text-gold" />
                  <span className="text-sm font-medium">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
