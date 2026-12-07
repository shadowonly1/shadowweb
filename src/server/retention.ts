import "server-only";
import { inArray, lt } from "drizzle-orm";
import { db } from "@/db";
import { leadAttachments, leads, rateLimits } from "@/db/schema";
import { logActivity } from "./activity";
import { getSettings } from "./settings";
import { deletePrivateAttachment } from "./storage";

/** Supprime les prospects (et leurs pièces jointes) dont la dernière mise à jour dépasse la durée de conservation. */
export async function purgeExpiredLeads(userId: string | null) {
  const settings = await getSettings();
  const cutoff = new Date(Date.now() - settings.leadRetentionDays * 86_400_000);
  const expired = await db.select({ id: leads.id }).from(leads).where(lt(leads.updatedAt, cutoff));
  const ids = expired.map((e) => e.id);
  if (ids.length) {
    const atts = await db.select().from(leadAttachments).where(inArray(leadAttachments.leadId, ids));
    await Promise.all(atts.map((a) => deletePrivateAttachment(a)));
    await db.delete(leads).where(inArray(leads.id, ids));
  }
  // Nettoyage des compteurs de limitation expirés
  await db.delete(rateLimits).where(lt(rateLimits.resetAt, new Date()));
  await logActivity({ userId, action: "lead.purged", entityType: "lead", summary: `Purge de conservation : ${ids.length} prospect(s) supprimé(s) (antérieurs au ${cutoff.toISOString().slice(0, 10)})`, meta: { count: ids.length } });
  return { deleted: ids.length, cutoff: cutoff.toISOString() };
}
