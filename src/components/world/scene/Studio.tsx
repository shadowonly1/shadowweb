"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { EYE, WINGS, wingPose } from "../map";
import { useItems, useWorld, type WorldItem } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { BrandMarkFlat, COLORS, FONT_REGULAR, Hologram, Label, Strip, useHoverCursor, useVideoTexture } from "./parts";
import { BackDoor, RoomShell, openItem } from "./Wing";

const { start, end, half, height: H } = WINGS.studio;
const Z0 = -start;
const Z1 = -end;
const ZM = Z0 - 11; // ligne des monolithes

const rgb = (c?: string) => (c ? `rgb(${c})` : COLORS.gold);

/**
 * Le Studio : l'histoire de Shadow. Un pupitre raconte l'origine ; trois monolithes portent les trois univers
 * (Design, Dev, AI) ; au fond, la vidéo d'origine « Origin » et la signature de la marque.
 */
export function Studio({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const items = useItems("studio");
  const origin = useVideoTexture("/ghost/origin-m.mp4", room === "studio");
  const story = items.find((i) => i.id === "story");
  const universes = items.filter((i) => i.id !== "story").slice(0, 3);

  return (
    <group>
      <RoomShell id="studio" wall={"#0b1517"} floor={"#090e0f"} ceilingStrips={false} ribs={false} />
      {/* Cercles au sol, comme une onde partie du centre */}
      {[2.2, 3.6, 5.0].map((r, i) => (
        <mesh key={r} position={[0, 0.005, ZM + 3]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r, r + 0.02, 96]} />
          <meshBasicMaterial color={i === 0 ? COLORS.gold : COLORS.sky} transparent opacity={i === 0 ? 0.45 : 0.18} toneMapped={false} />
        </mesh>
      ))}
      {story && <Lectern item={story} />}
      {/* Trois univers en triangle : Design et AI de part et d'autre, Dev au fond, sous la vidéo d'origine */}
      {universes.map((u, i) => {
        const slot = [
          { x: -4.3, z: ZM + 1.5 },
          { x: 0, z: ZM - 3.2 },
          { x: 4.3, z: ZM + 1.5 },
        ][i];
        return <Monolith key={u.id} item={u} x={slot.x} z={slot.z} />;
      })}
      {/* Mur du fond : la vidéo d'origine et la signature */}
      {origin && (
        <group position={[0, 5.15, Z1 + 0.12]}>
          <Hologram texture={origin} width={3.9} height={2.19} opacity={0.88} edge={0.1} />
        </group>
      )}
      <Label position={[0, 6.82, Z1 + 0.1]} size={0.24} letterSpacing={0.12} color={COLORS.ice} fillOpacity={0.3}>
        {t.studioTagline[0]}
      </Label>
      <Label position={[0, 6.5, Z1 + 0.1]} size={0.24} letterSpacing={0.12} color={COLORS.gold}>
        {t.studioTagline[1]}
      </Label>
      <BrandMarkFlat width={0.55} position={[0, H - 0.55, Z1 + 0.1]} />
      {/* Colonnes de lumière sur les côtés */}
      {[-1, 1].map((s) =>
        [Z0 - 4, Z0 - 10, Z0 - 16].map((z) => <Strip key={`${s}${z}`} length={H - 0.6} width={0.04} color={COLORS.electric} intensity={0.5} position={[s * (half - 0.03), H / 2, z]} rotation={[0, -s * (Math.PI / 2), 0]} />),
      )}
      <BackDoor id="studio" label={t.back} onBack={onBack} />
    </group>
  );
}

/** Pupitre d'entrée : l'histoire de Shadow, à ouvrir. */
function Lectern({ item }: { item: WorldItem }) {
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "item" && focus.room === "studio" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const z = Z0 - 4.4;
  useEffect(() => {
    focusPoses.set(`item:studio:${item.id}`, wingPose("studio", { pos: [0, EYE + 0.15, z + 2.1], look: [0, 1.2, z] }));
  }, [item.id, z]);
  const active = hover || open;
  return (
    <group position={[0, 0, z]} {...bind} onClick={openItem("studio", item.id, open)}>
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[0.5, 1.1, 0.5]} />
        <meshStandardMaterial color={COLORS.deep} roughness={0.4} metalness={0.7} />
      </mesh>
      <group position={[0, 1.15, 0.05]} rotation={[0.6, 0, 0]}>
        <mesh>
          <boxGeometry args={[1.1, 0.04, 0.72]} />
          <meshStandardMaterial color={active ? "#22403f" : "#152628"} roughness={0.5} metalness={0.6} />
        </mesh>
        <Label position={[0, 0.025, -0.12]} rotation={[-Math.PI / 2, 0, 0]} size={0.075} maxWidth={0.95} textAlign="center" color={active ? COLORS.gold : COLORS.ice}>
          {item.title}
        </Label>
        <Label position={[0, 0.025, 0.18]} rotation={[-Math.PI / 2, 0, 0]} size={0.04} letterSpacing={0.25} color={COLORS.mist} font={FONT_REGULAR}>
          {item.meta.toUpperCase()}
        </Label>
      </group>
    </group>
  );
}

/** Monolithe d'un univers : arêtes de lumière à sa couleur, nom et devise gravés. */
function Monolith({ item, x, z }: { item: WorldItem; x: number; z: number }) {
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "item" && focus.room === "studio" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const color = rgb(item.color);
  const emblem = useRef<THREE.Mesh>(null);
  useEffect(() => {
    focusPoses.set(`item:studio:${item.id}`, wingPose("studio", { pos: [x * 0.7, EYE + 0.25, z + 4.4], look: [x, 2.1, z] }));
  }, [item.id, x, z]);
  useFrame(({ clock }, dt) => {
    const m = emblem.current;
    if (m) {
      m.rotation.y += dt * (hover || open ? 1.2 : 0.4);
      m.position.y = 4.05 + Math.sin(clock.elapsedTime + x) * 0.08;
    }
  });
  const active = hover || open;
  return (
    <group position={[x, 0, z]} {...bind} onClick={openItem("studio", item.id, open)}>
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[1.5, 3.6, 0.45]} />
        <meshStandardMaterial color={active ? "#122326" : "#0c1517"} roughness={0.3} metalness={0.8} />
      </mesh>
      {[-1, 1].map((s) => (
        <Strip key={s} length={3.6} width={0.03} color={color} intensity={active ? 1 : 0.6} position={[s * 0.76, 1.8, 0.23]} />
      ))}
      <Strip length={1.5} width={0.03} color={color} intensity={active ? 1 : 0.6} position={[0, 0.02, 0.23]} rotation={[0, 0, Math.PI / 2]} />
      <Label position={[0, 2.95, 0.235]} size={0.13} maxWidth={1.35} textAlign="center" letterSpacing={0.06} color={active ? color : COLORS.ice}>
        {item.title.toUpperCase()}
      </Label>
      <Label position={[0, 2.62, 0.235]} size={0.068} maxWidth={1.3} textAlign="center" color={color} font={FONT_REGULAR}>
        {item.meta}
      </Label>
      <mesh ref={emblem} position={[0, 4.05, 0]}>
        <octahedronGeometry args={[0.22, 0]} />
        <meshBasicMaterial color={color} toneMapped={false} wireframe />
      </mesh>
    </group>
  );
}
