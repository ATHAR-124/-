import { requireSupportAccess } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import CsrfField from "@/components/ui/CsrfField";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { replyTicket, setTicketStatus } from "../actions";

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

export default async function AdminSupportPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string }>;
}) {
  await requireSupportAccess();
  const params = await searchParams;
  const status = ["NEW", "IN_PROGRESS", "RESOLVED"].includes(params.status ?? "") ? params.status : undefined;
  const type = ["TECHNICAL", "PAYMENT", "COURSE", "OTHER"].includes(params.type ?? "") ? params.type : undefined;

  const tickets = await prisma.supportTicket.findMany({
    where: { ...(status ? { status: status as "NEW" | "IN_PROGRESS" | "RESOLVED" } : {}), ...(type ? { type: type as "TECHNICAL" | "PAYMENT" | "COURSE" | "OTHER" } : {}) },
    include: {
      user: { select: { name: true, email: true } },
      replies: { include: { author: { select: { name: true, email: true } } }, orderBy: { createdAt: "asc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">صندوق الدعم</h1>
        <p className="mt-1 text-sm text-ink-500">تذاكر الأعضاء وردود فريق الدعم</p>
      </header>

      <form className="surface flex flex-wrap items-end gap-3 p-4">
        <label className="text-sm">
          <span className="mb-1 block text-ink-600">الحالة</span>
          <select name="status" defaultValue={status ?? ""} className="min-w-36">
            <option value="">الكل</option>
            <option value="NEW">جديد</option>
            <option value="IN_PROGRESS">قيد المعالجة</option>
            <option value="RESOLVED">تم الحل</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-ink-600">النوع</span>
          <select name="type" defaultValue={type ?? ""} className="min-w-36">
            <option value="">الكل</option>
            <option value="TECHNICAL">مشكلة تقنية</option>
            <option value="PAYMENT">دفع</option>
            <option value="COURSE">كورس</option>
            <option value="OTHER">أخرى</option>
          </select>
        </label>
        <button className="btn-secondary">تصفية</button>
      </form>

      {tickets.length === 0 ? (
        <div className="surface">
          <EmptyState title="لا توجد تذاكر" description="لسه مفيش تذاكر دعم مطابقة." icon="mail" />
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <article key={ticket.id} className="surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-ink-900">
                    #{ticket.id.slice(-6)} — {typeLabels[ticket.type]}
                  </h2>
                  <p className="mt-1 text-xs text-ink-500">
                    {ticket.user.name || ticket.user.email} • {new Date(ticket.createdAt).toLocaleString("ar-EG")}
                  </p>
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
                  عرض الصورة المرفقة
                </a>
              ) : null}

              {ticket.replies.length > 0 && (
                <div className="mt-4 space-y-2">
                  {ticket.replies.map((reply) => (
                    <div key={reply.id} className="surface-muted p-3 text-sm">
                      <p className="text-xs text-ink-500">
                        {reply.isStaff ? "فريق الدعم" : reply.author.name || reply.author.email} •{" "}
                        {new Date(reply.createdAt).toLocaleString("ar-EG")}
                      </p>
                      <p className="mt-1 leading-7 text-ink-700">{reply.body}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-start gap-3 border-t border-white/10 pt-4">
                <form action={setTicketStatus} className="flex items-center gap-2">
                  <CsrfField />
                  <input type="hidden" name="id" value={ticket.id} />
                  <select name="status" defaultValue={ticket.status} className="!py-2 text-xs">
                    <option value="NEW">جديد</option>
                    <option value="IN_PROGRESS">قيد المعالجة</option>
                    <option value="RESOLVED">تم الحل</option>
                  </select>
                  <button className="btn-secondary !px-3 !py-2 text-xs">تحديث الحالة</button>
                </form>
                <form action={replyTicket} className="flex flex-1 items-center gap-2">
                  <CsrfField />
                  <input type="hidden" name="ticketId" value={ticket.id} />
                  <input name="body" required placeholder="رد على العضو..." className="min-w-40 flex-1 !py-2 text-sm" />
                  <button className="btn-primary !px-4 !py-2 text-xs">إرسال</button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
