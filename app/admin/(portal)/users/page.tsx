import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { toggleUser } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  const canManageAdmins = admin.role === "SUPER_ADMIN";

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true,
      lastLoginAt: true,
      _count: { select: { enrollments: true, coursesCreated: true } },
    },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">إدارة المستخدمين</h1>
        <p className="mt-1 text-sm text-ink-500">عرض الحسابات وحالة نشاطها على المنصة</p>
      </header>

      {users.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا يوجد مستخدمون" icon="users" />
        </div>
      ) : (
      <div className="surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-right text-ink-500">
              <th className="px-4 py-3">الاسم</th>
              <th className="px-4 py-3">البريد</th>
              <th className="px-4 py-3">الدور</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">آخر دخول</th>
              <th className="px-4 py-3">نشاط</th>
              <th className="px-4 py-3">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-white/10 last:border-b-0">
                <td className="px-4 py-3 font-medium">{user.name || "—"}</td>
                <td className="px-4 py-3" dir="ltr">{user.email}</td>
                <td className="px-4 py-3">{user.role}</td>
                <td className="px-4 py-3">
                  <Badge tone={user.isActive ? "success" : "danger"}>{user.isActive ? "نشط" : "موقوف"}</Badge>
                </td>
                <td className="px-4 py-3 text-xs text-ink-500">
                  {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("ar-EG") : "—"}
                </td>
                <td className="px-4 py-3 text-ink-500">
                  {user._count.enrollments} تسجيل / {user._count.coursesCreated} كورس
                </td>
                <td className="px-4 py-3">
                  {user.role === "SUPER_ADMIN" ? (
                    <span className="text-xs text-ink-400">محمي</span>
                  ) : user.id === admin.id ? (
                    <span className="text-xs text-ink-400">أنت</span>
                  ) : user.role === "ADMIN" && !canManageAdmins ? (
                    <span className="text-xs text-ink-400">مدير</span>
                  ) : (
                    <form action={toggleUser}>
                      <CsrfField />
                      <input type="hidden" name="id" value={user.id} />
                      <input type="hidden" name="isActive" value={String(user.isActive)} />
                      <button className="rounded border border-brand-300 px-2 py-1 text-xs hover:bg-brand-50">
                        {user.isActive ? "إيقاف" : "تفعيل"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
