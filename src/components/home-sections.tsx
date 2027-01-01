"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck,
  Target,
  LineChart,
  HeartHandshake,
  LibraryBig,
  ClipboardCheck,
  Check,
  ArrowLeft,
  FlaskConical,
  BadgeCheck,
  Quote,
  CalendarCheck,
  MessageCircle,
  Phone,
  Users,
  Compass,
  CircleHelp,
} from "lucide-react";
import {
  Reveal,
  Stagger,
  StaggerItem,
  SectionHeading,
  Stars,
  Accordion,
  CountUp,
  TrackIcon,
} from "@/components/ui";
import { useEnroll } from "@/components/providers";
import { TRAINING_MODES, STATS, BRAND, cn } from "@/lib/core";
import { PUBLIC_ISLANDS, SAFETY_RULES, FAQS, METHOD_STEPS } from "@/lib/site-content";
import type { Review } from "@/lib/content";

/* -------------------------------- Stats band ------------------------------- */

export function StatsBand() {
  return (
    <section className="border-y border-ink-200 bg-paper">
      <div className="container-x">
        <div className="grid grid-cols-2 divide-ink-200 md:grid-cols-4 md:divide-x md:divide-x-reverse">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col items-start gap-1 px-4 py-8 md:px-8">
              <CountUp
                to={s.value}
                suffix={s.suffix}
                className="font-display text-3xl font-bold tracking-[-0.02em] text-ink-950 tnum md:text-[2.35rem]"
              />
              <p className="text-[13px] font-medium leading-6 text-ink-500">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Features --------------------------------- */

const CAPABILITIES = [
  {
    n: "01",
    icon: LibraryBig,
    title: "منهج متسلسل لا عشوائي",
    desc: "لا نقفز بين المواضيع؛ نبدأ بفهم الذكاء الاصطناعي ثم المحادثة الذكية فالإنتاجية المدرسية وأخيرًا الإبداع.",
  },
  {
    n: "02",
    icon: LineChart,
    title: "تسجيل يومي للتقدم",
    desc: "في كل حصة نسجّل ما تعلّمه طفلك، وما طبّقه بيده، وما أنجزه في اختباراته ليظهر تطوّره يومًا بيوم.",
  },
  {
    n: "03",
    icon: Users,
    title: "حصص خصوصية فردية",
    desc: "جلسات مخصصة لعمر طفلك وسرعة استيعابه وميوله، يقودها المدرب محمد البخيتي بنفسه.",
  },
  {
    n: "04",
    icon: FlaskConical,
    title: "تعلّم بالتجربة والتطبيق",
    desc: "داخل حسابه يرى الطالب حصصه التي درسها وتجاربها وأنشطتها العملية بدل الحفظ المجرد.",
  },
  {
    n: "05",
    icon: ClipboardCheck,
    title: "اختبارات تشخيصية واضحة",
    desc: "أسئلة تقيس الفهم الحقيقي مع شرح لكل إجابة لتثبيت المفاهيم ومعالجة أي فكرة خاطئة مبكرًا.",
  },
  {
    n: "06",
    icon: ShieldCheck,
    title: "أمان وخصوصية الأطفال أولًا",
    desc: "لا حسابات للطفل في أدوات خارجية دون إشراف، وقواعد صارمة تحمي بياناته وصوره ووقته.",
  },
];

export function FeaturesSection() {
  return (
    <section className="section-pad bg-white">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-16">
          {/* Editorial dark anchor card */}
          <Reveal className="lg:sticky lg:top-24">
            <div className="rounded-2xl bg-ink-950 p-8 text-white sm:p-10">
              <p className="eyebrow-dark">
                <Target size={14} /> لماذا يطمئن ولي الأمر؟
              </p>
              <h2 className="mt-5 text-balance font-display text-[1.75rem] font-bold leading-[1.35] sm:text-[2.1rem]">
                نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس، ونتابع تقدّم طفلك ونسجّله خطوة بخطوة كل يوم
              </h2>
              <p className="mt-5 text-[15px] leading-[1.9] text-ink-300">
                كل خطوة في رحلة طفلك محسوبة وموثّقة: يعرف ولي الأمر أين وصل ابنه، وماذا أتقن، وما مشروعه القادم — بدون حشو ولا وعود شكلية.
              </p>
              <div className="mt-8 border-t border-white/10 pt-6 text-[13.5px] font-medium text-ink-300">
                إشراف مباشر · <span className="font-bold text-white">{BRAND.trainer}</span>
              </div>
            </div>
          </Reveal>

          {/* Clean hairline editorial grid */}
          <div className="grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 sm:grid-cols-2">
            {CAPABILITIES.map((item) => (
              <article key={item.n} className="bg-white p-7 transition-colors hover:bg-paper">
                <div className="flex items-center justify-between text-ink-400">
                  <item.icon size={20} className="text-brand-700" />
                  <span className="font-display text-[12px] font-semibold tnum">{item.n}</span>
                </div>
                <h3 className="mt-5 text-[17.5px] font-bold text-ink-950">{item.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.85] text-ink-600">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ----------------------------- Learning Islands ---------------------------- */

export function LearningIslandsSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="tracks" className="section-pad scroll-mt-20 border-t border-ink-200 bg-paper">
      <div className="container-x">
        <SectionHeading
          eyebrow={
            <>
              <Compass size={14} /> جزر التعلم الأربع
            </>
          }
          title={
            <>
              ماذا سيتعلّم طفلك؟ <span className="text-brand-700">أربع جزر من الفهم إلى الإبداع</span>
            </>
          }
          description="صُممت الدورة على هيئة أربع جزر مترابطة؛ تنتقل بطفلك من فهم الذكاء الاصطناعي بوعي إلى إتقان الحوار معه ثم توظيفه في دراسته وإبداعه."
        />
        <Stagger className="mt-14 grid gap-6 md:grid-cols-2">
          {PUBLIC_ISLANDS.map((island) => (
            <StaggerItem key={island.id}>
              <article className="card card-hover group flex h-full flex-col overflow-hidden">
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-ink-900">
                  <Image
                    src={island.image}
                    alt={island.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/25 to-transparent" />
                  <div className="absolute inset-x-6 bottom-5 flex items-end justify-between gap-4 text-white">
                    <div>
                      <p className="text-[12px] font-semibold text-white/80 tnum">
                        الجزيرة 0{island.number} · {island.lessonsCount} حصة متدرجة
                      </p>
                      <h3 className="mt-1 font-display text-xl font-bold leading-snug">
                        {island.title}
                      </h3>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm">
                      <TrackIcon trackNumber={island.number} size={20} />
                    </span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <p className="text-[14.5px] leading-[1.85] text-ink-600">{island.summary}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-ink-200 pt-5">
                    {island.outcomes.map((o) => (
                      <li
                        key={o}
                        className="flex items-start gap-2.5 text-[14px] font-medium leading-6 text-ink-800"
                      >
                        <Check size={16} strokeWidth={2.5} className="mt-1 shrink-0 text-brand-700" />
                        <span>{o}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex items-center justify-between border-t border-ink-100 pt-5">
                    <span className="text-[13px] font-medium text-ink-500">{island.subtitle}</span>
                    <button
                      type="button"
                      onClick={() => openEnroll("online")}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-brand-700 transition-colors hover:text-brand-800"
                    >
                      احجز موعدًا لولدك <ArrowLeft size={15} />
                    </button>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* --------------------------------- Method ---------------------------------- */

const STUDENT_EXPERIENCE = [
  {
    n: "01",
    title: "حصصه المفتوحة فقط",
    desc: "لا يتشتت الطفل بكل المنهج؛ تظهر له فقط الحصص التي درسها أو فتحها له المدرب.",
  },
  {
    n: "02",
    title: "تجارب وأنشطة عملية",
    desc: "تطبيقات تفاعلية وأنشطة يدوية وعقلية مخصصة لعمره داخل كل حصة.",
  },
  {
    n: "03",
    title: "أوامر تطبيقية بإشراف",
    desc: "نماذج أوامر يجرّبها الطفل تحت إشراف المدرب وولي الأمر ليتعلم القيادة العملية.",
  },
  {
    n: "04",
    title: "دفتر ملاحظات وتقدم محفوظ",
    desc: "يحفظ الطفل إجاباته وملاحظاته في حسابه وتُسجَّل خطوات تقدمه يومًا بيوم.",
  },
  {
    n: "05",
    title: "اختبارات تشخيصية بالشرح",
    desc: "أسئلة تقيس استيعابه لكل جزيرة تعلم مع شرح مبسط يثبت الفهم.",
  },
  {
    n: "06",
    title: "مشروع ختامي متكامل",
    desc: "في ختام الرحلة يبني قصة وصورًا وأغنية وفيديو يعرضها أمام أسرته بفخر.",
  },
];

export function MethodSection() {
  return (
    <section id="method" className="section-pad scroll-mt-20 border-t border-ink-200 bg-white">
      <div className="container-x">
        <SectionHeading
          eyebrow={
            <>
              <BadgeCheck size={14} /> آلية المتابعة
            </>
          }
          title={
            <>
              أربع خطوات منظمة… <span className="text-brand-700">تضمن تقدمًا حقيقيًا</span>
            </>
          }
          description="كل عضو في المنصة يظهر له ما يناسبه فقط: المدرب يقود المنهج ويتابع، والطالب يرى حصصه التي تعلّمها وتجاربها واختباراتها."
        />

        {/* 4-step editorial timeline */}
        <Stagger className="mt-14 grid divide-y divide-ink-200 border-y border-ink-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-x-reverse">
          {METHOD_STEPS.map((step) => (
            <StaggerItem key={step.n}>
              <div className="flex h-full flex-col gap-4 py-8 sm:px-6 lg:first:ps-0 lg:last:pe-0">
                <span className="font-display text-[13px] font-bold text-brand-700 tnum">
                  الخطوة {step.n}
                </span>
                <h3 className="text-[18px] font-bold text-ink-950">{step.title}</h3>
                <p className="text-[14.5px] leading-[1.85] text-ink-600">{step.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Student portal summary panel */}
        <Reveal className="mt-14">
          <div className="overflow-hidden rounded-2xl bg-ink-950 p-8 text-white md:p-12">
            <div className="flex flex-col items-start justify-between gap-5 border-b border-white/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="eyebrow-dark">تجربة الطالب</p>
                <h3 className="mt-2 font-display text-2xl font-bold md:text-[1.85rem]">
                  ماذا يجد الطالب داخل حسابه الخاص؟
                </h3>
              </div>
              <Link href="/login" className="btn-spark btn-sm">
                دخول الأعضاء <ArrowLeft size={15} />
              </Link>
            </div>
            <div className="mt-8 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {STUDENT_EXPERIENCE.map((a) => (
                <div key={a.n} className="space-y-1.5">
                  <p className="font-display text-[12px] font-semibold text-brand-400 tnum">
                    {a.n}
                  </p>
                  <p className="text-[15.5px] font-bold text-white">{a.title}</p>
                  <p className="text-[13.5px] leading-[1.8] text-ink-300">{a.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ------------------------------ Trainer section ---------------------------- */

export function TrainerTeaserSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="trainer" className="section-pad scroll-mt-20 border-t border-ink-200 bg-paper">
      <div className="container-x">
        <div className="grid items-stretch gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
          {/* Portrait column — clean, zero floating overlays */}
          <div className="flex flex-col overflow-hidden rounded-2xl border border-ink-200 bg-white">
            <div className="relative min-h-[380px] flex-1 bg-ink-900">
              <Image
                src="/images/trainer.jpg"
                alt={`المدرب ${BRAND.trainer} — تعليم الذكاء الاصطناعي للأطفال`}
                fill
                sizes="(max-width:1024px) 100vw, 38vw"
                className="object-cover object-top"
              />
            </div>
            <div className="border-t border-ink-200 px-6 py-4">
              <p className="font-display text-[16px] font-bold text-ink-950">{BRAND.trainer}</p>
              <p className="mt-0.5 text-[13px] font-medium text-ink-500">
                {BRAND.trainerTitle}
              </p>
            </div>
          </div>

          {/* Bio column */}
          <div className="flex flex-col justify-center">
            <Reveal>
              <p className="eyebrow">
                <Quote size={14} /> عن المدرب
              </p>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="mt-4 text-balance font-display text-3xl font-bold leading-[1.3] text-ink-950 sm:text-[2.35rem]">
                المدرب {BRAND.trainer} — مرافقة شخصية لصناعة جيل يفهم ويقود
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-[15.5px] leading-[1.9] text-ink-600">
                مهندس برمجيات ومطوّر هذه المنصة بالكامل، ومصمم المنهج العربي المتخصص في تعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة، ومقدّم دروس خصوصية فردية (عن بُعد أو حضورية حسب موقع الطفل) بخطة واضحة يُسجَّل فيها تقدمه يوميًا خطوة بخطوة.
              </p>
            </Reveal>

            <div className="mt-8 grid divide-y divide-ink-200 border-y border-ink-200 sm:grid-cols-2 sm:divide-y-0">
              {[
                { icon: LibraryBig, t: "منهج متدرج مدروس", d: "أربع جزر متكاملة من التأسيس حتى المشروع" },
                { icon: LineChart, t: "تسجيل يومي للتقدم", d: "متابعة كل حصة وملاحظات تطور الطالب" },
                { icon: HeartHandshake, t: "تدريب خصوصي فردي", d: "اهتمام كامل بسرعة استيعاب ابنك وعمره" },
                { icon: ShieldCheck, t: "التزام بالصدق والأمان", d: "مهارة حقيقية وأمان رقمي دون وعود وهمية" },
              ].map((c, idx) => (
                <div
                  key={c.t}
                  className={cn(
                    "flex items-start gap-3 py-4 sm:pe-6",
                    idx >= 2 && "sm:border-t sm:border-ink-200",
                  )}
                >
                  <c.icon size={18} className="mt-1 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-[14.5px] font-bold text-ink-950">{c.t}</p>
                    <p className="mt-0.5 text-[13px] leading-6 text-ink-500">{c.d}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct contact row */}
            <div className="mt-8 flex items-center justify-between gap-4">
              <p className="text-[13.5px] font-semibold text-ink-700">
                التواصل المباشر مع المدرب {BRAND.trainer}
              </p>
              <div className="flex items-center gap-2.5">
                <a
                  href={BRAND.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="تواصل عبر واتساب"
                  title="تواصل عبر واتساب"
                  className="grid h-10 w-10 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-700"
                >
                  <MessageCircle size={18} />
                </a>
                <a
                  href={BRAND.telUrl}
                  aria-label="اتصال مباشر"
                  title="اتصال مباشر"
                  className="grid h-10 w-10 place-items-center rounded-xl border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
                >
                  <Phone size={17} />
                </a>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3 border-t border-ink-200 pt-7">
              <button
                type="button"
                onClick={() => openEnroll("online")}
                className="btn-primary btn-lg"
              >
                <CalendarCheck size={18} /> احجز موعدًا لولدك
              </button>
              <Link href="/trainer" className="btn-outline btn-lg">
                المزيد عن المدرب <ArrowLeft size={16} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Safety ----------------------------------- */

export function SafetyTeaserSection() {
  return (
    <section className="section-pad border-t border-ink-200 bg-white">
      <div className="container-x">
        <div className="grid gap-12 lg:grid-cols-[0.88fr_1.12fr] lg:items-start lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow">
                <ShieldCheck size={14} /> السلامة الرقمية
              </p>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 className="mt-4 text-balance font-display text-3xl font-bold leading-[1.3] text-ink-950 sm:text-[2.3rem]">
                حرية الإبداع… داخل <span className="text-brand-700">حدود الأمان</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-[15.5px] leading-[1.9] text-ink-600">
                في رحلتنا يتعلم الطفل القيادة الواعية للأدوات، ولا ينشئ حسابات شخصية في مواقع خارجية، ولا يشارك بياناته أو صوره أبدًا. أمان الطفل وراحة بال ولي الأمر تسبق كل مهارة.
              </p>
            </Reveal>
            <div className="mt-7 rounded-2xl border border-ink-200 bg-paper p-6">
              <p className="text-[12.5px] font-bold text-brand-700">قاعدتنا الذهبية للأطفال</p>
              <p className="mt-2 font-display text-[17.5px] font-bold leading-relaxed text-ink-950">
                «ما لا تقوله لغريب… لا تكتبه للمساعد الذكي.»
              </p>
            </div>
          </div>

          <Stagger className="divide-y divide-ink-200 border-y border-ink-200">
            {SAFETY_RULES.slice(0, 4).map((rule, i) => (
              <StaggerItem key={rule.title}>
                <div className="grid gap-2 py-6 sm:grid-cols-[56px_1fr] sm:items-start">
                  <span className="font-display text-[13px] font-bold text-ink-400 tnum">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="text-[17px] font-bold text-ink-950">{rule.title}</h3>
                    <p className="mt-1.5 text-[14.5px] leading-[1.85] text-ink-600">{rule.body}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ Testimonials ------------------------------- */

export function TestimonialsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="section-pad bg-ink-950 text-white">
      <div className="container-x">
        <SectionHeading
          dark
          eyebrow={
            <>
              <HeartHandshake size={14} /> ثقة أولياء الأمور
            </>
          }
          title="انطباعات العائلات عن الالتزام والمنهجية"
          description="حين يرى ولي الأمر ابنه يتقدّم بخطة منظمة ويسأل بوعي ويبني مشاريعه، تظهر قيمة التعليم المدروس."
        />
        <Stagger className="mt-14 grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <StaggerItem key={r.authorName + r.content.slice(0, 8)}>
              <figure className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-7">
                <Stars rating={r.rating} size={14} />
                <blockquote className="mt-5 flex-1 text-[15px] leading-[1.9] text-ink-200">
                  «{r.content}»
                </blockquote>
                <figcaption className="mt-6 border-t border-white/10 pt-5">
                  <p className="text-[14.5px] font-bold text-white">{r.authorName}</p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-ink-400">
                    {r.role ?? "ولي أمر"}
                  </p>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* --------------------------------- Pricing --------------------------------- */

export function PricingSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="training" className="section-pad scroll-mt-20 border-t border-ink-200 bg-paper">
      <span id="pricing" className="sr-only" aria-hidden />
      <div className="container-x">
        <SectionHeading
          eyebrow="نظام التدريب والحجز"
          title={
            <>
              عن بُعد أو حضوري… <span className="text-brand-700">واحجز موعدًا لولدك</span>
            </>
          }
          description="تُحدَّد الرسوم والمواعيد عند التواصل المباشر حسب نوع التدريب (عن بُعد أو حضوري) وموقع الطفل، بعد التعرف على عمره واحتياجه التعليمي."
        />
        <Stagger className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2 lg:items-stretch">
          {TRAINING_MODES.map((mode) => (
            <StaggerItem key={mode.id} className="h-full">
              <div
                className={cn(
                  "flex h-full flex-col rounded-2xl p-8 transition-all duration-200",
                  mode.id === "online"
                    ? "border border-ink-950 bg-ink-950 text-white shadow-soft"
                    : "border border-ink-200 bg-white hover:border-ink-300",
                )}
              >
                <span
                  className={cn(
                    "text-[12.5px] font-bold",
                    mode.id === "online" ? "text-brand-300" : "text-brand-700",
                  )}
                >
                  {mode.badge}
                </span>
                <h3
                  className={cn(
                    "mt-2 font-display text-[1.4rem] font-bold leading-snug",
                    mode.id === "online" ? "text-white" : "text-ink-950",
                  )}
                >
                  {mode.name}
                </h3>
                <p
                  className={cn(
                    "mt-2.5 text-[14px] leading-7",
                    mode.id === "online" ? "text-ink-300" : "text-ink-600",
                  )}
                >
                  {mode.tagline}
                </p>

                <div className="mt-6 border-t border-current/10 pt-5">
                  <p
                    className={cn(
                      "text-[14px] font-bold",
                      mode.id === "online" ? "text-spark-300" : "text-ink-900",
                    )}
                  >
                    {mode.priceNote}
                  </p>
                </div>

                <ul className="mt-5 flex-1 space-y-3 border-t border-current/10 pt-5">
                  {mode.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2.5 text-[14px] font-medium leading-6"
                    >
                      <Check
                        size={15}
                        strokeWidth={2.5}
                        className={cn(
                          "mt-1 shrink-0",
                          mode.id === "online" ? "text-mint-400" : "text-brand-700",
                        )}
                      />
                      <span className={mode.id === "online" ? "text-ink-200" : "text-ink-700"}>
                        {f}
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => openEnroll(mode.id)}
                  className={cn("mt-8 w-full", mode.id === "online" ? "btn-spark btn-lg" : "btn-primary btn-lg")}
                >
                  <CalendarCheck size={17} />
                  {mode.cta}
                </button>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <p className="text-[14px] font-medium text-ink-600">
            للاستفسار عن التكلفة والمواعيد ونوع التدريب المناسب لطفلك:
          </p>
          <div className="flex items-center gap-2">
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              title="تواصل عبر واتساب"
              className="grid h-9 w-9 place-items-center rounded-lg bg-mint-600 text-white transition-colors hover:bg-mint-700"
            >
              <MessageCircle size={17} />
            </a>
            <a
              href={BRAND.telUrl}
              aria-label="اتصال مباشر"
              title="اتصال مباشر"
              className="grid h-9 w-9 place-items-center rounded-lg border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
            >
              <Phone size={16} />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------- FAQ ----------------------------------- */

export function FaqSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="faq" className="section-pad scroll-mt-20 border-t border-ink-200 bg-white">
      <div className="container-x grid gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div>
          <p className="eyebrow">
            <CircleHelp size={14} /> أسئلة أولياء الأمور
          </p>
          <h2 className="mt-4 text-balance font-display text-3xl font-bold leading-[1.3] text-ink-950 sm:text-[2.2rem]">
            إجابات واضحة وشفافة قبل حجز الموعد
          </h2>
          <p className="mt-5 text-[15px] leading-[1.9] text-ink-600">
            لأننا نتعامل مع أولياء الأمور بصدق ووضوح، أجبنا هنا عن كل تفاصيل التدريب الخصوصي، وصلاحيات الطالب، والتواصل المباشر مع المدرب {BRAND.trainer}.
          </p>
          <div className="mt-8 space-y-4 rounded-2xl border border-ink-200 bg-paper p-6">
            <div>
              <p className="text-[15.5px] font-bold text-ink-950">
                هل لديك استفسار خاص عن مستوى ولدك؟
              </p>
              <p className="mt-1 text-[13.5px] leading-6 text-ink-600">
                راسل المدرب {BRAND.trainer} مباشرة عبر الواتساب أو احجز موعدًا.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openEnroll("online")}
                className="btn-primary btn-sm"
              >
                احجز موعدًا لولدك
              </button>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تواصل عبر واتساب"
                title="تواصل عبر واتساب"
                className="grid h-9 w-9 place-items-center rounded-lg bg-mint-600 text-white transition-colors hover:bg-mint-700"
              >
                <MessageCircle size={17} />
              </a>
              <a
                href={BRAND.telUrl}
                aria-label="اتصال مباشر"
                title="اتصال مباشر"
                className="grid h-9 w-9 place-items-center rounded-lg border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
              >
                <Phone size={16} />
              </a>
            </div>
          </div>
        </div>
        <Accordion items={FAQS.map((f) => ({ q: f.q, a: f.a }))} />
      </div>
    </section>
  );
}

/* -------------------------------- Final CTA -------------------------------- */

export function FinalCtaSection() {
  const { openEnroll } = useEnroll();
  return (
    <section className="bg-white pb-20 pt-6 md:pb-28">
      <div className="container-x">
        <Reveal>
          <div className="rounded-2xl bg-ink-950 px-7 py-14 text-center text-white sm:px-14 md:py-20">
            <div className="mx-auto max-w-2xl">
              <p className="eyebrow-dark justify-center">
                تدريب خصوصي بمقاعد محدودة · إشراف {BRAND.trainer}
              </p>
              <h2 className="mt-5 text-balance font-display text-3xl font-bold leading-[1.25] sm:text-4xl md:text-[2.85rem]">
                استثمر في عقل طفلك بخطة ومنهج مدروس
              </h2>
              <p className="mx-auto mt-5 max-w-xl text-pretty text-[16px] leading-[1.9] text-ink-300">
                أربع جزر تعلم، وحصص خصوصية متدرجة، ومتابعة وتوثيق لتقدّم طفلك يومًا بيوم. احجز موعدًا لولدك الآن أو تواصل مباشرة عبر الواتساب.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => openEnroll("online")}
                  className="btn-spark btn-lg w-full sm:w-auto"
                >
                  <CalendarCheck size={18} /> احجز موعدًا لولدك
                </button>
                <div className="flex items-center gap-2.5">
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
                <Link href="/login" className="btn-ghost-light btn-lg w-full sm:w-auto">
                  دخول الأعضاء
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
