import { getCurrentSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import PageShell from "@/components/ui/PageShell";

export const dynamic = "force-dynamic";

export default async function InstructorDashboard() {
  const session = await getCurrentSession();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "INSTRUCTOR" && session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const courses = await prisma.course.findMany({
    where: { instructorId: session.user.id },
    include: {
      _count: { select: { enrollments: true, reviews: true, lessons: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const stats = await prisma.course.aggregate({
    where: { instructorId: session.user.id },
    _count: { _all: true },
  });

  const totalEnrollments = courses.reduce((acc, c) => acc + c._count.enrollments, 0);
  const totalReviews = courses.reduce((acc, c) => acc + c._count.reviews, 0);

  return (
    <PageShell
      eyebrow="مساحة المقدم"
      title="لوحة المدرب"
      description={`مرحباً، ${session.user.name || "مقدم"} — تابع كورساتك وإنشئ محتوى جديدًا.`}
      action={
        <Link
          href="/instructor/create-course"
          className="inline-flex items-center rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[#0b0d10] transition hover:bg-brand-600"
        >
          + كورس جديد
        </Link>
      }
    >
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/80 p-6 shadow-card">
          <div className="text-3xl font-extrabold text-brand-400">{stats._count._all.toLocaleString("ar-EG")}</div>
          <div className="mt-1 text-sm text-ink-500">كورسات</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/80 p-6 shadow-card">
          <div className="text-3xl font-extrabold text-brand-400">{totalEnrollments.toLocaleString("ar-EG")}</div>
          <div className="mt-1 text-sm text-ink-500">تسجيلات</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/80 p-6 shadow-card">
          <div className="text-3xl font-extrabold text-brand-400">{totalReviews.toLocaleString("ar-EG")}</div>
          <div className="mt-1 text-sm text-ink-500">تقييمات</div>
        </div>
      </div>

      {/* Courses list */}
      <div className="rounded-2xl border border-white/10 bg-white/80 p-6 shadow-card">
        <h2 className="mb-4 text-xl font-bold text-ink-900">كورساتي</h2>

        {courses.length === 0 ? (
          <p className="py-8 text-center text-ink-500">
            لا توجد كورسات. أنشئ أول كورس من{" "}
            <Link href="/instructor/create-course" className="text-brand-400 hover:underline">
              هنا
            </Link>
            .
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-right text-ink-500">
                  <th className="px-4 py-3">العنوان</th>
                  <th className="px-4 py-3">الحالة</th>
                  <th className="px-4 py-3">السعر</th>
                  <th className="px-4 py-3">التسجيلات</th>
                  <th className="px-4 py-3">التقييمات</th>
                  <th className="px-4 py-3">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course.id} className="border-b border-white/10 last:border-b-0">
                    <td className="px-4 py-3 font-medium">{course.title}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-1 text-xs ${
                          course.status === "APPROVED"
                            ? "bg-success/15 text-success"
                            : course.status === "REJECTED"
                            ? "bg-danger/15 text-danger"
                            : "bg-warning/15 text-warning"
                        }`}
                      >
                        {course.status === "APPROVED"
                          ? "منشور"
                          : course.status === "REJECTED"
                          ? "مرفوض"
                          : "بانتظار مراجعة"}
                      </span>
                    </td>
                    <td className="px-4 py-3">{course.isFree ? "مجاني" : `${course.price} جنيه`}</td>
                    <td className="px-4 py-3">{course._count.enrollments}</td>
                    <td className="px-4 py-3">{course._count.reviews}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/instructor/courses/${course.id}`}
                        className="font-semibold text-brand-400 hover:text-brand-300"
                      >
                        عرض
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-brand-200/30 bg-brand-500/[0.08] p-4">
        <p className="text-sm text-brand-400">
          ملاحظة: الكورس في حالة "بانتظار مراجعة" حتى يوافق الأدمن. لا يظهر للعامة ولا يُباع قبل الموافقة.
        </p>
      </div>
    </PageShell>
  );
}
