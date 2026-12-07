"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BrandMark } from "@/components/site/BrandLogo";
import { Arrow } from "@/components/site/Arrow";
import { drawPrism, mix, seg, REST, clamp01, type Pose, type PrismEls } from "./prism";

export type ExperienceCopy = {
  scroll: string;
  hero: { label: string; body: string; panel: string[]; note: string };
  notJust: { title: string[]; body: string; footnote: string };
  light: { label: string; title: string[]; pillars: { word: string; legend: string }[] };
  spec: { label: string; title: string; steps: { title: string; body: string }[]; big: string[]; legend: [string, string]; formula: string };
  reveal: { label: string; title: string; body: string; placeholder: string; inputLabel: string; dark: string; lit: string };
  worlds: { label: string; items: { word: string; legend: string }[] };
  works: { label: string; title: string; cta: string; href: string };
  final: { label: string; cta: string; href: string; wink: string[] };
};

export type ExperienceWork = { id: string; href: string; title: string; meta: string; image: string; alt: string };

/* Pose du prisme pour chaque scène, selon la progression p (0 → 1) dans la scène. */
const SCENES: Record<string, (p: number) => Pose> = {
  hero: (p) =>
    mix(
      { ...REST, x: 0.5, y: 0.6, s: 0.15, rx: -62, ry: 18, rz: -8 },
      { ...REST, x: 0.5, y: 0.5, s: 0.27, rx: -10, ry: 40, rz: 0 },
      seg(p, 0, 1),
    ),
  notjust: (p) => ({ ...REST, x: 0.5, y: 0.5, s: 0.27 + seg(p, 0, 1) * 0.04, rx: -10 + p * 6, ry: 40 + p * 320, rz: Math.sin(p * Math.PI) * 8 }),
  light: (p) => ({
    ...REST,
    x: 0.42,
    y: 0.6,
    s: 0.19,
    rx: -8,
    ry: 360 + 30 - seg(p, 0, 0.3) * 30,
    rz: 0,
    beam: seg(p, 0.08, 0.35),
    split: seg(p, 0.35, 0.85),
  }),
  spec: (p) => ({
    ...REST,
    x: 0.62,
    y: 0.5,
    s: 0.26,
    rx: -14 - seg(p, 0, 0.3) * 6,
    ry: 30 + p * 90,
    rz: 0,
    wire: seg(p, 0, 0.25),
  }),
  hidden: () => ({ ...REST, s: 0.18, o: 0 }),
  final: (p) => ({ ...REST, x: 0.5, y: 0.5, s: 0.2 + seg(p, 0, 1) * 0.03, rx: -16, ry: 35 + p * 50, rz: 0, beam: 0, split: 0, o: seg(p, 0, 0.35) }),
};

