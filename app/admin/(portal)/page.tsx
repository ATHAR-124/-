import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const admin = await requireAdmin();

  const [usersCount, coursesCount, enrollmentsCount, reviewsCount, revenueAggregate, activities] =
    await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.enrollment.count(),
      prisma.review.count(),
      prisma.payment.aggregate({ where: { status: "CONFIRMED" }, _sum: { amount: true } }),
      prisma.activityLog.findMany({
        include: { actor: { select: { name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    ]);

  const cards = [
    { label: "المستخدمون", value: usersCount.toLocaleString("ar-EG"), icon: "◍" },
    { label: "الكورسات", value: coursesCount.toLocaleString("ar-EG"), icon: "▤" },
    { label: "التسجيلات", value: enrollmentsCount.toLocaleString("ar-EG"), icon: "✓" },
    { label: "التقييمات", value: reviewsCount.toLocaleString("ar-EG"), icon: "★" },
    {
      label: "الإيرادات (جنيه)",
      value: (revenueAggregate._sum.amount || 0).toLocaleString("ar-EG"),
      icon: "◈",
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-ink-900 md:text-3xl">لوحة التحكم</h1>
        <p className="mt-1 text-sm text-ink-500">
          مرحباً، {admin.name || admin.email} — نظرة عامة على كل أقسام المنصة
        </p>
      </header>

      {admin.mustChangePassword && (
        <div className="rounded-xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
          يجب تغيير كلمة المرور المؤقتة قبل المتابعة.{" "}
          <Link href="/admin/account" className="font-bold underline">
            تغيير كلمة المرور
          </Link>
        </div>
      )}

      <section>
        <h2 className="mb-4 text-sm font-semibold text-ink-500">نظرة عامة</h2>
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {cards.map((card) => (
            <div key={card.label} className="rounded-xl border border-white/10 bg-white p-5 shadow-card">
              <div className="mb-2 text-xl text-brand-500">{card.icon}</div>
              <div className="text-2xl font-bold text-ink-900">{card.value}</div>
              <div className="mt-1 text-xs text-ink-500">{card.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold text-ink-500">وصول سريع</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { href: "/admin/courses", label: "إدارة قسم الكورسات", icon: "▤" },
            { href: "/admin/users", label: "إدارة المستخدمين", icon: "◍" },
            { href: "/admin/payments", label: "مراجعة الدفعات", icon: "◈" },
            { href: "/admin/reviews", label: "التقييمات", icon: "★" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xl border border-white/10 bg-white p-5 text-center shadow-card transition hover:border-brand-300 hover:bg-brand-50"
            >
              <div className="text-2xl text-brand-500">{item.icon}</div>
              <div className="mt-2 text-sm font-semibold">{item.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-white/10 bg-white p-5 shadow-card">
        <h2 className="mb-4 text-lg font-bold">آخر النشاطات</h2>
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-500">لا توجد نشاطات مسجلة بعد.</p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="rounded-lg border-r-4 border-brand-300 bg-brand-50 p-3">
                <div className="text-sm text-ink-700">
                  <strong>{activity.action}</strong>
                  {activity.targetType ? ` — ${activity.targetType}` : ""}
                  {activity.actor?.name ? ` (${activity.actor.name})` : ""}
                </div>
                <div className="mt-1 text-xs text-ink-400">
                  {new Date(activity.createdAt).toLocaleString("ar-EG")}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
