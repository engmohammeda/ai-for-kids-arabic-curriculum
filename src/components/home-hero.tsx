"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, CalendarCheck, MessageCircle, Compass, Phone } from "lucide-react";
import { useEnroll } from "@/components/providers";
import { BRAND } from "@/lib/core";

const item = {
  hidden: { opacity: 1, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } },
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.04 } },
};

export function HomeHero() {
  const { openEnroll } = useEnroll();

  return (
    <section className="relative overflow-hidden bg-white">
      <div className="container-x py-14 sm:py-16 lg:py-24">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16"
        >
          {/* Copy column */}
          <div className="text-start">
            <motion.p variants={item} className="eyebrow">
              تدريب خصوصي في الذكاء الاصطناعي · 6–13 سنة
            </motion.p>

            <motion.h1
              variants={item}
              className="mt-5 text-balance font-display text-[2.25rem] font-bold leading-[1.2] tracking-[-0.02em] text-ink-950 sm:text-[2.85rem] lg:text-[3.4rem] lg:leading-[1.15]"
            >
              نُعدّ طفلك ليكون{" "}
              <span className="text-brand-700">قائدًا للذكاء الاصطناعي</span>… لا
              مستخدمًا عاديًا له
            </motion.h1>

            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-pretty text-[16px] leading-[1.9] text-ink-600 sm:text-[17.5px]"
            >
              نحن لا نمشي عشوائيًا… بل بخطة ومنهج مدروس يقوده المدرب{" "}
              <strong className="font-bold text-ink-950">{BRAND.trainer}</strong>{" "}
              عبر أربع جزر تعلم متدرجة، ونتابع تقدّم طفلك ونسجّله خطوة بخطوة كل يوم.
            </motion.p>

            <motion.div
              variants={item}
              className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
            >
              <button
                type="button"
                onClick={() => openEnroll("online")}
                className="btn-primary btn-lg w-full sm:w-auto"
              >
                <CalendarCheck size={18} />
                احجز موعدًا لولدك
                <ArrowLeft size={16} />
              </button>
              <Link
                href="/#tracks"
                className="btn-outline btn-lg w-full sm:w-auto"
              >
                <Compass size={18} />
                استكشف جزر التعلم
              </Link>
            </motion.div>

            <motion.div
              variants={item}
              className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ink-200 pt-6 text-[13.5px] font-medium text-ink-500 sm:justify-start"
            >
              <span className="font-semibold text-ink-800">
                متابعة مباشرة مع المدرب {BRAND.trainer}
              </span>
              <div className="flex items-center gap-2">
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
            </motion.div>
          </div>

          {/* Clean editorial visual — no floating badges or overlaps */}
          <motion.div variants={item} className="w-full">
            <div className="overflow-hidden rounded-2xl border border-ink-200 bg-paper">
              <div className="relative aspect-[5/4] w-full overflow-hidden">
                <Image
                  src="/images/hero.jpg"
                  alt="طفلان عربيان يتعلمان الذكاء الاصطناعي في رحلة تعليمية حديثة"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink-200 bg-white px-5 py-3.5 text-[13px] font-semibold text-ink-600">
                <span className="text-ink-950">أربع جزر تعلم مترابطة</span>
                <span className="text-ink-500">فهم · محادثة · إنتاجية · إبداع</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
