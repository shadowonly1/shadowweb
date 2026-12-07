"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export type LoginState = { error?: string } | null;

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirectTo: "/admin",
    });
    return null;
  } catch (err) {
    if (err instanceof AuthError) {
      const code = (err as AuthError & { code?: string }).code;
      if (code === "rate_limited") return { error: "Trop de tentatives. Réessayez dans 15 minutes." };
      return { error: "Identifiants incorrects ou compte désactivé." };
    }
    throw err; // redirection après succès
  }
}

export async function logout() {
  await signOut({ redirectTo: "/admin/login" });
}
