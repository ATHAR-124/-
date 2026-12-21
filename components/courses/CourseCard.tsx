import Link from "next/link";
import Icon from "@/components/ui/Icons";

export type CourseCardData = {
  title: string;
  slug: string;
  coverImage: string | null;
  isFree: boolean;
  price: number | null;
  language: string;
  instructorName: string | null;
  rating: number;
  reviewCount: number;
  lessonCount?: number;
};

export default function CourseCard({ course }: { course: CourseCardData }) {
  const priceLabel = course.isFree ? "مجاني" : `${(course.price ?? 0).toLocaleString("ar-EG")} جنيه`;

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#0f131a] to-[#0b0e13] shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-400/40 hover:shadow-glow"
    >
      <div className="relative h-52 overflow-hidden bg-sand-100">
        {course.coverImage ? (
          <img
            src={course.coverImage}
            alt={course.title}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
            loading="lazy"
          />
        ) : (
          <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b1408] via-[#0e1116] to-[#0a0c10]">
            <div className="bg-grid absolute inset-0 opacity-40" />
            <span className="text-gold-gradient relative text-4xl font-extrabold">أثر</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090d] via-transparent to-transparent" />
        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold backdrop-blur ${
            course.isFree
              ? "bg-[#0b0e13]/80 text-success ring-1 ring-success/30"
              : "border border-[#f6efd6]/30 bg-gradient-to-b from-[#ecdca8] to-[#c2952f] text-[#0b0d10]"
          }`}
        >
          {course.isFree ? "مجاني" : "مدفوع"}
        </span>
        <span
          className="absolute left-3 top-3 rounded-full border border-white/10 bg-[#0b0e13]/70 px-3 py-1 text-[11px] font-medium text-ink-600 backdrop-blur"
          dir="auto"
        >
          {course.language === "AR" ? "عربي" : "English"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-bold leading-snug text-ink-900 transition group-hover:text-brand-400">
          {course.title}
        </h3>

        <p className="mt-2.5 flex items-center gap-2 text-xs text-ink-500">
          <span className="truncate">{course.instructorName || "مقدم"}</span>
          {typeof course.lessonCount === "number" ? (
            <>
              <span className="h-1 w-1 shrink-0 rounded-full bg-ink-400/60" />
              <span className="flex shrink-0 items-center gap-1">
                <Icon name="clock" className="h-3.5 w-3.5" />
                {course.lessonCount} درس
              </span>
            </>
          ) : null}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/[0.06] pt-4">
          <div className="flex items-center gap-1.5 text-sm">
            <Icon name="star" className="h-4 w-4 text-brand-400" fill="currentColor" />
            <span className="font-semibold text-ink-700">{course.rating.toFixed(1)}</span>
            <span className="text-xs text-ink-400">({course.reviewCount})</span>
          </div>
          <span className={`text-lg font-extrabold ${course.isFree ? "text-brand-400" : "text-ink-900"}`}>
            {priceLabel}
          </span>
        </div>
      </div>
    </Link>
  );
}
