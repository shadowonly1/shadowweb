"use server";

import bcrypt from "bcryptjs";
import { and, count, eq, ne } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { roleEnum, users, userStatusEnum } from "@/db/schema";
import { guarded, type ActionResult } from "@/server/guard";
import { logActivity } from "@/server/activity";
import { passwordSchema } from "@/lib/validation";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

async function otherActiveSuperAdmins(excludeId: string) {
  const [{ n }] = await db.select({ n: count() }).from(users).where(and(eq(users.role, "SUPER_ADMIN"), eq(users.status, "ACTIVE"), ne(users.id, excludeId)));
  return n;
}

export async function createUser(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("users.manage", async (me) => {
    const parsed = z
      .object({ name: z.string().min(2, "Nom requis").max(120), email: z.string().trim().toLowerCase().email("Email invalide"), role: z.enum(roleEnum.enumValues), password: passwordSchema })
      .safeParse({ name: str(f, "name"), email: str(f, "email"), role: str(f, "role"), password: String(f.get("password") ?? "") });
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const i of parsed.error.issues) (fieldErrors[String(i.path[0])] ??= []).push(i.message);
      return { ok: false, error: "Certains champs sont à corriger.", fieldErrors };
    }
    const exists = await db.query.users.findFirst({ where: eq(users.email, parsed.data.email) });
    if (exists) return { ok: false, error: "Un compte existe déjà avec cet email.", fieldErrors: { email: ["Déjà utilisé."] } };
    const [u] = await db
      .insert(users)
      .values({ name: parsed.data.name, email: parsed.data.email, role: parsed.data.role, passwordHash: await bcrypt.hash(parsed.data.password, 12) })
      .returning({ id: users.id });
    await logActivity({ userId: me.id, action: "user.created", entityType: "user", entityId: u.id, summary: `Compte créé : ${parsed.data.name} (${parsed.data.role})` });
    return { ok: true, message: "Compte créé. Transmettez le mot de passe provisoire par un canal sûr." };
  });
}

export async function updateUser(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded("users.manage", async (me) => {
    const id = str(f, "id");
    const role = z.enum(roleEnum.enumValues).parse(str(f, "role"));
    const status = z.enum(userStatusEnum.enumValues).parse(str(f, "status"));
    const target = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!target) return { ok: false, error: "Compte introuvable." };
    if (id === me.id && (role !== "SUPER_ADMIN" || status !== "ACTIVE")) return { ok: false, error: "Vous ne pouvez pas retirer vos propres droits ni désactiver votre compte." };
    if (target.role === "SUPER_ADMIN" && (role !== "SUPER_ADMIN" || status !== "ACTIVE") && (await otherActiveSuperAdmins(id)) === 0) {
      return { ok: false, error: "Il doit rester au moins un Super Admin actif." };
    }
    await db.update(users).set({ role, status }).where(eq(users.id, id));
    const newPassword = String(f.get("password") ?? "");
    if (newPassword) {
      const p = passwordSchema.safeParse(newPassword);
      if (!p.success) return { ok: false, error: p.error.issues.map((i) => i.message).join(" · "), fieldErrors: { password: p.error.issues.map((i) => i.message) } };
      await db.update(users).set({ passwordHash: await bcrypt.hash(newPassword, 12) }).where(eq(users.id, id));
    }
    await logActivity({
      userId: me.id,
      action: "user.updated",
      entityType: "user",
      entityId: id,
      summary: `Compte modifié : ${target.name} — rôle ${role}, ${status === "ACTIVE" ? "actif" : "désactivé"}${newPassword ? ", mot de passe réinitialisé" : ""}`,
    });
    return { ok: true, message: "Compte mis à jour." };
  });
}

export async function deleteUser(id: string): Promise<ActionResult> {
  return guarded("users.manage", async (me) => {
    if (id === me.id) return { ok: false, error: "Vous ne pouvez pas supprimer votre propre compte." };
    const target = await db.query.users.findFirst({ where: eq(users.id, id) });
    if (!target) return { ok: false, error: "Compte introuvable." };
    if (target.role === "SUPER_ADMIN" && (await otherActiveSuperAdmins(id)) === 0) return { ok: false, error: "Il doit rester au moins un Super Admin actif." };
    await db.delete(users).where(eq(users.id, id));
    await logActivity({ userId: me.id, action: "user.deleted", entityType: "user", entityId: id, summary: `Compte supprimé : ${target.name}` });
    return { ok: true };
  });
}

/** Changement de son propre mot de passe (tout utilisateur connecté). */
export async function changeOwnPassword(_prev: ActionResult<unknown> | null, f: FormData): Promise<ActionResult> {
  return guarded(undefined, async (me) => {
    const current = String(f.get("current") ?? "");
    const next = String(f.get("next") ?? "");
    const confirm = String(f.get("confirm") ?? "");
    const u = await db.query.users.findFirst({ where: eq(users.id, me.id) });
    if (!u || !(await bcrypt.compare(current, u.passwordHash))) return { ok: false, error: "Mot de passe actuel incorrect.", fieldErrors: { current: ["Incorrect."] } };
    const p = passwordSchema.safeParse(next);
    if (!p.success) return { ok: false, error: "Nouveau mot de passe trop faible.", fieldErrors: { next: p.error.issues.map((i) => i.message) } };
    if (next !== confirm) return { ok: false, error: "Les deux mots de passe ne correspondent pas.", fieldErrors: { confirm: ["Différent."] } };
    await db.update(users).set({ passwordHash: await bcrypt.hash(next, 12) }).where(eq(users.id, me.id));
    await logActivity({ userId: me.id, action: "user.password_changed", entityType: "user", entityId: me.id, summary: "Mot de passe modifié par l'utilisateur" });
    return { ok: true, message: "Mot de passe modifié." };
  });
}
