import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { clientIp, hashIp, rateLimit, resetRateLimit } from "@/server/rate-limit";
import { logActivity } from "@/server/activity";

class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 }, // 8 h
  pages: { signIn: "/admin/login", error: "/admin/login" },
  trustHost: true,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw, request) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const ipKey = hashIp(clientIp(request.headers));
        const [byIp, byEmail] = await Promise.all([
          rateLimit(`login:ip:${ipKey}`, 20, 15 * 60_000),
          rateLimit(`login:email:${email}`, 5, 15 * 60_000),
        ]);
        if (!byIp.ok || !byEmail.ok) {
          await logActivity({ action: "auth.rate_limited", entityType: "auth", summary: `Connexion bloquée (trop de tentatives) pour ${email}` });
          throw new TooManyAttempts();
        }

        const user = await db.query.users.findFirst({ where: eq(users.email, email) });
        // Comparaison systématique pour limiter les attaques temporelles
        const hash = user?.passwordHash ?? "$2b$12$qitLmGTnZuuIv/lrlFVxR.8jj6QzGeIqLLFnl8iDPKzS5kaFmaQ9W";
        const valid = await bcrypt.compare(password, hash);
        if (!user || !valid || user.status !== "ACTIVE") {
          await logActivity({ userId: user?.id, action: "auth.failed", entityType: "auth", summary: `Échec de connexion pour ${email}` });
          return null;
        }

        await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, user.id));
        // Une connexion réussie remet à zéro le compteur d'échecs de ce compte
        await resetRateLimit(`login:email:${email}`);
        await logActivity({ userId: user.id, action: "auth.login", entityType: "auth", summary: `Connexion de ${user.name}` });
        return { id: user.id, name: user.name, email: user.email, role: user.role };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.uid = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.uid) session.user.id = token.uid;
      if (token.role) session.user.role = token.role;
      return session;
    },
  },
});
