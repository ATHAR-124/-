import type { ReactNode } from "react";
import Link from "next/link";
import AdminPortalLink from "./AdminPortalLink";
import BrandLogo from "./BrandLogo";
import Icon, { type IconName } from "./Icons";

function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <h4 className="mb-4 flex items-center gap-2 text-sm font-bold tracking-wide text-ink-800">
      <span className="h-4 w-1 rounded-full bg-gradient-to-b from-brand-300 to-brand-500" />
      {children}
    </h4>
  );
}

function IconTile({ name }: { name: IconName }) {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.04] text-brand-400 ring-1 ring-white/[0.06] transition group-hover:bg-brand-500/15 group-hover:text-brand-300 group-hover:ring-brand-400/30">
      <Icon name={name} className="h-4 w-4" />
    </span>
  );
}

function FooterLink({
  href,
  icon,
  children,
}: {
  href: string;
  icon: IconName;
  children: ReactNode;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-2 py-1.5 text-sm text-ink-500 transition hover:border-brand-200/25 hover:bg-white/[0.03] hover:text-brand-400"
      >
        <span className="flex items-center gap-2.5">
          <IconTile name={icon} />
          {children}
        </span>
        <Icon
          name="chevron"
          className="h-4 w-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100"
        />
      </Link>
    </li>
  );
}

function ContactItem({
  href,
  icon,
  label,
  value,
}: {
  href: string;
  icon: IconName;
  label: string;
  value: string;
}) {
  return (
    <li>
      <a
        href={href}
        className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-brand-200/25 hover:bg-white/[0.03]"
      >
        <IconTile name={icon} />
        <span className="min-w-0">
          <span className="block text-[11px] font-medium text-ink-500">{label}</span>
          <span className="block truncate text-sm font-semibold text-ink-700 transition group-hover:text-brand-400" dir="ltr">
            {value}
          </span>
        </span>
      </a>
    </li>
  );
}

export default function SiteFooter() {
  return (
    <footer className="relative mt-6 overflow-hidden border-t border-brand-200/20 bg-[#07090d]/80">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-400/80 to-transparent" />
      <div className="pointer-events-none absolute -top-32 right-1/4 h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/4 h-72 w-72 rounded-full bg-brand-400/[0.06] blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 pb-8 pt-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1.1fr_1.15fr]">
          <div>
            <BrandLogo size={48} wordmarkClassName="text-2xl font-extrabold text-ink-900" />
            <p className="mt-4 max-w-sm text-sm leading-7 text-ink-500">
              منصة أثر للتعلّم العملي — كورسات مسجّلة وأقسام متنامية، تعلّم بخطوات واضحة واترك أثرًا حقيقيًا.
            </p>
            <span className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-200/25 bg-brand-500/[0.07] px-3 py-1.5 text-xs font-semibold text-brand-400">
              <Icon name="spark" className="h-3.5 w-3.5" />
              تعلّم مهارة. اترك أثر.
            </span>
          </div>

          <div>
            <SectionHeading>روابط سريعة</SectionHeading>
            <ul className="space-y-1">
              <FooterLink href="/" icon="spark">الرئيسية</FooterLink>
              <FooterLink href="/courses" icon="book">قسم الكورسات</FooterLink>
              <FooterLink href="/dashboard" icon="play">لوحة التعلم</FooterLink>
              <FooterLink href="/register" icon="register">إنشاء حساب</FooterLink>
            </ul>
          </div>

          <div>
            <SectionHeading>تواصل معنا</SectionHeading>
            <ul className="space-y-1">
              <ContactItem href="mailto:info@athar.com" icon="mail" label="البريد الإلكتروني" value="info@athar.com" />
              <ContactItem href="tel:+201234567890" icon="phone" label="الهاتف" value="+20 123 456 7890" />
            </ul>
          </div>

          <div>
            <SectionHeading>الإدارة</SectionHeading>
            <div className="rounded-2xl border border-brand-200/20 bg-white/[0.03] p-4">
              <AdminPortalLink className="w-full justify-between px-3 py-2.5" />
              <p className="mt-3 text-xs leading-6 text-ink-500">
                دخول فريق أثر لإدارة الأقسام والمحتوى والمدفوعات.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-brand-200/20 pt-5 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} أثر — كل الحقوق محفوظة</p>
          <p className="flex items-center gap-1.5">
            صُنع بعناية
            <Icon name="spark" className="h-3.5 w-3.5 text-brand-400" />
          </p>
        </div>
      </div>
    </footer>
  );
}
