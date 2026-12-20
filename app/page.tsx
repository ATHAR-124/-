import Link from "next/link";
import HomeHero from "@/components/hero/HomeHero";
import ExploreHub from "@/components/home/ExploreHub";
import AdminPortalLink from "@/components/ui/AdminPortalLink";
import BrandLogo from "@/components/ui/BrandLogo";
import SiteFooter from "@/components/ui/SiteFooter";

export const dynamic = "force-dynamic";

interface Course {
  id: string;
  title: string;
  price: number | null;
  isFree: boolean;
  language: string;
  instructor: string;
  rating: number;
  reviews: number;
  image: string;
}

const featuredCourses: Course[] = [
  { id: "1", title: "تطوير الذات في 30 يوم", price: 4500, isFree: false, language: "عربي", instructor: "نهاد خالد", rating: 4.8, reviews: 12, image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=500&fit=crop" },
  { id: "2", title: "فن التواصل الفعال", price: 3000, isFree: false, language: "عربي", instructor: "محمد أحمد", rating: 4.6, reviews: 8, image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800&h=500&fit=crop" },
  { id: "3", title: "مهارات إدارة الوقت", price: null, isFree: true, language: "عربي", instructor: "سارة محمد", rating: 4.9, reviews: 24, image: "https://images.unsplash.com/photo-1506784983877-45594efa4cbe?w=800&h=500&fit=crop" },
  { id: "4", title: "بداية جيدة مع الإكسل", price: null, isFree: true, language: "عربي", instructor: "اسم المدرب", rating: 4.7, reviews: 15, image: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?w=800&h=500&fit=crop" },
  { id: "5", title: "مهارات العرض التقديمي", price: null, isFree: true, language: "عربي", instructor: "اسم المدرب", rating: 4.5, reviews: 9, image: "https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&h=500&fit=crop" },
  { id: "6", title: "الصحة والعقل المتوازن", price: 6000, isFree: false, language: "عربي", instructor: "د. ناصر", rating: 4.8, reviews: 11, image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=500&fit=crop" },
];

const steps = [
  { num: "01", title: "شوف", description: "تصفح الكورسات العملية واختر ما يناسب هدفك." },
  { num: "02", title: "اشترك", description: "سجّل دخولك وابدأ المجاني أو اطلب الاشتراك في المدفوع." },
  { num: "03", title: "تعلّم", description: "شاهد الدروس، حمّل المواد، وطبّق ما تعلّمته فورًا." },
];

export default function HomePage() {
  const freeCourses = featuredCourses.filter((c) => c.isFree);

  return (
    <main dir="rtl" className="min-h-screen bg-sand-50 text-ink-900">
      <SiteNav />
      <HomeHero />
      <ExploreHub />

      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-brand-700">ابدأ من هنا</p>
            <h2 className="mt-2 text-3xl font-bold text-ink-900">كورسات مميزة</h2>
            <p className="mt-2 text-ink-500">مهارات عملية مختارة تصنع فرقًا في يومك.</p>
          </div>
          <Link href="/courses" className="hidden sm:inline-flex text-brand-700 hover:text-brand-800 font-medium">
            كل الكورسات ←
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredCourses.slice(0, 3).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14">
        <div className="mb-8">
          <p className="text-sm font-semibold text-brand-700">بلا تكلفة</p>
          <h2 className="mt-2 text-3xl font-bold text-ink-900">كورسات مجانية لتبدأ</h2>
          <p className="mt-2 text-ink-500">جرّب المنصة وتعلّم أول مهارة اليوم.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {freeCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white p-8 md:p-10 shadow-card">
          <div className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-brand-100 blur-3xl" />
          <div className="relative">
            <p className="text-sm font-semibold text-brand-700">بسيطة وواضحة</p>
            <h2 className="mt-2 text-3xl font-bold text-ink-900">كيف تستخدم المنصة</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {steps.map((step) => (
                <div key={step.num} className="relative rounded-2xl border border-white/10 bg-sand-50/70 p-6">
                  <div className="text-sm font-bold tracking-widest text-brand-500">{step.num}</div>
                  <h3 className="mt-3 text-xl font-bold text-ink-900">{step.title}</h3>
                  <p className="mt-2 leading-7 text-ink-600">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}

function SiteNav() {
  return (
    <nav className="sticky top-0 z-40 border-b border-white/10 bg-sand-50/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <BrandLogo />
        <div className="flex items-center gap-2 sm:gap-3">
          <Link href="/courses" className="px-3 py-2 text-sm font-medium text-ink-700 hover:text-brand-700">
            الكورسات
          </Link>
          <Link href="/login" className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-ink-700 hover:text-brand-700">
            دخول
          </Link>
          <div className="hidden sm:block">
            <AdminPortalLink className="px-2.5 py-1.5" />
          </div>
          <Link
            href="/register"
            className="inline-flex items-center rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-[#0b0d10] hover:bg-brand-600 transition"
          >
            ابدأ الآن
          </Link>
        </div>
      </div>
    </nav>
  );
}

function CourseCard({ course }: { course: Course }) {
  const priceDisplay = course.isFree ? "مجاني" : `${course.price?.toLocaleString("ar-EG")} جنيه`;
  return (
    <article className="card-3d group rounded-2xl border border-white/10 bg-white p-3 shadow-card">
      <div className="relative h-52 overflow-hidden rounded-xl bg-sand-100">
        <img
          src={course.image}
          alt={course.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        <span className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${course.isFree ? "bg-success/20 text-success backdrop-blur" : "bg-brand-500 text-[#0a0c10] backdrop-blur"}`}>
          {course.isFree ? "مجاني" : "مدفوع"}
        </span>
      </div>
      <div className="px-1 pb-1 pt-4">
        <h3 className="text-xl font-bold text-ink-900 leading-snug">{course.title}</h3>
        <p className="mt-2 text-sm text-ink-500">{course.instructor} • {course.language}</p>
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-ink-500">
            <span className="text-brand-500">★</span>
            <span className="font-medium text-ink-700">{course.rating}</span>
            <span>({course.reviews})</span>
          </div>
          <span className={`text-base font-bold ${course.isFree ? "text-brand-700" : "text-ink-900"}`}>{priceDisplay}</span>
        </div>
      </div>
    </article>
  );
}
