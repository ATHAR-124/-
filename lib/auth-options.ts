import NextAuth from "next-auth";
import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { prisma } from "./prisma";
import { assertLoginAllowed, clearLoginFailures, clientIp, recordLoginFailure } from "./login-guard";

export type UserRole = "MEMBER" | "INSTRUCTOR" | "ADMIN" | "SUPER_ADMIN";

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
  tokenVersion: number;
  mustChangePassword: boolean;
}

const secret = process.env.SESSION_SECRET ||
  (process.env.NODE_ENV === "production" ? "" : "athar-dev-secret-change-me");
if (!secret) {
  throw new Error("SESSION_SECRET مطلوب في الإنتاج");
}

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const email = credentials?.email?.trim().toLowerCase();
        const password = credentials?.password;
        if (!email || !password) return null;

        const ip = clientIp((req as { headers?: Record<string, string | string[] | undefined> } | undefined)?.headers);
        try {
          await assertLoginAllowed(email, ip);
        } catch {
          return null;
        }

        const user = await prisma.user.findUnique({ where: { email } });
        // Same failure path for unknown email, disabled account and wrong password.
        if (!user || !user.isActive) {
          await recordLoginFailure(email, ip);
          return null;
        }

        const passwordValid = await compare(password, user.password);
        if (!passwordValid) {
          await recordLoginFailure(email, ip);
          return null;
        }

        await clearLoginFailures(email, ip);
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          tokenVersion: user.tokenVersion,
          mustChangePassword: user.mustChangePassword,
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60,
  },
  cookies: {
    sessionToken: {
      name: process.env.NODE_ENV === "production" ? "__Secure-athar.session-token" : "athar.session-token",
      options: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      },
    },
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role?: UserRole }).role;
        token.id = user.id;
        token.email = user.email;
        token.tokenVersion = (user as { tokenVersion?: number }).tokenVersion ?? 0;
        token.mustChangePassword = (user as { mustChangePassword?: boolean }).mustChangePassword ?? false;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user = {
          id: token.id as string,
          email: token.email as string,
          name: (token.name as string) || null,
          role: token.role as string,
          tokenVersion: (token.tokenVersion as number) ?? 0,
          mustChangePassword: (token.mustChangePassword as boolean) ?? false,
        } as any;
      }
      return session;
    },
  },
  secret,
};

export default NextAuth(authOptions);
