import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Icon, { type IconName } from "@/components/ui/Icons";
import EmptyState from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(value);
        return (
          <Icon
            key={i}
            name="star"
            className={`h-4 w-4 ${filled ? "text-brand-400" : "text-ink-400/40"}`}
            fill={filled ? "currentColor" : "none"}
          />
        );
      })}
    </span>
  );
}

function SectionCard({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[1.5rem] border border-white/[0.07] bg-[#0b0e13]/70 p-6 backdrop-blur md:p-8">
      <h2 className="flex items-center gap-3 text-xl font-bold text-ink-900">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-400/20">
          <Icon name={icon} className="h-4 w-4" />
        </span>
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await getCurrentSession();

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: true,
      lessons: { orderBy: { order: "asc" } },
      materials: true,
      exam: { include: { questions: true } },
    },
  });

  if (!course) notFound();

  // Only approved courses are publicly visible
  if (course.status !== "APPROVED") {
    return (
      <main dir="rtl" className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-[1.75rem] border border-white/[0.08] bg-[#0b0e13]/85 p-8 text-center shadow-card">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-400/20">
            <Icon name="clock" className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-2xl font-extrabold text-ink-900">الكورس غير متاح حاليًا</h1>
          <p className="mt-2 text-sm leading-7 text-ink-500">
            هذا الكورس في انتظار مراجعة أو قد تم إغلاقه.
          </p>
          <Link href="/courses" className="btn-primary mt-6 w-full">
            الرجوع لتصفح الكورسات
          </Link>
        </div>
      </main>
    );
  }

  // Get reviews
  const reviews = await prisma.review.findMany({
    where: { courseId: course.id },
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  const avgRating = reviews.length
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 0;

  // Check if current user has access
  const hasAccess = session?.user
    ? await prisma.enrollment.findUnique({
        where: {
          userId_courseId: {
            userId: session.user.id,
            courseId: course.id,
          },
        },
        select: { accessGranted: true, purchased: true },
      })
    : null;

  const isLoggedIn = !!session?.user;
  const priceLabel = course.isFree
    ? "مجاني"
    : `${(course.price ?? 0).toLocaleString("ar-EG")} جنيه`;

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
        <Link
          href="/courses"
          className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-sm text-ink-500 transition hover:border-brand-400/40 hover:text-brand-300"
        >
          <Icon name="chevron" className="h-4 w-4 rotate-180" />
          كل الكورسات
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* Main content */}
          <div className="min-w-0 space-y-6">
            {/* Cover + title */}
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent">
              <div className="relative aspect-[16/9] w-full bg-gradient-to-br from-[#1b1408] via-[#0e1116] to-[#0a0c10]">
                {course.coverImage ? (
                  <img
                    src={course.coverImage}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <>
                    <div className="bg-grid absolute inset-0 opacity-40" />
                    <span className="text-gold-gradient absolute inset-0 grid place-items-center text-6xl font-extrabold">
                      أثر
                    </span>
                  </>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#07090d] via-[#07090d]/20 to-transparent" />
                <div className="absolute bottom-4 right-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold backdrop-blur ${
                      course.isFree
                        ? "bg-[#0b0e13]/80 text-success ring-1 ring-success/30"
                        : "border border-[#f6efd6]/30 bg-gradient-to-b from-[#ecdca8] to-[#c2952f] text-[#0b0d10]"
                    }`}
                  >
                    {course.isFree ? "مجاني" : "مدفوع"}
                  </span>
                  <span
                    className="rounded-full border border-white/10 bg-[#0b0e13]/70 px-3 py-1 text-[11px] font-medium text-ink-600 backdrop-blur"
                    dir="auto"
                  >
                    {course.language === "AR" ? "عربي" : "English"}
                  </span>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <h1 className="text-3xl font-extrabold leading-snug text-ink-900 md:text-4xl">
                  {course.title}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-ink-500">
                  <span className="inline-flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-500/15 text-xs font-bold text-brand-300 ring-1 ring-brand-400/20">
                      {(course.instructor.name || "مقدم").trim().charAt(0)}
                    </span>
                    <span className="font-medium text-ink-700">{course.instructor.name || "مقدم"}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Icon name="clock" className="h-4 w-4 text-brand-400" />
                    {course.lessons.length} درس
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <Stars value={avgRating} />
                    <span className="font-semibold text-ink-700">{avgRating.toFixed(1)}</span>
                    <span className="text-xs text-ink-400">({reviews.length} مراجعة)</span>
                  </span>
                  {course.exam ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="exam" className="h-4 w-4 text-brand-400" />
                      امتحان
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            {/* Description */}
            <SectionCard icon="book" title="الوصف">
              <p className="whitespace-pre-line text-sm leading-8 text-ink-600">{course.description}</p>
            </SectionCard>

            {/* Lessons */}
            <SectionCard icon="layers" title={`الدروس (${course.lessons.length})`}>
              {course.lessons.length === 0 ? (
                <EmptyState compact title="لا توجد دروس مضافة بعد" icon="layers" />
              ) : (
                <ol className="divide-y divide-white/[0.06]">
                  {course.lessons.map((lesson, index) => (
                    <li key={lesson.id} className="flex items-center justify-between gap-4 py-3.5">
                      <span className="flex min-w-0 items-center gap-3">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-500/10 text-xs font-bold text-brand-400 ring-1 ring-brand-400/20">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="truncate text-sm font-medium text-ink-800">{lesson.title}</span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-xs text-ink-500">
                        <Icon name="clock" className="h-3.5 w-3.5" />
                        {lesson.duration} دقيقة
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </SectionCard>

            {/* Materials & exam info */}
            <SectionCard icon="file" title="المواد والامتحان">
              <ul className="space-y-3 text-sm text-ink-600">
                {course.materials.length > 0 ? (
                  <li className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                    <Icon name="file" className="h-4 w-4 shrink-0 text-brand-400" />
                    {course.materials.length} ملف/مواد
                  </li>
                ) : null}
                {course.exam ? (
                  <li className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                    <Icon name="exam" className="h-4 w-4 shrink-0 text-brand-400" />
                    امتحان ({course.exam.questions.length} سؤال)
                  </li>
                ) : null}
                {!course.materials.length && !course.exam ? (
                  <li className="rounded-xl border border-dashed border-white/10 px-4 py-6 text-center text-ink-400">
                    لا توجد مواد أو امتحان
                  </li>
                ) : null}
              </ul>
              <p className="mt-4 flex items-start gap-2 text-xs leading-6 text-ink-400">
                <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-brand-400/70" />
                المواد والامتحان متاحة بعد تفعيل الوصول.
              </p>
            </SectionCard>

            {/* Reviews */}
            <SectionCard icon="star" title={`التقييمات (${reviews.length})`}>
              {reviews.length === 0 ? (
                <EmptyState compact title="لا توجد تقييمات بعد" icon="star" />
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-4 py-4">
                    <span className="text-4xl font-extrabold text-gold-gradient">{avgRating.toFixed(1)}</span>
                    <div>
                      <Stars value={avgRating} />
                      <p className="mt-1 text-xs text-ink-500">{reviews.length} مراجعة</p>
                    </div>
                  </div>

                  <div className="divide-y divide-white/[0.06]">
                    {reviews.map((review) => (
                      <div key={review.id} className="py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-2.5">
                            <span className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.05] text-xs font-bold text-ink-600 ring-1 ring-white/[0.08]">
                              {(review.user.name || "مستخدم").trim().charAt(0)}
                            </span>
                            <span className="text-sm font-medium text-ink-900">
                              {review.user.name || "مستخدم"}
                            </span>
                          </span>
                          <Stars value={review.rating} />
                        </div>
                        {review.comment ? (
                          <p className="mt-2.5 text-sm leading-7 text-ink-600">{review.comment}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Sidebar - Purchase box */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-brand-200/25 bg-gradient-to-b from-[#181208] via-[#0d1015] to-[#0b0e13] p-6 shadow-card md:p-7">
              <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-brand-500/10 blur-3xl" />
              <div className="relative">
                <p className="eyebrow">الاشتراك</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-gold-gradient">{priceLabel}</span>
                  {!course.isFree ? <span className="text-xs text-ink-500">دفعة واحدة</span> : null}
                </div>

                <div className="mt-6">
                  {hasAccess?.accessGranted ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-center gap-2 rounded-xl border border-success/25 bg-success/10 p-3 text-sm font-semibold text-success">
                        <Icon name="check" className="h-4 w-4" />
                        لديك وصول
                      </div>
                      <Link
                        href={`/dashboard/courses/${course.slug}`}
                        className="btn-primary w-full"
                      >
                        ابدأ التعلم
                      </Link>
                    </div>
                  ) : isLoggedIn ? (
                    <div className="space-y-4">
                      <p className="text-center text-sm leading-7 text-ink-500">
                        {course.isFree
                          ? "الكورس مجاني — سجل دخولك للبدء"
                          : "اختر طريقة الشراء للوصول إلى الكورس"}
                      </p>
                      <Link href={`/checkout/${course.slug}`} className="btn-primary w-full">
                        {course.isFree ? "ابدأ مجانًا" : "اشترك الآن"}
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-center text-sm leading-7 text-ink-500">
                        سجّل دخولك أو أنشئ حسابًا للوصول إلى الكورس
                      </p>
                      <Link href="/login" className="btn-primary w-full">
                        تسجيل دخول
                      </Link>
                      <Link href="/register" className="btn-secondary w-full">
                        إنشاء حساب
                      </Link>
                    </div>
                  )}
                </div>

                <ul className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-6 text-sm text-ink-500">
                  <li className="flex items-center gap-2.5">
                    <Icon name="check" className="h-4 w-4 shrink-0 text-brand-400" />
                    كل الدروس ({course.lessons.length})
                  </li>
                  {course.materials.length > 0 ? (
                    <li className="flex items-center gap-2.5">
                      <Icon name="check" className="h-4 w-4 shrink-0 text-brand-400" />
                      ملفات ومواد تعليمية
                    </li>
                  ) : null}
                  {course.exam ? (
                    <li className="flex items-center gap-2.5">
                      <Icon name="check" className="h-4 w-4 shrink-0 text-brand-400" />
                      الامتحان النهائي
                    </li>
                  ) : null}
                </ul>

                <div className="mt-6 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-800">
                    <Icon name="shield" className="h-4 w-4 text-brand-400" />
                    معلومات الدفع
                  </h3>
                  {course.paymentWallet ? (
                    <p className="mt-2 text-xs leading-6 text-ink-500">
                      محفظة الدفع: <span className="font-semibold text-ink-700" dir="ltr">{course.paymentWallet}</span>
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs leading-6 text-ink-500">
                    {course.paymentInstructions ||
                      "الدفع عبر تحويل محفظة (فودافون كاش/انستاباي) ويُفعّل يدويًا من الإدارة. أرسل إثبات التحويل بعد الدفع."}
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
