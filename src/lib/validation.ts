import { z } from "zod";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

/** Formulaire de projet (site public). Les messages sont traduits côté composant via les clés d'erreur. */
export function leadSchema(opts: { phoneRequired: boolean }) {
  const phone = z
    .string()
    .trim()
    .max(30)
    .regex(/^[+()\d\s.-]{6,30}$/, "phone");
  return z.object({
    name: z.string().trim().min(2, "name").max(120, "name"),
    email: z.string().trim().toLowerCase().email("email").max(254, "email"),
    phone: opts.phoneRequired ? phone : z.union([phone, z.literal("")]).optional().transform((v) => (v ? v : undefined)),
    company: optionalText(160),
    serviceId: optionalText(64),
    message: z.string().trim().min(30, "message").max(4000, "message"),
    budget: optionalText(120),
    timeline: optionalText(120),
    consent: z.literal("on", { message: "consent" }),
    locale: z.enum(["fr", "en"]),
    // Pot de miel anti-spam : doit rester vide
    website: z.string().max(0).optional(),
    // Horodatage d'affichage du formulaire (anti-robot)
    startedAt: z.coerce.number().int().positive(),
  });
}

export type LeadInput = z.infer<ReturnType<typeof leadSchema>>;

export const LEAD_MIN_FILL_MS = 3000;

/** Slugs : minuscules, chiffres et tirets. */
export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Slug trop court")
  .max(96, "Slug trop long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez uniquement des minuscules, chiffres et tirets");

export const urlOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "URL invalide (https://…)");

export const passwordSchema = z
  .string()
  .min(12, "12 caractères minimum")
  .max(200)
  .regex(/[a-z]/, "Au moins une minuscule")
  .regex(/[A-Z]/, "Au moins une majuscule")
  .regex(/\d/, "Au moins un chiffre");
