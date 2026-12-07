"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motionLoop } from "./loop";
import { SmartImage } from "@/components/site/SmartImage";

export type DepthStackItem = {
  id: string;
  href?: string;
  title: string;
  meta: string;
  /** Sans image : carte graphique (dégradé + typographie). */
  image?: string;
  alt: string;
};

const GRADIENTS = [
  "radial-gradient(80% 70% at 20% 10%, rgba(95,179,186,0.55), transparent 60%), linear-gradient(150deg, #1a363d, #090c0d)",
  "radial-gradient(70% 60% at 80% 20%, rgba(51,96,106,0.7), transparent 60%), linear-gradient(160deg, #0d1213, #090c0d)",
  "radial-gradient(70% 60% at 30% 90%, rgba(229,199,0,0.35), transparent 60%), linear-gradient(140deg, #1a363d, #0d1213)",
  "radial-gradient(80% 70% at 90% 80%, rgba(47,111,120,0.6), transparent 60%), linear-gradient(170deg, #090c0d, #1a363d)",
];

function CardVisual({ it, i, sizes, priority }: { it: DepthStackItem; i: number; sizes: string; priority?: boolean }) {
  if (it.image) return <SmartImage src={it.image} alt={it.alt} fill sizes={sizes} className="object-cover" priority={priority} />;
  return (
    <div className="absolute inset-0 flex flex-col justify-between p-7 md:p-10" style={{ background: GRADIENTS[i % GRADIENTS.length] }}>
      <div aria-hidden className="grid-lines absolute inset-0 opacity-60" />
      <span className="relative font-mono text-xs uppercase tracking-[0.4em] text-gold">{String(i + 1).padStart(2, "0")}</span>
      <div className="relative">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-mist">{it.meta}</p>
        <p className="mt-3 font-display text-3xl font-semibold uppercase leading-[0.95] tracking-[-0.03em] text-ice md:text-5xl">{it.title}</p>
      </div>
      <span aria-hidden className="pointer-events-none absolute -bottom-6 -right-2 font-display text-[11rem] font-bold leading-none outline-text">{String(i + 1).padStart(2, "0")}</span>
    </div>
  );
}

type Labels = {
  eyebrow: string;
  heading: string;
  side?: string[];
  tagline?: string[];
  footer?: string[];
  hint?: string;
};

type CardLinkProps = { href?: string; className?: string; children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; tabIndex?: number; "aria-label"?: string };

/** Lien vers la fiche si `href` est fourni, sinon simple bloc cliquable (ex. galerie d'images). */
function CardLink({ href, children, ...rest }: CardLinkProps) {
  if (href) return <Link href={href} {...rest}>{children}</Link>;
  return (
    <div role={rest.onClick ? "button" : undefined} {...rest}>
      {children}
    </div>
  );
}

/** Défilement (en px de scroll) consacré à chaque carte. */
const STEP_VH = 90;

/**
 * Géométrie d'une carte selon sa distance `d` à la carte active (d < 0 : au-dessus, d > 0 : en dessous).
 * Les cartes s'inclinent sur l'axe X comme des plans dans l'espace, reculent en Z et se floutent :
 * profondeur de champ façon objectif photo.
 */
const PERSPECTIVE = 1400;
const GAP = 14;
const rotFor = (a: number) => Math.min(62, a * 36);
const zFor = (a: number) => -Math.min(a, 3) * 180;
/** Demi-hauteur à l'écran d'une carte inclinée et reculée. */
const halfProjected = (a: number, h: number) =>
  (h / 2) * Math.cos((rotFor(a) * Math.PI) / 180) * (PERSPECTIVE / (PERSPECTIVE - zFor(a)));
/** Position à l'écran (depuis le centre) de la carte au rang entier k : les cartes se suivent bord à bord. */
function screenY(k: number, h: number) {
  let y = 0;
  for (let i = 1; i <= k; i++) y += halfProjected(i - 1, h) + halfProjected(i, h) + GAP;
  return y;
}

export function cardStyle(d: number, h: number) {
  const a = Math.abs(d);
  const s = Math.sign(d);
  const k = Math.floor(a);
  const f = a - k;
  const yScreen = s * (screenY(k, h) + f * (screenY(k + 1, h) - screenY(k, h)));
  const z = zFor(a);
  // translate3d est appliqué avant la perspective : on compense pour obtenir la position écran voulue.
  const y = yScreen * ((PERSPECTIVE - z) / PERSPECTIVE);
  const rot = s * rotFor(a);
  const opacity = a > 2.6 ? Math.max(0, 1 - (a - 2.6) * 2) : 1;
  // Profondeur rendue par un voile noir (opacité, gérée par la carte graphique) plutôt que par un flou
  // recalculé à chaque image : le flou animé sur de grandes cartes 3D est ce qui coûte le plus, surtout dans Safari.
  const dim = Math.min(a, 2.2) * 0.33;
  return {
    transform: `translate3d(-50%, calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) rotateX(${rot.toFixed(2)}deg)`,
    dim: dim.toFixed(3),
    opacity: opacity.toFixed(3),
    zIndex: String(100 - Math.round(a * 10)),
  };
}

