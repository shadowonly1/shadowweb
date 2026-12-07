import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { can, type Permission } from "./permissions";

export type AdminUser = { id: string; name: string; email: string; role: (typeof users.$inferSelect)["role"] };

/**
 * Utilisateur courant, relu en base à chaque requête :
 * un compte désactivé ou un rôle modifié prend effet immédiatement, même si le jeton JWT est encore valide.
 */
export const getCurrentUser = cache(async (): Promise<AdminUser | null> => {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!user || user.status !== "ACTIVE") return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

/** Pour les pages d'administration : redirige vers la connexion ou le tableau de bord. */
export async function requirePage(permission?: Permission): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  if (permission && !can(user.role, permission)) redirect("/admin?denied=1");
  return user;
}

export class ForbiddenError extends Error {
  constructor(message = "Action non autorisée.") {
    super(message);
  }
}

/** Pour les Server Actions et Route Handlers : lève une erreur si la permission manque. */
export async function requireAction(permission?: Permission): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) throw new ForbiddenError("Session expirée. Reconnectez-vous.");
  if (permission && !can(user.role, permission)) throw new ForbiddenError();
  return user;
}

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

/** Enveloppe une action d'administration : contrôle d'accès + gestion homogène des erreurs. */
export async function guarded<T>(
  permission: Permission | undefined,
  fn: (user: AdminUser) => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  try {
    const user = await requireAction(permission);
    return await fn(user);
  } catch (err) {
    if (err instanceof ForbiddenError) return { ok: false, error: err.message };
    // Les redirections Next.js doivent être propagées
    if (err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw err;
    const pgCode = (err as { code?: string; cause?: { code?: string } })?.cause?.code ?? (err as { code?: string })?.code;
    if (pgCode === "23505") return { ok: false, error: "Cette valeur existe déjà (slug, email ou clé en double)." };
    console.error("[admin action]", err);
    return { ok: false, error: "Une erreur inattendue est survenue." };
  }
}
