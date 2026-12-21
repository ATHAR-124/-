"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";
import Icon from "@/components/ui/Icons";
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_35%,black,transparent)]" />
        <div className="absolute left-1/2 top-1/3 h-72 w-72 -translate-x-1/2 rounded-full bg-brand-500/10 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="rounded-[1.75rem] border border-white/[0.08] bg-[#0b0e13]/85 p-7 shadow-card backdrop-blur-xl md:p-8">
          <div className="mb-6 flex justify-center">
            <BrandLogo size={52} wordmarkClassName="text-2xl font-extrabold text-ink-900" />
          </div>
          <h1 className="text-center text-2xl font-extrabold text-ink-900">إنشاء حساب</h1>
          <p className="mt-1.5 text-center text-sm text-ink-500">ابدأ التعلّم مجانًا في دقيقة</p>

          {error && (
            <div className="mt-5 rounded-xl border border-danger/25 bg-danger/10 p-3 text-center text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-right">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink-600">
                الاسم
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full"
                placeholder="اسمك الكامل"
                required
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink-600">
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full"
                placeholder="you@example.com"
                dir="ltr"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink-600">
                كلمة المرور
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full"
                placeholder="••••••••"
                dir="ltr"
                minLength={6}
                required
              />
              <p className="mt-1.5 text-xs text-ink-400">6 أحرف على الأقل</p>
            </div>

            <p className="flex items-start gap-2 rounded-xl border border-brand-200/25 bg-brand-500/10 p-3 text-xs leading-6 text-brand-600">
              <Icon name="shield" className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              يُنشأ الحساب كعضو. ترقية المدرب تتم بعد مراجعة الإدارة.
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "جاري إنشاء الحساب..." : "إنشاء حساب"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.07] pt-5">
            <p className="text-center text-sm text-ink-500">
              لديك حساب بالفعل؟{" "}
              <Link href="/login" className="font-semibold text-brand-400 hover:text-brand-300">
                سجّل الدخول
              </Link>
            </p>
          </div>
        </div>

        <p className="mt-5 text-center">
          <Link href="/" className="text-xs text-ink-400 transition hover:text-brand-400">
            العودة إلى الصفحة الرئيسية
          </Link>
        </p>
      </div>
    </main>
  );
}
