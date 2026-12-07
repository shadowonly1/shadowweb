import Link from "next/link";
import { and, count, desc, eq, gte, isNotNull, lte } from "drizzle-orm";
import { db } from "@/db";
import { activityLogs, articles, leads, projects, testimonials } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { can } from "@/server/permissions";
import { getSettings } from "@/server/settings";
import { Badge, Card, PageHeader, Stat } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Tableau de bord" };

export default async function Dashboard({ searchParams }: PageProps<"/admin">) {
  const user = await requirePage("dashboard.view");
  const sp = await searchParams;
  const content = can(user.role, "projects.manage");
  const sales = can(user.role, "leads.view");
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const settings = await getSettings();

  const [pub, drafts, demo, artPub, artScheduled, pendingT] = content
    ? await Promise.all([
        db.select({ n: count() }).from(projects).where(and(eq(projects.status, "PUBLISHED"), eq(projects.confidential, false))),
        db.select({ n: count() }).from(projects).where(eq(projects.status, "DRAFT")),
        db.select({ n: count() }).from(projects).where(eq(projects.isDemo, true)),
        db.select({ n: count() }).from(articles).where(and(eq(articles.status, "PUBLISHED"), isNotNull(articles.publishedAt), lte(articles.publishedAt, new Date()))),
        db.select({ n: count() }).from(articles).where(and(eq(articles.status, "PUBLISHED"), gte(articles.publishedAt, new Date()))),
        db.select({ n: count() }).from(testimonials).where(eq(testimonials.status, "PENDING")),
      ])
    : [[{ n: 0 }], [{ n: 0 }], [{ n: 0 }], [{ n: 0 }], [{ n: 0 }], [{ n: 0 }]];

  const [newLeads, monthLeads, byStatus, recentLeads] = sales
    ? await Promise.all([
        db.select({ n: count() }).from(leads).where(eq(leads.status, "NEW")),
        db.select({ n: count() }).from(leads).where(gte(leads.createdAt, monthStart)),
        db.select({ status: leads.status, n: count() }).from(leads).groupBy(leads.status),
        db.query.leads.findMany({ orderBy: [desc(leads.createdAt)], limit: 6 }),
      ])
    : [[{ n: 0 }], [{ n: 0 }], [], []];
  const totalLeads = byStatus.reduce((a, b) => a + b.n, 0);
  const won = byStatus.find((b) => b.status === "WON")?.n ?? 0;
  const recentActivity = can(user.role, "activity.view") ? await db.query.activityLogs.findMany({ with: { user: { columns: { name: true } } }, orderBy: [desc(activityLogs.createdAt)], limit: 8 }) : [];

  return (
    <>
      <PageHeader title={`Bonjour ${user.name.split(" ")[0]} 👋`} description="Vue d'ensemble du site et des demandes commerciales." />
      {sp.denied && <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">Vous n&apos;avez pas accès à cette section avec votre rôle.</p>}
      {content && settings.showDemoContent && demo[0].n > 0 && (
        <div className="mb-6 rounded-xl bg-yellow-50 px-4 py-3 text-sm text-yellow-900 ring-1 ring-yellow-300">
          <strong>{demo[0].n} projet(s) de démonstration</strong> sont visibles sur le site (badge « Démo »). Remplacez-les par des projets réels puis désactivez le contenu de démonstration dans{" "}
          {can(user.role, "settings.manage") ? <Link href="/admin/settings" className="underline">Paramètres</Link> : "Paramètres"}.
        </div>
      )}
      {sales && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Nouvelles demandes" value={newLeads[0].n} hint="Statut « New »" href="/admin/leads?status=NEW" />
          <Stat label="Demandes ce mois" value={monthLeads[0].n} href="/admin/leads" />
          <Stat label="Projets gagnés" value={won} hint={totalLeads ? `${Math.round((won / totalLeads) * 100)} % des demandes` : "—"} href="/admin/leads?status=WON" />
          <Stat label="Total prospects" value={totalLeads} href="/admin/leads" />
        </div>
      )}
      {content && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Projets publiés" value={pub[0].n} hint={`${drafts[0].n} brouillon(s)`} href="/admin/projects?status=PUBLISHED" />
          <Stat label="Articles publiés" value={artPub[0].n} hint={artScheduled[0].n ? `${artScheduled[0].n} programmé(s)` : undefined} href="/admin/articles" />
          <Stat label="Témoignages à valider" value={pendingT[0].n} href="/admin/testimonials" />
          <Stat label="Contenu de démo" value={settings.showDemoContent ? "Visible" : "Masqué"} hint={`${demo[0].n} projet(s)`} />
        </div>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        {sales && (
          <Card title="Dernières demandes" actions={<Link href="/admin/leads" className="text-sm font-medium text-teal-700">Tout voir →</Link>}>
            {recentLeads.length === 0 ? (
              <p className="text-sm text-slate-500">Aucune demande pour le moment.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentLeads.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-2.5">
                    <Link href={`/admin/leads/${l.id}`} className="min-w-0">
                      <p className="truncate font-medium hover:text-teal-700">{l.name}</p>
                      <p className="truncate text-xs text-slate-500">{l.company ?? l.email} · {formatDateTime(l.createdAt)}</p>
                    </Link>
                    <Badge status={l.status} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
        {recentActivity.length > 0 && (
          <Card title="Activité récente" actions={<Link href="/admin/activity" className="text-sm font-medium text-teal-700">Journal →</Link>}>
            <ul className="space-y-2.5 text-sm">
              {recentActivity.map((a) => (
                <li key={a.id}>
                  <p className="text-slate-800">{a.summary}</p>
                  <p className="text-xs text-slate-500">
                    {a.user?.name ?? "Système"} · {formatDateTime(a.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        )}
        {content && (
          <Card title="Actions rapides">
            <div className="flex flex-wrap gap-2">
              <Link href="/admin/projects/new" className="abtn abtn-primary">+ Projet</Link>
              <Link href="/admin/articles/new" className="abtn abtn-secondary">+ Article</Link>
              <Link href="/admin/testimonials/new" className="abtn abtn-secondary">+ Témoignage</Link>
              <Link href="/admin/media" className="abtn abtn-secondary">Médiathèque</Link>
              <Link href="/admin/translations" className="abtn abtn-secondary">Traductions</Link>
            </div>
          </Card>
        )}
      </div>
    </>
  );
}
