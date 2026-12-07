"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motionLoop } from "./loop";
import { SmartImage } from "@/components/site/SmartImage";
import { Arrow } from "@/components/site/Arrow";

export type PanoramaItem = {
  id: string;
  href: string;
  title: string;
  meta: string;
  summary?: string;
  image: string;
  alt: string;
};

type Labels = { eyebrow: string; heading: string; cta: string; ctaHref: string; hint?: string };

/** Défilement consacré à chaque projet (en vh). */
const STEP_VH = 70;
const PERSPECTIVE = 1300;
const pad = (v: number) => String(v).padStart(2, "0");
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * Panorama 3D : les projets sont accrochés à l'intérieur d'un cylindre. Le défilement fait tourner
 * le cylindre autour du visiteur — la carte de face est nette, les voisines se courbent vers lui.
 * Le curseur incline légèrement toute la scène.
 */
export function WorksPanorama({ items, labels }: { items: PanoramaItem[]; labels: Labels }) {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const dimRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const sceneRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [reduce, setReduce] = useState(false);
  const n = items.length;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (reduce) return;
    const section = sectionRef.current;
    if (!section) return;
    let cur = 0;
    let tiltX = 0;
    let tiltY = 0;
    let mx = 0;
    let my = 0;
    let lastActive = -1;

    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const frame = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const raw = Math.max(0, Math.min(1, -rect.top / Math.max(1, total))) * (n - 1);
      // Temps d'arrêt sur chaque projet : la rotation « se pose » sur la carte de face
      const base = Math.floor(raw);
      const target = Math.min(n - 1, base + smooth(raw - base));
      cur += (target - cur) * 0.12;
      if (Math.abs(target - cur) < 0.0005) cur = target;
      tiltX += (my * -5 - tiltX) * 0.06;
      tiltY += (mx * 7 - tiltY) * 0.06;

      const w = cardRefs.current[0]?.offsetWidth ?? 600;
      const STEP = window.innerWidth < 768 ? 40 : 30; // degrés entre deux cartes
      const R = (w + 28) / (2 * Math.sin(((STEP / 2) * Math.PI) / 180));

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const deg = (i - cur) * STEP;
        const a = Math.abs(deg);
        if (a > 95) {
          el.style.visibility = "hidden";
          return;
        }
        const th = (deg * Math.PI) / 180;
        const x = R * Math.sin(th);
        const z = R * (1 - Math.cos(th)) * 0.55 - a * 2.2;
        el.style.visibility = "visible";
        el.style.transform = `translate3d(${x.toFixed(1)}px,0,${z.toFixed(1)}px) rotateY(${(-deg * 0.9).toFixed(2)}deg)`;
        // Voile noir plutôt que flou animé : la carte graphique s'en charge sans rien redessiner
        const dim = dimRefs.current[i];
        if (dim) dim.style.opacity = Math.min(0.62, Math.max(0, a / STEP - 0.2) * 0.32).toFixed(3);
        el.style.zIndex = String(100 - Math.round(a));
        el.style.opacity = String(Math.max(0, 1 - Math.max(0, a - 45) / 50));
      });
      if (sceneRef.current) sceneRef.current.style.transform = `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;
      if (barRef.current) barRef.current.style.transform = `scaleX(${n > 1 ? cur / (n - 1) : 1})`;
      const a = Math.round(cur);
      if (a !== lastActive) {
        lastActive = a;
        setActive(a);
      }
      // En veille dès que la rotation et l'inclinaison sont posées
      return cur !== target || Math.abs(my * -5 - tiltX) > 0.01 || Math.abs(mx * 7 - tiltY) > 0.01;
    };
    const loop = motionLoop(frame, { target: section, rootMargin: "200px 0px" });
    return () => {
      loop.stop();
      window.removeEventListener("pointermove", onMove);
    };
  }, [n, reduce]);

  const current = items[active] ?? items[0];

  if (reduce) {
    return (
      <section className="py-20 md:py-28" data-depth="off">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="eyebrow">{labels.eyebrow}</p>
          <h2 className="mt-4 max-w-3xl font-display text-4xl font-semibold tracking-[-0.03em] text-ice md:text-6xl">{labels.heading}</h2>
        </div>
        <ul className="mt-10 flex snap-x gap-5 overflow-x-auto px-5 pb-4 md:px-8">
          {items.map((it) => (
            <li key={it.id} className="w-[80vw] max-w-xl shrink-0 snap-center">
              <Link href={it.href} className="block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10">
                  <SmartImage src={it.image} alt={it.alt} fill sizes="80vw" className="object-cover" />
                </div>
                <p className="mt-3 font-display text-xl text-ice">{it.title}</p>
                <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-mist">{it.meta}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section ref={sectionRef} aria-label={labels.heading} className="works-pano relative" data-depth="off" style={{ height: `${100 + (n - 1) * STEP_VH}vh` }}>
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        {/* Décor : halo, sol en perspective, horizon */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-1/2 size-[70vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(95,179,186,0.16),transparent_60%)]" />
          <div className="works-floor absolute inset-x-[-20%] bottom-[-10%] h-[45%]" />
          <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-electric/30 to-transparent" />
        </div>

        {/* En-tête */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-5 pt-24 md:px-8 md:pt-28">
          <div>
            <p className="eyebrow">{labels.eyebrow}</p>
            <h2 className="mt-3 max-w-xl font-display text-2xl font-semibold leading-[1.05] tracking-[-0.03em] text-ice md:text-4xl">{labels.heading}</h2>
          </div>
          <p aria-hidden className="shrink-0 font-mono text-sm tabular-nums text-mist">
            <span className="font-display text-4xl font-bold text-ice md:text-6xl">{pad(active + 1)}</span>
            <span className="ml-2">/ {pad(n)}</span>
          </p>
        </div>

        {/* Scène 3D */}
        <div className="relative z-10 flex flex-1 items-center justify-center" style={{ perspective: `${PERSPECTIVE}px` }}>
          <div ref={sceneRef} className="relative h-full w-full" style={{ transformStyle: "preserve-3d" }}>
            {items.map((it, i) => (
              <Link
                key={it.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                href={it.href}
                tabIndex={i === active ? 0 : -1}
                aria-label={`${it.title} — ${it.meta}`}
                className="works-card group absolute left-1/2 top-1/2 -ml-[calc(var(--w)/2)] -mt-[calc(var(--w)*0.3125)] aspect-[16/10] w-[var(--w)] overflow-hidden rounded-[1.4rem] border border-white/10 bg-night will-change-transform"
              >
                <SmartImage src={it.image} alt={it.alt} fill sizes="(min-width:768px) 52vw, 78vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]" priority={i < 2} />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/80 via-transparent to-transparent opacity-70" />
                <span aria-hidden className="works-sheen absolute inset-0" />
                <span
                  aria-hidden
                  ref={(el) => {
                    dimRefs.current[i] = el;
                  }}
                  className="pointer-events-none absolute inset-0 bg-black opacity-0"
                />
                <span aria-hidden className="absolute left-4 top-4 rounded-full border border-white/15 bg-night/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.3em] text-ice md:left-6 md:top-6">
                  {pad(i + 1)}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Projet actif */}
        <div className="relative z-20 mx-auto grid w-full max-w-7xl items-end gap-4 px-5 pb-8 md:grid-cols-[1fr_auto] md:px-8 md:pb-10">
          <div key={current.id} className="works-info min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-gold">{current.meta}</p>
            <p className="mt-2 truncate font-display text-3xl font-bold uppercase leading-none tracking-[-0.04em] text-ice md:text-6xl">{current.title}</p>
            {current.summary && <p className="mt-3 line-clamp-2 max-w-2xl text-sm text-mist md:text-base">{current.summary}</p>}
          </div>
          <Link href={labels.ctaHref} className="btn btn-ghost hidden shrink-0 md:inline-flex">
            {labels.cta}
            <Arrow />
          </Link>
          {/* Progression */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-4">
              <span className="relative h-px flex-1 overflow-hidden bg-white/10">
                <span ref={barRef} className="absolute inset-0 origin-left bg-gradient-to-r from-electric to-gold" style={{ transform: "scaleX(0)" }} />
              </span>
              {labels.hint && <span className="hidden font-mono text-[10px] uppercase tracking-[0.3em] text-mist/70 sm:inline">{labels.hint}</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
