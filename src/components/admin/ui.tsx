import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageHeader({ title, description, actions, back }: { title: string; description?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className, title, description, actions }: { children: ReactNode; className?: string; title?: string; description?: string; actions?: ReactNode }) {
  return (
    <section className={cn("card p-5 md:p-6", className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-base font-semibold text-slate-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-slate-500">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

const BADGE: Record<string, string> = {
  PUBLISHED: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  DRAFT: "bg-slate-100 text-slate-700 ring-slate-500/20",
  ARCHIVED: "bg-amber-50 text-amber-800 ring-amber-600/20",
  SCHEDULED: "bg-sky-50 text-sky-700 ring-sky-600/20",
  NEW: "bg-sky-50 text-sky-700 ring-sky-600/20",
  CONTACTED: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  QUALIFIED: "bg-violet-50 text-violet-700 ring-violet-600/20",
  PROPOSAL_SENT: "bg-amber-50 text-amber-800 ring-amber-600/20",
  WON: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  LOST: "bg-rose-50 text-rose-700 ring-rose-600/20",
  PENDING: "bg-amber-50 text-amber-800 ring-amber-600/20",
  HIDDEN: "bg-slate-100 text-slate-700 ring-slate-500/20",
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  DISABLED: "bg-rose-50 text-rose-700 ring-rose-600/20",
  DEMO: "bg-yellow-50 text-yellow-800 ring-yellow-600/30",
  CONFIDENTIAL: "bg-slate-800 text-white ring-slate-800",
  MISSING: "bg-rose-50 text-rose-700 ring-rose-600/20",
  OK: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

export const STATUS_LABELS: Record<string, string> = {
  PUBLISHED: "Publié",
  DRAFT: "Brouillon",
  ARCHIVED: "Archivé",
  SCHEDULED: "Programmé",
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  PROPOSAL_SENT: "Proposal Sent",
  WON: "Won",
  LOST: "Lost",
  PENDING: "En attente",
  HIDDEN: "Masqué",
  ACTIVE: "Actif",
  DISABLED: "Désactivé",
  DEMO: "Démo",
  CONFIDENTIAL: "Confidentiel",
};

export function Badge({ status, children }: { status: string; children?: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", BADGE[status] ?? BADGE.DRAFT)}>
      {children ?? STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <p className="font-semibold text-slate-800">{title}</p>
      {body && <p className="mt-1 max-w-md text-sm text-slate-500">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, href }: { label: string; value: ReactNode; hint?: string; href?: string }) {
  const inner = (
    <div className="card h-full p-5 transition-shadow hover:shadow-md">
      <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
      <p className="mt-2 font-display text-3xl font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}

export function Pagination({ page, pages, makeHref }: { page: number; pages: number; makeHref: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
      <span className="text-slate-500">
        Page {page} / {pages}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link className="abtn abtn-secondary" href={makeHref(page - 1)}>
            ← Précédent
          </Link>
        )}
        {page < pages && (
          <Link className="abtn abtn-secondary" href={makeHref(page + 1)}>
            Suivant →
          </Link>
        )}
      </div>
    </nav>
  );
}
