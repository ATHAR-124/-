import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminActivitiesPage() {
  await requireAdmin();

  const activities = await prisma.activityLog.findMany({
    include: { actor: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">سجل الأنشطة</h1>
        <p className="mt-1 text-sm text-ink-500">سجل بالإجراءات التي نفذها فريق الإدارة</p>
      </header>

      <div className="rounded-xl border border-white/10 bg-white p-5 shadow-card">
        {activities.length === 0 ? (
          <p className="py-8 text-center text-sm text-ink-500">لا توجد أنشطة مسجلة.</p>
        ) : (
          <div className="space-y-3">
            {activities.map((activity) => (
              <div key={activity.id} className="rounded-lg border border-white/10 p-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="text-sm text-ink-800">
                    <span className="font-semibold">{activity.action}</span>
                    {activity.targetType && <span className="text-ink-500"> — {activity.targetType}</span>}
                  </div>
                  <div className="shrink-0 text-xs text-ink-400">
                    {new Date(activity.createdAt).toLocaleString("ar-EG")}
                  </div>
                </div>
                <div className="mt-1 text-xs text-ink-500">
                  بواسطة: {activity.actor?.name || activity.actor?.email}
                  {activity.targetId ? ` • الهدف: ${activity.targetId}` : ""}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
