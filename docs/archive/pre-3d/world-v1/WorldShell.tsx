"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { localePath, type Lang } from "@/i18n/config";
import { BrandMark } from "@/components/site/BrandLogo";
import { DOORS, roomFromPath, roomPath } from "./map";
import { world, useWorld } from "./store";
import { WORLD_TEXT } from "./i18n";

const WorldCanvas = dynamic(() => import("./scene/WorldCanvas"), { ssr: false });

const PREF_KEY = "shadow-world";

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Coquille du monde 3D, montée une seule fois dans la mise en page : le monde persiste d'une page à l'autre.
 * - Sur les adresses qui ont une salle (Nexus, Journal), la scène remplace l'affichage de la page.
 * - La page HTML reste rendue par le serveur : référencement, lecteurs d'écran, et version classique.
 * - Sans WebGL, ou si l'on préfère réduire les animations, la version classique s'affiche d'abord.
 */
export function WorldShell({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const router = useRouter();
  const t = WORLD_TEXT[lang];
  const match = roomFromPath(pathname);
  const [pref, setPref] = useState<"world" | "classic" | null>(null);
  const [capable, setCapable] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [touch, setTouch] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const red = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(red);
    setTouch(window.matchMedia("(pointer: coarse)").matches);
    setCapable(webglAvailable());
    const saved = localStorage.getItem(PREF_KEY);
    setPref(saved === "world" || saved === "classic" ? saved : red ? "classic" : "world");
  }, []);

  const active = !!match && capable && pref === "world";

  // Salle courante
  useEffect(() => {
    world.set({ room: active && match ? match.room : null });
  }, [active, match?.room]); // eslint-disable-line react-hooks/exhaustive-deps

  // Bascule de l'affichage : la page passe en lecture d'écran seulement, le défilement est coupé
  useEffect(() => {
    const html = document.documentElement;
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (active) {
      html.dataset.world = "on";
      window.scrollTo(0, 0);
      lenis?.stop();
    } else {
      delete html.dataset.world;
      lenis?.start();
    }
    return () => {
      delete html.dataset.world;
    };
  }, [active]);

  // Un visiteur au clavier qui atteint le contenu de la page passe en version classique
  useEffect(() => {
    if (!active) return;
    const main = document.getElementById("main");
    const onFocus = (e: FocusEvent) => {
      if (main && e.target instanceof Node && main.contains(e.target) && e.target !== main) choose("classic");
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!active) return;
    setHint(true);
    const id = window.setTimeout(() => setHint(false), 9000);
    return () => window.clearTimeout(id);
  }, [active, match?.room]);

  const choose = useCallback((p: "world" | "classic") => {
    localStorage.setItem(PREF_KEY, p);
    setPref(p);
    setMapOpen(false);
    world.set({ focus: null });
  }, []);

  const onDoor = useCallback(
    (key: (typeof DOORS)[number]["key"]) => {
      const door = DOORS.find((d) => d.key === key);
      if (door?.room) {
        router.push(roomPath(lang, door.room));
        return;
      }
      // Salle pas encore construite : on s'approche de la porte, puis on ouvre la page classique
      world.set({ focus: { kind: "door", target: key }, mode: "explore" });
      window.setTimeout(() => router.push(localePath(lang, key)), 700);
    },
    [lang, router],
  );
  const onBack = useCallback(() => router.push(roomPath(lang, "nexus")), [lang, router]);

  if (!match || !capable || pref === null) return null;

  if (!active) {
    return (
      <button type="button" onClick={() => choose("world")} className="world-enter">
        <span aria-hidden className="world-enter-dot" />
        {t.world}
      </button>
    );
  }

  return (
    <div className="world-root">
      <div className="world-canvas">
        <WorldCanvas lang={lang} reduced={reduced} onDoor={onDoor} onBack={onBack} />
      </div>
      <Hud lang={lang} room={match.room} touch={touch} hint={hint} mapOpen={mapOpen} setMapOpen={setMapOpen} onClassic={() => choose("classic")} reduced={reduced} />
    </div>
  );
}

