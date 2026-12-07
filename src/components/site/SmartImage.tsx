import Image, { type ImageProps } from "next/image";

/** next/image avec désactivation de l'optimisation pour les SVG et les fichiers locaux de développement. */
export function SmartImage(props: ImageProps) {
  const src = typeof props.src === "string" ? props.src : "";
  const unoptimized = props.unoptimized ?? (/\.svg(\?|$)/i.test(src) || src.startsWith("/media-files/"));
  return <Image {...props} unoptimized={unoptimized} />;
}
