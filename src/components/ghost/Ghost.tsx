"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from "react";
import { BrandLogo } from "@/components/site/BrandLogo";
import { Arrow } from "@/components/site/Arrow";
import type { GhostCopy } from "@/i18n/ghost";
import { GhostSound } from "./GhostSound";

/**
 * GHOST 001 — l'expérience d'accueil.
 * Principe repris d'oryzo.ai : des scènes épinglées dont la progression (--p, de 0 à 1) suit le défilement,
 * et un plan vidéo qui avance image par image avec le doigt ou la molette.
 * Les vidéos sont des copies allégées (public/ghost) des plans du film ; les sources ne sont jamais modifiées.
 * Le logo n'est jamais redessiné : seul le composant officiel BrandLogo (tracé du fichier source) est utilisé.
 */

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

function useGhostScroll(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const wrap = root.current;
    if (!wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const scenes = Array.from(wrap.querySelectorAll<HTMLElement>("[data-scene]"));
    const videos = Array.from(wrap.querySelectorAll<HTMLVideoElement>("video[data-src]"));
    let h = window.innerHeight;

    const measure = () => {
      h = window.innerHeight;
      wrap.querySelectorAll<HTMLElement>("[data-track]").forEach((t) => {
        const host = t.closest<HTMLElement>("[data-scene]");
        host?.style.setProperty("--shift", String(Math.max(0, t.scrollWidth - window.innerWidth)));
      });
    };
    measure();

    // Chargement paresseux : la vidéo n'est demandée qu'à l'approche de sa scène (jamais en mouvement réduit).
    const io = reduce
      ? null
      : new IntersectionObserver(
          (entries) => {
            entries.forEach((e) => {
              if (!e.isIntersecting) return;
              const v = e.target as HTMLVideoElement;
              io?.unobserve(v);
              const small = window.matchMedia("(max-width: 767px)").matches;
              v.src = (small ? v.dataset.srcM : v.dataset.src) ?? "";
              v.load();
            });
          },
          { rootMargin: "150% 0px" },
        );
    videos.forEach((v) => io?.observe(v));

    // Voix off : « vo1@0.05 vo6@0.62 » = réplique déclenchée quand la scène franchit cette progression
    const cues = scenes.flatMap((sc) =>
      (sc.dataset.vo ?? "").split(" ").filter(Boolean).map((c) => {
        const [id, at] = c.split("@");
        return { sc, id, at: Number(at ?? 0.05), fired: false };
      }),
    );
    const inView = (sc: HTMLElement) => {
      const r = sc.getBoundingClientRect();
      return r.top < h * 0.5 && r.bottom > h * 0.5;
    };
    const onSoundOn = () => {
      // Le son vient d'être activé : on rejoue la dernière réplique atteinte dans la scène à l'écran
      const here = cues.filter((c) => inView(c.sc) && (pOf.get(c.sc) ?? 0) >= c.at);
      const last = here[here.length - 1];
      if (last) window.dispatchEvent(new CustomEvent("ghost:vo", { detail: last.id }));
    };
    window.addEventListener("ghost:sound-on", onSoundOn);
    const pOf = new Map<HTMLElement, number>();
    const smooth = new Map<HTMLVideoElement, number>();
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(100, now - last);
      last = now;
      for (const sc of scenes) {
        const r = sc.getBoundingClientRect();
        const p = reduce ? 1 : clamp01(-r.top / Math.max(1, r.height - h));
        if (Math.abs((pOf.get(sc) ?? -1) - p) > 0.0004) {
          pOf.set(sc, p);
          sc.style.setProperty("--p", p.toFixed(4));
          const steps = Number(sc.dataset.steps || 0);
          sc.toggleAttribute("data-late", p > 0.86);
          for (const c of cues) {
            if (c.sc !== sc) continue;
            if (!c.fired && p >= c.at && p < Math.min(1, c.at + 0.5) && inView(sc)) {
              c.fired = true;
              window.dispatchEvent(new CustomEvent("ghost:vo", { detail: c.id }));
            } else if (c.fired && p < c.at - 0.04) c.fired = false;
          }
          if (steps) sc.dataset.step = String(Math.min(steps - 1, Math.floor(p * steps * 0.999)));
        }
        if (r.bottom < -h || r.top > h * 2) continue;
        // Vidéo pilotée au défilement, lissée sans dépendre de la fréquence d'images
        sc.querySelectorAll<HTMLVideoElement>("video[data-src]").forEach((v) => {
          if (!v.duration || v.readyState < 1) return;
          const [a, b] = (v.dataset.range ?? "0 1").split(" ").map(Number);
          const target = clamp01((p - a) / (b - a)) * (v.duration - 0.05);
          const cur = smooth.get(v) ?? target;
          const next = cur + (target - cur) * (1 - Math.exp(-dt / 90));
          smooth.set(v, next);
          if (!v.seeking && Math.abs(v.currentTime - next) > 0.02) v.currentTime = next;
        });
      }
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("ghost:sound-on", onSoundOn);
    };
  }, [root]);
}

