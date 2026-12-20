import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import { setCourseStatus } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminCoursesPage() {
  await requireAdmin();

  const courses = await prisma.course.findMany({
    include: { instructor: { select: { name: true, email: true } }, _count: { select: { enrollments: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">إدارة الكورسات</h1>
        <p className="mt-1 text-sm text-ink-500">مراجعة الكورسات ونشرها أو رفضها</p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-white/10 bg-white shadow-card">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-right text-ink-500">
              <th className="px-4 py-3">العنوان</th>
              <th className="px-4 py-3">المدرب</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">السعر</th>
              <th className="px-4 py-3">التسجيلات</th>
              <th className="px-4 py-3">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course.id} className="border-b border-white/10 last:border-b-0">
                <td className="px-4 py-3">
                  <Link href={`/courses/${course.slug}`} className="font-medium text-brand-700 hover:underline">
                    {course.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{course.instructor.name || course.instructor.email}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-1 text-xs ${
                    course.status === "APPROVED" ? "bg-success/15 text-success" :
                    course.status === "REJECTED" ? "bg-danger/15 text-danger" : "bg-warning/15 text-warning"
                  }`}>
                    {course.status === "APPROVED" ? "منشور" : course.status === "REJECTED" ? "مرفوض" : "معلّق"}
                  </span>
                </td>
                <td className="px-4 py-3">{course.isFree ? "مجاني" : `${course.price} جنيه`}</td>
                <td className="px-4 py-3">{course._count.enrollments}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {course.status !== "APPROVED" && (
                      <form action={setCourseStatus}>
                        <CsrfField />
                        <input type="hidden" name="id" value={course.id} />
                        <input type="hidden" name="status" value="APPROVED" />
                        <button className="rounded bg-brand-500 px-2 py-1 text-xs text-[#0b0d10] hover:bg-brand-600">موافقة</button>
                      </form>
                    )}
                    {course.status !== "REJECTED" && (
                      <form action={setCourseStatus}>
                        <CsrfField />
                        <input type="hidden" name="id" value={course.id} />
                        <input type="hidden" name="status" value="REJECTED" />
                        <button className="rounded bg-danger/15 px-2 py-1 text-xs text-danger hover:bg-danger/25">رفض</button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {courses.length === 0 && <p className="py-8 text-center text-ink-500">لا توجد كورسات.</p>}
      </div>
    </div>
  );
}
