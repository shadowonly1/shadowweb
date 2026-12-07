"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/site/BrandLogo";

export type NavItem = { href: string; label: string; icon: string; show: boolean } | { section: string };

const ICONS: Record<string, string> = {
  dashboard: "M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z",
  projects: "M4 5h16v14H4zM4 9h16M9 5v14",
  services: "M12 3 3 7.5 12 12l9-4.5zM3 12l9 4.5 9-4.5M3 16.5 12 21l9-4.5",
  articles: "M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4",
  testimonials: "M4 5h16v11H8l-4 4z",
  media: "M4 5h16v14H4zm4 10 3-4 3 3 2-2 3 3M9 9.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0",
  leads: "M16 11a4 4 0 1 0-8 0M4 20a8 8 0 0 1 16 0M12 7a3 3 0 1 0 0-6",
  translations: "M4 5h8M8 3v2m-3 6c2-1 4-3 5-6M6 9c1 2 3 3 5 3m3 9 4-9 4 9m-7-3h6",
  seo: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4",
  users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-4l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h4l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
  activity: "M3 12h4l3 8 4-16 3 8h4",
};

export function Sidebar({ nav, user, logout }: { nav: NavItem[]; user: { name: string; email: string; role: string }; logout: () => Promise<void> }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  const visible = nav.filter((n, i) => {
    if ("section" in n) {
      const next = nav.slice(i + 1);
      const end = next.findIndex((x) => "section" in x);
      return (end === -1 ? next : next.slice(0, end)).some((x) => !("section" in x) && x.show);
    }
    return n.show;
  });
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden">
        <Link href="/admin" className="font-display text-lg font-bold">
          Shadow <span className="text-teal-700">CMS</span>
        </Link>
        <button type="button" className="abtn abtn-secondary" aria-expanded={open} aria-controls="admin-nav" onClick={() => setOpen((v) => !v)}>
          {open ? "Fermer" : "Menu"}
        </button>
      </div>
      <aside
        id="admin-nav"
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-[260px] flex-col border-r border-slate-200 bg-[#0b1f33] text-slate-200 lg:sticky lg:top-0 lg:flex lg:h-screen",
          open ? "flex" : "hidden",
        )}
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <span className="grid size-10 place-items-center rounded-xl bg-[#26474e]">
            <BrandMark className="w-7" />
          </span>
          <span className="font-display text-lg font-bold text-white">
            Shadow <span className="text-[#e5c700]">CMS</span>
          </span>
        </div>
        <nav aria-label="Administration" className="flex-1 overflow-y-auto px-3 pb-4">
          <ul className="space-y-0.5">
            {visible.map((n, i) =>
              "section" in n ? (
                <li key={`s${i}`} className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  {n.section}
                </li>
              ) : (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={active(n.href) ? "page" : undefined}
                    className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition", active(n.href) ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white")}
                  >
                    <svg viewBox="0 0 24 24" className={cn("size-[18px] shrink-0", active(n.href) ? "text-[#e5c700]" : "text-slate-400")} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={ICONS[n.icon]} />
                    </svg>
                    {n.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold text-white">{user.name}</p>
          <p className="truncate text-xs text-slate-400">
            {user.role} · {user.email}
          </p>
          <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
            <Link href="/admin/account" className="whitespace-nowrap rounded-lg bg-white/10 px-1.5 py-1.5 text-[11px] font-medium hover:bg-white/15">
              Mon compte
            </Link>
            <Link href="/" target="_blank" className="whitespace-nowrap rounded-lg bg-white/10 px-1.5 py-1.5 text-[11px] font-medium hover:bg-white/15">
              Site ↗
            </Link>
            <form action={logout}>
              <button className="w-full whitespace-nowrap rounded-lg bg-white/10 px-1.5 py-1.5 text-[11px] font-medium hover:bg-rose-500/30">Quitter</button>
            </form>
          </div>
        </div>
      </aside>
    </>
  );
}
