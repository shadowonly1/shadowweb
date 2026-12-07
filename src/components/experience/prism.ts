/**
 * Prisme triangulaire en vraie 3D, projeté dans un SVG sans bibliothèque.
 * C'est l'objet héros de la page /experience : il traverse toutes les scènes, comme le dessous de verre d'Oryzo.
 * La géométrie est calculée à chaque image (rotation → perspective → ombrage de Lambert).
 */

export type Pose = {
  /** Centre du prisme, en fraction de la largeur / hauteur de l'écran */
  x: number;
  y: number;
  /** Taille, en fraction du plus petit côté de l'écran */
  s: number;
  rx: number;
  ry: number;
  rz: number;
  /** 0 → 1 : rayon de lumière blanche qui entre dans le prisme */
  beam: number;
  /** 0 → 1 : la lumière se divise en trois faisceaux (DEV · DESIGN · AI) */
  split: number;
  /** 0 → 1 : passage en plan technique (fil de fer, cotes) */
  wire: number;
  /** Opacité générale */
  o: number;
};

export const REST: Pose = { x: 0.5, y: 0.5, s: 0.34, rx: -18, ry: 24, rz: 0, beam: 0, split: 0, wire: 0, o: 1 };

type V3 = [number, number, number];

// Section : triangle équilatéral pointe en haut, extrudé sur Z.
const DEPTH = 0.62;
const TRI: [number, number][] = [90, 210, 330].map((a) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]);
const VERTS: V3[] = [...TRI.map(([x, y]) => [x, y, DEPTH] as V3), ...TRI.map(([x, y]) => [x, y, -DEPTH] as V3)];
// Faces (sommets dans l'ordre anti-horaire vu de l'extérieur)
const FACES: number[][] = [
  [0, 1, 2], // avant
  [5, 4, 3], // arrière
  [0, 3, 4, 1], // côté gauche
  [1, 4, 5, 2], // base
  [2, 5, 3, 0], // côté droit
];
const EDGES: [number, number][] = [
  [0, 1], [1, 2], [2, 0],
  [3, 4], [4, 5], [5, 3],
  [0, 3], [1, 4], [2, 5],
];

// Lumière : en haut à gauche, légèrement devant
const LIGHT = norm([-0.55, 0.65, 0.55]);

function norm(v: V3): V3 {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
}
function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a: V3, b: V3): V3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function dot(a: V3, b: V3) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function rotate([x, y, z]: V3, rx: number, ry: number, rz: number): V3 {
  const [a, b, c] = [rx, ry, rz].map((d) => (d * Math.PI) / 180);
  // X
  let y1 = y * Math.cos(a) - z * Math.sin(a);
  let z1 = y * Math.sin(a) + z * Math.cos(a);
  // Y
  const x2 = x * Math.cos(b) + z1 * Math.sin(b);
  const z2 = -x * Math.sin(b) + z1 * Math.cos(b);
  // Z
  const x3 = x2 * Math.cos(c) - y1 * Math.sin(c);
  y1 = x2 * Math.sin(c) + y1 * Math.cos(c);
  z1 = z2;
  return [x3, y1, z1];
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Courbe de la maison : cubic-bezier(0.22, 1, 0.36, 1), approchée */
export const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
/** Progression locale d'une fenêtre [a, b] dans p */
export const seg = (p: number, a: number, b: number) => ease((p - a) / (b - a));

export function mix(a: Pose, b: Pose, t: number): Pose {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => (o[k] = lerp(a[k], b[k], t)));
  return o;
}

// Couleurs de la charte (Night → Deep → Petrol → Electric)
const RAMP: [number, number, number][] = [
  [9, 12, 13],
  [20, 35, 38],
  [38, 71, 78],
  [47, 111, 120],
  [95, 179, 186],
];
function shade(t: number) {
  const x = clamp01(t) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  const c = RAMP[i].map((v, k) => Math.round(lerp(v, RAMP[i + 1][k], f)));
  return `rgb(${c[0]} ${c[1]} ${c[2]})`;
}

export type PrismEls = {
  faces: SVGPathElement[];
  edges: SVGPathElement;
  hidden: SVGPathElement;
  rings: SVGGElement;
  beamIn: SVGPathElement;
  beams: SVGPathElement[];
  glow: SVGCircleElement;
  root: SVGGElement;
};

