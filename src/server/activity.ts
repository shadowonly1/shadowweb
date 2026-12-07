import "server-only";
import { db } from "@/db";
import { activityLogs } from "@/db/schema";

/**
 * Journal d'activité : actions sensibles et changements éditoriaux.
 * Ne jamais y enregistrer de secret, mot de passe ou donnée inutile.
 */
export async function logActivity(input: {
  userId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await db.insert(activityLogs).values({
      userId: input.userId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      summary: input.summary.slice(0, 500),
      meta: input.meta ?? null,
    });
  } catch (err) {
    console.error("[activity] écriture impossible", err);
  }
}
