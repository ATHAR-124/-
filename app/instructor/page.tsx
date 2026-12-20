import { getCurrentSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";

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
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-ink-900">لوحة المدرب</h1>
            <p className="text-ink-500 mt-1">مرحباً، {session.user.name || "مقدم"}</p>
          </div>
          <Link
            href="/instructor/create-course"
            className="px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
          >
            + كورس جديد
          </Link>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="text-3xl font-bold text-brand-600">{stats._count._all}</div>
            <div className="text-ink-500 mt-1">كورسات</div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="text-3xl font-bold text-brand-600">{totalEnrollments}</div>
            <div className="text-ink-500 mt-1">تسجيلات</div>
          </div>
          <div className="bg-white rounded-xl shadow-card p-6">
            <div className="text-3xl font-bold text-brand-600">{totalReviews}</div>
            <div className="text-ink-500 mt-1">تقييمات</div>
          </div>
        </div>

        {/* Courses list */}
        <div className="bg-white rounded-xl shadow-card p-6">
          <h2 className="text-xl font-bold text-ink-900 mb-4">كورساتي</h2>

          {courses.length === 0 ? (
            <p className="text-ink-500 text-center py-8">
              لا توجد كورسات. أنشئ أول كورس من{" "}
              <Link href="/instructor/create-course" className="text-brand-600 hover:underline">
                هنا
              </Link>
              .
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-right text-ink-500 border-b border-white/10">
                    <th className="py-3 px-4">العنوان</th>
                    <th className="py-3 px-4">الحالة</th>
                    <th className="py-3 px-4">السعر</th>
                    <th className="py-3 px-4">التسجيلات</th>
                    <th className="py-3 px-4">التقييمات</th>
                    <th className="py-3 px-4">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course.id} className="border-b border-white/10 last:border-b-0">
                      <td className="py-3 px-4 font-medium">{course.title}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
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
                      <td className="py-3 px-4">
                        {course.isFree ? "مجاني" : `${course.price} جنيه`}
                      </td>
                      <td className="py-3 px-4">{course._count.enrollments}</td>
                      <td className="py-3 px-4">{course._count.reviews}</td>
                      <td className="py-3 px-4">
                        <Link
                          href={`/instructor/courses/${course.id}`}
                          className="text-brand-600 hover:text-brand-700"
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

        {/* Info */}
        <div className="mt-6 p-4 bg-brand-50 rounded-lg">
          <p className="text-sm text-brand-700">
            ملاحظة: الكورس في حالة "بانتظار مراجعة" حتى يوافق الأدمن. لا يظهر للعامة ولا يُباع قبل الموافقة.
          </p>
        </div>
      </div>
    </main>
  );
}
