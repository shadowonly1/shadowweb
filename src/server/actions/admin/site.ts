"use server";

import { z } from "zod";
import { db } from "@/db";
import { pageSeo } from "@/db/schema";
import { CONTENT_FIELDS } from "@/i18n/content";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { revalidateSite } from "@/server/revalidate";
import { saveContentOverrides, type ContentOverrides } from "@/server/settings";
import { SEO_PAGES } from "@/lib/seo-pages";

export async function saveSiteTexts(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("translations.manage", async (user) => {
    const next: ContentOverrides = { fr: {}, en: {} };
    for (const field of CONTENT_FIELDS) {
      for (const l of ["fr", "en"] as const) {
        const v = String(f.get(`${l}.${field.key}`) ?? "").trim();
        if (v) next[l][field.key] = v.slice(0, 20_000);
      }
    }
    await saveContentOverrides(next);
    await logActivity({ userId: user.id, action: "content.updated", entityType: "content", summary: "Textes institutionnels du site modifiés" });
    revalidateSite();
    return { ok: true, message: "Textes enregistrés. Les champs vides reprennent le texte par défaut." };
  });
}

export async function savePageSeo(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("seo.manage", async (user) => {
    const pageKey = z.enum(SEO_PAGES).parse(String(f.get("pageKey")));
    for (const l of ["fr", "en"] as const) {
      const values = {
        title: String(f.get(`${l}.title`) ?? "").trim().slice(0, 70) || null,
        description: String(f.get(`${l}.description`) ?? "").trim().slice(0, 170) || null,
        ogImageUrl: String(f.get(`${l}.ogImageUrl`) ?? "").trim().slice(0, 500) || null,
        noindex: f.get(`${l}.noindex`) === "on",
      };
      if (values.ogImageUrl && !/^(https:\/\/|\/)/.test(values.ogImageUrl)) return { ok: false, error: "L'image Open Graph doit être une URL https:// ou un chemin /…" };
      await db.insert(pageSeo).values({ pageKey, locale: l, ...values }).onConflictDoUpdate({ target: [pageSeo.pageKey, pageSeo.locale], set: values });
    }
    await logActivity({ userId: user.id, action: "seo.updated", entityType: "seo", entityId: pageKey, summary: `SEO de la page « ${pageKey} » modifié` });
    revalidateSite();
    return { ok: true, message: "SEO enregistré." };
  });
}
