"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin-auth";
import { validateCsrf } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

async function authorize(formData: FormData) {
  if (!(await validateCsrf(formData))) return null;
  return requireAdmin();
}

export async function toggleUser(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const id = String(formData.get("id") || "");
  const isActive = formData.get("isActive") === "true";
  if (!id || id === admin.id) return;

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target || target.role === "SUPER_ADMIN") return;
  // Only the super admin may disable or re-enable another admin.
  if (target.role === "ADMIN" && admin.role !== "SUPER_ADMIN") return;

  await prisma.user.update({ where: { id }, data: { isActive: !isActive, tokenVersion: { increment: 1 } } });
  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: isActive ? "user_deactivated" : "user_activated",
      targetId: id,
      targetType: "user",
      details: { isActive: !isActive },
    },
  });
  revalidatePath("/admin/users");
}

export async function setCourseStatus(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as "APPROVED" | "REJECTED" | "PENDING";
  if (!id || !["APPROVED", "REJECTED", "PENDING"].includes(status)) return;

  await prisma.course.update({ where: { id }, data: { status } });
  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: `course_${status.toLowerCase()}`,
      targetId: id,
      targetType: "course",
      details: { status },
    },
  });
  revalidatePath("/admin/courses");
}

export async function setPaymentStatus(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const paymentId = String(formData.get("paymentId") || "");
  const enrollmentId = String(formData.get("enrollmentId") || "");
  const status = String(formData.get("status") || "") as "CONFIRMED" | "REJECTED";
  if (!paymentId || !enrollmentId || !["CONFIRMED", "REJECTED"].includes(status)) return;

  await prisma.payment.update({ where: { id: paymentId }, data: { status } });

  if (status === "CONFIRMED") {
    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { accessGranted: true, purchased: true },
    });
    await prisma.progress.upsert({
      where: { enrollmentId },
      update: {},
      create: { enrollmentId },
    });
  } else {
    await prisma.enrollment.update({ where: { id: enrollmentId }, data: { accessGranted: false } });
  }

  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: status === "CONFIRMED" ? "payment_confirmed" : "payment_rejected",
      targetId: enrollmentId,
      targetType: "enrollment",
      details: { paymentId, status },
    },
  });
  revalidatePath("/admin/payments");
}

export async function deleteReview(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const id = String(formData.get("id") || "");
  if (!id) return;
  await prisma.review.delete({ where: { id } }).catch(() => null);
  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: "review_deleted",
      targetId: id,
      targetType: "review",
      details: {},
    },
  });
  revalidatePath("/admin/reviews");
}
