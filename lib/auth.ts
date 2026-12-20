import { authOptions } from "@/lib/auth-options";
import { getServerSession } from "next-auth";
import { prisma } from "./prisma";

export { authOptions };

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  role: "MEMBER" | "INSTRUCTOR" | "ADMIN" | "SUPER_ADMIN";
  tokenVersion: number;
  mustChangePassword: boolean;
}

/**
 * Session getter for the whole platform — not just the admin portal.
 * Re-reads the user so disabling, a role change, or a password reset
 * invalidates the JWT immediately.
 */
export async function getCurrentSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      email: true,
      name: true,
      role: true,
      isActive: true,
      tokenVersion: true,
      mustChangePassword: true,
    },
  });

  if (!user || !user.isActive || user.tokenVersion !== session.user.tokenVersion) return null;

  return {
    ...session,
    user: {
      ...session.user,
      email: user.email,
      name: user.name,
      role: user.role as SessionUser["role"],
      tokenVersion: user.tokenVersion,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await getCurrentSession();
  if (!session?.user) return null;
  return session.user as SessionUser;
}

export function hasRole(user: SessionUser | null, roles: SessionUser["role"][]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}

export function canManageAccount(user: SessionUser | null): boolean {
  return hasRole(user, ["ADMIN", "SUPER_ADMIN"]);
}

export function canAccessCourse(content: SessionUser | null, accessGranted: boolean): boolean {
  if (!content) return false;
  return content.role === "ADMIN" || content.role === "SUPER_ADMIN" || content.role === "INSTRUCTOR" || accessGranted;
}
