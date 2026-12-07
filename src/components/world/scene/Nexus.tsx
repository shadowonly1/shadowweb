"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { DOORS, EYE } from "../map";
import { world, useWorld } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { BrandMarkFlat, COLORS, FONT_REGULAR, Hologram, Label, Strip, isClick, useHoverCursor, useVideoTexture, YBillboard } from "./parts";

const R_DOOR = 8.55;

/** Le Nexus : salle circulaire au cœur du monde. GHOST 001 au centre, une porte par rubrique. */
export function Nexus({ lang, onDoor }: { lang: Lang; onDoor: (key: (typeof DOORS)[number]["key"]) => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const video = useVideoTexture("/ghost/protector-m.mp4", room === "nexus");

  return (
    <group>
      <NexusShell />
      {/* GHOST 001 : la vidéo d'origine, projetée au-dessus du socle */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[1.25, 1.45, 0.5, 48]} />
          <meshStandardMaterial color={COLORS.deep} roughness={0.6} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.505, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.08, 64]} />
          <meshBasicMaterial color={COLORS.gold} toneMapped={false} />
        </mesh>
        <HoloCone />
        {video && (
          <YBillboard position={[0, 2.35, 0]}>
            <GhostScreen texture={video} label={t.ghostTitle} />
          </YBillboard>
        )}
        <YBillboard position={[0, 4.55, 0]}>
          <BrandMarkFlat width={0.9} />
        </YBillboard>
      </group>
      {DOORS.map((d) => (
        <Door key={d.key} angle={d.angle} label={t.doors[d.key]} sub={t.doorsSub[d.key]} open onOpen={() => onDoor(d.key)} doorKey={d.key} />
      ))}
      <Floor />
    </group>
  );
}

function GhostScreen({ texture, label }: { texture: THREE.Texture; label: string }) {
  const { hover, bind } = useHoverCursor();
  useEffect(() => {
    focusPoses.set("relic:ghost", { pos: [0, 2.2, 3.4], look: [0, 2.3, 0] });
  }, []);
  return (
    <group
      {...bind}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        world.set({ focus: { kind: "relic", id: "ghost" } });
      }}
    >
      <Hologram texture={texture} width={2.7} height={1.8} opacity={hover ? 1 : 0.92} />
      <Label position={[0, -1.08, 0.01]} size={0.075} color={COLORS.mist} letterSpacing={0.25} font={FONT_REGULAR}>
        {label.toUpperCase()}
      </Label>
    </group>
  );
}

