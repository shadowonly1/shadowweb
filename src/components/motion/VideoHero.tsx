"use client";

import { useEffect, useRef, useState } from "react";

type Labels = { scroll: string; sound: string; soundOn: string; soundOff: string; chapter: string; video: string; eyebrow: string; replay?: string };

export type VideoClip = { src: string; poster: string; label: string };
/** Passage d'un film unique : les boutons de chapitre sautent à `at` (secondes). */
export type VideoChapter = { label: string; at: number };
/** Texte posé sur le film entre `from` et `to` (secondes) — en HTML pour rester lisible à toutes les tailles d'écran. */
export type FilmCaption = { from: number; to: number; eyebrow?: string; title?: string; lines?: string[]; sub?: string; brand?: boolean; align?: "center" | "left" | "low"; stagger?: number[] };
const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Vidéos plein écran en ouverture de page : les clips s'enchaînent en fondu (un par univers),
 * avec passages numérotés, son et invite à défiler.
 * Au défilement, la vidéo se resserre en bandeau et le nom « SHADOW » monte par-dessus :
 * lettres translucides qui laissent voir la vidéo + contour or décalé.
 * Tout est piloté par des variables CSS posées directement sur la section (aucun re-rendu au scroll).
 * Avec `chapters`, un seul film tourne en boucle et les boutons numérotés sont des passages de ce film.
 */
