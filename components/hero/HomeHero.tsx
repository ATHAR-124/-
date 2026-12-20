"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const AtharYabqaVideo = dynamic(() => import("./AtharYabqaVideo"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#0a0e1f]" />,
});

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden bg-sand-50">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="absolute top-1/3 -right-16 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-48 w-96 rounded-full bg-brand-300/20 blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-6 px-4 py-10 md:py-16 lg:grid-cols-2 lg:gap-10 lg:py-20">
        {/* Copy (RTL first column) */}
        <div className="relative z-10 order-2 lg:order-1 text-right">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/40 bg-brand-500/[0.08] px-4 py-1.5 text-sm text-brand-400 shadow-sm backdrop-blur">
            <span className="inline-block h-2 w-2 rounded-full bg-brand-500" />
            منصة كورسات عملية للحياة اليومية
          </p>

          <h1 className="mt-6 text-5xl font-extrabold leading-[1.15] tracking-tight text-ink-900 sm:text-6xl">
            أثر
            <span className="mt-3 block text-2xl font-semibold text-brand-700 sm:text-3xl">
              تعلّم مهارة. اترك أثر.
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-ink-600">
            كورسات مسجّلة قصيرة وعملية في تطوير الذات والمهارات التي تستخدمها كل يوم —
            بالعربي، بخطوات واضحة، وبسعر عادل.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center rounded-xl bg-brand-500 px-7 py-3.5 text-base font-semibold text-[#0b0d10] shadow-glow transition hover:bg-brand-600 hover:-translate-y-0.5"
            >
              تصفّح الكورسات
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl border border-brand-300/60 bg-white/[0.04] px-7 py-3.5 text-base font-semibold text-ink-800 backdrop-blur transition hover:bg-white/[0.08] hover:-translate-y-0.5"
            >
              ابدأ مجانًا
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-8 text-sm text-ink-600">
            <div>
              <div className="text-2xl font-bold text-ink-900">5–40</div>
              <div className="mt-1">محتوى يناسب كل الأعمار</div>
            </div>
            <div className="h-12 w-px bg-brand-200/80 hidden sm:block" />
            <div>
              <div className="text-2xl font-bold text-ink-900">AR / EN</div>
              <div className="mt-1">عربي وإنجليزي</div>
            </div>
            <div className="h-12 w-px bg-brand-200/80 hidden sm:block" />
            <div>
              <div className="text-2xl font-bold text-ink-900">عملي</div>
              <div className="mt-1">مهارة تطبّقها فورًا</div>
            </div>
          </div>
        </div>

        {/* Interactive 3D video */}
        <div className="order-1 lg:order-2 relative">
          <div className="hero-3d-frame relative mx-auto aspect-square w-full max-w-[620px]">
            <div className="absolute inset-0 rounded-[2rem] bg-[#0a0e1f] shadow-[0_35px_90px_-30px_rgba(10,14,31,0.65)] ring-1 ring-[#ffb547]/30" />
            <div className="absolute inset-0 overflow-hidden rounded-[2rem]">
              <AtharYabqaVideo />
            </div>
            {/* floating badges */}
            <div className="absolute -right-2 top-10 hidden sm:block animate-float-slow">
              <div className="rounded-2xl border border-white/10 bg-[#0b0e13]/85 px-4 py-3 shadow-card backdrop-blur">
                <div className="text-xs text-ink-500">نتيجة ملموسة</div>
                <div className="mt-1 font-semibold text-ink-900">مهارة لكل يوم</div>
              </div>
            </div>
            <div className="absolute -left-2 bottom-14 hidden sm:block animate-float-slower">
              <div className="rounded-2xl border border-white/10 bg-[#0b0e13]/85 px-4 py-3 shadow-card backdrop-blur">
                <div className="text-xs text-ink-500">تعلم بوقتك</div>
                <div className="mt-1 font-semibold text-ink-900">دروس مسجّلة قصيرة</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-4">
        <div className="h-px w-full bg-gradient-to-l from-transparent via-brand-200 to-transparent" />
      </div>
    </section>
  );
}
