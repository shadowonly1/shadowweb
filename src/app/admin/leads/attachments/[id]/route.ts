import { eq } from "drizzle-orm";
import { db } from "@/db";
import { leadAttachments } from "@/db/schema";
import { getCurrentUser } from "@/server/guard";
import { can } from "@/server/permissions";
import { logActivity } from "@/server/activity";
import { privateAttachmentUrl, readLocalPrivate } from "@/server/storage";

/** Téléchargement d'une pièce jointe privée : contrôle d'accès puis URL signée valable 5 minutes. */
export async function GET(_req: Request, ctx: RouteContext<"/admin/leads/attachments/[id]">) {
  const user = await getCurrentUser();
  if (!user || !can(user.role, "leads.view")) return new Response("Non autorisé", { status: 403 });
  const { id } = await ctx.params;
  const att = await db.query.leadAttachments.findFirst({ where: eq(leadAttachments.id, id) });
  if (!att) return new Response("Introuvable", { status: 404 });
  await logActivity({ userId: user.id, action: "lead.attachment_downloaded", entityType: "lead", entityId: att.leadId, summary: `Pièce jointe consultée : ${att.filename}` });
  if (att.provider === "CLOUDINARY") return Response.redirect(privateAttachmentUrl(att), 302);
  const buf = await readLocalPrivate(att.key);
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": att.mime,
      "Content-Disposition": `attachment; filename="${att.filename.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
