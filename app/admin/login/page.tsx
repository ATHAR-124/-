"use client";

import { useState } from "react";
import { signIn, getSession, signOut } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BrandLogo from "@/components/ui/BrandLogo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result?.ok) {
        setError("البريد أو كلمة المرور غير صحيحة، أو تم تقييد المحاولات مؤقتًا");
        return;
      }

      const session = await getSession();
      const role = session?.user?.role;
      if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
        await signOut({ redirect: false });
        setError("هذا الحساب غير مسموح له بالدخول إلى الإدارة");
        return;
      }

      router.push(session?.user?.mustChangePassword ? "/admin/account" : "/admin");
      router.refresh();
    } catch {
      setError("تعذر تسجيل الدخول، حاول مرة أخرى");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main dir="rtl" className="flex min-h-screen items-center justify-center bg-sand-50 px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <BrandLogo size={64} />
          <h1 className="text-3xl font-bold text-ink-900">الإدارة</h1>
          <p className="text-sm text-ink-500">تسجيل الدخول لحساب الإدارة فقط</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-white p-6 shadow-card md:p-8"
        >
          <div>
            <label htmlFor="admin-email" className="mb-1 block text-sm font-semibold text-ink-700">
              البريد الإلكتروني
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-brand-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1 block text-sm font-semibold text-ink-700">
              كلمة المرور
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-brand-200 bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
              placeholder="••••••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-danger/10 px-4 py-3 text-sm text-danger">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? "جارٍ الدخول..." : "دخول الإدارة"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-ink-400">
          لا يوجد تسجيل حساب في بوابة الإدارة — الحسابات يُنشئها المدير الأعلى فقط.
        </p>
        <Link
          href="/"
          className="mt-4 block text-center text-xs font-semibold text-brand-400 transition hover:text-brand-300"
        >
          ← العودة إلى المنصة
        </Link>
      </div>
    </main>
  );
}
