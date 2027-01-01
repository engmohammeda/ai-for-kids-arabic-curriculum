import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  GraduationCap,
  LibraryBig,
  HeartHandshake,
  ShieldCheck,
  BadgeCheck,
  Quote,
  CalendarDays,
  Users,
  LineChart,
  MessageCircle,
  Phone,
  CalendarCheck,
  Compass,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem, SectionHeading, TrackIcon } from "@/components/ui";
import { PUBLIC_ISLANDS } from "@/lib/site-content";
import { BRAND } from "@/lib/core";

export const metadata: Metadata = {
  title: `المدرب ${BRAND.trainer} · دروس خصوصية في الذكاء الاصطناعي للأطفال`,
  description: `تعرّف على المدرب ${BRAND.trainer}، مدرب ومصمم منهج الذكاء الاصطناعي للأطفال (6–13 سنة) عبر دروس خصوصية منظمة بخطة مدروسة ومتابعة يومية خطوة بخطوة.`,
};

const CREDENTIALS = [
  { value: "4", label: "جزر تعلم مترابطة من التأسيس إلى الإبداع" },
  { value: "50", label: "حصة تطبيقية مبنية بتسلسل مدروس" },
  { value: "يوميًا", label: "تسجيل ومتابعة تقدّم الطالب خطوة بخطوة" },
  { value: "15", label: "أسبوعًا من الخطة المنظمة للطفل" },
];

const PRINCIPLES = [
  {
    n: "01",
    title: "لا نمشي عشوائيًا أبدًا",
    desc: "كل حصة لها موضعها في الخطة، ولا ننتقل إلى مفهوم جديد قبل أن يثبت الطفل ما قبله بالتطبيق والشرح.",
  },
  {
    n: "02",
    title: "الطفل قائد… والأداة مساعد",
    desc: "نعلّم الطفل أن يقود الذكاء الاصطناعي بوعي: هو صاحب السؤال والفكرة والتقييم، والتقنية أداة في يده لا بديل عن عقله.",
  },
  {
    n: "03",
    title: "متابعة وتسجيل خطوة بخطوة",
    desc: "في كل حصة يُسجَّل تقدّم الطالب وملاحظاته وتجاربه داخل حسابه، ليطّلع ولي الأمر على تطور ابنه الحقيقي.",
  },
  {
    n: "04",
    title: "الصدق والواقعية التربوية",
    desc: "نركّز على بناء مهارة حقيقية وعقلية نقدية يراها ولي الأمر في تفكير طفله وتطبيقه اليومي، بعيدًا عن الوعود الشكلية.",
  },
  {
    n: "05",
    title: "الأمان الرقمي قبل كل شيء",
    desc: "الطفل دون 13 سنة لا ينشئ حسابات شخصية ولا يشارك بياناته الخاصة في الأدوات، ويكون التطبيق دائمًا بإشراف واعٍ.",
  },
];

const TRUST = [
  {
    icon: Users,
    title: "تدريب خصوصي فردي",
    desc: "تركيز كامل على طفلك، مع مراعاة عمره وسرعة استيعابه وميوله الشخصية في الأمثلة والأنشطة.",
  },
  {
    icon: ShieldCheck,
    title: "خصوصية الأطفال في صميم التصميم",
    desc: "حساب الطالب يضم اسمه الأول وتقدّمه وتجاربه في الحصص التي درسها فقط، دون تشتيت أو بيانات حساسة.",
  },
  {
    icon: LineChart,
    title: "الشفافية مع ولي الأمر",
    desc: "تواصل مباشر مع المدرب محمد البخيتي عبر الهاتف والواتساب لمتابعة مستوى الطالب وتنسيق مواعيده.",
  },
  {
    icon: HeartHandshake,
    title: "مخرجات عملية ملموسة",
    desc: "يخرج الطفل باختبارات منجزة، وتجارب محفوظة، ومشروع ختامي يجمع القصة والصورة والصوت والفيديو.",
  },
];

