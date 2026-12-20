import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";

import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();

    if (!session?.user) {
      return NextResponse.json({ error: "غير مسجل" }, { status: 401 });
    }

    if (session.user.role !== "INSTRUCTOR" && session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "غير مصرح" }, { status: 403 });
    }

    const body = await request.json();
    const { title, description, price, isFree, language, coverImage, lessons } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "العنوان والوصف مطلوبان" }, { status: 400 });
    }

    if (!lessons || lessons.length === 0) {
      return NextResponse.json({ error: "يجب إضافة درس واحد على الأقل" }, { status: 400 });
    }

    // Generate slug
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 80) + "-" + Date.now();

    const course = await prisma.course.create({
      data: {
        title,
        slug,
        description,
        price: isFree ? 0 : (price || 0),
        isFree: isFree || price === 0,
        language: language === "EN" ? "EN" : "AR",
        coverImage: coverImage || null,
        status: "PENDING",
        instructorId: session.user.id,
        lessons: {
          create: lessons.map((l: any) => ({
            title: l.title,
            duration: l.duration,
            order: l.order,
          })),
        },
      },
    });

    return NextResponse.json({ id: course.id, slug: course.slug });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
