import Link from "next/link";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { Badge, EmptyState, PageHeader } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Témoignages" };

export default async function TestimonialsAdmin() {
  await requirePage("testimonials.manage");
  const rows = await db.query.testimonials.findMany({ orderBy: [asc(testimonials.sortOrder), desc(testimonials.createdAt)] });
  return (
    <>
      <PageHeader
        title="Témoignages"
        description="Avis clients authentiques. La section est masquée sur le site tant qu'aucun témoignage validé n'est publié."
        actions={
          <Link href="/admin/testimonials/new" className="abtn abtn-primary">
            + Ajouter un témoignage
          </Link>
        }
      />
      {rows.length === 0 ? (
        <EmptyState title="Aucun témoignage" body="Ajoutez un avis dès qu'un client vous a donné son accord écrit." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="data">
            <thead>
              <tr>
                <th>Auteur</th>
                <th>Extrait</th>
                <th>Validation</th>
                <th>Statut</th>
                <th className="sr-only">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <p className="font-semibold">{t.authorName}</p>
                    <p className="text-xs text-slate-500">{[t.authorRole, t.organization].filter(Boolean).join(" · ")}</p>
                  </td>
                  <td className="max-w-sm truncate text-slate-600">{t.quoteFr ?? t.quoteEn}</td>
                  <td className="text-xs text-slate-500">{t.validatedAt ? `✓ ${t.validatedBy ?? ""} — ${formatDateTime(t.validatedAt)}` : "Non validé"}</td>
                  <td>
                    <Badge status={t.status} />
                  </td>
                  <td className="text-right">
                    <Link href={`/admin/testimonials/${t.id}`} className="abtn abtn-secondary !py-1.5">
                      Modifier
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
