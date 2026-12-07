"use client";

import { useEffect, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { EYE, WINGS, wingPose } from "../map";
import { world, useItems, useWorld, type WorldItem } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { COLORS, FONT_REGULAR, Hologram, Label, Strip, isClick, useHoverCursor, useVideoTexture } from "./parts";
import { BackDoor, RoomShell, openItem } from "./Wing";

const { start, end, half } = WINGS.signal;
const Z0 = -start;
const Z1 = -end;
const ZA = Z0 - 9; // antenne
const ZC = Z0 - 4.2; // console

/**
 * Le Signal : la salle de transmission. Une antenne émet en continu ; la console ouvre le vrai formulaire
 * de contact (HTML, accessible) sans quitter le monde ; les canaux directs sont gravés sur le mur.
 */
export function Signal({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const channels = useItems("signal").slice(0, 4);
  const awaken = useVideoTexture("/ghost/awaken-m.mp4", room === "signal");

  return (
    <group>
      <RoomShell id="signal" wall={"#0a1214"} floor={"#090e10"} accent={COLORS.sky} />
      <Antenna />
      <Console title={t.signalConsole} sub={t.signalConsoleSub} />
      {channels.map((c, i) => (
        <Channel key={c.id} item={c} index={i} />
      ))}
      {awaken && (
        <group position={[0, 3.4, Z1 + 0.12]}>
          <Hologram texture={awaken} width={4.6} height={2.59} opacity={0.85} edge={0.1} />
        </group>
      )}
      <BackDoor id="signal" label={t.back} onBack={onBack} />
    </group>
  );
}

/** Antenne : mât, parabole, ondes qui s'éloignent (anneaux additifs, aucune lumière ajoutée) */
function Antenna() {
  const waves = useRef<THREE.Group>(null);
  const dish = useRef<THREE.Group>(null);
  useFrame(({ clock }, dt) => {
    const g = waves.current;
    if (g) {
      g.children.forEach((c, i) => {
        const p = (clock.elapsedTime * 0.35 + i / g.children.length) % 1;
        c.scale.setScalar(0.4 + p * 4.2);
        ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.45;
      });
    }
    if (dish.current) dish.current.rotation.y += dt * 0.15;
  });
  return (
    <group position={[2.6, 0, ZA]}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[1.4, 1.6, 0.3, 8]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.07, 0.12, 5, 12]} />
        <meshStandardMaterial color={"#20373b"} roughness={0.3} metalness={0.9} />
      </mesh>
      <group ref={dish} position={[0, 5.1, 0]}>
        <mesh rotation={[-0.7, 0, 0]}>
          <sphereGeometry args={[1.1, 32, 12, 0, Math.PI * 2, 0, 0.9]} />
          <meshStandardMaterial color={"#1a2d31"} roughness={0.35} metalness={0.85} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.25, 0.4]}>
          <sphereGeometry args={[0.07, 12, 8]} />
          <meshBasicMaterial color={COLORS.gold} toneMapped={false} />
        </mesh>
      </group>
      <group ref={waves} position={[0, 5.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i}>
            <torusGeometry args={[0.5, 0.012, 6, 64]} />
            <meshBasicMaterial color={COLORS.sky} transparent opacity={0.3} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {[1.8, 2.6].map((r) => (
        <mesh key={r} position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.02, 72]} />
          <meshBasicMaterial color={COLORS.sky} transparent opacity={0.3} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Console d'émission : ouvre le formulaire de contact par-dessus le monde */
function Console({ title, sub }: { title: string; sub: string }) {
  const { hover, bind } = useHoverCursor();
  const sheet = useWorld((s) => s.sheet);
  const btn = useRef<THREE.MeshBasicMaterial>(null);
  useEffect(() => {
    focusPoses.set("item:signal:console", wingPose("signal", { pos: [0, EYE + 0.1, ZC + 2.2], look: [0, 1.1, ZC] }));
  }, []);
  useFrame(({ clock }) => {
    if (btn.current) btn.current.opacity = hover ? 1 : 0.7 + 0.3 * Math.sin(clock.elapsedTime * 2.4);
  });
  const active = hover || sheet;
  return (
    <group
      position={[0, 0, ZC]}
      {...bind}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        world.set({ sheet: true, focus: null, mode: "explore" });
      }}
    >
      <mesh position={[0, 0.48, 0]}>
        <boxGeometry args={[2.6, 0.96, 0.9]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.4} metalness={0.7} />
      </mesh>
      <group position={[0, 1.05, 0.05]} rotation={[0.75, 0, 0]}>
        <mesh>
          <boxGeometry args={[2.4, 0.04, 0.8]} />
          <meshStandardMaterial color={active ? "#1d3a3f" : "#132629"} roughness={0.4} metalness={0.6} />
        </mesh>
        <Label position={[0, 0.025, -0.14]} rotation={[-Math.PI / 2, 0, 0]} size={0.12} letterSpacing={0.12} color={active ? COLORS.gold : COLORS.ice}>
          {title.toUpperCase()}
        </Label>
        <Label position={[0, 0.025, 0.04]} rotation={[-Math.PI / 2, 0, 0]} size={0.05} letterSpacing={0.25} color={COLORS.mist} font={FONT_REGULAR}>
          {sub.toUpperCase()}
        </Label>
        <mesh position={[0, 0.024, 0.24]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.07, 32]} />
          <meshBasicMaterial ref={btn} color={COLORS.gold} transparent toneMapped={false} />
        </mesh>
      </group>
      <Strip length={2.6} width={0.02} color={COLORS.gold} intensity={active ? 1 : 0.5} position={[0, 0.02, 0.46]} rotation={[0, 0, Math.PI / 2]} />
    </group>
  );
}

/** Un canal direct (e-mail, téléphone, WhatsApp, adresse) : une plaque lumineuse sur le mur de gauche */
function Channel({ item, index }: { item: WorldItem; index: number }) {
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "item" && focus.room === "signal" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const side = index < 2 ? -1 : 1;
  const z = Z0 - 3.4 - (index % 2) * 3.4;
  useEffect(() => {
    focusPoses.set(`item:signal:${item.id}`, wingPose("signal", { pos: [side * (half - 2.6), EYE, z], look: [side * half, 1.9, z] }));
  }, [item.id, side, z]);
  const active = hover || open;
  return (
    <group position={[side * (half - 0.05), 1.9, z]} rotation={[0, -side * (Math.PI / 2), 0]} {...bind} onClick={openItem("signal", item.id, open)}>
      <mesh>
        <planeGeometry args={[2.3, 1.0]} />
        <meshStandardMaterial color={active ? "#163033" : "#0f1d1f"} roughness={0.6} metalness={0.5} />
      </mesh>
      <Strip length={2.3} width={0.015} color={active ? COLORS.gold : COLORS.sky} intensity={0.9} position={[0, -0.5, 0.01]} rotation={[0, 0, Math.PI / 2]} />
      <Label position={[-1.05, 0.22, 0.01]} anchorX="left" size={0.055} letterSpacing={0.3} color={COLORS.gold} font={FONT_REGULAR}>
        {item.meta.toUpperCase()}
      </Label>
      <Label position={[-1.05, -0.08, 0.01]} anchorX="left" size={0.13} maxWidth={2.1} color={active ? COLORS.gold : COLORS.ice}>
        {item.title}
      </Label>
    </group>
  );
}
