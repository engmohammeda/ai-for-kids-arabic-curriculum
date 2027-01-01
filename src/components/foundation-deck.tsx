"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Presentation,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Sparkles,
  ShieldCheck,
  Eye,
  EyeOff,
  X,
  Users,
  MessageSquareText,
  Lightbulb,
  Target,
  ClipboardCheck,
  BookOpen,
  AlertTriangle,
  Wand2,
  Lock,
  Timer,
  Compass,
  Award,
  Layers,
} from "lucide-react";
import {
  FOUNDATION_IDENTITY,
  FOUNDATION_STAGES,
  AGE_CHALLENGES,
  SITUATION_RESPONSES,
  PRO_PHRASES,
  PARENT_EVALUATION_RUBRIC,
  PREP_CHECKLIST_ITEMS,
  STRENGTH_PRESETS,
  FOCUS_PRESETS,
  type AgeBandKey,
} from "@/data/foundation-session";
import { CopyButton } from "@/components/ui";
import { BRAND, cn } from "@/lib/core";

const TOPIC_PRESETS = [
  { label: "الفضاء والكواكب", task: "اشرح لي لماذا تتكوّن النجوم في الفضاء" },
  { label: "الحيوانات الذكية", task: "أخبرني كيف تتواصل الدلافين تحت الماء" },
  { label: "الروبوتات", task: "اشرح لي كيف يساعد الروبوت الطبيب في المستشفى" },
  { label: "كرة القدم", task: "اقترح لي 3 تمارين لتحسين التحكم بالكرة" },
  { label: "الاختراعات", task: "احكِ لي قصة مخترع صغير صنع أداة مفيدة لمدرسته" },
];

