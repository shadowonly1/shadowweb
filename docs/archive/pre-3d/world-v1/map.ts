import type { Lang } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { RoomId } from "./store";

/**
 * Plan du monde (unités = mètres). Toutes les salles sont dans la même scène, reliées par des couloirs :
 * la caméra voyage réellement de l'une à l'autre.
 *
 *            ARCHIVES (Journal)            z -18 → -42
 *                  │ couloir               z  -8 → -18
 *              ── NEXUS ──                 cercle r = 9 autour de l'origine
 */
export const EYE = 1.62;

export type Pose = { pos: [number, number, number]; look: [number, number, number] };

export const ROOMS: Record<RoomId, { entry: Pose; cinematic: Pose[] }> = {
  nexus: {
    entry: { pos: [0, EYE, 6.4], look: [0, 1.9, 0] },
    cinematic: [
      { pos: [0, 2.4, 7.5], look: [0, 2, 0] },
      { pos: [6, 2.0, 4], look: [0, 2.2, 0] },
      { pos: [5.5, 1.4, -4.5], look: [0, 2.5, -8] },
      { pos: [-5.5, 2.6, -3], look: [0, 2.0, 0] },
      { pos: [-6, 1.6, 4.5], look: [0, 2.6, 0] },
    ],
  },
  archives: {
    entry: { pos: [0, EYE, -20.5], look: [0, 1.7, -32] },
    cinematic: [
      { pos: [0, 2.2, -20], look: [0, 1.6, -32] },
      { pos: [2.8, 1.5, -25], look: [-3, 1.6, -27] },
      { pos: [-2.6, 1.9, -30], look: [3, 1.4, -33] },
      { pos: [0, 2.8, -34], look: [0, 3.2, -41] },
      { pos: [2.5, 1.4, -38], look: [0, 1.3, -40] },
      { pos: [-2.2, 3.4, -27], look: [0, 1, -35] },
    ],
  },
};

/** Passage entre deux salles : points obligés (portes, couloir) pour ne jamais traverser un mur. */
export function travelPath(from: RoomId, to: RoomId): [number, number, number][] {
  const door: [number, number, number] = [0, EYE, -8.2];
  const corridor: [number, number, number] = [0, EYE, -13];
  const archEntry: [number, number, number] = [0, EYE, -19];
  if (from === "nexus" && to === "archives") return [[0, EYE, -4], door, corridor, archEntry];
  if (from === "archives" && to === "nexus") return [archEntry, corridor, door, [0, EYE, -3]];
  return [];
}

/** Zones où l'on peut marcher : on reste toujours dans une salle ou un couloir. */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function constrain(x: number, z: number): [number, number] {
  // Archives
  if (z <= -18) return [clamp(x, -4.1, 4.1), Math.max(-40.6, z)];
  // Couloir : on n'y entre que par l'ouverture nord du Nexus
  if (z < -7.9) return [clamp(x, -1.1, 1.1), z];
  if (z < -7.4 && Math.abs(x) <= 1.1) return [x, z];
  if (z < -7.4) z = -7.4;
  // Nexus : disque
  const r = Math.hypot(x, z);
  if (r > 7.8) return [(x * 7.8) / r, (z * 7.8) / r];
  return [x, z];
}

export function roomFromPath(pathname: string): { lang: Lang; room: RoomId } | null {
  const m = pathname.match(/^\/(fr|en)\/([^/]+)\/?$/);
  if (!m) return null;
  const lang = m[1] as Lang;
  const seg = m[2];
  if (seg === "monde" || seg === "world") return { lang, room: "nexus" };
  if (seg === "journal" || seg === "insights") return { lang, room: "archives" };
  return null;
}

export function roomPath(lang: Lang, room: RoomId) {
  return room === "nexus" ? localePath(lang, "world") : localePath(lang, "insights");
}

/** Les portes du Nexus. `room` = salle 3D déjà construite ; sinon la porte mène à la page classique. */
export const DOORS: { key: "insights" | "projects" | "services" | "studio" | "contact"; room?: RoomId; angle: number }[] = [
  { key: "insights", room: "archives", angle: 0 },
  { key: "projects", angle: 1.15 },
  { key: "services", angle: 2.3 },
  { key: "studio", angle: -2.3 },
  { key: "contact", angle: -1.15 },
];
