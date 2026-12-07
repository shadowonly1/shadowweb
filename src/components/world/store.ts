"use client";

import { useSyncExternalStore } from "react";

/**
 * État partagé du monde 3D. Le monde vit dans la mise en page (il persiste d'une page à l'autre),
 * les pages lui transmettent leurs contenus (articles, projets, services…) et le HUD HTML lit le même état.
 */
export type RoomId = "nexus" | "archives" | "exhibition" | "forge" | "studio" | "signal";
export type WingId = Exclude<RoomId, "nexus">;
export type WorldMode = "explore" | "cinematic";

/** Un objet que l'on peut ouvrir dans une salle (article, projet, service, univers, canal de contact…). */
export type WorldItem = {
  id: string;
  title: string;
  excerpt: string;
  meta: string;
  /** Lien de la page détaillée (version classique) ; null si l'objet n'en a pas */
  href: string | null;
  cover: string | null;
  /** Couleur propre (univers du studio), au format "r,g,b" */
  color?: string;
  tags?: string[];
  /** Lien hors du site (mail, téléphone, WhatsApp) */
  external?: boolean;
  /** Ouvre la version classique de la page à cette ancre (lecture longue) */
  classicHash?: string;
};

/** Archives conservé pour compatibilité avec la première version */
export type ArchiveItem = WorldItem;

export type Focus =
  | { kind: "item"; room: WingId; id: string }
  | { kind: "door"; target: string }
  | { kind: "relic"; id: "mask" | "ghost" }
  | null;

export type WorldState = {
  room: RoomId | null;
  /** Salle d'où l'on vient (pendant un trajet, les deux salles restent dessinées) */
  prevRoom: RoomId | null;
  mode: WorldMode;
  focus: Focus;
  items: Partial<Record<WingId, WorldItem[]>>;
  /** Vrai pendant un trajet de caméra entre deux salles */
  travelling: boolean;
  /** Vrai quand la scène a fini de charger */
  ready: boolean;
  /** Page HTML ouverte dans un panneau par-dessus le monde (formulaire de contact) */
  sheet: boolean;
};

let state: WorldState = { room: null, prevRoom: null, mode: "explore", focus: null, items: {}, travelling: false, ready: false, sheet: false };
const listeners = new Set<() => void>();

export const world = {
  get: () => state,
  set(patch: Partial<WorldState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
  },
  setItems(room: WingId, items: WorldItem[]) {
    world.set({ items: { ...state.items, [room]: items } });
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

// Outil de test en développement : l'état du monde est lisible et modifiable depuis la console
if (process.env.NODE_ENV !== "production" && typeof window !== "undefined") {
  (window as unknown as { __world?: typeof world }).__world = world;
}

const EMPTY: WorldItem[] = [];
export const useItems = (room: WingId) => useWorld((s) => s.items[room] ?? EMPTY);

export function useWorld<T>(select: (s: WorldState) => T): T {
  return useSyncExternalStore(
    world.subscribe,
    () => select(state),
    () => select(state),
  );
}
