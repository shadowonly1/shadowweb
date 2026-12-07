import Link from "next/link";
import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { leads, leadStatusEnum } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { serviceChoices } from "@/server/admin-queries";
import { Badge, EmptyState, PageHeader, Pagination } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";
import { LEAD_STATUSES } from "@/lib/leads";

export const metadata = { title: "Prospects" };
const PER_PAGE = 25;

export default async function LeadsAdmin({ searchParams }: PageProps<"/admin/leads">) {
  await requirePage("leads.view");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" && (leadStatusEnum.enumValues as readonly string[]).includes(sp.status) ? (sp.status as (typeof leadStatusEnum.enumValues)[number]) : undefined;
  const service = typeof sp.service === "string" ? sp.service : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const conds: SQL[] = [];
  if (q) conds.push(or(ilike(leads.name, `%${q}%`), ilike(leads.email, `%${q}%`), ilike(leads.company, `%${q}%`), ilike(leads.message, `%${q}%`))!);
  if (status) conds.push(eq(leads.status, status));
  if (service) conds.push(eq(leads.serviceId, service));
  const where = conds.length ? and(...conds) : undefined;

  const [[{ total }], rows, services, byStatus] = await Promise.all([
    db.select({ total: count() }).from(leads).where(where),
    db.query.leads.findMany({ where, with: { service: { with: { translations: true } } }, orderBy: [desc(leads.createdAt)], limit: PER_PAGE, offset: (page - 1) * PER_PAGE }),
    serviceChoices(),
    db.select({ status: leads.status, n: count() }).from(leads).groupBy(leads.status),
  ]);
  const counts = Object.fromEntries(byStatus.map((r) => [r.status, r.n]));
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const qs = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    const merged = { q, status, service, page, ...p };
    for (const [k, v] of Object.entries(merged)) if (v) u.set(k, String(v));
    return `/admin/leads?${u.toString()}`;
  };

  return (
    <>
      <PageHeader
        title="Prospects"
        description="Demandes reçues via le formulaire de projet."
        actions={
          <a href={`/admin/leads/export?${new URLSearchParams({ q, status: status ?? "", service }).toString()}`} className="abtn abtn-secondary">
            Exporter (CSV)
          </a>
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={qs({ status: undefined, page: 1 })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${!status ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
          Tous ({Object.values(counts).reduce((a, b) => a + b, 0)})
        </Link>
        {LEAD_STATUSES.map((s) => (
          <Link key={s} href={qs({ status: s, page: 1 })} className={`rounded-full px-3 py-1.5 text-sm font-medium ${status === s ? "bg-slate-900 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
            {s.replace("_", " ")} ({counts[s] ?? 0})
          </Link>
        ))}
      </div>
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        {status && <input type="hidden" name="status" value={status} />}
        <div className="min-w-[220px] flex-1">
          <label className="label" htmlFor="q">Recherche</label>
          <input id="q" name="q" defaultValue={q} className="field" placeholder="Nom, email, entreprise, message…" />
        </div>
        <div>
          <label className="label" htmlFor="service">Service</label>
          <select id="service" name="service" defaultValue={service} className="field">
            <option value="">Tous</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
        <button className="abtn abtn-secondary">Filtrer</button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="Aucun prospect" body="Les demandes envoyées depuis la page Contact apparaîtront ici." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="data">
            <thead>
              <tr>
                <th>Prospect</th>
                <th>Service</th>
                <th>Budget</th>
                <th>Statut</th>
                <th>Reçu le</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/admin/leads/${l.id}`} className="font-semibold hover:text-teal-700">
                      {l.name}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {l.email}
                      {l.company ? ` · ${l.company}` : ""} · {l.locale.toUpperCase()}
                    </p>
                  </td>
                  <td>{l.service?.translations.find((t) => t.locale === "fr")?.title ?? "—"}</td>
                  <td className="text-slate-600">{l.budget ?? "—"}</td>
                  <td>
                    <Badge status={l.status} />
                  </td>
                  <td className="whitespace-nowrap text-slate-500">{formatDateTime(l.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={pages} makeHref={(p) => qs({ page: p })} />
    </>
  );
}
