import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Titre de section éditorial : petite étiquette espacée, titre serif italique centré,
 * filet dégradé en dessous. Pendant « magazine » de SectionHeading.
 */
export function EditorialHeading({ eyebrow, title, intro, action }: { eyebrow: string; title: ReactNode; intro?: ReactNode; action?: ReactNode }) {
  return (
    <Reveal className="flex flex-col items-center text-center">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.32em] text-gold">{eyebrow}</p>
      <h2 className="font-serif mt-3 max-w-4xl text-4xl italic leading-[1.05] md:text-6xl">{title}</h2>
      {intro && <div className="mt-5 max-w-2xl text-lg text-mist">{intro}</div>}
      <span aria-hidden className="hairline mt-8 w-full" />
      {action && <div className="mt-6">{action}</div>}
    </Reveal>
  );
}
