"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireSuperAdmin, type AdminIdentity } from "@/lib/admin-auth";
import { validateCsrf } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export type AdminActionState = {
  error?: string;
  success?: string;
  tempPassword?: string;
};

async function authorize(formData: FormData): Promise<AdminIdentity | null> {
  if (!(await validateCsrf(formData))) return null;
  return requireSuperAdmin();
}

function generateTemporaryPassword() {
  return ` Athar-${randomBytes(9).toString("base64url")}`.trim();
}

async function findMutableAdmin(id: string, superAdminId: string) {
  if (!id || id === superAdminId) return null;
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!user || user.role !== "ADMIN") return null;
  return user;
}

export async function createAdminAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const superAdmin = await authorize(formData);
  if (!superAdmin) return { error: "طلب غير صالح" };

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "الاسم والبريد الإلكتروني مطلوبان بصورة صحيحة" };
  }
  if (await prisma.user.findUnique({ where: { email } })) {
    return { error: "هذا البريد مستخدم بالفعل" };
  }

  const tempPassword = generateTemporaryPassword();
  await prisma.user.create({
    data: {
      name,
      email,
      password: await bcrypt.hash(tempPassword, 12),
      role: "ADMIN",
      isActive: true,
      mustChangePassword: true,
    },
  });
  await prisma.activityLog.create({
    data: {
      actorId: superAdmin.id,
      action: "admin_created",
      targetType: "user",
      details: { email },
    },
  });
  revalidatePath("/admin/admins");

  return {
    success: `تم إنشاء حساب المدير ${email}. كلمة المرور المؤقتة تظهر مرة واحدة فقط.`,
    tempPassword,
  };
}

export async function resetAdminPasswordAction(
  _prev: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const superAdmin = await authorize(formData);
  if (!superAdmin) return { error: "طلب غير صالح" };

  const target = await findMutableAdmin(String(formData.get("id") || ""), superAdmin.id);
  if (!target) return { error: "لا يمكن إعادة تعيين كلمة مرور هذا الحساب" };

  const tempPassword = generateTemporaryPassword();
  await prisma.user.update({
    where: { id: target.id },
    data: {
      password: await bcrypt.hash(tempPassword, 12),
      mustChangePassword: true,
      tokenVersion: { increment: 1 },
    },
  });
  await prisma.activityLog.create({
    data: {
      actorId: superAdmin.id,
      action: "admin_password_reset",
      targetId: target.id,
      targetType: "user",
      details: {},
    },
  });
  revalidatePath("/admin/admins");

  return { success: "تمت إعادة تعيين كلمة المرور. تظهر مرة واحدة فقط.", tempPassword };
}

export async function toggleAdminAction(formData: FormData): Promise<void> {
  const superAdmin = await authorize(formData);
  if (!superAdmin) return;

  const target = await findMutableAdmin(String(formData.get("id") || ""), superAdmin.id);
  if (!target) return;
  const user = await prisma.user.findUnique({ where: { id: target.id }, select: { isActive: true } });
  if (!user) return;

  await prisma.user.update({
    where: { id: target.id },
    data: { isActive: !user.isActive, tokenVersion: { increment: 1 } },
  });
  await prisma.activityLog.create({
    data: {
      actorId: superAdmin.id,
      action: user.isActive ? "admin_disabled" : "admin_enabled",
      targetId: target.id,
      targetType: "user",
      details: {},
    },
  });
  revalidatePath("/admin/admins");
}

export async function removeAdminAction(formData: FormData): Promise<void> {
  const superAdmin = await authorize(formData);
  if (!superAdmin) return;

  const target = await findMutableAdmin(String(formData.get("id") || ""), superAdmin.id);
  if (!target) return;

  await prisma.$transaction([
    prisma.activityLog.deleteMany({
      where: { OR: [{ actorId: target.id }, { targetId: target.id }] },
    }),
    prisma.user.delete({ where: { id: target.id } }),
  ]);
  await prisma.activityLog.create({
    data: {
      actorId: superAdmin.id,
      action: "admin_removed",
      targetType: "user",
      details: { id: target.id },
    },
  });
  revalidatePath("/admin/admins");
}
