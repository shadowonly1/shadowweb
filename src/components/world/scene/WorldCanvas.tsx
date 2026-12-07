"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import type { Lang } from "@/i18n/config";
import { WINGS, toWorld, type DOORS } from "../map";
import { world, useWorld, type WingId } from "../store";
import { CameraRig } from "./CameraRig";
import { Nexus } from "./Nexus";
import { Archives } from "./Archives";
import { Exhibition } from "./Exhibition";
import { Forge } from "./Forge";
import { Studio } from "./Studio";
import { Signal } from "./Signal";
import { Corridor, WingFrame } from "./Wing";
import { COLORS } from "./parts";

type Props = {
  lang: Lang;
  reduced: boolean;
  onDoor: (key: (typeof DOORS)[number]["key"]) => void;
  onBack: () => void;
};

const CORRIDOR_ACCENT: Record<WingId, string> = {
  archives: COLORS.gold,
  exhibition: COLORS.gold,
  forge: COLORS.gold,
  studio: COLORS.gold,
  signal: COLORS.sky,
};

/**
 * La scène unique du monde Shadow. Le Nexus et les couloirs sont toujours là ; une salle n'est dessinée
 * que lorsqu'on s'y trouve (ou pendant le trajet qui y mène) : le coût GPU ne grandit pas avec le nombre de salles.
 * Budget : pas d'ombres portées, pas de post-traitement, 2 lumières dynamiques (nombre constant : aucune
 * recompilation de shader en changeant de salle), néons émissifs, résolution ajustée selon la fluidité.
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

  const props = { lang, onBack };
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: 62, near: 0.08, far: 70, position: [0, 1.62, 6.4] }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        scene.background = new THREE.Color(COLORS.void);
        scene.fog = new THREE.Fog(COLORS.void, 10, 34);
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
      <RoomLight />
      <Suspense fallback={null}>
        <Nexus lang={lang} onDoor={onDoor} />
        {(Object.keys(WINGS) as WingId[]).map((w) => (
          <WingFrame key={w} id={w}>
            <Corridor id={w} accent={CORRIDOR_ACCENT[w]} />
          </WingFrame>
        ))}
        <Ready />
      </Suspense>
      <Room id="archives">
        <Archives {...props} />
      </Room>
      <Room id="exhibition">
        <Exhibition {...props} />
      </Room>
      <Room id="forge">
        <Forge {...props} />
      </Room>
      <Room id="studio">
        <Studio {...props} />
      </Room>
      <Room id="signal">
        <Signal {...props} />
      </Room>
      <CameraRig reduced={reduced} />
      <ResponsiveFov />
    </Canvas>
  );
}

/**
 * Une salle n'est montée qu'à la première visite, puis seulement rendue visible quand on s'y trouve
 * (ses textures restent en mémoire : revenir est instantané).
 */
function Room({ id, children }: { id: WingId; children: ReactNode }) {
  const here = useWorld((s) => s.room === id || (s.travelling && s.prevRoom === id));
  const [mounted, setMounted] = useState(here);
  useEffect(() => {
    if (here) setMounted(true);
  }, [here]);
  if (!mounted) return null;
  return (
    <WingFrame id={id}>
      <group visible={here}>
        <Suspense fallback={null}>{children}</Suspense>
      </group>
    </WingFrame>
  );
}

/** Une seule lumière de salle, qui suit le visiteur d'une aile à l'autre */
function RoomLight() {
  const ref = useRef<THREE.PointLight>(null);
  const target = useRef(new THREE.Vector3(0, 4.6, -29));
  const room = useWorld((s) => s.room);
  useEffect(() => {
    if (!room || room === "nexus") return;
    const w = WINGS[room];
    target.current.set(...toWorld(w.angle, [0, w.height - 1.6, -(w.start + w.end) / 2]));
  }, [room]);
  useFrame(() => {
    // La lumière saute à destination pendant le trajet, quand la salle d'arrivée apparaît
    ref.current?.position.copy(target.current);
  });
  return <pointLight ref={ref} intensity={46} distance={26} decay={2} color={"#8fc9ce"} />;
}

/**
 * En portrait, on élargit le champ de vision pour garder à peu près le même cadrage horizontal
 * qu'à l'écran large : sur téléphone, les salles restent lisibles.
 */
function ResponsiveFov() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / s.size.height);
  useEffect(() => {
    const base = 62;
    const minH = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(base / 2)) * 1.1);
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
