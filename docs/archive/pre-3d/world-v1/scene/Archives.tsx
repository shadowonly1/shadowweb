"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { EYE } from "../map";
import { world, useWorld, type ArchiveItem } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { BrandMarkFlat, COLORS, FONT_REGULAR, Hologram, Label, Strip, isClick, useHoverCursor, useVideoTexture } from "./parts";

const Z0 = -18; // seuil de la salle
const Z1 = -41; // mur du fond
const HALF = 4.6;
const SLOTS = 6; // emplacements sur la table d'archives

/** Couloir + salle des archives : le Journal devient un fonds d'archives que l'on parcourt. */
export function Archives({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const items = useWorld((s) => s.archives);
  const eyes = useVideoTexture("/ghost/eyes-loop.mp4", room === "archives");

  return (
    <group>
      <Corridor />
      <RoomShell />
      <Shelves side={-1} />
      <Shelves side={1} />
      <ArchiveTable items={items} emptyLabel={t.emptySlot} />
      <Vitrine title={t.maskTitle} />
      {eyes && (
        <group position={[0, 3.55, Z1 + 0.15]}>
          <Hologram texture={eyes} width={4.2} height={2.8} opacity={0.9} edge={0.12} />
          <Label position={[0, -1.62, 0.02]} size={0.085} letterSpacing={0.3} color={COLORS.mist} font={FONT_REGULAR}>
            {t.guardian.toUpperCase()}
          </Label>
        </group>
      )}
      <BrandMarkFlat width={0.55} position={[0, 5.55, Z1 + 0.1]} />
      <BackDoor label={t.back} onBack={onBack} />
    </group>
  );
}

function Corridor() {
  return (
    <group>
      <mesh position={[0, 0, -12.7]} rotation={[-Math.PI / 2, 0, 0]} onClick={walk}>
        <planeGeometry args={[2.4, 10.6]} />
        <meshStandardMaterial color={"#0a1012"} roughness={0.6} metalness={0.4} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.2, 1.9, -12.9]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <planeGeometry args={[11, 3.8]} />
            <meshStandardMaterial color={"#0b1517"} roughness={0.95} />
          </mesh>
          <Strip length={10.6} width={0.025} color={COLORS.gold} intensity={0.55} position={[s * 1.05, 0.006, -12.7]} rotation={[-Math.PI / 2, 0, 0]} />
        </group>
      ))}
      <mesh position={[0, 3.8, -12.9]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 11]} />
        <meshStandardMaterial color={"#070b0c"} roughness={1} />
      </mesh>
    </group>
  );
}

function walk(e: ThreeEvent<MouseEvent>) {
  if (!isClick(e)) return;
  e.stopPropagation();
  window.dispatchEvent(new CustomEvent("world:walk", { detail: e.point }));
}

function RoomShell() {
  const L = Z0 - Z1;
  const zc = (Z0 + Z1) / 2;
  return (
    <group>
      <mesh position={[0, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} onClick={walk}>
        <planeGeometry args={[HALF * 2, L]} />
        <meshStandardMaterial color={"#0a1113"} roughness={0.5} metalness={0.5} />
      </mesh>
      {/* Allée centrale */}
      <Strip length={L - 1} width={0.02} color={COLORS.sky} intensity={0.35} position={[-1.5, 0.006, zc]} rotation={[-Math.PI / 2, 0, 0]} />
      <Strip length={L - 1} width={0.02} color={COLORS.sky} intensity={0.35} position={[1.5, 0.006, zc]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* Murs, plafond, mur du fond */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * HALF, 3, zc]} rotation={[0, -s * (Math.PI / 2), 0]}>
          <planeGeometry args={[L, 6]} />
          <meshStandardMaterial color={"#0a1315"} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 6, zc]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[HALF * 2, L]} />
        <meshStandardMaterial color={"#06090a"} roughness={1} />
      </mesh>
      <mesh position={[0, 3, Z1]}>
        <planeGeometry args={[HALF * 2, 6]} />
        <meshStandardMaterial color={"#080d0e"} roughness={0.9} />
      </mesh>
      {/* Mur d'entrée, percé pour le couloir */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (1.2 + (HALF - 1.2) / 2), 3, Z0]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[HALF - 1.2, 6]} />
          <meshStandardMaterial color={"#0a1315"} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 4.9, Z0]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[2.4, 2.2]} />
        <meshStandardMaterial color={"#0a1315"} roughness={0.95} />
      </mesh>
      {/* Rampes lumineuses au plafond */}
      {[-2.6, 0, 2.6].map((x) => (
        <Strip key={x} length={L - 2} width={0.05} color={x === 0 ? COLORS.gold : COLORS.electric} intensity={x === 0 ? 0.35 : 0.5} position={[x, 5.98, zc]} rotation={[Math.PI / 2, 0, 0]} />
      ))}
    </group>
  );
}

