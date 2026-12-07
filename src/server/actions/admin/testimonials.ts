"use server";

import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { testimonials, testimonialStatusEnum } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/**
 * Témoignages : seuls des avis authentiques peuvent être publiés.
 * La publication exige la case « accord écrit du client obtenu » (validation horodatée et attribuée).
 */
export async function saveTestimonial(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult<{ id: string }>> {
  return guarded("testimonials.manage", async (user) => {
    const id = str(f, "id") || null;
    const status = z.enum(testimonialStatusEnum.enumValues).parse(str(f, "status") || "PENDING");
    const authorName = str(f, "authorName");
    const quoteFr = str(f, "quoteFr") || null;
    const quoteEn = str(f, "quoteEn") || null;
    const validated = f.get("validated") === "on";
    const fieldErrors: Record<string, string[]> = {};
    if (authorName.length < 2) fieldErrors.authorName = ["Nom requis."];
    if (!quoteFr && !quoteEn) fieldErrors.quoteFr = ["Saisissez le témoignage dans au moins une langue."];
    if (status === "PUBLISHED" && !validated) fieldErrors.validated = ["La publication exige l'accord écrit du client."];
    if (Object.keys(fieldErrors).length) return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };

    const existing = id ? await db.query.testimonials.findFirst({ where: eq(testimonials.id, id) }) : null;
    const values = {
      authorName,
      authorRole: str(f, "authorRole") || null,
      organization: str(f, "organization") || null,
      showOrganization: f.get("showOrganization") === "on",
      quoteFr,
      quoteEn,
      status,
      sortOrder: Number(str(f, "sortOrder") || 0) || 0,
      photoId: str(f, "photoId") || null,
      validatedAt: validated ? existing?.validatedAt ?? new Date() : null,
      validatedBy: validated ? existing?.validatedBy ?? user.name : null,
    };
    let tid = id;
    if (tid) await db.update(testimonials).set(values).where(eq(testimonials.id, tid));
    else tid = (await db.insert(testimonials).values(values).returning({ id: testimonials.id }))[0].id;
    await logActivity({ userId: user.id, action: id ? "testimonial.updated" : "testimonial.created", entityType: "testimonial", entityId: tid, summary: `Témoignage ${status === "PUBLISHED" ? "publié" : "enregistré"} : ${authorName}` });
    revalidateSite();
    return { ok: true, message: "Témoignage enregistré.", data: { id: tid } };
  });
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  return guarded("testimonials.manage", async (user) => {
    await db.delete(testimonials).where(eq(testimonials.id, id));
    await logActivity({ userId: user.id, action: "testimonial.deleted", entityType: "testimonial", entityId: id, summary: "Témoignage supprimé" });
    revalidateSite();
    return { ok: true };
  });
}