/** Dessine le prisme et ses rayons pour une pose donnée, dans un SVG de w × h pixels. */
export function drawPrism(el: PrismEls, pose: Pose, w: number, h: number) {
  const size = Math.min(w, h) * pose.s;
  const cx = w * pose.x;
  const cy = h * pose.y;
  const f = 5; // distance de la caméra (perspective douce)

  const world = VERTS.map((v) => rotate(v, pose.rx, pose.ry, pose.rz));
  const proj = world.map(([x, y, z]) => {
    const k = f / (f - z);
    return [cx + x * k * size, cy - y * k * size] as [number, number];
  });
  const path = (ids: number[]) => "M" + ids.map((i) => `${proj[i][0].toFixed(1)},${proj[i][1].toFixed(1)}`).join("L") + "Z";

  const solid = 1 - pose.wire;
  FACES.forEach((ids, fi) => {
    const p = el.faces[fi];
    const n = norm(cross(sub(world[ids[1]], world[ids[0]]), sub(world[ids[2]], world[ids[0]])));
    const visible = n[2] > 0.001;
    if (!visible) {
      p.setAttribute("d", "");
      return;
    }
    const lambert = Math.max(0, dot(n, LIGHT));
    p.setAttribute("d", path(ids));
    p.setAttribute("fill", shade(0.12 + lambert * 0.78 + pose.split * 0.1));
    p.setAttribute("fill-opacity", (solid * 0.96).toFixed(3));
  });

  // Arêtes : visibles en trait plein, cachées en pointillés (plan technique)
  const visibleEdge = (a: number, b: number) =>
    FACES.some((ids) => {
      if (!ids.includes(a) || !ids.includes(b)) return false;
      const n = cross(sub(world[ids[1]], world[ids[0]]), sub(world[ids[2]], world[ids[0]]));
      return n[2] > 0.001;
    });
  let dv = "";
  let dh = "";
  EDGES.forEach(([a, b]) => {
    const line = `M${proj[a][0].toFixed(1)},${proj[a][1].toFixed(1)}L${proj[b][0].toFixed(1)},${proj[b][1].toFixed(1)}`;
    if (visibleEdge(a, b)) dv += line;
    else dh += line;
  });
  el.edges.setAttribute("d", dv);
  el.edges.setAttribute("stroke-opacity", (0.35 + pose.wire * 0.55).toFixed(3));
  el.hidden.setAttribute("d", dh);
  el.hidden.setAttribute("stroke-opacity", (pose.wire * 0.6).toFixed(3));

  // Cercles de construction (plan technique)
  el.rings.setAttribute("transform", `translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(size / 100).toFixed(4)})`);
  el.rings.setAttribute("opacity", pose.wire.toFixed(3));

  // Halo
  el.glow.setAttribute("cx", cx.toFixed(1));
  el.glow.setAttribute("cy", cy.toFixed(1));
  el.glow.setAttribute("r", (size * 1.9).toFixed(1));
  el.glow.setAttribute("opacity", (0.35 + pose.split * 0.45).toFixed(3));

  // Rayons : la lumière entre à gauche, ressort divisée à droite
  const entry: [number, number] = [cx - size * 0.45, cy + size * 0.05];
  const exit: [number, number] = [cx + size * 0.35, cy - size * 0.02];
  el.beamIn.setAttribute("d", `M0,${(cy + size * 0.55).toFixed(1)}L${entry[0].toFixed(1)},${entry[1].toFixed(1)}`);
  el.beamIn.style.strokeDashoffset = String(1 - pose.beam);
  el.beamIn.style.opacity = String(clamp01(pose.beam * 5));
  const targets = [0.3, 0.5, 0.7];
  el.beams.forEach((b, i) => {
    b.setAttribute("d", `M${exit[0].toFixed(1)},${exit[1].toFixed(1)}L${(w * 0.86).toFixed(1)},${(h * targets[i]).toFixed(1)}`);
    b.style.strokeDashoffset = String(1 - seg(pose.split, i * 0.12, 0.7 + i * 0.12));
    b.style.opacity = String(clamp01(pose.split * 5));
  });

  el.root.setAttribute("opacity", pose.o.toFixed(3));
}
