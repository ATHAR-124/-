import type { ReactNode } from "react";

type PageShellProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  children: ReactNode;
  maxWidth?: "5xl" | "6xl" | "7xl";
  className?: string;
};

const widths = {
  "5xl": "max-w-5xl",
  "6xl": "max-w-6xl",
  "7xl": "max-w-7xl",
};

export default function PageShell({
  title,
  description,
  eyebrow,
  action,
  children,
  maxWidth = "7xl",
  className = "",
}: PageShellProps) {
  return (
    <main dir="rtl" className={`min-h-screen bg-sand-50 text-ink-900 ${className}`}>
      <div className={`mx-auto ${widths[maxWidth]} px-4 py-8 md:py-12`}>
        <header className="mb-9 flex flex-col gap-4 border-b border-white/[0.07] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink-900 md:text-4xl">{title}</h1>
            {description ? <p className="mt-2.5 max-w-2xl text-sm leading-7 text-ink-500">{description}</p> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
        {children}
      </div>
    </main>
  );
}
