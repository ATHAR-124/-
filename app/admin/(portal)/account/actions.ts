"use server";

import bcrypt from "bcryptjs";
import { requireAdmin } from "@/lib/admin-auth";
import { validateCsrf } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

export type AccountActionState = { error?: string; success?: string };

export async function changePasswordAction(
  _prev: AccountActionState,
  formData: FormData,
): Promise<AccountActionState> {
  if (!(await validateCsrf(formData))) return { error: "طلب غير صالح" };
  const admin = await requireAdmin({ allowPasswordChange: true });

  const current = String(formData.get("currentPassword") || "");
  const next = String(formData.get("newPassword") || "");
  const confirm = String(formData.get("confirmPassword") || "");

  if (next.length < 8) return { error: "كلمة المرور الجديدة يجب أن تكون 8 أحرف على الأقل" };
  if (next !== confirm) return { error: "تأكيد كلمة المرور غير مطابق" };

  const user = await prisma.user.findUnique({ where: { id: admin.id }, select: { password: true } });
  if (!user) return { error: "الحساب غير موجود" };
  if (!(await bcrypt.compare(current, user.password))) {
    return { error: "كلمة المرور الحالية غير صحيحة" };
  }

  await prisma.user.update({
    where: { id: admin.id },
    data: {
      password: await bcrypt.hash(next, 12),
      mustChangePassword: false,
      tokenVersion: { increment: 1 },
    },
  });
  await prisma.activityLog.create({
    data: { actorId: admin.id, action: "admin_password_changed", targetType: "user", details: {} },
  });

  return { success: "تم تغيير كلمة المرور. سيتطلب الأمر إعادة تسجيل الدخول." };
}
