import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { serviceChoices } from "@/server/admin-queries";
import { deleteProject, setProjectStatus } from "@/server/actions/admin/projects";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { ConfirmAction } from "@/components/admin/ConfirmAction";

export const metadata = { title: "Modifier le projet" };

export default async function EditProject({ params }: PageProps<"/admin/projects/[id]">) {
  await requirePage("projects.manage");
  const { id } = await params;
  const p = await db.query.projects.findFirst({
    where: eq(projects.id, id),
    with: { translations: true, cover: true, gallery: { with: { media: true }, orderBy: (g, { asc }) => [asc(g.sortOrder)] }, services: true },
  });
  if (!p) notFound();
  const services = await serviceChoices();
  const fr = p.translations.find((t) => t.locale === "fr");
  const en = p.translations.find((t) => t.locale === "en");
  const publish = setProjectStatus.bind(null, p.id, "PUBLISHED");
  const unpublish = setProjectStatus.bind(null, p.id, "DRAFT");
  const archive = setProjectStatus.bind(null, p.id, "ARCHIVED");
  const remove = deleteProject.bind(null, p.id);

  return (
    <>
      <PageHeader
        title={fr?.title ?? "Projet"}
        back={{ href: "/admin/projects", label: "Projets" }}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Badge status={p.status} /> {p.isDemo && <Badge status="DEMO" />} {p.confidential && <Badge status="CONFIDENTIAL" />}
          </span>
        }
        actions={
          <>
            {fr && (
              <a href={`/api/preview?type=project&id=${p.id}&lang=fr`} target="_blank" rel="noopener" className="abtn abtn-secondary">
                Aperçu FR ↗
              </a>
            )}
            {en && (
              <a href={`/api/preview?type=project&id=${p.id}&lang=en`} target="_blank" rel="noopener" className="abtn abtn-secondary">
                Aperçu EN ↗
              </a>
            )}
            {p.status !== "PUBLISHED" ? (
              <ConfirmAction action={publish} variant="primary" label="Publier" title="Publier ce projet ?" body="Il sera visible sur le site public (sauf s'il est confidentiel)." confirmLabel="Publier" />
            ) : (
              <ConfirmAction action={unpublish} variant="secondary" label="Dépublier" title="Dépublier ce projet ?" body="Il repassera en brouillon et disparaîtra du site." confirmLabel="Dépublier" />
            )}
            {p.status !== "ARCHIVED" && <ConfirmAction action={archive} variant="secondary" label="Archiver" title="Archiver ce projet ?" body="Il ne sera plus affiché mais restera disponible dans le CMS." confirmLabel="Archiver" />}
            <ConfirmAction action={remove} label="Supprimer" title="Supprimer définitivement ?" body="Le projet et ses traductions seront supprimés. Les médias restent dans la médiathèque. Cette action est irréversible." confirmLabel="Supprimer" redirectTo="/admin/projects" />
          </>
        }
      />
      <ProjectForm
        key={`${p.updatedAt.toISOString()}-${p.status}`}
        services={services}
        data={{
          id: p.id,
          category: p.category,
          status: p.status,
          featured: p.featured,
          sortOrder: p.sortOrder,
          confidential: p.confidential,
          isDemo: p.isDemo,
          clientName: p.clientName,
          clientPublic: p.clientPublic,
          year: p.year,
          liveUrl: p.liveUrl,
          videoUrl: p.videoUrl,
          technologies: p.technologies,
          cover: p.cover ? { id: p.cover.id, url: p.cover.url } : null,
          gallery: p.gallery.map((g) => ({ id: g.media.id, url: g.media.url })),
          serviceIds: p.services.map((s) => s.serviceId),
          tr: { fr, en },
        }}
      />
    </>
  );
}
