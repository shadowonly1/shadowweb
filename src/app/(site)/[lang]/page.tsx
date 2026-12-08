import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getContent, getSettings } from "@/server/settings";
import { getPublicProjects, getPublicServices, getPublishedTestimonials } from "@/server/queries";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { Reveal } from "@/components/motion/Reveal";
import { WorksPanorama } from "@/components/motion/WorksPanorama";
import { LightText } from "@/components/story/LightText";
import { Manifesto } from "@/components/motion/Manifesto";
import { getStory } from "@/i18n/story";
import { HeroScene } from "@/components/motion/HeroScene";
import { GhostOpening, GhostFinale } from "@/components/ghost/Ghost";
import { getGhost } from "@/i18n/ghost";
import { GhostFilm } from "@/components/ghost/GhostFilm";
import "@/components/ghost/ghost.css";
import { SectionHeading } from "@/components/site/SectionHeading";
import { ProjectCard } from "@/components/site/ProjectCard";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { Marquee } from "@/components/site/Marquee";
import { SmartImage } from "@/components/site/SmartImage";
import { BrandMark } from "@/components/site/BrandLogo";
import { JsonLd } from "@/components/site/JsonLd";
import { Arrow } from "@/components/site/Arrow";
import { Ribbon } from "@/components/site/Ribbon";
import { EditorialHeading } from "@/components/site/EditorialHeading";
import { MethodZoom } from "@/components/site/MethodZoom";
import { WorldRoomData } from "@/components/world/WorldShell";
import { projectItems, serviceItems } from "@/components/world/items";

