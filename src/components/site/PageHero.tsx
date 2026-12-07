import type { ReactNode } from "react";
import { HeroTitle } from "@/components/motion/HeroTitle";

/** En-tête des pages intérieures : un faisceau de lumière perce l'obscurité et révèle le titre. */
export function PageHero({ eyebrow, title, intro, children, watermark }: { eyebrow: string; title: string; intro?: ReactNode; children?: ReactNode; watermark?: string }) {
  return (
    <section className="cinematic-bg grain relative overflow-hidden pb-16 pt-36 md:pb-24 md:pt-44">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-50" />
      <div aria-hidden className="page-beam" />
      {watermark && (
        <div aria-hidden className="pointer-events-none absolute -right-10 top-24 select-none font-brand text-[15vw] font-black uppercase leading-none outline-text">
          {watermark}
        </div>
      )}
      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <p className="eyebrow" data-hero-fade>
          {eyebrow}
        </p>
        <HeroTitle className="mt-5 max-w-5xl text-5xl font-semibold leading-[1.02] md:text-7xl lg:text-8xl" lines={[{ text: title }]} />
        {intro && (
          <div className="mt-8 max-w-2xl text-lg leading-relaxed text-mist md:text-xl" data-hero-fade>
            {intro}
          </div>
        )}
        {children && <div data-hero-fade>{children}</div>}
        <p aria-hidden className="mt-12 font-mono text-[10px] uppercase tracking-[0.4em] text-mist/50" data-hero-fade>
          Born in the dark<span className="text-gold">.</span> Built to create<span className="text-gold">.</span>
        </p>
      </div>
    </section>
  );
}
