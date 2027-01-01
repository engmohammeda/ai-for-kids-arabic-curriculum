/* Isomorphic core helpers + brand/content constants (safe for client bundles). */

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const BRAND = {
  name: "قادة الذكاء",
  fullName: "برنامج قادة الذكاء للأطفال · بإشراف المدرب محمد البخيتي",
  tagline: "نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس، ونتابع تقدم طفلك خطوة بخطوة",
  trainer: "محمد البخيتي",
  trainerShort: "أ. محمد البخيتي",
  handle: "@engmohammeda",
  phone: "+966566743293",
  phoneDisplay: "+966 56 674 3293",
  whatsappUrl: "https://wa.me/966566743293",
  telUrl: "tel:+966566743293",
  repo: "https://github.com/engmohammeda/ai-for-kids-arabic-curriculum",
  github: "https://github.com/engmohammeda",
  currency: "ر.س",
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
  { href: "/trainer", label: "المدرب" },
  { href: "/#pricing", label: "الباقات والحجز", highlight: true },
];

export const STUDENT_NAV: NavItem[] = [
  { href: "/classroom", label: "حصصي", highlight: true },
  { href: "/quiz", label: "الاختبارات" },
  { href: "/trainer", label: "المدرب" },
];

export const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "لوحة المدرب", highlight: true },
  { href: "/curriculum", label: "المنهج (50)" },
  { href: "/classroom", label: "غرفة الحصّة" },
  { href: "/quiz", label: "الاختبارات" },
  { href: "/program", label: "الخطة والأدوات" },
];

export const AVATARS = ["🚀", "🦊", "🦁", "🐼", "🦉", "🦄", "🐯", "🐙", "🤖", "🌟", "🐬", "🦖"];

export type Plan = {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  period: string;
  tagline: string;
  badge?: string;
  highlight?: boolean;
  cta: string;
  features: string[];
};

export const PLANS: Plan[] = [
  {
    id: "foundation",
    name: "الباقة التأسيسية — انطلاقة قوية",
    price: 1290,
    period: "حصص خصوصية فردية · المساران الأول والثاني",
    tagline: "تأسيس متين في فهم الذكاء الاصطناعي وإدارة المحادثات والأوامر الذكية",
    cta: "احجز موعدًا لولدك",
    features: [
      "32 حصة خصوصية متدرجة مع المدرب محمد البخيتي",
      "تأسيس الفهم: الذكاء الحقيقي، البيانات، التدريب والهلوسات",
      "إتقان القاعدة الثلاثية للأمر الممتاز وتطبيقاتها",
      "اختباران تشخيصيان مع شرح مفصل لكل إجابة",
      "متابعة وتوثيق تقدم الطفل خطوة بخطوة",
      "تطبيق قواعد السلامة الرقمية وحماية الخصوصية",
    ],
  },
  {
    id: "full-journey",
    name: "الرحلة الكاملة — قائد الذكاء",
    price: 2190,
    oldPrice: 2690,
    period: "البرنامج الكامل · 50 حصة خصوصية عبر 15 أسبوعًا",
    tagline: "التدريب الخصوصي المتكامل عبر الجزر الأربع مع متابعة يومية ومشروع ختامي",
    badge: "الأكثر اختيارًا",
    highlight: true,
    cta: "احجز موعدًا لولدك",
    features: [
      "جميع الجزر الأربع (50 حصة خصوصية متدرجة)",
      "متابعة يومية وتوثيق تقدّم طفلك خطوة بخطوة داخل المنصة",
      "4 اختبارات مسارات + اختبار شامل مع تحليل الإجابات",
      "تطبيقات عملية للإنتاجية المدرسية والإبداع البصري والصوتي",
      "مشروع ختامي متكامل (قصة + صورة + أغنية + فيديو) يعرضه الطفل بفخر",
      "حساب خاص للطالب لحفظ حصصه التي أتمها وتجاربه وملاحظاته",
      "تقرير تقييم نهائي مفصّل لولي الأمر حول مستوى الطفل ومهاراته",
    ],
  },
  {
    id: "intensive",
    name: "المرافقة المكثفة — خطة خاصة",
    price: 3600,
    period: "مواعيد مرنة مخصصة · مقاعد محدودة جدًا",
    tagline: "رعاية تعليمية لصيقة بجدول مخصص ومراجعات أسبوعية مباشرة مع ولي الأمر",
    badge: "مقاعد محدودة",
    cta: "احجز موعدًا لولدك",
    features: [
      "كل مزايا الرحلة الكاملة (50 حصة خصوصية + المشروع الختامي)",
      "مرونة كاملة في اختيار وتعديل مواعيد الحصص الأسبوعية",
      "جلسات مراجعة إضافية وتقييم شخصي لمشاريع الطفل أولًا بأول",
      "خطة تعليمية مفصّلة حسب عمر الطفل وميوله وسرعة استيعابه",
      "تقرير متابعة أسبوعي مباشر لولي الأمر عبر الواتساب",
      "أولوية الحجز والتواصل المباشر مع المدرب محمد البخيتي",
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
