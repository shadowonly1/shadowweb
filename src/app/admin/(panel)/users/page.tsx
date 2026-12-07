import { asc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/server/permissions";
import { Badge, Card, PageHeader } from "@/components/admin/ui";
import { UserCreateForm, UserRow } from "@/components/admin/UserForms";
import { formatDateTime } from "@/lib/utils";

export const metadata = { title: "Utilisateurs" };

export default async function UsersAdmin() {
  const me = await requirePage("users.manage");
  const rows = await db.select().from(users).orderBy(asc(users.createdAt));
  return (
    <>
      <PageHeader title="Utilisateurs" description="Comptes et rôles. Les permissions sont vérifiées côté serveur pour chaque action." />
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        {(Object.keys(ROLE_LABELS) as (keyof typeof ROLE_LABELS)[]).map((r) => (
          <div key={r} className="card p-4">
            <p className="font-semibold">{ROLE_LABELS[r]}</p>
            <p className="mt-1 text-xs text-slate-500">{ROLE_DESCRIPTIONS[r]}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <div className="space-y-3">
          {rows.map((u) => (
            <UserRow
              key={u.id}
              user={{ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, lastLogin: formatDateTime(u.lastLoginAt) }}
              isMe={u.id === me.id}
              badge={<Badge status={u.status} />}
            />
          ))}
        </div>
        <Card title="Nouveau compte">
          <UserCreateForm />
        </Card>
      </div>
    </>
  );
}
