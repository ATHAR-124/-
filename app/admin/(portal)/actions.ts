"use server";

import { revalidatePath } from "next/cache";
import { canViewAi, canViewSupport, requireAdmin, requireSuperAdmin } from "@/lib/admin-auth";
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
  const reason = String(formData.get("reason") || "").trim().slice(0, 500);
  if (!id || !["APPROVED", "REJECTED", "PENDING"].includes(status)) return;

  await prisma.course.update({
    where: { id },
    data: { status, rejectReason: status === "APPROVED" ? null : reason || null },
  });
  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: `course_${status.toLowerCase()}`,
      targetId: id,
      targetType: "course",
      details: { status, reason: reason || null },
    },
  });
  revalidatePath("/admin/courses");
  revalidatePath("/instructor");
}

export async function updateCoursePricing(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const id = String(formData.get("id") || "");
  if (!id) return;

  const current = await prisma.course.findUnique({
    where: { id },
    select: { price: true, isFree: true, paymentWallet: true, paymentInstructions: true },
  });
  if (!current) return;

  const priceInput = Number(String(formData.get("price") || "0"));
  const price = Number.isFinite(priceInput) && priceInput > 0 ? Math.round(priceInput) : 0;
  const isFree = formData.get("isFree") === "on" || price === 0;
  const paymentWallet = String(formData.get("paymentWallet") || "").trim().slice(0, 200);
  const paymentInstructions = String(formData.get("paymentInstructions") || "").trim().slice(0, 1000);

  await prisma.course.update({
    where: { id },
    data: { price, isFree, paymentWallet: paymentWallet || null, paymentInstructions: paymentInstructions || null },
  });

  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: "course_pricing_updated",
      targetId: id,
      targetType: "course",
      details: {
        before: current,
        after: { price, isFree, paymentWallet, paymentInstructions },
      },
    },
  });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function createCourseAsAdmin(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin) return;

  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  if (!title || !description) return;

  const priceInput = Number(String(formData.get("price") || "0"));
  const price = Number.isFinite(priceInput) && priceInput > 0 ? Math.round(priceInput) : 0;
  const isFree = formData.get("isFree") === "on" || price === 0;
  const language = formData.get("language") === "EN" ? "EN" : "AR";
  const category = String(formData.get("category") || "").trim().slice(0, 80) || null;
  const coverImage = String(formData.get("coverImage") || "").trim() || null;
  const paymentWallet = String(formData.get("paymentWallet") || "").trim().slice(0, 200) || null;
  const paymentInstructions = String(formData.get("paymentInstructions") || "").trim().slice(0, 1000) || null;

  const slugBase = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
  const slug = `${slugBase || "course"}-${Date.now()}`;

  const course = await prisma.course.create({
    data: {
      title,
      slug,
      description,
      price,
      isFree,
      language,
      category,
      coverImage,
      paymentWallet,
      paymentInstructions,
      status: "APPROVED",
      instructorId: admin.id,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: "course_created_by_admin",
      targetId: course.id,
      targetType: "course",
      details: { title, slug },
    },
  });
  revalidatePath("/admin/courses");
  revalidatePath("/courses");
}

export async function setAdminPermission(formData: FormData) {
  const admin = await requireSuperAdmin();
  if (!(await validateCsrf(formData))) return;

  const id = String(formData.get("id") || "");
  const permission = String(formData.get("permission") || "");
  const value = formData.get("value") === "true";
  if (!id || !["support", "ai"].includes(permission)) return;

  const target = await prisma.user.findUnique({ where: { id }, select: { role: true } });
  if (!target || target.role !== "ADMIN") return;

  const data = permission === "support" ? { canViewSupport: value } : { canViewAi: value };
  await prisma.user.update({ where: { id }, data });

  await prisma.activityLog.create({
    data: {
      actorId: admin.id,
      action: "admin_permission_changed",
      targetId: id,
      targetType: "user",
      details: { permission, value },
    },
  });
  revalidatePath("/admin/admins");
  revalidatePath("/admin/support");
  revalidatePath("/admin/ai-conversations");
}

export async function setTicketStatus(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin || !canViewSupport(admin)) return;

  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as "NEW" | "IN_PROGRESS" | "RESOLVED";
  if (!id || !["NEW", "IN_PROGRESS", "RESOLVED"].includes(status)) return;

  await prisma.supportTicket.update({ where: { id }, data: { status } });
  await prisma.activityLog.create({
    data: { actorId: admin.id, action: "support_ticket_status", targetId: id, targetType: "ticket", details: { status } },
  });
  revalidatePath("/admin/support");
}

export async function replyTicket(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin || !canViewSupport(admin)) return;

  const ticketId = String(formData.get("ticketId") || "");
  const body = String(formData.get("body") || "").trim().slice(0, 2000);
  if (!ticketId || !body) return;

  await prisma.ticketReply.create({ data: { ticketId, authorId: admin.id, body, isStaff: true } });
  await prisma.supportTicket.update({ where: { id: ticketId }, data: { status: "IN_PROGRESS" } });
  revalidatePath("/admin/support");
  revalidatePath("/support");
}

export async function toggleConversation(formData: FormData) {
  const admin = await authorize(formData);
  if (!admin || !canViewAi(admin)) return;

  const id = String(formData.get("id") || "");
  const field = String(formData.get("field") || "");
  if (!id || !["flagged", "handled"].includes(field)) return;

  const current = await prisma.aiConversation.findUnique({ where: { id }, select: { flagged: true, handled: true } });
  if (!current) return;
  const value = !(field === "flagged" ? current.flagged : current.handled);

  await prisma.aiConversation.update({ where: { id }, data: field === "flagged" ? { flagged: value } : { handled: value } });
  revalidatePath("/admin/ai-conversations");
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