/** Rayonnages : 220 boîtes d'archives dessinées en une seule fois (instanciation). */
function Shelves({ side }: { side: -1 | 1 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const COLS = 22;
  const LEVELS = 5;
  const count = COLS * LEVELS;
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    let seed = side > 0 ? 7 : 3;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    let i = 0;
    for (let col = 0; col < COLS; col++) {
      for (let lv = 0; lv < LEVELS; lv++) {
        const h = 0.55 + rnd() * 0.25;
        o.position.set(side * (HALF - 0.45), 0.35 + lv * 1.02 + h / 2, Z0 - 1 - col * 1.0 - rnd() * 0.08);
        o.scale.set(0.62, h, 0.82 + rnd() * 0.1);
        o.rotation.set(0, (rnd() - 0.5) * 0.06, 0);
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
        const r = rnd();
        m.setColorAt(i, c.set(r > 0.94 ? COLORS.gold : r > 0.6 ? COLORS.petrol : r > 0.3 ? COLORS.deep : "#1b2c30"));
        i++;
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [side]);
  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.8} metalness={0.15} />
      </instancedMesh>
      {/* Tablettes */}
      {Array.from({ length: LEVELS + 1 }, (_, lv) => (
        <mesh key={lv} position={[side * (HALF - 0.45), 0.33 + lv * 1.02, (Z0 + Z1) / 2 - 0.5]}>
          <boxGeometry args={[0.9, 0.04, Z0 - Z1 - 1.6]} />
          <meshStandardMaterial color={"#16292d"} roughness={0.6} metalness={0.5} />
        </mesh>
      ))}
      <Strip length={Z0 - Z1 - 2} width={0.02} color={COLORS.sky} intensity={0.4} position={[side * (HALF - 0.9), 5.45, (Z0 + Z1) / 2]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

/** La table d'archives : un dossier par article publié, des emplacements vides pour ceux à venir. */
function ArchiveTable({ items, emptyLabel }: { items: ArchiveItem[]; emptyLabel: string }) {
  const zStart = -23.2;
  const step = 2.3;
  return (
    <group>
      <mesh position={[0, 0.42, zStart - (step * (SLOTS - 1)) / 2]}>
        <boxGeometry args={[1.5, 0.84, step * SLOTS]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.5} metalness={0.5} />
      </mesh>
      <Strip length={step * SLOTS} width={0.03} color={COLORS.gold} intensity={0.6} position={[0, 0.845, zStart - (step * (SLOTS - 1)) / 2]} rotation={[-Math.PI / 2, 0, 0]} />
      {Array.from({ length: SLOTS }, (_, i) => {
        const z = zStart - i * step;
        const item = items[i];
        return item ? (
          <Suspense key={item.id} fallback={null}>
            <Dossier item={item} z={z} index={i} />
          </Suspense>
        ) : (
          <group key={`empty-${i}`} position={[0, 0.86, z]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.05, 0.75]} />
              <meshBasicMaterial color={COLORS.sky} transparent opacity={0.05} toneMapped={false} />
            </mesh>
            <Label position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} size={0.055} letterSpacing={0.25} color={COLORS.mist} font={FONT_REGULAR} fillOpacity={0.45}>
              {emptyLabel.toUpperCase()}
            </Label>
          </group>
        );
      })}
    </group>
  );
}

function Dossier({ item, z, index }: { item: ArchiveItem; z: number; index: number }) {
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "article" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const cover = useLoader(THREE.TextureLoader, item.cover ?? "/ghost/mask.jpg");
  useEffect(() => {
    cover.colorSpace = THREE.SRGBColorSpace;
    cover.anisotropy = 4;
  }, [cover]);
  const g = useRef<THREE.Group>(null);
  // La caméra se place sur le côté de l'allée, face au dossier redressé
  const side = index % 2 === 0 ? 1 : -1;
  useEffect(() => {
    focusPoses.set(`article:${item.id}`, { pos: [side * 1.55, EYE - 0.05, z + 0.9], look: [0, 1.45, z] });
  }, [item.id, z, side]);

  // Ouvert, le dossier se soulève et présente sa couverture face à la caméra
  const qOpen = useMemo(() => {
    const cam = new THREE.Vector3(side * 1.55, EYE - 0.05, z + 0.9);
    const dir = cam.sub(new THREE.Vector3(0, 1.45, z)).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }, [side, z]);
  const qRest = useMemo(() => new THREE.Quaternion(), []);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 6);
    if (g.current) {
      g.current.position.y += ((open ? 1.45 : hover ? 0.98 : 0.92) - g.current.position.y) * k;
      g.current.quaternion.slerp(open ? qOpen : qRest, k);
    }
  });

  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!isClick(e)) return;
    e.stopPropagation();
    world.set({ focus: open ? null : { kind: "article", id: item.id }, mode: "explore" });
  };

  const W = 1.0;
  const D = 0.72;
  return (
    <group ref={g} position={[0, 0.92, z]} {...bind} onClick={click}>
      {/* Chemise cartonnée */}
      <mesh>
        <boxGeometry args={[W, 0.12, D]} />
        <meshStandardMaterial color={hover || open ? "#1f3a40" : COLORS.petrol} roughness={0.7} />
      </mesh>
      {/* Couverture de l'article, imprimée sur le dossier */}
      <mesh position={[0, 0.0605, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W * 0.92, D * 0.86]} />
        <meshBasicMaterial map={cover} toneMapped={false} />
      </mesh>
      {/* Étiquette gravée sur la tranche */}
      <Label position={[0, 0, D / 2 + 0.003]} size={0.045} maxWidth={W * 0.9} color={hover || open ? COLORS.gold : COLORS.ice} letterSpacing={0.04}>
        {item.title.length > 46 ? item.title.slice(0, 44) + "…" : item.title}
      </Label>
      {(hover || open) && <Strip length={W + 0.06} width={0.012} color={COLORS.gold} position={[0, -0.065, D / 2 + 0.01]} rotation={[0, 0, Math.PI / 2]} />}
      <Label position={[-W / 2 + 0.03, 0.068, D / 2 - 0.04]} rotation={[-Math.PI / 2, 0, 0]} size={0.035} anchorX="left" color={COLORS.gold} font={FONT_REGULAR} letterSpacing={0.2}>
        {`N° ${String(index + 1).padStart(3, "0")}`}
      </Label>
    </group>
  );
}

