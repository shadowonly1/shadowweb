import Link from "next/link";
import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath, otherLang } from "@/i18n/config";
import { altFor, findProjectInOtherLang, getPublicProject, getPublicProjects } from "@/server/queries";
import { buildMetadata } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { HeroTitle } from "@/components/motion/HeroTitle";
import { Parallax } from "@/components/motion/Parallax";
import { Breadcrumbs } from "@/components/site/Breadcrumbs";
import { SetAlternates } from "@/components/site/Alternates";
import { JsonLd } from "@/components/site/JsonLd";
import { Markdown } from "@/components/site/Markdown";
import { SmartImage } from "@/components/site/SmartImage";
import { Gallery } from "@/components/site/Gallery";
import { DepthStack } from "@/components/motion/DepthStack";
import { stackLabels } from "@/components/motion/stackLabels";
import { ProjectCard } from "@/components/site/ProjectCard";
import { DemoBadge } from "@/components/site/DemoBadge";
import { CtaBand } from "@/components/site/CtaBand";
import { Arrow } from "@/components/site/Arrow";

/** Pages détaillées générées à la première visite puis mises en cache (ISR), revalidées par le CMS. */
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const { isEnabled } = await draftMode();
  const data = await getPublicProject(lang, slug, isEnabled);
  if (!data) return {};
  const { t, altSlug, project } = data;
  return buildMetadata({
    lang,
    title: t.seoTitle || t.title,
    description: t.seoDescription || t.summary,
    image: project.cover?.url,
    type: "article",
    noindex: project.isDemo,
    alternates: { [lang]: localePath(lang, "projects", t.slug), ...(altSlug ? { [otherLang(lang)]: localePath(otherLang(lang), "projects", altSlug) } : {}) },
  });
}

