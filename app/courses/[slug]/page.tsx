import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";


export const dynamic = "force-dynamic";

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
      <main dir="rtl" className="min-h-screen bg-sand-50 flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-ink-900 mb-4">
            الكورس غير متاح حاليًا
          </h1>
          <p className="text-ink-500 mb-6">
            هذا الكورس في انتظار مراجعة أو قد تم إغلاقه.
          </p>
          <Link
            href="/courses"
            className="inline-block px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
          >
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

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Back link */}
        <Link
          href="/courses"
          className="inline-block text-brand-600 hover:text-brand-700 mb-6"
        >
          ← الرجوع للكورسات
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2">
            {/* Cover */}
            {course.coverImage && (
              <div className="mb-6 rounded-xl overflow-hidden">
                <img
                  src={course.coverImage}
                  alt={course.title}
                  width={800}
                  height={500}
                  className="w-full object-cover"
                />
              </div>
            )}

            {/* Title and info */}
            <h1 className="text-3xl font-bold text-ink-900 mb-2">{course.title}</h1>
            <p className="text-ink-500 mb-4">
              المقدم: {course.instructor.name || "مقدم"} • اللغة: {course.language === "AR" ? "عربي" : "English"}
            </p>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-lg">⭐ {avgRating.toFixed(1)} / 5</span>
              <span>({reviews.length} مراجعة)</span>
              <span>•</span>
              <span>{course.lessons.length} درس</span>
              {course.exam && <span>• امتحان</span>}
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl shadow-card p-6 mb-6">
              <h2 className="text-xl font-bold text-ink-900 mb-3">الوصف</h2>
              <p className="text-ink-600 leading-relaxed">{course.description}</p>
            </div>

            {/* Lessons */}
            <div className="bg-white rounded-xl shadow-card p-6 mb-6">
              <h2 className="text-xl font-bold text-ink-900 mb-4">الدروس ({course.lessons.length})</h2>
              <ul className="space-y-2">
                {course.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex items-center justify-between py-2 border-b border-white/10 last:border-b-0">
                    <span className="text-ink-900">{lesson.title}</span>
                    <span className="text-sm text-ink-500">{lesson.duration} دقيقة</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Materials & exam info */}
            <div className="bg-white rounded-xl shadow-card p-6 mb-6">
              <h2 className="text-xl font-bold text-ink-900 mb-3">المواد والامتحان</h2>
              <ul className="space-y-2 text-ink-600">
                {course.materials.length > 0 && (
                  <li>📄 {course.materials.length} ملف/مواد</li>
                )}
                {course.exam && <li>📝 امتحان ({course.exam.questions.length} سؤال)</li>}
                {!course.materials.length && !course.exam && (
                  <li className="text-ink-400">لا توجد مواد أو امتحان</li>
                )}
              </ul>
              <p className="text-sm text-ink-400 mt-2">
                (المواد والامتحان متاحة بعد تفعيل الوصول)
              </p>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-xl shadow-card p-6">
              <h2 className="text-xl font-bold text-ink-900 mb-4">التقييمات ({reviews.length})</h2>
              {reviews.length === 0 ? (
                <p className="text-ink-500 text-center py-4">لا توجد تقييمات بعد</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="border-b border-white/10 last:border-b-0 pb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-ink-900">
                          {review.user.name || "مستخدم"}
                        </span>
                        <span className="text-sm text-ink-500">
                          {"⭐".repeat(review.rating)} ({review.rating}/5)
                        </span>
                      </div>
                      {review.comment && <p className="text-ink-600">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar - Purchase box */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-card p-6 sticky top-4">
              <h2 className="text-2xl font-bold text-ink-900 mb-4">
                {course.isFree ? "مجاني" : `${course.price} جنيه`}
              </h2>

              {hasAccess?.accessGranted ? (
                <div className="space-y-4">
                  <div className="p-3 bg-success/15 text-success rounded-lg text-center font-medium">
                    ✓ لديك وصول
                  </div>
                  <Link
                    href={`/dashboard/courses/${course.slug}`}
                    className="block w-full text-center px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
                  >
                    ابدأ التعلم
                  </Link>
                </div>
              ) : isLoggedIn ? (
                <div className="space-y-4">
                  <p className="text-sm text-ink-500 text-center">
                    {course.isFree
                      ? "الكورس مجاني — سجل دخولك للبدء"
                      : "اختر طريقة الشراء للوصول إلى الكورس"}
                  </p>
                  <Link
                    href={`/checkout/${course.slug}`}
                    className="block w-full text-center px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
                  >
                    {course.isFree ? "ابدأ مجانًا" : "اشترك الآن"}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-ink-500 text-center">
                    سجّل دخولك أو أنشئ حسابًا للوصول إلى الكورس
                  </p>
                  <Link
                    href="/login"
                    className="block w-full text-center px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600"
                  >
                    تسجيل دخول
                  </Link>
                  <Link
                    href="/register"
                    className="block w-full text-center px-6 py-3 border border-brand-600 text-brand-600 font-medium rounded-lg hover:bg-brand-50"
                  >
                    إنشاء حساب
                  </Link>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-white/10">
                <h3 className="font-semibold text-ink-900 mb-2">معلومات الدفع</h3>
                <p className="text-sm text-ink-500">
                  الدفع عبر تحويل محفظة (فودكاست/انستاباي) يوتيتبيد يدوياً من الأدمن.
                  أرسل إثبات التحويل بعد الدفع.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
