import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Map as MapIcon, ArrowLeft, Check, BookOpen, Code2, Rocket, Users, ShieldCheck, BarChart3, Smartphone, Languages, PenTool, ClipboardCheck, Presentation } from "lucide-react";
import { Reveal, Stagger, StaggerItem, SectionHeading } from "@/components/ui";
import { ROADMAP_PHASES } from "@/lib/site-content";
import { getSession } from "@/lib/content";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "خارطة التطوير · خاصة بالمدرب",
  description: "خطة تطوير المنهج والمنصة التعليمية — عرض خاص بالمدرب.",
};

const STATUS_STYLE: Record<string, string> = {
  done: "bg-mint-500/15 text-mint-700 ring-mint-500/30",
  now: "bg-brand-600 text-white ring-brand-600",
  next: "bg-spark-100 text-spark-700 ring-spark-300/50",
  later: "bg-ink-100 text-ink-600 ring-ink-900/10",
};
const STATUS_LABEL: Record<string, string> = { done: "مكتمل", now: "هذا الإصدار", next: "المرحلة التالية", later: "مستقبلًا" };

const CURRICULUM_PLAN = [
  { icon: ClipboardCheck, title: "بنك أسئلة يتضاعف", desc: "من 32 سؤالًا حاليًا إلى أكثر من 200 سؤال مع تحليل مفاهيم الأسئلة الخاطئة." },
  { icon: PenTool, title: "تمارين تفاعلية داخل الحصة", desc: "بطاقات ترتيب، وسحب وإفلات، ومحاكاة بناء الأمر الثلاثي." },
  { icon: Users, title: "تعميق الفئات العمرية", desc: "نسخة بصرية أعمق لعمر 6–9 ومشاريع تطبيقية أوسع لعمر 10–13." },
  { icon: Presentation, title: "أدلة المدرب", desc: "دليل جاهز لكل حصة، وقائمة تجهيز قبل الجلسة، وأسئلة متابعة بعدها." },
  { icon: Languages, title: "توسيع المحتوى", desc: "إثراء القصص والتشبيهات والأمثلة المحلية حسب اهتمامات الطلاب." },
];

const PRODUCT_PLAN = [
  { icon: BarChart3, title: "تقارير أسبوعية لولي الأمر", desc: "ملخص تلقائي أسبوعي للحصص المنجزة ونتائج الاختبارات وتطور الطالب." },
  { icon: BookOpen, title: "تسليم وتقييم المشاريع", desc: "رفع مشاريع الطلاب وتقييم المدرب لها داخل المنصة." },
  { icon: Smartphone, title: "تطبيق جوال وتجربة PWA", desc: "متابعة الحصص والمواعيد والإشعارات بسهولة من الجوال." },
  { icon: ShieldCheck, title: "جودة وأمان على مستوى الإنتاج", desc: "صلاحيات دقيقة، نسخ احتياطي، ومراقبة مستمرة للأداء." },
];

export default async function RoadmapPage() {
  const session = await getSession();
  if (session.role === "visitor") redirect("/login");
  if (session.role === "student") redirect("/classroom");

  return (
    <div className="bg-paper">
      <section className="noise-layer relative overflow-hidden bg-dark-mesh">
        <div className="bg-grid-dark absolute inset-0 opacity-40" aria-hidden />
        <div className="container-x relative py-16 text-center md:py-24">
          <Reveal><span className="eyebrow-dark"><MapIcon size={15} /> خارطة التطوير (للمدرب)</span></Reveal>
          <Reveal delay={0.08}>
            <h1 className="mx-auto mt-5 max-w-4xl text-balance text-4xl font-bold leading-[1.2] text-white sm:text-5xl">
              خارطة طريق تطوير المنهج والمنصة
            </h1>
          </Reveal>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x">
          <Stagger className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {ROADMAP_PHASES.map((phase) => (
              <StaggerItem key={phase.phase}>
                <article className="card card-hover flex h-full flex-col p-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-black text-ink-400">{phase.phase}</span>
                    <span className={`chip ring-1 ${STATUS_STYLE[phase.status]}`}>{STATUS_LABEL[phase.status]}</span>
                  </div>
                  <h2 className="mt-3 text-[19px] font-extrabold leading-8 text-ink-950">{phase.title}</h2>
                  <p className="mt-2 text-[13.5px] leading-7 text-ink-500">{phase.summary}</p>
                  <ul className="mt-5 space-y-2.5 border-t border-ink-900/[0.06] pt-5">
                    {phase.items.map((it) => (
                      <li key={it} className="flex items-start gap-2.5 text-[12.8px] font-semibold leading-6 text-ink-700">
                        <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mint-500/15 text-mint-600"><Check size={12} strokeWidth={3.4} /></span>
                        {it}
                      </li>
                    ))}
                  </ul>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={<><BookOpen size={15} /> تطوير المنهج</>} title={<>ورش تطوير المحتوى القادمة</>} />
          <Stagger className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {CURRICULUM_PLAN.map((item, i) => (
              <StaggerItem key={item.title}>
                <article className="card card-hover h-full p-8">
                  <div className="flex items-center justify-between">
                    <span className="grid h-13 w-13 place-items-center rounded-2xl bg-brand-600 p-3.5 text-white"><item.icon size={25} /></span>
                    <span className="font-display text-4xl font-bold text-brand-100">0{i + 1}</span>
                  </div>
                  <h3 className="mt-5 text-[18.5px] font-extrabold text-ink-950">{item.title}</h3>
                  <p className="mt-2.5 text-[14px] leading-8 text-ink-500">{item.desc}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-x">
          <SectionHeading eyebrow={<><Code2 size={15} /> تطوير المنصة</>} title={<>الخصائص التقنية القادمة</>} />
          <Stagger className="mt-14 grid gap-5 md:grid-cols-2">
            {PRODUCT_PLAN.map((item) => (
              <StaggerItem key={item.title}>
                <article className="card card-hover flex h-full items-start gap-5 p-8">
                  <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-ink-950 p-3.5 text-spark-300"><item.icon size={25} /></span>
                  <div>
                    <h3 className="text-[17.5px] font-extrabold text-ink-950">{item.title}</h3>
                    <p className="mt-2 text-[13.8px] leading-8 text-ink-500">{item.desc}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
          <div className="mt-12 text-center">
            <Link href="/teacher" className="btn-primary btn-lg">
              <Rocket size={18} /> العودة للوحة المدرب <ArrowLeft size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
