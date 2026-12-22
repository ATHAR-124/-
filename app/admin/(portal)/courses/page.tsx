import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { createCourseAsAdmin, setCourseStatus, updateCoursePricing } from "../actions";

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
        <p className="mt-1 text-sm text-ink-500">مراجعة الكورسات ونشرها أو رفضها، وضبط الأسعار وبيانات الدفع</p>
      </header>

      <details className="surface p-5">
        <summary className="cursor-pointer text-sm font-bold text-ink-800">+ إنشاء كورس مباشرة من الإدارة</summary>
        <form action={createCourseAsAdmin} className="mt-5 grid gap-4 md:grid-cols-2">
          <CsrfField />
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">العنوان</span>
            <input name="title" required className="w-full" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">التصنيف</span>
            <input name="category" className="w-full" placeholder="تطوير الذات" />
          </label>
          <label className="text-sm md:col-span-2">
            <span className="mb-1 block text-ink-600">الوصف</span>
            <textarea name="description" required rows={3} className="w-full" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">السعر (جنيه)</span>
            <input name="price" type="number" min={0} defaultValue={0} className="w-full" />
          </label>
          <label className="flex items-end gap-2 pb-3 text-sm text-ink-600">
            <input name="isFree" type="checkbox" className="h-4 w-4" />
            كورس مجاني
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">اللغة</span>
            <select name="language" className="w-full">
              <option value="AR">عربي</option>
              <option value="EN">English</option>
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">رابط صورة الغلاف</span>
            <input name="coverImage" className="w-full" dir="ltr" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">محفظة الدفع</span>
            <input name="paymentWallet" className="w-full" placeholder="01000000000 (فودافون كاش)" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-ink-600">تعليمات الدفع</span>
            <input name="paymentInstructions" className="w-full" />
          </label>
          <div className="md:col-span-2">
            <button type="submit" className="btn-primary">نشر الكورس</button>
          </div>
        </form>
      </details>

      {courses.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا توجد كورسات" description="لسه مفيش كورسات مضافة للمنصة." />
        </div>
      ) : (
      <div className="surface overflow-x-auto">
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
              <tr key={course.id} className="border-b border-white/10 align-top last:border-b-0">
                <td className="px-4 py-3">
                  <Link href={`/courses/${course.slug}`} className="font-medium text-brand-400 hover:underline">
                    {course.title}
                  </Link>
                  {course.rejectReason ? (
                    <p className="mt-1 text-xs text-warning">سبب الرفض: {course.rejectReason}</p>
                  ) : null}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-ink-500">السعر وبيانات الدفع</summary>
                    <form action={updateCoursePricing} className="mt-3 space-y-2 rounded-xl border border-white/10 p-3">
                      <CsrfField />
                      <input type="hidden" name="id" value={course.id} />
                      <input
                        name="price"
                        type="number"
                        min={0}
                        defaultValue={course.price}
                        className="w-full"
                        placeholder="السعر بالجنيه"
                      />
                      <label className="flex items-center gap-2 text-xs text-ink-600">
                        <input name="isFree" type="checkbox" defaultChecked={course.isFree} className="h-4 w-4" />
                        مجاني
                      </label>
                      <input
                        name="paymentWallet"
                        defaultValue={course.paymentWallet ?? ""}
                        className="w-full"
                        placeholder="محفظة الدفع"
                      />
                      <input
                        name="paymentInstructions"
                        defaultValue={course.paymentInstructions ?? ""}
                        className="w-full"
                        placeholder="تعليمات الدفع"
                      />
                      <button className="btn-secondary w-full text-xs">حفظ السعر والدفع</button>
                    </form>
                  </details>
                </td>
                <td className="px-4 py-3">{course.instructor.name || course.instructor.email}</td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      course.status === "APPROVED" ? "success" : course.status === "REJECTED" ? "danger" : "warning"
                    }
                  >
                    {course.status === "APPROVED" ? "منشور" : course.status === "REJECTED" ? "مرفوض" : "معلّق"}
                  </Badge>
                </td>
                <td className="px-4 py-3">{course.isFree ? "مجاني" : `${course.price} جنيه`}</td>
                <td className="px-4 py-3">{course._count.enrollments}</td>
                <td className="px-4 py-3">
                  <div className="space-y-2">
                    {course.status !== "APPROVED" && (
                      <form action={setCourseStatus}>
                        <CsrfField />
                        <input type="hidden" name="id" value={course.id} />
                        <input type="hidden" name="status" value="APPROVED" />
                        <button className="rounded bg-brand-500 px-2 py-1 text-xs text-[#0b0d10] hover:bg-brand-600">
                          موافقة
                        </button>
                      </form>
                    )}
                    <form action={setCourseStatus} className="flex gap-1">
                      <CsrfField />
                      <input type="hidden" name="id" value={course.id} />
                      <input type="hidden" name="status" value="REJECTED" />
                      <input name="reason" placeholder="سبب الرفض" className="w-28 !px-2 !py-1 text-xs" />
                      <button className="rounded bg-danger/15 px-2 py-1 text-xs text-danger hover:bg-danger/25">
                        رفض
                      </button>
                    </form>
                    <form action={setCourseStatus} className="flex gap-1">
                      <CsrfField />
                      <input type="hidden" name="id" value={course.id} />
                      <input type="hidden" name="status" value="PENDING" />
                      <input name="reason" placeholder="ملاحظات للتعديل" className="w-28 !px-2 !py-1 text-xs" />
                      <button className="rounded bg-warning/15 px-2 py-1 text-xs text-warning hover:bg-warning/25">
                        طلب تعديل
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
