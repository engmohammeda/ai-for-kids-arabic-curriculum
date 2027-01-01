import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { SiteHeader, SiteFooter } from "@/components/chrome";
import { getSession } from "@/lib/content";
import { BRAND } from "@/lib/core";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: `${BRAND.fullName} | ${BRAND.tagline}`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "منصة تعليمية عربية لتعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة عبر دروس خصوصية منظمة بخطة ومنهج مدروس في 4 جزر تعلم ومتابعة خطوة بخطوة بقيادة المدرب محمد البخيتي.",
  keywords: [
    "تعليم الذكاء الاصطناعي للأطفال",
    "دروس خصوصية ذكاء اصطناعي للأطفال",
    "محمد البخيتي",
    "هندسة الأوامر للأطفال",
    "قادة الذكاء",
  ],
  authors: [{ name: BRAND.rightsHolder }],
  creator: BRAND.rightsHolder,
  publisher: BRAND.rightsHolder,
  openGraph: {
    title: `${BRAND.fullName} — ${BRAND.tagline}`,
    description:
      "منهج عربي مدروس في 4 جزر تعلم، ودروس خصوصية للأطفال مع متابعة التقدم يومًا بيوم بإشراف المدرب محمد البخيتي.",
    type: "website",
    locale: "ar_AR",
    siteName: BRAND.fullName,
    images: [{ url: "/images/hero.jpg", width: 1200, height: 900, alt: BRAND.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.fullName,
    description: "خطة ومنهج مدروس لتعليم الأطفال الذكاء الاصطناعي خطوة بخطوة بإشراف المدرب محمد البخيتي.",
    images: ["/images/hero.jpg"],
  },
  icons: {
    icon:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23090e1a'/%3E%3Cpath d='M32 14l5.2 12.8L50 32l-12.8 5.2L32 50l-5.2-12.8L14 32l12.8-5.2z' fill='%23fff'/%3E%3Ccircle cx='48' cy='16' r='5' fill='%232563eb'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#090e1a",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const session = await getSession().catch(() => ({ role: "visitor" as const, learner: null }));
  const initialLearner =
    session.role === "student"
      ? {
          id: session.learner.id,
          name: session.learner.name,
          age: session.learner.age,
          avatar: session.learner.avatar,
          unlockedLessons: session.learner.unlockedLessons,
        }
      : null;

  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&family=Readex+Pro:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <AppProviders initialRole={session.role} initialLearner={initialLearner}>
          <SiteHeader />
          <main id="main" className="min-h-screen">
            {children}
          </main>
          <SiteFooter />
        </AppProviders>
      </body>
    </html>
  );
}
