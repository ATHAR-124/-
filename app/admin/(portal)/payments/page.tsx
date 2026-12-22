import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { setPaymentStatus } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  await requireAdmin();

  const payments = await prisma.payment.findMany({
    include: {
      enrollment: {
        include: {
          user: { select: { name: true, email: true } },
          course: { select: { title: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">إدارة الدفعات</h1>
        <p className="mt-1 text-sm text-ink-500">مراجعة إثباتات التحويل ومنح الوصول للكورسات</p>
      </header>

      {payments.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا توجد دفعات" icon="payments" />
        </div>
      ) : (
      <div className="surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-right text-ink-500">
              <th className="px-4 py-3">العضو</th>
              <th className="px-4 py-3">الكورس</th>
              <th className="px-4 py-3">المبلغ</th>
              <th className="px-4 py-3">الإثبات</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} className="border-b border-white/10 last:border-b-0">
                <td className="px-4 py-3">{payment.enrollment.user.name || payment.enrollment.user.email}</td>
                <td className="px-4 py-3">
                  <Link href={`/courses/${payment.enrollment.course.slug}`} className="text-brand-400 hover:underline">
                    {payment.enrollment.course.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{payment.amount} جنيه</td>
                <td className="max-w-[200px] truncate px-4 py-3 text-ink-500">{payment.proof || "—"}</td>
                <td className="px-4 py-3">
                  <Badge
                    tone={
                      payment.status === "CONFIRMED" ? "success" : payment.status === "REJECTED" ? "danger" : "warning"
                    }
                  >
                    {payment.status === "CONFIRMED" ? "مؤكد" : payment.status === "REJECTED" ? "مرفوض" : "معلّق"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  {payment.status !== "CONFIRMED" ? (
                    <div className="flex gap-2">
                      <form action={setPaymentStatus}>
                        <CsrfField />
                        <input type="hidden" name="paymentId" value={payment.id} />
                        <input type="hidden" name="enrollmentId" value={payment.enrollmentId} />
                        <input type="hidden" name="status" value="CONFIRMED" />
                        <button className="rounded bg-brand-500 px-2 py-1 text-xs text-[#0b0d10] hover:bg-brand-600">تأكيد</button>
                      </form>
                      {payment.status !== "REJECTED" && (
                        <form action={setPaymentStatus}>
                          <CsrfField />
                          <input type="hidden" name="paymentId" value={payment.id} />
                          <input type="hidden" name="enrollmentId" value={payment.enrollmentId} />
                          <input type="hidden" name="status" value="REJECTED" />
                          <button className="rounded bg-danger/15 px-2 py-1 text-xs text-danger hover:bg-danger/25">رفض</button>
                        </form>
                      )}
                    </div>
                  ) : <span className="text-xs text-ink-400">تم</span>}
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
