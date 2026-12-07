import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getPublicProjects } from "@/server/queries";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { PageHero } from "@/components/site/PageHero";
import { ProjectGrid } from "@/components/site/ProjectGrid";
import { CtaBand } from "@/components/site/CtaBand";
import { JsonLd } from "@/components/site/JsonLd";
import { DepthStack } from "@/components/motion/DepthStack";
import { stackLabels } from "@/components/motion/stackLabels";
import { WorldRoomData } from "@/components/world/WorldShell";
import { projectItems } from "@/components/world/items";

export async function generateMetadata({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  return buildMetadata({ lang, pageKey: "projects", title: dict.projects.title, description: dict.projects.intro, alternates: staticAlternates("projects") });
}

export default async function ProjectsPage({ params }: PageProps<"/[lang]/projects">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const projects = await getPublicProjects(lang);
  const stackItems = projects
    .filter((p) => p.cover)
    .map((p) => ({
      id: p.id,
      href: localePath(lang, "projects", p.slug),
      title: p.title,
      meta: [dict.categories[p.category], p.year].filter(Boolean).join(" · "),
      image: p.cover!.url,
      alt: (lang === "fr" ? p.cover!.altFr : p.cover!.altEn) || p.title,
    }));

  return (
    <>
      <WorldRoomData room="exhibition" items={projectItems(lang, dict, projects)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: dict.projects.title,
          url: siteUrl(localePath(lang, "projects")),
          hasPart: projects.map((p) => ({ "@type": "CreativeWork", name: p.title, url: siteUrl(localePath(lang, "projects", p.slug)) })),
        }}
      />
      <PageHero eyebrow={dict.projects.label} title={dict.projects.title} intro={dict.projects.intro} watermark="WORKS" />
      {stackItems.length >= 3 && <DepthStack id="projects-stack" items={stackItems} labels={stackLabels(dict, dict.projects.label, dict.projects.title)} />}
      <section className="pb-24 pt-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <ProjectGrid projects={projects} lang={lang} dict={dict} />
        </div>
      </section>
      <CtaBand title={dict.projects.ctaTitle} body={dict.projects.ctaBody} cta={dict.home.finalCta} href={localePath(lang, "contact")} />
    </>
  );
}
