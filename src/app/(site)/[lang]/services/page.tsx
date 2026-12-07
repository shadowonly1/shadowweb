import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getPublicServices } from "@/server/queries";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { CtaBand } from "@/components/site/CtaBand";
import { DepthStack } from "@/components/motion/DepthStack";
import { stackLabels } from "@/components/motion/stackLabels";
import { Arrow } from "@/components/site/Arrow";
import { WorldRoomData } from "@/components/world/WorldShell";
import { serviceItems } from "@/components/world/items";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  return buildMetadata({ lang, pageKey: "services", title: dict.nav.services, description: dict.services.intro, alternates: staticAlternates("services") });
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const services = await getPublicServices(lang);
  const stackItems = services.map((s) => ({
      id: s.id,
      href: localePath(lang, "services", s.slug),
      title: s.title,
      meta: s.tagline,
      image: s.cover?.url,
      alt: (lang === "fr" ? s.cover?.altFr : s.cover?.altEn) || s.title,
    }));

  return (
    <>
      <WorldRoomData room="forge" items={serviceItems(lang, services)} />
      <PageHero eyebrow={dict.services.label} title={dict.services.title} intro={dict.services.intro} watermark="SERVICES" />
      {stackItems.length >= 3 && <DepthStack id="services-stack" items={stackItems} labels={stackLabels(dict, dict.services.label, dict.services.title)} />}
      <section className="pb-12 pt-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ul className="divide-y divide-line border-y border-line">
            {services.map((s, i) => (
              <Reveal as="li" key={s.id}>
                <Link href={localePath(lang, "services", s.slug)} className="group grid items-center gap-6 py-10 transition-colors md:grid-cols-12 md:py-14">
                  <span className="font-mono text-sm text-mist md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                  <div className="flex items-center gap-5 md:col-span-5">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line text-gold transition-all duration-500 group-hover:rotate-6 group-hover:border-gold group-hover:bg-gold group-hover:text-night">
                      <ServiceIcon name={s.icon} className="size-7" />
                    </span>
                    <h2 className="text-3xl font-semibold transition-colors group-hover:text-gold md:text-4xl">{s.title}</h2>
                  </div>
                  <p className="text-mist md:col-span-5">{s.description}</p>
                  <span className="hidden justify-self-end md:col-span-1 md:block">
                    <span className="grid size-12 place-items-center rounded-full border border-line transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-night">
                      <Arrow className="size-5" direction="up-right" />
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand title={dict.home.finalTitle} body={dict.home.finalBody} cta={dict.home.finalCta} href={localePath(lang, "contact")} />
    </>
  );
}
