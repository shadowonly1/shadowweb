import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { testimonials } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { deleteTestimonial } from "@/server/actions/admin/testimonials";
import { PageHeader } from "@/components/admin/ui";
import { TestimonialForm } from "@/components/admin/TestimonialForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Témoignage" };

export default async function TestimonialPage({ params }: PageProps<"/admin/testimonials/[id]">) {
  await requirePage("testimonials.manage");
  const { id } = await params;
  if (id === "new") {
    return (
      <>
        <PageHeader title="Nouveau témoignage" back={{ href: "/admin/testimonials", label: "Témoignages" }} />
        <TestimonialForm data={{ authorName: "", authorRole: null, organization: null, showOrganization: false, quoteFr: null, quoteEn: null, status: "PENDING", sortOrder: 0, validated: false, photo: null }} />
      </>
    );
  }
  const t = await db.query.testimonials.findFirst({ where: eq(testimonials.id, id), with: { photo: true } });
  if (!t) notFound();
  return (
    <>
      <PageHeader
        title={t.authorName}
        back={{ href: "/admin/testimonials", label: "Témoignages" }}
        actions={<ConfirmAction action={deleteTestimonial.bind(null, t.id)} label="Supprimer" title="Supprimer ce témoignage ?" body="Action irréversible." confirmLabel="Supprimer" redirectTo="/admin/testimonials" />}
      />
      <TestimonialForm
        key={t.updatedAt.toISOString()}
        data={{
          id: t.id,
          authorName: t.authorName,
          authorRole: t.authorRole,
          organization: t.organization,
          showOrganization: t.showOrganization,
          quoteFr: t.quoteFr,
          quoteEn: t.quoteEn,
          status: t.status,
          sortOrder: t.sortOrder,
          validated: !!t.validatedAt,
          validatedInfo: t.validatedAt ? `Validé par ${t.validatedBy ?? "—"} le ${formatDateTime(t.validatedAt)}` : undefined,
          photo: t.photo ? { id: t.photo.id, url: t.photo.url } : null,
        }}
      />
    </>
  );
}
