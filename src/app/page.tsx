import { HomeHero } from "@/components/home-hero";
import {
  StatsBand,
  FeaturesSection,
  LearningIslandsSection,
  MethodSection,
  TrainerTeaserSection,
  SafetyTeaserSection,
  TestimonialsSection,
  PricingSection,
  FaqSection,
  FinalCtaSection,
} from "@/components/home-sections";
import { getApprovedReviews } from "@/lib/content";
import { BRAND } from "@/lib/core";
import { PUBLIC_ISLANDS } from "@/lib/site-content";

export default async function HomePage() {
  const reviews = await getApprovedReviews();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: BRAND.fullName,
    alternateName: BRAND.name,
    description:
      "برنامج تدريبي خصوصي لتعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة بخطة ومنهج مدروس في 4 جزر تعلم ومتابعة خطوة بخطوة.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://qada-leaders.example",
    telephone: BRAND.phone,
    founder: { "@type": "Person", name: BRAND.trainer },
    audience: { "@type": "Parents", name: "أولياء أمور الأطفال من 6 إلى 13 سنة" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "جزر التعلم الأربع — قادة الذكاء",
      itemListElement: PUBLIC_ISLANDS.map((t) => ({
        "@type": "Course",
        position: t.number,
        name: t.title,
        description: t.subtitle,
        educationalLevel: "Ages 6-13",
        inLanguage: "ar",
        numberOfLessons: t.lessonsCount,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <HomeHero />
      <StatsBand />
      <FeaturesSection />
      <LearningIslandsSection />
      <MethodSection />
      <TrainerTeaserSection />
      <SafetyTeaserSection />
      <TestimonialsSection reviews={reviews} />
      <PricingSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
