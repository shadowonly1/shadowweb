"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { localePath, type Lang } from "@/i18n/config";
import { BrandMark } from "@/components/site/BrandLogo";
import { DOORS, roomFromPath, roomPath } from "./map";
import { world, useWorld, type RoomId, type WingId, type WorldItem } from "./store";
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
 * - Sur les adresses qui ont une salle (Nexus, Journal, Projets, Services, Studio, Contact), la scène remplace l'affichage de la page.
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
  const sheet = useWorld((s) => s.sheet);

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
    world.set({ room: active && match ? match.room : null, sheet: false });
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

  // Les vidéos de la page cachée (accueil : GHOST, hero) ne tournent pas derrière le monde : ni bande passante ni GPU perdus
  useEffect(() => {
    if (!active) return;
    const main = document.getElementById("main");
    if (!main) return;
    const hold = (v: HTMLMediaElement) => {
      if (!world.get().sheet) v.pause();
    };
    main.querySelectorAll("video, audio").forEach((v) => hold(v as HTMLMediaElement));
    const onPlay = (e: Event) => e.target instanceof HTMLMediaElement && hold(e.target);
    main.addEventListener("play", onPlay, true);
    return () => main.removeEventListener("play", onPlay, true);
  }, [active, pathname]);

  // Panneau de page (formulaire de contact) : la vraie page, affichée par-dessus le monde
  useEffect(() => {
    const html = document.documentElement;
    const main = document.getElementById("main");
    if (active && sheet) {
      html.dataset.worldSheet = "on";
      main?.setAttribute("data-lenis-prevent", "");
      // On arrive directement sur le formulaire (l'en-tête de la page reste au-dessus, à portée de défilement)
      const form = main?.querySelector<HTMLElement>("form");
      if (main) main.scrollTop = form ? Math.max(0, form.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 96) : 0;
      const first = form?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea");
      const id = window.setTimeout(() => first?.focus({ preventScroll: true }), 350);
      return () => window.clearTimeout(id);
    }
    delete html.dataset.worldSheet;
    main?.removeAttribute("data-lenis-prevent");
  }, [active, sheet]);

  // Un visiteur au clavier qui atteint le contenu de la page passe en version classique (sauf panneau ouvert)
  useEffect(() => {
    if (!active) return;
    const main = document.getElementById("main");
    const onFocus = (e: FocusEvent) => {
      if (world.get().sheet) return;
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
    world.set({ focus: null, sheet: false });
  }, []);

  const onDoor = useCallback(
    (key: (typeof DOORS)[number]["key"]) => {
      const door = DOORS.find((d) => d.key === key);
      if (door) router.push(roomPath(lang, door.room));
    },
    [lang, router],
  );
  const onBack = useCallback(() => router.push(roomPath(lang, "nexus")), [lang, router]);

  /** Lecture longue : on passe en version classique, à l'endroit voulu de la page */
  const readClassic = useCallback(
    (hash?: string) => {
      choose("classic");
      if (hash) window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 150);
    },
    [choose],
  );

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
    <>
      <div className="world-root">
        <div className="world-canvas">
          <WorldCanvas lang={lang} reduced={reduced} onDoor={onDoor} onBack={onBack} />
        </div>
        <Hud lang={lang} room={match.room} touch={touch} hint={hint} mapOpen={mapOpen} setMapOpen={setMapOpen} onClassic={() => choose("classic")} onRead={readClassic} reduced={reduced} />
      </div>
      {sheet && (
        <button type="button" className="world-sheet-close" onClick={() => world.set({ sheet: false })}>
          <span aria-hidden>←</span> {t.sheetClose}
        </button>
      )}
    </>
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
  onRead,
  reduced,
}: {
  lang: Lang;
  room: RoomId;
  touch: boolean;
  hint: boolean;
  mapOpen: boolean;
  setMapOpen: (v: boolean) => void;
  onClassic: () => void;
  onRead: (hash?: string) => void;
  reduced: boolean;
}) {
  const t = WORLD_TEXT[lang];
  const mode = useWorld((s) => s.mode);
  const ready = useWorld((s) => s.ready);
  const travelling = useWorld((s) => s.travelling);
  const count = useWorld((s) => (room === "nexus" ? 0 : (s.items[room]?.length ?? 0)));
  const mapBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (mapOpen) {
        setMapOpen(false);
        mapBtn.current?.focus();
      } else if (world.get().sheet) world.set({ sheet: false });
      else world.set({ focus: null });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mapOpen, setMapOpen]);

  const sub = room !== "nexus" && count ? `${t.roomsSub[room]} · ${t.counts[room](count)}` : t.roomsSub[room];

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
          <p className="world-room-sub">{sub}</p>
          <p className="world-room-name">{t.rooms[room]}</p>
        </div>
        <div className="world-actions">
          {!reduced && (
            <div className="world-seg" role="group" aria-label="Mode">
              <button type="button" aria-pressed={mode === "explore"} onClick={() => world.set({ mode: "explore", focus: null })}>
                {t.explore}
              </button>
              <button type="button" aria-pressed={mode === "cinematic"} onClick={() => world.set({ mode: "cinematic", focus: null, sheet: false })}>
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
      <FocusPanel lang={lang} onRead={onRead} />

      <p className={`world-hint ${hint && ready ? "is-on" : ""}`}>{touch ? t.hintTouch : t.hintDesktop}</p>

      <div className={`world-loading ${ready ? "is-done" : ""}`} aria-hidden={ready}>
        <BrandMark className="h-10 w-auto" />
        <p>{t.loading}</p>
      </div>
    </>
  );
}

