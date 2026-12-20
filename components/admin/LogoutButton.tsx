"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/admin/login" })}
      className="w-full rounded-lg border border-brand-300/30 px-4 py-2 text-sm font-medium text-brand-400 transition hover:bg-white/5"
    >
      تسجيل الخروج
    </button>
  );
}
