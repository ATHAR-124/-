import { getCurrentSession } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import PageShell from "@/components/ui/PageShell";
import { createEnrollment, confirmManualPayment } from "./actions";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const { slug } = await params;

  const course = await prisma.course.findUnique({
    where: { slug },
    include: { instructor: { select: { name: true } } },
  });

  if (!course || course.status !== "APPROVED") notFound();

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId: course.id } },
    include: { payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });

  const latestPayment = enrollment?.payments[0] ?? null;

  return (
    <PageShell
      eyebrow="خطوة واحدة"
      title="تأكيد الاشتراك"
      description={course.title}
      maxWidth="5xl"
      action={
        <Link
          href={`/courses/${course.slug}`}
          className="inline-flex items-center rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-ink-600 transition hover:border-brand-300/40 hover:text-brand-400"
        >
          ← الرجوع لصفحة الكورس
        </Link>
      }
    >
      <div className="surface p-6">
          <p className="text-ink-500 mb-6">المقدم: {course.instructor.name || "مقدم"}</p>

          <div className="border border-white/10 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-ink-600">السعر</span>
              <span className="text-xl font-bold text-ink-900">
                {course.isFree ? "مجاني" : `${course.price} جنيه`}
              </span>
            </div>
          </div>

          {enrollment?.accessGranted ? (
            <div className="space-y-4">
              <div className="p-3 bg-success/15 text-success rounded-lg text-center font-medium">
                ✓ لديك وصول لهذا الكورس
              </div>
              <Link
                href={`/dashboard/courses/${course.slug}`}
                className="block w-full text-center px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
              >
                ابدأ التعلم
              </Link>
            </div>
          ) : !enrollment ? (
            <form action={createEnrollment.bind(null, course.id, course.slug)}>
              <button
                type="submit"
                className="w-full px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
              >
                {course.isFree ? "سجّل في الكورس مجانًا" : "إنشاء طلب الاشتراك"}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-white/10 bg-sand-50 p-4">
                <p className="font-medium text-ink-900 mb-1">حالة الطلب</p>
                <p className="text-sm text-ink-600">
                  الدفع:{" "}
                  {latestPayment?.status === "CONFIRMED"
                    ? "مؤكد"
                    : latestPayment?.status === "REJECTED"
                    ? "مرفوض — أعد الإرسال"
                    : "قيد المراجعة"}
                </p>
              </div>

              {course.isFree ? (
                <p className="text-sm text-ink-500">
                  هذا الكورس مجاني. إذا لم يُفعّل الوصول تلقائيًا، تواصل مع الأدمن.
                </p>
              ) : (
                <>
                  <div className="space-y-2 rounded-lg border border-brand-200/30 bg-brand-500/[0.08] p-4 text-sm text-brand-400">
                    <p className="font-medium">تعليمات الدفع (يدوي)</p>
                    {course.paymentWallet ? (
                      <p>
                        حوّل المبلغ إلى: <span className="font-semibold" dir="ltr">{course.paymentWallet}</span>
                      </p>
                    ) : (
                      <p>حوّل المبلغ عبر فودافون كاش / إنستاباي ثم أرسل إثبات التحويل للأدمن.</p>
                    )}
                    {course.paymentInstructions ? <p>{course.paymentInstructions}</p> : null}
                    <p>بعد التأكيد اليدوي من الأدمن سيُفتح لك الوصول.</p>
                  </div>

                  {latestPayment?.status !== "CONFIRMED" && (
                    <form action={confirmManualPayment.bind(null, enrollment.id, course.slug)}>
                      <label className="block text-sm font-medium text-ink-600 mb-1">
                        رابط/ملاحظة إثبات الدفع
                      </label>
                      <input
                        type="text"
                        name="proof"
                        placeholder="رابط صورة الإيصال أو رقم العملية"
                        className="mb-3 w-full"
                      />
                      <button
                        type="submit"
                        className="w-full px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
                      >
                        {latestPayment?.status === "REJECTED" ? "إعادة إرسال الإثبات" : "إرسال إثبات الدفع"}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}
      </div>
    </PageShell>
  );
}
