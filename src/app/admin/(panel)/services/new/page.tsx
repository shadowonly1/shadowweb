import { requirePage } from "@/server/guard";
import { PageHeader } from "@/components/admin/ui";
import { ServiceForm } from "@/components/admin/ServiceForm";

export const metadata = { title: "Nouveau service" };

export default async function NewService() {
  await requirePage("services.manage");
  return (
    <>
      <PageHeader title="Nouveau service" back={{ href: "/admin/services", label: "Services" }} />
      <ServiceForm data={{ key: "", icon: "spark", status: "DRAFT", sortOrder: 99, technologies: [], cover: null, tr: {} }} />
    </>
  );
}
