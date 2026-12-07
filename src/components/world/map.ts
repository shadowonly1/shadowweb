import type { Lang, RouteKey } from "@/i18n/config";
import { localePath } from "@/i18n/config";
import type { RoomId, WingId } from "./store";

/**
 * Plan du monde (unités = mètres). Toutes les salles sont dans la même scène, reliées par des couloirs :
 * la caméra voyage réellement de l'une à l'autre.
 *
 * Le Nexus est un cercle (r = 9,4) au centre. Chaque rubrique est une aile qui part de sa porte,
 * dans sa propre direction : un couloir (8 → 18 m), puis la salle (18 m → fond).
 * Chaque aile est dessinée dans un repère local « vers le nord » (avancer = z négatif),
 * puis tournée de son angle : une seule façon de construire, cinq salles cohérentes.
 *
 *                 ARCHIVES (0)
 *     SIGNAL (-1,15)        EXPOSITION (1,15)
 *              ── NEXUS ──
 *     STUDIO (-2,3)          FORGE (2,3)
 */
export const EYE = 1.62;
export const CORRIDOR_HALF = 1.2;

export type Vec3 = [number, number, number];
export type Pose = { pos: Vec3; look: Vec3 };

export type Wing = { angle: number; start: number; end: number; half: number; height: number; route: RouteKey };

export const WINGS: Record<WingId, Wing> = {
  archives: { angle: 0, start: 18, end: 41, half: 4.6, height: 6, route: "insights" },
  exhibition: { angle: 1.15, start: 18, end: 42, half: 6.2, height: 6.5, route: "projects" },
  forge: { angle: 2.3, start: 18, end: 37, half: 6.5, height: 7, route: "services" },
  studio: { angle: -2.3, start: 18, end: 36, half: 7, height: 8, route: "studio" },
  signal: { angle: -1.15, start: 18, end: 32, half: 6, height: 7, route: "contact" },
};
export const WING_IDS = Object.keys(WINGS) as WingId[];

/** Repère local d'une aile → monde. Local : x = latéral, z = -distance depuis le centre du Nexus. */
export function toWorld(angle: number, [x, y, z]: Vec3): Vec3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c - z * s, y, x * s + z * c];
}
export function toLocal(angle: number, x: number, z: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [x * c + z * s, -x * s + z * c];
}
export const wingPose = (w: WingId, p: Pose): Pose => ({ pos: toWorld(WINGS[w].angle, p.pos), look: toWorld(WINGS[w].angle, p.look) });

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Angle d'un point vu du centre, dans la même convention que les portes */
const angleOf = (x: number, z: number) => Math.atan2(x, -z);

/** Pose d'arrivée dans chaque aile, et visite cinématique (repère local) */
const LOCAL: Record<WingId, { entry: Pose; cinematic: Pose[] }> = {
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
  exhibition: {
    entry: { pos: [0, EYE, -20.4], look: [0, 2.2, -34] },
    cinematic: [
      { pos: [0, 2.4, -20], look: [0, 2.6, -42] },
      { pos: [-2.6, 1.7, -25], look: [6, 2.1, -27] },
      { pos: [2.6, 1.8, -31], look: [-6, 2.1, -33] },
      { pos: [0, 2.2, -37.5], look: [0, 3.2, -42] },
      { pos: [-2.4, 2.8, -34], look: [6, 1.9, -30] },
      { pos: [2.2, 2.0, -24], look: [-6, 2.1, -22] },
    ],
  },
  forge: {
    entry: { pos: [0, EYE, -20.4], look: [0, 2.2, -33] },
    cinematic: [
      { pos: [0, 2.6, -20], look: [0, 2.4, -33] },
      { pos: [-1, 1.7, -24.5], look: [-2.8, 1.9, -22] },
      { pos: [1, 1.8, -28.5], look: [2.8, 1.9, -26.2] },
      { pos: [0, 2.2, -31], look: [0, 3, -34.5] },
      { pos: [-3.8, 3.2, -33], look: [0, 2.4, -34.5] },
      { pos: [1.2, 2.4, -24], look: [-2.8, 2, -30.4] },
    ],
  },
  studio: {
    entry: { pos: [0, EYE, -20.4], look: [0, 2.9, -32] },
    cinematic: [
      { pos: [0, 2.4, -20], look: [0, 3.4, -36] },
      { pos: [-5.2, 1.8, -23], look: [-4.3, 2.2, -27.5] },
      { pos: [-1.5, 1.6, -27], look: [0, 4.6, -36] },
      { pos: [5.2, 2.2, -23], look: [4.3, 2.2, -27.5] },
      { pos: [2, 3.2, -30], look: [0, 6.2, -36] },
      { pos: [-2, 2.6, -31], look: [0, 1.5, -22] },
    ],
  },
  signal: {
    entry: { pos: [0, EYE, -19.4], look: [0, 1.75, -27] },
    cinematic: [
      { pos: [0, 2.0, -19.5], look: [0, 2.4, -32] },
      { pos: [-3.4, 1.7, -23], look: [2.6, 4.5, -27] },
      { pos: [-1, 1.5, -29.5], look: [2.6, 5.5, -27] },
      { pos: [3.4, 2.2, -30.5], look: [0, 3.2, -32] },
      { pos: [-2.6, 1.8, -21.5], look: [6, 1.8, -23] },
    ],
  },
};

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
  ...(Object.fromEntries(
    WING_IDS.map((w) => [w, { entry: wingPose(w, LOCAL[w].entry), cinematic: LOCAL[w].cinematic.map((p) => wingPose(w, p)) }]),
  ) as Record<WingId, { entry: Pose; cinematic: Pose[] }>),
};

