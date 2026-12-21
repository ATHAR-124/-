import "./global.css";
import type { Metadata, Viewport } from "next";
import { ReactNode } from "react";
import SiteNav from "@/components/ui/SiteNav";
import PageBackground from "@/components/ui/PageBackground";
import ServiceWorkerRegister from "@/components/pwa/ServiceWorkerRegister";
import InstallPrompt from "@/components/pwa/InstallPrompt";

export const metadata: Metadata = {
  title: {
    default: "أثر | منصة تعلم عملية",
    template: "%s | أثر",
  },
  description:
    "منصة أثر للتعلّم العملي — كورسات مسجّلة وأقسام متنامية لمهارات الحياة اليومية وتطوير الذات — بالعربي، بخطوات واضحة، وبسعر عادل.",
  applicationName: "أثر",
  icons: {
    icon: "/logo.jpg",
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    title: "أثر",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#07090d",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&family=Inter:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#050608] font-sans text-ink-900 antialiased">
        <PageBackground />
        <SiteNav />
        {children}
        <ServiceWorkerRegister />
        <InstallPrompt />
      </body>
    </html>
  );
}
