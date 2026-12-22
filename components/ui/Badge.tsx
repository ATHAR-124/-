import type { ReactNode } from "react";

export type BadgeTone = "brand" | "success" | "warning" | "danger" | "info" | "muted";

const tones: Record<BadgeTone, string> = {
  brand: "bg-brand-500/15 text-brand-300 ring-brand-400/25",
  success: "bg-success/15 text-success ring-success/25",
  warning: "bg-warning/15 text-warning ring-warning/25",
  danger: "bg-danger/15 text-danger ring-danger/25",
  info: "bg-info/15 text-info ring-info/25",
  muted: "bg-white/5 text-ink-400 ring-white/10",
};

export default function Badge({
  tone = "muted",
  children,
  className = "",
}: {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
