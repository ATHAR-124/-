import { getCurrentSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getCurrentSession();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN") {
    redirect("/admin");
  }

  if (session.user.role === "INSTRUCTOR") {
    redirect("/instructor");
  }

  const enrollments = await prisma.enrollment.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          _count: { select: { lessons: true } },
        },
      },
      progress: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const active = enrollments.filter((e) => e.accessGranted);

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">لوحة التعلم</h1>
            <p className="text-ink-500 mt-1">مرحباً، {session.user.name || "عضو"}</p>
          </div>
          <Link href="/courses" className="text-brand-600 hover:text-brand-700">
            تصفح الكورسات
          </Link>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-card p-5">
            <div className="text-3xl font-bold text-brand-600">{enrollments.length}</div>
            <div className="text-ink-500 mt-1">إجمالي التسجيلات</div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-5">
            <div className="text-3xl font-bold text-brand-600">{active.length}</div>
            <div className="text-ink-500 mt-1">كورسات متاحة للتعلّم</div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="text-xl font-bold text-ink-900 mb-4">كورساتي</h2>

          {enrollments.length === 0 ? (
            <p className="text-ink-500 text-center py-8">
              لم تسجل في أي كورس بعد.{" "}
              <Link href="/courses" className="text-brand-600 hover:underline">
                ابدأ من هنا
              </Link>
            </p>
          ) : (
            <div className="space-y-4">
              {enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="flex items-center justify-between gap-4 border-b border-white/10 last:border-b-0 pb-4 last:pb-0"
                >
                  <div>
                    <div className="font-semibold text-ink-900">
                      {enrollment.course.title}
                    </div>
                    <div className="text-sm text-ink-500 mt-1">
                      {enrollment.course.instructor.name || "مقدم"} •{" "}
                      {enrollment.course.language === "AR" ? "عربي" : "English"}
                    </div>
                    {enrollment.progress && enrollment.course._count.lessons > 0 && (
                      <div className="mt-2 flex max-w-[240px] items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-brand-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round(
                                  (enrollment.progress.completedLessons /
                                    enrollment.course._count.lessons) *
                                    100,
                                ),
                              )}%`,
                            }}
                          />
                        </div>
                        <span className="text-[11px] text-ink-400">
                          {enrollment.progress.completedLessons}/
                          {enrollment.course._count.lessons}
                        </span>
                      </div>
                    )}
                    <div className="text-sm mt-1">
                      {enrollment.accessGranted ? (
                        <span className="text-brand-600">الوصول متاح</span>
                      ) : (
                        <span className="text-warning">بانتظار تفعيل الوصول</span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {enrollment.accessGranted ? (
                      <Link
                        href={`/dashboard/courses/${enrollment.course.slug}`}
                        className="px-4 py-2 bg-brand-500 text-[#0b0d10] rounded-lg hover:bg-brand-600 text-sm"
                      >
                        ابدأ التعلم
                      </Link>
                    ) : (
                      <Link
                        href={`/courses/${enrollment.course.slug}`}
                        className="px-4 py-2 border border-brand-300 text-brand-600 rounded-lg hover:bg-brand-50 text-sm"
                      >
                        تفاصيل الكورس
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