const partsCache = new WeakMap<HTMLElement, { dim: HTMLElement | null; sheen: HTMLElement | null }>();
/**
 * Applique le voile de profondeur et déplace le reflet d'une carte (`d` = distance à la carte active).
 * Le reflet glisse par transform au lieu de redessiner un dégradé : rien n'est repeint pendant le mouvement.
 */
export function paintCard(el: HTMLElement, d: number, dim: string) {
  let parts = partsCache.get(el);
  if (!parts) {
    parts = { dim: el.querySelector<HTMLElement>("[data-dim]"), sheen: el.querySelector<HTMLElement>(".depth-sheen") };
    partsCache.set(el, parts);
  }
  if (parts.dim) parts.dim.style.opacity = dim;
  if (parts.sheen) parts.sheen.style.transform = `translate3d(${((d * 40) / 3).toFixed(2)}%, 0, 0)`;
}

export function DepthStack({ items, labels, id = "depth-stack" }: { items: DepthStackItem[]; labels: Labels; id?: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const n = items.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (!section || !scene) return;

    let current = 0;
    let target = 0;
    let tiltX = 0;
    let tiltY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let lastActive = -1;

    const readScroll = () => {
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      // Chaque carte marque un temps d'arrêt nette au centre avant de laisser place à la suivante.
      const raw = p * (n - 1);
      const base = Math.floor(raw);
      const f = Math.min(1, Math.max(0, (raw - base - 0.2) / 0.6));
      target = Math.min(n - 1, base + f * f * (3 - 2 * f));
    };

    const render = () => {
      readScroll();
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0005) current = target;
      tiltX += (pointerY * -6 - tiltX) * 0.08;
      tiltY += (pointerX * 10 - tiltY) * 0.08;
      scene.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const st = cardStyle(i - current, el.offsetHeight);
        el.style.transform = st.transform;
        el.style.opacity = st.opacity;
        el.style.zIndex = st.zIndex;
        paintCard(el, i - current, st.dim);
      });

      const idx = Math.round(current);
      if (idx !== lastActive) {
        lastActive = idx;
        setActive(idx);
        cardRefs.current.forEach((el, i) => el?.toggleAttribute("data-active", i === idx));
      }
      // En veille dès que la pile et l'inclinaison sont posées
      return current !== target || Math.abs(pointerY * -6 - tiltX) > 0.01 || Math.abs(pointerX * 10 - tiltY) > 0.01;
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointerX = e.clientX / window.innerWidth - 0.5;
      pointerY = e.clientY / window.innerHeight - 0.5;
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    const loop = motionLoop(render, { target: section, rootMargin: "20% 0px" });
    return () => {
      loop.stop();
      window.removeEventListener("pointermove", onPointer);
    };
  }, [n, reduced]);

  /** Cliquer sur une carte inactive amène la page jusqu'à elle au lieu de l'ouvrir. */
  const goTo = (i: number, e: React.MouseEvent) => {
    if ((i === active && items[i].href) || reduced) return;
    e.preventDefault();
    const section = sectionRef.current;
    if (!section) return;
    const range = section.offsetHeight - window.innerHeight;
    const top = section.getBoundingClientRect().top + window.scrollY + (range * i) / Math.max(1, n - 1);
    const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number) => void } }).__lenis;
    if (lenis) lenis.scrollTo(top);
    else window.scrollTo({ top, behavior: "smooth" });
  };

  const current = items[Math.min(active, n - 1)];
  const pad = (v: number) => String(v).padStart(2, "0");

  if (reduced) {
    return (
      <section aria-labelledby={`${id}-title`} className="relative py-20 md:py-28">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="eyebrow">{labels.eyebrow}</p>
          <h2 id={`${id}-title`} className="mt-4 text-4xl font-semibold md:text-5xl">{labels.heading}</h2>
          <ul className="mt-12 grid gap-6 md:grid-cols-2">
            {items.map((it) => (
              <li key={it.id}>
                <CardLink href={it.href} className="group block overflow-hidden rounded-3xl border border-line">
                  <div className="relative aspect-[4/3]">
                    <CardVisual it={it} i={items.indexOf(it)} sizes="(min-width: 768px) 50vw, 100vw" />
                  </div>
                  <div className="p-6">
                    <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-gold">{it.meta}</p>
                    <p className="mt-2 font-display text-2xl font-semibold">{it.title}</p>
                  </div>
                </CardLink>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby={`${id}-title`}
      className="depth-stack relative"
      style={{ height: `calc(${(n - 1) * STEP_VH}svh + 100svh)` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#0b0d12]">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_50%,rgba(47,111,120,0.22),transparent_70%)]" />
        <div aria-hidden className="grain pointer-events-none absolute inset-0" />

        {/* ── Scène 3D ── */}
        <div className="depth-stage absolute inset-0">
          <div ref={sceneRef} className="depth-scene absolute inset-0">
            <ul className="depth-scene absolute inset-0">
              {items.map((it, i) => {
                const st = cardStyle(i, 380);
                return (
                  <li
                    key={it.id}
                    ref={(el) => {
                      cardRefs.current[i] = el;
                    }}
                    data-active={i === 0 ? "" : undefined}
                    className="depth-card absolute left-1/2 top-1/2 w-[min(84vw,52svh)] will-change-transform"
                    style={{ transform: st.transform, opacity: Number(st.opacity), zIndex: Number(st.zIndex) }}
                  >
                    <CardLink
                      href={it.href}
                      onClick={(e) => goTo(i, e)}
                      tabIndex={i === active ? 0 : -1}
                      aria-label={it.title}
                      className="relative block aspect-[5/4] overflow-hidden rounded-[1.4rem] border border-white/10 bg-night shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9),0_30px_80px_-40px_rgba(47,111,120,0.6)]"
                    >
                      <CardVisual it={it} i={i} sizes="(min-width: 768px) 36rem, 84vw" priority={i < 2} />
                      <span aria-hidden className="depth-sheen" />
                      <span aria-hidden data-dim className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: Number(st.dim) }} />
                    </CardLink>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#0b0d12] to-transparent md:hidden" />

        {/* ── Typographie éditoriale ── */}
        <div className="pointer-events-none absolute inset-0 mx-auto max-w-[96rem] px-5 md:px-10">
          {labels.side && <div className="absolute left-5 top-24 hidden md:left-10 md:block">
            <span aria-hidden className="block h-px w-12 bg-ice/40" />
            <ul className="mt-5 space-y-1.5 font-mono text-[10px] uppercase tracking-[0.42em] text-mist/70">
              {labels.side.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>}

          <div className="absolute right-5 top-24 hidden text-right md:right-10 md:block">
            <p className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.42em] text-mist/70">
              {labels.eyebrow}
              <br />
              {pad(active + 1)} / {pad(n)}
            </p>
            <span aria-hidden className="ml-auto mt-5 block h-px w-12 bg-ice/40" />
          </div>

          <div className="absolute bottom-10 left-5 max-w-[17rem] md:bottom-auto md:left-10 md:top-1/2 md:-translate-y-1/2">
            <p aria-hidden className="font-display text-[clamp(4rem,9vw,8.5rem)] font-light leading-[0.85] tracking-[-0.06em] text-ice/55 tabular-nums">
              {pad(active + 1)}
            </p>
            <span aria-hidden className="mt-5 block h-px w-12 bg-ice/40" />
            <h2 id={`${id}-title`} className="sr-only">{labels.heading}</h2>
            <p key={current?.id} className="depth-title mt-5 font-display text-[clamp(1.8rem,3.4vw,3.4rem)] font-semibold uppercase leading-[0.92] tracking-[-0.03em] text-ice">
              {current?.title}
            </p>
            <p key={`m-${current?.id}`} className="depth-title mt-5 font-mono text-[10px] uppercase tracking-[0.42em] text-mist/80">
              {current?.meta}
            </p>
          </div>

          {labels.tagline && <div className="absolute right-5 top-1/2 hidden -translate-y-1/2 items-center gap-8 md:right-10 md:flex">
            <span aria-hidden className="h-56 w-px bg-ice/25" />
            <ul className="space-y-4 font-mono text-xs uppercase tracking-[0.5em] text-ice/75">
              {labels.tagline.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>}

          {labels.footer && <div className="absolute bottom-10 right-5 hidden text-right md:right-10 md:block">
            <ul className="space-y-1.5 font-mono text-[10px] uppercase tracking-[0.42em] text-mist/70">
              {labels.footer.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
            <span aria-hidden className="ml-auto mt-5 block h-px w-12 bg-ice/40" />
          </div>}

          {labels.hint && (
            <p className="absolute bottom-10 left-1/2 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.42em] text-mist/60 md:block">
              {labels.hint}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
