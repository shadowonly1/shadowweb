import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/i18n";
import { isLang, localePath } from "@/i18n/config";
import { getContent, getSettings } from "@/server/settings";
import { buildMetadata, staticAlternates } from "@/server/seo";
import { siteUrl } from "@/lib/utils";
import { PageHero } from "@/components/site/PageHero";
import { Reveal } from "@/components/motion/Reveal";
import { CtaBand } from "@/components/site/CtaBand";
import { SmartImage } from "@/components/site/SmartImage";
import { BrandMark } from "@/components/site/BrandLogo";
import { JsonLd } from "@/components/site/JsonLd";
import { Arrow } from "@/components/site/Arrow";
import { DepthStack } from "@/components/motion/DepthStack";
import { Manifesto } from "@/components/motion/Manifesto";
import { AiCard } from "@/components/motion/AiCard";
import { DevCard, DesignCard } from "@/components/motion/GenerativeCards";
import { getStory } from "@/i18n/story";
import { WorldRoomData } from "@/components/world/WorldShell";
import { storyItems } from "@/components/world/items";

export async function generateMetadata({ params }: PageProps<"/[lang]/studio">) {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const dict = getDictionary(lang);
  const story = getStory(lang);
  return buildMetadata({ lang, pageKey: "studio", title: `${story.eyebrow} — ${dict.nav.studio}`, description: story.meta, alternates: staticAlternates("studio") });
}

