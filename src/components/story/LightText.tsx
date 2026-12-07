"use client";

import { useEffect, useRef } from "react";
import { motionLoop } from "@/components/motion/loop";

/**
 * Texte qui sort de l'ombre : chaque mot s'allume à mesure que le paragraphe traverse l'écran.
 * Les mots entourés de *astérisques* s'allument en jaune.
 */
export function LightText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }
    // Ne dépend que du défilement : une image par défilement, rien quand la page est immobile
    const tick = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 quand le haut du texte arrive à 85 % de l'écran, 1 quand le bas atteint 45 %
      const p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const lit = p * (words.length + 4);
      words.forEach((w, i) => {
        const t = Math.max(0, Math.min(1, lit - i));
        w.style.opacity = (0.1 + 0.9 * t).toFixed(3);
        w.style.textShadow = t > 0.2 && t < 1 ? `0 0 ${(18 * (1 - t)).toFixed(1)}px rgba(229,199,0,${(0.6 * (1 - t)).toFixed(2)})` : "none";
      });
      return false;
    };
    const loop = motionLoop(tick, { target: el, wakeOn: ["scroll", "resize"] });
    return () => loop.stop();
  }, [text]);

  const tokens = text.split(/\s+/);
  return (
    <p ref={ref} className={className}>
      {tokens.map((tok, i) => {
        const gold = /^\*.*\*[.,;:!?]?$/.test(tok);
        const clean = tok.replace(/\*/g, "");
        return (
          <span key={i} data-w className={gold ? "text-gold" : undefined} style={{ opacity: 0.1 }}>
            {clean}
            {i < tokens.length - 1 ? " " : ""}
          </span>
        );
      })}
    </p>
  );
}
