import type { ReactNode, SVGProps } from "react";

export type IconName =
  | "admin"
  | "mail"
  | "phone"
  | "book"
  | "login"
  | "register"
  | "chevron"
  | "spark"
  | "star"
  | "clock"
  | "play"
  | "check"
  | "file"
  | "exam"
  | "shield"
  | "layers"
  | "globe"
  | "search"
  | "arrow"
  | "dashboard"
  | "users"
  | "payments"
  | "activity"
  | "settings"
  | "logout"
  | "menu"
  | "install"
  | "image";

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
  star: (
    <path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6 6.9 19.3l1-5.7-4.1-4 5.7-.8L12 3.6z" />
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  play: <path d="M8 5.5v13l11-6.5-11-6.5z" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  file: (
    <>
      <path d="M7 3h7l5 5v13H7V3z" />
      <path d="M14 3v5h5" />
    </>
  ),
  exam: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="3" />
      <path d="M9 4h6v3H9z" />
      <path d="M9 13l2 2 4-4" />
    </>
  ),
  shield: (
    <path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z" />
  ),
  layers: (
    <>
      <path d="M12 4l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17" />
      <path d="M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </>
  ),
  arrow: <path d="M19 12H5M11 6l-6 6 6 6" />,
  dashboard: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20a5.5 5.5 0 0111 0" />
      <path d="M16 5.2a3.2 3.2 0 010 5.6" />
      <path d="M18 14.5a5.5 5.5 0 012.5 4.7" />
    </>
  ),
  payments: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3 10h18" />
      <path d="M7 15h4" />
    </>
  ),
  activity: (
    <>
      <path d="M3 12h4l2.5-6 4 12 2.5-6h5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H6a2 2 0 00-2 2v12a2 2 0 002 2h4" />
      <path d="M15 16l4-4-4-4" />
      <path d="M19 12H9" />
    </>
  ),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  install: (
    <>
      <path d="M12 3v11" />
      <path d="M8 10l4 4 4-4" />
      <path d="M5 19h14" />
    </>
  ),
  image: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="M4.5 17l4.6-4.6a2 2 0 012.8 0L20 20" />
    </>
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
