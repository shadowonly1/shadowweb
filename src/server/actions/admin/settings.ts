"use server";

import { z } from "zod";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import { getSettings, saveSettings, type SiteSettings } from "@/server/settings";
import { linesToArray } from "@/lib/utils";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const url = z.string().trim().max(500).refine((v) => v === "" || /^(https:\/\/|\/)/.test(v), "URL https:// attendue");
const email = z.string().trim().max(254).refine((v) => v === "" || z.string().email().safeParse(v).success, "Email invalide");

export async function saveSiteSettings(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("settings.manage", async (user) => {
    const current = await getSettings();
    const fieldErrors: Record<string, string[]> = {};
    const check = <T,>(key: string, schema: z.ZodType<T>, value: unknown): T | undefined => {
      const r = schema.safeParse(value);
      if (!r.success) {
        fieldErrors[key] = r.error.issues.map((i) => i.message);
        return undefined;
      }
      return r.data;
    };
    const socials = { ...current.socials };
    for (const k of Object.keys(socials) as (keyof SiteSettings["socials"])[]) socials[k] = check(`socials.${k}`, url, str(f, `socials.${k}`)) ?? "";
    const provider = check("analytics.provider", z.enum(["none", "plausible", "umami", "ga4"]), str(f, "analytics.provider") || "none") ?? "none";
    const next: SiteSettings = {
      siteName: str(f, "siteName") || "Shadow Design",
      contactEmail: check("contactEmail", email, str(f, "contactEmail")) ?? "",
      notificationEmail: check("notificationEmail", email, str(f, "notificationEmail")) ?? "",
      phone: str(f, "phone").slice(0, 40),
      whatsapp: str(f, "whatsapp").replace(/[^\d+]/g, "").slice(0, 20),
      address: str(f, "address").slice(0, 200),
      city: str(f, "city").slice(0, 100),
      socials,
      founderName: str(f, "founderName") || current.founderName,
      founderTitle: str(f, "founderTitle") || current.founderTitle,
      founderPortfolio: check("founderPortfolio", url, str(f, "founderPortfolio")) || current.founderPortfolio,
      founderPhotoUrl: str(f, "founderPhotoUrl").split(",")[0] ?? "",
      logoUrl: str(f, "logoUrl").split(",")[0] || "/brand/shadow-logo-petrol.png",
      logoDarkUrl: str(f, "logoDarkUrl").split(",")[0] ?? "",
      defaultLocale: str(f, "defaultLocale") === "en" ? "en" : "fr",
      phoneRequired: f.get("phoneRequired") === "on",
      budgetRanges: { fr: linesToArray(f.get("budgetRanges.fr")).slice(0, 12), en: linesToArray(f.get("budgetRanges.en")).slice(0, 12) },
      timelines: { fr: linesToArray(f.get("timelines.fr")).slice(0, 12), en: linesToArray(f.get("timelines.en")).slice(0, 12) },
      technologies: linesToArray(f.get("technologies")).slice(0, 60),
      analytics: {
        provider,
        plausibleDomain: str(f, "analytics.plausibleDomain").slice(0, 200),
        plausibleSrc: check("analytics.plausibleSrc", url, str(f, "analytics.plausibleSrc")) || "https://plausible.io/js/script.js",
        umamiWebsiteId: str(f, "analytics.umamiWebsiteId").slice(0, 100),
        umamiSrc: check("analytics.umamiSrc", url, str(f, "analytics.umamiSrc")) ?? "",
        ga4Id: check("analytics.ga4Id", z.string().regex(/^$|^G-[A-Z0-9]{4,20}$/, "Format G-XXXXXXX"), str(f, "analytics.ga4Id")) ?? "",
      },
      showDemoContent: f.get("showDemoContent") === "on",
      leadRetentionDays: check("leadRetentionDays", z.coerce.number().int().min(30, "30 jours minimum").max(3650), str(f, "leadRetentionDays") || 730) ?? current.leadRetentionDays,
    };
    if (Object.keys(fieldErrors).length) return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };
    await saveSettings(next);
    await logActivity({ userId: user.id, action: "settings.updated", entityType: "settings", summary: "Paramètres généraux modifiés" });
    revalidateSite();
    return { ok: true, message: "Paramètres enregistrés." };
  });
}
