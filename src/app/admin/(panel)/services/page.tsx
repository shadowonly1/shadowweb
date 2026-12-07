import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { services } from "@/db/schema";
import { requirePage } from "@/server/guard";
import { moveService } from "@/server/actions/admin/services";
import { Badge, PageHeader } from "@/components/admin/ui";
import { ServiceIcon } from "@/components/site/ServiceIcon";
import { OrderButtons } from "@/components/admin/OrderButtons";

export const metadata = { title: "Services" };

export default async function ServicesAdmin() {
  await requirePage("services.manage");
  const rows = await db.query.services.findMany({ with: { translations: true }, orderBy: [asc(services.sortOrder), asc(services.createdAt)] });
  return (
    <>
      <PageHeader
        title="Services"
        description="Les six expertises du studio. L'ordre ci-dessous est celui du site."
        actions={
          <Link href="/admin/services/new" className="abtn abtn-primary">
            + Nouveau service
          </Link>
        }
      />
      <div className="card overflow-x-auto">
        <table className="data">
          <thead>
            <tr>
              <th>Ordre</th>
              <th>Service</th>
              <th>Statut</th>
              <th>FR / EN</th>
              <th className="sr-only">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s, i) => {
              const fr = s.translations.find((t) => t.locale === "fr");
              const en = s.translations.find((t) => t.locale === "en");
              return (
                <tr key={s.id}>
                  <td>
                    <OrderButtons up={i > 0 ? moveService.bind(null, s.id, -1) : undefined} down={i < rows.length - 1 ? moveService.bind(null, s.id, 1) : undefined} />
                  </td>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-teal-50 text-teal-700">
                        <ServiceIcon name={s.icon} className="size-5" />
                      </span>
                      <div>
                        <Link href={`/admin/services/${s.id}`} className="font-semibold hover:text-teal-700">
                          {fr?.title ?? s.key}
                        </Link>
                        <p className="text-xs text-slate-500">{fr?.tagline}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <Badge status={s.status} />
                  </td>
                  <td>
                    <Badge status={fr ? "OK" : "MISSING"}>FR</Badge> <Badge status={en ? "OK" : "MISSING"}>EN</Badge>
                  </td>
                  <td className="text-right">
                    <Link href={`/admin/services/${s.id}`} className="abtn abtn-secondary !py-1.5">
                      Modifier
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