export default function TrainerPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="border-b border-ink-200 bg-white">
        <div className="container-x grid items-center gap-12 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-20">
          <Reveal className="w-full max-w-[400px] lg:max-w-none">
            <div className="overflow-hidden rounded-2xl border border-ink-200 bg-paper">
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink-900">
                <Image
                  src="/images/trainer.jpg"
                  alt={`المدرب ${BRAND.trainer} — مدرب الذكاء الاصطناعي للأطفال`}
                  fill
                  priority
                  sizes="(max-width:1024px) 90vw, 36vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="border-t border-ink-200 bg-white px-5 py-4">
                <p className="font-display text-[15.5px] font-bold text-ink-950">{BRAND.trainer}</p>
                <p className="mt-0.5 text-[12.5px] font-medium text-ink-500">
                  {BRAND.trainerTitle}
                </p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal>
              <p className="eyebrow">
                <GraduationCap size={14} /> عن المدرب
              </p>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.2] text-ink-950 sm:text-5xl">
                المدرب {BRAND.trainer}
              </h1>
              <p className="mt-3 text-balance font-display text-xl font-semibold text-brand-700 sm:text-2xl">
                خطة مدروسة، ومنهج متدرج، ومتابعة يومية لتقدّم طفلك
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 max-w-2xl text-[16px] leading-[1.9] text-ink-600">
                مهندس برمجيات ومطوّر هذه المنصة بالكامل، ومدرب متخصص في تعليم الذكاء الاصطناعي للأطفال من{" "}
                <strong className="font-bold text-ink-950">6 إلى 13 سنة</strong> عبر دروس خصوصية فردية (عن بُعد أو حضورية حسب موقع الطفل). نسير مع الطالب في{" "}
                <strong className="font-bold text-ink-950">4 جزر تعلم</strong> واضحة، ونسجّل تقدمه وتجاربه خطوة بخطوة كل يوم.
              </p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/#training" className="btn-primary btn-lg">
                  <CalendarCheck size={18} /> احجز موعدًا لولدك
                </Link>
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="تواصل عبر واتساب"
                  title="تواصل عبر واتساب"
                  className="grid h-12 w-12 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-700"
                >
                  <MessageCircle size={20} />
                </a>
                <a
                  href={BRAND.telUrl}
                  aria-label="اتصال مباشر"
                  title="اتصال مباشر"
                  className="grid h-12 w-12 place-items-center rounded-xl border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
                >
                  <Phone size={19} />
                </a>
              </div>
            </Reveal>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-ink-200 pt-5 text-[13px] font-medium text-ink-500">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={15} className="text-brand-700" /> خطة منظمة عبر 15 أسبوعًا
              </span>
              <span aria-hidden className="text-ink-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <LibraryBig size={15} className="text-brand-700" /> 50 حصة متدرجة
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Hairline KPI strip */}
      <section className="border-b border-ink-200 bg-paper">
        <div className="container-x">
          <div className="grid grid-cols-2 divide-ink-200 md:grid-cols-4 md:divide-x md:divide-x-reverse">
            {CREDENTIALS.map((c) => (
              <div key={c.label} className="px-4 py-8 md:px-8">
                <p className="font-display text-3xl font-bold text-ink-950 tnum md:text-[2.2rem]">
                  {c.value}
                </p>
                <p className="mt-1.5 text-[13px] font-medium leading-6 text-ink-500">{c.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="section-pad bg-white">
        <div className="container-narrow">
          <SectionHeading
            center={false}
            eyebrow={
              <>
                <Quote size={14} /> لماذا هذا البرنامج؟
              </>
            }
            title="نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس"
          />
          <Reveal delay={0.08}>
            <div className="mt-8 space-y-6 text-[16px] leading-[2] text-ink-600">
              <p>
                كثير من الأطفال اليوم يفتحون أدوات الذكاء الاصطناعي بلا فهم ولا توجيه، فيظنون أن الآلة تفكر كالإنسان أو يصدقون كل ما تكتبه دون تحقق. ومن هنا جاءت الحاجة إلى تدريب خصوصي منضبط يضع الطفل على الطريق الصحيح من البداية.
              </p>
              <p>
                داخل هذه المنصة يتابع المدرب{" "}
                <strong className="font-bold text-ink-950">{BRAND.trainer}</strong> كل طالب بحسابه الخاص: يفتح له حصصه بالتدريج حسب تقدمه، ويسجّل إنجازه وملاحظاته في كل جلسة، ويعزّز فهمه بتطبيقات عملية واختبارات تشخيصية واضحة.
              </p>
              <blockquote className="rounded-2xl border border-ink-200 bg-paper p-7 font-display text-[17.5px] font-semibold leading-[1.9] text-ink-950">
                «هدفي مع كل طفل أن يخرج وهو يفهم كيف يعمل الذكاء الاصطناعي، وكيف يوجّهه بأمر واضح، وكيف يتحقق من نتيجته، وأن ينجز مشروعًا حقيقيًا بيده يفخر به أمام أهله.»
              </blockquote>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Principles */}
      <section className="section-pad border-t border-ink-200 bg-paper">
        <div className="container-x">
          <SectionHeading
            eyebrow={
              <>
                <BadgeCheck size={14} /> مبادئ التدريب
              </>
            }
            title="خمس قواعد يلتزم بها المدرب في كل حصة"
          />
          <Stagger className="mt-12 divide-y divide-ink-200 border-y border-ink-200">
            {PRINCIPLES.map((p) => (
              <StaggerItem key={p.n}>
                <article className="grid gap-3 py-7 md:grid-cols-[80px_0.85fr_1.15fr] md:items-baseline md:gap-8">
                  <span className="font-display text-[13px] font-bold text-brand-700 tnum">
                    {p.n}
                  </span>
                  <h3 className="text-[19px] font-bold text-ink-950">{p.title}</h3>
                  <p className="text-[15px] leading-[1.85] text-ink-600">{p.desc}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Islands summary */}
      <section className="section-pad border-t border-ink-200 bg-white">
        <div className="container-x">
          <SectionHeading
            eyebrow={
              <>
                <Compass size={14} /> جزر التعلم الأربع
              </>
            }
            title="رحلة منظمة يمر بها طفلك مرحلةً بعد أخرى"
          />
          <Stagger className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 md:grid-cols-2">
            {PUBLIC_ISLANDS.map((c) => (
              <StaggerItem key={c.id}>
                <article className="flex h-full items-start gap-5 bg-white p-7 transition-colors hover:bg-paper">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-ink-200 bg-paper text-brand-700">
                    <TrackIcon trackNumber={c.number} size={22} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-semibold text-ink-500 tnum">
                      الجزيرة 0{c.number} · {c.lessonsCount} حصة
                    </p>
                    <h3 className="mt-1 text-[18.5px] font-bold text-ink-950">{c.title}</h3>
                    <p className="mt-2 text-[14px] leading-[1.85] text-ink-600">{c.summary}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Trust & Final CTA */}
      <section className="section-pad border-t border-ink-200 bg-paper">
        <div className="container-x">
          <SectionHeading
            eyebrow={
              <>
                <ShieldCheck size={14} /> التزامنا مع الأسرة
              </>
            }
            title="تواصل مباشر ومتابعة أمينة"
          />
          <Stagger className="mt-12 grid gap-6 sm:grid-cols-2">
            {TRUST.map((t) => (
              <StaggerItem key={t.title}>
                <article className="card flex h-full items-start gap-4 p-7">
                  <t.icon size={20} className="mt-1 shrink-0 text-brand-700" />
                  <div>
                    <h3 className="text-[17px] font-bold text-ink-950">{t.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-[1.85] text-ink-600">{t.desc}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal className="mt-16">
            <div className="rounded-2xl bg-ink-950 p-10 text-center text-white md:p-14">
              <div className="mx-auto max-w-2xl">
                <h2 className="text-balance font-display text-3xl font-bold leading-[1.3] md:text-4xl">
                  هل أنت مستعد لبدء رحلة ولدك بخطة واضحة؟
                </h2>
                <p className="mt-4 text-[15.5px] leading-[1.9] text-ink-300">
                  احجز موعدًا لولدك الآن أو تواصل مباشرة مع المدرب {BRAND.trainer} عبر الواتساب والهاتف.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Link href="/#training" className="btn-spark btn-lg">
                    <CalendarCheck size={18} /> احجز موعدًا لولدك
                  </Link>
                  <a
                    href={BRAND.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="تواصل عبر واتساب"
                    title="تواصل عبر واتساب"
                    className="grid h-12 w-12 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-500"
                  >
                    <MessageCircle size={20} />
                  </a>
                  <a
                    href={BRAND.telUrl}
                    aria-label="اتصال مباشر"
                    title="اتصال مباشر"
                    className="grid h-12 w-12 place-items-center rounded-xl border border-white/20 bg-white/[0.06] text-white transition-colors hover:bg-white/15"
                  >
                    <Phone size={19} />
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
