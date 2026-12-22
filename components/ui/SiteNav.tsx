"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminPortalLink from "./AdminPortalLink";
import BrandLogo from "./BrandLogo";
import Icon, { type IconName } from "./Icons";

const links: { href: string; label: string; icon: IconName; exact?: boolean }[] = [
  { href: "/", label: "الرئيسية", icon: "spark", exact: true },
  { href: "/courses", label: "الكورسات", icon: "book" },
  { href: "/dashboard", label: "لوحتي", icon: "play" },
  { href: "/support", label: "الدعم", icon: "mail" },
];

export default function SiteNav() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") || pathname === "/login" || pathname === "/register") return null;

  const isActive = (link: { href: string; exact?: boolean }) =>
    link.exact ? pathname === link.href : pathname.startsWith(link.href);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#07090d]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <BrandLogo size={42} />

        <nav className="hidden items-center gap-1 rounded-full border border-white/[0.06] bg-white/[0.025] p-1 md:flex">
          {links.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-500/15 text-brand-300 shadow-[inset_0_0_0_1px_rgba(212,173,69,0.25)]"
                    : "text-ink-500 hover:text-ink-800"
                }`}
              >
                <Icon name={link.icon} className="h-3.5 w-3.5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:block">
            <AdminPortalLink className="px-2.5 py-1.5" />
          </div>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-xl border border-[#f6efd6]/30 bg-gradient-to-b from-[#ecdca8] via-[#d4ad45] to-[#c2952f] px-5 py-2.5 text-sm font-bold text-[#0b0d10] shadow-[0_10px_24px_-12px_rgba(212,173,69,0.65)] transition hover:-translate-y-0.5 hover:brightness-105"
          >
            ابدأ الآن
          </Link>
        </div>
      </div>

      <div className="border-t border-white/[0.06] px-4 py-2 md:hidden">
        <div className="hide-scrollbar mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto">
          {links.map((link) => {
            const active = isActive(link);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/25"
                    : "text-ink-500 hover:text-ink-800"
                }`}
              >
                <Icon name={link.icon} className="h-3.5 w-3.5" />
                {link.label}
              </Link>
            );
          })}
          <div className="mr-auto">
            <AdminPortalLink className="px-2 py-1.5 text-xs" showLabel={false} />
          </div>
        </div>
      </div>
    </header>
  );
}
