import { requirePage } from "@/server/guard";
import { ROLE_LABELS } from "@/server/permissions";
import { Card, PageHeader } from "@/components/admin/ui";
import { PasswordForm } from "@/components/admin/PasswordForm";

export const metadata = { title: "Mon compte" };

export default async function Account() {
  const me = await requirePage();
  return (
    <>
      <PageHeader title="Mon compte" description={`${me.name} · ${me.email} · ${ROLE_LABELS[me.role]}`} />
      <Card title="Changer mon mot de passe" className="max-w-lg">
        <PasswordForm />
      </Card>
    </>
  );
}
