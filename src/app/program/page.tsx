import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CalendarDays, ArrowLeft, Wrench, ShieldCheck, ExternalLink, Rocket, Award,
  UserCheck, ShieldOff, SearchCheck, GraduationCap, Copyright, LifeBuoy, Timer,
  Target, Sparkles, BookOpen, Clapperboard,
} from "lucide-react";
import type { ComponentType } from "react";
import { Reveal, Stagger, StaggerItem, SectionHeading } from "@/components/ui";
import { TOOLS, SAFETY_RULES, WEEK_PLAN, RESOURCES } from "@/lib/site-content";
import { getSession } from "@/lib/content";
import curriculumJson from "@/data/curriculum.json";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الخطة والأدوات · لوحة المدرب",
  description: "خطة الـ 15 أسبوعًا، 14 أداة ذكاء اصطناعي بملاحظات الإشراف، قواعد السلامة السبع، والمصادر التعليمية — خاصة بالمدرب.",
};

const capstone = (curriculumJson.lessons as unknown as { id: string; title: string; objective?: string }[]).find((l) => l.id === "t4-l07");

const SAFETY_ICONS: Record<string, ComponentType<{ size?: number | string; className?: string }>> = {
  "user-check": UserCheck,
  "shield-off": ShieldOff,
  "search-check": SearchCheck,
  "graduation-cap": GraduationCap,
  copyright: Copyright,
  "life-buoy": LifeBuoy,
  timer: Timer,
};

const OUTCOMES = [
  { icon: Target, title: "يفهم قبل أن يستخدم", desc: "يميز الذكاء الحقيقي من الأتمتة، ويفهم البيانات والتدريب والاستدلال والهلوسة." },
  { icon: Sparkles, title: "يكتب أوامر مهندَسة", desc: "يطبق القاعدة الثلاثية: الدور + السياق + المهمة، ويحسّن النتيجة بالتجريب." },
  { icon: BookOpen, title: "ينتج بمسؤولية", desc: "يكتب ويلخص ويصمم عروضًا وجداول بمساعدة الذكاء دون أن يسلّمه تفكيره." },
  { icon: Clapperboard, title: "يصنع مشروع تخرجه", desc: "قصة وصور وأغنية وفيديو من إبداعه، ويعرضه بثقة على الأسرة والمدرب." },
];

