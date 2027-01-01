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
  Crown,
  CalendarDays,
  Users,
  Sparkles,
  LineChart,
  MessageCircle,
  Phone,
  CalendarCheck,
  Compass,
} from "lucide-react";
import { Reveal, Stagger, StaggerItem, SectionHeading, Stars } from "@/components/ui";
import { PUBLIC_ISLANDS } from "@/lib/site-content";
import { BRAND } from "@/lib/core";

export const metadata: Metadata = {
  title: `المدرب ${BRAND.trainer} · دروس خصوصية في الذكاء الاصطناعي للأطفال`,
  description:
    `تعرّف على المدرب ${BRAND.trainer}، مدرب ومصمم منهج الذكاء الاصطناعي للأطفال (6–13 سنة) عبر دروس خصوصية منظمة بخطة مدروسة ومتابعة يومية خطوة بخطوة.`,
};

const CREDENTIALS = [
  { icon: Compass, value: "4", label: "جزر تعلم مترابطة من التأسيس إلى الإبداع" },
  { icon: LibraryBig, value: "50", label: "حصة تطبيقية مبنية بتسلسل مدروس" },
  { icon: LineChart, value: "يوميًا", label: "تسجيل ومتابعة تقدّم الطالب خطوة بخطوة" },
  { icon: CalendarDays, value: "15", label: "أسبوعًا من الخطة المنظمة للطفل" },
];

const PRINCIPLES = [
  { n: "01", title: "لا نمشي عشوائيًا أبدًا", desc: "كل حصة لها موضعها في الخطة، ولا ننتقل إلى مفهوم جديد قبل أن يثبت الطفل ما قبله بالتطبيق والشرح." },
  { n: "02", title: "الطفل قائد… والأداة مساعد", desc: "نعلّم الطفل أن يقود الذكاء الاصطناعي بوعي: هو صاحب السؤال والفكرة والتقييم، والتقنية أداة في يده لا بديل عن عقله." },
  { n: "03", title: "متابعة وتسجيل خطوة بخطوة", desc: "في كل حصة يُسجَّل تقدّم الطالب وملاحظاته وتجاربه داخل حسابه، ليطّلع ولي الأمر على تطور ابنه الحقيقي." },
  { n: "04", title: "الصدق والواقعية التربوية", desc: "نركّز على بناء مهارة حقيقية وعقلية نقدية يراها ولي الأمر في تفكير طفله وتطبيقه اليومي، بعيدًا عن الوعود الشكلية." },
  { n: "05", title: "الأمان الرقمي قبل كل شيء", desc: "الطفل دون 13 سنة لا ينشئ حسابات شخصية ولا يشارك بياناته الخاصة في الأدوات، ويكون التطبيق دائمًا بإشراف واعٍ." },
];

const TRUST = [
  { icon: Users, title: "تدريب خصوصي فردي", desc: "تركيز كامل على طفلك، مع مراعاة عمره وسرعة استيعابه وميوله الشخصية في الأمثلة والأنشطة." },
  { icon: ShieldCheck, title: "خصوصية الأطفال في صميم التصميم", desc: "حساب الطالب يضم اسمه الأول وتقدّمه وتجاربه في الحصص التي درسها فقط، دون تشتيت أو بيانات حساسة." },
  { icon: LineChart, title: "الشفافية مع ولي الأمر", desc: "تواصل مباشر مع المدرب محمد البخيتي عبر الهاتف والواتساب لمتابعة مستوى الطالب وتنسيق مواعيده." },
  { icon: HeartHandshake, title: "مخرجات عملية ملموسة", desc: "يخرج الطفل باختبارات منجزة، وتجارب محفوظة، ومشروع ختامي يجمع القصة والصورة والصوت والفيديو." },
];