export default async function ProjectPage({ params }: PageProps<"/[lang]/projects/[slug]">) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const { isEnabled: preview } = await draftMode();
  const data = await getPublicProject(lang, slug, preview);
  if (!data) {
    const other = await findProjectInOtherLang(lang, slug);
    if (other) redirect(other.slugInLang ? localePath(lang, "projects", other.slugInLang) : localePath(lang, "projects"));
    notFound();
  }
  const { project, t, altSlug } = data;
  const similar = (await getPublicProjects(lang, { category: project.category, excludeId: project.id, limit: 3 })).concat();
  const fill = similar.length < 3 ? (await getPublicProjects(lang, { excludeId: project.id })).filter((p) => !similar.some((s) => s.id === p.id)).slice(0, 3 - similar.length) : [];
  const more = [...similar, ...fill];

  const alternates = { [lang]: localePath(lang, "projects", t.slug), [otherLang(lang)]: altSlug ? localePath(otherLang(lang), "projects", altSlug) : localePath(otherLang(lang), "projects") };
  const gallery = project.gallery.map((g) => ({ id: g.media.id, url: g.media.url, width: g.media.width, height: g.media.height, alt: altFor(g.media, lang, t.title) }));
  const stackGallery = [
    ...(project.cover ? [{ id: `cover-${project.cover.id}`, url: project.cover.url, alt: altFor(project.cover, lang, t.title) }] : []),
    ...gallery.filter((g) => g.id !== project.cover?.id),
  ];
  const clientLabel = project.clientName && project.clientPublic ? project.clientName : null;

  const sections = [
    { key: "context", label: dict.projects.context, body: t.context },
    { key: "challenge", label: dict.projects.challenge, body: t.challenge },
    { key: "objectives", label: dict.projects.objectives, body: t.objectives },
    { key: "approach", label: dict.projects.approach, body: t.approach },
    { key: "solution", label: dict.projects.solution, body: t.solution },
    { key: "results", label: dict.projects.results, body: t.results },
  ].filter((s): s is { key: string; label: string; body: string } => !!s.body?.trim());

  return (
    <>
      <SetAlternates {...alternates} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: t.title,
          abstract: t.summary,
          genre: dict.categories[project.category],
          url: siteUrl(localePath(lang, "projects", t.slug)),
          image: project.cover ? (project.cover.url.startsWith("http") ? project.cover.url : siteUrl(project.cover.url)) : undefined,
          dateCreated: project.year ? String(project.year) : undefined,
          creator: { "@id": siteUrl("/#organization") },
          inLanguage: lang,
          keywords: project.technologies.join(", "),
        }}
      />

      <article>
        <header className="cinematic-bg grain relative overflow-hidden pt-32 md:pt-40">
          <div aria-hidden className="grid-lines absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-5 md:px-8">
            <div data-hero-fade>
              <Breadcrumbs
                label={dict.common.breadcrumb}
                items={[
                  { name: dict.nav.home, href: `/${lang}` },
                  { name: dict.nav.projects, href: localePath(lang, "projects") },
                  { name: t.title, href: localePath(lang, "projects", t.slug) },
                ]}
              />
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-3" data-hero-fade>
              <span className="eyebrow">{dict.categories[project.category]}</span>
              {project.isDemo && <DemoBadge label={dict.common.demo} title={dict.common.demoTitle} />}
            </div>
            <HeroTitle className="mt-5 max-w-5xl text-5xl font-semibold leading-[1.02] md:text-7xl lg:text-8xl" lines={[{ text: t.title }]} />
            <p className="mt-8 max-w-3xl text-xl leading-relaxed text-mist" data-hero-fade>
              {t.summary}
            </p>

            <dl className="mt-12 grid grid-cols-2 gap-6 border-t border-line py-8 md:grid-cols-4" data-hero-fade>
              <div>
                <dt className="eyebrow !text-mist">{dict.projects.client}</dt>
                <dd className="mt-2 text-ice">{clientLabel ?? dict.projects.confidentialClient}</dd>
              </div>
              {project.year && (
                <div>
                  <dt className="eyebrow !text-mist">{dict.projects.year}</dt>
                  <dd className="mt-2 text-ice">{project.year}</dd>
                </div>
              )}
              <div>
                <dt className="eyebrow !text-mist">{dict.projects.category}</dt>
                <dd className="mt-2 text-ice">{dict.categories[project.category]}</dd>
              </div>
              {project.liveUrl && (
                <div>
                  <dt className="sr-only">URL</dt>
                  <dd>
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gold !py-2.5 text-sm">
                      {dict.projects.live}
                      <Arrow direction="up-right" />
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {project.cover && (
            <div className="relative mx-auto max-w-[96rem] px-3 md:px-6">
              <div className="relative aspect-[16/8] overflow-hidden rounded-t-[2rem] border border-b-0 border-line">
                <Parallax speed={0.12} className="absolute -inset-y-16 inset-x-0">
                  <SmartImage src={project.cover.url} alt={altFor(project.cover, lang, t.title)} fill priority sizes="100vw" className="object-cover" />
                </Parallax>
              </div>
            </div>
          )}
        </header>

        <div className="mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <div className="grid gap-16 lg:grid-cols-12">
            <div className="space-y-16 lg:col-span-8">
              {sections.map((s) => (
                <Reveal as="section" key={s.key} aria-labelledby={`sec-${s.key}`}>
                  <h2 id={`sec-${s.key}`} className="eyebrow">
                    {s.label}
                  </h2>
                  <div className="mt-5">
                    <Markdown>{s.body}</Markdown>
                  </div>
                </Reveal>
              ))}
            </div>
            <aside className="lg:col-span-4">
              <div className="glass sticky top-28 space-y-8 rounded-3xl p-8">
                {project.technologies.length > 0 && (
                  <div>
                    <h2 className="eyebrow">{dict.projects.technologies}</h2>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <li key={tech} className="rounded-full bg-white/5 px-3 py-1.5 font-mono text-xs">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {project.videoUrl && (
                  <a href={project.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost w-full">
                    {dict.projects.video}
                    <Arrow direction="up-right" />
                  </a>
                )}
                <Link href={localePath(lang, "contact")} className="btn btn-gold w-full">
                  {dict.projects.ctaTitle}
                  <Arrow />
                </Link>
              </div>
            </aside>
          </div>

          {gallery.length > 0 && stackGallery.length < 2 && (
            <section className="mt-24" aria-labelledby="gallery-title">
              <h2 id="gallery-title" className="eyebrow">
                {dict.projects.gallery}
              </h2>
              <div className="mt-8">
                <Gallery
                  items={gallery}
                  labels={{ open: lang === "fr" ? "Agrandir" : "Enlarge", close: dict.nav.close, prev: lang === "fr" ? "Précédent" : "Previous", next: lang === "fr" ? "Suivant" : "Next", title: dict.projects.gallery }}
                />
              </div>
            </section>
          )}
        </div>
      </article>

      {stackGallery.length >= 2 && (
        <DepthStack
          id="gallery-stack"
          items={stackGallery.map((g, i) => ({ id: g.id, title: t.title, meta: `${dict.projects.gallery} · ${String(i + 1).padStart(2, "0")}`, image: g.url, alt: g.alt }))}
          labels={stackLabels(dict, dict.projects.gallery, `${dict.projects.gallery} — ${t.title}`)}
        />
      )}

      {more.length > 0 && (
        <section className="border-t border-line py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <h2 className="text-3xl font-semibold md:text-4xl">{dict.projects.similar}</h2>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {more.map((p) => (
                <li key={p.id}>
                  <ProjectCard project={p} lang={lang} dict={dict} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CtaBand title={dict.projects.ctaTitle} body={dict.projects.ctaBody} cta={dict.home.finalCta} href={localePath(lang, "contact")} />
    </>
  );
}
