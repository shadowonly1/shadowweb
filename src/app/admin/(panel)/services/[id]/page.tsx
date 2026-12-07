import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { deleteService } from "@/server/actions/admin/services";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

export const metadata = { title: "Modifier le service" };

export default async function EditService({ params }: PageProps<"/admin/services/[id]">) {
  await requirePage("services.manage");
  const { id } = await params;
  const s = await db.query.services.findFirst({ where: eq(services.id, id), with: { translations: true, cover: true } });
  if (!s) notFound();
  const fr = s.translations.find((t) => t.locale === "fr");
  const en = s.translations.find((t) => t.locale === "en");
  return (
    <>
      <PageHeader
        title={fr?.title ?? s.key}
        back={{ href: "/admin/services", label: "Services" }}
        description={<Badge status={s.status} />}
        actions={
          <ConfirmAction
            action={deleteService.bind(null, s.id)}
            label="Supprimer"
            title="Supprimer ce service ?"
            body="Les prospects liés conserveront leur demande, sans service associé. Action irréversible."
            confirmLabel="Supprimer"
            redirectTo="/admin/services"
          />
        }
      />
      <ServiceForm key={s.updatedAt.toISOString()} data={{ id: s.id, key: s.key, icon: s.icon, status: s.status, sortOrder: s.sortOrder, technologies: s.technologies, cover: s.cover ? { id: s.cover.id, url: s.cover.url } : null, tr: { fr, en } }} />
    </>
  );
}
