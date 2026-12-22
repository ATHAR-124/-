import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "./auth-options";
import { prisma } from "./prisma";
import { canViewAi, canViewSupport } from "./permissions";

export { canViewAi, canViewSupport };

export type AdminRole = "ADMIN" | "SUPER_ADMIN";

export interface AdminIdentity {
  id: string;
  email: string;
  name: string | null;
  role: AdminRole;
  tokenVersion: number;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  canViewSupport: boolean;
  canViewAi: boolean;
}

/**
 * Single source of truth for portal authorization.
 * Re-reads the user from the database on every call so a disabled account,
 * a demotion, or a password reset invalidates an otherwise valid JWT.
 */
export async function getAdminApiSession(): Promise<AdminIdentity | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return null;

  const role = session.user.role;
  if (role !== "ADMIN" && role !== "SUPER_ADMIN") return null;

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      tokenVersion: true,
      mustChangePassword: true,
      lastLoginAt: true,
      canViewSupport: true,
      canViewAi: true,
    },
  });

  if (!user || !user.isActive) return null;
  if (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN") return null;
  if (user.tokenVersion !== session.user.tokenVersion) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    tokenVersion: user.tokenVersion,
    mustChangePassword: user.mustChangePassword,
    lastLoginAt: user.lastLoginAt,
    canViewSupport: user.canViewSupport,
    canViewAi: user.canViewAi,
  };
}

export async function requireAdmin(options?: { allowPasswordChange?: boolean }): Promise<AdminIdentity> {
  const admin = await getAdminApiSession();
  if (!admin) redirect("/admin/login");
  if (admin.mustChangePassword && !options?.allowPasswordChange) redirect("/admin/account");
  return admin;
}

export async function requireSuperAdmin(): Promise<AdminIdentity> {
  const admin = await requireAdmin();
  if (admin.role !== "SUPER_ADMIN") redirect("/admin");
  return admin;
}

export async function requireSupportAccess(): Promise<AdminIdentity> {
  const admin = await requireAdmin();
  if (!canViewSupport(admin)) redirect("/admin");
  return admin;
}

export async function requireAiAccess(): Promise<AdminIdentity> {
  const admin = await requireAdmin();
  if (!canViewAi(admin)) redirect("/admin");
  return admin;
}
