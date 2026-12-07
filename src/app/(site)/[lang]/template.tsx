import type { ReactNode } from "react";

/** Transition de page sobre (CSS) : rejouée à chaque navigation, sans bloquer l'affichage initial. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
