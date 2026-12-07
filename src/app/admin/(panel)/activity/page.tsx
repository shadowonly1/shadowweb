import { and, count, desc, eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { activityLogs } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { PageHeader, Pagination } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Journal d'activité" };
const PER_PAGE = 50;

export default async function ActivityAdmin({ searchParams }: PageProps<"/admin/activity">) {
  await requirePage("activity.view");
  const sp = await searchParams;
  const type = typeof sp.type === "string" ? sp.type : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const conds: SQL[] = [];
  if (type) conds.push(eq(activityLogs.entityType, type));
  const where = conds.length ? and(...conds) : undefined;
  const [[{ total }], rows, types] = await Promise.all([
    db.select({ total: count() }).from(activityLogs).where(where),
    db.query.activityLogs.findMany({ where, with: { user: { columns: { name: true } } }, orderBy: [desc(activityLogs.createdAt)], limit: PER_PAGE, offset: (page - 1) * PER_PAGE }),
    db.selectDistinct({ t: activityLogs.entityType }).from(activityLogs),
  ]);
  return (
    <>
      <PageHeader title="Journal d'activité" description="Traçabilité des actions sensibles et des changements éditoriaux (aucun mot de passe ni secret n'est journalisé)." />
      <form className="card mb-4 flex items-end gap-3 p-4">
        <div>
          <label className="label" htmlFor="type">Type</label>
          <select id="type" name="type" defaultValue={type} className="field">
            <option value="">Tous</option>
            {types.map((t) => (
              <option key={t.t} value={t.t}>{t.t}</option>
            ))}
          </select>
        </div>
        <button className="abtn abtn-secondary">Filtrer</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="data">
          <thead>
            <tr>
              <th>Date</th>
              <th>Utilisateur</th>
              <th>Action</th>
              <th>Détail</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="whitespace-nowrap text-slate-500">{formatDateTime(r.createdAt)}</td>
                <td>{r.user?.name ?? <span className="text-slate-400">Système / visiteur</span>}</td>
                <td>
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{r.action}</code>
                </td>
                <td className="text-slate-700">{r.summary}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} makeHref={(p) => `/admin/activity?${new URLSearchParams({ ...(type ? { type } : {}), page: String(p) })}`} />
    </>
  );
}
