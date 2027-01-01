"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Rocket, Check, ArrowLeft, Clock, Star, Trophy, BookOpen,
  ClipboardCheck, Target, Crown, Lock, MessageCircle, Phone, LayoutDashboard, GraduationCap, Sparkles,
  Presentation,
} from "lucide-react";
import { ProgressRing, TrackIcon } from "@/components/ui";
import { BRAND, cn, type UserRole } from "@/lib/core";
import type { Track, Lesson, LearnerBrief } from "@/lib/content";

type ProgressRow = { lessonId: string; completedAt: string | null; notes?: string | null };

export function ClassroomView({
  role,
  learner,
  tracks,
  unlockedIds,
  progressMap,
  attemptsCount,
}: {
  role: UserRole;
  learner: LearnerBrief | null;
  tracks: Track[];
  unlockedIds: string[];
  progressMap: Record<string, ProgressRow>;
  attemptsCount: number;
}) {
  const allVisibleLessons: Lesson[] = React.useMemo(
    () => tracks.flatMap((t) => t.lessons ?? []).sort((a, b) => a.trackNumber - b.trackNumber || a.order - b.order),
    [tracks],
  );

  const completedCount = allVisibleLessons.filter((l) => progressMap[l.id]?.completedAt).length;
  const totalUnlocked = allVisibleLessons.length;
  const percent = totalUnlocked > 0 ? Math.round((completedCount / totalUnlocked) * 100) : 0;
  const nextLesson = allVisibleLessons.find((l) => !progressMap[l.id]?.completedAt) ?? allVisibleLessons[0] ?? null;

  return (
    <div className="bg-mesh min-h-screen">
      {/* Header banner */}
      <section className="relative overflow-hidden">
        <div className="bg-dark-mesh absolute inset-0" aria-hidden />
        <div className="bg-grid-dark absolute inset-0 opacity-40" aria-hidden />
        <div className="container-x relative py-12 md:py-16">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            {role === "teacher" ? (
              <div className="flex items-center gap-5">
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-[1.6rem] border-4 border-spark-400/30 bg-spark-400/15 text-spark-300 shadow-soft">
                  <Crown size={36} />
                </span>
                <div>
                  <p className="text-[13px] font-black text-spark-300">حساب المدرب الوحيد · صلاحيات كاملة</p>
                  <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">أهلًا أستاذ {BRAND.trainer}</h1>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-[13.5px] font-bold text-ink-200/80">
                    <span className="chip-dark"><BookOpen size={13} /> 50 حصة كاملة</span>
                    <span className="chip-dark">دليل الإلقاء التقديمي مفعّل</span>
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-5">
                <span className="grid h-20 w-20 shrink-0 place-items-center rounded-[1.6rem] border-4 border-white/15 bg-white/10 text-spark-300 shadow-soft backdrop-blur">
                  <GraduationCap size={36} />
                </span>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[13px] font-black text-spark-300"><Sparkles size={14} /> مرحبًا يا بطل</p>
                  <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">{learner?.name}</h1>
                  <p className="mt-1.5 flex flex-wrap items-center gap-2 text-[13.5px] font-bold text-ink-200/80">
                    {learner?.age ? <span className="chip-dark"><Star size={13} className="fill-spark-400 text-spark-400" /> {learner.age} سنوات</span> : null}
                    <span className="chip-dark"><BookOpen size={13} /> {totalUnlocked} حصة مفتوحة لك</span>
                    <span className="chip-dark"><Check size={13} /> {completedCount} منجزة</span>
                    <span className="chip-dark"><ClipboardCheck size={13} /> {attemptsCount} محاولة اختبار</span>
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-5">
              {role === "student" && (
                <ProgressRing value={percent} size={96} stroke={9} barClassName="text-spark-400" trackClassName="text-white/15">
                  <span className="text-xl font-black text-white tnum">{percent}%</span>
                </ProgressRing>
              )}
              <div className="flex flex-col gap-2">
                {role === "teacher" && (
                  <Link href="/teacher" className="btn-spark btn-sm">
                    <LayoutDashboard size={16} /> لوحة إدارة الطلاب
                  </Link>
                )}
                <Link href="/quiz" className="btn-ghost-light btn-sm">
                  <Trophy size={16} /> الاختبارات
                </Link>
              </div>
            </div>
          </div>

          {/* Next lesson CTA */}
          {nextLesson && (
            <motion.div initial={{ opacity: 1, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="mt-10">
              <Link href={`/classroom/${nextLesson.id}`} className="group flex flex-col items-start justify-between gap-5 rounded-[2rem] border border-white/10 bg-white/[0.08] p-7 backdrop-blur-xl transition-all hover:bg-white/[0.12] md:flex-row md:items-center md:p-8">
                <div className="flex items-center gap-5">
                  <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-spark-400 text-ink-950 shadow-glow-spark">
                    <Rocket size={30} />
                  </span>
                  <div>
                    <p className="text-[12.5px] font-black text-spark-300">
                      {role === "teacher" ? "ادخل الحصة للعرض والتقديم" : "الحصة الحالية في مسارك"}
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-white md:text-2xl">{nextLesson.trackNumber}.{nextLesson.order} — {nextLesson.title}</h2>
                    <p className="mt-1.5 max-w-xl text-[13.5px] leading-7 text-ink-200/75">{nextLesson.objective}</p>
                  </div>
                </div>
                <span className="btn-spark btn-lg shrink-0">
                  افتح الحصة <ArrowLeft size={19} className="transition-transform group-hover:-translate-x-1" />
                </span>
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* Lessons list */}
      <section className="container-x py-12 md:py-16">
        {allVisibleLessons.length === 0 ? (
          <div className="card mx-auto max-w-xl p-10 text-center">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-brand-700">
              <Lock size={28} />
            </span>
            <h2 className="mt-5 text-2xl font-bold text-ink-950">لم تُفتح لك حصص بعد</h2>
            <p className="mt-3 text-[15px] leading-8 text-ink-500">
              في نظامنا لا تظهر كل الحصص دفعة واحدة، بل يفتحها لك المدرب {BRAND.trainer} خطوة بخطوة مع تقدّمك في كل جلسة.
            </p>
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تواصل عبر واتساب"
                title="تواصل عبر واتساب"
                className="grid h-11 w-11 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-700"
              >
                <MessageCircle size={20} />
              </a>
              <a
                href={BRAND.telUrl}
                aria-label="اتصال مباشر"
                title="اتصال مباشر"
                className="grid h-11 w-11 place-items-center rounded-xl border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
              >
                <Phone size={19} />
              </a>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="eyebrow"><Target size={15} /> {role === "teacher" ? "المنهج التدريبي الكامل" : "حصصي وتجاربي"}</span>
                <h2 className="mt-3 text-3xl font-bold text-ink-950">
                  {role === "teacher" ? "جميع الجزر والحصص الخمسون" : "الحصص التي تعلّمتها والمفتوحة لك الآن"}
                </h2>
              </div>
              {role === "student" && (
                <p className="text-[13px] font-bold text-ink-500">
                  تُفتح الحصص التالية تدريجيًا من قِبل المدرب {BRAND.trainer}
                </p>
              )}
            </div>

            {role === "teacher" && (
              <div className="mb-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-brand-200 bg-brand-50/70 p-6 md:flex-row md:items-center">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink-950 text-spark-300">
                    <Presentation size={22} />
                  </span>
                  <div>
                    <p className="text-[12px] font-bold text-brand-700">الجلسة 0 · التقييم والتعارف أمام ولي الأمر</p>
                    <h3 className="mt-0.5 text-lg font-bold text-ink-950">الجلسة الأولى التأسيسية التقييمية (35 دقيقة)</h3>
                    <p className="mt-1 text-[13.5px] text-ink-600">
                      العرض التقديمي التفاعلي الكامل مع القاعدة الثلاثية ومنشئ البرومبت ودليل الإلقاء السري ومعايير التقييم.
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link href="/foundation?present=1" className="btn-primary btn-sm">
                    <Presentation size={15} /> تشغيل العرض الآن
                  </Link>
                  <Link href="/foundation" className="btn-outline btn-sm">
                    دليل المدرب والملخص
                  </Link>
                </div>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              {tracks.map((track) => {
                const trackLessons = (track.lessons ?? []).filter((l) => role === "teacher" || unlockedIds.includes(l.id));
                if (trackLessons.length === 0) return null;
                const done = trackLessons.filter((l) => progressMap[l.id]?.completedAt).length;
                const pct = Math.round((done / trackLessons.length) * 100);
                return (
                  <div key={track.id} className="card overflow-hidden">
                    <div className="flex items-center gap-4 p-6 pb-5" style={{ background: `linear-gradient(120deg, ${track.color}14, transparent 65%)` }}>
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-card" style={{ backgroundColor: track.color }}>
                        <TrackIcon trackNumber={track.number} size={26} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[18px] font-extrabold text-ink-950">{track.number}. {track.title}</h3>
                        <p className="text-[12.5px] font-bold text-ink-400">{track.subtitle}</p>
                        <div className="mt-2 flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink-900/10">
                            <div className="h-full rounded-full transition-all duration-700" style={{ backgroundColor: track.color, width: `${pct}%` }} />
                          </div>
                          <span className="text-[12px] font-black tnum" style={{ color: track.color }}>{done}/{trackLessons.length}</span>
                        </div>
                      </div>
                      <Link href={`/quiz/${track.id}`} className="btn-icon shrink-0" title="اختبار الجزيرة" aria-label={`اختبار ${track.title}`}>
                        <ClipboardCheck size={18} />
                      </Link>
                    </div>
                    <ul className="max-h-[26rem] space-y-0.5 overflow-y-auto px-3 pb-4">
                      {trackLessons.map((lesson) => {
                        const doneRow = !!progressMap[lesson.id]?.completedAt;
                        return (
                          <li key={lesson.id}>
                            <Link href={`/classroom/${lesson.id}`} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-brand-50/80">
                              <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11.5px] font-black transition-all", doneRow ? "bg-mint-500 text-white" : "border-2 border-ink-900/12 text-ink-500 group-hover:border-brand-400 group-hover:text-brand-700")}>
                                {doneRow ? <Check size={15} strokeWidth={3.2} /> : lesson.order}
                              </span>
                              <span className={cn("min-w-0 flex-1 truncate text-[13.8px] font-bold", doneRow ? "text-ink-500" : "text-ink-800")}>
                                {lesson.title}
                              </span>
                              {lesson.suitableFor11 && <Star size={13} className="shrink-0 fill-spark-400 text-spark-400" />}
                              <Clock size={13} className="shrink-0 text-ink-300" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
