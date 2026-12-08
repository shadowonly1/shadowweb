"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { SmartImage } from "@/components/site/SmartImage";
import { AiCard } from "./AiCard";
import { DesignCard, DevCard } from "./GenerativeCards";
import { cardStyle, paintCard } from "./DepthStack";
import { motionLoop, type MotionLoop } from "./loop";

/** Un univers du studio : SHADOW DEV, SHADOW DESIGN, SHADOW AI. `color` au format « r,g,b ». */
export type HeroPillar = { key: string; word: string; label: string; color: string };
export type HeroCard = { id: string; pillar: number; title: string; meta: string; image?: string; position?: string; href?: string; gen?: { kind: "ai" | "dev" | "design"; title: string; lines: string[] } };

type Props = {
  pillars: HeroPillar[];
  cards: HeroCard[];
  srTitle: string;
  eyebrow: string;
  location: string;
  cta: { label: string; href: string };
  ctaSecondary: { label: string; href: string };
};

const AUTOPLAY_MS = 3600;
const pad = (v: number) => String(v).padStart(2, "0");
/** Distance circulaire entre deux rangs : la pile tourne en boucle. */
const wrap = (x: number, n: number) => ((((x + n / 2) % n) + n) % n) - n / 2;
const mod = (x: number, n: number) => ((x % n) + n) % n;
const easeOut = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

/**
 * Hero immersif en trois univers. La pile 3D tourne en boucle à travers les réalisations de chaque pilier ;
 * le mot géant, les étoiles, les anneaux et le sol prennent la couleur du pilier en cours.
 */
