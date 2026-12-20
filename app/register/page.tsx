"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import { getCsrfToken } from "@/lib/client-csrf";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const csrfToken = await getCsrfToken();
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-csrf-token": csrfToken },
        body: JSON.stringify({ email, password, name }),
      });

      if (response.ok) {
        router.push("/login");
      } else {
        const data = await response.json();
        setError(data.error || "حدث خطأ في التسجيل");
      }
    } catch {
      setError("حدث خطأ في الاتصال بالخادم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-sand-50 flex items-center justify-center rtl">
      <div className="w-full max-w-md px-4 py-8">
        <div className="bg-white rounded-2xl shadow-card p-8">
          <div className="mb-6 flex justify-center">
            <BrandLogo size={48} wordmarkClassName="text-2xl font-extrabold text-ink-900" />
          </div>
          <h1 className="text-2xl font-bold text-ink-900 mb-6 text-center">
            إنشاء حساب
          </h1>

          {error && (
            <div className="bg-danger/10 text-danger rounded-lg p-3 mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-ink-600 mb-1">
                الاسم
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="اسمك الكامل"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-ink-600 mb-1">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="you@example.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-ink-600 mb-1">
                كلمة المرور
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-brand-300 rounded-lg focus:ring-2 focus:ring-brand-500 focus:outline-none"
                placeholder="••••••••"
                minLength={6}
                required
              />
              <p className="text-xs text-ink-400 mt-1">6 أحرف على الأقل</p>
            </div>

            <p className="rounded-lg border border-brand-200/40 bg-brand-500/10 p-3 text-xs text-brand-600">
              يُنشأ الحساب كعضو. ترقية المدرب تتم بعد مراجعة الإدارة.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-3 bg-brand-500 text-[#0b0d10] font-medium rounded-lg hover:bg-brand-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10">
            <p className="text-center text-sm text-ink-500">
              لديك حساب بالفعل؟{" "}
              <Link href="/login" className="text-brand-600 hover:text-brand-700 font-medium">
                سجّل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
