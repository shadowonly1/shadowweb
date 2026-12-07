"use client";

import { useEffect, useRef, type ElementType, type ReactNode, type ComponentPropsWithoutRef } from "react";
import { loadGsap } from "./loadGsap";

type RevealProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  delay?: number;
  /** Anime les enfants marqués data-reveal-item en cascade */
  stagger?: number;
  y?: number;
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

/** Révélation progressive au défilement (GSAP chargé en différé ; respecte prefers-reduced-motion). */
export function Reveal<T extends ElementType = "div">({ as, children, delay = 0, stagger, y = 36, className, ...rest }: RevealProps<T>) {
  const ref = useRef<HTMLElement>(null);
  const Tag = (as ?? "div") as ElementType;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Déjà visible au chargement : aucune animation (affichage immédiat, LCP préservé)
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = stagger ? el.querySelectorAll<HTMLElement>("[data-reveal-item]") : null;
        const targets = items && items.length ? items : el;
        gsap.fromTo(
          targets,
          { opacity: 0, y },
          { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay, stagger: items && items.length ? stagger : 0, scrollTrigger: { trigger: el, start: "top 88%", once: true } },
        );
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(el, { opacity: 1, y: 0 });
      });
      revert = () => mm.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [delay, stagger, y]);

  return (
    <Tag ref={ref} data-reveal className={className} {...rest}>
      {children}
    </Tag>
  );
}
