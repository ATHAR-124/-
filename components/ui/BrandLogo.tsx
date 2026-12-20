import Link from "next/link";

type BrandLogoProps = {
  href?: string;
  size?: number;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
  subtitle?: string;
};

export default function BrandLogo({
  href = "/",
  size = 40,
  showWordmark = true,
  className = "",
  wordmarkClassName = "text-xl font-extrabold text-ink-900",
  subtitle,
}: BrandLogoProps) {
  const content = (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <img
        src="/logo.jpg"
        alt="أثر"
        width={size}
        height={size}
        className="rounded-xl object-cover shadow-sm ring-1 ring-brand-100"
        style={{ width: size, height: size }}
      />
      {showWordmark && (
        <span className="leading-none">
          <span className={wordmarkClassName}>أثر</span>
          {subtitle ? <span className="block mt-1 text-xs text-ink-500">{subtitle}</span> : null}
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return <Link href={href} className="inline-flex">{content}</Link>;
}
