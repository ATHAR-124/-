"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { validateCsrf } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

export async function updateOwnCourse(courseId: string, formData: FormData) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  if (!(await validateCsrf(formData))) return;

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, instructorId: true },
  });
  if (!course || course.instructorId !== session.user.id) redirect("/instructor");

  const title = String(formData.get("title") || "").trim().slice(0, 160);
  const description = String(formData.get("description") || "").trim().slice(0, 5000);
  const coverImage = String(formData.get("coverImage") || "").trim();
  const category = String(formData.get("category") || "").trim().slice(0, 80);
  if (!title || !description) return;

  // Any edit sends the course back for review and clears the previous rejection reason.
  await prisma.course.update({
    where: { id: course.id },
    data: {
      title,
      description,
      coverImage: coverImage || null,
      category: category || null,
      status: "PENDING",
      rejectReason: null,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: session.user.id,
      action: "course_edited_by_instructor",
      targetId: course.id,
      targetType: "course",
      details: { title },
    },
  });

  revalidatePath(`/instructor/courses/${course.id}`);
  revalidatePath("/instructor");
  revalidatePath("/admin/courses");
}
