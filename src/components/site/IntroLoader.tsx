"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "./BrandLogo";

const HOLD_MS = 1700;
const FADE_MS = 700;

/**
 * Écran d'ouverture : la marque sur fond nuit, puis fondu vers le site.
 * À chaque chargement complet de page (pas lors des navigations internes, le layout restant monté) ;
 * masqué sans JavaScript et en mouvement réduit.
 */
export function IntroLoader({ name }: { name: string }) {
  const [phase, setPhase] = useState<"show" | "leave" | "gone">("show");

  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone");
      return;
    }
    root.classList.add("intro-lock");
    const t1 = window.setTimeout(() => setPhase("leave"), HOLD_MS);
    const t2 = window.setTimeout(() => {
      setPhase("gone");
      root.classList.remove("intro-lock");
    }, HOLD_MS + FADE_MS);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      root.classList.remove("intro-lock");
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div aria-hidden className="intro-loader" data-phase={phase} onClick={() => setPhase("leave")}>
      <div className="flex flex-col items-center gap-8">
        <div className="intro-mark">
          <BrandLogo tagline title={name} className="h-20 w-auto md:h-28" />
        </div>
        <span className="intro-bar" />
      </div>
    </div>
  );
}
