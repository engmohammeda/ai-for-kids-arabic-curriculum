"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import {
  ChevronLeft, ArrowLeft, ArrowRight, Clock, Users, Star, Target, Lightbulb,
  FlaskConical, KeyRound, Quote, Presentation, Check, CheckCircle2, NotebookPen,
  ShieldCheck, ClipboardCheck, Rocket, X, AlertTriangle, Globe, Send, Crown, Sparkles,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/components/providers";
import { CopyButton, TrackIcon } from "@/components/ui";
import { BRAND, cn, type UserRole } from "@/lib/core";
import type { Lesson, Track, LearnerBrief } from "@/lib/content";

type LessonNavTarget = { id: string; title: string; trackNumber?: number; order?: number };

export function LessonRoomClient({
  role,
  learner,
  lesson,
  track,
  prev,
  next,
  hasTrackQuiz,
  initialCompleted,
  initialNotes,
}: {
  role: UserRole;
  learner: LearnerBrief | null;
  lesson: Lesson;
  track: Track;
  prev: LessonNavTarget | null;
  next: LessonNavTarget | null;
  hasTrackQuiz: boolean;
  initialCompleted: boolean;
  initialNotes: string;
}) {
  const { toast } = useToast();
  const isTeacher = role === "teacher";

  const [notes, setNotes] = React.useState(initialNotes);
  const [saveState, setSaveState] = React.useState<"idle" | "saving" | "saved">("idle");
  const [completed, setCompleted] = React.useState(initialCompleted);
  const [busy, setBusy] = React.useState(false);
  const [present, setPresent] = React.useState(false);
  const [seg, setSeg] = React.useState(0);
  const [presentEnded, setPresentEnded] = React.useState(false);
  const [answerOpen, setAnswerOpen] = React.useState(false);
  const [activityDone, setActivityDone] = React.useState(false);
  const firstRenderRef = React.useRef(true);

  React.useEffect(() => {
    document.title = `${lesson.title} · الحصة ${track.number}.${lesson.order} | ${BRAND.name}`;
    window.scrollTo({ top: 0 });
  }, [lesson.title, track.number, lesson.order]);

  /* Debounced notes autosave for logged-in student */
  React.useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (role !== "student" || !learner) return;
    setSaveState("saving");
    const t = setTimeout(async () => {
      await fetch("/api/learn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "progress", lessonId: lesson.id, notes }),
      }).catch(() => null);
      setSaveState("saved");
      setTimeout(() => setSaveState((s) => (s === "saved" ? "idle" : s)), 1600);
    }, 750);
    return () => clearTimeout(t);
  }, [notes, role, learner, lesson.id]);

  /* Presentation keyboard (Teacher only) */
  React.useEffect(() => {
    if (!present || !isTeacher) return;
    const segments = lesson.teacherScript ?? [];
    const onKey = (e: KeyboardEvent) => {
      const total = segments.length;
      if (e.key === "Escape") setPresent(false);
      if (e.key === "ArrowLeft") {
        setSeg((s) => {
          const nextSeg = Math.min(total, s + 1);
          if (nextSeg >= total) setPresentEnded(true);
          return nextSeg;
        });
      }
      if (e.key === "ArrowRight") setSeg((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [present, isTeacher, lesson.teacherScript]);

  const segments = isTeacher ? lesson.teacherScript ?? [] : [];
  const isEndScreen = segments.length > 0 && seg >= segments.length;

  function startPresentation() {
    setSeg(0);
    setPresent(true);
  }

  function finishPresentation() {
    setSeg(segments.length);
    setPresentEnded(true);
  }

  function replayPresentation() {
    setSeg(0);
    setPresent(true);
  }

  function celebrate() {
    const defaults = { spread: 70, ticks: 220, gravity: 0.9, scalar: 1.05, zIndex: 130 };
    confetti({ ...defaults, particleCount: 90, origin: { y: 0.75 } });
    setTimeout(() => confetti({ ...defaults, particleCount: 45, angle: 60, spread: 60, origin: { x: 0, y: 0.8 } }), 180);
    setTimeout(() => confetti({ ...defaults, particleCount: 45, angle: 120, spread: 60, origin: { x: 1, y: 0.8 } }), 320);
  }

  async function toggleComplete() {
    if (role !== "student" || !learner) {
      toast("يُسجّل الطالب إنجاز حصته من حسابه، أو تتابع أنت تقدّمه من لوحة المدرب", "info");
      return;
    }
    const nextValue = !completed;
    setBusy(true);
    const res = await fetch("/api/learn", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "progress", lessonId: lesson.id, completed: nextValue, notes }),
    });
    setBusy(false);
    if (res.ok) {
      setCompleted(nextValue);
      if (nextValue) {
        celebrate();
        toast(`مبروك يا ${learner.name}! أكملت حصة «${lesson.title}»`);
      } else {
        toast("أُلغي تعليم إكمال الحصة", "info");
      }
    } else {
      toast("تعذر حفظ التقدم، حاول مرة أخرى", "error");
    }
  }

  return (
    <div className="bg-mesh min-h-screen">
      {/* Header */}
      <section className="relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${track.color}14, transparent 55%), #faf8f4` }}>
        <div className="container-x relative py-8 md:py-10">
          <nav className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-ink-400" aria-label="مسار التنقل">
            <Link href="/classroom" className="hover:text-brand-700">{isTeacher ? "غرفة الحصّة" : "حصصي"}</Link>
            <ChevronLeft size={14} />
            <span>{track.title}</span>
            <ChevronLeft size={14} />
            <span className="text-ink-700">الحصة {track.number}.{lesson.order}</span>
          </nav>

          <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip text-white" style={{ backgroundColor: track.color }}>
                  <TrackIcon trackNumber={track.number} size={14} /> الجزيرة {track.number} · {track.title}
                </span>
                <span className="chip bg-white text-ink-600 shadow-card"><Clock size={13} /> {lesson.duration} دقيقة</span>
                {(lesson.ages ?? []).map((a) => (
                  <span key={a} className="chip bg-white text-ink-600 shadow-card"><Users size={13} /> {a} سنة</span>
                ))}
                {lesson.suitableFor11 && (
                  <span className="chip bg-spark-400 text-ink-950"><Star size={13} className="fill-ink-950" /> مناسب لعمر 11</span>
                )}
              </div>
              <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.3] text-ink-950 sm:text-4xl md:text-[2.6rem]">
                {track.number}.{lesson.order} — {lesson.title}
              </h1>
              {lesson.objective && (
                <p className="mt-4 flex items-start gap-2.5 text-[15.5px] font-semibold leading-9 text-ink-600">
                  <Target size={20} className="mt-1.5 shrink-0 text-brand-600" />
                  <span><strong className="font-black text-ink-900">هدف الحصة: </strong>{lesson.objective}</span>
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              {isTeacher && segments.length > 0 && (
                <button type="button" onClick={startPresentation} className="btn-dark">
                  <Presentation size={18} /> {presentEnded ? "إعادة العرض التقديمي" : "وضع العرض التقديمي"}
                </button>
              )}
              {role === "student" && (
                <button type="button" onClick={toggleComplete} disabled={busy} className={cn("btn btn-lg", completed ? "bg-mint-500 text-white hover:bg-mint-600" : "btn-primary")}>
                  {busy ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : completed ? <CheckCircle2 size={20} /> : <Check size={20} strokeWidth={3} />}
                  {completed ? "الحصة مكتملة" : "علّم الحصة منجزة"}
                </button>
              )}
              {isTeacher && (
                <Link href="/teacher" className="btn-primary">
                  <Crown size={17} /> لوحة المدرب
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-8 pb-24 pt-4 lg:grid-cols-[minmax(0,1fr)_350px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          {/* Hook */}
          {lesson.hook && (
            <motion.section initial={{ opacity: 1, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }} className="relative overflow-hidden rounded-[2rem] bg-ink-950 p-8 text-white shadow-soft md:p-10">
              <div className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
              <Quote size={44} className="relative text-spark-400/80" />
              <p className="relative mt-4 text-balance text-[19px] font-bold leading-[2.1] text-white md:text-[22px]">{lesson.hook}</p>
              <p className="relative mt-5 inline-flex items-center gap-1.5 text-[13px] font-black tracking-wide text-brand-300">
                <Sparkles size={15} /> افتتاحية الحصة
              </p>
            </motion.section>
          )}

          {/* Teacher-ONLY script (NEVER rendered or sent for students/visitors) */}
          {isTeacher && segments.length > 0 && (
            <Section icon={<Presentation size={21} />} tint="brand" title="دليل وسكربت إلقاء المدرب (خاص بك وحدك)" subtitle="لا يظهر هذا القسم للطلاب أو الزوار — مخصص لك أثناء التقديم والشرح">
              <ol className="relative space-y-5 before:absolute before:bottom-4 before:right-[22px] before:top-4 before:w-0.5 before:bg-brand-100">
                {segments.map((text, i) => (
                  <li key={i} className="relative flex gap-4">
                    <span className="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-400 font-display text-[15px] font-bold text-white shadow-glow-brand">{i + 1}</span>
                    <p className="flex-1 rounded-2xl rounded-tr-sm border border-ink-900/[0.06] bg-mist/70 p-5 text-[15px] leading-[2.1] text-ink-800">{text}</p>
                  </li>
                ))}
              </ol>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/[0.08] pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button type="button" onClick={replayPresentation} className="btn-outline btn-sm">
                    {presentEnded ? <RotateCcw size={16} /> : <Presentation size={16} />}
                    {presentEnded ? "إعادة العرض التقديمي" : "افتح في شاشة عرض تقديمي كبيرة"}
                  </button>
                  {next && (
                    <Link href={`/classroom/${next.id}`} className={cn("btn btn-sm", presentEnded ? "btn-primary" : "btn-ghost text-brand-700 hover:bg-brand-50")}>
                      الانتقال للحصة التالية <ArrowLeft size={16} />
                    </Link>
                  )}
                </div>
                {prev && (
                  <Link href={`/classroom/${prev.id}`} className="inline-flex items-center gap-1.5 text-[13px] font-bold text-ink-500 transition-colors hover:text-ink-900">
                    <ArrowRight size={15} /> الحصة السابقة
                  </Link>
                )}
              </div>
            </Section>
          )}

          {/* Key idea */}
          {lesson.keyIdea && (
            <div className="relative overflow-hidden rounded-[2rem] p-8 text-white shadow-glow-brand md:p-9" style={{ backgroundImage: "linear-gradient(135deg,#4a2bd8,#6c52ff 60%,#8b75ff)" }}>
              <div className="bg-grid-dark absolute inset-0 opacity-30" aria-hidden />
              <div className="relative flex items-start gap-4">
                <span className="grid h-13 w-13 shrink-0 place-items-center rounded-2xl bg-white/15 p-3.5"><KeyRound size={26} /></span>
                <div>
                  <p className="text-[13px] font-black tracking-wide text-brand-100">الفكرة المحورية للحصة</p>
                  <p className="mt-2 text-balance text-[20px] font-bold leading-[1.9] md:text-[23px]">{lesson.keyIdea}</p>
                </div>
              </div>
            </div>
          )}

          {/* Example + real example */}
          {(lesson.example || lesson.realExample) && (
            <div className="grid gap-6 md:grid-cols-2">
              {lesson.example && (
                <Section icon={<Lightbulb size={20} />} tint="spark" title="مثال يقرّب الفكرة">
                  <p className="text-[15px] leading-[2.05] text-ink-700">{lesson.example}</p>
                </Section>
              )}
              {lesson.realExample && (
                <Section icon={<Globe size={20} />} tint="mint" title="مثال من العالم الحقيقي">
                  <p className="text-[15px] leading-[2.05] text-ink-700">{lesson.realExample}</p>
                </Section>
              )}
            </div>
          )}

          {/* Misconception */}
          {lesson.misconception && (
            <div className="flex items-start gap-4 rounded-[2rem] border-2 border-spark-300/70 bg-spark-50 p-7 md:p-8">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-spark-400 text-ink-950"><AlertTriangle size={24} /></span>
              <div>
                <p className="text-[15px] font-black text-spark-700">المفهوم الخاطئ الشائع — انتبه له</p>
                <p className="mt-2 text-[15px] font-semibold leading-[2.05] text-ink-800">{lesson.misconception}</p>
                {lesson.keyIdea && (
                  <p className="mt-3 rounded-2xl bg-white/80 p-4 text-[14.5px] font-bold leading-8 text-brand-800 ring-1 ring-brand-100">
                    <Check size={17} className="ml-1 inline text-mint-600" strokeWidth={3} />
                    والصحيح: {lesson.keyIdea}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Activity */}
          {lesson.activity && (
            <div className="rounded-[2rem] border-2 border-mint-500/30 bg-mint-300/[0.08] p-7 md:p-8">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint-500 text-white"><FlaskConical size={24} /></span>
                <div className="flex-1">
                  <p className="text-[15px] font-black text-mint-700">التجربة والنشاط العملي</p>
                  <p className="mt-2 text-[15.5px] font-semibold leading-[2.05] text-ink-800">{lesson.activity}</p>
                  <button
                    type="button"
                    onClick={() => setActivityDone((v) => !v)}
                    className={cn("mt-5 inline-flex items-center gap-2.5 rounded-2xl border-2 px-5 py-3 text-[14px] font-black transition-all active:scale-95", activityDone ? "border-mint-600 bg-mint-500 text-white" : "border-mint-500/40 bg-white text-mint-700 hover:border-mint-500")}
                  >
                    <span className={cn("grid h-6 w-6 place-items-center rounded-lg border-2", activityDone ? "border-white bg-white/20" : "border-mint-500")}>
                      {activityDone && <Check size={15} strokeWidth={3.5} />}
                    </span>
                    {activityDone ? "أنجزت النشاط العملي! أحسنت" : "ضع علامة بعد تنفيذ النشاط"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Prompt example */}
          {lesson.promptExample && (
            <div className="overflow-hidden rounded-[2rem] bg-ink-950 shadow-soft">
              <div className="flex items-center justify-between gap-3 border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex gap-1.5">
                    <i className="h-3 w-3 rounded-full bg-blush-400" />
                    <i className="h-3 w-3 rounded-full bg-spark-400" />
                    <i className="h-3 w-3 rounded-full bg-mint-400" />
                  </span>
                  <span className="text-[13px] font-bold text-ink-200">أمر تطبيقي للتجربة — بإشراف المدرب أو ولي الأمر</span>
                </div>
                <CopyButton text={lesson.promptExample} />
              </div>
              <p className="px-6 py-6 text-[15px] font-semibold leading-[2.1] text-brand-100 md:px-8">{lesson.promptExample}</p>
            </div>
          )}

          {/* Age adaptation (Teacher sees both; student benefits seamlessly) */}
          {isTeacher && lesson.ageAdaptation && Object.keys(lesson.ageAdaptation).length > 0 && (
            <Section icon={<Users size={21} />} tint="brand" title="تكييف الحصة حسب عمر الطالب (خاص بالمدرب)">
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(lesson.ageAdaptation).map(([age, text]) => (
                  <div key={age} className="rounded-2xl border border-ink-900/[0.07] bg-mist/70 p-5">
                    <span className="chip-brand">{age} سنة</span>
                    <p className="mt-3 text-[14.5px] leading-8 text-ink-700">{text}</p>
                  </div>
                ))}
              </div>
            </Section>
          )}

          {/* Check question */}
          {lesson.checkQuestion && (
            <div className="rounded-[2rem] border-2 border-brand-200 bg-brand-50/70 p-7 md:p-8">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-600 text-white"><Send size={22} /></span>
                <div className="flex-1">
                  <p className="text-[15px] font-black text-brand-800">سؤال التحقق — أجب بكلماتك</p>
                  <p className="mt-2 text-[17px] font-bold leading-[2] text-ink-950">{lesson.checkQuestion}</p>
                  {role === "student" && (
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="اكتب إجابتك وتجربتك هنا… (تُحفظ تلقائيًا في ملفك ليراها المدرب)"
                      className="input-field mt-4 resize-none bg-white"
                    />
                  )}
                  <button type="button" onClick={() => setAnswerOpen((v) => !v)} className="btn-dark btn-sm mt-3">
                    {answerOpen ? "إخفاء الخلاصة" : "أظهر الخلاصة والفكرة المحورية"}
                  </button>
                  <AnimatePresence>
                    {answerOpen && lesson.keyIdea && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <p className="mt-3 rounded-2xl bg-white p-5 text-[14.5px] font-bold leading-8 text-brand-800 ring-1 ring-brand-100">{lesson.keyIdea}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}

          {/* Mission */}
          {lesson.mission && (
            <div className="flex flex-col items-start gap-5 rounded-[2rem] bg-gradient-to-l from-spark-400 to-spark-300 p-8 text-ink-950 shadow-glow-spark md:flex-row md:items-center md:p-9">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink-950 text-spark-300"><Rocket size={28} /></span>
              <div className="flex-1">
                <p className="text-[13px] font-black tracking-wide opacity-70">المهمة التطبيقية بعد الحصة</p>
                <p className="mt-1.5 text-balance text-[18px] font-black leading-[1.9] md:text-[20px]">{lesson.mission}</p>
              </div>
              {role === "student" && (
                <button type="button" onClick={toggleComplete} className="btn-dark shrink-0">
                  <Check size={18} strokeWidth={3} />
                  {completed ? "مكتملة" : "أنجزت المهمة"}
                </button>
              )}
            </div>
          )}

          {/* Prev / Next */}
          <nav className="grid gap-4 pt-4 sm:grid-cols-2" aria-label="تنقل بين الحصص">
            {prev ? (
              <Link href={`/classroom/${prev.id}`} className="card card-hover group flex items-center gap-3 p-5">
                <ArrowRight size={20} className="shrink-0 text-ink-300 transition-transform group-hover:translate-x-1" />
                <div className="min-w-0">
                  <p className="text-[11.5px] font-black text-ink-400">الحصة السابقة</p>
                  <p className="truncate text-[14.5px] font-extrabold text-ink-900">{prev.title}</p>
                </div>
              </Link>
            ) : <span />}
            {next ? (
              <Link href={`/classroom/${next.id}`} className="card card-hover group flex items-center justify-end gap-3 p-5 text-left">
                <div className="min-w-0">
                  <p className="text-[11.5px] font-black text-brand-600">الحصة التالية</p>
                  <p className="truncate text-[14.5px] font-extrabold text-ink-900">{next.title}</p>
                </div>
                <ArrowLeft size={20} className="shrink-0 text-brand-500 transition-transform group-hover:-translate-x-1" />
              </Link>
            ) : <span />}
          </nav>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          {role === "student" && (
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-black text-ink-950">دفتر تجاربي وملاحظاتي</p>
                <span className={cn("inline-flex items-center gap-1.5 text-[11.5px] font-black", saveState === "saved" ? "text-mint-600" : "text-ink-400")}>
                  {saveState === "saving" && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-brand-200 border-t-brand-600" />}
                  {saveState === "saved" && <Check size={14} strokeWidth={3.5} />}
                  {saveState === "saving" ? "يحفظ…" : saveState === "saved" ? "محفوظ" : "حفظ تلقائي"}
                </span>
              </div>
              <textarea
                rows={6}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="دوّن هنا ما جرّبته وما تعلمته في هذه الحصة…"
                className="input-field mt-3 resize-none bg-mist/60 text-[14px] leading-8"
              />
              <button type="button" onClick={toggleComplete} disabled={busy} className={cn("mt-4 w-full btn", completed ? "bg-mint-500 text-white hover:bg-mint-600" : "btn-primary")}>
                {completed ? <CheckCircle2 size={19} /> : <Check size={19} strokeWidth={3} />}
                {completed ? "الحصة مكتملة — أحسنت!" : "وضع علامة مكتملة"}
              </button>
            </div>
          )}

          {isTeacher && (
            <div className="card p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-spark-400 text-ink-950"><Crown size={20} /></span>
                <div>
                  <p className="text-[14.5px] font-black text-ink-950">أدوات المدرب</p>
                  <p className="text-[12px] font-bold text-ink-400">هذه المعاينة بصلاحيات {BRAND.trainer}</p>
                </div>
              </div>
              <div className="mt-4 grid gap-2.5">
                {segments.length > 0 && (
                  <button type="button" onClick={replayPresentation} className="btn-dark w-full">
                    {presentEnded ? <RotateCcw size={17} /> : <Presentation size={17} />}
                    {presentEnded ? "إعادة العرض التقديمي" : "وضع العرض التقديمي"}
                  </button>
                )}
                {presentEnded && next && (
                  <Link href={`/classroom/${next.id}`} className="btn-primary w-full">
                    الانتقال للحصة التالية <ArrowLeft size={17} />
                  </Link>
                )}
                <Link href="/teacher" className="btn-outline w-full">
                  <NotebookPen size={17} /> فتح الحصص وتسجيل الملاحظات للطلاب
                </Link>
              </div>
            </div>
          )}

          {hasTrackQuiz && (
            <Link href={`/quiz/${track.id}`} className="group block overflow-hidden rounded-[1.75rem] bg-ink-950 p-6 text-white shadow-soft transition-transform hover:-translate-y-1">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-500/25 text-brand-200"><ClipboardCheck size={24} /></span>
              <p className="mt-4 text-[17px] font-black">اختبار الجزيرة {track.number}</p>
              <p className="mt-1.5 text-[13px] leading-7 text-ink-200/75">أسئلة تشخيصية مع شرح كل إجابة.</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-black text-spark-300">
                ابدأ الاختبار <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
              </span>
            </Link>
          )}

          <div className="card flex items-start gap-3 p-6">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-mint-500/15 text-mint-600"><ShieldCheck size={22} /></span>
            <div>
              <p className="text-[14.5px] font-black text-ink-950">تذكير الأمان الرقمي</p>
              <p className="mt-1 text-[12.5px] leading-6 text-ink-500">لا بيانات شخصية في الأدوات الخارجية، واستخدامها دائمًا بإشراف بالغ.</p>
            </div>
          </div>
        </aside>
      </div>

      {/* Presentation mode (Teacher ONLY) — Obsidian Keynote Stage */}
      <AnimatePresence>
        {isTeacher && present && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[110] flex flex-col bg-[#060913] text-white"
          >
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 75% 50% at 50% 22%, rgba(37, 99, 235, 0.16), transparent 72%)",
              }}
              aria-hidden
            />

            {/* Razor-thin progress bar */}
            <div className="relative h-[2px] w-full bg-white/[0.07]">
              <div
                className="h-full bg-gradient-to-l from-brand-400 to-white transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((Math.min(seg + 1, Math.max(1, segments.length)) / Math.max(1, segments.length)) * 100))}%`,
                }}
              />
            </div>

            {/* Minimal Keynote Header */}
            <header className="relative flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-4 sm:px-12">
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-5 w-[2px] shrink-0 bg-brand-400" aria-hidden />
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-[12px] font-bold tracking-wide text-ink-400">
                    <TrackIcon trackNumber={track.number} size={13} />
                    <span>{track.title} · الحصة {track.number}.{lesson.order}</span>
                    {!isEndScreen && (
                      <span className="text-brand-300 tnum">
                        · {String(seg + 1).padStart(2, "0")} / {String(segments.length).padStart(2, "0")}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[14.5px] font-bold text-white/95">{lesson.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPresent(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-ink-300 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                aria-label="إغلاق العرض"
              >
                <X size={18} />
              </button>
            </header>

            {/* Stage Canvas */}
            <div className="relative flex flex-1 items-center overflow-y-auto px-6 py-10 sm:px-14 md:px-24">
              <div className="mx-auto w-full max-w-4xl">
                {!isEndScreen ? (
                  <div
                    key={seg}
                    className="rounded-3xl border border-white/[0.08] bg-white/[0.025] px-7 py-10 text-center sm:px-12 sm:py-14"
                  >
                    <p className="inline-flex items-center gap-2 text-[12.5px] font-bold tracking-wide text-brand-300 tnum">
                      <span className="h-[1.5px] w-5 bg-brand-400" aria-hidden />
                      {seg === 0
                        ? "01 · الافتتاحية والسؤال المحفّز"
                        : seg === segments.length - 1
                          ? `${String(seg + 1).padStart(2, "0")} · التثبيت والختام`
                          : seg === 1
                            ? "02 · الفكرة الأساسية"
                            : `${String(seg + 1).padStart(2, "0")} · التطبيق والمثال`}
                    </p>
                    <p className="mt-6 text-balance text-[21px] font-semibold leading-[2.05] text-white/95 sm:text-[26px] md:text-[30px] md:leading-[1.95]">
                      {segments[seg]}
                    </p>
                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-white/[0.07] pt-5 text-[12.5px] font-medium text-ink-400">
                      <span>المدة المقترحة للحصة: {lesson.duration} دقيقة</span>
                      {lesson.keyIdea && (
                        <>
                          <span aria-hidden>·</span>
                          <span className="truncate max-w-md text-ink-300">{lesson.keyIdea}</span>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="mx-auto w-full max-w-2xl rounded-3xl border border-white/[0.1] bg-white/[0.03] p-8 text-center sm:p-12">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-mint-400/30 bg-mint-500/15 text-mint-400">
                      <CheckCircle2 size={30} />
                    </span>
                    <p className="mt-5 text-[12.5px] font-bold tracking-wide text-brand-300">
                      انتهى العرض التقديمي للحصة {track.number}.{lesson.order}
                    </p>
                    <h2 className="mt-2 text-balance font-display text-2xl font-bold text-white sm:text-3xl">
                      {lesson.title}
                    </h2>
                    <p className="mx-auto mt-3 max-w-lg text-[15px] leading-8 text-ink-300">
                      يمكنك إعادة عرض هذه الحصة من البداية أو الانتقال مباشرة إلى الحصة التالية.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={replayPresentation}
                        className="btn-ghost-light w-full sm:w-auto"
                      >
                        <RotateCcw size={17} /> إعادة العرض
                      </button>

                      {next ? (
                        <Link
                          href={`/classroom/${next.id}`}
                          onClick={() => setPresent(false)}
                          className="btn-spark w-full sm:w-auto"
                        >
                          الانتقال للحصة التالية <ArrowLeft size={17} />
                        </Link>
                      ) : hasTrackQuiz ? (
                        <Link
                          href={`/quiz/${track.id}`}
                          onClick={() => setPresent(false)}
                          className="btn-spark w-full sm:w-auto"
                        >
                          اختبار الجزيرة {track.number} <ArrowLeft size={17} />
                        </Link>
                      ) : (
                        <Link
                          href="/classroom"
                          onClick={() => setPresent(false)}
                          className="btn-spark w-full sm:w-auto"
                        >
                          العودة إلى قائمة الحصص <ArrowLeft size={17} />
                        </Link>
                      )}
                    </div>

                    {next && (
                      <p className="mt-6 border-t border-white/[0.08] pt-5 text-[13px] font-medium text-ink-400">
                        الحصة التالية:{" "}
                        <span className="font-semibold text-white/95">
                          {next.trackNumber && next.order ? `${next.trackNumber}.${next.order} — ` : ""}
                          {next.title}
                        </span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Sleek Bottom Presenter Dock */}
            <footer className="relative border-t border-white/[0.07] bg-[#060913]/90 px-6 py-4 backdrop-blur-xl sm:px-12">
              <div className="mx-auto flex max-w-4xl items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSeg((s) => Math.max(0, s - 1))}
                  disabled={seg === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/[0.06] disabled:opacity-30"
                >
                  <ArrowRight size={16} /> السابق
                </button>
                <div className="flex items-center gap-2">
                  {segments.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`الفقرة ${i + 1}`}
                      onClick={() => setSeg(i)}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-200",
                        i === seg ? "w-7 bg-white" : "w-1.5 bg-white/25 hover:bg-white/50",
                      )}
                    />
                  ))}
                </div>
                {seg < segments.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSeg((s) => Math.min(segments.length - 1, s + 1))}
                    className="btn-spark btn-sm"
                  >
                    التالي <ArrowLeft size={16} />
                  </button>
                ) : !isEndScreen ? (
                  <button
                    type="button"
                    onClick={finishPresentation}
                    className="btn-spark btn-sm"
                  >
                    إنهاء العرض <Check size={16} strokeWidth={3} />
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    {prev && (
                      <Link
                        href={`/classroom/${prev.id}`}
                        onClick={() => setPresent(false)}
                        className="hidden items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/[0.06] sm:inline-flex"
                      >
                        الحصة السابقة
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setPresent(false)}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/[0.06]"
                    >
                      إغلاق العرض <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Section({ icon, title, subtitle, tint = "brand", children }: { icon: React.ReactNode; title: string; subtitle?: string; tint?: "brand" | "spark" | "mint"; children: React.ReactNode }) {
  const tints: Record<string, string> = {
    brand: "bg-brand-600 text-white",
    spark: "bg-spark-400 text-ink-950",
    mint: "bg-mint-500 text-white",
  };
  return (
    <section className="card p-7 md:p-9">
      <div className="mb-6 flex items-start gap-4">
        <span className={cn("grid h-12 w-12 shrink-0 place-items-center rounded-2xl shadow-card", tints[tint])}>{icon}</span>
        <div>
          <h2 className="text-xl font-bold text-ink-950 md:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-[13.5px] font-semibold leading-7 text-ink-400">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
