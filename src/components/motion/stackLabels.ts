import type { Dictionary } from "@/i18n";

/** Typographie éditoriale commune aux piles 3D (DepthStack) du site. */
export function stackLabels(dict: Dictionary, eyebrow: string, heading: string) {
  return {
    eyebrow,
    heading,
    side: dict.home.stackSide,
    tagline: dict.home.stackTagline,
    footer: dict.home.stackFooter,
    hint: dict.home.stackHint,
  };
}