export function FoundationDeckClient({ initialPresent = false }: { initialPresent?: boolean }) {
  const [ageBand, setAgeBand] = React.useState<AgeBandKey>("6-9");
  const [childName, setChildName] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"stages" | "situations" | "evaluation">("stages");

  // Presentation state
  const [present, setPresent] = React.useState(initialPresent);
  const [slide, setSlide] = React.useState(0);
  const [showTrainerNotes, setShowTrainerNotes] = React.useState(false);
  const [slideIndexOpen, setSlideIndexOpen] = React.useState(false);
  const [presentCompleted, setPresentCompleted] = React.useState(false);
  const [elapsedSec, setElapsedSec] = React.useState(0);

  // Slide interactive states
  const [safetyRevealed, setSafetyRevealed] = React.useState(false);
  const [checkedQuestions, setCheckedQuestions] = React.useState<number[]>([]);

  // Live Prompt Builder on Slide 7
  const [builderTask, setBuilderTask] = React.useState(AGE_CHALLENGES["6-9"].independentSampleTask);
  const [builderDetails, setBuilderDetails] = React.useState(AGE_CHALLENGES["6-9"].independentSampleDetails);
  const [builderFormat, setBuilderFormat] = React.useState(AGE_CHALLENGES["6-9"].independentSampleFormat);

  // Prep & Parent feedback notes
  const [prepChecked, setPrepChecked] = React.useState<string[]>([]);
  const [selectedStrengths, setSelectedStrengths] = React.useState<string[]>([STRENGTH_PRESETS[0]]);
  const [selectedFocus, setSelectedFocus] = React.useState<string[]>([FOCUS_PRESETS[0]]);
  const [customParentNote, setCustomParentNote] = React.useState("");

  const totalSlides = FOUNDATION_STAGES.length;
  const isEndScreen = slide >= totalSlides;
  const currentStage = FOUNDATION_STAGES[Math.min(slide, totalSlides - 1)];
  const ageData = AGE_CHALLENGES[ageBand];
  const displayName = childName.trim();

  React.useEffect(() => {
    document.title = `${FOUNDATION_IDENTITY.title} | ${BRAND.name}`;
  }, []);

  /* Session timer ticking while presentation mode is open */
  React.useEffect(() => {
    if (!present || isEndScreen) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [present, isEndScreen]);

  /* Keyboard navigation inside presentation mode (ignored when typing inside inputs) */
  React.useEffect(() => {
    if (!present) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (isTyping) return;

      if (e.key === "Escape") setPresent(false);
      if (e.key === "ArrowLeft") {
        setSlide((s) => {
          const next = Math.min(totalSlides, s + 1);
          if (next >= totalSlides) setPresentCompleted(true);
          return next;
        });
      }
      if (e.key === "ArrowRight") setSlide((s) => Math.max(0, s - 1));
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [present, totalSlides]);

  function handleAgeBandChange(band: AgeBandKey) {
    setAgeBand(band);
    setBuilderTask(AGE_CHALLENGES[band].independentSampleTask);
    setBuilderDetails(AGE_CHALLENGES[band].independentSampleDetails);
    setBuilderFormat(AGE_CHALLENGES[band].independentSampleFormat);
  }

  function openPresentationAt(idx = 0) {
    setSlide(idx);
    if (idx === 0) setElapsedSec(0);
    setPresent(true);
  }

  function finishPresentation() {
    setSlide(totalSlides);
    setPresentCompleted(true);
  }

  function toggleStringInList(list: string[], value: string, setter: (next: string[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function formatTimer(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const assembledPrompt = [builderTask.trim(), builderDetails.trim(), builderFormat.trim()]
    .filter(Boolean)
    .join("، ");

  return (
    <div className="bg-mesh min-h-screen">
      {/* Header Hero */}
      <section className="relative overflow-hidden bg-dark-mesh text-white">
        <div className="bg-grid-dark absolute inset-0 opacity-40" aria-hidden />
        <div className="container-x relative py-12 md:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="eyebrow-dark">
                <Crown size={15} className="text-spark-300" />
                خاص بالمدرب {BRAND.trainer} · جلسة التقييم والانطلاق
              </span>
              <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.25] text-white sm:text-4xl md:text-[2.75rem]">
                {FOUNDATION_IDENTITY.title}
              </h1>
              <p className="mt-3 max-w-2xl text-[15.5px] leading-8 text-ink-200/85">
                عرض تقديمي تفاعلي ودليل إلقاء متكامل يدمج الأسلوب التربوي الاحترافي مع التجربة العملية للذكاء الاصطناعي — مصمم ليلمس ولي الأمر والطفل احترافيتك خلال 35 دقيقة.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2.5 text-[12.5px] font-bold">
                <span className="chip-dark"><Clock size={14} /> {FOUNDATION_IDENTITY.totalMinutes} دقيقة</span>
                <span className="chip-dark"><Presentation size={14} /> 10 شرائح تفاعلية</span>
                <span className="chip-dark"><Sparkles size={14} /> شعار الجلسة: {FOUNDATION_IDENTITY.motto}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openPresentationAt(0)}
                className="btn-spark btn-lg"
              >
                <Presentation size={19} />
                {presentCompleted ? "إعادة العرض التقديمي" : "بدء العرض التقديمي الاحترافي"}
              </button>
              {presentCompleted && (
                <Link href="/classroom/t1-l01" className="btn-ghost-light btn-lg">
                  الانتقال للحصة الأولى (1.1) <ArrowLeft size={18} />
                </Link>
              )}
            </div>
          </div>

          {/* Personalization bar before launching */}
          <div className="mt-8 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md md:grid-cols-[1fr_auto] md:items-center">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="foundation-child-name" className="mb-1.5 block text-[12.5px] font-bold text-ink-200">
                  اسم الطفل (للتخصيص المباشر على الشرائح — اختياري)
                </label>
                <input
                  id="foundation-child-name"
                  value={childName}
                  onChange={(e) => setChildName(e.target.value)}
                  placeholder="مثال: عبدالله أو سارة…"
                  className="w-full rounded-xl border border-white/15 bg-ink-950/70 px-4 py-2.5 text-[14.5px] font-semibold text-white placeholder:text-ink-400 focus:border-spark-300 focus:outline-none"
                />
              </div>
              <div>
                <span className="mb-1.5 block text-[12.5px] font-bold text-ink-200">
                  تكييف مستوى التحديات والأمثلة حسب عمر الطفل
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {(["6-9", "10-13"] as AgeBandKey[]).map((band) => (
                    <button
                      key={band}
                      type="button"
                      onClick={() => handleAgeBandChange(band)}
                      className={cn(
                        "rounded-xl border px-3 py-2.5 text-[13px] font-bold transition-all",
                        ageBand === band
                          ? "border-spark-300 bg-spark-400 text-ink-950"
                          : "border-white/15 bg-white/[0.04] text-white/80 hover:bg-white/10",
                      )}
                    >
                      {band === "6-9" ? "6–9 سنوات" : "10–13 سنة"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-ink-950/60 px-4 py-3 text-[12.5px] font-semibold text-ink-200">
              <EyeOff size={16} className="shrink-0 text-mint-400" />
              <span>نص المدرب مخفي تلقائيًا أثناء العرض لحماية الشاشة المشتركة</span>
            </div>
          </div>
        </div>
      </section>

      {/* Methodology Strip */}
      <section className="border-b border-ink-200 bg-white">
        <div className="container-x py-5">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-bold text-ink-600">
            <span className="ml-2 text-brand-700">المنهجية التدريبية:</span>
            {FOUNDATION_IDENTITY.methodology.map((step, i) => (
              <React.Fragment key={step}>
                <span className="rounded-lg bg-paper px-3 py-1.5 text-ink-900 ring-1 ring-ink-200">{step}</span>
                {i < FOUNDATION_IDENTITY.methodology.length - 1 && (
                  <ArrowLeft size={14} className="text-ink-400" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="container-x pt-6">
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-200 pb-px">
          {[
            { id: "stages" as const, label: "مسار الشرائح والسكربت (10 مراحل)", icon: Presentation },
            { id: "situations" as const, label: "المواقف الحرجة والعبارات الاحترافية", icon: MessageSquareText },
            { id: "evaluation" as const, label: "تقييم ولي الأمر وقائمة الجاهزية", icon: ClipboardCheck },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-t-xl border-b-[3px] px-5 py-3 text-[14px] font-bold transition-all",
                activeTab === t.id
                  ? "border-brand-700 bg-white text-brand-700"
                  : "border-transparent text-ink-500 hover:bg-white/60 hover:text-ink-900",
              )}
            >
              <t.icon size={17} /> {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="container-x py-8 pb-20">
        {activeTab === "stages" && (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-5">
              {FOUNDATION_STAGES.map((stage, idx) => (
                <article key={stage.id} className="card p-6 md:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-950 font-display text-[15px] font-bold text-white">
                        {stage.order}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="chip-brand"><Clock size={12} /> {stage.durationLabel}</span>
                          <span className="text-[12px] font-bold text-ink-400">{stage.purpose}</span>
                        </div>
                        <h2 className="mt-1.5 text-xl font-bold text-ink-950">{stage.title}</h2>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPresentationAt(idx)}
                      className="btn-outline btn-sm shrink-0"
                    >
                      <Presentation size={15} /> اعرض الشريحة {stage.order}
                    </button>
                  </div>

                  {/* Spoken Script */}
                  <div className="mt-5 space-y-2.5 rounded-xl border border-ink-200/80 bg-paper p-4 md:p-5">
                    <p className="text-[12px] font-bold text-brand-700">السكريبت المنطوق للمدرب:</p>
                    {stage.trainerScript.map((line, i) => (
                      <p key={i} className="text-[14.5px] leading-8 text-ink-800">
                        {line}
                      </p>
                    ))}
                  </div>

                  {/* Private Tip & Parent Rubric */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-spark-200 bg-spark-50 px-4 py-3 text-[13px] leading-7 text-spark-700">
                      <strong className="font-bold">تنبيه المدرب: </strong>
                      {stage.trainerNote}
                    </div>
                    <div className="rounded-xl border border-mint-500/25 bg-mint-500/[0.06] px-4 py-3 text-[13px] leading-7 text-mint-700">
                      <strong className="font-bold">ما يلاحظه ولي الأمر: </strong>
                      {stage.parentEvaluationFocus}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Sidebar Timeline Summary */}
            <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
              <div className="card p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-[16px] font-bold text-ink-950">التوزيع الزمني للجلسة</h3>
                  <span className="chip-brand">{FOUNDATION_IDENTITY.totalMinutes} دقيقة</span>
                </div>
                <ul className="mt-4 divide-y divide-ink-200/70">
                  {FOUNDATION_STAGES.map((s, idx) => (
                    <li key={s.id} className="flex items-center justify-between gap-2 py-2.5 text-[13px]">
                      <button
                        type="button"
                        onClick={() => openPresentationAt(idx)}
                        className="flex min-w-0 items-center gap-2 text-start font-semibold text-ink-800 hover:text-brand-700"
                      >
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-paper text-[11px] font-bold text-ink-600 ring-1 ring-ink-200">
                          {s.order}
                        </span>
                        <span className="truncate">{s.shortTitle}</span>
                      </button>
                      <span className="shrink-0 text-[12px] font-bold text-ink-500">{s.durationLabel}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => openPresentationAt(0)}
                  className="btn-primary mt-5 w-full"
                >
                  <Presentation size={17} /> ابدأ العرض التقديمي الآن
                </button>
              </div>

              <div className="card p-6">
                <h3 className="text-[15.5px] font-bold text-ink-950">الانتقال بعد الجلسة التأسيسية</h3>
                <p className="mt-2 text-[13px] leading-7 text-ink-500">
                  عند موافقة ولي الأمر على البدء، يمكنك فتح أول حصة في المنهج أو إنشاء حساب الطالب من لوحة المدرب مباشرة.
                </p>
                <div className="mt-4 grid gap-2.5">
                  <Link href="/classroom/t1-l01" className="btn-dark btn-sm w-full">
                    <BookOpen size={15} /> الحصة الأولى من المنهج (1.1)
                  </Link>
                  <Link href="/teacher" className="btn-outline btn-sm w-full">
                    <Crown size={15} /> لوحة إدارة الطلاب
                  </Link>
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === "situations" && (
          <div className="space-y-8">
            <div className="grid gap-5 md:grid-cols-2">
              {SITUATION_RESPONSES.map((item) => (
                <article key={item.id} className="card p-6 md:p-7">
                  <h2 className="text-lg font-bold text-ink-950">{item.title}</h2>
                  <div className="mt-4 space-y-2 rounded-xl bg-paper p-4">
                    {item.lines.map((line, i) => (
                      <p key={i} className="flex items-start gap-2 text-[14.5px] font-semibold leading-8 text-ink-800">
                        <Check size={16} className="mt-1.5 shrink-0 text-brand-700" />
                        <span>{line}</span>
                      </p>
                    ))}
                  </div>
                  <p className="mt-3 text-[13px] font-semibold leading-7 text-ink-500">
                    <strong className="text-ink-900">القاعدة: </strong>
                    {item.hint}
                  </p>
                </article>
              ))}
            </div>

            <section className="card p-6 md:p-8">
              <h2 className="text-xl font-bold text-ink-950">عبارات احترافية تستخدمها أثناء التدريب</h2>
              <p className="mt-1 text-[13.5px] text-ink-500">
                عبارات عملية تمنح الطفل ثقة وأمانًا وتُظهر لولي الأمر رصانة أسلوبك التربوي.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {PRO_PHRASES.map((row) => (
                  <div
                    key={row.situation}
                    className="flex items-center justify-between gap-4 rounded-xl border border-ink-200 bg-paper px-4 py-3.5"
                  >
                    <span className="shrink-0 rounded-md bg-brand-50 px-2.5 py-1 text-[12px] font-bold text-brand-700">
                      {row.situation}
                    </span>
                    <p className="flex-1 text-end text-[14px] font-bold text-ink-900">{row.phrase}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeTab === "evaluation" && (
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
              {/* Prep Checklist */}
              <section className="card p-6 md:p-7">
                <h2 className="text-lg font-bold text-ink-950">قائمة الجاهزية قبل بدء الجلسة (5 دقائق قبل الموعد)</h2>
                <div className="mt-4 space-y-2.5">
                  {PREP_CHECKLIST_ITEMS.map((item) => {
                    const checked = prepChecked.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleStringInList(prepChecked, item.id, setPrepChecked)}
                        className={cn(
                          "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-start text-[14px] font-semibold transition-all",
                          checked
                            ? "border-mint-500/40 bg-mint-500/[0.06] text-ink-900"
                            : "border-ink-200 bg-white text-ink-700 hover:border-ink-300",
                        )}
                      >
                        <span
                          className={cn(
                            "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border",
                            checked ? "border-mint-600 bg-mint-600 text-white" : "border-ink-300 bg-white",
                          )}
                        >
                          {checked && <Check size={13} strokeWidth={3} />}
                        </span>
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Parent Evaluation Rubric */}
              <section className="card p-6 md:p-7">
                <h2 className="text-lg font-bold text-ink-950">ما الذي سيقيّمك عليه ولي الأمر ليقرر المتابعة؟</h2>
                <div className="mt-4 divide-y divide-ink-200">
                  {PARENT_EVALUATION_RUBRIC.map((row) => (
                    <div key={row.aspect} className="py-3.5 first:pt-0 last:pb-0">
                      <p className="text-[14px] font-bold text-brand-700">{row.aspect}</p>
                      <p className="mt-1 text-[13.5px] leading-7 text-ink-600">{row.demonstration}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Dynamic Parent Feedback Builder for Slide 10 */}
            <section className="card p-6 md:p-7">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-ink-950">مُجهّز ملخص التغذية الراجعة لولي الأمر (الشريحة 10)</h2>
                <span className="chip-mint">ينعكس تلقائيًا في العرض</span>
              </div>
              <p className="mt-1.5 text-[13.5px] leading-7 text-ink-500">
                اختر الملاحظات التي ظهرت فعليًا أثناء الجلسة لتظهر بصيغة منظمة ومهنية في شريحة الختام أمام ولي الأمر (بدون تشخيص نهائي أو وعود مضمونة).
              </p>

              <div className="mt-5">
                <p className="mb-2 text-[13px] font-bold text-mint-700">نقاط القوة التي ظهرت فعليًا:</p>
                <div className="space-y-2">
                  {STRENGTH_PRESETS.map((s) => {
                    const active = selectedStrengths.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleStringInList(selectedStrengths, s, setSelectedStrengths)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-[13px] font-semibold transition-all",
                          active ? "border-mint-500 bg-mint-500/[0.07] text-ink-950" : "border-ink-200 bg-paper text-ink-600",
                        )}
                      >
                        <CheckCircle2 size={16} className={active ? "text-mint-600" : "text-ink-300"} />
                        <span>{s}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <p className="mb-2 text-[13px] font-bold text-brand-700">الجوانب المقترح تطويرها في الجلسات القادمة:</p>
                <div className="space-y-2">
                  {FOCUS_PRESETS.map((f) => {
                    const active = selectedFocus.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => toggleStringInList(selectedFocus, f, setSelectedFocus)}
                        className={cn(
                          "flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-[13px] font-semibold transition-all",
                          active ? "border-brand-500 bg-brand-50 text-ink-950" : "border-ink-200 bg-paper text-ink-600",
                        )}
                      >
                        <Target size={16} className={active ? "text-brand-600" : "text-ink-300"} />
                        <span>{f}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="custom-parent-note" className="label-field">توصية إضافية خاصة بهذا الطالب (اختياري)</label>
                <textarea
                  id="custom-parent-note"
                  rows={2}
                  value={customParentNote}
                  onChange={(e) => setCustomParentNote(e.target.value)}
                  placeholder="مثال: نبدأ بالمسار التأسيسي بوتيرة هادئة مع أنشطة بصرية قصيرة…"
                  className="input-field resize-none text-[13.5px]"
                />
              </div>

              <button
                type="button"
                onClick={() => openPresentationAt(totalSlides - 1)}
                className="btn-primary mt-5 w-full"
              >
                <Presentation size={17} /> معاينة شريحة تقييم ولي الأمر الآن
              </button>
            </section>
          </div>
        )}
      </div>

      {/* ====================================================================
          FULL-SCREEN EXECUTIVE KEYNOTE PRESENTATION (TRAINER ONLY)
         ==================================================================== */}
      <AnimatePresence>
        {present && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[110] flex flex-col bg-[#060913] text-white"
          >
            {/* Subtle radial atmospheric spotlight (zero grid clutter) */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 75% 50% at 50% 18%, rgba(37, 99, 235, 0.16), transparent 72%)",
              }}
              aria-hidden
            />

            {/* Razor-thin top progress line */}
            <div className="relative h-[2px] w-full bg-white/[0.07]">
              <div
                className="h-full bg-gradient-to-l from-brand-400 to-white transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round(((Math.min(slide + 1, totalSlides)) / totalSlides) * 100))}%`,
                }}
              />
            </div>

            {/* Minimal Single-Line Keynote Header */}
            <header className="relative flex items-center justify-between gap-4 border-b border-white/[0.07] px-6 py-4 sm:px-12">
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-5 w-[2px] shrink-0 bg-brand-400" aria-hidden />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-bold tracking-wide text-ink-400">
                    {FOUNDATION_IDENTITY.title}
                    {!isEndScreen && (
                      <span className="mr-2 text-brand-300 tnum">
                        · {String(slide + 1).padStart(2, "0")} / {String(totalSlides).padStart(2, "0")}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-[14.5px] font-bold text-white/95">
                    {isEndScreen ? "إتمام الجلسة والانتقال" : currentStage.title}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                <span className="hidden items-center gap-1.5 text-[12.5px] font-semibold text-ink-400 sm:inline-flex tnum">
                  <Timer size={13} className="text-ink-400" />
                  {formatTimer(elapsedSec)} / 35:00
                </span>

                {!isEndScreen && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSlideIndexOpen((v) => !v)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                        slideIndexOpen
                          ? "border-white/30 bg-white/10 text-white"
                          : "border-white/10 bg-white/[0.03] text-ink-300 hover:border-white/20 hover:text-white",
                      )}
                      title="فهرس الشرائح"
                    >
                      <Layers size={14} />
                      <span className="hidden md:inline">الشرائح</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowTrainerNotes((v) => !v)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                        showTrainerNotes
                          ? "border-brand-400/60 bg-brand-600/25 text-white"
                          : "border-white/10 bg-white/[0.03] text-ink-300 hover:border-white/20 hover:text-white",
                      )}
                      title="دليل المدرب السري (مخفي افتراضيًا)"
                    >
                      {showTrainerNotes ? <EyeOff size={14} /> : <Eye size={14} />}
                      <span className="hidden sm:inline">{showTrainerNotes ? "إخفاء الدليل" : "دليل المدرب"}</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSlideIndexOpen(false);
                    setPresent(false);
                  }}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-ink-300 transition-colors hover:border-white/25 hover:bg-white/[0.06] hover:text-white"
                  aria-label="إغلاق العرض"
                >
                  <X size={18} />
                </button>
              </div>
            </header>

            {/* Quick-Jump Slide Index Popover */}
            {slideIndexOpen && !isEndScreen && (
              <div className="relative border-b border-white/10 bg-[#0b1020]/95 px-6 py-4 backdrop-blur-xl sm:px-12">
                <div className="mx-auto grid max-w-5xl gap-2 sm:grid-cols-2 lg:grid-cols-5">
                  {FOUNDATION_STAGES.map((st, idx) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setSlide(idx);
                        setSlideIndexOpen(false);
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start text-[12.5px] transition-colors",
                        idx === slide
                          ? "border-brand-400/60 bg-brand-600/20 font-bold text-white"
                          : "border-white/[0.08] bg-white/[0.02] font-medium text-ink-300 hover:border-white/20 hover:text-white",
                      )}
                    >
                      <span className="truncate">
                        <span className="ml-1.5 text-ink-400 tnum">{String(idx + 1).padStart(2, "0")}</span>
                        {st.shortTitle}
                      </span>
                      <span className="shrink-0 text-[11px] text-ink-400">{st.durationMin}د</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Main Keynote Stage */}
            <div className="relative flex-1 overflow-y-auto px-6 py-8 sm:px-12 md:py-12">
              <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center">
                {!isEndScreen ? (
                  <div key={currentStage.id} className="space-y-8">
                    {/* Slide Title Header (Clean Editorial Alignment) */}
                    <div className={cn(slide === 0 ? "text-center" : "text-center md:text-start")}>
                      <p
                        className={cn(
                          "inline-flex items-center gap-2.5 text-[12.5px] font-bold tracking-wide text-brand-300",
                          slide === 0 && "justify-center",
                        )}
                      >
                        <span className="h-[1.5px] w-5 bg-brand-400" aria-hidden />
                        {currentStage.slideEyebrow}
                      </p>
                      <h2 className="mt-3 text-balance font-display text-2xl font-bold leading-[1.3] text-white sm:text-4xl md:text-[2.6rem]">
                        {slide === 0 && displayName
                          ? `أهلاً بك يا ${displayName} في الجلسة الأولى التأسيسية`
                          : currentStage.slideTitle}
                      </h2>
                      <p
                        className={cn(
                          "mt-3 max-w-3xl text-[15.5px] leading-8 text-ink-300 sm:text-[17.5px]",
                          slide === 0 && "mx-auto",
                        )}
                      >
                        {currentStage.slideLead}
                      </p>
                    </div>

                    {/* ---- Architectural Slide Compositions ---- */}
                    <div>
                      {/* Slide 1: Executive Title Slide */}
                      {slide === 0 && (
                        <div className="space-y-8">
                          <div className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] md:grid-cols-3 md:divide-x md:divide-y-0 md:divide-x-reverse">
                            {(currentStage.slideBullets ?? []).map((b, i) => (
                              <div key={i} className="p-6 md:p-7">
                                <span className="font-display text-xs font-bold tracking-widest text-brand-300 tnum">
                                  0{i + 1}
                                </span>
                                <p className="mt-3 text-[15px] font-medium leading-8 text-white/90">{b}</p>
                              </div>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-3 text-[13.5px] font-semibold text-ink-400">
                            <span>بسم الله الرحمن الرحيم</span>
                            <span aria-hidden>·</span>
                            <span className="text-white/90">بقيادة {BRAND.rightsHolder}</span>
                            <span aria-hidden>·</span>
                            <span>{BRAND.name}</span>
                          </div>
                        </div>
                      )}

                      {/* Slide 2: Ice-breaker Matrix */}
                      {slide === 1 && (
                        <div className="space-y-5">
                          <div className="grid overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] sm:grid-cols-2">
                            {(currentStage.slideBullets ?? []).map((q, i) => (
                              <div
                                key={i}
                                className="flex items-start gap-4 border-b border-white/[0.07] p-6 sm:odd:border-l sm:[&:nth-last-child(-n+2)]:border-b-0 last:border-b-0"
                              >
                                <span className="mt-0.5 font-display text-sm font-bold text-brand-300 tnum">
                                  0{i + 1}
                                </span>
                                <p className="text-[16px] font-semibold leading-8 text-white/95">{q}</p>
                              </div>
                            ))}
                          </div>
                          <p className="text-center text-[14.5px] font-medium text-ink-300">
                            لا توجد درجات ولا خوف من الخطأ — نحن هنا لنفكر ونجرب ونسأل في أي وقت.
                          </p>
                        </div>
                      )}

                      {/* Slide 3: Rules & Motto */}
                      {slide === 2 && (
                        <div className="space-y-6">
                          <div className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">
                            {(currentStage.slideBullets ?? []).slice(0, 3).map((r, i) => (
                              <div key={i} className="p-6 md:p-8">
                                <span className="font-display text-2xl font-bold text-brand-300 tnum">0{i + 1}</span>
                                <p className="mt-4 text-[17px] font-bold leading-8 text-white">{r}</p>
                              </div>
                            ))}
                          </div>
                          <p className="text-center text-[14.5px] leading-7 text-ink-300">
                            {(currentStage.slideBullets ?? [])[3]}
                          </p>
                          <div className="rounded-2xl border border-brand-400/35 bg-brand-600/15 px-6 py-5 text-center">
                            <p className="text-[11.5px] font-bold tracking-wider text-brand-300">شعار تدريبنا</p>
                            <p className="mt-1.5 font-display text-2xl font-bold text-white sm:text-3xl">
                              «{FOUNDATION_IDENTITY.motto}»
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Slide 4: Mental Warmup + Diagnostic */}
                      {slide === 3 && (
                        <div className="grid gap-5 md:grid-cols-2">
                          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-7">
                            <p className="inline-flex items-center gap-2 text-[12.5px] font-bold text-brand-300">
                              <Lightbulb size={15} /> كيف يعمل المساعد الرقمي؟
                            </p>
                            <ul className="mt-5 space-y-3.5 text-[15.5px] font-medium leading-8 text-white/90">
                              <li className="flex items-start gap-2.5">
                                <Check size={17} className="mt-1.5 shrink-0 text-mint-400" />
                                <span>يشرح الأفكار المعقدة بلغة بسيطة</span>
                              </li>
                              <li className="flex items-start gap-2.5">
                                <Check size={17} className="mt-1.5 shrink-0 text-mint-400" />
                                <span>يقترح حلولًا ويساعد في تأليف القصص</span>
                              </li>
                              <li className="flex items-start gap-2.5 text-ink-300">
                                <AlertTriangle size={17} className="mt-1.5 shrink-0 text-spark-300" />
                                <span>لكنه قد يخطئ أو يسيء الفهم إذا كان سؤالنا غامضًا!</span>
                              </li>
                            </ul>
                          </div>

                          <div className="rounded-2xl border border-brand-400/35 bg-brand-600/10 p-7">
                            <p className="inline-flex items-center gap-2 text-[12.5px] font-bold text-brand-300">
                              <Compass size={15} /> تحدي البداية ({ageBand === "6-9" ? "6–9 سنوات" : "10–13 سنة"})
                            </p>
                            <p className="mt-4 text-[17px] font-bold leading-8 text-white">
                              {ageData.diagnosticQuestion}
                            </p>
                            <p className="mt-5 border-t border-white/10 pt-4 text-[13.5px] text-ink-300">
                              الأهم من الإجابة: أخبرني بصوتك كيف فكّرت للوصول إلى الحل.
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Slide 5: Executive Prompt Comparison */}
                      {slide === 4 && (
                        <div className="space-y-5">
                          <div className="grid gap-5 md:grid-cols-2">
                            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-7">
                              <span className="text-[12px] font-bold text-ink-400">01 · الطلب الغامض</span>
                              <p className="mt-4 rounded-xl border border-white/[0.08] bg-black/30 px-5 py-4 text-[18px] font-bold text-ink-200">
                                «{ageData.vaguePrompt}»
                              </p>
                              <p className="mt-4 text-[14px] leading-7 text-ink-400">
                                النتيجة عامة وعشوائية؛ لأننا لم نحدد البطل، ولا عمر القارئ، ولا طول القصة.
                              </p>
                            </div>

                            <div className="rounded-2xl border border-brand-400/40 bg-brand-600/10 p-7">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] font-bold text-brand-300">02 · الطلب الواضح الاحترافي</span>
                                <CopyButton text={ageData.clearPrompt} />
                              </div>
                              <p className="mt-4 rounded-xl border border-brand-400/25 bg-black/35 px-5 py-4 text-[16px] font-bold leading-8 text-white">
                                «{ageData.clearPrompt}»
                              </p>
                              <p className="mt-4 text-[14px] leading-7 text-brand-200">
                                نتيجة دقيقة ومناسبة فورًا؛ لأننا أعطينا المساعد تعليمات محددة.
                              </p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-white/10 bg-white/[0.03] px-6 py-4 text-center text-[15px] font-semibold text-ink-200">
                            القاعدة المكتشفة: التعليمات الواضحة التي نكتبها للذكاء الاصطناعي تُسمى{" "}
                            <span className="font-bold text-white">«برومبت» (Prompt)</span>
                          </div>
                        </div>
                      )}

                      {/* Slide 6: 3-Step Formula */}
                      {slide === 5 && (
                        <div className="space-y-5">
                          <div className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">
                            {[
                              { num: "01", title: "المهمة", desc: "ماذا أريد من الذكاء الاصطناعي أن يفعل؟" },
                              { num: "02", title: "التفاصيل", desc: "ما المعلومات أو العمر أو الأسلوب المطلوب؟" },
                              { num: "03", title: "شكل الإجابة", desc: "نقاط قصيرة؟ قصة؟ جدول؟ أم عدد جمل محدد؟" },
                            ].map((step) => (
                              <div key={step.num} className="p-6 md:p-7">
                                <span className="font-display text-xs font-bold tracking-widest text-brand-300 tnum">
                                  {step.num}
                                </span>
                                <h3 className="mt-2 text-xl font-bold text-white">{step.title}</h3>
                                <p className="mt-2 text-[14px] leading-7 text-ink-300">{step.desc}</p>
                              </div>
                            ))}
                          </div>

                          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="text-[12.5px] font-bold text-brand-300">مثال تطبيقي للتجربة المباشرة</span>
                              <CopyButton text={ageData.guidedExamplePrompt} />
                            </div>
                            <p className="mt-3 text-[18px] font-bold leading-9 text-white">
                              «{ageData.guidedExamplePrompt}»
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Slide 7: Minimalist Prompt Studio */}
                      {slide === 6 && (
                        <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 sm:p-8">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="ml-2 text-[12.5px] font-bold text-ink-400">موضوعات مقترحة:</span>
                            {TOPIC_PRESETS.map((tp) => (
                              <button
                                key={tp.label}
                                type="button"
                                onClick={() => setBuilderTask(tp.task)}
                                className={cn(
                                  "rounded-lg border px-3 py-1.5 text-[12.5px] font-semibold transition-colors",
                                  builderTask === tp.task
                                    ? "border-brand-400 bg-brand-600/25 text-white"
                                    : "border-white/10 bg-white/[0.02] text-ink-300 hover:border-white/25 hover:text-white",
                                )}
                              >
                                {tp.label}
                              </button>
                            ))}
                          </div>

                          <div className="grid gap-4 sm:grid-cols-3">
                            <div>
                              <label className="mb-1.5 block text-[12px] font-bold text-brand-300">01 · المهمة</label>
                              <input
                                value={builderTask}
                                onChange={(e) => setBuilderTask(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-[13.5px] font-medium text-white focus:border-brand-400 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-[12px] font-bold text-brand-300">02 · التفاصيل</label>
                              <input
                                value={builderDetails}
                                onChange={(e) => setBuilderDetails(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-[13.5px] font-medium text-white focus:border-brand-400 focus:outline-none"
                              />
                            </div>
                            <div>
                              <label className="mb-1.5 block text-[12px] font-bold text-brand-300">03 · شكل الإجابة</label>
                              <input
                                value={builderFormat}
                                onChange={(e) => setBuilderFormat(e.target.value)}
                                className="w-full rounded-xl border border-white/15 bg-black/40 px-4 py-2.5 text-[13.5px] font-medium text-white focus:border-brand-400 focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="rounded-xl border border-white/10 bg-black/45 p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <span className="inline-flex items-center gap-2 text-[12.5px] font-bold text-mint-400">
                                <Wand2 size={14} /> طلب {displayName ? displayName : "الطالب"} الجاهز للتنفيذ
                              </span>
                              <CopyButton text={assembledPrompt} />
                            </div>
                            <p className="mt-3 text-[17px] font-bold leading-8 text-white">
                              «{assembledPrompt || "اكتب عناصر الطلب في الحقول أعلاه…"}»
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Slide 8: Critical Thinking & Digital Safety */}
                      {slide === 7 && (
                        <div className="space-y-5">
                          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-6 text-center md:p-7">
                            <p className="text-xl font-bold text-white sm:text-2xl">
                              هل كل إجابة يعطيها الذكاء الاصطناعي صحيحة دائمًا؟
                            </p>
                            <button
                              type="button"
                              onClick={() => setSafetyRevealed((v) => !v)}
                              className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.05] px-4 py-2 text-[13px] font-bold text-white transition-colors hover:bg-white/10"
                            >
                              {safetyRevealed ? "إخفاء الإجابة" : "اكشف الإجابة"}
                            </button>
                            {safetyRevealed && (
                              <p className="mx-auto mt-4 max-w-2xl rounded-xl border border-brand-400/30 bg-brand-600/15 px-5 py-3 text-[15px] font-semibold text-white">
                                لا — أحيانًا يقدّم معلومات غير دقيقة حتى لو بدت إجابته واثقة ومقنعة، لذا نتحقق دائمًا.
                              </p>
                            )}
                          </div>

                          <div className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-x-reverse">
                            {[
                              { icon: ShieldCheck, title: "التحقق بمصدر موثوق", desc: "نراجع المعلومات المهمة في كتاب أو مصدر موثوق أو مع الكبار." },
                              { icon: Lock, title: "حماية الخصوصية", desc: "لا نشارك الاسم الكامل أو العنوان أو الصور الشخصية دون إذن ولي الأمر." },
                              { icon: Sparkles, title: "الإنسان هو القائد", desc: "الذكاء الاصطناعي أداة تساعدنا على التفكير، لا ليفكر بدلاً منا." },
                            ].map((rule) => (
                              <div key={rule.title} className="p-6">
                                <rule.icon size={20} className="text-mint-400" />
                                <h3 className="mt-3.5 text-[16px] font-bold text-white">{rule.title}</h3>
                                <p className="mt-1.5 text-[13.5px] leading-7 text-ink-300">{rule.desc}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Slide 9: Interactive Mastery Check */}
                      {slide === 8 && (
                        <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
                          {(currentStage.slideBullets ?? []).map((q, i) => {
                            const done = checkedQuestions.includes(i);
                            return (
                              <button
                                key={i}
                                type="button"
                                onClick={() =>
                                  setCheckedQuestions((prev) =>
                                    prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i],
                                  )
                                }
                                className={cn(
                                  "flex w-full items-center justify-between gap-4 px-6 py-5 text-start transition-colors",
                                  done ? "bg-mint-500/[0.08]" : "hover:bg-white/[0.03]",
                                )}
                              >
                                <div className="flex items-center gap-4">
                                  <span
                                    className={cn(
                                      "grid h-9 w-9 shrink-0 place-items-center rounded-lg border font-display text-sm font-bold tnum",
                                      done
                                        ? "border-mint-400 bg-mint-500 text-white"
                                        : "border-white/15 bg-white/[0.04] text-brand-300",
                                    )}
                                  >
                                    {done ? <Check size={17} strokeWidth={3} /> : `0${i + 1}`}
                                  </span>
                                  <p className="text-[16px] font-semibold leading-8 text-white">{q}</p>
                                </div>
                                <span className={cn("shrink-0 text-[12px] font-semibold", done ? "text-mint-300" : "text-ink-400")}>
                                  {done ? "مُتقَن" : "تأكيد الإجابة"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Slide 10: Parent Executive Summary & Closing */}
                      {slide === 9 && (
                        <div className="space-y-5">
                          <div className="grid divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] md:grid-cols-2 md:divide-x md:divide-y-0 md:divide-x-reverse">
                            <div className="p-6 md:p-7">
                              <p className="inline-flex items-center gap-2 text-[13px] font-bold text-mint-400">
                                <Award size={16} /> نقاط القوة الملاحظة اليوم
                              </p>
                              <ul className="mt-4 space-y-2.5 text-[14.5px] font-medium leading-7 text-white/90">
                                {(selectedStrengths.length > 0
                                  ? selectedStrengths
                                  : ["سرعة التفاعل والاستجابة للتوجيهات العملية"]
                                ).map((s) => (
                                  <li key={s} className="flex items-start gap-2.5">
                                    <Check size={15} className="mt-1.5 shrink-0 text-mint-400" />
                                    <span>{s}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <div className="p-6 md:p-7">
                              <p className="inline-flex items-center gap-2 text-[13px] font-bold text-brand-300">
                                <Target size={16} /> محاور التطوير في الجلسات القادمة
                              </p>
                              <ul className="mt-4 space-y-2.5 text-[14.5px] font-medium leading-7 text-white/90">
                                {(selectedFocus.length > 0
                                  ? selectedFocus
                                  : ["التدرج في صياغة الطلبات الدقيقة والتحقق من النتائج"]
                                ).map((f) => (
                                  <li key={f} className="flex items-start gap-2.5">
                                    <ArrowLeft size={14} className="mt-1.5 shrink-0 text-brand-300" />
                                    <span>{f}</span>
                                  </li>
                                ))}
                              </ul>
                              {customParentNote.trim() && (
                                <p className="mt-4 border-t border-white/10 pt-3 text-[13px] text-ink-300">
                                  {customParentNote}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] px-6 py-5 text-center">
                            <p className="text-[12.5px] font-semibold text-ink-400">
                              {FOUNDATION_IDENTITY.methodology.join("  ←  ")}
                            </p>
                            <p className="mt-2.5 text-[15.5px] font-semibold leading-8 text-white/95">
                              الحمد لله أولاً وآخرًا · سبحانك اللهم وبحمدك، أشهد أن لا إله إلا أنت، أستغفرك وأتوب إليك. والسلام عليكم ورحمة الله وبركاته.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  /* End-of-Presentation Keynote Completion Screen */
                  <div className="mx-auto w-full max-w-2xl rounded-3xl border border-white/[0.1] bg-white/[0.03] p-8 text-center sm:p-12">
                    <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-mint-400/30 bg-mint-500/15 text-mint-400">
                      <CheckCircle2 size={30} />
                    </span>
                    <p className="mt-5 text-[12.5px] font-bold tracking-wide text-brand-300 tnum">
                      انتهى العرض التقديمي للجلسة التأسيسية · {formatTimer(elapsedSec)}
                    </p>
                    <h2 className="mt-2 text-balance font-display text-2xl font-bold text-white sm:text-3xl">
                      تم إتمام الجلسة بنجاح
                    </h2>
                    <p className="mx-auto mt-3 max-w-lg text-[15px] leading-8 text-ink-300">
                      يمكنك إعادة تشغيل العرض من البداية أو الانتقال مباشرة إلى الحصة الأولى من المنهج.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => openPresentationAt(0)}
                        className="btn-ghost-light w-full sm:w-auto"
                      >
                        <RotateCcw size={17} /> إعادة العرض
                      </button>

                      <Link
                        href="/classroom/t1-l01"
                        onClick={() => setPresent(false)}
                        className="btn-spark w-full sm:w-auto"
                      >
                        الانتقال للحصة التالية (1.1) <ArrowLeft size={17} />
                      </Link>
                    </div>

                    <div className="mt-6 border-t border-white/[0.08] pt-5">
                      <Link
                        href="/teacher"
                        onClick={() => setPresent(false)}
                        className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-ink-300 transition-colors hover:text-white"
                      >
                        <Users size={15} /> فتح لوحة المدرب لتسجيل حساب الطالب وفتح الحصة الأولى
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Optional Private Trainer Cue Console (OFF by default) */}
            {!isEndScreen && showTrainerNotes && (
              <div className="relative border-t border-brand-400/30 bg-[#0b1020]/95 px-6 py-4 backdrop-blur-xl sm:px-12">
                <div className="mx-auto max-w-5xl space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[12px] font-bold text-brand-300">
                      دليل المدرب السري (مخفي افتراضيًا وقت مشاركة الشاشة) — {currentStage.durationLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowTrainerNotes(false)}
                      className="text-[12px] font-semibold text-ink-300 hover:text-white"
                    >
                      إخفاء
                    </button>
                  </div>
                  <div className="max-h-28 space-y-1.5 overflow-y-auto text-[13.5px] leading-7 text-white/90">
                    {currentStage.trainerScript.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                    <p className="text-brand-200">
                      <strong>ملاحظة:</strong> {currentStage.trainerNote}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Sleek Bottom Presenter Dock */}
            <footer className="relative border-t border-white/[0.07] bg-[#060913]/90 px-6 py-4 backdrop-blur-xl sm:px-12">
              <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setSlide((s) => Math.max(0, s - 1))}
                  disabled={slide === 0}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/[0.06] disabled:opacity-30"
                >
                  <ArrowRight size={16} /> السابق
                </button>

                <div className="flex items-center gap-2">
                  {FOUNDATION_STAGES.map((st, i) => (
                    <button
                      key={st.id}
                      type="button"
                      aria-label={`الشريحة ${i + 1}: ${st.shortTitle}`}
                      onClick={() => setSlide(i)}
                      className={cn(
                        "h-1.5 rounded-full transition-all duration-200",
                        i === slide ? "w-7 bg-white" : "w-1.5 bg-white/25 hover:bg-white/50",
                      )}
                    />
                  ))}
                </div>

                {slide < totalSlides - 1 ? (
                  <button
                    type="button"
                    onClick={() => setSlide((s) => Math.min(totalSlides - 1, s + 1))}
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
                  <button
                    type="button"
                    onClick={() => setPresent(false)}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-[13.5px] font-semibold text-white transition-colors hover:bg-white/[0.06]"
                  >
                    إغلاق العرض <X size={15} />
                  </button>
                )}
              </div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
