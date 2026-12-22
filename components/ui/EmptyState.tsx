import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icons";

export default function EmptyState({
  title,
  description,
  icon = "book",
  action,
  compact = false,
}: {
  title: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
  compact?: boolean;
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${compact ? "py-6" : "py-12"}`}>
      <span
        className={`flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-brand-400 ${
          compact ? "h-9 w-9" : "h-12 w-12"
        }`}
      >
        <Icon name={icon} className={compact ? "h-4 w-4" : "h-6 w-6"} />
      </span>
      <p className="mt-4 text-base font-semibold text-ink-800">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-sm leading-7 text-ink-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
