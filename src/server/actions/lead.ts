"use server";

import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { leadAttachments, leadEvents, leads, services } from "@/db/schema";
import { isLang, type Lang } from "@/i18n/config";
import { checkAttachments } from "@/lib/files";
import { LEAD_MIN_FILL_MS, leadSchema } from "@/lib/validation";
import { logActivity } from "@/server/activity";
import { sendLeadConfirmation, sendLeadNotification } from "@/server/email";
import { clientIp, hashIp, rateLimit } from "@/server/rate-limit";
import { getSettings } from "@/server/settings";
import { savePrivateAttachment, deletePrivateAttachment, type StoredAttachment } from "@/server/storage";

export type LeadFormState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error"; code: "fields" | "rate" | "generic"; fields?: string[]; values?: Record<string, string> };

const KEPT_FIELDS = ["name", "email", "phone", "company", "serviceId", "message", "budget", "timeline", "consent"] as const;

/** Valeurs renvoyées au formulaire en cas d'erreur (React réinitialise les champs après une action). */
function keepValues(formData: FormData) {
  const v: Record<string, string> = {};
  for (const k of KEPT_FIELDS) {
    const x = formData.get(k);
    if (typeof x === "string") v[k] = x.slice(0, 4000);
  }
  return v;
}

/**
 * Traitement d'une demande de projet :
 * 1. validation serveur · 2. anti-spam + limitation · 3. enregistrement · 4. création du lead
 * 5. notification admin · 6. confirmation prospect · 7. message de confirmation (sans donnée sensible)
 */
export async function submitLead(_prev: LeadFormState, formData: FormData): Promise<LeadFormState> {
  const langRaw = String(formData.get("locale") ?? "fr");
  const lang: Lang = isLang(langRaw) ? langRaw : "fr";
  const settings = await getSettings();

  const parsed = leadSchema({ phoneRequired: settings.phoneRequired }).safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    company: formData.get("company") ?? "",
    serviceId: formData.get("serviceId") ?? "",
    message: formData.get("message") ?? "",
    budget: formData.get("budget") ?? "",
    timeline: formData.get("timeline") ?? "",
    consent: formData.get("consent") ?? undefined,
    locale: lang,
    website: formData.get("website") ?? "",
    startedAt: formData.get("startedAt") ?? "0",
  });

  // Pot de miel ou envoi trop rapide : on simule un succès sans rien enregistrer
  const honeypot = String(formData.get("website") ?? "");
  const startedAt = Number(formData.get("startedAt") ?? 0);
  if (honeypot || (startedAt && Date.now() - startedAt < LEAD_MIN_FILL_MS)) {
    return { status: "success" };
  }

  const files = formData.getAll("attachments").filter((f): f is File => typeof f === "object" && f !== null && "size" in f);
  const checked = await checkAttachments(files);

  if (!parsed.success || checked === null) {
    const fields = new Set<string>();
    if (!parsed.success) for (const issue of parsed.error.issues) fields.add(String(issue.path[0]));
    if (checked === null) fields.add("files");
    return { status: "error", code: "fields", fields: [...fields], values: keepValues(formData) };
  }
  const data = parsed.data;

  const h = await headers();
  const ipHash = hashIp(clientIp(h));
  const limit = await rateLimit(`lead:${ipHash}`, 5, 60 * 60_000);
  if (!limit.ok) return { status: "error", code: "rate", values: keepValues(formData) };

  // Service sélectionné (doit exister)
  let serviceId: string | null = null;
  let serviceLabel: string | null = null;
  if (data.serviceId) {
    const svc = await db.query.services.findFirst({ where: eq(services.id, data.serviceId), with: { translations: true } });
    if (svc) {
      serviceId = svc.id;
      serviceLabel = svc.translations.find((t) => t.locale === "fr")?.title ?? svc.key;
    }
  }

  const stored: (StoredAttachment & { filename: string; mime: string; size: number })[] = [];
  try {
    for (const f of checked) {
      const s = await savePrivateAttachment(f.buffer, f.ext, f.mime);
      stored.push({ ...s, filename: f.name, mime: f.mime, size: f.size });
    }

    const leadId = await db.transaction(async (tx) => {
      const [lead] = await tx
        .insert(leads)
        .values({
          name: data.name,
          email: data.email,
          phone: data.phone ?? null,
          company: data.company ?? null,
          serviceId,
          message: data.message,
          budget: data.budget ?? null,
          timeline: data.timeline ?? null,
          locale: lang,
          consent: true,
          consentAt: new Date(),
          source: "website",
          ipHash,
        })
        .returning({ id: leads.id });
      if (stored.length) {
        await tx.insert(leadAttachments).values(
          stored.map((s) => ({ leadId: lead.id, provider: s.provider, key: s.key, resourceType: s.resourceType, format: s.format, filename: s.filename, mime: s.mime, size: s.size })),
        );
      }
      await tx.insert(leadEvents).values({ leadId: lead.id, type: "CREATED", toValue: "NEW" });
      return lead.id;
    });

    await logActivity({ action: "lead.created", entityType: "lead", entityId: leadId, summary: `Nouvelle demande de ${data.name}` });

    const notifyTo = settings.notificationEmail || process.env.ADMIN_NOTIFICATION_EMAIL || settings.contactEmail;
    await Promise.allSettled([
      notifyTo
        ? sendLeadNotification(notifyTo, {
            id: leadId,
            name: data.name,
            email: data.email,
            phone: data.phone,
            company: data.company,
            service: serviceLabel,
            budget: data.budget,
            timeline: data.timeline,
            message: data.message,
            attachments: stored.length,
          })
        : Promise.resolve(false),
      sendLeadConfirmation(data.email, data.name, lang, settings.contactEmail || undefined),
    ]);

    return { status: "success" };
  } catch (err) {
    console.error("[lead] échec de l'enregistrement", err);
    await Promise.all(stored.map((s) => deletePrivateAttachment(s)));
    return { status: "error", code: "generic", values: keepValues(formData) };
  }
}
