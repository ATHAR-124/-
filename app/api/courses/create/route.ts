import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { validateCsrfToken } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

type LessonInput = { title?: unknown; duration?: unknown; order?: unknown };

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
    const csrfToken = request.headers.get("x-csrf-token") || String(body?.csrfToken || "");
    if (!(await validateCsrfToken(csrfToken))) {
      return NextResponse.json({ error: "طلب غير صالح" }, { status: 403 });
    }

    const { title, description, price, isFree, language, coverImage, lessons } = body;

    if (!title || !description) {
      return NextResponse.json({ error: "العنوان والوصف مطلوبان" }, { status: 400 });
    }

    if (!Array.isArray(lessons) || lessons.length === 0) {
      return NextResponse.json({ error: "يجب إضافة درس واحد على الأقل" }, { status: 400 });
    }

    const parsedLessons: { title: string; duration: number; order: number }[] = [];
    for (let i = 0; i < lessons.length; i++) {
      const lesson = lessons[i] as LessonInput;
      const lessonTitle = typeof lesson?.title === "string" ? lesson.title.trim() : "";
      const duration = Number(lesson?.duration);
      if (!lessonTitle || !Number.isFinite(duration) || duration <= 0) {
        return NextResponse.json(
          { error: `بيانات الدرس رقم ${i + 1} غير صحيحة` },
          { status: 400 },
        );
      }
      parsedLessons.push({
        title: lessonTitle,
        duration: Math.round(duration),
        order: i + 1,
      });
    }

    const parsedPrice = Number.isFinite(Number(price)) && Number(price) > 0 ? Math.round(Number(price)) : 0;
    const free = Boolean(isFree) || parsedPrice === 0;

    // Generate slug. Latin titles become readable slugs; Arabic titles fall back to a safe id.
    const slugBase = String(title)
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 60);
    const slug = `${slugBase || "course"}-${Date.now()}`;

    const course = await prisma.course.create({
      data: {
        title: String(title).trim(),
        slug,
        description: String(description).trim(),
        price: free ? 0 : parsedPrice,
        isFree: free,
        language: language === "EN" ? "EN" : "AR",
        coverImage: typeof coverImage === "string" && coverImage.trim() ? coverImage.trim() : null,
        status: "PENDING",
        instructorId: session.user.id,
        lessons: {
          create: parsedLessons,
        },
      },
    });

    return NextResponse.json({ id: course.id, slug: course.slug });
  } catch (error) {
    console.error("Create course error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
