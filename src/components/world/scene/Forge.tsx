"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { EYE, WINGS, wingPose } from "../map";
import { useItems, useWorld, type WorldItem } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { COLORS, FONT_REGULAR, Hologram, Label, Strip, useHoverCursor, useVideoTexture } from "./parts";
import { BackDoor, RoomShell, openItem } from "./Wing";

const { start, end, half, height: H } = WINGS.forge;
const Z0 = -start;
const Z1 = -end;
const ROW_X = 2.9;

export function stationSlot(i: number) {
  const side = i % 2 === 0 ? -1 : 1;
  return { side, x: side * ROW_X, z: Z0 - 4 - Math.floor(i / 2) * 4.2 };
}

/** Une forme par atelier : des volumes simples, lisibles, qui tournent sur leur enclume. */
const SHAPES = [
  () => new THREE.OctahedronGeometry(0.42, 0),
  () => new THREE.IcosahedronGeometry(0.42, 0),
  () => new THREE.TorusKnotGeometry(0.26, 0.07, 80, 10),
  () => new THREE.DodecahedronGeometry(0.4, 0),
  () => new THREE.BoxGeometry(0.55, 0.55, 0.55),
  () => new THREE.TetrahedronGeometry(0.5, 0),
];

/**
 * La Forge : chaque service est un atelier, une enclume où un volume se façonne.
 * Au fond, le cœur de la forge et la vidéo d'origine « Creation » de GHOST 001.
 */
export function Forge({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const items = useItems("forge").slice(0, 8);
  const creation = useVideoTexture("/ghost/creation-m.mp4", room === "forge");
  const zCore = Z1 + 3.2;

  return (
    <group>
      <RoomShell id="forge" wall={"#0c1213"} floor={"#0b0f10"} ceilingStrips={false} />
      <Beams />
      {/* Rigoles dorées convergeant vers le cœur */}
      {[-1, 1].map((s) => (
        <Strip key={s} length={end - start - 4} width={0.05} color={COLORS.gold} intensity={0.5} position={[s * 1.2, 0.006, (Z0 + zCore) / 2]} rotation={[-Math.PI / 2, 0, 0]} />
      ))}
      {items.map((it, i) => (
        <Station key={it.id} item={it} index={i} />
      ))}
      <Core z={zCore} />
      {creation && (
        <group position={[0, 4.6, Z1 + 0.12]}>
          <Hologram texture={creation} width={4.4} height={2.47} opacity={0.9} edge={0.08} />
        </group>
      )}
      <Label position={[0, 0.75, zCore + 1.75]} size={0.085} letterSpacing={0.35} color={COLORS.mist} font={FONT_REGULAR} rotation={[-0.5, 0, 0]}>
        {t.forgeCore.toUpperCase()}
      </Label>
      <BackDoor id="forge" label={t.back} onBack={onBack} />
    </group>
  );
}

/** Poutres d'acier au plafond (instanciées) */
function Beams() {
  const ref = useRef<THREE.InstancedMesh>(null);
  const n = Math.floor((end - start) / 2.4);
  useEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(0, H - 0.25, Z0 - 1.2 - i * 2.4);
      o.scale.set(half * 2, 0.3, 0.22);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [n]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={"#1a2a2d"} roughness={0.5} metalness={0.8} />
    </instancedMesh>
  );
}

function Station({ item, index }: { item: WorldItem; index: number }) {
  const { side, x, z } = stationSlot(index);
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "item" && focus.room === "forge" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const geo = useMemo(() => SHAPES[index % SHAPES.length](), [index]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 1), [geo]);
  useEffect(
    () => () => {
      geo.dispose();
      edges.dispose();
    },
    [geo, edges],
  );
  const spin = useRef<THREE.Group>(null);
  const core = useRef<THREE.MeshStandardMaterial>(null);

  useEffect(() => {
    focusPoses.set(`item:forge:${item.id}`, wingPose("forge", { pos: [side * 0.2, EYE + 0.2, z + 2.4], look: [x, 1.75, z] }));
  }, [item.id, side, x, z]);

  useFrame(({ clock }, dt) => {
    const g = spin.current;
    if (g) {
      const speed = open ? 1.6 : hover ? 1.1 : 0.45;
      g.rotation.y += dt * speed;
      g.rotation.x = Math.sin(clock.elapsedTime * 0.6 + index) * 0.25;
      g.position.y = 1.85 + Math.sin(clock.elapsedTime * 1.3 + index) * 0.06 + (open ? 0.2 : 0);
    }
    if (core.current) core.current.emissiveIntensity += ((open || hover ? 1.4 : 0.55) - core.current.emissiveIntensity) * Math.min(1, dt * 5);
  });

  const active = hover || open;
  // Le titre fait face à l'allée centrale
  const faceAisle = side < 0 ? Math.PI / 2 - 0.5 : -Math.PI / 2 + 0.5;
  return (
    <group position={[x, 0, z]} {...bind} onClick={openItem("forge", item.id, open)}>
      {/* Enclume : socle hexagonal */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.75, 0.9, 1, 6]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.35} metalness={0.8} />
      </mesh>
      <mesh position={[0, 1.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.58, 6]} />
        <meshBasicMaterial color={active ? COLORS.gold : COLORS.sky} toneMapped={false} />
      </mesh>
      <group ref={spin} position={[0, 1.85, 0]}>
        <mesh geometry={geo}>
          <meshStandardMaterial ref={core} color={"#0f1d20"} emissive={active ? COLORS.gold : COLORS.electric} emissiveIntensity={0.55} roughness={0.3} metalness={0.6} transparent opacity={0.85} />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={active ? COLORS.gold : COLORS.sky} toneMapped={false} />
        </lineSegments>
      </group>
      <group rotation={[0, faceAisle, 0]}>
        <Label position={[0, 2.92, 0]} size={0.07} letterSpacing={0.35} color={COLORS.gold} font={FONT_REGULAR}>
          {String(index + 1).padStart(2, "0")}
        </Label>
        <Label position={[0, 2.68, 0]} size={0.15} maxWidth={2.2} textAlign="center" color={active ? COLORS.gold : COLORS.ice}>
          {item.title}
        </Label>
      </group>
    </group>
  );
}

/** Le cœur de la forge : anneaux en rotation autour d'un noyau doré (émissif, sans lumière ajoutée). */
function Core({ z }: { z: number }) {
  const rings = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  useFrame(({ clock }, dt) => {
    const g = rings.current;
    if (g) {
      g.children.forEach((c, i) => {
        c.rotation.x += dt * (0.3 + i * 0.17);
        c.rotation.y += dt * (0.22 - i * 0.09);
      });
    }
    if (glow.current) glow.current.opacity = 0.16 + 0.05 * Math.sin(clock.elapsedTime * 1.7);
  });
  return (
    <group position={[0, 2.1, z]}>
      <mesh position={[0, -1.6, 0]}>
        <cylinderGeometry args={[1.5, 1.8, 0.5, 6]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.4} metalness={0.8} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshBasicMaterial color={COLORS.gold} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.15, 32, 16]} />
        <meshBasicMaterial ref={glow} color={COLORS.gold} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <group ref={rings}>
        {[0.95, 1.25, 1.55].map((r, i) => (
          <mesh key={r} rotation={[i, i * 0.7, 0]}>
            <torusGeometry args={[r, 0.018, 8, 96]} />
            <meshBasicMaterial color={i === 1 ? COLORS.gold : COLORS.sky} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
