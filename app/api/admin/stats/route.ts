import { NextResponse } from "next/server";
import { getAdminApiSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const admin = await getAdminApiSession();

    if (!admin || admin.mustChangePassword) {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }

    const [
      usersCount,
      coursesCount,
      pendingCoursesCount,
      approvedCoursesCount,
      rejectedCoursesCount,
      enrollmentsCount,
      activeEnrollmentsCount,
      reviewsCount,
      revenueAggregate,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.course.count({ where: { status: "PENDING" } }),
      prisma.course.count({ where: { status: "APPROVED" } }),
      prisma.course.count({ where: { status: "REJECTED" } }),
      prisma.enrollment.count(),
      prisma.enrollment.count({ where: { accessGranted: true } }),
      prisma.review.count(),
      prisma.payment.aggregate({
        where: { status: "CONFIRMED" },
        _sum: { amount: true },
      }),
    ]);

    return NextResponse.json({
      users: usersCount,
      courses: {
        total: coursesCount,
        pending: pendingCoursesCount,
        approved: approvedCoursesCount,
        rejected: rejectedCoursesCount,
      },
      enrollments: {
        total: enrollmentsCount,
        active: activeEnrollmentsCount,
      },
      reviews: reviewsCount,
      revenue: revenueAggregate._sum.amount || 0,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
