import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leadEvents, leadNotes, leads } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { can } from "@/server/permissions";
import { deleteLead } from "@/server/actions/admin/leads";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { LeadNoteForm, LeadStatusForm } from "@/components/admin/LeadForms";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Prospect" };

function size(n: number) {
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`;
}

export default async function LeadDetail({ params }: PageProps<"/admin/leads/[id]">) {
  const user = await requirePage("leads.view");
  const { id } = await params;
  const lead = await db.query.leads.findFirst({
    where: eq(leads.id, id),
    with: {
      service: { with: { translations: true } },
      attachments: true,
      notes: { with: { author: { columns: { name: true } } }, orderBy: [desc(leadNotes.createdAt)] },
      events: { with: { user: { columns: { name: true } } }, orderBy: [desc(leadEvents.createdAt)] },
    },
  });
  if (!lead) notFound();
  const canManage = can(user.role, "leads.manage");
  const history = [
    ...lead.events.map((e) => ({ at: e.createdAt, who: e.user?.name ?? "Site web", text: e.type === "CREATED" ? "Demande reçue" : e.type === "STATUS_CHANGED" ? `Statut : ${e.fromValue} → ${e.toValue}` : e.type === "NOTE_ADDED" ? "Note ajoutée" : "Mise à jour" })),
  ];

  return (
    <>
      <PageHeader
        title={lead.name}
        back={{ href: "/admin/leads", label: "Prospects" }}
        description={
          <span className="flex items-center gap-2">
            <Badge status={lead.status} /> Reçu le {formatDateTime(lead.createdAt)} · version {lead.locale.toUpperCase()} du site
          </span>
        }
        actions={
          <>
            <a href={`mailto:${lead.email}`} className="abtn abtn-primary">
              Répondre par email
            </a>
            {can(user.role, "leads.delete") && (
              <ConfirmAction
                action={deleteLead.bind(null, lead.id)}
                label="Supprimer"
                title="Supprimer définitivement ce prospect ?"
                body="Toutes ses données (coordonnées, message, notes, pièces jointes) seront effacées. À utiliser notamment pour une demande de suppression."
                confirmLabel="Supprimer"
                redirectTo="/admin/leads"
              />
            )}
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card title="Demande">
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              {[
                ["Email", lead.email],
                ["Téléphone", lead.phone],
                ["Entreprise", lead.company],
                ["Service", lead.service?.translations.find((t) => t.locale === "fr")?.title],
                ["Budget indicatif", lead.budget],
                ["Délai souhaité", lead.timeline],
                ["Consentement", lead.consent ? `Oui — ${formatDateTime(lead.consentAt)}` : "Non"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{k}</dt>
                  <dd className="mt-1 text-slate-900">{v || "—"}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Description du besoin</p>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-800">{lead.message}</p>
            </div>
            {lead.attachments.length > 0 && (
              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Pièces jointes (liens temporaires sécurisés)</p>
                <ul className="mt-2 space-y-2">
                  {lead.attachments.map((a) => (
                    <li key={a.id}>
                      <a href={`/admin/leads/attachments/${a.id}`} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm hover:border-teal-600">
                        📎 {a.filename} <span className="text-xs text-slate-500">{size(a.size)}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
          <Card title="Notes internes" description="Visibles uniquement dans Shadow CMS.">
            {canManage && <LeadNoteForm id={lead.id} />}
            {lead.notes.length === 0 ? (
              <p className="text-sm text-slate-500">Aucune note.</p>
            ) : (
              <ul className="space-y-3">
                {lead.notes.map((n) => (
                  <li key={n.id} className="rounded-xl border border-slate-200 p-4">
                    <p className="whitespace-pre-wrap text-sm text-slate-800">{n.body}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {n.author?.name ?? "—"} · {formatDateTime(n.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <div className="space-y-6">
          {canManage && (
            <Card title="Statut commercial">
              <LeadStatusForm id={lead.id} status={lead.status} />
            </Card>
          )}
          <Card title="Historique">
            <ol className="relative space-y-4 border-l border-slate-200 pl-5">
              {history.map((h, i) => (
                <li key={i} className="text-sm">
                  <span className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-teal-600" aria-hidden />
                  <p className="font-medium text-slate-800">{h.text}</p>
                  <p className="text-xs text-slate-500">
                    {h.who} · {formatDateTime(h.at)}
                  </p>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </>
  );
}
