"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/i18n/config";

/**
 * Hero : le film « Shadow — The Origin » (v3, voix off) se lance seul, une seule fois,
 * dès que l'écran de chargement a disparu. Pas de boucle : à la fin, l'image du logo reste
 * et un bouton « Revoir le film » apparaît. Le footer peut relancer le film (événement `ghost:film-replay`).
 *
 * Langue : une version par langue (voix off FR ou EN, même image). Au changement de langue,
 * la source est remplacée à la volée et le film reprend au même instant.
 *
 * Son : les navigateurs refusent souvent la lecture automatique avec le son. On tente avec le son,
 * sinon le film part en muet et le bouton « Activer le son » le rétablit d'un geste.
 */

export type GhostFilmCopy = { label: string; soundOn: string; soundOff: string; skip: string; replay: string; scroll: string };

type State = "waiting" | "playing" | "ended";

/** Secondes retirées à la fin : le film y fond au noir, on garde l'image du logo */
const END_HOLD = 1.6;

/** Fichier du film selon la langue et la taille d'écran */
function filmSrc(lang: Lang, small: boolean) {
  const base = lang === "fr" ? "/ghost/film-fr" : "/ghost/film";
  return `${base}${small ? "-m" : ""}.mp4`;
}

export function GhostFilm({ copy, lang }: { copy: GhostFilmCopy; lang: Lang }) {
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<State>("waiting");
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  // Lecture avec le son si le navigateur l'accepte, sinon en muet
  const start = async (fromStart: boolean, withSound?: boolean) => {
    const v = video.current;
    if (!v) return;
    if (fromStart) v.currentTime = 0;
    v.muted = withSound === undefined ? false : !withSound;
    try {
      await v.play();
    } catch {
      v.muted = true;
      await v.play().catch(() => {});
    }
    setMuted(v.muted);
    setState("playing");
  };

  // Source selon la langue ; si on bascule FR ⇄ EN en cours de lecture, on reprend au même instant
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const src = filmSrc(lang, small);
    if (v.getAttribute("src") === src) return;
    const at = v.currentTime;
    const wasPlaying = !v.paused && !v.ended;
    v.setAttribute("src", src);
    v.load();
    if (at > 0) {
      const resume = () => {
        v.currentTime = v.duration ? Math.min(at, v.duration - END_HOLD) : at;
        if (wasPlaying) v.play().catch(() => {});
      };
      v.addEventListener("loadedmetadata", resume, { once: true });
      return () => v.removeEventListener("loadedmetadata", resume);
    }
  }, [lang]);

  useEffect(() => {
    const v = video.current;
    const sec = section.current;
    if (!v || !sec) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Lancement après l'écran de chargement (classe intro-lock retirée)
    let launched = false;
    const launch = () => {
      if (launched || reduce) return;
      if (document.documentElement.classList.contains("intro-lock")) return;
      launched = true;
      start(true);
    };
    const mo = new MutationObserver(launch);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    const t = window.setTimeout(launch, 400);

    // Hors écran : pause ; de retour : reprise (sans jamais recommencer après la fin)
    const io = new IntersectionObserver(
      ([e]) => {
        document.documentElement.toggleAttribute("data-film-visible", e.isIntersecting);
        if (!launched || v.ended) return;
        if (e.isIntersecting && e.intersectionRatio > 0.35) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.35] },
    );
    io.observe(sec);

    // La dernière seconde du film est un fondu au noir : on s'arrête avant, sur le logo
    const onTime = () => {
      if (!v.duration) return;
      setProgress(v.currentTime / v.duration);
      if (!v.paused && v.currentTime >= v.duration - END_HOLD) {
        v.pause();
        setProgress(1);
        setState("ended");
      }
    };
    const onEnd = () => setState("ended");
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("ended", onEnd);

    const onReplay = () => {
      launched = true;
      window.__lenis ? window.__lenis.scrollTo(0, { immediate: false }) : window.scrollTo({ top: 0, behavior: "smooth" });
      start(true, true);
    };
    window.addEventListener("ghost:film-replay", onReplay);
    // Arrivée depuis une autre page via le bouton du footer
    if (location.hash === "#film") window.setTimeout(onReplay, 2600);

    return () => {
      mo.disconnect();
      io.disconnect();
      window.clearTimeout(t);
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("ended", onEnd);
      window.removeEventListener("ghost:film-replay", onReplay);
      document.documentElement.removeAttribute("data-film-visible");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused && !v.ended) v.play().catch(() => {});
  };

  const skip = () => {
    const v = video.current;
    if (!v) return;
    v.pause();
    if (v.duration) v.currentTime = v.duration - END_HOLD;
    setProgress(1);
    setState("ended");
  };

  return (
    <section ref={section} id="film" className="gh-film" data-state={state} aria-label={copy.label} data-depth="off">
      <video ref={video} className="gh-film-video" poster="/ghost/film.jpg" playsInline preload="auto" muted />
      <div className="gh-film-shade" aria-hidden />

      <div className="gh-film-ui">
        {state === "playing" && (
          <>
            <button type="button" className="gh-film-btn" onClick={toggleSound} aria-pressed={!muted}>
              <span className="gh-sound-bars" data-on={!muted || undefined} aria-hidden>
                <i />
                <i />
                <i />
                <i />
              </span>
              {muted ? copy.soundOn : copy.soundOff}
            </button>
            <button type="button" className="gh-film-btn gh-film-skip" onClick={skip}>
              {copy.skip}
            </button>
          </>
        )}
      </div>

      <div className="gh-film-end" aria-hidden={state !== "ended"}>
        <button type="button" className="gh-replay" onClick={() => start(true, true)} tabIndex={state === "ended" ? 0 : -1}>
          <span className="gh-replay-icon" aria-hidden>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 12a8 8 0 1 0 2.4-5.7" strokeLinecap="round" />
              <path d="M4 4v4h4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {copy.replay}
        </button>
        <p className="gh-film-scroll">
          <span className="gh-scroll-line" aria-hidden />
          {copy.scroll}
        </p>
      </div>

      <span className="gh-film-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden />
    </section>
  );
}

declare global {
  interface Window {
    __lenis?: { scrollTo: (target: number | string | HTMLElement, opts?: Record<string, unknown>) => void };
  }
}
