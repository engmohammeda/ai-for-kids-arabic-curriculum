"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Sparkles, ShieldCheck, Target, LineChart, HeartHandshake, LibraryBig, ClipboardCheck,
  Check, ArrowLeft, Brain, MessageSquareText, Rocket, Palette, FlaskConical, BadgeCheck,
  Quote, Crown, BookOpen, CircleHelp, CalendarCheck, MessageCircle, Phone, Users, Compass,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem, SectionHeading, Stars, Accordion, CountUp } from "@/components/ui";
import { useEnroll } from "@/components/providers";
import { PLANS, STATS, BRAND, cn } from "@/lib/core";
import { PUBLIC_ISLANDS, SAFETY_RULES, FAQS, METHOD_STEPS } from "@/lib/site-content";
import type { Review } from "@/lib/content";

const TRACK_ICONS = [Brain, MessageSquareText, Rocket, Palette];

/* -------------------------------- Stats band ------------------------------- */

export function StatsBand() {
  return (
    <section className="relative z-10 -mt-2">
      <div className="container-x">
        <Reveal>
          <div className="card grid grid-cols-2 gap-y-8 px-6 py-9 md:grid-cols-4 md:px-10">
            {STATS.map((s, i) => (
              <div key={s.label} className={cn("flex flex-col items-center gap-1.5 text-center", i > 0 && "md:border-s md:border-ink-900/[0.07]")}>
                <CountUp to={s.value} suffix={s.suffix} className="text-gradient text-4xl font-black md:text-[2.6rem]" />
                <p className="max-w-[13rem] text-[12.5px] font-bold leading-6 text-ink-500">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* -------------------------------- Features --------------------------------- */

const FEATURES = [
  { icon: LibraryBig, color: "bg-brand-600", title: "خطة مدروسة ومنهج متسلسل", desc: "لا نقفز بين المواضيع؛ نبدأ بفهم الذكاء الاصطناعي ثم المحادثة الذكية فالإنتاجية المدرسية وأخيرًا الإبداع." },
  { icon: LineChart, color: "bg-blush-500", title: "متابعة وتوثيق خطوة بخطوة", desc: "في كل حصة نسجّل ما تعلّمه طفلك، وما طبّقه بيده، وما أنجزه في اختباراته ليظهر تطوّره يومًا بيوم." },
  { icon: Users, color: "bg-mint-500", title: "تدريب خصوصي مباشر مع المدرب", desc: "حصص فردية مخصصة لسرعة استيعاب طفلك وعمره، يقودها المدرب محمد البخيتي بنفسه." },
  { icon: FlaskConical, color: "bg-spark-500", title: "تعلّم بالتطبيق والتجربة", desc: "في حساب الطالب يرى حصصه التي درسها وتجاربها وأنشطتها العملية، فيطبّق ويتدرّب بدل الحفظ المجرد." },
  { icon: ClipboardCheck, color: "bg-ink-800", title: "اختبارات تقيس الفهم", desc: "أسئلة ذكية مع شرح كل إجابة لتثبيت المفاهيم ومعالجة أي فكرة خاطئة أولًا بأول." },
  { icon: ShieldCheck, color: "bg-brand-700", title: "أمان وخصوصية الأطفال أولًا", desc: "لا حسابات للطفل في أدوات خارجية دون إشراف، وقواعد صارمة تحمي بياناته ووقته." },
];

export function FeaturesSection() {
  return (
    <section className="section-pad relative">
      <div className="container-x">
        <SectionHeading
          eyebrow={<><Target size={15} /> لماذا يطمئن ولي الأمر؟</>}
          title={
            <>
              نحن لا نمشي عشوائيًا… بل <span className="text-gradient">بخطة ومنهج مدروس</span>، ونتابع تقدّم طفلك ونسجّله خطوة بخطوة كل يوم
            </>
          }
          description="كل خطوة في رحلة طفلك محسوبة وموثّقة: يعرف ولي الأمر أين وصل ابنه، وماذا أتقن، وما مشروعه القادم — بدون حشو ولا عشوائية."
        />
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <StaggerItem key={f.title}>
              <article className="card card-hover group h-full p-7">
                <span className={cn("grid h-14 w-14 place-items-center rounded-2xl text-white shadow-card transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6", f.color)}>
                  <f.icon size={26} />
                </span>
                <h3 className="mt-5 text-[19px] font-bold text-ink-950">{f.title}</h3>
                <p className="mt-2.5 text-[14.5px] leading-8 text-ink-500">{f.desc}</p>
              </article>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

/* ----------------------------- Learning Islands ---------------------------- */

export function LearningIslandsSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="tracks" className="relative overflow-hidden bg-mist py-20 md:py-28 scroll-mt-24">
      <div className="bg-grid-light pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_70%_at_50%_0%,#000,transparent)]" aria-hidden />
      <div className="container-x relative">
        <SectionHeading
          eyebrow={<><Compass size={15} /> جزر التعلم الأربع</>}
          title={<>ماذا سيتعلّم طفلك؟ <span className="text-gradient">أربع جزر من الفهم إلى الإبداع</span></>}
          description="صُممت الدورة على هيئة أربع جزر مترابطة؛ تنتقل بطفلك من فهم الذكاء الاصطناعي بوعي إلى إتقان الحوار معه ثم توظيفه في دراسته وإبداعه."
        />
        <Stagger className="mt-14 grid gap-6 md:grid-cols-2">
          {PUBLIC_ISLANDS.map((island, idx) => {
            const Icon = TRACK_ICONS[idx] ?? Sparkles;
            return (
              <StaggerItem key={island.id}>
                <article className="card card-hover group flex h-full flex-col overflow-hidden">
                  <div className="relative h-52 overflow-hidden">
                    <Image
                      src={island.image}
                      alt={island.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/30 to-transparent" />
                    <span className="absolute right-5 top-5 chip text-white shadow-card" style={{ backgroundColor: island.color }}>
                      الجزيرة {island.number}
                    </span>
                    <div className="absolute bottom-4 right-5 left-5 flex items-end justify-between gap-3 text-white">
                      <div className="flex items-center gap-3">
                        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 text-2xl backdrop-blur-md">{island.icon}</span>
                        <div>
                          <h3 className="text-xl font-bold leading-snug">{island.title}</h3>
                          <p className="text-[12.5px] font-bold text-white/80">{island.subtitle}</p>
                        </div>
                      </div>
                      <Icon size={26} className="mb-1 hidden shrink-0 text-white/70 sm:block" />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-[14.5px] leading-8 text-ink-600">{island.summary}</p>
                    <ul className="mt-4 space-y-2 border-t border-ink-900/[0.06] pt-4">
                      {island.outcomes.map((o) => (
                        <li key={o} className="flex items-start gap-2.5 text-[13.5px] font-bold leading-6 text-ink-800">
                          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint-500/15 text-mint-600">
                            <Check size={12} strokeWidth={3.3} />
                          </span>
                          {o}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
                      <span className="chip-brand"><LibraryBig size={13} /> {island.lessonsCount} حصة متدرجة</span>
                      <button type="button" onClick={() => openEnroll("full-journey")} className="inline-flex items-center gap-1.5 text-[13.5px] font-black text-brand-700 hover:gap-2.5 transition-all">
                        احجز موعدًا لولدك <ArrowLeft size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}

/* --------------------------------- Method ---------------------------------- */

const STUDENT_EXPERIENCE = [
  { title: "حصصه المفتوحة فقط", desc: "لا يتشتت الطفل بكل المنهج؛ تظهر له فقط الحصص التي درسها أو فتحها له المدرب." },
  { title: "تجارب وأنشطة عملية", desc: "تطبيقات تفاعلية وأنشطة يدوية وعقلية مخصصة لعمره داخل كل حصة." },
  { title: "أوامر تطبيقية بإشراف", desc: "نماذج أوامر يجرّبها الطفل تحت إشراف المدرب وولي الأمر ليتعلم القيادة العملية." },
  { title: "دفتر ملاحظات وتقدم محفوظ", desc: "يحفظ الطفل إجاباته وملاحظاته في حسابه وتُسجَّل خطوات تقدمه يومًا بيوم." },
  { title: "اختبارات تشخيصية بالشرح", desc: "أسئلة تقيس استيعابه لكل جزيرة تعلم مع شرح مبسط يثبت الفهم." },
  { title: "مشروع ختامي متكامل", desc: "في ختام الرحلة يبني قصة وصورًا وأغنية وفيديو يعرضها أمام أسرته بفخر." },
];

export function MethodSection() {
  return (
    <section id="method" className="section-pad relative scroll-mt-24">
      <div className="container-x">
        <SectionHeading
          eyebrow={<><BadgeCheck size={15} /> آلية المتابعة</>}
          title={<>أربع خطوات منظمة… <span className="text-gradient">تضمن تقدمًا حقيقيًا</span></>}
          description="كل عضو في المنصة يظهر له ما يناسبه فقط: المدرب يقود المنهج ويتابع، والطالب يرى حصصه التي تعلّمها وتجاربها واختباراتها."
        />
        <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {METHOD_STEPS.map((step, i) => (
            <StaggerItem key={step.n}>
              <div className="card card-hover relative h-full overflow-hidden p-7">
                <span className="absolute -left-2 -top-5 font-display text-[5.2rem] font-bold leading-none text-brand-100/80" aria-hidden>{step.n}</span>
                <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-glow-brand">
                  {i === 0 ? <Compass size={22} /> : i === 1 ? <BookOpen size={22} /> : i === 2 ? <FlaskConical size={22} /> : <BadgeCheck size={22} />}
                </span>
                <h3 className="relative mt-5 text-lg font-bold text-ink-950">{step.title}</h3>
                <p className="relative mt-2 text-[14px] leading-7 text-ink-500">{step.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        {/* Student portal highlights */}
        <Reveal className="mt-14">
          <div className="rounded-[2rem] border border-brand-100 bg-gradient-to-l from-brand-50 via-white to-spark-50/60 p-7 md:p-10">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
              <h3 className="flex items-center gap-3 text-xl font-bold text-ink-950 md:text-2xl">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 text-white"><Sparkles size={21} /></span>
                ماذا يجد الطالب داخل حسابه الخاص؟
              </h3>
              <Link href="/login" className="btn-primary btn-sm">دخول الأعضاء <ArrowLeft size={16} /></Link>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {STUDENT_EXPERIENCE.map((a, i) => (
                <div key={a.title} className="flex items-start gap-3 rounded-2xl bg-white/85 p-4 ring-1 ring-ink-900/[0.05]">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-600/10 text-[13px] font-black text-brand-700">{i + 1}</span>
                  <div>
                    <p className="text-[14.5px] font-extrabold text-ink-900">{a.title}</p>
                    <p className="mt-0.5 text-[12.5px] leading-6 text-ink-500">{a.desc}</p>
                  </div>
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
    <section id="trainer" className="section-pad relative overflow-hidden bg-mist scroll-mt-24">
      <div className="container-x">
        <div className="card relative overflow-hidden">
          <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
            <div className="relative min-h-[380px] bg-dark-mesh lg:min-h-full">
              <Image src="/images/trainer.png" alt="المدرب محمد البخيتي — تعليم الذكاء الاصطناعي للأطفال" fill sizes="(max-width:1024px) 100vw, 40vw" className="object-cover object-top" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent lg:bg-gradient-to-l" aria-hidden />
              <div className="absolute bottom-5 right-5 left-5 flex items-center gap-3 rounded-2xl border border-white/15 bg-ink-950/60 p-4 backdrop-blur-xl">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-spark-400 text-ink-950"><Crown size={24} /></span>
                <div>
                  <p className="text-[15.5px] font-black text-white">{BRAND.trainer}</p>
                  <p className="text-[12px] font-bold text-white/80">مدرب ومصمم منهج الذكاء الاصطناعي للأطفال</p>
                </div>
              </div>
            </div>
            <div className="p-8 sm:p-12">
              <Reveal><span className="eyebrow"><Quote size={14} /> عن المدرب</span></Reveal>
              <Reveal delay={0.08}>
                <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.3] text-ink-950 sm:text-4xl">
                  المدرب <span className="text-gradient">{BRAND.trainer}</span> — مرافقة شخصية لصناعة جيل يفهم ويقود
                </h2>
              </Reveal>
              <Reveal delay={0.14}>
                <p className="mt-5 text-[15.5px] leading-9 text-ink-500">
                  مصمم المنهج العربي المتخصص في تعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة، ومقدّم دروس خصوصية فردية مبنية على التدرّج والانضباط العلمي، حيث لا يمشي الطالب عشوائيًا بل وفق خطة واضحة يُسجَّل فيها تقدمه يوميًا خطوة بخطوة.
                </p>
              </Reveal>
              <Stagger className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: LibraryBig, t: "منهج متدرج مدروس", d: "أربع جزر متكاملة من التأسيس حتى المشروع" },
                  { icon: LineChart, t: "تسجيل يومي للتقدم", d: "متابعة كل حصة وملاحظات تطور الطالب" },
                  { icon: HeartHandshake, t: "تدريب خصوصي فردي", d: "اهتمام كامل بسرعة استيعاب ابنك وعمره" },
                  { icon: ShieldCheck, t: "التزام بالصدق والأمان", d: "مهارة حقيقية وأمان رقمي دون وعود وهمية" },
                ].map((c) => (
                  <StaggerItem key={c.t}>
                    <div className="flex items-start gap-3 rounded-2xl bg-mist p-4">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-600 text-white"><c.icon size={19} /></span>
                      <div>
                        <p className="text-[14.5px] font-extrabold text-ink-950">{c.t}</p>
                        <p className="mt-0.5 text-[12.5px] leading-6 text-ink-500">{c.d}</p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </Stagger>

              {/* Direct contact box */}
              <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-mint-500/25 bg-mint-300/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[12px] font-black text-mint-700">للتواصل المباشر مع المدرب {BRAND.trainer}</p>
                  <p className="mt-0.5 text-[16px] font-black text-ink-950" dir="ltr">{BRAND.phoneDisplay}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-mint-600 text-white hover:bg-mint-500">
                    <MessageCircle size={16} /> واتساب
                  </a>
                  <a href={BRAND.telUrl} className="btn-dark btn-sm">
                    <Phone size={15} /> اتصال
                  </a>
                </div>
              </div>

              <Reveal delay={0.2} className="mt-7 flex flex-wrap gap-3">
                <button type="button" onClick={() => openEnroll("full-journey")} className="btn-primary btn-lg">
                  <CalendarCheck size={18} /> احجز موعدًا لولدك
                </button>
                <Link href="/trainer" className="btn-outline btn-lg">المزيد عن المدرب <ArrowLeft size={18} /></Link>
              </Reveal>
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
    <section className="section-pad relative">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Reveal><span className="eyebrow"><ShieldCheck size={15} /> السلامة الرقمية</span></Reveal>
            <Reveal delay={0.08}>
              <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.3] text-ink-950 sm:text-4xl">
                حرية الإبداع… داخل <span className="text-gradient">حدود الأمان</span>
              </h2>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-5 text-[15.5px] leading-9 text-ink-500">
                في رحلتنا يتعلم الطفل القيادة الواعية للأدوات، ولا ينشئ حسابات شخصية في مواقع خارجية، ولا يشارك بياناته أو صوره أبدًا. أمان الطفل وراحة بال ولي الأمر تسبق كل مهارة.
              </p>
            </Reveal>
            <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/70 p-5">
              <p className="text-[14px] font-black text-brand-800">قاعدتنا الذهبية للأطفال:</p>
              <p className="mt-1 text-[16px] font-bold text-ink-950">«ما لا تقوله لغريب… لا تكتبه للمساعد الذكي.»</p>
            </div>
          </div>
          <Stagger className="grid gap-4 sm:grid-cols-2">
            {SAFETY_RULES.slice(0, 4).map((rule, i) => (
              <StaggerItem key={rule.title} className={cn(i % 2 === 1 && "sm:translate-y-6")}>
                <div className="card card-hover h-full p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint-500/15 text-mint-600"><ShieldCheck size={24} /></span>
                  <h3 className="mt-4 text-[16.5px] font-extrabold text-ink-950">{rule.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-7 text-ink-500">{rule.body}</p>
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
    <section className="section-pad relative overflow-hidden bg-dark-mesh">
      <div className="bg-grid-dark absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_50%,#000,transparent)]" aria-hidden />
      <div className="container-x relative">
        <SectionHeading
          dark
          eyebrow={<><HeartHandshake size={15} /> ثقة أولياء الأمور</>}
          title={<>انطباعات العائلات عن <span className="text-gradient-light">الالتزام والمنهجية</span></>}
          description="حين يرى ولي الأمر ابنه يتقدّم بخطة منظمة ويسأل بوعي ويبني مشاريعه، تظهر قيمة التعليم المدروس."
        />
        <Stagger className="mt-14 grid gap-5 md:grid-cols-3">
          {reviews.slice(0, 3).map((r) => (
            <StaggerItem key={r.authorName + r.content.slice(0, 8)}>
              <figure className="glass-dark flex h-full flex-col rounded-[1.75rem] p-7">
                <Quote size={30} className="text-brand-300/70" />
                <blockquote className="mt-4 flex-1 text-[14.5px] leading-8 text-white/90">{r.content}</blockquote>
                <figcaption className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-blush-500 text-base font-black text-white">
                      {r.authorName.charAt(0)}
                    </span>
                    <div>
                      <p className="text-[14.5px] font-black text-white">{r.authorName}</p>
                      <p className="text-[12px] font-bold text-ink-300">{r.role ?? "ولي أمر"}</p>
                    </div>
                  </div>
                  <Stars rating={r.rating} size={14} />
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
    <section id="pricing" className="section-pad relative scroll-mt-24">
      <div className="container-x">
        <SectionHeading
          eyebrow={<><Crown size={15} /> باقات الدروس الخصوصية</>}
          title={<>اختر الخطة المناسبة… <span className="text-gradient">واحجز موعدًا لولدك</span></>}
          description="جميع الباقات تدريب خصوصي مباشر مع المدرب محمد البخيتي بخطة مدروسة ومتابعة لتقدّم طفلك خطوة بخطوة."
        />
        <Stagger className="mx-auto mt-14 grid max-w-6xl gap-6 lg:grid-cols-3 lg:items-stretch">
          {PLANS.map((plan) => (
            <StaggerItem key={plan.id} className="h-full">
              <div
                className={cn(
                  "relative flex h-full flex-col rounded-[2rem] p-8 transition-all duration-300",
                  plan.highlight
                    ? "bg-ink-950 text-white shadow-soft ring-2 ring-brand-500 lg:-translate-y-4 lg:scale-[1.02]"
                    : "card card-hover",
                )}
              >
                {plan.badge && (
                  <span className={cn("absolute -top-4 right-8 rounded-full px-4 py-1.5 text-[12.5px] font-black shadow-card", plan.highlight ? "bg-spark-400 text-ink-950" : "bg-brand-600 text-white")}>
                    {plan.badge}
                  </span>
                )}
                <h3 className={cn("text-xl font-bold", plan.highlight ? "text-white" : "text-ink-950")}>{plan.name}</h3>
                <p className={cn("mt-2 min-h-[3.5rem] text-[13.5px] leading-7", plan.highlight ? "text-ink-200/80" : "text-ink-500")}>{plan.tagline}</p>
                <div className="mt-5 flex items-end gap-2">
                  <span className={cn("font-display text-[2.8rem] font-bold leading-none tnum", plan.highlight ? "text-gradient-light" : "text-gradient")}>
                    {plan.price.toLocaleString("en-US")}
                  </span>
                  <span className={cn("pb-1 text-[14px] font-black", plan.highlight ? "text-spark-300" : "text-brand-700")}>{BRAND.currency}</span>
                  {plan.oldPrice && <span className={cn("pb-1 text-sm font-bold line-through", plan.highlight ? "text-ink-300" : "text-ink-400")}>{plan.oldPrice.toLocaleString("en-US")}</span>}
                </div>
                <p className={cn("mt-1.5 text-[12px] font-bold", plan.highlight ? "text-ink-300" : "text-ink-400")}>{plan.period}</p>
                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[13.5px] font-semibold leading-7">
                      <span className={cn("mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full", plan.highlight ? "bg-mint-400/20 text-mint-300" : "bg-mint-500/15 text-mint-600")}>
                        <Check size={12} strokeWidth={3.2} />
                      </span>
                      <span className={plan.highlight ? "text-white/90" : "text-ink-700"}>{f}</span>
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={() => openEnroll(plan.id)} className={cn("mt-8 w-full", plan.highlight ? "btn-spark btn-lg" : "btn-primary")}>
                  <CalendarCheck size={18} />
                  {plan.cta}
                </button>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-10 text-center">
          <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-mint-300/15 px-6 py-2.5 text-[13.5px] font-extrabold text-mint-700">
            <ShieldCheck size={17} /> للاستفسار عن تفاصيل المواعيد أو الباقات قبل الحجز: تواصل واتساب على{" "}
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="underline" dir="ltr">
              {BRAND.phoneDisplay}
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}

/* ----------------------------------- FAQ ----------------------------------- */

export function FaqSection() {
  const { openEnroll } = useEnroll();
  return (
    <section id="faq" className="section-pad relative bg-mist scroll-mt-24">
      <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <span className="eyebrow"><CircleHelp size={15} /> أسئلة أولياء الأمور</span>
          <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.3] text-ink-950 sm:text-4xl">إجابات واضحة وشفافة قبل حجز الموعد</h2>
          <p className="mt-5 text-[15.5px] leading-9 text-ink-500">
            لأننا نتعامل مع أولياء الأمور بصدق ووضوح، أجبنا هنا عن كل تفاصيل التدريب الخصوصي، وصلاحيات الطالب، والتواصل المباشر مع المدرب {BRAND.trainer}.
          </p>
          <div className="card mt-8 space-y-4 bg-gradient-to-l from-brand-700 to-brand-900 p-6 text-white">
            <div>
              <p className="text-[16px] font-black">هل لديك استفسار خاص عن مستوى ولدك؟</p>
              <p className="mt-1 text-[13px] font-semibold text-white/80">راسل المدرب {BRAND.trainer} مباشرة عبر الواتساب أو احجز موعدًا.</p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button type="button" onClick={() => openEnroll("full-journey")} className="btn-spark btn-sm">احجز موعدًا لولدك</button>
              <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm bg-mint-500 text-white hover:bg-mint-400">
                <MessageCircle size={15} /> واتساب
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
    <section className="pb-24 pt-12">
      <div className="container-x">
        <Reveal>
          <div className="noise-layer relative overflow-hidden rounded-[2.5rem] bg-dark-mesh px-7 py-16 text-center sm:px-16 md:py-24">
            <div className="bg-grid-dark absolute inset-0 opacity-40" aria-hidden />
            <div className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />
            <div className="pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-spark-400/25 blur-3xl" aria-hidden />
            <div className="relative mx-auto max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-[13px] font-black text-spark-300">
                <Sparkles size={15} /> تدريب خصوصي بمقاعد محدودة · إشراف {BRAND.trainer}
              </span>
              <h2 className="mt-6 text-balance text-4xl font-bold leading-[1.2] text-white sm:text-5xl md:text-[3.3rem]">
                استثمر في عقل طفلك <span className="text-gradient-light">بخطة ومنهج مدروس</span>
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-[16.5px] leading-9 text-ink-200/85">
                أربع جزر تعلم، وحصص خصوصية متدرجة، ومتابعة وتوثيق لتقدّم طفلك يومًا بيوم. احجز موعدًا لولدك الآن أو تواصل مباشرة عبر الواتساب.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
                <button type="button" onClick={() => openEnroll("full-journey")} className="btn-spark btn-lg !px-10">
                  <CalendarCheck size={20} /> احجز موعدًا لولدك
                </button>
                <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg bg-mint-600 text-white hover:bg-mint-500 !px-8">
                  <MessageCircle size={19} /> واتساب: <span dir="ltr">{BRAND.phoneDisplay}</span>
                </a>
                <Link href="/login" className="btn-ghost-light btn-lg">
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
