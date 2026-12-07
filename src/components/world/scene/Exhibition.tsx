"use client";

import { Suspense, useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { EYE, WINGS, wingPose } from "../map";
import { useItems, useWorld, type WorldItem } from "../store";
import { WORLD_TEXT } from "../i18n";
import { focusPoses } from "./CameraRig";
import { BrandMarkFlat, COLORS, FONT_REGULAR, Hologram, Label, Strip, coverFit, texUrl, useHoverCursor, useVideoTexture } from "./parts";
import { BackDoor, RoomShell, openItem } from "./Wing";

const { start, end, half, height: H } = WINGS.exhibition;
const Z0 = -start;
const Z1 = -end;
const PER_SIDE = 7;
const STEP = 3.1;
const FW = 2.5; // cadre : largeur
const FH = 1.56; // cadre : hauteur (16/10)

/** Position d'une œuvre : en alternance sur les deux murs, le long de la galerie */
export function exhibitSlot(i: number) {
  const side = i % 2 === 0 ? -1 : 1;
  const j = Math.floor(i / 2);
  return { side, z: Z0 - 3 - j * STEP };
}

/**
 * L'Exposition : les projets livrés deviennent des œuvres accrochées dans une galerie.
 * Chaque cadre est un objet de la scène ; on s'en approche pour l'ouvrir.
 */
export function Exhibition({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const t = WORLD_TEXT[lang];
  const room = useWorld((s) => s.room);
  const items = useItems("exhibition").slice(0, PER_SIDE * 2);
  const reveal = useVideoTexture("/ghost/reveal-m.mp4", room === "exhibition");

  return (
    <group>
      <RoomShell id="exhibition" wall={"#0d1719"} floor={"#0b1012"} accent={COLORS.gold} ribs={false} />
      {/* Chemin de lumière au sol vers l'écran du fond */}
      <Strip length={end - start - 2} width={0.035} color={COLORS.gold} intensity={0.45} position={[0, 0.006, (Z0 + Z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} />
      {/* Bancs de galerie */}
      {[Z0 - 9, Z0 - 17].map((z) => (
        <mesh key={z} position={[0, 0.24, z]}>
          <boxGeometry args={[0.8, 0.48, 2.6]} />
          <meshStandardMaterial color={COLORS.deep} roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {Array.from({ length: PER_SIDE * 2 }, (_, i) => {
        const it = items[i];
        const { side, z } = exhibitSlot(i);
        return it ? (
          <Suspense key={it.id} fallback={<EmptyFrame side={side} z={z} label="" />}>
            <Frame item={it} side={side} z={z} index={i} />
          </Suspense>
        ) : (
          <EmptyFrame key={`e${i}`} side={side} z={z} label={t.emptyExhibit} />
        );
      })}
      {/* Mur du fond : GHOST 001, la révélation, sur un grand écran */}
      {reveal && (
        <group position={[0, 2.9, Z1 + 0.12]}>
          <mesh position={[0, 0, -0.04]}>
            <planeGeometry args={[6.4, 3.8]} />
            <meshBasicMaterial color={"#020304"} />
          </mesh>
          <Hologram texture={reveal} width={6.1} height={3.43} opacity={0.95} edge={0.04} />
        </group>
      )}
      <BrandMarkFlat width={0.6} position={[0, H - 0.75, Z1 + 0.1]} />
      <Label position={[0, 0.5, Z1 + 0.1]} size={0.1} letterSpacing={0.4} color={COLORS.mist} font={FONT_REGULAR}>
        {t.rooms.exhibition.toUpperCase()}
      </Label>
      <BackDoor id="exhibition" label={t.back} onBack={onBack} />
    </group>
  );
}

function EmptyFrame({ side, z, label }: { side: number; z: number; label: string }) {
  return (
    <group position={[side * (half - 0.06), 2.15, z]} rotation={[0, -side * (Math.PI / 2), 0]}>
      <mesh>
        <planeGeometry args={[FW + 0.2, FH + 0.2]} />
        <meshStandardMaterial color={"#0d1a1c"} roughness={0.8} />
      </mesh>
      {label && (
        <Label position={[0, 0, 0.01]} size={0.07} letterSpacing={0.3} color={COLORS.mist} font={FONT_REGULAR} fillOpacity={0.4}>
          {label.toUpperCase()}
        </Label>
      )}
    </group>
  );
}

/** Une œuvre : cadre, image du projet, cartel, rampe d'éclairage. */
function Frame({ item, side, z, index }: { item: WorldItem; side: number; z: number; index: number }) {
  const focus = useWorld((s) => s.focus);
  const open = focus?.kind === "item" && focus.room === "exhibition" && focus.id === item.id;
  const { hover, bind } = useHoverCursor();
  const tex = useLoader(THREE.TextureLoader, item.cover ? texUrl(item.cover, 1080) : "/ghost/planche.jpg");
  useEffect(() => coverFit(tex, FW / FH), [tex]);

  useEffect(() => {
    // La caméra se place dans l'allée, face au cadre
    focusPoses.set(`item:exhibition:${item.id}`, wingPose("exhibition", { pos: [side * (half - 3.9), EYE + 0.3, z], look: [side * half, 2.1, z] }));
  }, [item.id, side, z]);

  const active = hover || open;
  return (
    <group position={[side * (half - 0.06), 2.15, z]} rotation={[0, -side * (Math.PI / 2), 0]} {...bind} onClick={openItem("exhibition", item.id, open)}>
      {/* Cadre */}
      <mesh position={[0, 0, -0.02]}>
        <boxGeometry args={[FW + 0.2, FH + 0.2, 0.06]} />
        <meshStandardMaterial color={active ? "#2a4a50" : "#16272a"} roughness={0.4} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[FW, FH]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Strip length={FW * 0.6} width={0.025} color={COLORS.gold} intensity={active ? 1 : 0.55} position={[0, 2.25, 0.25]} rotation={[0, 0, Math.PI / 2]} />
      {/* Cartel */}
      <Label position={[-FW / 2, -FH / 2 - 0.26, 0.02]} anchorX="left" size={0.11} maxWidth={FW} color={active ? COLORS.gold : COLORS.ice}>
        {item.title}
      </Label>
      <Label position={[-FW / 2, -FH / 2 - 0.45, 0.02]} anchorX="left" size={0.06} letterSpacing={0.2} color={COLORS.mist} font={FONT_REGULAR}>
        {`${String(index + 1).padStart(2, "0")} · ${item.meta.toUpperCase()}`}
      </Label>
    </group>
  );
}
