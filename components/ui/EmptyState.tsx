import type { ReactNode } from "react";
import Icon, { type IconName } from "./Icons";

export default function EmptyState({
  title,
  description,
  icon = "book",
  action,
}: {
  title: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-brand-400">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <p className="mt-4 text-base font-semibold text-ink-800">{title}</p>
      {description ? <p className="mt-1.5 max-w-sm text-sm leading-7 text-ink-500">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
