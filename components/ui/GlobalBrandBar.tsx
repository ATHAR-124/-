"use client";

import { usePathname } from "next/navigation";
import AdminPortalLink from "./AdminPortalLink";
import BrandLogo from "./BrandLogo";

export default function GlobalBrandBar() {
  const pathname = usePathname();

  // These pages already render their own branded header/hero.
  // The admin portal has its own RTL shell and must never expose public branding links.
  if (
    pathname === "/" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <div className="sticky top-0 z-30 border-b border-white/10 bg-sand-50/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <BrandLogo size={36} />
        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-medium text-ink-400 sm:block">
            تعلّم مهارة. اترك أثر.
          </span>
          <AdminPortalLink className="px-2.5 py-1.5" />
        </div>
      </div>
    </div>
  );
}
