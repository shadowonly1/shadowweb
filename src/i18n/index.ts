import fr from "./dictionaries/fr";
import en from "./dictionaries/en";
import type { Dictionary } from "./dictionaries/fr";
import type { Lang } from "./config";

const dictionaries: Record<Lang, Dictionary> = { fr, en };

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang];
}

export type { Dictionary };
export * from "./config";
