"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import BrandLogo from "@/components/ui/BrandLogo";
import LogoutButton from "./LogoutButton";
import type { AdminIdentity } from "@/lib/admin-auth";

const links = [
  { href: "/admin", label: "لوحة التحكم", icon: "◈", exact: true },
  { href: "/admin/courses", label: "قسم الكورسات", icon: "▤" },
  { href: "/admin/users", label: "المستخدمون", icon: "◍" },
  { href: "/admin/payments", label: "الدفعات", icon: "◈" },
  { href: "/admin/reviews", label: "التقييمات", icon: "★" },
  { href: "/admin/activities", label: "سجل الأنشطة", icon: "≡" },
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

  const allLinks = [
    ...links,
    ...(isSuper ? [{ href: "/admin/admins", label: "إدارة الأدمن", icon: "⚑" }] : []),
    { href: "/admin/account", label: "حسابي", icon: "⚙" },
  ];

  return (
    <div dir="rtl" className="flex min-h-screen bg-sand-50 text-ink-900">
      <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-[#0a0c10] to-[#161b24] px-4 py-6 text-brand-400 md:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <BrandLogo size={40} />
          <div>
            <div className="text-lg font-bold leading-tight">الإدارة</div>
            <div className="text-[11px] text-brand-400/70">منصة أثر</div>
          </div>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {allLinks.map((link) => {
            const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${
                  active ? "bg-brand-500/15 text-white ring-1 ring-brand-400/30" : "text-brand-400/70 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-base text-brand-400">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="mb-3 px-2">
            <div className="truncate text-sm font-semibold text-white">{admin.name || admin.email}</div>
            <div className="text-[11px] text-brand-400/70">
              {isSuper ? "مدير أعلى" : "مدير"}
            </div>
          </div>
          <Link
            href="/"
            className="mb-3 flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-brand-400/80 transition hover:bg-white/5 hover:text-brand-300"
          >
            <span aria-hidden="true">←</span>
            العودة للمنصة
          </Link>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-white/10 bg-white px-4 py-3 md:px-8">
          <div className="md:hidden">
            <BrandLogo size={34} />
          </div>
          <div className="text-base font-bold md:text-lg">الإدارة</div>
          <Link href="/admin/account" className="text-xs text-brand-700 hover:underline md:hidden">
            حسابي
          </Link>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>

        <footer className="border-t border-white/10 px-4 py-3 text-center text-xs text-ink-400 md:hidden">
          <LogoutButton />
        </footer>
      </div>
    </div>
  );
}
