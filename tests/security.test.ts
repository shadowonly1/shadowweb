import { describe, expect, it } from "vitest";
import { can } from "@/server/permissions";
import { checkAttachments } from "@/lib/files";

describe("permissions par rôle", () => {
  it("Super Admin a tous les droits", () => {
    expect(can("SUPER_ADMIN", "users.manage")).toBe(true);
    expect(can("SUPER_ADMIN", "leads.delete")).toBe(true);
  });
  it("Editor gère les contenus mais pas les prospects ni les comptes", () => {
    expect(can("EDITOR", "projects.manage")).toBe(true);
    expect(can("EDITOR", "leads.view")).toBe(false);
    expect(can("EDITOR", "users.manage")).toBe(false);
    expect(can("EDITOR", "settings.manage")).toBe(false);
  });
  it("Manager gère les prospects mais pas les contenus", () => {
    expect(can("MANAGER", "leads.manage")).toBe(true);
    expect(can("MANAGER", "leads.delete")).toBe(false);
    expect(can("MANAGER", "projects.manage")).toBe(false);
  });
  it("sans rôle, aucun droit", () => {
    expect(can(undefined, "dashboard.view")).toBe(false);
  });
});

const file = (name: string, type: string, bytes: number[], pad = 0) => new File([new Uint8Array([...bytes, ...new Array(pad).fill(0)])], name, { type });

describe("contrôle des pièces jointes", () => {
  it("accepte un PDF authentique", async () => {
    const r = await checkAttachments([file("brief.pdf", "application/pdf", [0x25, 0x50, 0x44, 0x46, 0x2d], 100)]);
    expect(r?.length).toBe(1);
  });
  it("refuse un exécutable renommé en PDF", async () => {
    expect(await checkAttachments([file("brief.pdf", "application/pdf", [0x4d, 0x5a, 0x90, 0x00], 100)])).toBeNull();
  });
  it("refuse une extension non autorisée", async () => {
    expect(await checkAttachments([file("script.svg", "image/svg+xml", [0x3c, 0x73, 0x76, 0x67], 10)])).toBeNull();
  });
  it("refuse plus de 3 fichiers ou plus de 4 Mo", async () => {
    const png = () => file("a.png", "image/png", [0x89, 0x50, 0x4e, 0x47], 10);
    expect(await checkAttachments([png(), png(), png(), png()])).toBeNull();
    expect(await checkAttachments([file("big.pdf", "application/pdf", [0x25, 0x50, 0x44, 0x46], 4 * 1024 * 1024 + 1)])).toBeNull();
  });
  it("ignore les champs fichier vides", async () => {
    expect(await checkAttachments([new File([], "", { type: "application/octet-stream" })])).toEqual([]);
  });
});
