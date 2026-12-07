"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { leadAttachments, leadEvents, leadNotes, leads, leadStatusEnum } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { deletePrivateAttachment } from "@/server/storage";
import { purgeExpiredLeads } from "@/server/retention";

export async function updateLeadStatus(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("leads.manage", async (user) => {
    const id = String(f.get("id") ?? "");
    const status = z.enum(leadStatusEnum.enumValues).safeParse(String(f.get("status") ?? ""));
    if (!status.success) return { ok: false, error: "Statut invalide." };
    const lead = await db.query.leads.findFirst({ where: eq(leads.id, id) });
    if (!lead) return { ok: false, error: "Prospect introuvable." };
    if (lead.status === status.data) return { ok: true, message: "Statut inchangé." };
    await db.transaction(async (tx) => {
      await tx.update(leads).set({ status: status.data }).where(eq(leads.id, id));
      await tx.insert(leadEvents).values({ leadId: id, userId: user.id, type: "STATUS_CHANGED", fromValue: lead.status, toValue: status.data });
    });
    await logActivity({ userId: user.id, action: "lead.status", entityType: "lead", entityId: id, summary: `Prospect ${lead.name} : ${lead.status} → ${status.data}` });
    return { ok: true, message: "Statut mis à jour." };
  });
}

export async function addLeadNote(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("leads.manage", async (user) => {
    const id = String(f.get("id") ?? "");
    const body = String(f.get("body") ?? "").trim();
    if (body.length < 2 || body.length > 5000) return { ok: false, error: "Note vide ou trop longue.", fieldErrors: { body: ["2 à 5 000 caractères."] } };
    await db.transaction(async (tx) => {
      await tx.insert(leadNotes).values({ leadId: id, authorId: user.id, body });
      await tx.insert(leadEvents).values({ leadId: id, userId: user.id, type: "NOTE_ADDED" });
      await tx.update(leads).set({ updatedAt: new Date() }).where(eq(leads.id, id));
    });
    await logActivity({ userId: user.id, action: "lead.note", entityType: "lead", entityId: id, summary: "Note interne ajoutée à un prospect" });
    return { ok: true, message: "Note ajoutée." };
  });
}

/** Suppression définitive (droit à l'effacement) : prospect, notes, historique et pièces jointes. */
export async function deleteLead(id: string): Promise<ActionResult> {
  return guarded("leads.delete", async (user) => {
    const lead = await db.query.leads.findFirst({ where: eq(leads.id, id) });
    if (!lead) return { ok: false, error: "Prospect introuvable." };
    const atts = await db.select().from(leadAttachments).where(eq(leadAttachments.leadId, id));
    await Promise.all(atts.map((a) => deletePrivateAttachment(a)));
    await db.delete(leads).where(eq(leads.id, id));
    // Le journal ne conserve pas les données personnelles du prospect supprimé
    await logActivity({ userId: user.id, action: "lead.deleted", entityType: "lead", entityId: id, summary: "Prospect supprimé définitivement (données effacées)" });
    return { ok: true };
  });
}

export async function purgeLeadsNow(): Promise<ActionResult> {
  return guarded("settings.manage", async (user) => {
    const r = await purgeExpiredLeads(user.id);
    return { ok: true, message: `${r.deleted} prospect(s) supprimé(s).` };
  });
}