export default async function StudioPage({ params }: PageProps<"/[lang]/studio">) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const dict = getDictionary(lang);
  const [c, settings] = await Promise.all([getContent(lang), getSettings()]);
  const story = getStory(lang);

  return (
    <>
      <WorldRoomData room="studio" items={storyItems(story)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: dict.nav.studio,
          url: siteUrl(localePath(lang, "studio")),
          mainEntity: { "@type": "Person", name: settings.founderName, jobTitle: settings.founderTitle, url: settings.founderPortfolio, worksFor: { "@id": siteUrl("/#organization") } },
        }}
      />
      <PageHero eyebrow={story.eyebrow} title={story.title} watermark="SHADOW">
        <p className="mt-8 font-brand text-sm font-bold uppercase tracking-[0.35em] md:text-base">
          <span className="text-gold">Born in the dark.</span> <span className="text-ice">Built to create.</span>
        </p>
      </PageHero>

      {/* ───────── 01 · L'origine ───────── */}
      <section data-chapter="01" data-chapter-title={story.origin.label.split("— ")[1]} className="py-20 md:py-32">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 className="eyebrow">{story.origin.label}</h2>
          </Reveal>
          <Reveal className="lg:col-span-8" delay={0.1}>
            <p className="font-display text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-ice md:text-5xl">{story.origin.lead}</p>
            <div className="mt-10 space-y-6 text-lg leading-relaxed text-mist md:text-xl">
              {story.origin.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Le nom */}
        <div className="mx-auto mt-20 max-w-7xl px-5 md:mt-28 md:px-8">
          <Reveal className="relative overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-[#111110] via-[#090c0d] to-[#26474e]/60 p-8 md:p-14">
            <div aria-hidden className="pointer-events-none absolute -right-6 -top-10 select-none font-brand text-[11rem] font-black uppercase leading-none text-white/[0.03] md:text-[18rem]">
              {story.origin.nameWord}
            </div>
            <div className="relative grid gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <p className="font-brand text-5xl font-black uppercase tracking-[0.02em] text-ice md:text-7xl">
                  Sh<span className="text-gold">a</span>dow
                </p>
                <p className="mt-4 font-mono text-xs uppercase tracking-[0.3em] text-gold">{story.origin.nameMeaning}</p>
              </div>
              <div className="space-y-5 text-lg leading-relaxed text-mist md:col-span-7">
                {story.origin.nameBody.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                <p className="border-l-2 border-gold pl-5 font-display text-xl text-ice md:text-2xl">{story.origin.closing}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── 02 · La philosophie ───────── */}
      <section data-chapter="02" data-chapter-title={story.philosophy.label.split("— ")[1]} className="relative overflow-hidden py-24 md:py-36">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_100%,rgba(229,199,0,0.14),transparent_70%)]" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <h2 className="eyebrow">{story.philosophy.label}</h2>
            <p className="mt-10 font-brand text-[clamp(2rem,6.4vw,6.2rem)] font-black uppercase leading-[0.95] tracking-[-0.01em]">
              <span className="block text-ice/25">Born in the Dark.</span>
              <span className="block text-gold drop-shadow-[0_0_40px_rgba(229,199,0,0.35)]">Built to Create.</span>
            </p>
            <p className="mt-6 font-serif text-2xl italic text-mist md:text-3xl">{story.philosophy.translation}</p>
          </Reveal>
          <div className="mt-16 grid gap-12 lg:grid-cols-12">
            <Reveal className="space-y-6 text-lg leading-relaxed text-mist lg:col-span-6">
              {story.philosophy.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </Reveal>
            <Reveal delay={0.1} className="lg:col-span-6">
              <blockquote className="font-display text-2xl leading-snug text-ice md:text-3xl">« {story.philosophy.quote} »</blockquote>
              <div className="mt-8 space-y-4 text-mist">
                {story.philosophy.closing.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── 03 · Trois univers ───────── */}
      <section data-chapter="03" data-chapter-title={story.universes.label.split("— ")[1]} className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="max-w-3xl">
            <h2 className="eyebrow">{story.universes.label}</h2>
            <p className="mt-6 text-4xl font-semibold tracking-[-0.03em] md:text-6xl">{story.universes.title}</p>
            <p className="mt-6 text-lg text-mist">{story.universes.intro}</p>
          </Reveal>
          <div className="mt-16 space-y-10 md:mt-24 md:space-y-16">
            {story.universes.items.map((u, i) => (
              <Reveal
                key={u.key}
                id={`univers-${u.key}`}
                className="relative grid items-center gap-8 overflow-hidden rounded-[2rem] border border-line bg-night-2/60 p-6 md:p-10 lg:grid-cols-12"
                style={{ boxShadow: `inset 0 1px 0 rgba(${u.color},0.25), 0 40px 120px -60px rgba(${u.color},0.45)` }}
              >
                <div className={`relative aspect-[4/3] overflow-hidden rounded-2xl sm:aspect-[16/11] border border-white/10 lg:col-span-6 ${i % 2 ? "lg:order-2" : ""}`}>
                  {u.key === "ai" ? (
                    <AiCard title={u.name} lines={u.domains.slice(0, 3)} color={u.color} />
                  ) : u.key === "dev" ? (
                    <DevCard title={u.name} lines={u.domains.slice(0, 3)} color={u.color} />
                  ) : (
                    <DesignCard title={u.name} lines={u.domains.slice(0, 3)} color={u.color} />
                  )}
                </div>
                <div className="lg:col-span-6 lg:px-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: `rgb(${u.color})` }}>
                    {String(i + 1).padStart(2, "0")} · {u.role}
                  </p>
                  <h3 className="mt-4 font-brand! text-3xl font-black uppercase tracking-[0.01em] text-ice md:text-5xl">{u.name}</h3>
                  <p className="mt-2 font-serif text-2xl italic" style={{ color: `rgb(${u.color})` }}>
                    {u.motto}
                  </p>
                  <div className="mt-6 space-y-4 leading-relaxed text-mist">
                    {u.body.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </div>
                  <ul className="mt-6 flex flex-wrap gap-2">
                    {u.domains.map((d) => (
                      <li key={d} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-ice/80">
                        {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-8 font-display text-lg font-semibold text-ice">{u.triad}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── 04 · L'identité ───────── */}
      <section data-chapter="04" data-chapter-title={story.identity.label.split("— ")[1]} className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="eyebrow">{story.identity.label}</h2>
              <p className="mt-6 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">{story.identity.title}</p>
            </div>
            <div className="text-lg leading-relaxed text-mist lg:col-span-7 lg:pt-10">
              <p className="text-ice">{story.identity.intro}</p>
              <p className="mt-4">{story.identity.body}</p>
            </div>
          </Reveal>
          <Reveal as="ul" stagger={0.08} className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {story.identity.colors.map((col) => (
              <li key={col.hex} data-reveal-item className="group overflow-hidden rounded-3xl border border-line">
                <div className="relative flex aspect-[4/5] flex-col justify-between p-6 transition-[transform] duration-700 group-hover:scale-[1.02]" style={{ background: col.hex, color: col.dark ? "#ffffff" : "#111110" }}>
                  <span className="font-mono text-xs uppercase tracking-[0.3em] opacity-70">{col.hex}</span>
                  <div>
                    <p className="font-brand text-2xl font-bold uppercase">{col.name}</p>
                    <p className="mt-3 text-sm leading-relaxed opacity-80">{col.meaning}</p>
                  </div>
                </div>
              </li>
            ))}
          </Reveal>
          <Reveal className="mt-14">
            <p className="max-w-4xl font-display text-2xl leading-snug text-ice md:text-4xl">{story.identity.closing}</p>
          </Reveal>
        </div>
      </section>

      {/* ───────── 05 · Principes ───────── */}
      <div data-chapter="05" data-chapter-title={story.principles.label.split("— ")[1]}>
      <DepthStack
        id="studio-stack"
        items={[
          { id: "studio-photo", title: settings.siteName, meta: story.principles.closing, image: "/images/hero-vr.jpg", alt: story.title },
          ...story.principles.items.map((v, i) => ({ id: `principle-${i}`, title: v.title, meta: v.body, alt: v.title })),
        ]}
        labels={{ eyebrow: story.principles.label, heading: story.principles.label, side: dict.home.stackSide, hint: dict.home.stackHint }}
      />
      </div>

      {/* ───────── 06 · L'ambition ───────── */}
      <section data-chapter="06" data-chapter-title={story.ambition.label.split("— ")[1]} className="py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="eyebrow">{story.ambition.label}</h2>
              <p className="mt-6 text-4xl font-semibold tracking-[-0.03em] md:text-5xl">{story.ambition.title}</p>
            </div>
            <div className="space-y-5 text-lg leading-relaxed text-mist lg:col-span-7 lg:pt-10">
              {story.ambition.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </Reveal>
          {/* Parcours d'un projet : DESIGN → DEV → AI */}
          <Reveal className="mt-16">
            <p className="font-serif text-2xl italic text-mist">{story.ambition.flow.caption}</p>
            <ol className="mt-6 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
              {(["design", "dev", "ai"] as const).map((k, i) => {
                const u = story.universes.items.find((x) => x.key === k)!;
                return (
                  <li key={k} className="relative bg-night p-8 md:p-10">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, rgb(${u.color}), transparent)` }} />
                    <p className="font-mono text-xs text-mist/70">{String(i + 1).padStart(2, "0")}</p>
                    <p className="mt-6 font-brand text-2xl font-black uppercase md:text-3xl" style={{ color: `rgb(${u.color})` }}>
                      {k === "ai" ? "AI" : k.toUpperCase()}
                    </p>
                    <p className="mt-3 text-lg text-ice">{story.ambition.flow[k]}</p>
                    {i < 2 && (
                      <Arrow className="absolute right-6 top-1/2 hidden size-6 -translate-y-1/2 text-mist/50 md:block" />
                    )}
                  </li>
                );
              })}
            </ol>
            <p className="mt-8 max-w-3xl text-mist">{story.ambition.closing}</p>
          </Reveal>
        </div>
      </section>

      {/* ───────── 07 · La vision ───────── */}
      <section data-chapter="07" data-chapter-title={story.vision.label.split("— ")[1]} className="relative overflow-hidden py-24 md:py-32">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_80%_50%,rgba(38,71,78,0.55),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 className="eyebrow">{story.vision.label}</h2>
            <div className="mt-8 space-y-5 text-lg leading-relaxed text-mist">
              {story.vision.body.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex items-center lg:col-span-7">
            <blockquote className="font-display text-3xl font-medium leading-[1.15] tracking-[-0.02em] text-ice md:text-5xl">
              <span className="text-gold">“</span>
              {story.vision.quote}
              <span className="text-gold">”</span>
            </blockquote>
          </Reveal>
        </div>
      </section>

      {/* ───────── Manifeste ───────── */}
      <div data-chapter="08" data-chapter-title={story.manifesto.label}>
      <Manifesto label={story.manifesto.label} lines={story.manifesto.lines} we={story.manifesto.we} signature={story.manifesto.signature} />
      </div>

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal>
            <p className="eyebrow">{dict.studio.methodLabel}</p>
            <h2 className="mt-4 text-4xl font-semibold md:text-5xl">{dict.studio.methodTitle}</h2>
          </Reveal>
          <Reveal as="ol" stagger={0.1} className="mt-14 space-y-px overflow-hidden rounded-3xl border border-line bg-line">
            {dict.process.map((s, i) => (
              <li key={s.key} data-reveal-item className="grid items-baseline gap-4 bg-night p-8 md:grid-cols-12 md:p-10">
                <span className="font-mono text-sm text-gold md:col-span-1">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="text-2xl font-semibold md:col-span-4 md:text-3xl">{s.title}</h3>
                <p className="text-mist md:col-span-7">{s.body}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <Reveal className="glass grid items-center gap-10 overflow-hidden rounded-[2rem] p-8 md:grid-cols-12 md:p-14">
            <div className="md:col-span-4">
              {settings.founderPhotoUrl ? (
                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl">
                  <SmartImage src={settings.founderPhotoUrl} alt={settings.founderName} fill sizes="(min-width: 768px) 30vw, 100vw" className="object-cover" />
                </div>
              ) : (
                <div className="grid aspect-[4/5] place-items-center rounded-3xl bg-[radial-gradient(circle_at_40%_30%,rgba(47,111,120,0.45),transparent_60%),linear-gradient(160deg,#1a363d,#090c0d)]">
                  <BrandMark className="w-40 drop-shadow-[0_20px_40px_rgba(229,199,0,0.25)]" />
                </div>
              )}
            </div>
            <div className="md:col-span-8">
              <p className="eyebrow">{dict.home.founderLabel}</p>
              <h2 className="mt-4 text-4xl font-semibold md:text-5xl">{settings.founderName}</h2>
              <p className="mt-2 font-mono text-sm text-gold">{settings.founderTitle}</p>
              <p className="mt-6 text-lg leading-relaxed text-mist">{c("founder.bio")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={settings.founderPortfolio} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  {settings.founderPortfolio.replace(/^https?:\/\//, "")}
                  <Arrow direction="up-right" />
                </a>
                <Link href={localePath(lang, "contact")} className="btn btn-gold">
                  {dict.nav.cta}
                  <Arrow />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-20 text-center md:py-28">
        <Reveal className="mx-auto max-w-4xl px-5">
          <p className="font-brand text-3xl font-black uppercase tracking-[0.04em] text-ice md:text-6xl">{story.outro.tagline}</p>
          <p className="mt-5 text-lg text-mist md:text-xl">{story.outro.line}</p>
        </Reveal>
      </section>

      <CtaBand title={dict.home.finalTitle} body={dict.home.finalBody} cta={dict.home.finalCta} href={localePath(lang, "contact")} />
    </>
  );
}