function Hud({
  lang,
  room,
  touch,
  hint,
  mapOpen,
  setMapOpen,
  onClassic,
  reduced,
}: {
  lang: Lang;
  room: "nexus" | "archives";
  touch: boolean;
  hint: boolean;
  mapOpen: boolean;
  setMapOpen: (v: boolean) => void;
  onClassic: () => void;
  reduced: boolean;
}) {
  const t = WORLD_TEXT[lang];
  const mode = useWorld((s) => s.mode);
  const ready = useWorld((s) => s.ready);
  const travelling = useWorld((s) => s.travelling);
  const count = useWorld((s) => s.archives.length);
  const mapBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mapOpen) {
        setMapOpen(false);
        mapBtn.current?.focus();
      } else world.set({ focus: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapOpen, setMapOpen]);

  return (
    <>
      {/* Lecteurs d'écran : annonce de la salle */}
      <p className="sr-only" aria-live="polite">
        {t.rooms[room]} — {t.roomsSub[room]}
      </p>

      <div className="world-hud-top">
        <Link href={localePath(lang, "home")} className="world-brand" aria-label="Shadow Design">
          <BrandMark className="h-6 w-auto" />
        </Link>
        <div className={`world-room ${travelling ? "is-travelling" : ""}`}>
          <p className="world-room-sub">{room === "archives" && count ? `${t.roomsSub[room]} · ${t.articles(count)}` : t.roomsSub[room]}</p>
          <p className="world-room-name">{t.rooms[room]}</p>
        </div>
        <div className="world-actions">
          {!reduced && (
            <div className="world-seg" role="group" aria-label="Mode">
              <button type="button" aria-pressed={mode === "explore"} onClick={() => world.set({ mode: "explore", focus: null })}>
                {t.explore}
              </button>
              <button type="button" aria-pressed={mode === "cinematic"} onClick={() => world.set({ mode: "cinematic", focus: null })}>
                {t.cinematic}
              </button>
            </div>
          )}
          <button ref={mapBtn} type="button" className="world-btn" aria-expanded={mapOpen} aria-controls="world-map" onClick={() => setMapOpen(!mapOpen)}>
            {t.map}
          </button>
          <button type="button" className="world-btn world-btn-ghost" onClick={onClassic} aria-label={t.classic}>
            <span className="world-long">{t.classic}</span>
            <span className="world-short" aria-hidden>
              {t.classicShort}
            </span>
          </button>
        </div>
      </div>

      {mapOpen && <WorldMap lang={lang} room={room} onClose={() => setMapOpen(false)} />}
      <FocusPanel lang={lang} />

      <p className={`world-hint ${hint && ready ? "is-on" : ""}`}>{touch ? t.hintTouch : t.hintDesktop}</p>

      <div className={`world-loading ${ready ? "is-done" : ""}`} aria-hidden={ready}>
        <BrandMark className="h-10 w-auto" />
        <p>{t.loading}</p>
      </div>
    </>
  );
}

/** Plan du monde : toutes les salles et rubriques, en liens accessibles au clavier. */
function WorldMap({ lang, room, onClose }: { lang: Lang; room: string; onClose: () => void }) {
  const t = WORLD_TEXT[lang];
  const first = useRef<HTMLAnchorElement>(null);
  useEffect(() => first.current?.focus(), []);
  return (
    <nav id="world-map" className="world-map" aria-label={t.map}>
      <ul>
        <li>
          <Link ref={first} href={roomPath(lang, "nexus")} aria-current={room === "nexus" ? "page" : undefined} onClick={onClose}>
            <span>{t.rooms.nexus}</span>
            <small>{t.roomsSub.nexus}</small>
          </Link>
        </li>
        {DOORS.map((d) => (
          <li key={d.key}>
            <Link href={d.room ? roomPath(lang, d.room) : localePath(lang, d.key)} aria-current={d.room === room ? "page" : undefined} onClick={onClose}>
              <span>{t.doors[d.key]}</span>
              <small>
                {t.doorsSub[d.key]}
                {d.room ? " · 3D" : ""}
              </small>
            </Link>
          </li>
        ))}
      </ul>
      <button type="button" className="world-btn" onClick={onClose}>
        {t.close}
      </button>
    </nav>
  );
}

/** Panneau de l'objet ouvert : le texte reste en HTML (lisible, traduisible, accessible). */
function FocusPanel({ lang }: { lang: Lang }) {
  const t = WORLD_TEXT[lang];
  const focus = useWorld((s) => s.focus);
  const items = useWorld((s) => s.archives);
  const ref = useRef<HTMLDivElement>(null);
  const key = focus ? JSON.stringify(focus) : "";
  useEffect(() => {
    if (focus && focus.kind !== "door") ref.current?.focus();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!focus || focus.kind === "door") return null;
  let body: React.ReactNode = null;
  if (focus.kind === "article") {
    const it = items.find((i) => i.id === focus.id);
    if (!it) return null;
    body = (
      <>
        <p className="world-panel-meta">{it.meta}</p>
        <h2 className="world-panel-title">{it.title}</h2>
        <p className="world-panel-text">{it.excerpt}</p>
        <Link href={it.href} className="btn btn-gold mt-6 inline-flex">
          {t.read}
        </Link>
      </>
    );
  } else {
    const ghost = focus.id === "ghost";
    body = (
      <>
        <p className="world-panel-meta">{ghost ? "GHOST 001" : "ORIGIN"}</p>
        <h2 className="world-panel-title">{ghost ? t.ghostTitle : t.maskTitle}</h2>
        <p className="world-panel-text">{ghost ? t.ghostText : t.maskText}</p>
      </>
    );
  }
  return (
    <div ref={ref} tabIndex={-1} role="dialog" aria-modal="false" aria-label={t.open} className="world-panel">
      {body}
      <button type="button" className="world-panel-close" onClick={() => world.set({ focus: null })} aria-label={t.close}>
        ×
      </button>
    </div>
  );
}

/** Pont entre une page serveur et le monde : transmet ses archives à la scène. */
export function WorldArchives({ items }: { items: import("./store").ArchiveItem[] }) {
  useEffect(() => {
    world.set({ archives: items });
  }, [items]);
  return null;
}
