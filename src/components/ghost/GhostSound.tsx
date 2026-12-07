"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Son de l'expérience GHOST : nappe sonore en boucle + voix off du film « Shadow — The Origin ».
 * Coupé par défaut (les navigateurs interdisent le son sans geste de l'utilisateur).
 * Les scènes annoncent leur réplique via l'événement `ghost:vo` ; chaque réplique est sous-titrée.
 */

export type GhostLine = { id: string; src: string; text: string };

const BED_VOL = 0.32;
const BED_DUCK = 0.12;

export function GhostSound({ lines, labels }: { lines: GhostLine[]; labels: { on: string; off: string; hint: string } }) {
  const [on, setOn] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const bed = useRef<HTMLAudioElement | null>(null);
  const voice = useRef<HTMLAudioElement | null>(null);
  const onRef = useRef(false);
  const fade = useRef(0);
  // Rendu dans <body> : la page est dans un conteneur transformé, qui casserait position: fixed
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);

  const rampBed = (to: number, ms = 900) => {
    const a = bed.current;
    if (!a) return;
    cancelAnimationFrame(fade.current);
    const from = a.volume;
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms);
      a.volume = from + (to - from) * k;
      if (k < 1) fade.current = requestAnimationFrame(step);
      else if (to === 0) a.pause();
    };
    fade.current = requestAnimationFrame(step);
  };

  useEffect(() => {
    const byId = new Map(lines.map((l) => [l.id, l]));
    const play = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      const line = byId.get(id);
      if (!line || !onRef.current) return;
      voice.current?.pause();
      const v = new Audio(line.src);
      v.volume = 1;
      voice.current = v;
      setCaption(line.text);
      rampBed(BED_DUCK, 400);
      v.addEventListener("ended", () => {
        if (voice.current !== v) return;
        setCaption(null);
        if (onRef.current) rampBed(BED_VOL, 1200);
      });
      v.play().catch(() => setCaption(null));
    };
    window.addEventListener("ghost:vo", play);
    const vis = () => {
      if (document.hidden) {
        bed.current?.pause();
        voice.current?.pause();
      } else if (onRef.current) bed.current?.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      window.removeEventListener("ghost:vo", play);
      document.removeEventListener("visibilitychange", vis);
      bed.current?.pause();
      voice.current?.pause();
      cancelAnimationFrame(fade.current);
    };
  }, [lines]);

  const toggle = () => {
    const next = !on;
    setOn(next);
    onRef.current = next;
    if (next) {
      if (!bed.current) {
        bed.current = new Audio("/ghost/audio/bed.m4a");
        bed.current.loop = true;
        bed.current.volume = 0;
      }
      bed.current.play().catch(() => {});
      rampBed(BED_VOL, 1500);
      // Rejoue la réplique de la scène en cours
      window.dispatchEvent(new Event("ghost:sound-on"));
    } else {
      voice.current?.pause();
      setCaption(null);
      rampBed(0, 600);
    }
  };

  if (!host) return null;
  return createPortal(
    <div className="gh-sound-layer">
      <button type="button" className="gh-sound" aria-pressed={on} onClick={toggle} title={labels.hint}>
        <span className="gh-sound-bars" aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </span>
        {on ? labels.on : labels.off}
      </button>
      <p className="gh-subtitle" aria-live="polite" data-show={caption ? "" : undefined}>
        {caption}
      </p>
    </div>,
    host,
  );
}
