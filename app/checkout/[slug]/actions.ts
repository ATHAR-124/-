"use server";

import { getCurrentSession } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";

export async function createEnrollment(
  courseId: string,
  courseSlug: string,
  isFree: boolean,
  price: number
) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId } },
  });

  if (!existing) {
    await prisma.enrollment.create({
      data: {
        userId: session.user.id,
        courseId,
        purchased: isFree,
        accessGranted: isFree,
        payments: {
          create: {
            amount: isFree ? 0 : price,
            proof: "",
            status: isFree ? "CONFIRMED" : "PENDING",
          },
        },
        ...(isFree ? { progress: { create: {} } } : {}),
      },
    });
  }

  revalidatePath(`/checkout/${courseSlug}`);
  revalidatePath("/dashboard");
  if (isFree) {
    redirect(`/dashboard/courses/${courseSlug}`);
  }
  redirect(`/checkout/${courseSlug}`);
}

export async function confirmManualPayment(enrollmentId: string, courseSlug: string, formData: FormData) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const proof = String(formData.get("proof") || "").trim();

  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: { userId: true },
  });

  if (!enrollment || enrollment.userId !== session.user.id) {
    redirect("/dashboard");
  }

  await prisma.payment.create({
    data: {
      enrollmentId,
      amount: 0,
      proof,
      status: "PENDING",
    },
  });

  revalidatePath(`/checkout/${courseSlug}`);
  redirect(`/checkout/${courseSlug}`);
}
