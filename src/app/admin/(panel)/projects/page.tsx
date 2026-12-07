import Link from "next/link";
import { and, desc, eq, asc, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { projectCategoryEnum, projects, publishStatusEnum } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Projets" };

const CAT: Record<string, string> = { WEB: "Web", MOBILE: "Mobile", BRANDING: "Branding", GRAPHIC: "Graphisme", SOFTWARE: "Logiciel", UIUX: "UI/UX", INNOVATION: "Innovation" };

export default async function ProjectsAdmin({ searchParams }: PageProps<"/admin/projects">) {
  await requirePage("projects.manage");
  const sp = await searchParams;
  const status = typeof sp.status === "string" && (publishStatusEnum.enumValues as readonly string[]).includes(sp.status) ? (sp.status as (typeof publishStatusEnum.enumValues)[number]) : undefined;
  const category = typeof sp.category === "string" && (projectCategoryEnum.enumValues as readonly string[]).includes(sp.category) ? (sp.category as (typeof projectCategoryEnum.enumValues)[number]) : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const conds: SQL[] = [];
  if (status) conds.push(eq(projects.status, status));
  if (category) conds.push(eq(projects.category, category));
  let rows = await db.query.projects.findMany({
    where: conds.length ? and(...conds) : undefined,
    with: { translations: true, cover: true },
    orderBy: [asc(projects.sortOrder), desc(projects.updatedAt)],
  });
  if (q) rows = rows.filter((p) => p.translations.some((t) => t.title.toLowerCase().includes(q)) || (p.clientName ?? "").toLowerCase().includes(q));

  return (
    <>
      <PageHeader
        title="Projets"
        description="Portfolio et études de cas. Les projets confidentiels ne sont jamais affichés publiquement."
        actions={
          <Link href="/admin/projects/new" className="abtn abtn-primary">
            + Nouveau projet
          </Link>
        }
      />
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4">
        <div className="min-w-[200px] flex-1">
          <label className="label" htmlFor="q">Recherche</label>
          <input id="q" name="q" defaultValue={q} className="field" placeholder="Titre ou client" />
        </div>
        <div>
          <label className="label" htmlFor="status">Statut</label>
          <select id="status" name="status" defaultValue={status ?? ""} className="field">
            <option value="">Tous</option>
            <option value="PUBLISHED">Publié</option>
            <option value="DRAFT">Brouillon</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="category">Catégorie</label>
          <select id="category" name="category" defaultValue={category ?? ""} className="field">
            <option value="">Toutes</option>
            {Object.entries(CAT).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
        <button className="abtn abtn-secondary">Filtrer</button>
      </form>
      {rows.length === 0 ? (
        <EmptyState title="Aucun projet" body="Créez votre premier projet pour alimenter le portfolio." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="data">
            <thead>
              <tr>
                <th>Projet</th>
                <th>Catégorie</th>
                <th>Statut</th>
                <th>FR / EN</th>
                <th>Mis à jour</th>
                <th className="sr-only">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const fr = p.translations.find((t) => t.locale === "fr");
                const en = p.translations.find((t) => t.locale === "en");
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {p.cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.cover.url} alt="" className="h-10 w-14 rounded-md object-cover" />
                        ) : (
                          <span className="h-10 w-14 rounded-md bg-slate-200" />
                        )}
                        <div>
                          <Link href={`/admin/projects/${p.id}`} className="font-semibold text-slate-900 hover:text-teal-700">
                            {fr?.title ?? en?.title ?? "Sans titre"}
                          </Link>
                          <div className="mt-0.5 flex gap-1">
                            {p.featured && <Badge status="SCHEDULED">À la une</Badge>}
                            {p.isDemo && <Badge status="DEMO" />}
                            {p.confidential && <Badge status="CONFIDENTIAL" />}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{CAT[p.category]}</td>
                    <td>
                      <Badge status={p.status} />
                    </td>
                    <td>
                      <Badge status={fr ? "OK" : "MISSING"}>FR</Badge> <Badge status={en ? "OK" : "MISSING"}>EN</Badge>
                    </td>
                    <td className="whitespace-nowrap text-slate-500">{formatDateTime(p.updatedAt)}</td>
                    <td className="text-right">
                      <Link href={`/admin/projects/${p.id}`} className="abtn abtn-secondary !py-1.5">
                        Modifier
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
