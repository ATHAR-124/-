import Link from "next/link";
import Icon from "@/components/ui/Icons";

function CoursesIllustration({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 220" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="athar-hub-gold" x1="40" y1="30" x2="185" y2="190" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ecdca8" />
          <stop offset="0.5" stopColor="#d4ad45" />
          <stop offset="1" stopColor="#8a672a" />
        </linearGradient>
        <radialGradient id="athar-hub-glow" cx="0.5" cy="0.5" r="0.5">
          <stop stopColor="#d4ad45" stopOpacity="0.35" />
          <stop offset="1" stopColor="#d4ad45" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="110" cy="110" r="100" fill="url(#athar-hub-glow)" />
      <circle cx="110" cy="110" r="78" stroke="#d4ad45" strokeOpacity="0.18" strokeDasharray="4 8" />

      <rect x="42" y="52" width="136" height="112" rx="22" fill="#0d1117" stroke="url(#athar-hub-gold)" strokeWidth="2" />
      <path d="M62 132h96" stroke="#d4ad45" strokeOpacity="0.25" strokeWidth="2" strokeLinecap="round" />

      <path d="M68 116V86a4 4 0 014-4h18v38H72a4 4 0 01-4-4z" fill="#171c24" stroke="#d4ad45" strokeOpacity="0.55" strokeWidth="2" />
      <path d="M90 82h18a4 4 0 014 4v34H90V82z" fill="#11161d" stroke="#d4ad45" strokeOpacity="0.4" strokeWidth="2" />

      <circle cx="142" cy="92" r="26" fill="url(#athar-hub-gold)" />
      <path d="M137 80l16 12-16 12V80z" fill="#0b0d10" />

      <path d="M74 142h72" stroke="#d4ad45" strokeOpacity="0.3" strokeWidth="2" strokeLinecap="round" />
      <circle cx="110" cy="142" r="4" fill="#d4ad45" />
    </svg>
  );
}

export default function ExploreHub() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 pt-14">
      <div className="mb-8 max-w-2xl">
        <p className="eyebrow">استكشف المنصة</p>
        <h2 className="mt-3 text-3xl font-extrabold text-ink-900 md:text-4xl">ابدأ من المكان اللي يناسبك</h2>
        <p className="mt-3 text-ink-500">الكورسات هي البداية، وأقسام جديدة هتظهر هنا.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/courses"
          className="group relative overflow-hidden rounded-[1.75rem] border border-brand-200/20 bg-gradient-to-br from-[#1b1408] via-[#0e1116] to-[#0a0c10] p-6 shadow-card transition duration-300 hover:-translate-y-1 hover:border-brand-400/45 hover:shadow-glow md:col-span-2 lg:col-span-2 lg:p-9"
        >
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
          <div className="pointer-events-none absolute -left-20 -top-24 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl transition group-hover:bg-brand-500/15" />
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/30 bg-brand-500/[0.08] px-3 py-1 text-[11px] font-bold text-brand-300">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
                القسم الأساسي
              </span>
              <h3 className="mt-4 text-3xl font-extrabold text-ink-900">الكورسات</h3>
              <p className="mt-3 text-sm leading-7 text-ink-500">
                كل الكورسات المسجلة في مكان واحد — تصفح، اشترك، وابدأ التعلم بخطوات واضحة.
              </p>
              <span className="mt-6 inline-flex items-center gap-2 rounded-xl border border-[#f6efd6]/30 bg-gradient-to-b from-[#ecdca8] via-[#d4ad45] to-[#c2952f] px-4 py-2.5 text-sm font-bold text-[#0b0d10] shadow-[0_10px_24px_-12px_rgba(212,173,69,0.65)] transition group-hover:brightness-105">
                تصفح الكورسات
                <Icon name="chevron" className="h-4 w-4 transition group-hover:-translate-x-0.5" />
              </span>
            </div>
            <CoursesIllustration className="mx-auto h-40 w-40 shrink-0 sm:h-48 sm:w-48" />
          </div>
        </Link>

        <div className="relative flex flex-col overflow-hidden rounded-[1.75rem] border border-dashed border-white/10 bg-white/[0.015] p-6 lg:p-8">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] font-bold text-ink-400">
            قريبًا
          </span>
          <h3 className="mt-4 text-xl font-bold text-ink-700">أقسام جديدة</h3>
          <p className="mt-2 text-sm leading-7 text-ink-500">
            مساحة جاهزة لأي أقسام تانية تضيفها للمنصة لاحقًا.
          </p>
          <div className="mt-auto flex items-center gap-2 pt-8" aria-hidden="true">
            {(["spark", "layers", "globe"] as const).map((icon, index) => (
              <span
                key={icon}
                className={`grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] ${
                  index === 0 ? "text-brand-400" : "text-ink-400"
                }`}
              >
                <Icon name={icon} className="h-4 w-4" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
