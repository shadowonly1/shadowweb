"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { motionLoop } from "./loop";

/**
 * Profondeur immersive globale : chaque bloc de premier niveau de la page se comporte comme une carte de la pile 3D.
 * - en entrant par le bas, il arrive incliné (bord inférieur vers soi) et reculé en Z ;
 * - en sortant par le haut, il bascule en arrière et s'éloigne.
 * Les sections déjà pilotées en 3D (.depth-stack) et celles marquées data-depth="off" sont ignorées.
 * Désactivé si prefers-reduced-motion. Pas de flou : flouter des sections entières pendant le défilement est trop coûteux.
 */
export function ImmersiveDepth() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.querySelector<HTMLElement>("#main > .page-enter") ?? document.getElementById("main");
    if (!root) return;

    const blocks = Array.from(root.children).filter(
      (el): el is HTMLElement => el instanceof HTMLElement && !el.matches(".depth-stack, [data-depth='off'], script"),
    );
    if (!blocks.length) return;
    blocks.forEach((el) => el.classList.add("depth-block"));

    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (t: number) => t * t * (3 - 2 * t);

    // Ne dépend que du défilement : une image par défilement, rien quand la page est immobile
    const render = () => {
      const vh = window.innerHeight;
      for (const el of blocks) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
        const enter = ease(clamp((r.top - vh * 0.35) / (vh * 0.6)));
        const exit = ease(clamp((vh * 0.6 - r.bottom) / (vh * 0.6)));
        if (enter < 0.001 && exit < 0.001) {
          if (el.style.transform) {
            el.style.transform = "";
            el.style.filter = "";
            el.style.opacity = "";
          }
          continue;
        }
        const rot = enter * 32 - exit * 28;
        const z = -(enter * 420 + exit * 380);
        const y = enter * 90 - exit * 60;
        el.style.transformOrigin = enter > 0 ? "50% 0%" : "50% 100%";
        el.style.transform = `perspective(1400px) translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rot.toFixed(2)}deg)`;
        el.style.opacity = (1 - enter * 0.7 - exit * 0.65).toFixed(3);
      }
      return false;
    };
    const loop = motionLoop(render, { wakeOn: ["scroll", "resize", "load"] });

    return () => {
      loop.stop();
      blocks.forEach((el) => {
        el.classList.remove("depth-block");
        el.style.transform = "";
        el.style.filter = "";
        el.style.opacity = "";
        el.style.transformOrigin = "";
      });
    };
  }, [pathname]);

  return null;
}
