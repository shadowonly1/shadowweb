import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { Arrow } from "./Arrow";

export function CtaBand({ title, body, cta, href }: { title: string; body: string; cta: string; href: string }) {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div aria-hidden className="absolute left-1/2 top-1/2 size-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric/25 blur-[140px] animate-glow" />
      <Reveal className="relative mx-auto max-w-4xl px-5 text-center md:px-8">
        <h2 className="text-5xl font-semibold leading-[1.02] md:text-7xl">{title}</h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-mist">{body}</p>
        <Link href={href} className="btn btn-gold mt-10 !px-8 !py-4 text-base">
          {cta}
          <Arrow />
        </Link>
      </Reveal>
    </section>
  );
}
