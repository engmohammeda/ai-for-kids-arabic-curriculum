/* Isomorphic core helpers + brand/content constants (safe for client bundles). */

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const BRAND = {
  name: "قادة الذكاء",
  fullName: "برنامج قادة الذكاء للأطفال · تصميم وتطوير وتدريب م. محمد البخيتي",
  tagline: "نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس، ونتابع تقدم طفلك خطوة بخطوة",
  trainer: "محمد البخيتي",
  trainerTitle: "مهندس برمجيات ومطوّر المنصة · مدرب ومصمم المنهج",
  trainerShort: "م. محمد البخيتي",
  rightsHolder: "المهندس محمد البخيتي",
  handle: "@engmohammeda",
  phone: "+966566743293",
  phoneDisplay: "+966 56 674 3293",
  whatsappMessage: "السلام عليكم أستاذ محمد، أرغب بالاستفسار عن التدريب الخصوصي في الذكاء الاصطناعي للأطفال.",
  whatsappUrl:
    "https://wa.me/966566743293?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20%D8%A3%D8%B3%D8%AA%D8%A7%D8%B0%20%D9%85%D8%AD%D9%85%D8%AF%D8%8C%20%D8%A3%D8%B1%D8%BA%D8%A8%20%D8%A8%D8%A7%D9%84%D8%A7%D8%B3%D8%AA%D9%81%D8%B3%D8%A7%D8%B1%20%D8%B9%D9%86%20%D8%A7%D9%84%D8%AA%D8%AF%D8%B1%D9%8A%D8%A8%20%D8%A7%D9%84%D8%AE%D8%B5%D9%88%D8%B5%D9%8A%20%D9%81%D9%8A%20%D8%A7%D9%84%D8%B0%D9%83%D8%A7%D8%A1%20%D8%A7%D9%84%D8%A7%D8%B5%D8%B7%D9%86%D8%A7%D8%B9%D9%8A%20%D9%84%D9%84%D8%A3%D8%B7%D9%81%D8%A7%D9%84.",
  telUrl: "tel:+966566743293",
  repo: "https://github.com/engmohammeda/ai-for-kids-arabic-curriculum",
  github: "https://github.com/engmohammeda",
  ages: "6–13 سنة",
};

export const LEARNER_COOKIE = "qada_learner";
export const TEACHER_COOKIE = "qada_teacher";

export type UserRole = "visitor" | "student" | "teacher";
export type NavItem = { href: string; label: string; highlight?: boolean };

export const VISITOR_NAV: NavItem[] = [
  { href: "/", label: "الرئيسية" },
  { href: "/#tracks", label: "جزر التعلم" },
  { href: "/#method", label: "منهجيتنا" },
  { href: "/trainer", label: "المدرب والمطوّر" },
  { href: "/#training", label: "نظام التدريب والحجز", highlight: true },
];

export const STUDENT_NAV: NavItem[] = [
  { href: "/classroom", label: "حصصي", highlight: true },
  { href: "/quiz", label: "الاختبارات" },
  { href: "/trainer", label: "المدرب" },
];

export const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "لوحة المدرب", highlight: true },
  { href: "/foundation", label: "الجلسة التأسيسية" },
  { href: "/curriculum", label: "المنهج (50)" },
  { href: "/classroom", label: "غرفة الحصّة" },
  { href: "/quiz", label: "الاختبارات" },
  { href: "/program", label: "الخطة والأدوات" },
];

export const AVATARS = ["🚀", "🦊", "🦁", "🐼", "🦉", "🦄", "🐯", "🐙", "🤖", "🌟", "🐬", "🦖"];

export type TrainingMode = {
  id: "online" | "in-person";
  name: string;
  badge: string;
  tagline: string;
  priceNote: string;
  requiresLocation: boolean;
  cta: string;
  features: string[];
};

export const TRAINING_MODES: TrainingMode[] = [
  {
    id: "online",
    name: "التدريب عن بُعد (أونلاين)",
    badge: "مباشر عبر الإنترنت",
    tagline: "حصص خصوصية فردية ومباشرة أينما كان طفلك، بخطة مدروسة ومتابعة مستمرة",
    priceNote: "يُحدَّد السعر عند التواصل المباشر",
    requiresLocation: false,
    cta: "احجز موعدًا عن بُعد",
    features: [
      "تدريب خصوصي مباشر مع م. محمد البخيتي عبر جلسات تفاعلية",
      "متابعة خطوة بخطوة وتوثيق تقدّم الطالب داخل حسابه الخاص",
      "مناسب لجميع المدن والدول دون الحاجة للتنقل",
      "تنسيق مرن للمواعيد وفق جدول الأسرة والطفل",
    ],
  },
  {
    id: "in-person",
    name: "التدريب الحضوري",
    badge: "حسب موقع الطفل",
    tagline: "حصص خصوصية حضورية وجهًا لوجه تُنسَّق حسب موقع الطفل وتوفّر الموعد",
    priceNote: "يُحدَّد السعر حسب الموقع عند التواصل",
    requiresLocation: true,
    cta: "احجز موعدًا حضوريًا",
    features: [
      "مرافقة تعليمية مباشرة وجهًا لوجه مع م. محمد البخيتي",
      "تطبيقات عملية وأنشطة تفاعلية بإشراف مباشر",
      "حفظ تقدّم الطالب وتجاربه وملاحظاته داخل المنصة يوميًا",
      "التنسيق الكامل حول المكان والمواعيد بعد الاتصال أو الواتساب",
    ],
  },
];

export const STATS = [
  { value: 50, suffix: "", label: "حصة متدرجة في خطة مدروسة" },
  { value: 4, suffix: "", label: "جزر تعلم من الفهم إلى الإبداع" },
  { value: 14, suffix: "", label: "أداة ذكاء اصطناعي بإشراف واعٍ" },
  { value: 15, suffix: " أسبوعًا", label: "خطة منظمة بمتابعة خطوة بخطوة" },
];

export function formatDateAr(value: string | Date | null | undefined): string {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat("ar-u-nu-latn", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

export function timeAgoAr(value: string | Date | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  const seconds = Math.max(1, Math.floor((Date.now() - date.getTime()) / 1000));
  if (seconds < 60) return "الآن";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `قبل ${minutes} دقيقة`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${hours} ساعة`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `قبل ${days} يوم`;
  const months = Math.floor(days / 30);
  if (months < 12) return `قبل ${months} شهر`;
  return `قبل ${Math.floor(months / 12)} سنة`;
}
