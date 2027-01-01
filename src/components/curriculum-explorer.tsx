"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Search, Clock, Star, ArrowLeft, BookOpen, SlidersHorizontal, X, Crown, Presentation } from "lucide-react";
import curriculumJson from "@/data/curriculum.json";
import { TrackIcon } from "@/components/ui";
import { cn } from "@/lib/core";

type CLesson = {
  id: string;
  track: string;
  trackNumber: number;
  order: number;
  title: string;
  ages: string[];
  suitableFor11: boolean;
  duration: number;
  objective?: string;
  keyIdea?: string;
};
type CTrack = { id: string; number: number; title: string; subtitle: string; color: string; icon: string; description: string; lessonIds: string[] };

const tracks = curriculumJson.tracks as unknown as CTrack[];
const lessons = curriculumJson.lessons as unknown as CLesson[];

const AGE_FILTERS = [
  { id: "all", label: "كل الأعمار" },
  { id: "11", label: "مناسب لعمر 11" },
  { id: "6-9", label: "6–9 سنوات" },
  { id: "10-13", label: "10–13 سنة" },
];

export function CurriculumExplorerClient() {
  const params = useSearchParams();
  const [query, setQuery] = React.useState("");
  const [age, setAge] = React.useState("all");
  const [trackId, setTrackId] = React.useState<string>(params.get("track") ?? "all");

  React.useEffect(() => {
    document.title = "المنهج الكامل · 50 حصة (خاص بالمدرب) | قادة الذكاء";
  }, []);

  React.useEffect(() => {
    const t = params.get("track");
    if (t) setTrackId(t);
  }, [params]);

  const filtered = React.useMemo(() => {
    const q = query.trim();
    return lessons.filter((l) => {
      if (trackId !== "all" && l.track !== trackId) return false;
      if (age === "11" && !l.suitableFor11) return false;
      if (age === "6-9" && !(l.ages ?? []).includes("6-9")) return false;
      if (age === "10-13" && !(l.ages ?? []).includes("10-13")) return false;
      if (q) {
        const hay = `${l.title} ${l.objective ?? ""} ${l.keyIdea ?? ""}`;
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, age, trackId]);

  const visibleTracks = trackId === "all" ? tracks : tracks.filter((t) => t.id === trackId);

  return (
    <div className="bg-mesh min-h-screen">
      <section className="relative overflow-hidden border-b border-ink-900/[0.06]">
        <div className="bg-grid-light absolute inset-0 opacity-70 [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]" aria-hidden />
        <div className="container-x relative py-14 md:py-20">
          <span className="eyebrow"><Crown size={15} className="text-spark-600" /> مكتبة المدرب الكاملة (50 حصة)</span>
          <h1 className="mt-5 max-w-3xl text-balance text-4xl font-bold leading-[1.2] text-ink-950 sm:text-5xl">
            خمسون حصة… <span className="text-gradient">تحت قيادة المدرب</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[16px] leading-9 text-ink-500">
            ابحث في الحصص، صفِّ حسب العمر أو الجزيرة، وافتح أي حصة لاستعراض الدليل التقديمي، والأنشطة، والأوامر الجاهزة.
          </p>

          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border-2 border-ink-900/10 bg-white px-5 py-2 shadow-card focus-within:border-brand-500">
            <Search size={21} className="shrink-0 text-ink-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن درس، مفهوم، أو نشاط…"
              className="w-full bg-transparent py-3 text-[15.5px] font-semibold text-ink-900 outline-none placeholder:font-medium placeholder:text-ink-400/80"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} className="text-ink-400 hover:text-ink-700" aria-label="مسح البحث">
                <X size={18} />
              </button>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-4">
            <div className="no-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              <FilterPill active={trackId === "all"} onClick={() => setTrackId("all")} color="#0b0b1f">
                <SlidersHorizontal size={15} /> كل الجزر
              </FilterPill>
              {tracks.map((t) => (
                <FilterPill key={t.id} active={trackId === t.id} onClick={() => setTrackId(t.id)} color={t.color}>
                  <TrackIcon trackNumber={t.number} size={15} /> {t.title}
                </FilterPill>
              ))}
            </div>
            <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {AGE_FILTERS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAge(a.id)}
                  className={cn(
                    "whitespace-nowrap rounded-full border-2 px-4 py-2 text-[13px] font-extrabold transition-all active:scale-95",
                    age === a.id ? "border-ink-900 bg-ink-900 text-white" : "border-ink-900/10 bg-white text-ink-600 hover:border-ink-900/30",
                  )}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-12 md:py-16">
        <div className="mb-7 flex items-center justify-between gap-3">
          <p className="text-[15px] font-extrabold text-ink-700">
            عرض <span className="text-brand-700">{filtered.length}</span> حصة
            {trackId !== "all" && <> في «{tracks.find((t) => t.id === trackId)?.title}»</>}
          </p>
          <Link href="/teacher" className="btn-primary btn-sm hidden sm:inline-flex">
            <BookOpen size={16} /> لوحة إدارة الطلاب
          </Link>
        </div>

        <div className="mb-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-ink-200 bg-white p-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-ink-950 text-spark-300">
              <Presentation size={22} />
            </span>
            <div>
              <p className="text-[12px] font-bold text-brand-700">الجلسة التأسيسية (تسبق الحصة 1.1)</p>
              <h2 className="mt-0.5 text-lg font-bold text-ink-950">العرض التقديمي للجلسة الأولى التأسيسية والتقييم</h2>
              <p className="mt-1 text-[13.5px] text-ink-500">
                10 شرائح تفاعلية جاهزة للتقديم أمام الطفل وولي الأمر، مع تكييف العمر ومنشئ البرومبت وملخص ولي الأمر.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link href="/foundation?present=1" className="btn-dark btn-sm">
              <Presentation size={15} /> بدء العرض
            </Link>
            <Link href="/foundation" className="btn-outline btn-sm">
              فتح الدليل الكامل
            </Link>
          </div>
        </div>

        <div className="space-y-14">
          {visibleTracks.map((track) => {
            const trackLessons = filtered.filter((l) => l.track === track.id).sort((a, b) => a.order - b.order);
            if (trackLessons.length === 0) return null;
            return (
              <div key={track.id}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-white shadow-card" style={{ backgroundColor: track.color }}>
                    <TrackIcon trackNumber={track.number} size={26} />
                  </span>
                  <div>
                    <h2 className="text-2xl font-bold text-ink-950">{track.number}. {track.title}</h2>
                    <p className="text-[13.5px] font-bold text-ink-400">{track.subtitle} · {trackLessons.length} حصة معروضة</p>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {trackLessons.map((lesson, i) => (
                    <motion.div
                      key={lesson.id}
                      initial={{ opacity: 1, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0 }}
                      transition={{ duration: 0.4, delay: Math.min(i * 0.03, 0.2) }}
                    >
                      <Link href={`/classroom/${lesson.id}`} className="card card-hover group flex h-full flex-col p-6">
                        <div className="flex items-center justify-between gap-2">
                          <span className="grid h-10 w-10 place-items-center rounded-xl text-[15px] font-black text-white" style={{ backgroundColor: `${track.color}1f`, color: track.color }}>
                            {track.number}.{String(lesson.order).padStart(2, "0")}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {lesson.suitableFor11 && (
                              <span className="chip bg-spark-50 px-2.5 py-1 text-[11px] text-spark-700"><Star size={12} className="fill-spark-500 text-spark-500" /> 11</span>
                            )}
                            <span className="chip bg-ink-100 px-2.5 py-1 text-[11px] text-ink-600"><Clock size={12} /> {lesson.duration} د</span>
                          </div>
                        </div>
                        <h3 className="mt-4 text-[16.5px] font-extrabold leading-8 text-ink-950 transition-colors group-hover:text-brand-700">{lesson.title}</h3>
                        <p className="mt-1.5 line-clamp-2 flex-1 text-[13px] leading-7 text-ink-500">{lesson.objective}</p>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-black text-brand-700">
                          افتح الحصة والدليل التقديمي
                          <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-1" />
                        </span>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function FilterPill({ active, onClick, children, color }: { active: boolean; onClick: () => void; children: React.ReactNode; color: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border-2 px-4 py-2 text-[13.5px] font-extrabold transition-all active:scale-95",
        active ? "border-transparent text-white shadow-card" : "border-ink-900/10 bg-white text-ink-600 hover:border-brand-300 hover:text-brand-700",
      )}
      style={active ? { backgroundColor: color } : undefined}
    >
      {children}
    </button>
  );
}
