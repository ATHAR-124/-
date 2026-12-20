import { requireAdmin } from "@/lib/admin-auth";
import AccountForm from "./AccountForm";

export const dynamic = "force-dynamic";

export default async function AdminAccountPage() {
  const admin = await requireAdmin({ allowPasswordChange: true });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">حسابي</h1>
        <p className="mt-1 text-sm text-ink-500">
          {admin.email} — تغيير كلمة المرور الخاصة بحساب الإدارة
        </p>
      </header>

      <AccountForm mustChangePassword={admin.mustChangePassword} />
    </div>
  );
}
