import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";

export function SectionHeading({ eyebrow, title, intro, align = "left", as = "h2", action }: { eyebrow: string; title: ReactNode; intro?: ReactNode; align?: "left" | "center"; as?: "h1" | "h2"; action?: ReactNode }) {
  const H = as;
  return (
    <Reveal className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${align === "center" ? "items-center text-center md:flex-col md:items-center" : ""}`}>
      <div className={align === "center" ? "mx-auto max-w-3xl" : "max-w-3xl"}>
        <p className="eyebrow">{eyebrow}</p>
        <H className="mt-4 text-4xl font-semibold leading-[1.05] md:text-5xl lg:text-6xl">{title}</H>
        {intro && <div className="mt-5 max-w-2xl text-lg text-mist">{intro}</div>}
      </div>
      {action}
    </Reveal>
  );
}
