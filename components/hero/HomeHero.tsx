"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import Icon from "@/components/ui/Icons";

const AtharYabqaVideo = dynamic(() => import("./AtharYabqaVideo"), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-[#070a18]" />,
});

const highlights = [
  { value: "5–40", label: "محتوى يناسب كل الأعمار" },
  { value: "AR / EN", label: "عربي وإنجليزي" },
  { value: "عملي", label: "مهارة تطبّقها فورًا" },
];

export default function HomeHero() {
  return (
    <section className="relative overflow-hidden">
      {/* ambient background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black,transparent)]" />
        <div className="absolute -top-32 right-1/4 h-80 w-80 rounded-full bg-brand-500/[0.12] blur-3xl" />
        <div className="absolute top-1/4 -left-24 h-96 w-96 rounded-full bg-brand-300/[0.08] blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-56 w-[30rem] rounded-full bg-brand-400/[0.06] blur-3xl" />
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pb-16 pt-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-24 lg:pt-16">
        {/* Copy (RTL first column) */}
        <div className="relative z-10 order-2 text-right lg:order-1">
          <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/25 bg-brand-500/[0.07] px-4 py-1.5 text-[13px] font-medium text-brand-300 backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400/60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
            </span>
            منصة أثر للتعلّم العملي
          </p>

          <h1 className="mt-7 text-5xl font-extrabold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
            <span className="text-gold-gradient">أثر</span>
          </h1>
          <p className="mt-3 text-2xl font-bold leading-snug text-ink-800 sm:text-3xl">
            تعلّم مهارة. <span className="text-brand-400">اترك أثر.</span>
          </p>

          <p className="mt-6 max-w-xl text-base leading-8 text-ink-500 sm:text-lg">
            كورسات مسجّلة قصيرة وعملية في تطوير الذات والمهارات التي تستخدمها كل يوم — بالعربي،
            بخطوات واضحة، وبسعر عادل.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/courses" className="btn-primary">
              <Icon name="book" className="h-5 w-5" />
              تصفّح الكورسات
            </Link>
            <Link href="/register" className="btn-secondary">
              ابدأ مجانًا
              <Icon name="chevron" className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid max-w-lg grid-cols-3 gap-3">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/[0.07] bg-[#0b0e13]/60 px-4 py-3 backdrop-blur"
              >
                <div className="text-xl font-extrabold text-ink-900 sm:text-2xl" dir="auto">
                  {item.value}
                </div>
                <div className="mt-1 text-[11px] leading-5 text-ink-500 sm:text-xs">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive 3D video */}
        <div className="relative order-1 lg:order-2">
          <div className="relative mx-auto aspect-square w-full max-w-[600px]">
            <div className="pointer-events-none absolute -inset-4 rounded-[2.5rem] border border-dashed border-brand-400/15" />
            <div className="pointer-events-none absolute inset-10 rounded-full bg-brand-500/10 blur-3xl" />

            <div className="absolute inset-0 overflow-hidden rounded-[2rem] bg-[#070a18] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] ring-1 ring-brand-400/25">
              <AtharYabqaVideo />
            </div>
            <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/10" />

            {/* floating badges */}
            <div className="absolute -right-3 top-8 hidden animate-float-slow sm:block">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0b0e13]/90 px-4 py-3 shadow-card backdrop-blur">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/25">
                  <Icon name="spark" className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] text-ink-500">نتيجة ملموسة</div>
                  <div className="text-sm font-semibold text-ink-900">مهارة لكل يوم</div>
                </div>
              </div>
            </div>

            <div className="absolute -left-3 bottom-10 hidden animate-float-slower sm:block">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0b0e13]/90 px-4 py-3 shadow-card backdrop-blur">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/25">
                  <Icon name="play" className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-[11px] text-ink-500">تعلّم بوقتك</div>
                  <div className="text-sm font-semibold text-ink-900">دروس مسجّلة قصيرة</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-2">
        <div className="hairline-gold h-px w-full" />
      </div>
    </section>
  );
}
