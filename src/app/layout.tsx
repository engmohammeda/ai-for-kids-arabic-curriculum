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
  authors: [{ name: BRAND.trainer }],
  creator: BRAND.trainer,
  openGraph: {
    title: `${BRAND.fullName} — ${BRAND.tagline}`,
    description:
      "منهج عربي مدروس في 4 جزر تعلم، ودروس خصوصية للأطفال مع متابعة التقدم يومًا بيوم بإشراف المدرب محمد البخيتي.",
    type: "website",
    locale: "ar_AR",
    siteName: BRAND.fullName,
    images: [{ url: "/images/hero.png", width: 1200, height: 675, alt: BRAND.fullName }],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.fullName,
    description: "خطة ومنهج مدروس لتعليم الأطفال الذكاء الاصطناعي خطوة بخطوة بإشراف المدرب محمد البخيتي.",
    images: ["/images/hero.png"],
  },
  icons: {
    icon:
      "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%9A%80%3C/text%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b1f",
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
