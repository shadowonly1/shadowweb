import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

/** Logo officiel SHADOW (vectoriel, version claire pour fonds sombres) avec sa signature. */
export function Logo({ href, label, size = "md" }: { href: string; logoUrl?: string; logoDarkUrl?: string; label: string; size?: "md" | "lg" }) {
  return (
    <Link href={href} aria-label={label} className="group inline-flex items-center transition-transform duration-500 hover:-translate-y-0.5">
      <BrandLogo tagline title={label} className={size === "lg" ? "h-20 w-auto" : "h-14 w-auto md:h-16"} />
    </Link>
  );
}
