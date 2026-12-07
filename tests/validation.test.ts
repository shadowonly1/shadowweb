import { describe, expect, it } from "vitest";
import { leadSchema, passwordSchema, slugSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";

const valid = {
  name: "Awa Diop",
  email: "AWA@example.com",
  phone: "",
  company: "",
  serviceId: "",
  message: "Nous souhaitons refondre notre site institutionnel et ajouter un espace client.",
  budget: "",
  timeline: "",
  consent: "on",
  locale: "fr",
  website: "",
  startedAt: String(Date.now() - 10_000),
};

describe("formulaire de projet", () => {
  it("accepte une demande valide et normalise l'email", () => {
    const r = leadSchema({ phoneRequired: false }).safeParse(valid);
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.email).toBe("awa@example.com");
  });
  it("refuse sans consentement", () => {
    expect(leadSchema({ phoneRequired: false }).safeParse({ ...valid, consent: undefined }).success).toBe(false);
  });
  it("refuse un message trop court", () => {
    expect(leadSchema({ phoneRequired: false }).safeParse({ ...valid, message: "Bonjour" }).success).toBe(false);
  });
  it("exige le téléphone si configuré", () => {
    expect(leadSchema({ phoneRequired: true }).safeParse(valid).success).toBe(false);
    expect(leadSchema({ phoneRequired: true }).safeParse({ ...valid, phone: "+221 77 000 00 00" }).success).toBe(true);
  });
  it("refuse le pot de miel rempli", () => {
    expect(leadSchema({ phoneRequired: false }).safeParse({ ...valid, website: "http://spam" }).success).toBe(false);
  });
});

describe("slugs et mots de passe", () => {
  it("génère des slugs ASCII", () => {
    expect(slugify("Identité de marque — Café & Thé")).toBe("identite-de-marque-cafe-and-the");
    expect(slugSchema.safeParse("mon-projet-2026").success).toBe(true);
    expect(slugSchema.safeParse("Mon Projet").success).toBe(false);
  });
  it("impose un mot de passe robuste", () => {
    expect(passwordSchema.safeParse("court").success).toBe(false);
    expect(passwordSchema.safeParse("sansmajuscule123").success).toBe(false);
    expect(passwordSchema.safeParse("Shadow-Design-2026").success).toBe(true);
  });
});
