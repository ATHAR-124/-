"use client";

import { useActionState } from "react";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import {
  createAdminAction,
  removeAdminAction,
  resetAdminPasswordAction,
  toggleAdminAction,
  type AdminActionState,
} from "./actions";
import { setAdminPermission } from "../actions";

export interface AdminRow {
  id: string;
  name: string | null;
  email: string;
  role: "ADMIN" | "SUPER_ADMIN";
  isActive: boolean;
  mustChangePassword: boolean;
  canViewSupport: boolean;
  canViewAi: boolean;
  createdAt: string;
  lastLoginAt: string | null;
}

const initial: AdminActionState = {};

export default function AdminManagement({
  admins,
  currentAdminId,
}: {
  admins: AdminRow[];
  currentAdminId: string;
}) {
  const [createState, createFormAction] = useActionState(createAdminAction, initial);
  const [resetState, resetFormAction] = useActionState(resetAdminPasswordAction, initial);

  const date = (value: string | null) =>
    value ? new Date(value).toLocaleString("ar-EG") : "—";

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-3">
        <form action={createFormAction} className="space-y-4 surface p-5 lg:col-span-1">
          <h2 className="text-lg font-bold">إنشاء مدير جديد</h2>
          <p className="text-xs text-ink-500">كلمة المرور المؤقتة تظهر مرة واحدة بعد الإنشاء.</p>

          <div>
            <label htmlFor="admin-name" className="mb-1 block text-sm font-semibold">الاسم الكامل</label>
            <input id="admin-name" name="name" required className="w-full" placeholder="اسم المدير" />
          </div>
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold">البريد الإلكتروني</label>
            <input id="admin-email" name="email" type="email" required className="w-full" dir="ltr" placeholder="admin@example.com" />
          </div>

          <CsrfField />
          <button type="submit" className="btn-primary w-full">إنشاء الحساب</button>

          {createState.error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{createState.error}</p>}
          {createState.success && (
            <div className="rounded-lg border border-success/30 bg-success/10 p-3 text-sm">
              <p className="text-success">{createState.success}</p>
              {createState.tempPassword && (
                <code className="mt-2 block break-all rounded bg-black/40 p-2 text-left text-brand-300" dir="ltr">
                  {createState.tempPassword}
                </code>
              )}
            </div>
          )}
        </form>

        <div className="surface overflow-x-auto lg:col-span-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-right text-ink-500">
                <th className="px-4 py-3">الاسم</th>
                <th className="px-4 py-3">البريد</th>
                <th className="px-4 py-3">الحالة</th>
                <th className="px-4 py-3">أُنشئ في</th>
                <th className="px-4 py-3">آخر دخول</th>
                <th className="px-4 py-3">الصلاحيات</th>
                <th className="px-4 py-3">إجراءات</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => {
                const isSuper = admin.role === "SUPER_ADMIN";
                const isSelf = admin.id === currentAdminId;
                return (
                  <tr key={admin.id} className="border-b border-white/10 last:border-b-0">
                    <td className="px-4 py-3 font-medium">{admin.name || "—"}</td>
                    <td className="px-4 py-3" dir="ltr">{admin.email}</td>
                    <td className="px-4 py-3">
                      <Badge tone={isSuper ? "brand" : admin.isActive ? "success" : "danger"}>
                        {isSuper ? "مدير أعلى" : admin.isActive ? "نشط" : "موقوف"}
                      </Badge>
                      {admin.mustChangePassword && !isSuper && (
                        <span className="mr-2 text-xs text-warning">يطلب تغيير كلمة المرور</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-500">{date(admin.createdAt)}</td>
                    <td className="px-4 py-3 text-xs text-ink-500">{date(admin.lastLoginAt)}</td>
                    <td className="px-4 py-3">
                      {isSuper ? (
                        <span className="text-xs text-ink-400">كل الصلاحيات</span>
                      ) : (
                        <div className="space-y-1.5">
                          {(
                            [
                              { key: "support", label: "تذاكر الدعم", value: admin.canViewSupport },
                              { key: "ai", label: "محادثات AI", value: admin.canViewAi },
                            ] as const
                          ).map((permission) => (
                            <form key={permission.key} action={setAdminPermission} className="flex items-center gap-1.5">
                              <CsrfField />
                              <input type="hidden" name="id" value={admin.id} />
                              <input type="hidden" name="permission" value={permission.key} />
                              <input type="hidden" name="value" value={String(!permission.value)} />
                              <span className="text-xs text-ink-500">{permission.label}:</span>
                              <Badge tone={permission.value ? "success" : "muted"}>
                                {permission.value ? "مفعّل" : "متوقف"}
                              </Badge>
                              <button className="rounded border border-brand-300 px-1.5 py-0.5 text-[11px] hover:bg-brand-50">
                                {permission.value ? "إيقاف" : "تفعيل"}
                              </button>
                            </form>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isSuper || isSelf ? (
                        <span className="text-xs text-ink-400">محمي</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          <form action={toggleAdminAction}>
                            <CsrfField />
                            <input type="hidden" name="id" value={admin.id} />
                            <button className="rounded border border-brand-300 px-2 py-1 text-xs hover:bg-brand-50">
                              {admin.isActive ? "إيقاف" : "تفعيل"}
                            </button>
                          </form>
                          <form action={resetFormAction}>
                            <CsrfField />
                            <input type="hidden" name="id" value={admin.id} />
                            <button className="rounded border border-brand-300 px-2 py-1 text-xs hover:bg-brand-50">
                              إعادة تعيين كلمة المرور
                            </button>
                          </form>
                          <form action={removeAdminAction}>
                            <CsrfField />
                            <input type="hidden" name="id" value={admin.id} />
                            <button className="rounded bg-danger/15 px-2 py-1 text-xs text-danger hover:bg-danger/25">حذف</button>
                          </form>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {resetState.error && <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">{resetState.error}</p>}
      {resetState.success && (
        <div className="rounded-lg border border-success/30 bg-success/10 p-4 text-sm">
          <p className="text-success">{resetState.success}</p>
          {resetState.tempPassword && (
            <code className="mt-2 block break-all rounded bg-black/40 p-2 text-left text-brand-300" dir="ltr">
              {resetState.tempPassword}
            </code>
          )}
        </div>
      )}
    </div>
  );
}