export default async function ProgramPage() {
  const session = await getSession();
  if (session.role === "visitor") redirect("/login");
  if (session.role === "student") redirect("/classroom");

  return (
    <div className="bg-paper">
      <section className="noise-layer relative overflow-hidden bg-dark-mesh">
        <div className="bg-grid-dark absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]" aria-hidden />
        <div className="container-x relative py-16 text-center md:py-24">
          <Reveal><span className="eyebrow-dark"><CalendarDays size={15} /> دليل المدرب الكامل</span></Reveal>
          <Reveal delay={0.08}>
            <h1 className="mx-auto mt-5 max-w-4xl text-balance text-4xl font-bold leading-[1.2] text-white sm:text-5xl md:text-[3.4rem]">
              خطة <span className="text-gradient-light">15 أسبوعًا</span> + الأدوات + السلامة
            </h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mx-auto mt-6 max-w-2xl text-pretty text-[16.5px] leading-9 text-ink-200/85">
              المرجع الداخلي للمدرب محمد البخيتي لتسلسل الأسابيع الخمسة عشر، والأدوات الأربعة عشر، وقواعد السلامة السبع.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Link href="/teacher" className="btn-spark btn-lg"><Rocket size={19} /> لوحة إدارة الطلاب</Link>
              <Link href="/curriculum" className="btn-ghost-light btn-lg">تصفّح الحصص الخمسين</Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x -mt-10 relative z-10">
        <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OUTCOMES.map((o) => (
            <StaggerItem key={o.title}>
              <div className="card h-full p-6">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-glow-brand"><o.icon size={23} /></span>
                <h2 className="mt-4 text-[17px] font-extrabold text-ink-950">{o.title}</h2>
                <p className="mt-1.5 text-[13.5px] leading-7 text-ink-500">{o.desc}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <section id="plan" className="section-pad scroll-mt-28">
        <div className="container-x">
          <SectionHeading
            eyebrow={<><CalendarDays size={15} /> الخطة الزمنية</>}
            title={<>خارطة الأسابيع الخمسة عشر</>}
            description="اضغط أي أسبوع للانتقال مباشرة إلى أول حصة فيه."
          />
          <div className="mx-auto mt-14 max-w-4xl">
            <ol className="relative space-y-4 before:absolute before:bottom-6 before:right-[27px] before:top-6 before:w-0.5 before:bg-gradient-to-b before:from-brand-400 before:via-brand-200 before:to-transparent md:before:right-[31px]">
              {WEEK_PLAN.map((w, i) => (
                <Reveal key={w.week} delay={Math.min(i * 0.03, 0.25)}>
                  <li>
                    <Link href={`/classroom/${w.lessonIds[0]}`} className="card card-hover group flex items-center gap-4 p-5 md:gap-6 md:p-6">
                      <span className="relative z-10 grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 font-display text-lg font-bold text-white shadow-glow-brand md:h-16 md:w-16 md:text-xl">
                        {w.week}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-black tracking-wide text-brand-600">{w.label} · الحصص {w.range}</p>
                        <h3 className="mt-0.5 text-[16.5px] font-extrabold text-ink-950 md:text-lg">{w.focus}</h3>
                        <p className="mt-1 text-[12.5px] font-bold text-ink-400">{w.lessonIds.length} حصص في هذا الأسبوع</p>
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 transition-all group-hover:-translate-x-1 group-hover:bg-brand-600 group-hover:text-white">
                        <ArrowLeft size={18} />
                      </span>
                    </Link>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="container-x pb-20">
        <Reveal>
          <div className="noise-layer relative overflow-hidden rounded-[2.5rem] bg-ink-950 p-8 text-white md:p-14">
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-spark-300/30 bg-spark-400/15 px-4 py-1.5 text-[13px] font-black text-spark-300">
                  <Award size={15} /> المشروع الختامي
                </span>
                <h2 className="mt-5 text-3xl font-bold leading-[1.3] md:text-4xl">{capstone?.title ?? "المشروع والتقييم الختامي"}</h2>
                <p className="mt-4 max-w-2xl text-[15.5px] leading-9 text-ink-200/85">
                  {capstone?.objective ?? "يدمج الطفل مهاراته في مشروع متكامل ويعرضه بثقة."}
                </p>
                <Link href="/classroom/t4-l07" className="btn-spark btn-lg mt-8"><Rocket size={19} /> افتح حصة المشروع الختامي</Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="tools" className="scroll-mt-28 bg-mist py-20 md:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow={<><Wrench size={15} /> أدوات المنهج الأربعة عشر</>}
            title={<>ترسانة الذكاء الاصطناعي <span className="text-gradient">بإشراف واعٍ</span></>}
          />
          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool) => (
              <StaggerItem key={tool.name}>
                <article className="card card-hover flex h-full flex-col p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Wrench size={22} /></span>
                    <span className="chip bg-ink-100 text-ink-600">{tool.kind}</span>
                  </div>
                  <h3 className="mt-4 text-[18px] font-extrabold text-ink-950">{tool.name}</h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-7 text-ink-600">{tool.use}</p>
                  <p className="mt-4 flex items-start gap-2 rounded-2xl bg-spark-50 p-3.5 text-[12px] font-bold leading-6 text-spark-700">
                    <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                    {tool.supervision}
                  </p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section id="safety" className="scroll-mt-28 py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={<><ShieldCheck size={15} /> السلامة الرقمية للأطفال</>} title={<>سبع قواعد تُقرأ قبل أول استخدام</>} />
          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SAFETY_RULES.map((rule) => {
              const Icon = SAFETY_ICONS[rule.icon] ?? ShieldCheck;
              return (
                <StaggerItem key={rule.title}>
                  <div className="card card-hover h-full p-7">
                    <span className="grid h-13 w-13 place-items-center rounded-2xl bg-mint-500/15 p-3.5 text-mint-600"><Icon size={26} /></span>
                    <h3 className="mt-4 text-[17.5px] font-extrabold text-ink-950">{rule.title}</h3>
                    <p className="mt-2 text-[13.8px] leading-8 text-ink-500">{rule.body}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      <section id="resources" className="scroll-mt-28 bg-mist py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={<><BookOpen size={15} /> مصادر للمعلّم</>} title={<>مبادرات ومراجع عربية وعالمية</>} />
          <Stagger className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {RESOURCES.map((r) => (
              <StaggerItem key={r.name}>
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="card card-hover group flex h-full flex-col p-7">
                  <div className="flex items-center justify-between gap-3">
                    <span className="chip-brand">{r.tag}</span>
                    <ExternalLink size={18} className="text-ink-300 transition-all group-hover:-translate-y-0.5 group-hover:text-brand-600" />
                  </div>
                  <h3 className="mt-4 text-[17px] font-extrabold leading-8 text-ink-950 transition-colors group-hover:text-brand-700">{r.name}</h3>
                  <p className="mt-2 flex-1 text-[13.5px] leading-7 text-ink-500">{r.desc}</p>
                </a>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </div>
  );
}
