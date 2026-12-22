import { requireSuperAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import AdminManagement, { type AdminRow } from "./AdminManagement";

export const dynamic = "force-dynamic";

export default async function AdminsPage() {
  const superAdmin = await requireSuperAdmin();

  const users = await prisma.user.findMany({
    where: { role: { in: ["ADMIN", "SUPER_ADMIN"] } },
    orderBy: [{ role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      mustChangePassword: true,
      canViewSupport: true,
      canViewAi: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });

  const admins: AdminRow[] = users.map((user) => ({
    ...user,
    role: user.role as AdminRow["role"],
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">إدارة الأدمن</h1>
        <p className="mt-1 text-sm text-ink-500">
          إنشاء حسابات المديرين وإدارتها — متاح للمدير الأعلى فقط
        </p>
      </header>

      <AdminManagement admins={admins} currentAdminId={superAdmin.id} />
    </div>
  );
}
