import Link from "next/link";
import { siteUrl } from "@/lib/utils";
import { JsonLd } from "./JsonLd";

export function Breadcrumbs({ items, label }: { items: { name: string; href: string }[]; label: string }) {
  return (
    <>
      <nav aria-label={label} className="font-mono text-xs uppercase tracking-[0.18em] text-mist">
        <ol className="flex flex-wrap items-center gap-2">
          {items.map((it, i) => (
            <li key={it.href} className="flex items-center gap-2">
              {i < items.length - 1 ? (
                <Link href={it.href} className="hover:text-ice">
                  {it.name}
                </Link>
              ) : (
                <span aria-current="page" className="text-ice/80">
                  {it.name}
                </span>
              )}
              {i < items.length - 1 && <span aria-hidden>/</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: siteUrl(it.href) })),
        }}
      />
    </>
  );
}
