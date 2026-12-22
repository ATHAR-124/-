import { requireAiAccess } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { toggleConversation } from "../actions";

export const dynamic = "force-dynamic";

export default async function AiConversationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; state?: string }>;
}) {
  await requireAiAccess();
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const state = ["flagged", "handled", "open"].includes(params.state ?? "") ? params.state : undefined;

  const conversations = await prisma.aiConversation.findMany({
    where: {
      ...(state === "flagged" ? { flagged: true } : {}),
      ...(state === "handled" ? { handled: true } : {}),
      ...(state === "open" ? { handled: false } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { messages: { some: { content: { contains: q } } } },
              { user: { email: { contains: q } } },
            ],
          }
        : {}),
    },
    include: {
      user: { select: { name: true, email: true } },
      messages: { orderBy: { createdAt: "asc" } },
    },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">محادثات AI</h1>
        <p className="mt-1 text-sm text-ink-500">كل محادثات المساعد داخل قسم الكورسات، مع الطلبات والاقتراحات</p>
      </header>

      <form className="surface flex flex-wrap items-end gap-3 p-4">
        <label className="flex-1 text-sm">
          <span className="mb-1 block text-ink-600">بحث</span>
          <input name="q" defaultValue={q} placeholder="نص المحادثة أو بريد المستخدم" className="w-full" />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-ink-600">الحالة</span>
          <select name="state" defaultValue={state ?? ""} className="min-w-36">
            <option value="">الكل</option>
            <option value="open">غير معالَج</option>
            <option value="flagged">معلَّم</option>
            <option value="handled">تمت المعالجة</option>
          </select>
        </label>
        <button className="btn-secondary">تصفية</button>
      </form>

      {conversations.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا توجد محادثات" description="لسه مفيش محادثات مطابقة." icon="spark" />
        </div>
      ) : (
        <div className="space-y-4">
          {conversations.map((conversation) => (
            <article key={conversation.id} className="surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-ink-900">{conversation.title || "محادثة بدون عنوان"}</h2>
                  <p className="mt-1 text-xs text-ink-500">
                    {conversation.user.name || conversation.user.email} •{" "}
                    {new Date(conversation.updatedAt).toLocaleString("ar-EG")}
                  </p>
                </div>
                <div className="flex gap-2">
                  {conversation.flagged ? <Badge tone="danger">معلَّم</Badge> : null}
                  <Badge tone={conversation.handled ? "success" : "warning"}>
                    {conversation.handled ? "تمت المعالجة" : "غير معالَج"}
                  </Badge>
                </div>
              </div>

              <div className="mt-4 max-h-64 space-y-2 overflow-y-auto">
                {conversation.messages.map((message) => (
                  <div
                    key={message.id}
                    className={`rounded-xl px-3 py-2 text-sm leading-7 ${
                      message.role === "USER"
                        ? "bg-white/[0.06] text-ink-700"
                        : "border border-brand-400/20 bg-brand-500/[0.08] text-ink-700"
                    }`}
                  >
                    <span className="me-2 text-[11px] font-bold text-ink-400">
                      {message.role === "USER" ? "المستخدم" : "المساعد"}
                    </span>
                    <span className="whitespace-pre-line">{message.content}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-4">
                <form action={toggleConversation}>
                  <CsrfField />
                  <input type="hidden" name="id" value={conversation.id} />
                  <input type="hidden" name="field" value="flagged" />
                  <button className="btn-secondary !px-3 !py-2 text-xs">
                    {conversation.flagged ? "إلغاء التعليم" : "تعليم المحادثة"}
                  </button>
                </form>
                <form action={toggleConversation}>
                  <CsrfField />
                  <input type="hidden" name="id" value={conversation.id} />
                  <input type="hidden" name="field" value="handled" />
                  <button className="btn-primary !px-3 !py-2 text-xs">
                    {conversation.handled ? "إعادة فتح" : "تمت المعالجة"}
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
