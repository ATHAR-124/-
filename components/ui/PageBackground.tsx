"use client";

import { usePathname } from "next/navigation";

export default function PageBackground() {
  const pathname = usePathname();

  // Keyed by route so the fade-in replays whenever the user navigates.
  return <div key={pathname} className="athar-page-background" aria-hidden="true" />;
}
