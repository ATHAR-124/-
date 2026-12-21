import Link from "next/link";
import HomeHero from "@/components/hero/HomeHero";
import ExploreHub from "@/components/home/ExploreHub";
import SiteFooter from "@/components/ui/SiteFooter";
import Icon from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

const steps = [
  {
    num: "01",
    title: "اختار",
    description: "ادخل القسم المناسب ليك وابدأ بالكورسات أو أي قسم تاني هيتضاف.",
    icon: "book" as const,
  },
  {
    num: "02",
    title: "سجّل",
    description: "أنشئ حسابك وابدأ المجاني فورًا أو اطلب الاشتراك في المحتوى المدفوع.",
    icon: "register" as const,
  },
  {
    num: "03",
    title: "تعلّم",
    description: "تابع الدروس، احفظ تقدمك، وطبّق اللي اتعلمته خطوة بخطوة.",
    icon: "spark" as const,
  },
];

export default function HomePage() {
  return (
    <main dir="rtl" className="min-h-screen bg-sand-50 text-ink-900">
      <HomeHero />
      <ExploreHub />

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.015] p-7 md:p-12">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_at_bottom_right,black,transparent_65%)]" />
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow">بسيطة وواضحة</p>
                <h2 className="mt-3 text-3xl font-extrabold text-ink-900 md:text-4xl">كيف تمشي على المنصة</h2>
              </div>
              <p className="max-w-sm text-sm leading-7 text-ink-500">
                ثلاث خطوات قصيرة تفصلك عن أول مهارة تطبّقها في يومك.
              </p>
            </div>

            <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {steps.map((step) => (
                <li
                  key={step.num}
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0b0e13]/70 p-6 transition duration-300 hover:-translate-y-1 hover:border-brand-400/35 hover:bg-[#0e1218]"
                >
                  <span className="pointer-events-none absolute left-5 top-4 text-5xl font-extrabold tracking-tight text-white/[0.05]">
                    {step.num}
                  </span>
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-b from-brand-500/20 to-brand-500/5 text-brand-400 ring-1 ring-brand-400/25">
                    <Icon name={step.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold text-ink-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-ink-500">{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-[2rem] border border-brand-200/20 bg-gradient-to-l from-[#1a1307] via-[#0d1015] to-[#0a0c10] px-6 py-10 shadow-card md:px-12 md:py-14">
          <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-brand-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-1/4 h-56 w-56 rounded-full bg-brand-400/[0.08] blur-3xl" />

          <div className="relative flex flex-col items-start gap-7 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="eyebrow">جاهز تبدأ؟</p>
              <h2 className="mt-3 text-3xl font-extrabold text-ink-900 md:text-4xl">أول خطوة بتفرق.</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-ink-500">
                أنشئ حسابك مجانًا، ادخل قسم الكورسات، واختار المهارة اللي محتاجها النهاردة.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="btn-primary">
                ابدأ مجانًا
                <Icon name="chevron" className="h-4 w-4" />
              </Link>
              <Link href="/courses" className="btn-secondary">
                تصفح الكورسات
              </Link>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
