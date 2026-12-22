import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PageShell from "@/components/ui/PageShell";
import CourseCard from "@/components/courses/CourseCard";
import Icon from "@/components/ui/Icons";
import CourseAssistant from "@/components/ai/CourseAssistant";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const typeFilter = typeof params.type === "string" ? params.type : "";
  const langFilter = typeof params.lang === "string" ? params.lang : "";

  const where: any = { status: "APPROVED" };
  if (query) {
    where.OR = [{ title: { contains: query } }, { description: { contains: query } }];
  }
  if (typeFilter === "free") where.isFree = true;
  else if (typeFilter === "paid") where.isFree = false;
  if (langFilter) where.language = langFilter;

  const courses = await prisma.course.findMany({
    where,
    include: {
      instructor: { select: { name: true } },
      _count: { select: { reviews: true, lessons: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const items = courses.map((course) => {
    const reviewCount = course._count.reviews;
    const rating = reviewCount
      ? course.reviews.reduce((acc, review) => acc + review.rating, 0) / reviewCount
      : 0;
    return {
      title: course.title,
      slug: course.slug,
      coverImage: course.coverImage,
      isFree: course.isFree,
      price: course.price,
      language: course.language,
      instructorName: course.instructor.name,
      rating,
      reviewCount,
      lessonCount: course._count.lessons,
    };
  });

  const hasFilters = Boolean(query || typeFilter || langFilter);

  return (
    <PageShell
      eyebrow="قسم الكورسات"
      title="تصفح الكورسات"
      description="كورسات مسجلة عملية — اختار اللي يناسب هدفك وابدأ بخطوة واضحة."
    >
      <form className="relative mb-8 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] p-4 md:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-400">بحث</span>
            <div className="relative">
              <Icon
                name="search"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400"
              />
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="ابحث باسم الكورس..."
                className="w-full pr-10"
              />
            </div>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-400">النوع</span>
            <select name="type" defaultValue={typeFilter} className="w-full">
              <option value="">الكل</option>
              <option value="free">مجاني</option>
              <option value="paid">مدفوع</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-ink-400">اللغة</span>
            <select name="lang" defaultValue={langFilter} className="w-full">
              <option value="">الكل</option>
              <option value="AR">عربي</option>
              <option value="EN">English</option>
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" className="btn-primary w-full !px-4 !py-3 text-sm">
              تطبيق
            </button>
            {hasFilters ? (
              <Link
                href="/courses"
                className="inline-flex items-center rounded-xl border border-white/10 px-4 py-3 text-sm font-medium text-ink-500 transition hover:border-brand-400/40 hover:text-brand-300"
              >
                مسح
              </Link>
            ) : null}
          </div>
        </div>
      </form>

      <div className="mb-8">
        <CourseAssistant />
      </div>

      <div className="mb-5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs text-ink-500">
          <Icon name="layers" className="h-3.5 w-3.5 text-brand-400" />
          {items.length.toLocaleString("ar-EG")} كورس
          {hasFilters ? " مطابق" : " متاح"}
        </span>
        {hasFilters ? (
          <Link href="/courses" className="text-xs font-medium text-brand-400 transition hover:text-brand-300">
            عرض كل الكورسات
          </Link>
        ) : null}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-white/[0.015] px-6 py-16 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-400 ring-1 ring-brand-400/20">
            <Icon name="book" className="h-6 w-6" />
          </span>
          <p className="mt-5 text-lg font-bold text-ink-800">لا توجد كورسات مطابقة</p>
          <p className="mt-2 text-sm text-ink-500">جرّب تغيّر البحث أو امسح الفلاتر.</p>
          {hasFilters ? (
            <Link href="/courses" className="btn-secondary mt-6 !px-5 !py-2.5 text-sm">
              عرض كل الكورسات
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((course) => (
            <CourseCard key={course.slug} course={course} />
          ))}
        </div>
      )}
    </PageShell>
  );
}
