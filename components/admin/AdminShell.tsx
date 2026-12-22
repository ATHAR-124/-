"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import BrandLogo from "@/components/ui/BrandLogo";
import Icon, { type IconName } from "@/components/ui/Icons";
import LogoutButton from "./LogoutButton";
import type { AdminIdentity } from "@/lib/admin-auth";

type AdminLink = { href: string; label: string; icon: IconName; exact?: boolean };

const links: AdminLink[] = [
  { href: "/admin", label: "لوحة التحكم", icon: "dashboard", exact: true },
  { href: "/admin/courses", label: "قسم الكورسات", icon: "book" },
  { href: "/admin/users", label: "المستخدمون", icon: "users" },
  { href: "/admin/payments", label: "الدفعات", icon: "payments" },
  { href: "/admin/reviews", label: "التقييمات", icon: "star" },
  { href: "/admin/activities", label: "سجل الأنشطة", icon: "activity" },
];

export default function AdminShell({
  admin,
  children,
}: {
  admin: AdminIdentity;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isSuper = admin.role === "SUPER_ADMIN";

  const allLinks: AdminLink[] = [
    ...links,
    ...(admin.role === "SUPER_ADMIN" || admin.canViewSupport
      ? [{ href: "/admin/support", label: "الدعم", icon: "mail" as IconName }]
      : []),
    ...(admin.role === "SUPER_ADMIN" || admin.canViewAi
      ? [{ href: "/admin/ai-conversations", label: "محادثات AI", icon: "spark" as IconName }]
      : []),
    ...(isSuper ? [{ href: "/admin/admins", label: "إدارة الأدمن", icon: "shield" as IconName }] : []),
    { href: "/admin/account", label: "حسابي", icon: "settings" },
  ];

  const isActive = (link: AdminLink) =>
    link.exact ? pathname === link.href : pathname.startsWith(link.href);

  const current = [...allLinks].reverse().find(isActive);

  return (
    <div dir="rtl" className="flex min-h-screen bg-sand-50 text-ink-900">
      <aside className="hidden w-64 shrink-0 flex-col border-l border-white/[0.06] bg-sand-50 px-4 py-6 md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <BrandLogo size={40} />
          <div>
            <div className="text-lg font-bold leading-tight text-ink-900">الإدارة</div>
            <div className="text-[11px] text-brand-400/70">منصة أثر</div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {allLinks.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                  active
                    ? "bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/25"
                    : "text-ink-500 hover:bg-white/5 hover:text-ink-800"
                }`}
              >
                <Icon name={link.icon} className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/[0.07] pt-5">
          <div className="mb-3 px-2">
            <div className="truncate text-sm font-semibold text-ink-800">{admin.name || admin.email}</div>
            <div className="text-[11px] text-brand-400/70">{isSuper ? "مدير أعلى" : "مدير"}</div>
          </div>
          <Link
            href="/"
            className="mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink-500 transition hover:bg-white/5 hover:text-brand-400"
          >
            <Icon name="arrow" className="h-3.5 w-3.5 rotate-180" />
            العودة للمنصة
          </Link>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="surface-raised sticky top-0 z-30">
          <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-8">
            <div className="flex items-center gap-3 md:hidden">
              <BrandLogo size={32} />
            </div>
            <div className="hidden text-lg font-bold text-ink-900 md:block">{current?.label ?? "الإدارة"}</div>
            <Link
              href="/admin/account"
              className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-ink-500 transition hover:text-brand-300 md:hidden"
            >
              <Icon name="settings" className="h-4 w-4" />
              حسابي
            </Link>
          </div>

          <div className="border-t border-white/[0.06] px-3 py-2 md:hidden">
            <nav className="hide-scrollbar flex items-center gap-2 overflow-x-auto">
              {allLinks.map((link) => {
                const active = isActive(link);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-medium transition ${
                      active
                        ? "bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/25"
                        : "text-ink-500 hover:bg-white/5 hover:text-ink-800"
                    }`}
                  >
                    <Icon name={link.icon} className="h-3.5 w-3.5" />
                    {link.label}
                  </Link>
                );
              })}
              <div className="shrink-0 pr-1">
                <LogoutButton />
              </div>
            </nav>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>

        <footer className="border-t border-white/[0.06] px-4 py-3 text-center text-xs text-ink-400 md:hidden">
          <LogoutButton />
        </footer>
      </div>
    </div>
  );
}
