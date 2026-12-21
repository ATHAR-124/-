"use server";

import { getCurrentSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

export async function createEnrollment(courseId: string, courseSlug: string) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, slug: true, isFree: true, price: true, status: true },
  });
  if (!course || course.status !== "APPROVED" || course.slug !== courseSlug) {
    redirect("/courses");
  }

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
  });

  if (!existing) {
    await prisma.enrollment.create({
      data: {
        userId: session.user.id,
        courseId: course.id,
        purchased: course.isFree,
        accessGranted: course.isFree,
        payments: {
          create: {
            amount: course.isFree ? 0 : course.price,
            proof: "",
            status: course.isFree ? "CONFIRMED" : "PENDING",
          },
        },
        ...(course.isFree ? { progress: { create: {} } } : {}),
      },
    });
  }

  revalidatePath(`/checkout/${course.slug}`);
  revalidatePath("/dashboard");
  if (course.isFree) {
    redirect(`/dashboard/courses/${course.slug}`);
  }
  redirect(`/checkout/${course.slug}`);
}

export async function confirmManualPayment(enrollmentId: string, courseSlug: string, formData: FormData) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const proof = String(formData.get("proof") || "").trim();

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: {
      userId: true,
      accessGranted: true,
      course: { select: { slug: true, isFree: true, price: true } },
    },
  });

  if (!enrollment || enrollment.userId !== session.user.id || enrollment.course.slug !== courseSlug) {
    redirect("/dashboard");
  }
  // Free or already-approved enrollments do not need a new payment proof.
  if (enrollment.accessGranted || enrollment.course.isFree) {
    redirect(`/checkout/${courseSlug}`);
  }

  await prisma.payment.create({
    data: {
      enrollmentId,
      amount: enrollment.course.price,
      proof,
      status: "PENDING",
    },
  });

  revalidatePath(`/checkout/${courseSlug}`);
  redirect(`/checkout/${courseSlug}`);
}
