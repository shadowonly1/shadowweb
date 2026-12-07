"use client";

import { useSyncExternalStore } from "react";

/**
 * État partagé du monde 3D. Le monde vit dans la mise en page (il persiste d'une page à l'autre),
 * les pages lui transmettent leurs contenus (articles…) et le HUD HTML lit le même état.
 */
export type RoomId = "nexus" | "archives";
export type WorldMode = "explore" | "cinematic";

export type ArchiveItem = {
  id: string;
  title: string;
  excerpt: string;
  href: string;
  meta: string;
  cover: string | null;
  date: string | null;
};

export type Focus =
  | { kind: "article"; id: string }
  | { kind: "door"; target: string }
  | { kind: "relic"; id: "mask" | "ghost" }
  | null;

export type WorldState = {
  room: RoomId | null;
  mode: WorldMode;
  focus: Focus;
  archives: ArchiveItem[];
  /** Vrai pendant un trajet de caméra entre deux salles */
  travelling: boolean;
  /** Vrai quand la scène a fini de charger */
  ready: boolean;
};

let state: WorldState = { room: null, mode: "explore", focus: null, archives: [], travelling: false, ready: false };
const listeners = new Set<() => void>();

export const world = {
  get: () => state,
  set(patch: Partial<WorldState>) {
    state = { ...state, ...patch };
    listeners.forEach((l) => l());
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

export function useWorld<T>(select: (s: WorldState) => T): T {
  return useSyncExternalStore(
    world.subscribe,
    () => select(state),
    () => select(state),
  );
}
