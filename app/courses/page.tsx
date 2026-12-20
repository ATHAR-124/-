import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q : "";
  const typeFilter = typeof params.type === "string" ? params.type : "";
  const langFilter = typeof params.lang === "string" ? params.lang : "";

  const where: any = { status: "APPROVED" };
  if (query) {
    where.OR = [
      { title: { contains: query } },
      { description: { contains: query } },
    ];
  }
  if (typeFilter === "free") {
    where.isFree = true;
  } else if (typeFilter === "paid") {
    where.isFree = false;
  }
  if (langFilter) {
    where.language = langFilter;
  }

  const courses = await prisma.course.findMany({
    where,
    include: { instructor: true, _count: { select: { reviews: true } } },
    orderBy: { createdAt: "desc" },
  });

  // Compute ratings
  const coursesWithRatings = await Promise.all(
    courses.map(async (course) => {
      const reviews = await prisma.review.findMany({
        where: { courseId: course.id },
        select: { rating: true },
      });
      const avgRating = reviews.length
        ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
        : 0;
      return { ...course, avgRating, reviewCount: reviews.length };
    })
  );

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-ink-900 mb-6">تصفح الكورسات</h1>

        {/* Filters */}
        <form className="mb-8 p-4 bg-white rounded-xl shadow-card">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">بحث</label>
              <input
                type="text"
                name="q"
                defaultValue={query}
                placeholder="بحث عن كورس..."
                className="w-full px-3 py-2 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">النوع</label>
              <select
                name="type"
                defaultValue={typeFilter}
                className="w-full px-3 py-2 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">الكل</option>
                <option value="free">مجاني</option>
                <option value="paid">مدفوع</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-600 mb-1">اللغة</label>
              <select
                name="lang"
                defaultValue={langFilter}
                className="w-full px-3 py-2 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="">الكل</option>
                <option value="AR">عربي</option>
                <option value="EN">English</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full px-4 py-2 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600 transition-colors"
              >
                بحث/فلاتر
              </button>
            </div>
          </div>
        </form>

        {/* Courses grid */}
        {coursesWithRatings.length === 0 ? (
          <div className="text-center py-12 text-ink-500">
            لا توجد كورسات مطابقة
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {coursesWithRatings.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        )}

        {/* Stats footer */}
        <div className="mt-8 text-center text-sm text-ink-500">
          عدد الكورسات: {coursesWithRatings.length}
        </div>
      </div>
    </main>
  );
}

interface CourseCardProps {
  course: {
    id: string;
    title: string;
    slug: string;
    coverImage: string | null;
    isFree: boolean;
    price: number;
    language: string;
    instructor: { name: string | null };
    _count: { reviews: number };
    avgRating: number;
    reviewCount: number;
  };
}

function CourseCard({ course }: CourseCardProps) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group bg-white rounded-lg shadow-card p-4 hover:shadow-xl transition-shadow block"
    >
      <div className="relative h-48 mb-4">
        {course.coverImage ? (
          <img
            src={course.coverImage}
            alt={course.title}
            width={300}
            height={200}
            className="object-cover rounded-t-lg w-full h-full"
          />
        ) : (
          <div className="w-full h-full bg-brand-100 rounded-t-lg flex items-center justify-center">
            <span className="text-brand-500 text-2xl font-bold">🎓</span>
          </div>
        )}
        {course.isFree && (
          <span className="absolute top-2 left-2 bg-brand-500 text-[#0a0c10] text-xs font-bold px-2 py-1 rounded">
            مجاني
          </span>
        )}
      </div>
      <h3 className="text-xl font-medium text-ink-900 line-clamp-2">{course.title}</h3>
      <div className="flex items-center justify-between mt-3">
        <span className="text-sm text-brand-500">{course.instructor.name || "مقدم"}</span>
        <span className="text-brand-600 font-medium">
          {course.isFree ? "مجاني" : `${course.price} جنيه`}
        </span>
      </div>
      <div className="flex items-center mt-2 text-sm text-ink-500">
        <span>⭐ {course.avgRating.toFixed(1)}</span>
        <span className="mr-2">({course.reviewCount} مراجعة)</span>
        <span className="mr-2">•</span>
        <span>{course.language === "AR" ? "عربي" : "English"}</span>
      </div>
    </Link>
  );
}
