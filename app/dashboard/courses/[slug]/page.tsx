import { getCurrentSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardCoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const { slug } = await params;

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      lessons: { orderBy: { order: "asc" } },
      materials: true,
      exam: { include: { questions: { orderBy: { createdAt: "asc" } } } },
      instructor: { select: { name: true } },
    },
  });

  if (!course) notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    include: { progress: true },
  });

  const isAdminOrInstructor =
    session.user.role === "ADMIN" || session.user.id === course.instructorId;

  if (!isAdminOrInstructor && !enrollment?.accessGranted) {
    return (
      <main dir="rtl" className="min-h-screen bg-sand-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-card p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-ink-900 mb-3">الوصول غير متاح</h1>
          <p className="text-ink-500 mb-6">
            ليس لديك وصول لهذا الكورس بعد. أكمل التسجيل أو انتظر تأكيد الدفع.
          </p>
          <Link
            href={`/courses/${course.slug}`}
            className="inline-block px-6 py-3 bg-brand-500 text-[#0b0d10] rounded-lg hover:bg-brand-600"
          >
            صفحة الكورس
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link href="/dashboard" className="inline-block text-brand-600 hover:text-brand-700 mb-6">
          ← لوحة التعلم
        </Link>

        <header className="mb-8">
          <h1 className="text-3xl font-bold text-ink-900">{course.title}</h1>
          <p className="text-ink-500 mt-1">المقدم: {course.instructor.name || "مقدم"}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-xl font-bold text-ink-900 mb-4">الدروس</h2>
              {course.lessons.length === 0 ? (
                <p className="text-ink-500">لا توجد دروس بعد.</p>
              ) : (
                <ul className="space-y-3">
                  {course.lessons.map((lesson, index) => (
                    <li
                      key={lesson.id}
                      className="flex items-center justify-between gap-4 border-b border-white/10 last:border-b-0 pb-3 last:pb-0"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-sm font-semibold">
                          {index + 1}
                        </span>
                        <span className="text-ink-900">{lesson.title}</span>
                      </div>
                      <span className="text-sm text-ink-500 shrink-0">{lesson.duration} دقيقة</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {course.exam && (
              <section className="bg-white rounded-xl shadow-card p-6">
                <h2 className="text-xl font-bold text-ink-900 mb-2">{course.exam.title}</h2>
                <p className="text-ink-500 mb-4">عدد الأسئلة: {course.exam.questions.length}</p>
                <div className="space-y-4">
                  {course.exam.questions.map((q, i) => (
                    <div key={q.id} className="border border-white/10 rounded-lg p-4">
                      <p className="font-medium text-ink-900 mb-2">
                        {i + 1}. {q.text}
                      </p>
                      <p className="text-xs text-ink-400">الإجابة تُراجع عند التسليم (عرض تجريبي).</p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <section className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-lg font-bold text-ink-900 mb-3">المواد</h2>
              {course.materials.length === 0 ? (
                <p className="text-ink-500 text-sm">لا توجد مواد.</p>
              ) : (
                <ul className="space-y-2">
                  {course.materials.map((m) => (
                    <li key={m.id}>
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-brand-600 hover:underline text-sm break-words"
                      >
                        📄 {m.filename}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-lg font-bold text-ink-900 mb-2">التقدّم</h2>
              {enrollment?.progress ? (
                <div className="text-sm text-ink-600 space-y-1">
                  <p>دروس مكتملة: {enrollment.progress.completedLessons}</p>
                  <p>الامتحان: {enrollment.progress.examPassed ? "ناجح" : "لم يُجتز بعد"}</p>
                </div>
              ) : (
                <p className="text-sm text-ink-500">لم يبدأ التقدّم بعد.</p>
              )}
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
