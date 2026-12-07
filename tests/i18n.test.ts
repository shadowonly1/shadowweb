import { describe, expect, it } from "vitest";
import { localePath, resolvePublicPath, switchPathLang } from "@/i18n/config";

describe("routage bilingue", () => {
  it("construit les URL localisées", () => {
    expect(localePath("fr", "projects")).toBe("/fr/projets");
    expect(localePath("en", "projects", "my-case")).toBe("/en/projects/my-case");
    expect(localePath("fr", "home")).toBe("/fr");
    expect(localePath("fr", "legal")).toBe("/fr/mentions-legales");
  });

  it("réécrit les segments français vers les dossiers internes", () => {
    expect(resolvePublicPath("/fr/projets/kora")).toEqual({ type: "ok", lang: "fr", internal: "/fr/projects/kora" });
    expect(resolvePublicPath("/fr/journal")).toEqual({ type: "ok", lang: "fr", internal: "/fr/insights" });
    expect(resolvePublicPath("/en/projects")).toEqual({ type: "ok", lang: "en", internal: null });
  });

  it("redirige les formes non canoniques", () => {
    expect(resolvePublicPath("/fr/projects/kora")).toEqual({ type: "redirect", to: "/fr/projets/kora" });
    expect(resolvePublicPath("/en/projets")).toEqual({ type: "redirect", to: "/en/projects" });
  });

  it("signale l'absence de langue", () => {
    expect(resolvePublicPath("/")).toEqual({ type: "no-locale" });
    expect(resolvePublicPath("/projets")).toEqual({ type: "no-locale" });
  });

  it("trouve la page équivalente dans l'autre langue", () => {
    expect(switchPathLang("/fr/projets", "en")).toBe("/en/projects");
    expect(switchPathLang("/en/insights", "fr")).toBe("/fr/journal");
    expect(switchPathLang("/fr", "en")).toBe("/en");
  });
});

describe("chemin public (hydratation)", () => {
  it("normalise les chemins internes réécrits", async () => {
    const { toPublicPath } = await import("@/i18n/config");
    expect(toPublicPath("/fr/projects/kora")).toBe("/fr/projets/kora");
    expect(toPublicPath("/fr/insights")).toBe("/fr/journal");
    expect(toPublicPath("/en/projects")).toBe("/en/projects");
    expect(toPublicPath("/fr")).toBe("/fr");
  });
});
