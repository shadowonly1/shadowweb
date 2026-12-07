"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import "./ghost.css";

/**
 * Bandeau GHOST du footer : les yeux de GHOST s'allument dans le noir et suivent le curseur
 * (léger déplacement de l'image, halo doré sous la souris), puis le message et le bouton « Revoir le film ».
 * La vidéo (boucle aller-retour, sans coupure) ne tourne que lorsqu'elle est à l'écran.
 */

export type GhostFooterCopy = { eyebrow: string; title: string[]; body: string; replay: string; cta: string };

export function GhostFooter({ copy, homeHref, ctaHref }: { copy: GhostFooterCopy; homeHref: string; ctaHref: string }) {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const el = root.current;
    const v = video.current;
    if (!el || !v) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const io = new IntersectionObserver(([e]) => {
      el.toggleAttribute("data-in", e.isIntersecting);
      if (e.isIntersecting) {
        if (!v.src) v.src = "/ghost/eyes-loop.mp4";
        v.play().catch(() => {});
      } else v.pause();
    }, { threshold: 0.2 });
    io.observe(el);

    // Le regard suit le curseur
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5;
      ty = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--mx", `${((tx + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--my", `${((ty + 0.5) * 100).toFixed(1)}%`);
    };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
    };
    el.addEventListener("pointermove", move);
    raf = requestAnimationFrame(tick);
    return () => {
      io.disconnect();
      el.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  const replay = () => {
    if (pathname === homeHref) window.dispatchEvent(new Event("ghost:film-replay"));
    else router.push(`${homeHref}#film`);
  };

  return (
    <section ref={root} className="gh-foot" aria-label={copy.title.join(" ")}>
      <div className="gh-foot-media" aria-hidden>
        <video ref={video} poster="/ghost/eyes-loop.jpg" muted loop playsInline preload="none" />
      </div>
      <div className="gh-foot-light" aria-hidden />
      <div className="gh-foot-copy">
        <p className="gh-label">{copy.eyebrow}</p>
        <h2 className="gh-foot-title">
          {copy.title.map((line, i) => (
            <span key={line} style={{ ["--i" as string]: i }}>
              {line}
            </span>
          ))}
        </h2>
        <p className="gh-foot-body">{copy.body}</p>
        <div className="gh-foot-actions">
          <button type="button" className="gh-replay" onClick={replay}>
            <span className="gh-replay-icon" aria-hidden>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M4 12a8 8 0 1 0 2.4-5.7" strokeLinecap="round" />
                <path d="M4 4v4h4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            {copy.replay}
          </button>
          <Link href={ctaHref} className="btn btn-gold">
            {copy.cta}
          </Link>
        </div>
      </div>
    </section>
  );
}
