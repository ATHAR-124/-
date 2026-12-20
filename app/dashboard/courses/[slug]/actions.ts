"use server";

import { revalidatePath } from "next/cache";
import { getCurrentSession } from "@/lib/auth";
import { canAccessCourseContent } from "@/lib/learning-progress";
import { prisma } from "@/lib/prisma";

export type CompleteLessonResult = {
  ok: boolean;
  error?: string;
  completedLessons?: number;
};

export async function completeLesson(
  courseSlug: string,
  lessonId: string,
): Promise<CompleteLessonResult> {
  const session = await getCurrentSession();
  if (!session?.user) return { ok: false, error: "يجب تسجيل الدخول أولًا" };

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    select: { id: true, instructorId: true },
  });
  if (!course) return { ok: false, error: "الكورس غير موجود" };

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId: course.id },
    select: { id: true },
  });
  if (!lesson) return { ok: false, error: "الدرس غير موجود في هذا الكورس" };

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    select: { id: true, accessGranted: true },
  });

  const allowed = canAccessCourseContent({
    role: session.user.role,
    userId: session.user.id,
    instructorId: course.instructorId,
    accessGranted: enrollment?.accessGranted ?? false,
  });
  if (!allowed) return { ok: false, error: "غير مصرح لك بالوصول لهذا الكورس" };

  // Progress belongs to an enrollment; staff previewing a course have none.
  if (!enrollment) {
    return { ok: false, error: "التقدّم متاح للطلاب المسجلين فقط" };
  }

  const completedLessons = await prisma.$transaction(async (tx) => {
    await tx.lessonCompletion.upsert({
      where: {
        enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId: lesson.id },
      },
      update: {},
      create: { enrollmentId: enrollment.id, lessonId: lesson.id },
    });

    const count = await tx.lessonCompletion.count({
      where: { enrollmentId: enrollment.id },
    });

    await tx.progress.upsert({
      where: { enrollmentId: enrollment.id },
      update: { completedLessons: count },
      create: { enrollmentId: enrollment.id, completedLessons: count },
    });

    return count;
  });

  revalidatePath(`/dashboard/courses/${courseSlug}`);
  return { ok: true, completedLessons };
}
