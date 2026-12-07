"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "@/i18n/config";

type Alt = Partial<Record<Lang, string>>;
const Ctx = createContext<{ alt: Alt; setAlt: (a: Alt) => void }>({ alt: {}, setAlt: () => {} });

/** Fournit aux composants globaux (sélecteur de langue) l'URL équivalente de la page courante. */
export function AlternatesProvider({ children }: { children: ReactNode }) {
  const [alt, setAlt] = useState<Alt>({});
  return <Ctx.Provider value={{ alt, setAlt }}>{children}</Ctx.Provider>;
}

export function useAlternates() {
  return useContext(Ctx).alt;
}

/** À placer dans une page : déclare ses équivalents FR / EN (slugs traduits). */
export function SetAlternates(props: Alt) {
  const { setAlt } = useContext(Ctx);
  const { fr, en } = props;
  useEffect(() => {
    setAlt({ fr, en });
    return () => setAlt({});
  }, [fr, en, setAlt]);
  return null;
}
