"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SmartImage } from "./SmartImage";

type Item = { id: string; url: string; alt: string; width: number | null; height: number | null };

/** Galerie grand format + visionneuse plein écran (clavier : ← → Échap ; tactile : balayage). */
export function Gallery({ items, labels }: { items: Item[]; labels: { open: string; close: string; prev: string; next: string; title: string } }) {
  const [index, setIndex] = useState<number | null>(null);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const touchX = useRef<number | null>(null);
  // La visionneuse est rendue dans <body> : les sections transformées en 3D ne doivent pas la contenir.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const close = useCallback(() => {
    setIndex(null);
    lastTrigger.current?.focus();
  }, []);
  const go = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, go]);

  if (!items.length) return null;
  const current = index !== null ? items[index] : null;

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {items.map((it, i) => (
          <li key={it.id} className={i % 3 === 0 ? "md:col-span-2" : ""}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setIndex(i);
              }}
              className="card-tilt group relative block w-full overflow-hidden rounded-3xl border border-line"
              aria-label={`${labels.open} : ${it.alt}`}
            >
              <div className={`relative ${i % 3 === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
                <SmartImage src={it.url} alt={it.alt} fill sizes={i % 3 === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"} className="card-img object-cover" />
              </div>
            </button>
          </li>
        ))}
      </ul>

      {mounted && createPortal(<AnimatePresence>
        {current && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={labels.title}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-night/95 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchX.current;
              if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
              touchX.current = null;
            }}
          >
            <button ref={closeRef} type="button" onClick={close} className="absolute right-5 top-5 z-10 rounded-full border border-line px-4 py-2 text-sm text-ice hover:border-ice">
              {labels.close} ✕
            </button>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className="absolute left-3 z-10 grid size-12 place-items-center rounded-full border border-line text-ice hover:border-ice md:left-6">
                  ←
                </button>
                <button type="button" onClick={() => go(1)} aria-label={labels.next} className="absolute right-3 z-10 grid size-12 place-items-center rounded-full border border-line text-ice hover:border-ice md:right-6">
                  →
                </button>
              </>
            )}
            <motion.figure
              key={current.id}
              className="relative h-[78vh] w-[90vw] max-w-6xl"
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <SmartImage src={current.url} alt={current.alt} fill sizes="90vw" className="object-contain" />
              <figcaption className="absolute -bottom-8 left-0 right-0 text-center font-mono text-xs text-mist">
                {index! + 1} / {items.length} — {current.alt}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>, document.body)}
    </>
  );
}