/** Faisceau de projection : un cône additif, sans lumière dynamique. */
function HoloCone() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) (ref.current.material as THREE.MeshBasicMaterial).opacity = 0.035 + 0.012 * Math.sin(clock.elapsedTime * 2.1);
  });
  return (
    <mesh ref={ref} position={[0, 1.45, 0]}>
      <cylinderGeometry args={[1.45, 1.0, 1.9, 48, 1, true]} />
      <meshBasicMaterial color={COLORS.sky} transparent opacity={0.04} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

/** Ouverture de chaque porte dans le mur circulaire (angle du cylindre three = π − angle de la porte) */
const OPEN_HALF = Math.asin(1.2 / 9.4); // exactement la largeur du couloir
const DOOR_THETAS = DOORS.map((d) => Math.PI - d.angle).map((t) => ((t % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).sort((a, b) => a - b);

function NexusShell() {
  const strips = useMemo(() => Array.from({ length: 30 }, (_, i) => (i / 30) * Math.PI * 2), []);
  // Un pan de mur entre deux portes successives
  const segments = useMemo(
    () =>
      DOOR_THETAS.map((t, i) => {
        const next = i + 1 < DOOR_THETAS.length ? DOOR_THETAS[i + 1] : DOOR_THETAS[0] + Math.PI * 2;
        return { start: t + OPEN_HALF, length: next - t - OPEN_HALF * 2 };
      }),
    [],
  );
  return (
    <group>
      {/* Mur circulaire, percé d'une porte par aile */}
      {segments.map((sg) => (
        <mesh key={sg.start} position={[0, 3.5, 0]}>
          <cylinderGeometry args={[9.4, 9.4, 7, 48, 1, true, sg.start, sg.length]} />
          <meshStandardMaterial color={"#0b1517"} roughness={0.95} side={THREE.BackSide} />
        </mesh>
      ))}
      {strips.map((a, i) => {
        if (DOOR_THETAS.some((t) => Math.abs(wrap(a - t)) < 0.26)) return null; // pas de néon dans les ouvertures
        return <Strip key={i} length={6.2} width={0.025} intensity={i % 3 === 0 ? 0.55 : 0.18} position={[Math.sin(a) * 9.35, 3.4, Math.cos(a) * 9.35]} rotation={[0, a + Math.PI, 0]} />;
      })}
      {/* Anneau de lumière au plafond */}
      <mesh position={[0, 7, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8.6, 9.4, 96]} />
        <meshBasicMaterial color={COLORS.electric} toneMapped={false} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function Floor() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (!isClick(e)) return;
          e.stopPropagation();
          window.dispatchEvent(new CustomEvent("world:walk", { detail: e.point }));
        }}
      >
        <circleGeometry args={[9.4, 72]} />
        <meshStandardMaterial color={"#0a1012"} roughness={0.55} metalness={0.5} />
      </mesh>
      {[2.2, 4.4, 7.85].map((r, i) => (
        <mesh key={r} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + (i === 2 ? 0.05 : 0.015), 128]} />
          <meshBasicMaterial color={i === 0 ? COLORS.gold : COLORS.sky} transparent opacity={i === 0 ? 0.5 : 0.25} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Une porte du Nexus : cadre, panneau lumineux, nom de la salle gravé au-dessus. */
function Door({ angle, label, sub, open, onOpen, doorKey }: { angle: number; label: string; sub: string; open: boolean; onOpen: () => void; doorKey: string }) {
  const { hover, bind } = useHoverCursor();
  const panel = useRef<THREE.Mesh>(null);
  const x = Math.sin(angle) * R_DOOR;
  const z = -Math.cos(angle) * R_DOOR;
  useEffect(() => {
    const k = 5.2 / R_DOOR;
    focusPoses.set(`door:${doorKey}`, { pos: [x * k, EYE, z * k], look: [x, 1.9, z] });
  }, [x, z, doorKey]);
  useFrame((_, dt) => {
    const m = panel.current?.material as THREE.MeshBasicMaterial | undefined;
    if (m) m.opacity += ((hover ? 0.5 : open ? 0.12 : 0.26) - m.opacity) * Math.min(1, dt * 8);
  });
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!isClick(e)) return;
    e.stopPropagation();
    onOpen();
  };
  const W = open ? 2.4 : 1.9; // largeur du couloir derrière
  const H = 3.4;
  return (
    <group position={[x, 0, z]} rotation={[0, -angle, 0]}>
      {/* Montants et linteau */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[(s * (W + 0.18)) / 2, H / 2, 0]}>
          <boxGeometry args={[0.18, H, 0.3]} />
          <meshStandardMaterial color={COLORS.petrol} roughness={0.4} metalness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, H + 0.09, 0]}>
        <boxGeometry args={[W + 0.36, 0.18, 0.3]} />
        <meshStandardMaterial color={COLORS.petrol} roughness={0.4} metalness={0.6} />
      </mesh>
      <Strip length={W} width={0.02} color={hover ? COLORS.gold : COLORS.sky} position={[0, H - 0.04, 0.16]} rotation={[0, 0, Math.PI / 2]} />
      {/* Panneau : lumière de l'autre côté (porte ouverte = couloir réel derrière) */}
      <mesh ref={panel} position={[0, H / 2, -0.02]} {...bind} onClick={click}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color={open ? COLORS.gold : COLORS.electric} transparent opacity={0.2} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Label position={[0, H + 0.55, 0.05]} size={0.26} letterSpacing={0.18} color={hover ? COLORS.gold : COLORS.ice}>
        {label.toUpperCase()}
      </Label>
      <Label position={[0, H + 0.26, 0.05]} size={0.1} letterSpacing={0.3} color={COLORS.mist} font={FONT_REGULAR}>
        {sub.toUpperCase()}
      </Label>
    </group>
  );
}
