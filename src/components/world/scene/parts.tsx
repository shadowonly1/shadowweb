"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, type ThreeElements, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { D_PATH, BRAND } from "@/components/site/BrandLogo";

export const COLORS = {
  night: "#090C0D",
  void: "#030506",
  deep: "#142326",
  petrol: "#26474E",
  electric: "#2F6F78",
  sky: "#5FB3BA",
  gold: "#E5C700",
  ice: "#F5F7FA",
  mist: "#A9C4C6",
} as const;

export const FONT = "/world/fonts/poppins-600.woff";
export const FONT_REGULAR = "/world/fonts/poppins-400.woff";

/** Un clic n'est pris en compte que si le pointeur n'a presque pas bougé (sinon c'était un regard). */
export const isClick = (e: ThreeEvent<MouseEvent>) => e.delta < 6;

/** Curseur main au survol d'un objet interactif. */
export function useHoverCursor() {
  const [hover, setHover] = useState(false);
  useEffect(() => {
    document.body.style.cursor = hover ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover]);
  return {
    hover,
    bind: {
      onPointerOver: (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHover(true);
      },
      onPointerOut: () => setHover(false),
    },
  };
}

/**
 * Monogramme SD officiel : la géométrie exacte du SVG de la charte, posée à plat.
 * La charte interdit d'extruder ou d'ajouter de la 3D au logo : c'est une plaque de lumière, pas un volume.
 */
export function BrandMarkFlat({ width = 1, ...props }: { width?: number } & ThreeElements["group"]) {
  const geometry = useMemo(() => {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${D_PATH}"/></svg>`);
    const shapes = data.paths.flatMap((p) => p.toShapes());
    const g = new THREE.ShapeGeometry(shapes, 24);
    // viewBox d'origine : 18 23 102 68 → centré, axe Y retourné (SVG descend, three monte)
    g.translate(-(18 + 51), -(23 + 34), 0);
    g.scale(1 / 102, -1 / 102, 1);
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group {...props}>
      <mesh geometry={geometry} scale={width}>
        <meshBasicMaterial color={BRAND.yellow} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

const holoVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const holoFragment = /* glsl */ `
  uniform sampler2D map;
  uniform float time;
  uniform float opacity;
  uniform float edge;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(map, vUv);
    // Lignes de balayage légères et scintillement : l'image d'origine reste intacte, seule sa projection vibre
    float scan = 0.93 + 0.07 * sin(vUv.y * 520.0 - time * 5.0);
    float flicker = 0.97 + 0.03 * sin(time * 23.0) * sin(time * 7.0);
    float fx = smoothstep(0.0, edge, vUv.x) * smoothstep(0.0, edge, 1.0 - vUv.x);
    float fy = smoothstep(0.0, edge, vUv.y) * smoothstep(0.0, edge, 1.0 - vUv.y);
    gl_FragColor = vec4(c.rgb * scan * flicker, opacity * fx * fy);
    #include <colorspace_fragment>
  }
`;

/** Projection holographique d'une image ou d'une vidéo d'origine (GHOST 001, masque ORIGIN). */
export function Hologram({ texture, width, height, opacity = 0.95, edge = 0.06, ...props }: { texture: THREE.Texture; width: number; height: number; opacity?: number; edge?: number } & ThreeElements["mesh"]) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ map: { value: texture }, time: { value: 0 }, opacity: { value: opacity }, edge: { value: edge } }), [texture, opacity, edge]);
  useFrame((_, dt) => {
    if (mat.current) mat.current.uniforms.time.value += dt;
  });
  return (
    <mesh {...props}>
      <planeGeometry args={[width, height]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={holoVertex} fragmentShader={holoFragment} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/** Texte posé dans le monde (police de la charte, rendu net à toute distance). */
export function Label({ children, size = 0.2, color = COLORS.ice, font = FONT, ...props }: { children: ReactNode; size?: number; color?: string; font?: string } & Omit<React.ComponentProps<typeof Text>, "children" | "font">) {
  return (
    <Text font={font} fontSize={size} color={color} anchorX="center" anchorY="middle" {...props}>
      {children}
    </Text>
  );
}

/** Bande de lumière (néon) : un simple plan émissif, sans lumière dynamique coûteuse. */
export function Strip({ length, width = 0.03, color = COLORS.sky, intensity = 1, ...props }: { length: number; width?: number; color?: string; intensity?: number } & ThreeElements["mesh"]) {
  return (
    <mesh {...props}>
      <planeGeometry args={[width, length]} />
      <meshBasicMaterial color={color} toneMapped={false} transparent opacity={intensity} />
    </mesh>
  );
}

/**
 * Texture vidéo d'origine, lue en boucle et en silence seulement quand `active`.
 * La vidéo n'est téléchargée qu'à la première activation (on n'alourdit pas les salles où l'on n'est pas).
 */
export function useVideoTexture(src: string, active: boolean) {
  const [texture, setTexture] = useState<THREE.VideoTexture | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (!active) {
      videoRef.current?.pause();
      return;
    }
    let v = videoRef.current;
    if (!v) {
      v = document.createElement("video");
      v.crossOrigin = "anonymous";
      v.loop = true;
      v.muted = true;
      v.playsInline = true;
      v.setAttribute("playsinline", "");
      v.preload = "auto";
      v.src = src;
      videoRef.current = v;
      const t = new THREE.VideoTexture(v);
      t.colorSpace = THREE.SRGBColorSpace;
      setTexture(t);
    }
    v.play().catch(() => {});
  }, [active, src]);

  useEffect(() => () => texture?.dispose(), [texture]);
  return texture;
}

/**
 * Adresse d'une image pour la scène : on passe par l'optimiseur d'images du site (taille réduite, format moderne)
 * pour ne pas envoyer au GPU des fichiers de plusieurs mégapixels.
 */
export function texUrl(src: string, w: 640 | 828 | 1080 | 1200 = 828) {
  if (src.startsWith("/_next/") || src.startsWith("data:")) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;
}

/** Recadre une texture « en couverture » sur un plan de proportions données (sans déformer l'image d'origine). */
export function coverFit(tex: THREE.Texture, planeAspect: number) {
  const img = tex.image as { width?: number; height?: number } | undefined;
  if (!img?.width || !img?.height) return;
  const ia = img.width / img.height;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  if (ia > planeAspect) {
    tex.repeat.set(planeAspect / ia, 1);
    tex.offset.set((1 - planeAspect / ia) / 2, 0);
  } else {
    tex.repeat.set(1, ia / planeAspect);
    tex.offset.set(0, (1 - ia / planeAspect) / 2);
  }
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
}

/** Clic au sol : marcher jusque-là */
export function walkHere(e: ThreeEvent<MouseEvent>) {
  if (!isClick(e)) return;
  e.stopPropagation();
  window.dispatchEvent(new CustomEvent("world:walk", { detail: e.point }));
}

/**
 * Panneau qui pivote seulement autour de la verticale pour faire face au visiteur, quelle que soit sa direction
 * (le Billboard de drei verrouillé en X/Z se retourne quand on regarde vers le sud).
 */
export function YBillboard({ children, ...props }: { children: ReactNode } & ThreeElements["group"]) {
  const ref = useRef<THREE.Group>(null);
  const wp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const g = ref.current;
    if (!g) return;
    g.getWorldPosition(wp);
    // Utilisé dans des groupes non tournés (Nexus) : l'angle monde suffit
    g.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z);
  });
  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  );
}
