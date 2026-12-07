"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor, Preload } from "@react-three/drei";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { world } from "../store";
import type { DOORS } from "../map";
import { CameraRig } from "./CameraRig";
import { Nexus } from "./Nexus";
import { Archives } from "./Archives";
import { COLORS } from "./parts";

type Props = {
  lang: Lang;
  reduced: boolean;
  onDoor: (key: (typeof DOORS)[number]["key"]) => void;
  onBack: () => void;
};

/**
 * La scène unique du monde Shadow. Toutes les salles y coexistent : le brouillard et les murs masquent
 * celles qui sont loin, et la caméra voyage de l'une à l'autre.
 * Budget : pas d'ombres portées, pas de post-traitement, 3 lumières dynamiques, néons émissifs,
 * résolution ajustée en continu selon la fluidité mesurée.
 */
export default function WorldCanvas({ lang, reduced, onDoor, onBack }: Props) {
  const [dpr, setDpr] = useState(1);
  const [maxDpr, setMaxDpr] = useState(1.5);

  useEffect(() => {
    const mobile = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const max = mobile ? 1.25 : 1.5;
    setMaxDpr(max);
    setDpr(Math.min(max, window.devicePixelRatio || 1));
  }, []);

  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: 62, near: 0.08, far: 60, position: [0, 1.62, 6.4] }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        scene.background = new THREE.Color(COLORS.void);
        scene.fog = new THREE.Fog(COLORS.void, 9, 30);
      }}
      aria-hidden
    >
      {/* Si la fluidité baisse, on réduit la résolution ; si elle remonte, on la rend */}
      <PerformanceMonitor
        bounds={(refresh) => (refresh > 90 ? [50, 80] : [42, 58])}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        onDecline={() => setDpr((d) => Math.max(1, d - 0.25))}
        flipflops={4}
        onFallback={() => setDpr(1)}
      />
      <ambientLight intensity={0.55} color={"#9fc4c8"} />
      <hemisphereLight args={["#5FB3BA", "#090C0D", 0.55]} />
      <pointLight position={[0, 5.2, 0]} intensity={18} distance={14} decay={2} color={"#f2d84a"} />
      <pointLight position={[0, 4.6, -29]} intensity={16} distance={16} decay={2} color={"#5FB3BA"} />
      <Suspense fallback={null}>
        <Nexus lang={lang} onDoor={onDoor} />
        <Archives lang={lang} onBack={onBack} />
        <Ready />
        <Preload all />
      </Suspense>
      <CameraRig reduced={reduced} />
      <ResponsiveFov />
    </Canvas>
  );
}

/**
 * En portrait, on élargit le champ de vision pour garder à peu près le même cadrage horizontal
 * qu'à l'écran large : sur téléphone, les portes du Nexus restent visibles.
 */
function ResponsiveFov() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    const base = 62;
    const minH = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base / 2)) * 1.1); // cadrage horizontal d'un écran ~11/10
    const v = aspect >= 1.1 ? base : Math.min(92, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(minH / 2) / aspect)));
    camera.fov = v;
    camera.updateProjectionMatrix();
  }, [aspect, camera]);
  return null;
}

function Ready() {
  useEffect(() => {
    world.set({ ready: true });
    return () => world.set({ ready: false });
  }, []);
  return null;
}