export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  const c = await getContent(lang);
  return buildMetadata({
    lang,
    pageKey: "home",
    title: "Shadow Design — We Design. We Build. We Innovate.",
    description: c("hero.subtitle") || dict.meta.siteDescription,
    alternates: staticAlternates("home"),
  });
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const story = getStory(lang);
  const ghost = getGhost(lang);
  const T = lang === "fr" ? { ch: "Chapitre", origin: "L'origine", philo: "La philosophie", universes: "Trois univers", works: "Sortis de l'ombre", craft: "Le savoir-faire", method: "La méthode", founder: "L'homme derrière l'ombre", manifesto: "Le manifeste", read: "Lire toute l'histoire" } : { ch: "Chapter", origin: "The origin", philo: "The philosophy", universes: "Three universes", works: "Out of the dark", craft: "The craft", method: "The method", founder: "The one behind the shadow", manifesto: "The manifesto", read: "Read the full story" };
  const [c, settings, services, featured, testimonials, allProjects] = await Promise.all([
    getContent(lang),
    getSettings(),
    getPublicServices(lang),
    getPublicProjects(lang, { featured: true, limit: 5 }),
    getPublishedTestimonials(lang),
    getPublicProjects(lang),
  ]);
  // ── Hero : trois univers (SHADOW DEV, SHADOW DESIGN, SHADOW AI)
  const PILLAR_COLORS = ["95,179,186", "229,199,0", "236,242,240"];
  // Ordre d'affichage : SHADOW AI en premier, puis DEV, puis DESIGN
  const PILLAR_ORDER = [2, 0, 1];
  const heroPillars = PILLAR_ORDER.map((i) => ({ ...dict.home.pillars[i], color: PILLAR_COLORS[i] }));
  // Direction artistique : une carte générative par univers + les visuels les plus forts du portfolio.
  const projectHref = (slug: string) => {
    const p = allProjects.find((x) => x.slug === slug);
    return p ? localePath(lang, "projects", p.slug) : undefined;
  };
  const brandingProject = allProjects.find((p) => p.category === "BRANDING");
  const brandingHref = brandingProject ? localePath(lang, "projects", brandingProject.slug) : undefined;
  const devMeta = dict.home.pillars[0].label;
  const designMeta = dict.home.pillars[1].label;
  const heroCards = [
    { id: "hero-photo", pillar: 0, image: "/images/hero-vr.jpg", title: "Shadow AI", meta: dict.home.pillars[2].label },
    { id: "hero-ai", pillar: 0, title: "Shadow AI", meta: dict.home.pillars[2].label, gen: { kind: "ai" as const, title: "Shadow AI", lines: dict.home.aiLines } },
    { id: "dev-vr", pillar: 1, image: "/images/hero-dev-vr.jpg", title: "Shadow Dev", meta: devMeta, position: "40% 40%" },
    { id: "gen-dev", pillar: 1, title: "Shadow Dev", meta: devMeta, gen: { kind: "dev" as const, title: "Shadow Dev", lines: devMeta.split(" · ") } },
    { id: "dev-kasly", pillar: 1, image: "/portfolio/kasly-dashboard.jpg", title: "Kasly", meta: dict.categories.SOFTWARE, href: projectHref("kasly") },
    { id: "design-vr", pillar: 2, image: "/images/hero-design-vr.jpg", title: "Shadow Design", meta: designMeta, position: "45% 40%" },
    { id: "gen-design", pillar: 2, title: "Shadow Design", meta: designMeta, gen: { kind: "design" as const, title: "Shadow Design", lines: designMeta.split(" · ") } },
    { id: "design-mockup", pillar: 2, image: "/portfolio/logo-391b2e91f6d224fce04482ef2b3b3ac4.jpg", title: brandingProject?.title ?? "Branding", meta: dict.categories.BRANDING, href: brandingHref },
    { id: "design-shadow", pillar: 2, image: "/portfolio/logo-bag.jpg", title: "Shadow Design", meta: dict.categories.BRANDING, href: brandingHref },
  ];
  const featuredIds = new Set(featured.map((p) => p.id));
  const stackItems = [...featured, ...allProjects.filter((p) => !featuredIds.has(p.id))]
    .filter((p) => p.cover)
    .slice(0, 8)
    .map((p) => ({
      id: p.id,
      href: localePath(lang, "projects", p.slug),
      title: p.title,
      meta: [dict.categories[p.category], p.year].filter(Boolean).join(" · "),
      summary: p.summary,
      image: p.cover!.url,
      alt: (lang === "fr" ? p.cover!.altFr : p.cover!.altEn) || p.title,
    }));

  const sameAs = Object.values(settings.socials).filter(Boolean);
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": siteUrl("/#organization"),
    name: settings.siteName,
    slogan: "We Design. We Build. We Innovate.",
    description: dict.meta.siteDescription,
    url: siteUrl(`/${lang}`),
    logo: siteUrl(settings.logoUrl),
    image: siteUrl("/og-default.png"),
    ...(settings.contactEmail ? { email: settings.contactEmail } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.city ? { address: { "@type": "PostalAddress", addressLocality: settings.city, streetAddress: settings.address || undefined } } : {}),
    founder: { "@type": "Person", name: settings.founderName, jobTitle: settings.founderTitle, url: settings.founderPortfolio },
    knowsLanguage: ["fr", "en"],
    ...(sameAs.length ? { sameAs } : {}),
  };
  const siteLd = { "@context": "https://schema.org", "@type": "WebSite", name: settings.siteName, url: siteUrl(), inLanguage: ["fr", "en"], publisher: { "@id": siteUrl("/#organization") } };

  return (
    <>
      {/* Monde 3D : l'accueil est le Nexus ; on transmet déjà les œuvres et les ateliers à leurs salles */}
      <WorldRoomData room="exhibition" items={projectItems(lang, dict, allProjects)} />
      <WorldRoomData room="forge" items={serviceItems(lang, services)} />
      <JsonLd data={[orgLd, siteLd]} />

      {/* ───────── GHOST 001 — l'expérience d'ouverture ───────── */}
      <GhostFilm copy={ghost.film} lang={lang} />
      <GhostOpening copy={ghost} />

      {/* ───────── Chapitre 01 · L'origine ───────── */}
      <section data-chapter="05" data-chapter-title={T.origin} className="chapter-open relative overflow-hidden py-32 md:py-48">
        <div aria-hidden className="pointer-events-none absolute -left-10 top-10 select-none font-brand text-[30vw] font-black uppercase leading-none text-white/[0.018]">01</div>
        <div className="relative mx-auto max-w-6xl px-5 md:px-8">
          <p className="eyebrow">{T.ch} 05 — {T.origin}</p>
          <LightText
            text={lang === "fr"
              ? "Tout a commencé dans l'ombre. Une passion pour la *création,* la *technologie* et l'*innovation.* Une conviction : chaque idée mérite d'être explorée, chaque vision mérite d'être concrétisée, et chaque problème peut devenir une occasion d'innover."
              : "It all began in the dark. A passion for *creation,* *technology* and *innovation.* One conviction: every idea deserves to be explored, every vision deserves to be realised, and every problem can become a chance to innovate."}
            className="mt-10 font-display text-[clamp(1.9rem,4.6vw,4.4rem)] font-medium leading-[1.12] tracking-[-0.025em] text-ice"
          />
          <div className="mt-20 grid gap-10 md:grid-cols-12">
            <Reveal className="md:col-span-5">
              <p className="font-brand text-5xl font-black uppercase text-ice md:text-6xl">Sh<span className="text-gold">a</span>dow</p>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.3em] text-gold">{story.origin.nameMeaning}</p>
            </Reveal>
            <Reveal delay={0.1} className="space-y-5 text-lg leading-relaxed text-mist md:col-span-7">
              {story.origin.nameBody.map((t) => (
                <p key={t}>{t}</p>
              ))}
              <Link href={localePath(lang, "studio")} className="inline-flex items-center gap-2 pt-2 font-medium text-gold">
                <span className="link-underline">{T.read}</span>
                <Arrow />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── Chapitre 03 · Trois univers ───────── */}
      <div data-chapter="06" data-chapter-title={T.universes}>
      <HeroScene
        pillars={heroPillars}
        cards={heroCards}
        srTitle="Shadow Dev, Shadow Design, Shadow AI — We design. We build. We innovate."
        eyebrow={dict.home.eyebrow}
        location={settings.city || "Dakar, Sénégal"}
        cta={{ label: dict.home.ctaPrimary, href: localePath(lang, "contact") }}
        ctaSecondary={{ label: dict.home.ctaSecondary, href: localePath(lang, "projects") }}
      />

      </div>

      <Ribbon items={dict.home.ribbon} label={dict.home.eyebrow} />

      {stackItems.length >= 3 && (
        <div data-chapter="07" data-chapter-title={T.works}>
        <WorksPanorama
          items={stackItems}
          labels={{ eyebrow: dict.home.worksLabel, heading: dict.home.worksTitle, cta: dict.common.viewAll, ctaHref: localePath(lang, "projects"), hint: dict.home.stackHint }}
        />
        </div>
      )}

      {/* ───────── Chapitre 05 · Le savoir-faire ───────── */}
      <section data-chapter="08" data-chapter-title={T.craft} className="chapter-open relative py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <EditorialHeading eyebrow={dict.home.expertiseLabel} title={dict.home.expertiseTitle} />
          <Reveal as="ul" stagger={0.08} className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <li key={s.id} data-reveal-item className="bg-night">
                <Link href={localePath(lang, "services", s.slug)} className="group relative flex h-full flex-col p-8 transition-colors duration-500 hover:bg-deep/60 md:p-10">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl border border-line text-gold transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-night">
                      <ServiceIcon name={s.icon} />
                    </span>
                    <span className="font-mono text-xs text-mist">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-10 text-2xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-mist">{s.tagline}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm text-ice/80 group-hover:text-gold">
                    {dict.common.readMore}
                    <Arrow className="size-4 group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </Reveal>
          <div className="mt-10 flex justify-center">
            <Link href={localePath(lang, "services")} className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.28em] text-gold">
              <span className="link-underline">{dict.common.viewAll}</span>
              <Arrow className="size-4 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── Réalisations (repli si le panorama n'a pas assez de projets) ───────── */}
      {stackItems.length < 3 && (
      <section data-chapter="07" data-chapter-title={T.works} className="relative py-20 md:py-28">
        <div aria-hidden className="absolute inset-x-0 top-1/3 h-[40rem] bg-[radial-gradient(50%_50%_at_50%_50%,rgba(47,111,120,0.18),transparent)]" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <SectionHeading
            eyebrow={dict.home.worksLabel}
            title={dict.home.worksTitle}
            action={
              <Link href={localePath(lang, "projects")} className="btn btn-ghost shrink-0">
                {dict.common.viewAll}
                <Arrow />
              </Link>
            }
          />
          {featured.length === 0 ? (
            <p className="mt-12 text-mist">{dict.home.worksEmpty}</p>
          ) : (
            <Reveal as="ul" stagger={0.12} className="mt-14 grid gap-6 md:grid-cols-12">
              {featured.map((p, i) => (
                <li key={p.id} data-reveal-item className={i === 0 ? "md:col-span-7" : i === 1 ? "md:col-span-5 md:mt-24" : "md:col-span-4"}>
                  <ProjectCard project={p} lang={lang} dict={dict} size={i < 2 ? "lg" : "md"} />
                </li>
              ))}
            </Reveal>
          )}
        </div>
      </section>
      )}

      {/* ───────── Déclaration + méthode en tirages photo ───────── */}
      <div data-chapter="09" data-chapter-title={T.method}>
      <MethodZoom
        statement={dict.home.statement}
        label={dict.home.zoomLabel}
        title={dict.home.zoomTitle}
        note={dict.home.zoomNote}
        steps={dict.process}
      />
      </div>

      {/* ───────── Technologies ───────── */}
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="eyebrow">{dict.home.techLabel}</p>
            <h2 className="mt-4 text-3xl font-semibold md:text-4xl">{dict.home.techTitle}</h2>
          </Reveal>
        </div>
        <div className="mt-10">
          <Marquee items={settings.technologies} label={dict.home.techLabel} />
        </div>
      </section>

      {/* ───────── Chapitre 07 · Fondateur ───────── */}
      <section data-chapter="10" data-chapter-title={T.founder} className="chapter-open relative py-28 md:py-36">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="glass relative grid overflow-hidden rounded-[2rem] md:grid-cols-12">
            <div className="relative min-h-[20rem] md:col-span-5">
              {settings.founderPhotoUrl ? (
                <SmartImage src={settings.founderPhotoUrl} alt={settings.founderName} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_40%_30%,rgba(47,111,120,0.45),transparent_60%),linear-gradient(160deg,#1a363d,#090c0d)]">
                  <BrandMark className="w-40 drop-shadow-[0_20px_40px_rgba(229,199,0,0.25)]" />
                </div>
              )}
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/70 to-transparent md:bg-gradient-to-r md:from-transparent md:to-night/40" />
            </div>
            <div className="p-8 md:col-span-7 md:p-14">
              <p className="eyebrow">{dict.home.founderLabel}</p>
              <h2 className="mt-4 text-4xl font-semibold md:text-5xl">{settings.founderName}</h2>
              <p className="mt-2 font-mono text-sm text-gold">{settings.founderTitle}</p>
              <p className="mt-6 text-lg leading-relaxed text-mist">{c("founder.bio")}</p>
              <a href={settings.founderPortfolio} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-8">
                {dict.home.founderCta}
                <Arrow direction="up-right" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── Témoignages (uniquement validés et publiés) ───────── */}
      {testimonials.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-5 md:px-8">
            <EditorialHeading eyebrow={dict.home.testimonialsLabel} title={dict.home.testimonialsTitle} />
            <Reveal as="ul" stagger={0.1} className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((t) => (
                <li key={t.id} data-reveal-item>
                  <figure className="glass flex h-full flex-col rounded-3xl p-8">
                    <span aria-hidden className="font-serif text-7xl leading-none text-gold">“</span>
                    <blockquote className="font-serif mt-2 flex-1 text-xl italic leading-relaxed text-ice/90">{t.quote}</blockquote>
                    <figcaption className="mt-8 flex items-center gap-4">
                      {t.photo && <SmartImage src={t.photo.url} alt="" width={48} height={48} className="size-12 rounded-full object-cover" />}
                      <div>
                        <p className="font-semibold">{t.authorName}</p>
                        <p className="text-sm text-mist">{[t.authorRole, t.organization].filter(Boolean).join(" · ")}</p>
                      </div>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </Reveal>
          </div>
        </section>
      )}

      {/* ───────── Chapitre 08 · Le manifeste ───────── */}
      <div data-chapter="11" data-chapter-title={T.manifesto}>
        <Manifesto label={`${T.ch} 11 — ${story.manifesto.label}`} lines={story.manifesto.lines} we={story.manifesto.we} signature={story.manifesto.signature} />
      </div>

      {/* ───────── Finale GHOST : fondu au noir, logo officiel, signature ───────── */}
      <GhostFinale copy={ghost} chapter="12" ctaHref={localePath(lang, "contact")} secondaryHref={localePath(lang, "projects")} />
    </>
  );
}
