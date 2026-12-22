import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { validateCsrfToken } from "@/lib/csrf";
import { prisma } from "@/lib/prisma";
import { buildAssistantSystemPrompt, type AssistantCourse } from "@/lib/ai";

const MESSAGES_PER_HOUR = 20;
const MAX_MESSAGE_LENGTH = 2000;
const HISTORY_LIMIT = 10;

export async function POST(request: NextRequest) {
  try {
    const session = await getCurrentSession();
    if (!session?.user) {
      return NextResponse.json({ error: "يجب تسجيل الدخول لاستخدام المساعد." }, { status: 401 });
    }

    const body = await request.json().catch(() => null);
    const csrfToken = request.headers.get("x-csrf-token") || String(body?.csrfToken || "");
    if (!(await validateCsrfToken(csrfToken))) {
      return NextResponse.json({ error: "طلب غير صالح" }, { status: 403 });
    }

    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message || message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json({ error: "الرسالة مطلوبة وبحد أقصى 2000 حرف." }, { status: 400 });
    }

    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentMessages = await prisma.aiMessage.count({
      where: {
        role: "USER",
        createdAt: { gte: hourAgo },
        conversation: { userId: session.user.id },
      },
    });
    if (recentMessages >= MESSAGES_PER_HOUR) {
      return NextResponse.json(
        { error: "وصلت للحد الأقصى من الرسائل في الساعة. جرّب تاني بعد شوية." },
        { status: 429 }
      );
    }

    const requestedId = typeof body?.conversationId === "string" ? body.conversationId : null;
    let conversation = requestedId
      ? await prisma.aiConversation.findFirst({ where: { id: requestedId, userId: session.user.id } })
      : null;

    if (!conversation) {
      conversation = await prisma.aiConversation.create({
        data: { userId: session.user.id, title: message.slice(0, 80) },
      });
    }

    await prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: "USER", content: message },
    });

    const history = await prisma.aiMessage.findMany({
      where: { conversationId: conversation.id },
      orderBy: { createdAt: "desc" },
      take: HISTORY_LIMIT,
    });

    const courses = await prisma.course.findMany({
      where: { status: "APPROVED" },
      select: { title: true, slug: true, category: true, isFree: true, price: true },
      orderBy: { createdAt: "desc" },
    });

    const systemPrompt = buildAssistantSystemPrompt(courses as AssistantCourse[]);
    const apiKey = process.env.AI_API_KEY;

    let reply: string;
    if (!apiKey) {
      reply =
        "المساعد الذكي غير مفعّل حاليًا. سجّلت طلبك وسيتم تمريره إلى مالك المنصة، ويمكنك أيضًا مراسلة فريق الدعم من صفحة الدعم.";
    } else {
      const baseUrl = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/+$/, "");
      const model = process.env.AI_MODEL || "gpt-4o-mini";

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 500,
          messages: [
            { role: "system", content: systemPrompt },
            ...history.reverse().map((item) => ({
              role: item.role === "USER" ? "user" : "assistant",
              content: item.content,
            })),
          ],
        }),
      });

      if (!response.ok) {
        reply = "المساعد مش متاح دلوقتي. تم حفظ رسالتك وسيتم تمريرها إلى مالك المنصة.";
      } else {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        reply =
          typeof content === "string" && content.trim()
            ? content.trim()
            : "مش متأكد من الإجابة. همرر سؤالك لمالك المنصة.";
      }
    }

    await prisma.aiMessage.create({
      data: { conversationId: conversation.id, role: "ASSISTANT", content: reply },
    });
    await prisma.aiConversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ reply, conversationId: conversation.id });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
