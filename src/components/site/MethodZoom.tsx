import { Reveal } from "@/components/motion/Reveal";
import { SmartImage } from "./SmartImage";

type Step = { key: string; title: string; body: string };

const IMAGES = [
  "/portfolio/kasly-brand.jpg",
  "/portfolio/logo-bag.jpg",
  "/portfolio/chezvous-home.jpg",
  "/portfolio/kasly-dashboard.jpg",
  "/portfolio/aprosi-site-1.jpg",
];
/** Inclinaison et décalage de chaque tirage, pour l'effet « planche contact » posée à la main. */
const TILT = ["-3deg", "2deg", "-1.5deg", "3deg", "-2deg"];
const SHIFT = ["md:mt-10", "md:-mt-2", "md:mt-16", "md:mt-2", "md:mt-12"];

/**
 * Déclaration pleine largeur puis la méthode du studio présentée en tirages photo inclinés,
 * légendés en serif italique.
 */
export function MethodZoom({ statement, label, title, note, steps }: { statement: string[]; label: string; title: string; note: string; steps: Step[] }) {
  return (
    <section className="relative overflow-hidden">
      <div className="bg-[linear-gradient(180deg,var(--color-night)_0%,var(--color-deep)_45%,var(--color-night-2)_100%)] pb-24 pt-28 md:pb-36 md:pt-40">
        <Reveal className="mx-auto max-w-7xl px-5 text-center md:px-8">
          <p className="font-display text-[13vw] font-bold uppercase leading-[0.88] tracking-tight md:text-[8.5vw]">
            {statement.map((w, i) => (
              <span key={w} className={`block ${i === statement.length - 1 ? "text-gold" : ""}`}>
                {w}
              </span>
            ))}
          </p>
          <p className="mt-14 text-xl md:text-2xl">
            {label} <span aria-hidden>—</span> <span className="font-serif italic text-gold">{title}</span>
          </p>
          <span aria-hidden className="hairline mx-auto mt-8 block max-w-5xl" />
        </Reveal>

        <Reveal as="ol" stagger={0.1} className="mx-auto mt-16 grid max-w-7xl grid-cols-1 gap-10 px-8 sm:grid-cols-2 md:mt-20 md:grid-cols-5 md:gap-5 md:px-8">
          {steps.map((s, i) => (
            <li key={s.key} data-reveal-item className={`w-full max-w-[16rem] sm:max-w-none ${i % 2 ? "justify-self-end" : "justify-self-start"} sm:justify-self-auto ${SHIFT[i % SHIFT.length]}`}>
              <figure className="polaroid" style={{ ["--tilt" as string]: TILT[i % TILT.length] }}>
                <div className="relative aspect-[4/5] overflow-hidden bg-deep">
                  <SmartImage src={IMAGES[i % IMAGES.length]} alt="" fill sizes="(min-width: 768px) 20vw, (min-width: 640px) 45vw, 90vw" className="object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-night/80 px-2 py-0.5 font-mono text-[0.65rem] text-gold">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <figcaption className="px-1 pb-1 pt-3">
                  <h3 className="font-serif text-2xl leading-none text-night">{s.title}</h3>
                  <p className="font-serif mt-1.5 text-[0.95rem] italic leading-snug text-night/60">{s.body}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </Reveal>

        <Reveal className="mx-auto mt-16 max-w-xl px-5 text-center md:mt-20">
          <p className="font-serif text-xl italic leading-relaxed text-mist">{note}</p>
        </Reveal>
      </div>
    </section>
  );
}