/** Plan du monde : toutes les salles, en liens accessibles au clavier. */
function WorldMap({ lang, room, onClose }: { lang: Lang; room: RoomId; onClose: () => void }) {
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
            <Link href={roomPath(lang, d.room)} aria-current={d.room === room ? "page" : undefined} onClick={onClose}>
              <span>{t.rooms[d.room]}</span>
              <small>{t.doorsSub[d.key]}</small>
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
function FocusPanel({ lang, onRead }: { lang: Lang; onRead: (hash?: string) => void }) {
  const t = WORLD_TEXT[lang];
  const focus = useWorld((s) => s.focus);
  const items = useWorld((s) => (s.focus?.kind === "item" ? s.items[s.focus.room] : undefined));
  const ref = useRef<HTMLDivElement>(null);
  const key = focus ? JSON.stringify(focus) : "";
  useEffect(() => {
    if (focus && focus.kind !== "door") ref.current?.focus();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!focus || focus.kind === "door") return null;
  let body: React.ReactNode = null;
  if (focus.kind === "item") {
    const item = items?.find((i) => i.id === focus.id);
    if (!item) return null;
    body = <ItemBody item={item} label={t.actions[focus.room]} onRead={onRead} />;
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

function ItemBody({ item, label, onRead }: { item: WorldItem; label: string; onRead: (hash?: string) => void }) {
  return (
    <>
      <p className="world-panel-meta" style={item.color ? { color: `rgb(${item.color})` } : undefined}>
        {item.meta}
      </p>
      <h2 className="world-panel-title">{item.title}</h2>
      {item.excerpt && <p className="world-panel-text">{item.excerpt}</p>}
      {item.tags && item.tags.length > 0 && (
        <ul className="world-panel-tags">
          {item.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
      {item.classicHash !== undefined ? (
        <button type="button" className="btn btn-gold mt-6 inline-flex" onClick={() => onRead(item.classicHash || undefined)}>
          {label}
        </button>
      ) : item.href ? (
        item.external ? (
          <a href={item.href} className="btn btn-gold mt-6 inline-flex" target={item.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">
            {label}
          </a>
        ) : (
          <Link href={item.href} className="btn btn-gold mt-6 inline-flex">
            {label}
          </Link>
        )
      ) : null}
    </>
  );
}

/** Pont entre une page serveur et le monde : transmet ses contenus à la salle correspondante. */
export function WorldRoomData({ room, items }: { room: WingId; items: WorldItem[] }) {
  useEffect(() => {
    world.setItems(room, items);
  }, [room, items]);
  return null;
}

/** Compatibilité : première version du pont (Journal) */
export function WorldArchives({ items }: { items: WorldItem[] }) {
  return <WorldRoomData room="archives" items={items} />;
}
