"use client";

import type { ReactNode } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { CORRIDOR_HALF, WINGS } from "../map";
import { world, type WingId } from "../store";
import { COLORS, FONT_REGULAR, Label, Strip, isClick, useHoverCursor, walkHere } from "./parts";

/**
 * Une aile du monde, construite dans son repère local (avancer = z négatif) puis tournée vers sa porte.
 * Toutes les salles partagent ce gabarit : couloir, salle, porte de retour vers le Nexus.
 */
export function WingFrame({ id, children }: { id: WingId; children: ReactNode }) {
  return <group rotation={[0, -WINGS[id].angle, 0]}>{children}</group>;
}

/** Couloir entre le Nexus et la salle (toujours dessiné : on voit la profondeur à travers les portes) */
export function Corridor({ id, accent = COLORS.gold }: { id: WingId; accent?: string }) {
  const W = WINGS[id];
  const f0 = 7.4;
  const len = W.start - f0;
  const zc = -(f0 + len / 2);
  const H = 3.8;
  return (
    <group>
      <mesh position={[0, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} onClick={walkHere}>
        <planeGeometry args={[CORRIDOR_HALF * 2, len]} />
        <meshStandardMaterial color={"#0a1012"} roughness={0.6} metalness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * CORRIDOR_HALF, H / 2, zc]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <planeGeometry args={[len, H]} />
            <meshStandardMaterial color={"#0b1517"} roughness={0.95} />
          </mesh>
          <Strip length={len} width={0.025} color={accent} intensity={0.55} position={[s * (CORRIDOR_HALF - 0.15), 0.006, zc]} rotation={[-Math.PI / 2, 0, 0]} />
        </group>
      ))}
      <mesh position={[0, H, zc]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[CORRIDOR_HALF * 2, len]} />
        <meshStandardMaterial color={"#070b0c"} roughness={1} />
      </mesh>
      {/* Cadres lumineux réguliers : on sent la marche */}
      {Array.from({ length: Math.floor(len / 2.4) }, (_, i) => (
        <Strip key={i} length={CORRIDOR_HALF * 2 - 0.1} width={0.03} color={COLORS.electric} intensity={0.45} position={[0, H - 0.01, -(f0 + 1.4 + i * 2.4)]} rotation={[Math.PI / 2, 0, Math.PI / 2]} />
      ))}
    </group>
  );
}

/** Coque d'une salle : sol, murs, plafond, mur d'entrée percé, rampes lumineuses. */
export function RoomShell({ id, wall = "#0c1618", floor = "#0a1113", ceilingStrips = true, ribs = true, accent = COLORS.gold }: { id: WingId; wall?: string; floor?: string; ceilingStrips?: boolean; ribs?: boolean; accent?: string }) {
  const { start, end, half, height: H } = WINGS[id];
  const Z0 = -start;
  const Z1 = -end;
  const L = end - start;
  const zc = (Z0 + Z1) / 2;
  const sideW = half - CORRIDOR_HALF;
  return (
    <group>
      <mesh position={[0, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} onClick={walkHere}>
        <planeGeometry args={[half * 2, L]} />
        <meshStandardMaterial color={floor} roughness={0.5} metalness={0.5} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * half, H / 2, zc]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <planeGeometry args={[L, H]} />
          <meshStandardMaterial color={wall} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, H, zc]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[half * 2, L]} />
        <meshStandardMaterial color={"#06090a"} roughness={1} />
      </mesh>
      <mesh position={[0, H / 2, Z1]}>
        <planeGeometry args={[half * 2, H]} />
        <meshStandardMaterial color={"#080d0e"} roughness={0.9} />
      </mesh>
      {/* Mur d'entrée, percé pour le couloir */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (CORRIDOR_HALF + sideW / 2), H / 2, Z0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[sideW, H]} />
          <meshStandardMaterial color={wall} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, (3.8 + H) / 2, Z0]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[CORRIDOR_HALF * 2, H - 3.8]} />
        <meshStandardMaterial color={wall} roughness={0.95} />
      </mesh>
      {/* Nervures lumineuses le long des murs : on lit l'espace même dans l'ombre */}
      {ribs &&
        [-1, 1].flatMap((s) =>
          Array.from({ length: Math.floor(L / 4) }, (_, i) => (
            <Strip key={`${s}-${i}`} length={H - 0.8} width={0.03} color={COLORS.electric} intensity={0.32} position={[s * (half - 0.02), H / 2, Z0 - 2 - i * 4]} rotation={[0, -s * (Math.PI / 2), 0]} />
          )),
        )}
      {/* Plinthe lumineuse */}
      {[-1, 1].map((s) => (
        <Strip key={`p${s}`} length={L - 0.4} width={0.02} color={COLORS.electric} intensity={0.4} position={[s * (half - 0.06), 0.006, zc]} rotation={[-Math.PI / 2, 0, 0]} />
      ))}
      {ceilingStrips &&
        [-half * 0.56, 0, half * 0.56].map((x) => (
          <Strip key={x} length={L - 2} width={0.05} color={x === 0 ? accent : COLORS.electric} intensity={x === 0 ? 0.35 : 0.5} position={[x, H - 0.02, zc]} rotation={[Math.PI / 2, 0, 0]} />
        ))}
    </group>
  );
}

/** Porte de retour, côté salle */
export function BackDoor({ id, label, onBack }: { id: WingId; label: string; onBack: () => void }) {
  const { hover, bind } = useHoverCursor();
  const Z0 = -WINGS[id].start;
  return (
    <group position={[0, 0, Z0 - 0.02]}>
      <Label position={[0, 4.15, -0.02]} rotation={[0, Math.PI, 0]} size={0.12} letterSpacing={0.3} color={hover ? COLORS.gold : COLORS.mist} font={FONT_REGULAR}>
        {`← ${label.toUpperCase()}`}
      </Label>
      <mesh
        position={[0, 1.9, 0.6]}
        {...bind}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (!isClick(e)) return;
          e.stopPropagation();
          onBack();
        }}
      >
        <planeGeometry args={[CORRIDOR_HALF * 2, 3.8]} />
        <meshBasicMaterial color={COLORS.electric} transparent opacity={hover ? 0.18 : 0.0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/** Ouvre un objet de la salle (le HUD affiche son panneau ; la caméra vient se placer devant). */
export function openItem(room: WingId, id: string, open: boolean) {
  return (e: ThreeEvent<MouseEvent>) => {
    if (!isClick(e)) return;
    e.stopPropagation();
    world.set({ focus: open ? null : { kind: "item", room, id }, mode: "explore" });
  };
}