/** Pose d'arrivée : au Nexus, on ressort face au gardien, dos à la porte que l'on vient de passer. */
export function arrival(room: RoomId, from: RoomId | null): Pose {
  if (room === "nexus" && from && from !== "nexus") {
    return { pos: toWorld(WINGS[from].angle, [0, EYE, -5.4]), look: [0, 1.9, 0] };
  }
  return ROOMS[room].entry;
}

const along = (w: WingId, d: number): Vec3 => toWorld(WINGS[w].angle, [0, EYE, -d]);

/** Arc autour du socle de GHOST, pour passer d'une porte à l'autre sans traverser le centre */
function arc(a0: number, a1: number, r = 4.6): Vec3[] {
  const d = wrap(a1 - a0);
  if (Math.abs(d) < 0.35) return [];
  const steps = Math.max(1, Math.ceil(Math.abs(d) / 0.55));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = a0 + (d * i) / steps;
    return [Math.sin(a) * r, EYE, -Math.cos(a) * r] as Vec3;
  });
}

/**
 * Passage entre deux salles : points obligés (couloirs, portes, tour du socle) pour ne jamais traverser un mur.
 * `pos` = position actuelle de la caméra (x, z).
 */
export function travelPath(from: RoomId, to: RoomId, pos: [number, number]): Vec3[] {
  const pts: Vec3[] = [];
  let a0 = angleOf(pos[0], pos[1]);
  if (from !== "nexus") {
    pts.push(along(from, 19), along(from, 13), along(from, 8.2));
    a0 = WINGS[from].angle;
  }
  if (to === "nexus") return pts;
  pts.push(...arc(a0, WINGS[to].angle));
  pts.push(along(to, 8.2), along(to, 13), along(to, 18.6));
  return pts;
}

/** Zones où l'on peut marcher : on reste toujours dans une salle ou un couloir. */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function constrain(x: number, z: number): [number, number] {
  const r = Math.hypot(x, z);
  if (r < 7.3) return [x, z];
  // Aile la plus proche en direction
  const a = angleOf(x, z);
  let wing: Wing = WINGS.archives;
  let best = Infinity;
  for (const w of WING_IDS) {
    const d = Math.abs(wrap(a - WINGS[w].angle));
    if (d < best) {
      best = d;
      wing = WINGS[w];
    }
  }
  const [lat, lz] = toLocal(wing.angle, x, z);
  const f = -lz;
  const inside = f > 7.9 || (f > 7.3 && Math.abs(lat) <= CORRIDOR_HALF - 0.1);
  if (inside) {
    let L = lat;
    let F = f;
    if (F >= wing.start) {
      L = clamp(L, -(wing.half - 0.55), wing.half - 0.55);
      F = Math.min(F, wing.end - 0.5);
    } else if (Math.abs(L) > CORRIDOR_HALF - 0.1 && F > wing.start - 1) {
      // On longe le mur d'entrée de la salle : on reste dans la salle
      F = wing.start;
      L = clamp(L, -(wing.half - 0.55), wing.half - 0.55);
    } else {
      L = clamp(L, -(CORRIDOR_HALF - 0.1), CORRIDOR_HALF - 0.1);
    }
    const [wx, , wz] = toWorld(wing.angle, [L, 0, -F]);
    return [wx, wz];
  }
  // Nexus : disque
  if (r > 7.8) return [(x * 7.8) / r, (z * 7.8) / r];
  return [x, z];
}

const SEGMENTS: Record<string, RoomId> = {
  monde: "nexus",
  world: "nexus",
  journal: "archives",
  insights: "archives",
  projets: "exhibition",
  projects: "exhibition",
  services: "forge",
  studio: "studio",
  contact: "signal",
};

export function roomFromPath(pathname: string): { lang: Lang; room: RoomId } | null {
  // L'accueil est l'entrée du monde : le Nexus
  const home = pathname.match(/^\/(fr|en)\/?$/);
  if (home) return { lang: home[1] as Lang, room: "nexus" };
  const m = pathname.match(/^\/(fr|en)\/([^/]+)\/?$/);
  if (!m) return null;
  const room = SEGMENTS[m[2]];
  return room ? { lang: m[1] as Lang, room } : null;
}

export function roomPath(lang: Lang, room: RoomId) {
  return room === "nexus" ? localePath(lang, "home") : localePath(lang, WINGS[room].route);
}

/** Les portes du Nexus : une par rubrique, chacune ouvre sur son aile. */
export const DOORS: { key: "insights" | "projects" | "services" | "studio" | "contact"; room: WingId; angle: number }[] = [
  { key: "insights", room: "archives", angle: WINGS.archives.angle },
  { key: "projects", room: "exhibition", angle: WINGS.exhibition.angle },
  { key: "services", room: "forge", angle: WINGS.forge.angle },
  { key: "studio", room: "studio", angle: WINGS.studio.angle },
  { key: "contact", room: "signal", angle: WINGS.signal.angle },
];

export const focusKey = (f: NonNullable<import("./store").Focus>) =>
  f.kind === "item" ? `item:${f.room}:${f.id}` : f.kind === "door" ? `door:${f.target}` : `relic:${f.id}`;
