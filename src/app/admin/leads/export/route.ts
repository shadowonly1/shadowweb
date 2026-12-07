import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { leads, leadStatusEnum } from "@/db/schema";
import { getCurrentUser } from "@/server/guard";
import { can } from "@/server/permissions";
import { logActivity } from "@/server/activity";

function csvCell(v: unknown) {
  let s = v == null ? "" : String(v);
  // Neutralise les formules pour l'ouverture dans un tableur
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "leads.view")) return new Response("Non autorisé", { status: 403 });
  const sp = new URL(req.url).searchParams;
  const conds: SQL[] = [];
  const q = sp.get("q")?.trim();
  const status = sp.get("status");
  const service = sp.get("service");
  if (q) conds.push(or(ilike(leads.name, `%${q}%`), ilike(leads.email, `%${q}%`), ilike(leads.company, `%${q}%`))!);
  if (status && (leadStatusEnum.enumValues as readonly string[]).includes(status)) conds.push(eq(leads.status, status as (typeof leadStatusEnum.enumValues)[number]));
  if (service) conds.push(eq(leads.serviceId, service));
  const rows = await db.query.leads.findMany({ where: conds.length ? and(...conds) : undefined, with: { service: { with: { translations: true } } }, orderBy: [desc(leads.createdAt)] });
  const header = ["Date", "Nom", "Email", "Téléphone", "Entreprise", "Service", "Budget", "Délai", "Statut", "Langue", "Message"];
  const lines = rows.map((l) =>
    [l.createdAt.toISOString(), l.name, l.email, l.phone, l.company, l.service?.translations.find((t) => t.locale === "fr")?.title, l.budget, l.timeline, l.status, l.locale, l.message].map(csvCell).join(";"),
  );
  await logActivity({ userId: user.id, action: "lead.exported", entityType: "lead", summary: `Export CSV de ${rows.length} prospect(s)` });
  const body = "﻿" + [header.map(csvCell).join(";"), ...lines].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="prospects-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
