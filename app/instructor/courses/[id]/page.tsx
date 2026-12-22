import { getCurrentSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import { updateOwnCourse } from "./actions";

export const dynamic = "force-dynamic";

export default async function InstructorCoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "INSTRUCTOR" && session.user.role !== "ADMIN") redirect("/dashboard");

  const { id } = await params;
  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      lessons: { orderBy: { order: "asc" } },
      materials: true,
      exam: { include: { questions: true } },
      _count: { select: { enrollments: true, reviews: true } },
    },
  });

  if (!course) notFound();
  if (course.instructorId !== session.user.id && session.user.role !== "ADMIN") redirect("/instructor");

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/instructor" className="text-brand-600 hover:underline mb-4 inline-block">← لوحة المدرب</Link>

        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">{course.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge
                tone={course.status === "APPROVED" ? "success" : course.status === "REJECTED" ? "danger" : "warning"}
              >
                {course.status === "APPROVED" ? "منشور" : course.status === "REJECTED" ? "مرفوض" : "بانتظار المراجعة"}
              </Badge>
              {course.rejectReason ? (
                <span className="text-xs text-warning">ملاحظات الإدارة: {course.rejectReason}</span>
              ) : null}
            </div>
          </div>
          <Link href={`/courses/${course.slug}`} className="px-4 py-2 border border-brand-300 rounded-lg text-sm hover:bg-brand-50">
            عرض الصفحة العامة
          </Link>
        </div>

        <details className="surface mb-8 p-5">
          <summary className="cursor-pointer text-sm font-bold text-ink-800">تعديل بيانات الكورس</summary>
          <form action={updateOwnCourse.bind(null, course.id)} className="mt-4 grid gap-4 md:grid-cols-2">
            <CsrfField />
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block text-ink-600">العنوان</span>
              <input name="title" defaultValue={course.title} required className="w-full" />
            </label>
            <label className="text-sm md:col-span-2">
              <span className="mb-1 block text-ink-600">الوصف</span>
              <textarea name="description" defaultValue={course.description} required rows={4} className="w-full" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-ink-600">التصنيف</span>
              <input name="category" defaultValue={course.category ?? ""} className="w-full" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block text-ink-600">رابط الغلاف</span>
              <input name="coverImage" defaultValue={course.coverImage ?? ""} className="w-full" dir="ltr" />
            </label>
            <p className="text-xs leading-6 text-ink-400 md:col-span-2">
              أي تعديل يعيد الكورس إلى &quot;بانتظار المراجعة&quot; حتى يوافق عليه فريق الإدارة.
            </p>
            <div className="md:col-span-2">
              <button className="btn-primary">حفظ وإرسال للمراجعة</button>
            </div>
          </form>
        </details>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="surface p-5">
            <div className="text-2xl font-bold text-brand-600">{course.lessons.length}</div>
            <div className="text-ink-500 text-sm">درس</div>
          </div>
          <div className="surface p-5">
            <div className="text-2xl font-bold text-brand-600">{course._count.enrollments}</div>
            <div className="text-ink-500 text-sm">تسجيل</div>
          </div>
          <div className="surface p-5">
            <div className="text-2xl font-bold text-brand-600">{course._count.reviews}</div>
            <div className="text-ink-500 text-sm">تقييم</div>
          </div>
        </div>

        <div className="surface mb-6 p-6">
          <h2 className="text-xl font-bold text-ink-900 mb-3">الوصف</h2>
          <p className="text-ink-600 whitespace-pre-wrap">{course.description}</p>
        </div>

        <div className="surface mb-6 p-6">
          <h2 className="text-xl font-bold text-ink-900 mb-4">الدروس</h2>
          {course.lessons.length === 0 ? <p className="text-ink-500">لا توجد دروس.</p> : (
            <ul className="space-y-2">
              {course.lessons.map((l) => (
                <li key={l.id} className="flex justify-between border-b border-white/10 last:border-0 pb-2">
                  <span>{l.order}. {l.title}</span>
                  <span className="text-ink-500 text-sm">{l.duration} دقيقة</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="surface p-6">
          <h2 className="text-xl font-bold text-ink-900 mb-3">مواد / امتحان</h2>
          <p className="text-ink-600 text-sm">المواد: {course.materials.length} • الامتحان: {course.exam ? `${course.exam.questions.length} سؤال` : "لا يوجد"}</p>
          <p className="text-ink-400 text-xs mt-2">التعديل المتقدم للمحتوى يمكن إضافته لاحقًا.</p>
        </div>
      </div>
    </main>
  );
}