export function VideoHero({ clips, chapters, captions = [], word, labels }: { clips: VideoClip[]; chapters?: VideoChapter[]; captions?: FilmCaption[]; word: string; labels: Labels }) {
  const film = !!chapters?.length;
  const marks: VideoChapter[] = film ? chapters! : clips.map((c) => ({ label: c.label, at: 0 }));
  const sectionRef = useRef<HTMLElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const visibleRef = useRef(true);
  const CHAPTERS = marks.length;
  const ringRef = useRef<SVGCircleElement>(null);
  const [chapter, setChapter] = useState(0);
  const [muted, setMuted] = useState(true);
  const [caption, setCaption] = useState(-1);
  // Film unique : il s'arrête à la fin et propose de le revoir (pas de boucle)
  const [ended, setEnded] = useState(false);
  const endedRef = useRef(false);
  const captionRef = useRef(-1);

  // Progression du défilement → variables CSS
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? clamp(-r.top / total) : 0;
      const shrink = ease(range(p, 0.08, 0.55));
      const fill = ease(range(p, 0.3, 0.7));
      const outline = ease(range(p, 0.45, 0.85));
      el.style.setProperty("--shrink", shrink.toFixed(4));
      el.style.setProperty("--fill", fill.toFixed(4));
      el.style.setProperty("--outline", outline.toFixed(4));
      el.style.setProperty("--ui", (1 - range(p, 0.02, 0.18)).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Lecture : un clip à la fois, fondu vers le suivant à la fin ; anneau de progression ; pause hors écran
  useEffect(() => {
    const el = sectionRef.current;
    const videos = videoRefs.current;
    if (!el) return;
    const cleanups: (() => void)[] = [];
    videos.forEach((v, i) => {
      if (!v) return;
      const onTime = () => {
        if (film) {
          if (!v.duration) return;
          let seg = 0;
          marks.forEach((m, k) => {
            if (v.currentTime >= m.at) seg = k;
          });
          const cap = captions.findIndex((c) => v.currentTime >= c.from && v.currentTime < c.to);
          if (cap !== captionRef.current) {
            captionRef.current = cap;
            setCaption(cap);
          }
          if (seg !== chapterRef.current) {
            chapterRef.current = seg;
            setChapter(seg);
          }
          if (ringRef.current) ringRef.current.style.strokeDashoffset = String(100 - (v.currentTime / v.duration) * 100);
          return;
        }
        if (i !== chapterRef.current || !v.duration) return;
        if (ringRef.current) ringRef.current.style.strokeDashoffset = String(100 - (v.currentTime / v.duration) * 100);
      };
      const onEnd = () => {
        if (film) {
          endedRef.current = true;
          setEnded(true);
          return;
        }
        if (i === chapterRef.current) setChapter((i + 1) % videos.length);
      };
      v.addEventListener("timeupdate", onTime);
      v.addEventListener("ended", onEnd);
      cleanups.push(() => {
        v.removeEventListener("timeupdate", onTime);
        v.removeEventListener("ended", onEnd);
      });
    });
    const io = new IntersectionObserver(([e]) => {
      visibleRef.current = e.isIntersecting;
      const v = videos[film ? 0 : chapterRef.current];
      if (!v) return;
      if (e.isIntersecting) {
        if (!endedRef.current) v.play().catch(() => {});
      } else v.pause();
    });
    io.observe(el);
    return () => {
      cleanups.forEach((f) => f());
      io.disconnect();
    };
  }, []);

  // Son activé d'office : on tente la lecture avec le son. Si le navigateur le refuse
  // (lecture automatique sonore bloquée tant que le visiteur n'a pas interagi), on joue en muet
  // et le son s'active au premier clic, toucher ou touche du clavier, n'importe où sur la page.
  useEffect(() => {
    const v = videoRefs.current[0];
    if (!film || !v) return;
    const events = ["pointerdown", "keydown", "touchend"] as const;
    let off = () => {};
    const unlock = (e: Event) => {
      // Le bouton Son gère lui-même le clic : ne pas l'inverser deux fois
      if ((e.target as Element | null)?.closest?.("[data-sound-toggle]")) return off();
      v.muted = false;
      setMuted(false);
      if (!endedRef.current && visibleRef.current) v.play().catch(() => {});
      off();
    };
    off = () => events.forEach((n) => window.removeEventListener(n, unlock, true));
    v.muted = false;
    setMuted(false);
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      if (visibleRef.current && !endedRef.current) v.play().catch(() => {});
      events.forEach((n) => window.addEventListener(n, unlock, true));
    });
    return () => off();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Changement de clip : le nouveau repart du début, les autres se mettent en pause
  const chapterRef = useRef(0);
  useEffect(() => {
    chapterRef.current = chapter;
    if (film) return; // un seul film : c'est la lecture qui fait avancer les chapitres
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === chapter) {
        v.currentTime = 0;
        v.muted = muted;
        if (visibleRef.current) v.play().catch(() => {});
      } else {
        window.setTimeout(() => v.pause(), 900);
      }
    });
    if (ringRef.current) ringRef.current.style.strokeDashoffset = "100";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter]);

  const goTo = (i: number) => {
    if (!film) return setChapter(i);
    const v = videoRefs.current[0];
    if (!v) return;
    v.currentTime = marks[i].at;
    endedRef.current = false;
    setEnded(false);
    chapterRef.current = i;
    setChapter(i);
    if (visibleRef.current) v.play().catch(() => {});
  };
  const replay = () => goTo(0);
  const toggleSound = () => {
    const v = videoRefs.current[film ? 0 : chapter];
    if (!v) return;
    const next = !v.muted;
    videoRefs.current.forEach((x) => x && (x.muted = next));
    setMuted(next);
    if (!next) v.play().catch(() => {});
  };
  const scrollDown = () => {
    const el = sectionRef.current;
    if (!el) return;
    window.scrollTo({ top: el.offsetTop + el.offsetHeight - window.innerHeight, behavior: "smooth" });
  };

  return (
    <section ref={sectionRef} className="video-hero relative h-[260vh] bg-night" aria-label={labels.video}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Vidéo, resserrée en bandeau au défilement */}
        <div className="video-hero-clip absolute inset-0">
          {clips.map((c, i) => (
            <video
              key={c.src}
              ref={(v) => {
                videoRefs.current[i] = v;
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform,filter] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${film || i === chapter ? "scale-100 opacity-100 blur-0" : "scale-[1.06] opacity-0 blur-sm"}`}
              src={c.src}
              poster={c.poster}
              autoPlay={i === 0}
              muted
              playsInline
              preload={film || i === 0 || i === (chapter + 1) % clips.length ? "auto" : "metadata"}
              aria-label={`${labels.video} — ${c.label}`}
              aria-hidden={!film && i !== chapter}
            />
          ))}
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(5_7_7/0.45)_0%,transparent_25%,transparent_70%,rgb(5_7_7/0.75)_100%)]" />
        </div>

        {/* Textes du film, synchronisés sur la lecture */}
        {captions.length > 0 && (
          <div className="pointer-events-none absolute inset-0" style={{ opacity: "var(--ui)" }}>
            {captions.map((c, i) => {
              const on = i === caption;
              const left = c.align === "left";
              const low = c.align === "low";
              return (
                <div
                  key={i}
                  aria-hidden={!on}
                  className={`absolute inset-x-0 px-6 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] [text-shadow:0_2px_28px_rgb(0_0_0/0.7)] md:px-[8vw] ${left ? "bottom-[16vh] text-left" : low ? "bottom-[18vh] text-center" : "top-1/2 text-center"} ${on ? "opacity-100" : "opacity-0"}`}
                  style={{ transform: `${left || low ? "" : "translateY(-50%) "}translateY(${on ? 0 : 16}px)` }}
                >
                  <span
                    aria-hidden
                    className={`absolute -z-10 ${left ? "-inset-x-6 -inset-y-16 bg-[radial-gradient(closest-side_at_30%_60%,rgb(5_7_7/0.7)_30%,transparent)]" : "-inset-y-28 -inset-x-4 bg-[radial-gradient(closest-side,rgb(5_7_7/0.88)_35%,transparent)]"}`}
                  />
                  {c.eyebrow && (
                    <div className={`mb-5 ${left ? "" : "flex flex-col items-center"}`}>
                      <p className="font-mono text-[0.65rem] uppercase tracking-[0.4em] text-gold md:text-xs">{c.eyebrow}</p>
                      <span aria-hidden className="mt-4 block h-px w-14 bg-gold" />
                    </div>
                  )}
                  {c.brand ? (
                    <p className="font-brand text-[clamp(2.6rem,9vw,7rem)] font-black uppercase leading-none tracking-[0.04em] text-ice">
                      Sh<span className="text-gold">a</span>dow
                    </p>
                  ) : c.title ? (
                    <p className="font-brand text-[clamp(1.7rem,5.6vw,4.6rem)] font-bold uppercase leading-[1.05] tracking-[0.06em] text-ice">{c.title}</p>
                  ) : null}
                  {c.lines?.map((l, k) => (
                    <p
                      key={l}
                      style={c.stagger ? { opacity: on ? 1 : 0, transition: `opacity 700ms ease ${on ? c.stagger[k] ?? 0 : 0}s` } : undefined}
                      className={`font-display text-[clamp(1.15rem,2.8vw,2.4rem)] leading-snug ${k === c.lines!.length - 1 ? "font-normal text-gold" : "font-light text-ice"}`}>
                      {l}
                    </p>
                  ))}
                  {c.sub && (
                    <p className={c.brand ? "mt-5 font-mono text-[0.65rem] uppercase tracking-[0.4em] text-gold md:text-xs" : "mt-4 font-display text-[clamp(0.95rem,1.7vw,1.5rem)] font-light text-ice/85"}>{c.sub}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Fin du film : on s'arrête et on propose de le revoir */}
        {film && (
          <div
            className={`absolute inset-0 grid place-items-center transition-opacity duration-700 ${ended ? "opacity-100" : "pointer-events-none opacity-0"}`}
            style={{ opacity: ended ? "var(--ui)" : 0 }}
            aria-hidden={!ended}
          >
            <div className="flex flex-col items-center text-center">
              <p className="font-brand text-[clamp(2.6rem,9vw,7rem)] font-black uppercase leading-none tracking-[0.04em] text-ice">
                Sh<span className="text-gold">a</span>dow
              </p>
              <button
                type="button"
                onClick={replay}
                tabIndex={ended ? 0 : -1}
                className="group mt-10 flex items-center gap-3 rounded-full border border-ice/30 px-6 py-3 font-mono text-xs uppercase tracking-[0.3em] text-ice transition-colors hover:border-gold hover:text-gold"
              >
                <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-500 group-hover:-rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M3 12a9 9 0 1 0 3-6.7" />
                  <path d="M3 4v5h5" />
                </svg>
                {labels.replay ?? "Replay"}
              </button>
            </div>
          </div>
        )}

        {/* Le nom, par-dessus le bandeau */}
        <div aria-hidden className="video-hero-word pointer-events-none absolute left-[3vw] top-1/2 w-[94vw] -translate-y-1/2">
          <svg viewBox="0 0 1000 260" className="block h-auto w-full overflow-visible">
            <defs>
              <clipPath id="vh-band">
                <rect x="0" y="0" width="1000" height="260" />
              </clipPath>
            </defs>
            <g clipPath="url(#vh-band)">
              <text className="video-hero-fill" x="500" y="232" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs">
                {word}
              </text>
              <text className="video-hero-outline" x="500" y="252" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs">
                {word}
              </text>
            </g>
          </svg>
        </div>

        {/* Légende sous le bandeau, une fois le nom posé */}
        <div className="video-hero-caption pointer-events-none absolute inset-x-0 top-[calc(50%+14vw)] px-[3vw]">
          <span aria-hidden className="hairline" />
          <p className="mt-6 text-center font-mono text-[0.7rem] uppercase tracking-[0.32em] text-gold">{labels.eyebrow}</p>
        </div>

        {/* Commandes */}
        <div className="video-hero-ui absolute inset-x-0 bottom-0 flex items-end justify-between px-5 pb-6 md:px-8 md:pb-8">
          <div className="flex items-center gap-2" role="group" aria-label={labels.chapter}>
            <svg viewBox="0 0 36 36" className="mr-1 size-8 -rotate-90" aria-hidden>
              <circle cx="18" cy="18" r="16" fill="none" stroke="rgb(245 247 250 / 0.25)" strokeWidth="1.5" />
              <circle ref={ringRef} cx="18" cy="18" r="16" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" pathLength={100} strokeDasharray="100" strokeDashoffset="100" />
              <circle cx="18" cy="18" r="3" fill="var(--color-ice)" />
            </svg>
            {Array.from({ length: CHAPTERS }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${labels.chapter} ${pad(i + 1)} — ${marks[i].label}`}
                aria-current={chapter === i ? "true" : undefined}
                className={`grid h-9 w-9 place-items-center rounded-md font-mono text-xs transition-colors ${chapter === i ? "border border-ice text-ice" : "border border-transparent text-ice/50 hover:text-ice"}`}
              >
                {pad(i + 1)}
              </button>
            ))}
            <span key={chapter} className="video-hero-clip-label ml-3 hidden font-mono text-[11px] uppercase tracking-[0.3em] text-ice sm:inline">
              <span className="text-gold">—</span> {marks[chapter]?.label}
            </span>
          </div>

          <button type="button" onClick={scrollDown} className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-ice/70 hover:text-ice md:flex md:bottom-8">
            <span className="font-serif text-xs uppercase tracking-[0.35em]">{labels.scroll}</span>
            <span aria-hidden className="video-hero-arrow block h-10 w-px bg-current" />
          </button>

          <button type="button" data-sound-toggle onClick={toggleSound} aria-pressed={!muted} aria-label={muted ? labels.soundOn : labels.soundOff} className="flex items-center gap-3 text-ice/80 hover:text-ice">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M4 9h4l5-4v14l-5-4H4z" />
              {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12" />}
            </svg>
            <span className="font-mono text-xs uppercase tracking-[0.3em]">{labels.sound}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