/** Le masque ORIGIN, sous verre, au fond de la salle. */
function Vitrine({ title }: { title: string }) {
  const tex = useLoader(THREE.TextureLoader, "/ghost/mask.jpg");
  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
  }, [tex]);
  const { hover, bind } = useHoverCursor();
  const zc = Z1 + 2.2;
  useEffect(() => {
    focusPoses.set("relic:mask", { pos: [0, 1.55, zc + 2.4], look: [0, 1.45, zc] });
  }, [zc]);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1.7, 1.25, 1.0)), []);
  return (
    <group
      position={[0, 0, zc]}
      {...bind}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        if (!isClick(e)) return;
        e.stopPropagation();
        world.set({ focus: { kind: "relic", id: "mask" }, mode: "explore" });
      }}
    >
      <mesh position={[0, 0.42, 0]}>
        <boxGeometry args={[1.8, 0.84, 1.1]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.45} metalness={0.6} />
      </mesh>
      <group position={[0, 1.47, 0]}>
        {/* Verre : un volume très léger et ses arêtes, sans réfraction coûteuse */}
        <mesh>
          <boxGeometry args={[1.7, 1.25, 1.0]} />
          <meshBasicMaterial color={COLORS.sky} transparent opacity={hover ? 0.07 : 0.04} depthWrite={false} />
        </mesh>
        <lineSegments geometry={edges}>
          <lineBasicMaterial color={hover ? COLORS.gold : COLORS.sky} transparent opacity={0.6} />
        </lineSegments>
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[1.45, 0.875]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      <Label position={[0, 0.55, 0.56]} size={0.06} letterSpacing={0.3} color={hover ? COLORS.gold : COLORS.mist} font={FONT_REGULAR}>
        {title.toUpperCase()}
      </Label>
      <pointLight position={[0, 2.6, 0.6]} color={COLORS.gold} intensity={3} distance={4} decay={2} />
    </group>
  );
}

function BackDoor({ label, onBack }: { label: string; onBack: () => void }) {
  const { hover, bind } = useHoverCursor();
  return (
    <group position={[0, 0, Z0 - 0.02]}>
      <Label position={[0, 4.05, -0.02]} rotation={[0, Math.PI, 0]} size={0.12} letterSpacing={0.3} color={hover ? COLORS.gold : COLORS.mist} font={FONT_REGULAR}>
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
        <planeGeometry args={[2.4, 3.8]} />
        <meshBasicMaterial color={COLORS.electric} transparent opacity={hover ? 0.18 : 0.0} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
