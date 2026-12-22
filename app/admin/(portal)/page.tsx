import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import Icon, { type IconName } from "@/components/ui/Icons";
import EmptyState from "@/components/ui/EmptyState";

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

  const cards: { label: string; value: string; icon: IconName }[] = [
    { label: "المستخدمون", value: usersCount.toLocaleString("ar-EG"), icon: "users" },
    { label: "الكورسات", value: coursesCount.toLocaleString("ar-EG"), icon: "book" },
    { label: "التسجيلات", value: enrollmentsCount.toLocaleString("ar-EG"), icon: "check" },
    { label: "التقييمات", value: reviewsCount.toLocaleString("ar-EG"), icon: "star" },
    {
      label: "الإيرادات (جنيه)",
      value: (revenueAggregate._sum.amount || 0).toLocaleString("ar-EG"),
      icon: "payments",
    },
  ];

  const quickLinks: { href: string; label: string; icon: IconName }[] = [
    { href: "/admin/courses", label: "إدارة قسم الكورسات", icon: "book" },
    { href: "/admin/users", label: "إدارة المستخدمين", icon: "users" },
    { href: "/admin/payments", label: "مراجعة الدفعات", icon: "payments" },
    { href: "/admin/reviews", label: "التقييمات", icon: "star" },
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
            <div key={card.label} className="surface p-5">
              <div className="mb-2 text-brand-400">
                <Icon name={card.icon} className="h-5 w-5" />
              </div>
              <div className="text-2xl font-bold text-ink-900">{card.value}</div>
              <div className="mt-1 text-xs text-ink-500">{card.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold text-ink-500">وصول سريع</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {quickLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="surface flex flex-col items-center p-5 text-center transition hover:border-brand-400/40 hover:shadow-glow"
            >
              <Icon name={item.icon} className="h-6 w-6 text-brand-400" />
              <div className="mt-2.5 text-sm font-semibold text-ink-800">{item.label}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="surface p-5">
        <h2 className="mb-4 text-lg font-bold text-ink-900">آخر النشاطات</h2>
        {activities.length === 0 ? (
          <EmptyState title="لا توجد نشاطات مسجلة بعد" icon="activity" />
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="surface-muted border-r-4 border-brand-300 p-3">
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
