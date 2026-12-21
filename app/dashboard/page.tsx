import { getCurrentSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

import { prisma } from "@/lib/prisma";
import PageShell from "@/components/ui/PageShell";
import Icon from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await getCurrentSession();

  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN") redirect("/admin");
  if (session.user.role === "INSTRUCTOR") redirect("/instructor");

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
  const completedLessons = enrollments.reduce((sum, e) => sum + (e.progress?.completedLessons ?? 0), 0);

  return (
    <PageShell
      eyebrow="مساحتك"
      title="لوحة التعلم"
      description={`مرحباً، ${session.user.name || "عضو"} — تابع كورساتك وتقدّمك من مكان واحد.`}
      maxWidth="6xl"
      action={
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-[#0b0d10] transition hover:bg-brand-600"
        >
          <Icon name="book" className="h-4 w-4" />
          تصفح الكورسات
        </Link>
      }
    >
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="إجمالي التسجيلات" value={enrollments.length} icon="book" />
        <Stat label="كورسات متاحة للتعلّم" value={active.length} icon="play" />
        <Stat label="دروس مكتملة" value={completedLessons} icon="check" />
      </div>

      <section className="rounded-2xl border border-white/10 bg-white/80 p-5 shadow-card md:p-6">
        <h2 className="mb-5 text-xl font-bold text-ink-900">كورساتي</h2>

        {enrollments.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-sand-50/60 px-6 py-12 text-center">
            <p className="text-lg font-semibold text-ink-800">لم تسجّل في أي كورس بعد</p>
            <p className="mt-2 text-sm text-ink-500">ابدأ بالتصفح واختار أول مهارة تعلّمها.</p>
            <Link
              href="/courses"
              className="mt-5 inline-flex rounded-xl bg-brand-500 px-5 py-3 text-sm font-bold text-[#0b0d10] transition hover:bg-brand-600"
            >
              تصفح الكورسات
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {enrollments.map((enrollment) => {
              const total = enrollment.course._count.lessons;
              const done = enrollment.progress?.completedLessons ?? 0;
              const percent = total ? Math.min(100, Math.round((done / total) * 100)) : 0;
              return (
                <div
                  key={enrollment.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-sand-50/50 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-ink-900">{enrollment.course.title}</h3>
                    <p className="mt-1 text-sm text-ink-500">
                      {enrollment.course.instructor.name || "مقدم"} •{" "}
                      {enrollment.course.language === "AR" ? "عربي" : "English"}
                    </p>
                    {total > 0 ? (
                      <div className="mt-3 flex max-w-[280px] items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                          <div className="h-full rounded-full bg-brand-500" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-[11px] text-ink-400">
                          {done}/{total}
                        </span>
                      </div>
                    ) : null}
                    <div className="mt-2 text-sm">
                      {enrollment.accessGranted ? (
                        <span className="text-success">الوصول متاح</span>
                      ) : (
                        <span className="text-warning">بانتظار تفعيل الوصول</span>
                      )}
                    </div>
                  </div>
                  <div className="shrink-0">
                    {enrollment.accessGranted ? (
                      <Link
                        href={`/dashboard/courses/${enrollment.course.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-bold text-[#0b0d10] transition hover:bg-brand-600"
                      >
                        <Icon name="play" className="h-4 w-4" />
                        ابدأ التعلم
                      </Link>
                    ) : (
                      <Link
                        href={`/courses/${enrollment.course.slug}`}
                        className="inline-flex items-center rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-ink-700 transition hover:border-brand-300/40 hover:text-brand-400"
                      >
                        تفاصيل الكورس
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </PageShell>
  );
}

function Stat({ label, value, icon }: { label: string; value: number; icon: "book" | "play" | "check" }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/80 p-5 shadow-card">
      <div>
        <div className="text-3xl font-extrabold text-brand-400">{value.toLocaleString("ar-EG")}</div>
        <div className="mt-1 text-sm text-ink-500">{label}</div>
      </div>
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-400/20">
        <Icon name={icon} className="h-5 w-5" />
      </span>
    </div>
  );
}