function ScrubVideo({ name, range, className }: { name: string; range?: string; className?: string }) {
  return (
    <video
      className={`gh-video ${className ?? ""}`}
      data-src={`/ghost/${name}.mp4`}
      data-src-m={`/ghost/${name}-m.mp4`}
      data-range={range}
      poster={`/ghost/${name}.jpg`}
      muted
      playsInline
      preload="none"
      aria-hidden
    />
  );
}

function Scene({ id, vh, steps, chapter, children, label, vo }: { id: string; vh: number; steps?: number; chapter?: [string, string]; children: ReactNode; label?: string; vo?: string }) {
  return (
    <section
      className="gh-scene"
      data-scene={id}
      data-steps={steps}
      data-vo={vo}
      data-chapter={chapter?.[0]}
      data-chapter-title={chapter?.[1]}
      aria-label={label}
      style={{ height: `${vh}vh` }}
    >
      <div className="gh-sticky">{children}</div>
    </section>
  );
}

export function GhostOpening({ copy }: { copy: GhostCopy }) {
  const root = useRef<HTMLDivElement>(null);
  useGhostScroll(root);
  const c = copy;
  return (
    <div ref={root} className="gh" data-depth="off">
      <GhostSound
        labels={{ on: c.sound.on, off: c.sound.off, hint: c.sound.hint }}
        lines={c.sound.lines.map((text, i) => ({ id: `vo${i + 1}`, src: `/ghost/audio/vo${i + 1}.m4a`, text }))}
      />
      {/* 01 — L'éveil : les yeux s'allument au défilement */}
      <Scene id="awaken" vh={320} vo="vo1@0" chapter={["01", c.chapters.awaken]} label={`${c.awaken.title} ${c.awaken.number}`}>
        <ScrubVideo name="awaken" />
        <div className="gh-shade" aria-hidden />
        <p className="gh-label gh-awaken-label">{c.awaken.label}</p>
        <div className="gh-awaken-title">
          {/* Titre d'affiche, pas le h1 : le h1 de la page reste celui des trois univers (référencement) */}
          <p className="gh-mega">
            <span>{c.awaken.title}</span> <span className="gh-num">{c.awaken.number}</span>
          </p>
          <p className="gh-role">{c.awaken.role}</p>
          <p className="gh-lead gh-awaken-body">{c.awaken.body}</p>
        </div>
        <p className="gh-scroll" aria-hidden>
          <span className="gh-scroll-line" />
          {c.scroll}
        </p>
      </Scene>

      {/* 02 — Le masque Origin : travelling arrière depuis les yeux */}
      <Scene id="mask" vh={300} steps={3} label={c.mask.label}>
        <div className="gh-mask" aria-hidden>
          <img src="/ghost/mask.jpg" alt="" loading="lazy" decoding="async" />
          <span className="gh-scan" />
        </div>
        <div className="gh-shade gh-shade-side" aria-hidden />
        <div className="gh-mask-copy">
          <p className="gh-label">{c.mask.label}</p>
          <p className="gh-lines">
            {c.mask.lines.map((l, i) => (
              <span key={l} data-step-index={i}>
                {l}
              </span>
            ))}
          </p>
        </div>
        <ul className="gh-specs">
          {c.mask.specs.map((s, i) => (
            <li key={s.name} data-step-index={i}>
              <span className="gh-spec-name">{s.name}</span>
              <span className="gh-spec-detail">{s.detail}</span>
            </li>
          ))}
        </ul>
      </Scene>

      {/* 03 — Le récit : la révélation puis la création */}
      <Scene id="reveal" vh={240} vo="vo2@0.1" chapter={["02", c.chapters.story]} label={c.reveal.label}>
        <ScrubVideo name="reveal" className="gh-video-band" />
        <div className="gh-shade gh-shade-low" aria-hidden />
        <div className="gh-caption">
          <p className="gh-label">{c.reveal.label}</p>
          <h2 className="gh-h2">{c.reveal.title}</h2>
          <p className="gh-lead">{c.reveal.body}</p>
        </div>
      </Scene>

      <Scene id="creation" vh={240} vo="vo3@0.05" label={c.creation.label}>
        <ScrubVideo name="creation" className="gh-video-top" />
        <div className="gh-shade gh-shade-low" aria-hidden />
        <div className="gh-caption gh-caption-right">
          <p className="gh-label">{c.creation.label}</p>
          <h2 className="gh-h2">{c.creation.title}</h2>
          <p className="gh-lead">{c.creation.body}</p>
        </div>
      </Scene>

      {/* 04 — Le protecteur : la ville, et les trois verbes qui défilent */}
      <Scene id="protector" vh={360} vo="vo4@0.12" steps={3} chapter={["03", c.chapters.protector]} label={c.protector.label}>
        <ScrubVideo name="protector" />
        <div className="gh-shade gh-shade-low" aria-hidden />
        <p className="gh-label gh-protector-label">{c.protector.label}</p>
        <div className="gh-track" data-track aria-hidden>
          {c.protector.words.map((w, i) => (
            <span key={w} className="gh-giant" data-step-index={i}>
              {w}
            </span>
          ))}
        </div>
        <p className="sr-only">{c.protector.words.join(". ")}.</p>
        <p className="gh-lead gh-protector-body">{c.protector.body}</p>
      </Scene>

      {/* 05 — Les collections */}
      <section className="gh-collections" data-chapter="04" data-chapter-title={c.chapters.collections}>
        <div className="gh-collections-inner">
          <p className="gh-label">{c.collections.label}</p>
          <h2 className="gh-h2 mt-6">{c.collections.title}</h2>
          <p className="gh-lead mt-5 max-w-2xl">{c.collections.body}</p>
          <div className="gh-cards">
            {[c.collections.physical, c.collections.digital].map((col, i) => (
              <article key={col.title} className="gh-card" style={{ "--i": i } as CSSProperties}>
                <header className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl font-semibold md:text-3xl">{col.title}</h3>
                  <span className="gh-pill">{col.tag}</span>
                </header>
                <ul className="mt-8 space-y-4">
                  {col.items.map((it, k) => (
                    <li key={it} className="gh-card-item">
                      <span className="font-mono text-xs text-mist">{String(k + 1).padStart(2, "0")}</span>
                      {it}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
          <div className="gh-sheets">
            {c.collections.sheets.map((sh) => (
              <figure key={sh.src} className="gh-sheet">
                <img src={sh.src} alt={sh.alt} width={1536} height={1024} loading="lazy" decoding="async" />
                <figcaption>{sh.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export function GhostFinale({ copy, chapter, ctaHref, secondaryHref }: { copy: GhostCopy; chapter: string; ctaHref: string; secondaryHref: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGhostScroll(root);
  return (
    <div ref={root} className="gh" data-depth="off">
      <Scene id="finale" vh={340} vo="vo5@0.08 vo6@0.62" chapter={[chapter, copy.chapters.finale]} label="Shadow">
        <ScrubVideo name="origin" range="0 0.62" />
        <div className="gh-shade gh-shade-low" aria-hidden />
        <div className="gh-black" aria-hidden />
        <div className="gh-final">
          <div className="gh-logo">
            <BrandLogo className="w-full" title="Shadow" />
            <span className="gh-sweep" aria-hidden>
              <BrandLogo className="w-full" />
            </span>
          </div>
          <p className="gh-signature">{copy.finale.signature}</p>
          <div className="gh-ctas">
            <Link href={ctaHref} className="btn btn-gold">
              {copy.finale.cta}
              <Arrow />
            </Link>
            <Link href={secondaryHref} className="btn btn-ghost">
              {copy.finale.secondary}
            </Link>
          </div>
        </div>
      </Scene>
    </div>
  );
}
