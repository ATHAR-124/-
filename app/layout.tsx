import "./global.css";
import type { Metadata } from "next";
import { ReactNode } from "react";
import GlobalBrandBar from "@/components/ui/GlobalBrandBar";
import PageBackground from "@/components/ui/PageBackground";

export const metadata: Metadata = {
  title: "أثر | منصة كورسات عملية",
  description: "منصة كورسات عملية مسجّلة لمهارات الحياة اليومية وتطوير الذات",
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
};

// Typography system grounded in Athar's subject: practical self-development
// for ages 5-40, Arabic primary with English support
const fontFamily = {
  // Geometric Arabic/English type family - distinctive, not default
  sans: [
    '"Tajawal"', // Arabic - distinctive, not Segoe UI default
    '"Inter"', // English fallback
    "system-ui",
    "sans-serif",
  ],
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`
        ${fontFamily.sans.join(" ")} rtl:text-right rtl:direction-rtl antialiased
        text-foreground
      `}>
        <PageBackground />
        <GlobalBrandBar />
        {children}
      </body>
    </html>
  );
}
