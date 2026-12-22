import Link from "next/link";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import EmptyState from "@/components/ui/EmptyState";
import { deleteReview } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireAdmin();

  const reviews = await prisma.review.findMany({
    include: {
      user: { select: { name: true, email: true } },
      course: { select: { title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">إدارة التقييمات</h1>
        <p className="mt-1 text-sm text-ink-500">مراجعة تقييمات الأعضاء وحذف المخالف منها</p>
      </header>

      {reviews.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا توجد تقييمات" icon="star" />
        </div>
      ) : (
      <div className="surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/10 text-right text-ink-500">
              <th className="px-4 py-3">العضو</th>
              <th className="px-4 py-3">الكورس</th>
              <th className="px-4 py-3">التقييم</th>
              <th className="px-4 py-3">التعليق</th>
              <th className="px-4 py-3">إجراء</th>
            </tr>
          </thead>
          <tbody>
            {reviews.map((review) => (
              <tr key={review.id} className="border-b border-white/10 last:border-b-0">
                <td className="px-4 py-3">{review.user.name || review.user.email}</td>
                <td className="px-4 py-3">
                  <Link href={`/courses/${review.course.slug}`} className="text-brand-400 hover:underline">
                    {review.course.title}
                  </Link>
                </td>
                <td className="px-4 py-3">{"★".repeat(review.rating)} ({review.rating})</td>
                <td className="max-w-[300px] truncate px-4 py-3 text-ink-600">{review.comment || "—"}</td>
                <td className="px-4 py-3">
                  <form action={deleteReview}>
                    <CsrfField />
                    <input type="hidden" name="id" value={review.id} />
                    <button className="rounded bg-danger/15 px-2 py-1 text-xs text-danger hover:bg-danger/25">حذف</button>
                  </form>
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
