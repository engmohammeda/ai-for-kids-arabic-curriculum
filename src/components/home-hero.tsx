"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles, Brain, Star, CalendarCheck, MessageCircle, Compass } from "lucide-react";
import { useEnroll } from "@/components/providers";
import { ProgressRing } from "@/components/ui";
import { BRAND } from "@/lib/core";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: [0.22, 1, 0.36, 1] as const } },
};

const AVATAR_FACES = [
  { ch: "س", bg: "linear-gradient(135deg,#6c52ff,#9b87ff)" },
  { ch: "ع", bg: "linear-gradient(135deg,#12b5a5,#5eead4)" },
  { ch: "ن", bg: "linear-gradient(135deg,#f4529c,#fda4cf)" },
  { ch: "ي", bg: "linear-gradient(135deg,#f59306,#fcc450)" },
];

export function HomeHero() {
  const { openEnroll } = useEnroll();

  return (
    <section className="noise-layer relative overflow-hidden bg-mesh">
      <div className="bg-grid-light pointer-events-none absolute inset-0 [mask-image:radial-gradient(75%_65%_at_50%_35%,#000,transparent)]" aria-hidden />
      <div className="pointer-events-none absolute -top-24 left-[8%] h-72 w-72 rounded-full bg-brand-400/25 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute bottom-0 right-[42%] h-72 w-72 rounded-full bg-blush-400/15 blur-3xl" aria-hidden />

      <div className="container-x relative z-10">
        <motion.div variants={container} initial="hidden" animate="show" className="grid items-center gap-12 py-12 md:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-20">
          {/* Copy */}
          <div className="text-center lg:text-start">
            <motion.div variants={item} className="flex justify-center lg:justify-start">
              <span className="eyebrow !py-2 !text-[13px] shadow-card">
                <Sparkles size={15} className="text-spark-500" />
                دروس خصوصية منظمة في الذكاء الاصطناعي · 6–13 سنة
              </span>
            </motion.div>

            <motion.h1 variants={item} className="mt-6 text-balance text-[2.3rem] font-bold leading-[1.2] text-ink-950 sm:text-5xl md:text-[3.5rem] md:leading-[1.16]">
              نُعدّ طفلك ليكون
              <span className="text-gradient relative mx-2 inline-block">قائدًا للذكاء الاصطناعي</span>
              … لا مستخدمًا عاديًا له
            </motion.h1>

            <motion.p variants={item} className="mx-auto mt-6 max-w-xl text-pretty text-[16.5px] leading-9 text-ink-500 lg:mx-0 lg:text-[18px] lg:leading-9">
              تدريب خصوصي فردي يقوده المدرب <strong className="font-extrabold text-ink-900">{BRAND.trainer}</strong> وفق خطة ومنهج مدروس عبر 4 جزر تعلم: من فهم الأساسيات إلى هندسة الأوامر والإنتاجية والإبداع، مع تسجيل تقدم طفلك خطوة بخطوة كل يوم.
            </motion.p>

            <motion.div variants={item} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <button type="button" onClick={() => openEnroll("full-journey")} className="btn-primary btn-lg w-full sm:w-auto">
                <CalendarCheck size={19} />
                احجز موعدًا لولدك
                <ArrowLeft size={18} />
              </button>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline btn-lg w-full border-mint-500/30 text-mint-700 hover:border-mint-600 hover:bg-mint-300/10 sm:w-auto"
              >
                <MessageCircle size={19} className="text-mint-600" />
                واتساب المدرب
              </a>
              <Link href="/#tracks" className="btn btn-lg text-ink-600 hover:text-brand-700">
                <Compass size={18} />
                جزر التعلم
              </Link>
            </motion.div>

            <motion.div variants={item} className="mt-9 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
              <div className="flex -space-x-3 space-x-reverse">
                {AVATAR_FACES.map((a) => (
                  <span
                    key={a.ch}
                    className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-paper text-base font-black text-white shadow-card"
                    style={{ backgroundImage: a.bg }}
                  >
                    {a.ch}
                  </span>
                ))}
                <span className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-paper bg-ink-900 text-[10px] font-black text-white shadow-card">6–13</span>
              </div>
              <div className="text-center sm:text-start">
                <div className="flex items-center justify-center gap-1 sm:justify-start">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={16} className="fill-spark-400 text-spark-400" />
                  ))}
                  <span className="ms-1 text-sm font-black text-ink-900">متابعة شخصية مباشرة</span>
                </div>
                <p className="mt-0.5 text-[13px] font-bold text-ink-500">خطة واضحة لكل طفل · توثيق يومي للتقدّم والاختبارات</p>
              </div>
            </motion.div>
          </div>

          {/* Visual */}
          <motion.div variants={item} className="relative mx-auto w-full max-w-[560px] lg:max-w-none">
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-tr from-brand-500/25 via-blush-500/15 to-spark-400/25 blur-2xl" aria-hidden />
            <div className="relative overflow-hidden rounded-[2.4rem] border-[6px] border-white shadow-soft">
              <Image
                src="/images/hero.png"
                alt="طفلان عربيان يتعلمان الذكاء الاصطناعي في رحلة تعليمية حديثة"
                width={1120}
                height={900}
                priority
                sizes="(max-width: 1024px) 92vw, 46vw"
                className="h-auto w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-950/50 to-transparent" aria-hidden />
              <div className="absolute bottom-4 right-5 left-5 flex items-center justify-between gap-3 text-white">
                <div className="flex items-center gap-2.5">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/15 backdrop-blur-md">
                    <Brain size={20} />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold text-white/75">أربع جزر تعلم متدرجة</p>
                    <p className="text-[14px] font-black">فهم · محادثة · إنتاجية · إبداع</p>
                  </div>
                </div>
                <span className="chip bg-spark-400 text-ink-950">4 جزر</span>
              </div>
            </div>

            {/* Floating: track */}
            <motion.div
              className="glass absolute -right-3 -top-5 flex items-center gap-3 rounded-2xl px-4 py-3 sm:-right-8"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-brand-600 text-white shadow-glow-brand">
                <Brain size={22} />
              </span>
              <div>
                <p className="text-[11px] font-bold text-ink-400">منهج متدرج مدروس</p>
                <p className="text-[14px] font-black text-ink-950">50 حصة عملية</p>
              </div>
            </motion.div>

            {/* Floating: daily tracking */}
            <motion.div
              className="glass absolute -bottom-6 -left-3 flex items-center gap-3 rounded-2xl px-4 py-3 sm:-left-8"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            >
              <ProgressRing value={100} size={54} stroke={6} barClassName="text-mint-500">
                <span className="text-[11px] font-black text-ink-900">يومياً</span>
              </ProgressRing>
              <div>
                <p className="text-[13.5px] font-black text-ink-950">متابعة خطوة بخطوة</p>
                <p className="text-[11.5px] font-bold text-mint-600">نسجّل تقدّم طفلك في كل حصة</p>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
