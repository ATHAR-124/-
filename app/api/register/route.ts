import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { validateCsrfToken } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const csrfToken = request.headers.get("x-csrf-token") || String(body.csrfToken || "");
    if (!(await validateCsrfToken(csrfToken))) {
      return NextResponse.json({ error: "طلب غير صالح" }, { status: 403 });
    }

    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password || !name) {
      return NextResponse.json({ error: "جميع الحقول مطلوبة" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "البريد الإلكتروني غير صالح" }, { status: 400 });
    }

    if (await prisma.user.findUnique({ where: { email } })) {
      return NextResponse.json({ error: "هذا البريد مستخدم بالفعل" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Public registration can never self-assign a privileged role.
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: "MEMBER",
      },
    });

    return NextResponse.json({ success: true, id: user.id });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
