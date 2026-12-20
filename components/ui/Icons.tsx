import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "admin"
  | "mail"
  | "phone"
  | "book"
  | "login"
  | "register"
  | "chevron"
  | "spark";

const paths: Record<IconName, ReactNode> = {
  admin: (
    <>
      <path d="M12 3l7 3v5.6c0 4.4-2.9 7.5-7 9.4-4.1-1.9-7-5-7-9.4V6l7-3z" />
      <circle cx="12" cy="11" r="2.2" />
      <path d="M12 13.2v3.3" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M4 7l8 6 8-6" />
    </>
  ),
  phone: (
    <path d="M7.5 3.5l2.2 4-2 2.1a13.5 13.5 0 006.7 6.7l2.1-2 4 2.2v3a2 2 0 01-2.2 2A17.5 17.5 0 013.5 5.7a2 2 0 012-2.2h2z" />
  ),
  book: (
    <>
      <path d="M4 5.5A2.5 2.5 0 016.5 3H11v17H6.5A2.5 2.5 0 004 22V5.5z" />
      <path d="M20 5.5A2.5 2.5 0 0017.5 3H13v17h4.5A2.5 2.5 0 0120 22V5.5z" />
    </>
  ),
  login: (
    <>
      <path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4" />
      <path d="M10 16l-4-4 4-4" />
      <path d="M6 12h9" />
    </>
  ),
  register: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0111 0" />
      <path d="M18 8v6M15 11h6" />
    </>
  ),
  chevron: <path d="M15 18l-6-6 6-6" />,
  spark: (
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" />
  ),
};

export default function Icon({
  name,
  className = "h-5 w-5",
  ...props
}: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
