import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardCheck, ArrowLeft, Trophy, Sparkles, Lock } from "lucide-react";
import quizzesData from "@/data/quizzes.json";
import curriculumJson from "@/data/curriculum.json";
import { getSession, getCurriculum } from "@/lib/content";
import { db } from "@/db";
import { quizAttempts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { ProgressRing, Reveal, TrackIcon } from "@/components/ui";
import { BRAND } from "@/lib/core";

export const dynamic = "force-dynamic";

const trackMeta = curriculumJson.tracks as unknown as { id: string; number: number; title: string; color: string; icon: string }[];

export default async function QuizHubPage() {
  const session = await getSession();
  if (session.role === "visitor") {
    redirect("/login");
  }

  const best: Record<string, number> = {};
  let attemptsCount = 0;
  let unlockedTrackIds = new Set<string>(["track-1", "track-2", "track-3", "track-4"]);

  if (session.role === "student") {
    const { lessons } = await getCurriculum();
    const unlockedSet = new Set(session.learner.unlockedLessons);
    unlockedTrackIds = new Set(lessons.filter((l) => unlockedSet.has(l.id)).map((l) => l.track));

    const rows = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.learnerId, session.learner.id))
      .orderBy(desc(quizAttempts.createdAt))
      .limit(200);
    attemptsCount = rows.length;
    for (const r of rows) {
      const pct = Math.round((r.score / Math.max(1, r.total)) * 100);
      if (best[r.trackId] === undefined || pct > best[r.trackId]) best[r.trackId] = pct;
    }
  }

  const visibleQuizzes = quizzesData.quizzes.filter((q) => session.role === "teacher" || unlockedTrackIds.has(q.trackId));
  const showMixed = session.role === "teacher" || unlockedTrackIds.size >= 2;

  return (
    <div className="bg-mesh min-h-screen">
      <section className="relative overflow-hidden">
        <div className="bg-dark-mesh absolute inset-0" aria-hidden />
        <div className="bg-grid-dark absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_80%_at_50%_0%,#000,transparent)]" aria-hidden />
        <div className="container-x relative py-16 text-center md:py-20">
          <Reveal>
            <span className="eyebrow-dark"><ClipboardCheck size={15} /> قسم الاختبار</span>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="mx-auto mt-5 max-w-3xl text-balance text-4xl font-bold leading-[1.2] text-white sm:text-5xl">
              اختبر فهمك… <span className="text-gradient-light">وثبّت ما تعلّمته</span>
            </h1>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-9 text-ink-200/85">
              أسئلة تشخيصية مبنية على مفاهيم الجزر التي تدرسها، مع شرح كل إجابة لتقيس فهمك الحقيقي لا الحفظ.
            </p>
          </Reveal>
          {session.role === "student" && (
            <Reveal delay={0.2}>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-5 py-2.5 text-[13.5px] font-extrabold text-white">
                <Trophy size={17} className="text-spark-300" />
                يا {session.learner.name}، لديك {attemptsCount} محاولة محفوظة — واصل التقدّم!
              </p>
            </Reveal>
          )}
        </div>
      </section>

      <section className="container-x -mt-8 pb-20">
        {visibleQuizzes.length === 0 ? (
          <div className="card mx-auto max-w-xl p-10 text-center shadow-soft">
            <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-brand-50 text-brand-700"><Lock size={28} /></span>
            <h2 className="mt-5 text-2xl font-bold text-ink-950">لا توجد اختبارات مفتوحة بعد</h2>
            <p className="mt-3 text-[15px] leading-8 text-ink-500">
              عندما يفتح لك المدرب {BRAND.trainer} أولى حصصك ستظهر اختبارات الجزيرة هنا لتقيس فهمك.
            </p>
            <Link href="/classroom" className="btn-primary mt-6 inline-flex">العودة لحصصي</Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleQuizzes.map((quiz, i) => {
              const meta = trackMeta.find((t) => t.id === quiz.trackId);
              const bestPct = best[quiz.trackId];
              const passed = bestPct !== undefined && bestPct >= quiz.passPercent;
              return (
                <Reveal key={quiz.trackId} delay={i * 0.06}>
                  <article className="card card-hover group relative flex h-full flex-col overflow-hidden p-7 sm:p-8">
                    <span className="absolute -left-10 -top-10 h-36 w-36 rounded-full opacity-15 blur-2xl transition-opacity group-hover:opacity-30" style={{ backgroundColor: meta?.color ?? "#6c52ff" }} aria-hidden />
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-[1.4rem] text-white shadow-card" style={{ backgroundColor: meta?.color ?? "#6c52ff" }}>
                        <TrackIcon trackNumber={meta?.number} trackId={quiz.trackId} size={30} />
                      </span>
                      {bestPct !== undefined ? (
                        <ProgressRing value={bestPct} size={66} stroke={7} barClassName={passed ? "text-mint-500" : "text-spark-500"}>
                          <span className="text-[13px] font-black text-ink-900 tnum">{bestPct}%</span>
                        </ProgressRing>
                      ) : (
                        <span className="chip bg-ink-100 text-ink-500">لم يُجرَ بعد</span>
                      )}
                    </div>
                    <h2 className="mt-5 text-[21px] font-bold text-ink-950">{quiz.title}</h2>
                    <p className="mt-1 text-[13.5px] font-bold" style={{ color: meta?.color ?? "#6c52ff" }}>{quiz.subtitle}</p>
                    <p className="mt-3 flex-1 text-[14px] leading-8 text-ink-500">
                      ثمانية أسئلة تشخيصية مع تغذية راجعة بعد كل سؤال ومراجعة شاملة في النهاية. نسبة الإتقان {quiz.passPercent}%.
                    </p>
                    <div className="mt-6 flex items-center gap-3">
                      <Link href={`/quiz/${quiz.trackId}`} className="btn-primary flex-1">
                        {bestPct !== undefined ? "أعد الاختبار" : "ابدأ الاختبار"}
                        <ArrowLeft size={18} />
                      </Link>
                      <Link href="/classroom" className="btn-outline btn-sm">راجع حصصي</Link>
                    </div>
                    {passed && (
                      <span className="absolute left-6 top-6 chip bg-mint-500/15 text-mint-600">
                        <Trophy size={13} /> متقن
                      </span>
                    )}
                  </article>
                </Reveal>
              );
            })}

            {showMixed && (
              <Reveal delay={0.24}>
                <article className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-ink-950 p-7 text-white shadow-soft sm:p-8">
                  <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-blush-500/30 blur-3xl" aria-hidden />
                  <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-brand-500/40 blur-3xl" aria-hidden />
                  <div className="relative flex h-full flex-col">
                    <span className="grid h-16 w-16 place-items-center rounded-[1.4rem] bg-gradient-to-br from-spark-400 to-blush-500 text-ink-950 shadow-glow-spark">
                      <Sparkles size={30} />
                    </span>
                    <h2 className="mt-5 text-[21px] font-bold">الاختبار الشامل لقادة الذكاء</h2>
                    <p className="mt-1 text-[13.5px] font-bold text-spark-300">10 أسئلة مختارة من الجزر الأربع</p>
                    <p className="mt-3 flex-1 text-[14px] leading-8 text-ink-200/80">
                      تحدٍّ ختامي يقيس الصورة الكاملة: المفاهيم، وهندسة الأوامر، والإنتاجية والأمان، والإبداع.
                    </p>
                    <div className="mt-6">
                      <Link href="/quiz/mixed" className="btn-spark w-full">
                        <Trophy size={18} /> ابدأ التحدي الشامل
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
