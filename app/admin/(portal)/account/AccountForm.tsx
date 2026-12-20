"use client";

import { useActionState, useEffect } from "react";
import { signOut } from "next-auth/react";
import CsrfField from "@/components/ui/CsrfField";
import { changePasswordAction, type AccountActionState } from "./actions";

const initial: AccountActionState = {};

export default function AccountForm({ mustChangePassword }: { mustChangePassword: boolean }) {
  const [state, formAction, pending] = useActionState(changePasswordAction, initial);

  useEffect(() => {
    if (state.success) {
      const timer = setTimeout(() => signOut({ callbackUrl: "/admin/login" }), 1200);
      return () => clearTimeout(timer);
    }
  }, [state.success]);

  return (
    <form action={formAction} className="max-w-lg space-y-5 rounded-xl border border-white/10 bg-white p-6 shadow-card">
      {mustChangePassword && (
        <p className="rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
          يجب تغيير كلمة المرور المؤقتة قبل الوصول إلى باقي أقسام الإدارة.
        </p>
      )}

      <div>
        <label htmlFor="current-password" className="mb-1 block text-sm font-semibold">كلمة المرور الحالية</label>
        <input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required className="w-full" />
      </div>
      <div>
        <label htmlFor="new-password" className="mb-1 block text-sm font-semibold">كلمة المرور الجديدة</label>
        <input id="new-password" name="newPassword" type="password" autoComplete="new-password" required minLength={8} className="w-full" />
      </div>
      <div>
        <label htmlFor="confirm-password" className="mb-1 block text-sm font-semibold">تأكيد كلمة المرور الجديدة</label>
        <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} className="w-full" />
      </div>

      <CsrfField />
      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60">
        {pending ? "جارٍ الحفظ..." : "تغيير كلمة المرور"}
      </button>

      {state.error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{state.error}</p>}
      {state.success && <p className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success">{state.success}</p>}
    </form>
  );
}
