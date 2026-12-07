"use client";

import { useEffect, useRef } from "react";
import { motionLoop } from "@/components/motion/loop";

/**
 * L'ombre, partout : un voile sombre recouvre le site et une « lampe » suit le curseur pour révéler
 * ce qui se trouve dessous. Sur écran tactile ou en mouvement réduit, seul un vignettage fixe subsiste.
 */
export function Darkness() {
  const ref = useRef<HTMLDivElement>(null);
  const lampRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const lamp = lampRef.current;
    if (!el || !lamp) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    el.dataset.lantern = "on";
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
    };
    // La lampe ne se redessine que pendant qu'elle rattrape le curseur
    const tick = () => {
      cx += (x - cx) * 0.14;
      cy += (y - cy) * 0.14;
      const settled = Math.abs(x - cx) < 0.3 && Math.abs(y - cy) < 0.3;
      if (settled) {
        cx = x;
        cy = y;
      }
      lamp.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      return !settled;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const loop = motionLoop(tick, { wakeOn: ["pointermove"] });
    return () => {
      loop.stop();
      window.removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="darkness">
      <div ref={lampRef} className="darkness-lamp" />
    </div>
  );
}
