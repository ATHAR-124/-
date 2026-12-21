"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import BrandLogo from "@/components/ui/BrandLogo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Only allow internal paths, never an external redirect.
  const rawCallbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const callbackUrl =
    rawCallbackUrl.startsWith("/") && !rawCallbackUrl.startsWith("//")
      ? rawCallbackUrl
      : "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.ok) {
        router.push(callbackUrl);
        router.refresh();
      } else {
        setError("البريد أو كلمة المرور غير صحيحة");
      }
    } catch (err) {
      setError("حدث خطأ أثناء الدخول. حاول مرة أخرى.");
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
          <h1 className="text-center text-2xl font-extrabold text-ink-900">دخول إلى أثر</h1>
          <p className="mt-1.5 text-center text-sm text-ink-500">كمّل تعلّمك من حيث توقفت</p>

          {error && (
            <div className="mt-5 rounded-xl border border-danger/25 bg-danger/10 p-3 text-center text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-right">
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
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "جاري الدخول..." : "دخول"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/[0.07] pt-5">
            <p className="text-center text-sm text-ink-500">
              ليس لديك حساب؟{" "}
              <Link href="/register" className="font-semibold text-brand-400 hover:text-brand-300">
                سجّل الآن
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-ink-500">جارٍ التحميل...</div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