export function Experience({ copy, works }: { copy: ExperienceCopy; works: ExperienceWork[] }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [idea, setIdea] = useState("");
  const [lit, setLit] = useState(false);

  useEffect(() => {
    const wrap = root.current;
    const s = svg.current;
    if (!wrap || !s) return;
    const q = <T extends Element>(sel: string) => s.querySelector(sel) as T;
    const els: PrismEls = {
      root: q("[data-prism]"),
      faces: Array.from(s.querySelectorAll<SVGPathElement>("[data-face]")),
      edges: q("[data-edges]"),
      hidden: q("[data-hidden]"),
      rings: q("[data-rings]"),
      glow: q("[data-glow]"),
      beamIn: q("[data-beam-in]"),
      beams: Array.from(s.querySelectorAll<SVGPathElement>("[data-beam]")),
    };
    const scenes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-scene]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    const measure = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      s.setAttribute("viewBox", `0 0 ${w} ${h}`);
      // Pistes horizontales : distance à parcourir
      wrap.querySelectorAll<HTMLElement>("[data-track]").forEach((t) => {
        const host = t.closest<HTMLElement>("[data-scene]");
        host?.style.setProperty("--shift", String(Math.max(0, t.scrollWidth - w)));
      });
    };
    measure();

    let raf = 0;
    let last = performance.now();
    let current: Pose = REST;
    const lastP = new WeakMap<HTMLElement, number>();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(100, now - last);
      last = now;
      let target: Pose | null = null;
      for (const sc of scenes) {
        const r = sc.getBoundingClientRect();
        const span = Math.max(1, r.height - h);
        const p = reduce ? 1 : clamp01(-r.top / span);
        // N'écrit --p que s'il change : évite de recalculer les styles de toute la page à chaque image
        if (Math.abs((lastP.get(sc) ?? -1) - p) > 0.0004) {
          lastP.set(sc, p);
          sc.style.setProperty("--p", p.toFixed(4));
          const steps = Number(sc.dataset.steps || 0);
          if (steps) sc.dataset.step = String(Math.min(steps - 1, Math.floor(p * steps)));
        }
        // Mots monumentaux : le mot actif est celui qui occupe le centre de l'écran
        if (sc.dataset.stepsBy === "track" && r.top < h && r.bottom > 0) {
          let best = 0;
          let dist = Infinity;
          sc.querySelectorAll<HTMLElement>("[data-word]").forEach((el, i) => {
            const b = el.getBoundingClientRect();
            const d = Math.abs(b.left + b.width / 2 - w / 2);
            if (d < dist) {
              dist = d;
              best = i;
            }
          });
          if (sc.dataset.step !== String(best)) sc.dataset.step = String(best);
        }
        if (!target && r.top <= h * 0.5 && r.bottom > h * 0.5) {
          const fn = SCENES[sc.dataset.scene || "hidden"] ?? SCENES.hidden;
          target = fn(p);
        }
      }
      // Lissage indépendant de la cadence : le prisme rattrape la pose cible en ~0,3 s
      const k = reduce ? 1 : 1 - Math.exp(-dt / 110);
      current = mix(current, target ?? SCENES.hidden(0), k);
      drawPrism(els, current, w, h);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, []);

  const words = (text: string) => {
    const list = text.split(" ");
    return list.map((word, i) => (
      <span key={i} className="xp-word" style={{ "--i": i, "--n": list.length } as CSSProperties}>
        {word}{" "}
      </span>
    ));
  };

  return (
    <div ref={root} className="xp" data-depth="off">
      {/* ── Scène fixe : le prisme suit toute la page ── */}
      <div className="xp-stage" aria-hidden>
        <svg ref={svg} className="h-full w-full" preserveAspectRatio="none">
          <defs>
            <radialGradient id="xp-glow">
              <stop offset="0" stopColor="#2f6f78" stopOpacity="0.55" />
              <stop offset="1" stopColor="#090c0d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g data-prism>
            <circle data-glow fill="url(#xp-glow)" />
            <path data-beam-in className="xp-beam" stroke="#f5f7fa" strokeWidth="2.5" pathLength={1} />
            <path data-beam className="xp-beam" stroke="#5fb3ba" strokeWidth="3" pathLength={1} />
            <path data-beam className="xp-beam" stroke="#e5c700" strokeWidth="3" pathLength={1} />
            <path data-beam className="xp-beam" stroke="#f5f7fa" strokeWidth="3" pathLength={1} />
            <g data-rings fill="none" stroke="#e5c700" strokeOpacity="0.5" strokeWidth="0.6" vectorEffect="non-scaling-stroke">
              <circle r="128" strokeDasharray="2 5" vectorEffect="non-scaling-stroke" />
              <circle r="100" vectorEffect="non-scaling-stroke" strokeOpacity="0.35" />
              <path d="M-190 0H190M0 -190V190" strokeDasharray="1 6" vectorEffect="non-scaling-stroke" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <circle key={a} r="3" cx={(128 * Math.cos((a * Math.PI) / 180)).toFixed(2)} cy={(128 * Math.sin((a * Math.PI) / 180)).toFixed(2)} fill="#e5c700" stroke="none" />
              ))}
            </g>
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} data-face stroke="none" />
            ))}
            <path data-hidden fill="none" stroke="#e5c700" strokeWidth="1" strokeDasharray="4 5" />
            <path data-edges fill="none" stroke="#f2d84a" strokeWidth="1.2" strokeLinejoin="round" />
          </g>
        </svg>
      </div>

      {/* ── 1 · Ouverture : le nom monumental sur le plan de travail ── */}
      <section data-scene="hero" className="xp-scene h-[220vh]">
        <div className="xp-sticky xp-decor" aria-hidden>
          <div className="xp-mat">
            <div className="xp-ruler">
              {Array.from({ length: 19 }, (_, i) => (
                <span key={i}>{i * 10}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="xp-sticky">
          <div className="xp-grid relative h-full pt-[calc(var(--site-header,4.5rem)+2vh)]">
            <div className="xp-hero-title" style={{ gridColumn: "1 / span 11" }}>
              <p className="xp-label">{copy.hero.label}</p>
              <h1 className="xp-mega">SHADOW</h1>
            </div>
            <p className="xp-hero-body self-center text-ice" style={{ gridColumn: "12 / span 5" }}>
              {copy.hero.body}
            </p>
            <div className="xp-panel" style={{ gridColumn: "1 / span 4" }}>
              <p className="font-display text-[clamp(1rem,1.5vw,1.35rem)] font-medium uppercase leading-[1.05]">
                {copy.hero.panel.map((l) => (
                  <span key={l} className="block">{l}</span>
                ))}
              </p>
              <span className="my-4 block border-t border-dashed border-mist/30" />
              <p className="text-right text-xs leading-relaxed text-mist">{copy.hero.note}</p>
            </div>
          </div>
          <p className="xp-scroll"><span aria-hidden>↓</span> {copy.scroll}</p>
        </div>
      </section>

      {/* ── 2 · Pas juste un studio ── */}
      <section data-scene="notjust" className="xp-scene h-[260vh]">
        <div className="xp-sticky">
          <div className="xp-grid h-full items-center">
            <h2 className="xp-h2 xp-fade-in" style={{ gridColumn: "1 / span 4" }}>
              {copy.notJust.title.map((l) => (
                <span key={l} className="block">{l}</span>
              ))}
            </h2>
            <p className="xp-lead" style={{ gridColumn: "12 / span 5" }}>
              {words(copy.notJust.body)}
            </p>
          </div>
          <p className="xp-footnote">{copy.notJust.footnote}</p>
        </div>
      </section>

      {/* ── 3 · De l'ombre à la lumière : le prisme divise la lumière en trois univers ── */}
      <section data-scene="light" className="xp-scene h-[320vh]">
        <div className="xp-sticky">
          <div className="xp-grid h-full">
            <div className="pt-[calc(var(--site-header,4.5rem)+3vh)] text-center" style={{ gridColumn: "1 / -1" }}>
              <p className="xp-label justify-center">{copy.light.label}</p>
              <h2 className="xp-display mt-3">
                <span className="block text-ice/25">{copy.light.title[0]}</span>
                <span className="xp-lit block">{copy.light.title[1]}</span>
              </h2>
            </div>
          </div>
          <ul className="xp-beams">
            {copy.light.pillars.map((pl, i) => (
              <li key={pl.word} style={{ top: `${30 + i * 20}%`, "--d": i } as CSSProperties}>
                <span className={`font-brand text-[clamp(1.3rem,2.6vw,2.6rem)] font-black tracking-[0.3em] ${pl.word === "DESIGN" ? "text-gold" : "text-ice"}`}>{pl.word}</span>
                <span className="xp-legend">{pl.legend}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 4 · Fiche technique : le prisme en plan, la méthode en cotes ── */}
      <section data-scene="spec" data-steps={copy.spec.steps.length} className="xp-scene h-[360vh]">
        <div className="xp-sticky xp-decor" aria-hidden>
          <div className="xp-blueprint" />
        </div>
        <div className="xp-sticky">
          <div className="xp-grid relative h-full">
            <div className="self-start pt-[calc(var(--site-header,4.5rem)+3vh)]" style={{ gridColumn: "1 / span 5" }}>
              <p className="xp-label">{copy.spec.label}</p>
              <h2 className="mt-3 font-display text-[clamp(1.4rem,2.4vw,2.3rem)] font-medium uppercase leading-[0.95]">{copy.spec.title}</h2>
              <ol className="mt-8 space-y-4">
                {copy.spec.steps.map((st, i) => (
                  <li key={st.title} data-step-index={i} className="xp-step">
                    <span className="font-mono text-[0.7rem] text-gold">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="font-display text-base font-medium uppercase">{st.title}</p>
                      <p className="xp-step-body text-sm leading-relaxed text-mist">{st.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="self-end pb-[6vh]" style={{ gridColumn: "1 / span 6" }}>
              <p className="font-display text-[clamp(1.6rem,3vw,3rem)] font-medium uppercase leading-[0.95]">
                <span className="text-ice/40">{copy.spec.big[0]}</span> {copy.spec.big[1]}
              </p>
            </div>
            <div className="self-end pb-[6vh] text-right" style={{ gridColumn: "11 / span 6" }}>
              <p className="xp-legend">{copy.spec.legend[0]}</p>
              <p className="xp-legend text-mist/60">{copy.spec.legend[1]}</p>
              <p className="mt-3 font-mono text-[clamp(1rem,1.6vw,1.5rem)] text-ice">{copy.spec.formula}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 5 · Le révélateur : l'idée passe de l'ombre à la lumière ── */}
      <section data-scene="hidden" className="xp-scene relative min-h-screen py-[14vh]" data-lit={lit ? "on" : "off"}>
        <div className="xp-grid">
          <div className="text-center" style={{ gridColumn: "1 / -1" }}>
            <p className="xp-label justify-center">{copy.reveal.label}</p>
            <h2 className="mt-3 font-display text-[clamp(1.6rem,3.4vw,3.2rem)] font-medium uppercase leading-[0.95]">{copy.reveal.title}</h2>
            <p className="mx-auto mt-4 max-w-xl text-mist">{copy.reveal.body}</p>
          </div>
          <div className="mt-[8vh]" style={{ gridColumn: "1 / -1" }}>
            <p className="xp-revealed" aria-live="polite">{idea.trim() || copy.reveal.placeholder}</p>
          </div>
          <div className="mx-auto mt-[6vh] flex w-full max-w-xl flex-col gap-3 sm:flex-row" style={{ gridColumn: "1 / -1" }}>
            <label className="sr-only" htmlFor="xp-idea">{copy.reveal.inputLabel}</label>
            <input
              id="xp-idea"
              value={idea}
              maxLength={36}
              onChange={(e) => setIdea(e.target.value)}
              placeholder={copy.reveal.placeholder}
              className="flex-1 rounded-full border border-line bg-deep/60 px-5 py-3 font-mono text-sm uppercase tracking-wider text-ice placeholder:text-mist/50 focus:border-gold focus:outline-none"
            />
            <button type="button" onClick={() => setLit((v) => !v)} aria-pressed={lit} className="xp-toggle">
              <span data-on={!lit}>{copy.reveal.dark}</span>
              <span data-on={lit}>{copy.reveal.lit}</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── 6 · Trois univers, en mots monumentaux ── */}
      <section data-scene="hidden" data-steps-by="track" data-step="0" className="xp-scene h-[300vh]">
        <div className="xp-sticky flex flex-col justify-center">
          <p className="xp-label px-[var(--site-padding-x)]">{copy.worlds.label}</p>
          <div data-track className="xp-track mt-4">
            {copy.worlds.items.map((it, i) => (
              <span key={it.word} data-word data-step-index={i} className="xp-giant">{it.word}</span>
            ))}
          </div>
          <ul className="relative mt-6 h-6 px-[var(--site-padding-x)]">
            {copy.worlds.items.map((it, i) => (
              <li key={it.word} data-step-index={i} className="xp-world-legend xp-legend absolute">
                {it.legend}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── 7 · Réalisations, en tirages de viseur ── */}
      {works.length > 0 && (
        <section data-scene="hidden" className="xp-scene h-[300vh]">
          <div className="xp-sticky flex flex-col justify-center">
            <div className="flex items-end justify-between px-[var(--site-padding-x)]">
              <div>
                <p className="xp-label">{copy.works.label}</p>
                <h2 className="mt-2 font-display text-[clamp(1.4rem,2.6vw,2.4rem)] font-medium uppercase leading-[0.95]">{copy.works.title}</h2>
              </div>
              <Link href={copy.works.href} className="xp-pill">
                {copy.works.cta} <Arrow className="size-3.5" />
              </Link>
            </div>
            <div data-track className="xp-track mt-8 gap-[2vw] px-[var(--site-padding-x)]">
              {works.map((wk, i) => (
                <Link key={wk.id} href={wk.href} className="xp-frame group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={wk.image} alt={wk.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  <span className="xp-frame-dot" aria-hidden />
                  <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                    <span className="font-display text-lg font-medium uppercase leading-none">{wk.title}</span>
                    <span className="xp-legend shrink-0">{String(i + 1).padStart(2, "0")} · {wk.meta}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 8 · Finale : le nom, la lumière, la signature ── */}
      <section data-scene="final" className="xp-scene h-[200vh]">
        <div className="xp-sticky grid place-items-center">
          <div className="relative z-10 text-center">
            <p className="xp-label justify-center">{copy.final.label}</p>
            <p className="xp-mega mt-2">SH<span className="text-gold">A</span>DOW</p>
            <Link href={copy.final.href} className="xp-pill mx-auto mt-8">
              {copy.final.cta} <Arrow className="size-3.5" />
            </Link>
          </div>
          <div className="xp-wink">
            <BrandMark className="w-10" />
            <p className="font-display text-[clamp(1rem,1.8vw,1.6rem)] font-medium uppercase leading-[1.05]">
              <span className="block">{copy.final.wink[0]}</span>
              <span className="block text-ice/45">{copy.final.wink[1]}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
