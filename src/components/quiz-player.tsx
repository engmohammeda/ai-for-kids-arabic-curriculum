"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ArrowLeft, RotateCcw, Trophy, Check, X, CheckCircle2, XCircle, Clock,
  ClipboardCheck, ArrowRight, Target, Award, Home,
} from "lucide-react";
import quizzesRaw from "@/data/quizzes.json";
import curriculumJson from "@/data/curriculum.json";
import { ProgressRing } from "@/components/ui";
import { BRAND, cn, type UserRole } from "@/lib/core";

type Q = { id: string; lessonId?: string; question: string; options: string[]; correctIndex: number; explanation: string };
type Quiz = { trackId: string; title: string; subtitle: string; passPercent: number; questions: Q[] };
const quizzes = quizzesRaw as unknown as { quizzes: Quiz[] };
const lessonTitle = new Map((curriculumJson.lessons as unknown as { id: string; title: string }[]).map((l) => [l.id, l.title]));

export function QuizPlayerClient({ trackId, role, hasLearner }: { trackId: string; role: UserRole; hasLearner: boolean }) {
  const quiz = React.useMemo<Quiz | null>(() => {
    if (trackId === "mixed") {
      const all = quizzes.quizzes.flatMap((q) => q.questions);
      return {
        trackId: "mixed",
        title: "الاختبار الشامل لقادة الذكاء",
        subtitle: "10 أسئلة مختارة من الجزر الأربع",
        passPercent: 70,
        questions: all.filter((_, i) => i % 3 === 0).slice(0, 10),
      };
    }
    return quizzes.quizzes.find((q) => q.trackId === trackId) ?? null;
  }, [trackId]);

  const [stage, setStage] = React.useState<"intro" | "play" | "result">("intro");
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [answers, setAnswers] = React.useState<Record<string, number>>({});
  const [elapsed, setElapsed] = React.useState(0);
  const startRef = React.useRef<number>(Date.now());
  const savedRef = React.useRef(false);

  React.useEffect(() => {
    document.title = quiz ? `${quiz.title} | الاختبارات · ${BRAND.name}` : `اختبار | ${BRAND.name}`;
  }, [quiz]);

  const total = quiz?.questions.length ?? 0;
  const current: Q | undefined = quiz?.questions[idx];
  const score = React.useMemo(() => {
    if (!quiz) return 0;
    return quiz.questions.filter((q) => answers[q.id] === q.correctIndex).length;
  }, [answers, quiz]);
  const percent = total ? Math.round((score / total) * 100) : 0;
  const passed = percent >= (quiz?.passPercent ?? 70);

  function start() {
    setStage("play");
    setIdx(0);
    setPicked(null);
    setAnswers({});
    savedRef.current = false;
    startRef.current = Date.now();
  }

  function choose(i: number) {
    if (picked !== null || !current) return;
    setPicked(i);
    setAnswers((a) => ({ ...a, [current.id]: i }));
  }

  function next() {
    if (!quiz) return;
    if (idx < quiz.questions.length - 1) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setElapsed(Math.max(1, Math.round((Date.now() - startRef.current) / 1000)));
      setStage("result");
    }
  }

  React.useEffect(() => {
    if (stage !== "result" || !quiz) return;
    if (passed) {
      const t = setTimeout(() => {
        confetti({ particleCount: 130, spread: 80, origin: { y: 0.65 }, zIndex: 130 });
        setTimeout(() => confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, zIndex: 130 }), 250);
        setTimeout(() => confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, zIndex: 130 }), 420);
      }, 250);
      return () => clearTimeout(t);
    }
  }, [stage, passed, quiz]);

  React.useEffect(() => {
    if (stage !== "result" || !quiz || (!hasLearner && role !== "teacher") || savedRef.current) return;
    savedRef.current = true;
    fetch("/api/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "attempt", trackId: quiz.trackId, score, total, answers }),
    }).catch(() => null);
  }, [stage, quiz, hasLearner, role, score, total, answers]);

  if (!quiz) {
    return (
      <div className="container-x grid min-h-[70vh] place-items-center py-20 text-center">
        <div>
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-[2rem] bg-brand-50 text-brand-600"><ClipboardCheck size={36} /></span>
          <h1 className="mt-6 text-3xl font-bold text-ink-950">لم نعثر على هذا الاختبار</h1>
          <Link href="/quiz" className="btn-primary mt-7">كل الاختبارات <ArrowLeft size={18} /></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-mesh min-h-screen pb-24">
      {/* Top bar */}
      <div className="border-b border-ink-900/[0.06] bg-white/70 backdrop-blur-xl">
        <div className="container-x flex h-16 items-center justify-between gap-3">
          <Link href="/quiz" className="inline-flex items-center gap-2 text-[14px] font-black text-ink-600 transition-colors hover:text-brand-700">
            <ArrowRight size={18} /> قسم الاختبارات
          </Link>
          <span className="hidden items-center gap-2 text-[13px] font-black text-brand-700 sm:inline-flex">
            <ClipboardCheck size={17} /> {quiz.title}
          </span>
          <Link href="/classroom" className="btn-icon !h-10 !w-10" aria-label="الحصص"><Home size={18} /></Link>
        </div>
      </div>

      <div className="container-x pt-10 md:pt-14">
        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div key="intro" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5 }} className="mx-auto max-w-3xl">
              <div className="card relative overflow-hidden p-8 text-center shadow-soft md:p-12">
                <div className="absolute -top-20 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-brand-500/15 blur-3xl" aria-hidden />
                <span className="relative mx-auto grid h-20 w-20 place-items-center rounded-[1.8rem] bg-gradient-to-br from-brand-600 to-blush-500 text-white shadow-glow-brand">
                  <ClipboardCheck size={38} />
                </span>
                <h1 className="relative mt-6 text-balance text-3xl font-bold leading-[1.3] text-ink-950 md:text-[2.6rem]">{quiz.title}</h1>
                <p className="relative mt-2 text-[15px] font-black text-brand-700">{quiz.subtitle}</p>

                <div className="relative mt-7 flex flex-wrap items-center justify-center gap-2.5">
                  <span className="chip-brand !px-4 !py-2"><Target size={15} /> {total} أسئلة</span>
                  <span className="chip-mint !px-4 !py-2"><Trophy size={15} /> نسبة الإتقان {quiz.passPercent}%</span>
                  <span className="chip-spark !px-4 !py-2"><Clock size={15} /> ~{Math.max(3, Math.round(total * 0.9))} دقائق</span>
                </div>

                <div className="relative mx-auto mt-8 max-w-xl space-y-2.5 text-start">
                  {[
                    "اختر إجابة واحدة لكل سؤال، وسيظهر لك شرح الإجابة فورًا.",
                    "لا توجد عقوبة على الخطأ؛ كل سؤال فرصة لفهم أعمق.",
                    "في النهاية تحصل على نتيجتك ومراجعة كاملة، وتُحفظ المحاولة في ملفك ليراها المدرب.",
                  ].map((t, i) => (
                    <div key={t} className="flex items-start gap-3 rounded-2xl bg-mist p-4">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-600 text-[13px] font-black text-white">{i + 1}</span>
                      <p className="text-[14px] font-bold leading-7 text-ink-700">{t}</p>
                    </div>
                  ))}
                </div>

                <button type="button" onClick={start} className="btn-primary btn-lg relative mt-9 !px-12">
                  ابدأ الاختبار
                  <ArrowLeft size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {stage === "play" && current && (
            <motion.div key={`play-${idx}`} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.4 }} className="mx-auto max-w-3xl">
              <div className="mb-5">
                <div className="mb-2.5 flex items-center justify-between text-[13px] font-black">
                  <span className="text-brand-700">السؤال {idx + 1} من {total}</span>
                  <span className="text-ink-400 tnum">{Math.round(((idx + (picked !== null ? 1 : 0)) / total) * 100)}%</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-ink-900/10">
                  <motion.div className="h-full rounded-full bg-gradient-to-l from-brand-600 to-blush-500" animate={{ width: `${((idx + (picked !== null ? 1 : 0)) / total) * 100}%` }} transition={{ duration: 0.4 }} />
                </div>
              </div>

              <div className="card p-7 md:p-9">
                {current.lessonId && lessonTitle.get(current.lessonId) && (
                  <span className="chip bg-brand-50 text-brand-700"><ClipboardCheck size={13} /> من حصة: {lessonTitle.get(current.lessonId)}</span>
                )}
                <h2 className="mt-4 text-balance text-[21px] font-bold leading-[1.85] text-ink-950 md:text-[24px]">{current.question}</h2>

                <div className="mt-7 grid gap-3">
                  {current.options.map((opt, i) => {
                    const revealed = picked !== null;
                    const isCorrect = i === current.correctIndex;
                    const isPicked = i === picked;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => choose(i)}
                        disabled={revealed}
                        className={cn(
                          "flex items-center justify-between gap-4 rounded-2xl border-2 px-5 py-4 text-start text-[15px] font-bold transition-all",
                          !revealed && "border-ink-900/10 bg-white hover:-translate-y-0.5 hover:border-brand-400 hover:bg-brand-50/50 active:scale-[0.99]",
                          revealed && isCorrect && "border-mint-500 bg-mint-300/15 text-mint-700",
                          revealed && isPicked && !isCorrect && "border-red-400 bg-red-50 text-red-600",
                          revealed && !isCorrect && !isPicked && "border-ink-900/[0.07] text-ink-400",
                        )}
                      >
                        <span className="flex items-center gap-3.5">
                          <span className={cn(
                            "grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[14px] font-black",
                            !revealed && "bg-mist text-ink-600",
                            revealed && isCorrect && "bg-mint-500 text-white",
                            revealed && isPicked && !isCorrect && "bg-red-500 text-white",
                            revealed && !isCorrect && !isPicked && "bg-ink-100 text-ink-400",
                          )}>
                            {revealed && isCorrect ? <Check size={18} strokeWidth={3.2} /> : revealed && isPicked && !isCorrect ? <X size={18} strokeWidth={3.2} /> : ["أ", "ب", "ج", "د"][i]}
                          </span>
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {picked !== null && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className={cn("mt-5 flex items-start gap-3 rounded-2xl p-5", picked === current.correctIndex ? "bg-mint-300/15 text-mint-800" : "bg-spark-50 text-spark-800")}>
                        {picked === current.correctIndex ? <CheckCircle2 size={22} className="mt-0.5 shrink-0 text-mint-600" /> : <XCircle size={22} className="mt-0.5 shrink-0 text-spark-600" />}
                        <div>
                          <p className="text-[15px] font-black">{picked === current.correctIndex ? "إجابة صحيحة! أحسنت 🌟" : "إجابة قابلة للتحسين — وهذا هو التعلم الحقيقي"}</p>
                          <p className="mt-1.5 text-[13.8px] font-semibold leading-8">{current.explanation}</p>
                        </div>
                      </div>
                      <div className="mt-6 flex justify-end">
                        <button type="button" onClick={next} className="btn-primary btn-lg">
                          {idx === total - 1 ? "اعرض النتيجة" : "السؤال التالي"}
                          <ArrowLeft size={19} />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {stage === "result" && (
            <motion.div key="result" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mx-auto max-w-4xl space-y-6">
              <div className="noise-layer relative overflow-hidden rounded-[2.2rem] bg-dark-mesh p-8 text-center text-white shadow-soft md:p-12">
                <div className="bg-grid-dark absolute inset-0 opacity-30" aria-hidden />
                <div className="relative flex flex-col items-center">
                  <ProgressRing value={percent} size={150} stroke={13} barClassName={passed ? "text-mint-400" : "text-spark-400"} trackClassName="text-white/15">
                    <span className="text-4xl font-black tnum">{percent}%</span>
                  </ProgressRing>
                  <h1 className="mt-6 text-balance text-3xl font-bold md:text-4xl">
                    {percent >= 90 ? "أداء استثنائي.. أنت قائد ذكاء صغير! 🏆" : passed ? "إتقان رائع! واصل التقدّم 🎉" : "بداية واعدة.. المراجعة تصنع الأبطال 💪"}
                  </h1>
                  <p className="mt-3 max-w-xl text-[15px] leading-8 text-ink-200/85">
                    {passed
                      ? `أجبت عن ${score} من ${total} أسئلة بشكل صحيح في ${elapsed} ثانية. تم تسجيل نتيجتك في ملفك ليطّلع عليها المدرب ${BRAND.trainer}.`
                      : `أجبت عن ${score} من ${total}. راجع حصصك ثم أعد المحاولة — الاختبار مرآة فهم وليس حكمًا نهائيًا.`}
                  </p>

                  {passed && (
                    <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35, type: "spring", stiffness: 200, damping: 13 }} className="mt-6 flex items-center gap-3 rounded-full border border-spark-300/40 bg-spark-400/15 px-6 py-3">
                      <Award size={24} className="text-spark-300" />
                      <span className="text-[15px] font-black text-spark-200">وسام إتقان: {quiz.title}</span>
                    </motion.div>
                  )}

                  <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={start} className="btn-spark btn-lg"><RotateCcw size={18} /> إعادة الاختبار</button>
                    <Link href="/quiz" className="btn-ghost-light btn-lg"><ArrowRight size={18} /> كل الاختبارات</Link>
                    <Link href="/classroom" className="btn-primary btn-lg">العودة لحصصي <ArrowLeft size={18} /></Link>
                  </div>
                </div>
              </div>

              <div className="card p-7 md:p-9">
                <h2 className="flex items-center gap-2.5 text-xl font-bold text-ink-950"><ClipboardCheck size={22} className="text-brand-600" /> مراجعة الإجابات مع الشرح</h2>
                <div className="mt-6 space-y-4">
                  {quiz.questions.map((q, i) => {
                    const given = answers[q.id];
                    const ok = given === q.correctIndex;
                    return (
                      <div key={q.id} className={cn("rounded-2xl border-2 p-5", ok ? "border-mint-500/30 bg-mint-300/[0.07]" : "border-red-300/40 bg-red-50/60")}>
                        <div className="flex items-start gap-3">
                          <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-xl text-white", ok ? "bg-mint-500" : "bg-red-500")}>
                            {ok ? <Check size={17} strokeWidth={3.2} /> : <X size={17} strokeWidth={3.2} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-[14.5px] font-black leading-8 text-ink-950">{i + 1}. {q.question}</p>
                            <p className="mt-2 flex items-start gap-2 text-[13.5px] font-bold leading-7 text-mint-700">
                              <Check size={16} strokeWidth={3} className="mt-1 shrink-0" /> الإجابة الصحيحة: {q.options[q.correctIndex]}
                            </p>
                            {given !== undefined && !ok && (
                              <p className="mt-1 flex items-start gap-2 text-[13.5px] font-bold leading-7 text-red-600">
                                <X size={16} strokeWidth={3} className="mt-1 shrink-0" /> إجابتك: {q.options[given]}
                              </p>
                            )}
                            <p className="mt-2 rounded-xl bg-white/80 p-3.5 text-[13px] font-semibold leading-7 text-ink-600 ring-1 ring-ink-900/[0.05]">{q.explanation}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
