import Link from "next/link";
import Icon from "./Icons";

export default function AdminPortalLink({
  className = "",
  showLabel = true,
}: {
  className?: string;
  showLabel?: boolean;
}) {
  return (
    <Link
      href="/admin/login"
      aria-label="بوابة الإدارة"
      title="بوابة الإدارة"
      className={`group inline-flex items-center gap-2 rounded-xl border border-brand-200/50 bg-white/[0.03] px-3 py-2 text-sm font-semibold text-brand-400 transition hover:border-brand-400/70 hover:bg-brand-500/10 hover:text-brand-500 ${className}`}
    >
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/20 transition group-hover:bg-brand-500/25 group-hover:text-brand-500">
        <Icon name="admin" className="h-4 w-4" />
      </span>
      {showLabel && <span>الإدارة</span>}
    </Link>
  );
}
