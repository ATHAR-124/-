import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import PageShell from "@/components/ui/PageShell";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { createTicket } from "./actions";

export const dynamic = "force-dynamic";

const typeLabels: Record<string, string> = {
  TECHNICAL: "مشكلة تقنية",
  PAYMENT: "دفع",
  COURSE: "كورس",
  OTHER: "أخرى",
};

const statusLabels: Record<string, string> = {
  NEW: "جديد",
  IN_PROGRESS: "قيد المعالجة",
  RESOLVED: "تم الحل",
};

const errors: Record<string, string> = {
  invalid: "طلب غير صالح، أعد المحاولة.",
  type: "اختر نوع التذكرة.",
  description: "الوصف لازم يكون بين 10 و 4000 حرف.",
  "image-type": "الصورة لازم تكون PNG أو JPG أو WebP.",
  "image-size": "حجم الصورة أكبر من 5 ميجابايت.",
};

export default async function SupportPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const session = await getCurrentSession();
  if (!session?.user) redirect("/login");

  const params = await searchParams;
  const tickets = await prisma.supportTicket.findMany({
    where: { userId: session.user.id },
    include: { replies: { orderBy: { createdAt: "asc" } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <PageShell
      eyebrow="الدعم"
      title="الدعم والفريق"
      description="أرسل تقريرًا عن مشكلة أو استفسار، وتابع ردود فريق أثر على تذاكرك."
      maxWidth="5xl"
    >
      {params.sent ? (
        <div className="mb-6 rounded-xl border border-success/30 bg-success/10 p-4 text-sm text-success">
          تم إرسال تذكرتك بنجاح. هتظهر ردود الفريق هنا.
        </div>
      ) : null}
      {params.error && errors[params.error] ? (
        <div className="mb-6 rounded-xl border border-danger/25 bg-danger/10 p-4 text-sm text-danger">
          {errors[params.error]}
        </div>
      ) : null}

      <form action={createTicket} className="surface space-y-4 p-5 md:p-6">
        <h2 className="text-lg font-bold text-ink-900">تذكرة جديدة</h2>
        <CsrfField />

        <label className="block text-sm">
          <span className="mb-1 block text-ink-600">نوع التقرير</span>
          <select name="type" required className="w-full">
            <option value="">اختر النوع</option>
            <option value="TECHNICAL">مشكلة تقنية</option>
            <option value="PAYMENT">مشكلة في الدفع</option>
            <option value="COURSE">استفسار عن كورس</option>
            <option value="OTHER">أخرى</option>
          </select>
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-ink-600">الوصف</span>
          <textarea name="description" required rows={5} minLength={10} maxLength={4000} className="w-full" placeholder="اشرح المشكلة بالتفصيل..." />
        </label>

        <label className="block text-sm">
          <span className="mb-1 block text-ink-600">صورة اختيارية (PNG / JPG / WebP حتى 5MB)</span>
          <input name="screenshot" type="file" accept="image/png,image/jpeg,image/webp" className="w-full" />
        </label>

        <button className="btn-primary">إرسال التذكرة</button>
      </form>

      <div className="mt-8 space-y-4">
        <h2 className="section-title">تذاكري</h2>
        {tickets.length === 0 ? (
          <div className="surface">
            <EmptyState title="لا توجد تذاكر بعد" description="أول تذكرة ترسلها هتظهر هنا مع ردود الفريق." icon="mail" />
          </div>
        ) : (
          tickets.map((ticket) => (
            <article key={ticket.id} className="surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-bold text-ink-900">
                    #{ticket.id.slice(-6)} — {typeLabels[ticket.type]}
                  </h3>
                  <p className="mt-1 text-xs text-ink-500">{new Date(ticket.createdAt).toLocaleString("ar-EG")}</p>
                </div>
                <Badge
                  tone={ticket.status === "RESOLVED" ? "success" : ticket.status === "IN_PROGRESS" ? "warning" : "brand"}
                >
                  {statusLabels[ticket.status]}
                </Badge>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-ink-700">{ticket.description}</p>
              {ticket.screenshot ? (
                <a href={ticket.screenshot} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-brand-400 hover:underline">
                  الصورة المرفقة
                </a>
              ) : null}

              {ticket.replies.length > 0 ? (
                <div className="mt-4 space-y-2">
                  {ticket.replies.map((reply) => (
                    <div key={reply.id} className="surface-muted p-3 text-sm">
                      <p className="text-xs text-ink-500">
                        {reply.isStaff ? "فريق أثر" : "أنت"} • {new Date(reply.createdAt).toLocaleString("ar-EG")}
                      </p>
                      <p className="mt-1 leading-7 text-ink-700">{reply.body}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>

      <p className="mt-8 text-center text-xs text-ink-400">
        محتاج مساعدة سريعة؟{" "}
        <Link href="/courses" className="text-brand-400 hover:underline">
          تصفح قسم الكورسات
        </Link>
      </p>
    </PageShell>
  );
}
