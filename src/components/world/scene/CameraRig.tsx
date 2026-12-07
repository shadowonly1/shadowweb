"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { EYE, ROOMS, arrival, constrain, focusKey, travelPath, type Pose } from "../map";
import { world, useWorld, type RoomId } from "../store";

/** Poses de caméra pour chaque objet que l'on peut « ouvrir » (définies par les salles). */
export const focusPoses = new Map<string, Pose>();

const yawPitch = (from: THREE.Vector3, to: THREE.Vector3) => {
  const d = to.clone().sub(from);
  return { yaw: Math.atan2(d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
};
const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const dampAngle = (a: number, b: number, k: number, dt: number) => a + wrapAngle(b - a) * (1 - Math.exp(-k * dt));

/**
 * Caméra du monde, à hauteur d'yeux.
 * - Exploration : glisser pour regarder, ZQSD/WASD/flèches pour marcher, clic sur le sol pour y aller.
 * - Cinématique : la caméra parcourt seule la salle ; toute action reprend la main.
 * - Ouverture d'un objet : la caméra vient se placer devant lui.
 * - Changement de salle : trajet réel par les portes et le couloir.
 */
export function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, gl } = useThree();
  const room = useWorld((s) => s.room);
  const mode = useWorld((s) => s.mode);
  const focus = useWorld((s) => s.focus);

  const pos = useRef(new THREE.Vector3(...ROOMS.nexus.entry.pos));
  const yaw = useRef(0);
  const pitch = useRef(0);
  const look = useRef({ yaw: 0, pitch: 0 }); // cible du regard
  const walkTarget = useRef<THREE.Vector3 | null>(null);
  const keys = useRef(new Set<string>());
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const travel = useRef<{ curve: THREE.CatmullRomCurve3; t: number; dur: number; look: THREE.Vector3 } | null>(null);
  const cine = useRef(0);
  const prevRoom = useRef<RoomId | null>(null);

  const cineCurves = useMemo(() => {
    const out = {} as Record<RoomId, { pos: THREE.CatmullRomCurve3; look: THREE.CatmullRomCurve3 }>;
    (Object.keys(ROOMS) as RoomId[]).forEach((id) => {
      const poses = ROOMS[id].cinematic;
      out[id] = {
        pos: new THREE.CatmullRomCurve3(poses.map((p) => new THREE.Vector3(...p.pos)), true, "centripetal"),
        look: new THREE.CatmullRomCurve3(poses.map((p) => new THREE.Vector3(...p.look)), true, "centripetal"),
      };
    });
    return out;
  }, []);

  const applyPose = (p: Pose) => {
    pos.current.set(...p.pos);
    const yp = yawPitch(pos.current, new THREE.Vector3(...p.look));
    yaw.current = look.current.yaw = yp.yaw;
    pitch.current = look.current.pitch = yp.pitch;
  };

  // Arrivée dans une salle : trajet réel depuis la salle précédente (couloirs, tour du socle), sinon placement direct
  useEffect(() => {
    if (!room) return;
    const from = prevRoom.current;
    prevRoom.current = room;
    walkTarget.current = null;
    if (!from || from === room) {
      applyPose(ROOMS[room].entry);
      world.set({ travelling: false, prevRoom: null });
      return;
    }
    const end = arrival(room, from);
    if (reduced) {
      applyPose(end);
      world.set({ travelling: false, prevRoom: null, focus: null });
      return;
    }
    const pts = [pos.current.clone(), ...travelPath(from, room, [pos.current.x, pos.current.z]).map((p) => new THREE.Vector3(...p)), new THREE.Vector3(...end.pos)];
    // Points trop proches : la courbe ferait une boucle
    const clean = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.4);
    const curve = new THREE.CatmullRomCurve3(clean, false, "centripetal");
    travel.current = { curve, t: 0, dur: Math.min(6, 1.4 + curve.getLength() / 8.5), look: new THREE.Vector3(...end.look) };
    world.set({ travelling: true, prevRoom: from, focus: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, reduced]);

  // Entrées : clavier et regard au glisser (souris, doigt, stylet)
  useEffect(() => {
    const el = gl.domElement;
    const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
    const MOVE = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight"];
    const down = (e: KeyboardEvent) => {
      if (typing(e.target) || !MOVE.includes(e.code)) return;
      if (e.code.startsWith("Arrow")) e.preventDefault();
      keys.current.add(e.code);
      takeControl();
    };
    const up = (e: KeyboardEvent) => keys.current.delete(e.code);
    const pd = (e: PointerEvent) => {
      drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
      el.setPointerCapture?.(e.pointerId);
    };
    const pm = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      const dy = e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
      d.moved += Math.abs(dx) + Math.abs(dy);
      if (d.moved < 6) return;
      takeControl();
      const k = e.pointerType === "touch" ? 0.006 : 0.0042;
      look.current.yaw += dx * k;
      look.current.pitch = Math.max(-1.1, Math.min(1.1, look.current.pitch - dy * k));
    };
    const pu = () => {
      drag.current = null;
    };
    const blur = () => keys.current.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    el.addEventListener("pointerdown", pd);
    el.addEventListener("pointermove", pm);
    el.addEventListener("pointerup", pu);
    el.addEventListener("pointercancel", pu);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      el.removeEventListener("pointerdown", pd);
      el.removeEventListener("pointermove", pm);
      el.removeEventListener("pointerup", pu);
      el.removeEventListener("pointercancel", pu);
    };
  }, [gl]);

  /** Toute action de l'utilisateur quitte la cinématique et referme l'objet ouvert. */
  function takeControl() {
    const s = world.get();
    if (s.travelling) return;
    if (s.mode === "cinematic") {
      // repart de la pose actuelle de la caméra
      look.current.yaw = yaw.current;
      look.current.pitch = pitch.current;
      world.set({ mode: "explore" });
    }
    if (s.focus) world.set({ focus: null });
  }

  // Clic au sol (émis par les salles) : marcher jusque-là
  useEffect(() => {
    const onWalk = (e: Event) => {
      const p = (e as CustomEvent<THREE.Vector3>).detail;
      if (world.get().travelling) return;
      takeControl();
      walkTarget.current = new THREE.Vector3(p.x, EYE, p.z);
    };
    window.addEventListener("world:walk", onWalk);
    return () => window.removeEventListener("world:walk", onWalk);
  }, []);

  // En entrant en cinématique, on part du point de la boucle le plus proche
  useEffect(() => {
    if (mode !== "cinematic" || !room) return;
    const c = cineCurves[room].pos;
    let best = 0;
    let bestD = Infinity;
    for (let i = 0; i < 60; i++) {
      const d = c.getPointAt(i / 60).distanceTo(pos.current);
      if (d < bestD) {
        bestD = d;
        best = i / 60;
      }
    }
    cine.current = best;
  }, [mode, room, cineCurves]);

  const tmp = useMemo(() => ({ fwd: new THREE.Vector3(), right: new THREE.Vector3(), target: new THREE.Vector3(), lookAt: new THREE.Vector3() }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = world.get();

    if (travel.current) {
      const tr = travel.current;
      tr.t = Math.min(1, tr.t + dt / tr.dur);
      const e = tr.t < 0.5 ? 4 * tr.t ** 3 : 1 - (-2 * tr.t + 2) ** 3 / 2;
      const p = tr.curve.getPointAt(e);
      pos.current.copy(p);
      // Regarder dans le sens de la marche, puis vers la salle à l'arrivée
      const ahead = tr.curve.getPointAt(Math.min(1, e + 0.06));
      const yp = yawPitch(p, tr.t > 0.85 ? tr.look : ahead.setY(p.y));
      look.current.yaw = yp.yaw;
      look.current.pitch = yp.pitch;
      if (tr.t >= 1) {
        travel.current = null;
        world.set({ travelling: false, prevRoom: null });
      }
    } else if (s.focus && focusPoses.get(focusKey(s.focus))) {
      const fp = focusPoses.get(focusKey(s.focus))!;
      tmp.target.set(...fp.pos);
      pos.current.x = damp(pos.current.x, tmp.target.x, 3.2, dt);
      pos.current.y = damp(pos.current.y, tmp.target.y, 3.2, dt);
      pos.current.z = damp(pos.current.z, tmp.target.z, 3.2, dt);
      const yp = yawPitch(pos.current, tmp.lookAt.set(...fp.look));
      look.current.yaw = yp.yaw;
      look.current.pitch = yp.pitch;
    } else if (s.mode === "cinematic" && room && !reduced) {
      cine.current = (cine.current + dt / 60) % 1;
      const c = cineCurves[room];
      tmp.target.copy(c.pos.getPointAt(cine.current));
      pos.current.x = damp(pos.current.x, tmp.target.x, 1.5, dt);
      pos.current.y = damp(pos.current.y, tmp.target.y, 1.5, dt);
      pos.current.z = damp(pos.current.z, tmp.target.z, 1.5, dt);
      const yp = yawPitch(pos.current, c.look.getPointAt(cine.current));
      look.current.yaw = yp.yaw;
      look.current.pitch = yp.pitch;
    } else {
      // Exploration
      const k = keys.current;
      const f = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0);
      const strafe = (k.has("KeyD") ? 1 : 0) - (k.has("KeyA") ? 1 : 0);
      const turn = (k.has("ArrowRight") ? 1 : 0) - (k.has("ArrowLeft") ? 1 : 0);
      look.current.yaw += turn * dt * 1.6;
      const speed = k.has("ShiftLeft") || k.has("ShiftRight") ? 5.2 : 2.8;
      tmp.fwd.set(Math.sin(yaw.current), 0, -Math.cos(yaw.current));
      tmp.right.set(Math.cos(yaw.current), 0, Math.sin(yaw.current));
      if (f || strafe) {
        walkTarget.current = null;
        pos.current.addScaledVector(tmp.fwd, f * speed * dt).addScaledVector(tmp.right, strafe * speed * dt);
      } else if (walkTarget.current) {
        const d = walkTarget.current.clone().sub(pos.current).setY(0);
        const dist = d.length();
        if (dist < 0.08) walkTarget.current = null;
        else {
          pos.current.addScaledVector(d.normalize(), Math.min(dist, 3.2 * dt * Math.min(1, dist + 0.4)));
          const want = Math.atan2(d.x, -d.z);
          look.current.yaw = dampAngle(look.current.yaw, want, 2.2, dt);
        }
      }
      const [x, z] = constrain(pos.current.x, pos.current.z);
      pos.current.x = x;
      pos.current.z = z;
      pos.current.y = damp(pos.current.y, EYE, 4, dt);
    }

    // Le regard rattrape sa cible en douceur (pas de saccade, même à la souris)
    yaw.current = dampAngle(yaw.current, look.current.yaw, travel.current ? 4 : 12, dt);
    pitch.current = damp(pitch.current, look.current.pitch, travel.current ? 4 : 12, dt);
    camera.position.copy(pos.current);
    const cp = Math.cos(pitch.current);
    tmp.lookAt.set(pos.current.x + Math.sin(yaw.current) * cp, pos.current.y + Math.sin(pitch.current), pos.current.z - Math.cos(yaw.current) * cp);
    camera.lookAt(tmp.lookAt);
  });

  return null;
}

export { focusKey };