export function HeroScene({ pillars, cards, srTitle, eyebrow, location, cta, ctaSecondary }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stepRef = useRef(0);
  const colorRef = useRef(pillars[0]?.color ?? "95,179,186");
  const cardLoopRef = useRef<MotionLoop | null>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [clock, setClock] = useState("");
  const [prevPillar, setPrevPillar] = useState(-1);
  const n = cards.length;
  const active = mod(step, n);
  const pillar = cards[active]?.pillar ?? 0;
  const accent = pillars[pillar]?.color ?? "95,179,186";
  colorRef.current = accent;

  const goTo = (target: number) => {
    const d = Math.round(wrap(target - stepRef.current, n));
    if (!d) return;
    const before = cards[mod(stepRef.current, n)]?.pillar ?? 0;
    stepRef.current += d;
    const after = cards[mod(stepRef.current, n)]?.pillar ?? 0;
    if (after !== before) setPrevPillar(before);
    setStep(stepRef.current);
  };

  // Lecture automatique
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      goTo(stepRef.current + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, n]);

  // Heure de Dakar en direct
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setClock(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Pile 3D : intro depuis la profondeur, pointeur, défilement.
  // La boucle se met en veille hors écran et dès que la pile est posée ; elle se réveille au défilement,
  // au mouvement de la souris ou quand la carte active change.
  useEffect(() => {
    const section = sectionRef.current;
    const scene = sceneRef.current;
    if (!section || !scene) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    const introEnd = reduce ? 0 : 150 + (n / 2) * 170 + 1600;
    let current = 0;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;
    let lastP = -1;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    };

    const render = (now: number) => {
      const rect = section.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / window.innerHeight));
      current += (stepRef.current - current) * (reduce ? 1 : 0.075);
      if (Math.abs(stepRef.current - current) < 0.0008) current = stepRef.current;
      tx += (px * 16 - tx) * 0.06;
      ty += (py * -9 - ty) * 0.06;
      scene.style.transform = `translateZ(${(-p * 420).toFixed(1)}px) rotateX(${(ty + p * 30).toFixed(2)}deg) rotateY(${tx.toFixed(2)}deg)`;

      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = wrap(i - current, n);
        const a = Math.abs(d);
        const intro = reduce ? 1 : easeOut((now - t0 - 150 - a * 170) / 1500);
        // Seule la carte active est pleinement visible ; les voisines restent un écho discret derrière
        const fade = Math.min(1, Math.max(0, 1 - a * 0.72));
        const opacity = fade * intro;
        // Carte invisible : on la sort du rendu au lieu de recalculer son flou
        if (opacity < 0.004) {
          if (el.style.visibility !== "hidden") {
            el.style.visibility = "hidden";
            el.style.opacity = "0";
          }
          return;
        }
        const st = cardStyle(d, el.offsetHeight);
        el.style.visibility = "";
        el.style.transform = `translate3d(0, 0, ${(-(1 - intro) * 1900).toFixed(1)}px) ${st.transform}`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = st.zIndex;
        paintCard(el, d, st.dim);
      });

      const moving =
        now - t0 < introEnd ||
        current !== stepRef.current ||
        Math.abs(px * 16 - tx) > 0.02 ||
        Math.abs(py * -9 - ty) > 0.02 ||
        Math.abs(p - lastP) > 0.0001;
      lastP = p;
      return moving;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = motionLoop(render, { target: section });
    cardLoopRef.current = loop;
    return () => {
      loop.stop();
      cardLoopRef.current = null;
      window.removeEventListener("pointermove", onMove);
    };
  }, [n]);

  // La carte active a changé (lecture auto, clic) : on réveille la pile
  useEffect(() => {
    cardLoopRef.current?.wake();
  }, [step]);

  // Champ d'étoiles en profondeur, teinté par le pilier en cours.
  // Les traits sont regroupés par niveau de profondeur : ~10 tracés par image au lieu d'un par étoile.
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const COUNT = window.innerWidth < 768 ? 120 : 260;
    const LEVELS = 10; // le seuil « proche » (0,6) tombe pile entre deux niveaux
    const stars = Array.from({ length: COUNT }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    let w = 0;
    let h = 0;
    let vx = 0;
    let vy = 0;
    let fx = 0;
    let fy = 0;
    let lastY = window.scrollY;
    let boost = 0;

    const resize = () => {
      // Résolution 1× : des traits de lumière n'ont pas besoin du Retina, et l'écran entier à 2× coûte 4 fois plus
      const dpr = 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "butt";
    };
    const onMove = (e: PointerEvent) => {
      fx = (e.clientX / window.innerWidth - 0.5) * 0.25;
      fy = (e.clientY / window.innerHeight - 0.5) * 0.25;
    };
    const draw = () => {
      const dy = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      boost += (Math.min(dy * 0.0009, 0.03) - boost) * 0.1;
      vx += (fx - vx) * 0.05;
      vy += (fy - vy) * 0.05;
      ctx.clearRect(0, 0, w, h);
      const cx = w * (w >= 1024 ? 0.64 : 0.5) - vx * w;
      const cy = h * (w >= 1024 ? 0.5 : 0.36) - vy * h;
      const speed = reduce ? 0 : 0.0017 + boost;
      const half = Math.min(w, h) * 0.5;
      const paths = Array.from({ length: LEVELS }, () => new Path2D());
      for (const s of stars) {
        const pz = s.z;
        s.z -= speed;
        if (s.z <= 0.02) {
          s.x = Math.random() * 2 - 1;
          s.y = Math.random() * 2 - 1;
          s.z = 1;
          continue;
        }
        const k = half / s.z;
        const x = cx + s.x * k;
        const y = cy + s.y * k;
        if (x < -10 || x > w + 10 || y < -10 || y > h + 10) continue;
        const kp = half / pz;
        const path = paths[Math.min(LEVELS - 1, Math.floor((1 - s.z) * LEVELS))];
        path.moveTo(cx + s.x * kp, cy + s.y * kp);
        path.lineTo(x + 0.01, y + 0.01);
      }
      const accentRgb = colorRef.current;
      paths.forEach((path, l) => {
        const near = (l + 0.5) / LEVELS;
        ctx.strokeStyle = `rgba(${near > 0.6 ? accentRgb : "150,190,230"},${Math.min(1, near * 1.4).toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, near * 2.2);
        ctx.stroke(path);
      });
      return !reduce || Math.abs(fx - vx) > 0.0005 || Math.abs(fy - vy) > 0.0005;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    const loop = motionLoop(draw, { target: section });
    return () => {
      loop.stop();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  /** Cliquer une carte de côté l'amène au centre ; la carte centrale ouvre le projet. */
  const onCard = (i: number, e: React.MouseEvent) => {
    if (i === active && cards[i].href) return;
    e.preventDefault();
    goTo(i);
  };
  const jumpToPillar = (p: number) => {
    const first = cards.findIndex((c) => c.pillar === p);
    if (first >= 0) goTo(first);
  };

  const current = cards[active];
  const pillarCount = cards.filter((c) => c.pillar === pillar).length;
  const indexInPillar = cards.slice(0, active + 1).filter((c) => c.pillar === pillar).length;

  return (
    <section
      ref={sectionRef}
      className="hero-scene relative isolate h-[100svh] min-h-[40rem] overflow-hidden bg-[#050707]"
      style={{ "--accent": accent.replaceAll(",", " ") } as CSSProperties}
    >
      {/* ── Fond ── */}
      <div aria-hidden className="hero-halo absolute inset-0" />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <div aria-hidden className="hero-floor" />
      <div aria-hidden className="grain pointer-events-none absolute inset-0" />

      {/* ── Scène 3D : anneaux + pile ── */}
      <div className="hero-stage depth-stage absolute inset-0" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div ref={sceneRef} className="depth-scene absolute inset-0 will-change-transform">
          <div aria-hidden className="hero-ring hero-ring-a" />
          <div aria-hidden className="hero-ring hero-ring-b" />
          {cards.map((c, i) => {
            const inner = (
              <>
                {c.gen?.kind === "ai" ? (
                  <AiCard title={c.gen.title} lines={c.gen.lines} color={pillars[c.pillar].color} />
                ) : c.gen?.kind === "dev" ? (
                  <DevCard title={c.gen.title} lines={c.gen.lines} color={pillars[c.pillar].color} />
                ) : c.gen?.kind === "design" ? (
                  <DesignCard title={c.gen.title} lines={c.gen.lines} color={pillars[c.pillar].color} />
                ) : c.image ? (
                  <SmartImage src={c.image} alt="" fill priority={i < 2} sizes="(min-width: 1024px) 52rem, 90vw" className="object-cover" style={c.position ? { objectPosition: c.position } : undefined} />
                ) : null}
                <span aria-hidden className="depth-sheen" />
                <span aria-hidden data-dim className="pointer-events-none absolute inset-0 bg-black opacity-0" />
              </>
            );
            const cls = "hero-card relative block aspect-[16/10] overflow-hidden rounded-[1.6rem] border border-white/10 bg-night";
            return (
              <div
                key={c.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                data-active={i === active ? "" : undefined}
                className="hero-card-wrap depth-card absolute opacity-0"
              >
                {c.href ? (
                  <Link href={c.href} onClick={(e) => onCard(i, e)} tabIndex={i === active ? 0 : -1} aria-label={c.title} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <div onClick={(e) => onCard(i, e)} className={cls}>
                    {inner}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fondus : le menu et le texte restent lisibles */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-[140] h-40 bg-gradient-to-b from-[#050707] via-[#050707]/80 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 z-[140] hidden w-[46%] bg-gradient-to-r from-[#050707] via-[#050707]/70 to-transparent lg:block" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[140] h-[48%] bg-gradient-to-t from-[#050707] via-[#050707]/85 to-transparent lg:hidden" />

      {/* ── Colonne éditoriale : SHADOW + pilier ── */}
      <div className="absolute inset-x-5 bottom-6 z-[160] md:inset-x-10 lg:bottom-auto lg:right-auto lg:top-1/2 lg:w-[40%] lg:-translate-y-1/2 xl:left-28 xl:w-[36%]">
        <h1 className="pointer-events-none">
          <span className="sr-only">{srTitle}</span>
          <span aria-hidden className="hero-shadow block font-brand text-[clamp(1.4rem,3.2vw,3.4rem)] font-bold uppercase leading-none tracking-[0.04em]">
            Shadow
          </span>
          <span aria-hidden className="hero-word-stage relative mt-1 block h-[0.88em] font-brand text-[clamp(2.8rem,6.6vw,7rem)] font-black uppercase leading-[0.88] tracking-[-0.02em]">
            {pillars.map((p, i) => (
              <span key={p.key} className="hero-word absolute left-0 top-0 whitespace-nowrap" data-state={i === pillar ? "in" : i === prevPillar ? "out" : "wait"}>
                {p.word}
                <span className="hero-word-dot">.</span>
              </span>
            ))}
          </span>
        </h1>
        <p key={`l-${pillar}`} className="depth-title mt-4 font-mono text-[10px] uppercase tracking-[0.4em] text-[rgb(var(--accent))] md:text-[11px]">
          {pillars[pillar]?.label}
        </p>

        {/* Onglets des trois univers */}
        <ul className="mt-6 grid grid-cols-3 gap-2 md:mt-8 lg:max-w-md">
          {pillars.map((p, i) => (
            <li key={p.key}>
              <button
                type="button"
                onClick={() => jumpToPillar(i)}
                aria-pressed={i === pillar}
                className="hero-tab group w-full text-left"
                data-active={i === pillar ? "" : undefined}
                style={{ "--tab": p.color.replaceAll(",", " ") } as CSSProperties}
              >
                <span className="block h-px w-full overflow-hidden bg-ice/15">
                  {i === pillar ? (
                    <span key={`${step}-${paused}`} className="hero-progress block h-full" data-paused={paused ? "" : undefined} />
                  ) : null}
                </span>
                <span className="mt-3 flex items-baseline gap-2 font-mono text-[10px] uppercase tracking-[0.3em]">
                  <span className="text-mist/60">{pad(i + 1)}</span>
                  <span className="hero-tab-label">{p.word}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3 md:mt-8">
          <Link href={cta.href} className="btn btn-gold !px-5 !py-3 text-sm">
            {cta.label}
            <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link href={ctaSecondary.href} className="btn btn-ghost hidden !px-5 !py-3 text-sm sm:inline-flex">
            {ctaSecondary.label}
          </Link>
        </div>
      </div>

      {/* ── Repères (HUD) ── */}
      <div className="pointer-events-none absolute inset-0 z-[160] font-mono text-[10px] uppercase tracking-[0.35em] text-mist/80">
        <div className="absolute left-5 top-24 md:left-10 md:top-28 xl:left-28" data-hero-fade>
          <span className="flex items-center gap-3 text-gold">
            <span aria-hidden className="h-px w-8 bg-gold" />
            {eyebrow}
          </span>
          <span className="mt-2 block">{location}</span>
        </div>
        <div className="absolute right-5 top-24 hidden text-right md:right-10 md:top-28 md:block" data-hero-fade>
          <span className="flex items-center justify-end gap-2">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-[rgb(var(--accent))]" />
            Dakar · <span className="tabular-nums text-ice">{clock}</span>
          </span>
          <span className="mt-2 block">GMT+0</span>
        </div>
        <div className="absolute bottom-28 right-10 hidden w-64 text-right lg:block">
          <p className="flex items-baseline justify-end gap-3">
            <span className="font-display text-3xl font-light tracking-[-0.04em] text-ice tabular-nums">{pad(indexInPillar)}</span>
            <span>/ {pad(pillarCount)}</span>
          </p>
          <p key={current?.id} className="depth-title mt-2 truncate text-ice">{current?.title}</p>
          <p className="mt-1 truncate text-mist/70">{current?.meta}</p>
        </div>
      </div>
    </section>
  );
}
