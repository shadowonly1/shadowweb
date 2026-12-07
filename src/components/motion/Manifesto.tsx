"use client";

import { useEffect, useRef } from "react";
import { BrandLogo } from "@/components/site/BrandLogo";
import { motionLoop } from "./loop";

/**
 * Manifeste : chaque phrase sort de l'ombre lorsqu'elle traverse le centre de l'écran,
 * puis y retourne doucement. Les mots DESIGN / DEV / AI prennent la couleur de leur univers.
 */
const HIGHLIGHT: Record<string, string> = { DESIGN: "#e5c700", DEV: "#5fb3ba", AI: "#ecf2f0" };

function renderLine(line: string) {
  return line.split(/(\bDESIGN\b|\bDEV\b|\bAI\b)/).map((part, i) =>
    HIGHLIGHT[part] ? (
      <span key={i} className="font-brand font-bold" style={{ color: HIGHLIGHT[part] }}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function Manifesto({ label, lines, we, signature }: { label: string; lines: string[]; we: string; signature: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>("[data-line]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((el) => (el.style.opacity = "1"));
      return;
    }
    // Ne dépend que du défilement : une image par défilement, rien quand la page est immobile
    const tick = () => {
      const vh = window.innerHeight;
      for (const el of els) {
        const b = el.getBoundingClientRect();
        const d = Math.abs(b.top + b.height / 2 - vh * 0.5) / (vh * 0.5);
        const t = Math.max(0, 1 - d);
        el.style.opacity = (0.12 + 0.88 * t * t * (3 - 2 * t)).toFixed(3);
        el.style.filter = `blur(${((1 - t) * 3).toFixed(2)}px)`;
        el.style.transform = `translateX(${((1 - t) * -18).toFixed(1)}px)`;
      }
      return false;
    };
    const loop = motionLoop(tick, { target: root, wakeOn: ["scroll", "resize"] });
    return () => loop.stop();
  }, []);

  return (
    <section className="relative overflow-hidden bg-[#050707] py-28 md:py-40" data-depth="off" aria-labelledby="manifesto-title">
      <div aria-hidden className="grid-lines absolute inset-0 opacity-40" />
      <div ref={ref} className="relative mx-auto max-w-5xl px-5 md:px-8">
        <h2 id="manifesto-title" className="eyebrow">
          {label}
        </h2>
        <ol className="mt-14 space-y-10 md:space-y-14">
          {lines.map((line, i) => (
            <li key={i} data-line className="grid grid-cols-[2.5rem_1fr] items-baseline gap-4 will-change-[opacity,filter] md:grid-cols-[4rem_1fr]" style={{ opacity: 0.12 }}>
              <span className="font-mono text-xs text-gold/70">{String(i + 1).padStart(2, "0")}</span>
              <p className="font-display text-2xl font-medium leading-[1.2] tracking-[-0.02em] text-ice md:text-5xl">{renderLine(line)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-24 flex flex-col items-start gap-8 md:mt-32">
          <p className="font-brand text-4xl font-black uppercase tracking-[0.02em] text-ice md:text-7xl">{we}</p>
          <BrandLogo tagline title={signature} className="h-16 w-auto md:h-24" />
        </div>
      </div>
    </section>
  );
}
