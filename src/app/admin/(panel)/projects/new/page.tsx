import { requirePage } from "@/server/guard";
import { serviceChoices } from "@/server/admin-queries";
import { PageHeader } from "@/components/admin/ui";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata = { title: "Nouveau projet" };

export default async function NewProject() {
  await requirePage("projects.manage");
  const services = await serviceChoices();
  return (
    <>
      <PageHeader title="Nouveau projet" back={{ href: "/admin/projects", label: "Projets" }} />
      <ProjectForm
        services={services}
        data={{ category: "WEB", status: "DRAFT", featured: false, sortOrder: 0, confidential: false, isDemo: false, clientName: null, clientPublic: false, year: new Date().getFullYear(), liveUrl: null, videoUrl: null, technologies: [], cover: null, gallery: [], serviceIds: [], tr: {} }}
      />
    </>
  );
}