export default function TrainerPage() {
  return (
    <div className="bg-paper">
      {/* Hero */}
      <section className="noise-layer relative overflow-hidden bg-mesh">
        <div className="bg-grid-light absolute inset-0 opacity-60 [mask-image:radial-gradient(65%_70%_at_50%_20%,#000,transparent)]" aria-hidden />
        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[0.85fr_1.15fr] lg:py-20">
          <Reveal className="relative mx-auto w-full max-w-[420px]">
            <div className="absolute -inset-4 rounded-[3rem] bg-gradient-to-tr from-brand-500/30 via-blush-500/20 to-spark-400/30 blur-2xl" aria-hidden />
            <div className="relative overflow-hidden rounded-[2.6rem] border-[6px] border-white shadow-soft">
              <Image
                src="/images/trainer.png"
                alt={`المدرب ${BRAND.trainer} — مدرب الذكاء الاصطناعي للأطفال`}
                width={840}
                height={1000}
                priority
                sizes="(max-width:1024px) 90vw, 38vw"
                className="aspect-[4/5] w-full object-cover object-top"
              />
            </div>
            <div className="glass absolute -bottom-5 right-1/2 flex translate-x-1/2 items-center gap-3 rounded-2xl px-5 py-3.5 sm:right-6 sm:translate-x-0">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-spark-400 text-ink-950"><Crown size={22} /></span>
              <div className="whitespace-nowrap">
                <p className="text-[14.5px] font-black text-ink-950">{BRAND.trainer}</p>
                <p className="text-[11.5px] font-bold text-ink-500">مدرب ومصمم المنهج · دروس خصوصية</p>
              </div>
            </div>
          </Reveal>

          <div>
            <Reveal><span className="eyebrow"><GraduationCap size={15} /> قسم المدرب</span></Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-5 text-balance text-4xl font-bold leading-[1.22] text-ink-950 sm:text-5xl md:text-[3.3rem]">
                المدرب {BRAND.trainer}
                <span className="text-gradient mt-2 block text-[0.6em] font-bold leading-[1.5]">خطة مدروسة، ومنهج متدرج، ومتابعة يومية لتقدّم طفلك</span>
              </h1>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-6 text-[16.5px] leading-9 text-ink-600">
                مدرب متخصص في تعليم الذكاء الاصطناعي للأطفال من <strong className="font-black text-ink-900">6 إلى 13 سنة</strong> عبر دروس خصوصية فردية. لا نعتمد على التلقين العشوائي ولا المشاهدة السلبية، بل نسير مع الطالب في <strong className="font-black text-ink-900">4 جزر تعلم</strong> واضحة، ونسجّل تقدمه وتجاربه خطوة بخطوة كل يوم.
              </p>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Stars rating={5} size={18} />
                <p className="text-[14px] font-black text-ink-800">تواصل مباشر مع المدرب طوال الرحلة</p>
              </div>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/#pricing" className="btn-primary btn-lg">
                  <CalendarCheck size={19} /> احجز موعدًا لولدك
                </Link>
                <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg bg-mint-600 text-white hover:bg-mint-500">
                  <MessageCircle size={19} /> واتساب: <span dir="ltr">{BRAND.phoneDisplay}</span>
                </a>
                <a href={BRAND.telUrl} className="btn-outline btn-lg">
                  <Phone size={18} /> اتصال مباشر
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Credentials */}
      <section className="container-x relative z-10 -mt-4 pb-8">
        <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CREDENTIALS.map((c) => (
            <StaggerItem key={c.label}>
              <div className="card h-full p-6 text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><c.icon size={24} /></span>
                <p className="text-gradient mt-3 font-display text-3xl font-bold tnum sm:text-4xl">{c.value}</p>
                <p className="mt-1.5 text-[12.5px] font-bold leading-6 text-ink-500">{c.label}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Story */}
      <section className="section-pad">
        <div className="container-narrow">
          <SectionHeading
            center={false}
            eyebrow={<><Quote size={15} /> لماذا هذا البرنامج؟</>}
            title={<>نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس</>}
          />
          <Reveal delay={0.1}>
            <div className="mt-8 space-y-6 text-[16px] leading-[2.1] text-ink-600">
              <p>
                كثير من الأطفال اليوم يفتحون أدوات الذكاء الاصطناعي بلا فهم ولا توجيه، فيظنون أن الآلة تفكر كالإنسان أو يصدقون كل ما تكتبه دون تحقق. ومن هنا جاءت الحاجة إلى تدريب خصوصي منضبط يضع الطفل على الطريق الصحيح من البداية.
              </p>
              <p>
                داخل هذه المنصة يتابع المدرب <strong className="font-black text-ink-900">{BRAND.trainer}</strong> كل طالب بحسابه الخاص: يفتح له حصصه بالتدريج حسب تقدمه، ويسجّل إنجازه وملاحظاته في كل جلسة، ويعزّز فهمه بتطبيقات عملية واختبارات تشخيصية واضحة.
              </p>
              <p className="rounded-3xl border-r-4 border-brand-500 bg-brand-50/70 p-7 text-[17px] font-bold leading-[2] text-brand-900">
                «هدفي مع كل طفل أن يخرج وهو يفهم كيف يعمل الذكاء الاصطناعي، وكيف يوجّهه بأمر واضح، وكيف يتحقق من نتيجته، وأن ينجز مشروعًا حقيقيًا بيده يفخر به أمام أهله.»
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Principles */}
      <section className="bg-mist py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow={<><BadgeCheck size={15} /> مبادئ التدريب</>} title={<>خمس قواعد يلتزم بها المدرب في كل حصة</>} />
          <Stagger className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <StaggerItem key={p.n} className={i === 4 ? "md:col-span-2 lg:col-span-1" : ""}>
                <article className="card card-hover relative h-full overflow-hidden p-8">
                  <span className="absolute -left-1 -top-4 font-display text-[4.6rem] font-bold leading-none text-brand-100" aria-hidden>{p.n}</span>
                  <h3 className="relative mt-6 text-[19px] font-extrabold leading-9 text-ink-950">{p.title}</h3>
                  <p className="relative mt-2.5 text-[14.5px] leading-8 text-ink-500">{p.desc}</p>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Islands summary */}
      <section className="section-pad">
        <div className="container-x">
          <SectionHeading
            eyebrow={<><Compass size={15} /> جزر التعلم الأربع</>}
            title={<>رحلة منظمة يمر بها طفلك مرحلةً بعد أخرى</>}
          />
          <Stagger className="mt-14 grid gap-5 md:grid-cols-2">
            {PUBLIC_ISLANDS.map((c) => (
              <StaggerItem key={c.id}>
                <article className="card card-hover flex h-full items-start gap-5 p-7">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl text-white shadow-card" style={{ backgroundColor: c.color }}>
                    {c.icon}
                  </span>
                  <div>
                    <p className="text-[12px] font-black" style={{ color: c.color }}>الجزيرة {c.number} · {c.lessonsCount} حصة</p>
                    <h3 className="mt-1 text-[19px] font-extrabold text-ink-950">{c.title}</h3>
                    <p className="mt-2 text-[13.8px] leading-7 text-ink-500">{c.summary}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Trust */}
      <section className="bg-mist py-20 md:py-24">
        <div className="container-x">
          <SectionHeading eyebrow={<><ShieldCheck size={15} /> التزامنا مع الأسرة</>} title={<>تواصل مباشر ومتابعة أمينة</>} />
          <Stagger className="mt-14 grid gap-5 sm:grid-cols-2">
            {TRUST.map((t) => (
              <StaggerItem key={t.title}>
                <article className="card card-hover flex h-full items-start gap-5 p-8">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-mint-500/15 text-mint-600"><t.icon size={26} /></span>
                  <div>
                    <h3 className="text-[18px] font-extrabold text-ink-950">{t.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-8 text-ink-500">{t.desc}</p>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>

          <Reveal className="mt-16">
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-l from-brand-700 via-brand-600 to-brand-500 p-9 text-center text-white shadow-glow-brand md:p-14">
              <div className="bg-grid-dark absolute inset-0 opacity-25" aria-hidden />
              <div className="relative mx-auto max-w-2xl">
                <Sparkles size={34} className="mx-auto text-spark-300" />
                <h2 className="mt-4 text-balance text-3xl font-bold leading-[1.4] md:text-4xl">هل أنت مستعد لبدء رحلة ولدك بخطة واضحة؟</h2>
                <p className="mt-4 text-[15.5px] leading-9 text-white/85">احجز موعدًا لولدك الآن أو تواصل مباشرة مع المدرب {BRAND.trainer} عبر الواتساب والهاتف.</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link href="/#pricing" className="btn-spark btn-lg"><CalendarCheck size={19} /> احجز موعدًا لولدك</Link>
                  <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lg bg-mint-600 text-white hover:bg-mint-500">
                    <MessageCircle size={19} /> واتساب <ArrowLeft size={17} />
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
