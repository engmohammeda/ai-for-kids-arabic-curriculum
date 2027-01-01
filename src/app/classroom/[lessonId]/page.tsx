import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { Lock, ArrowRight, MessageCircle, Phone } from "lucide-react";
import { db } from "@/db";
import { lessonProgress } from "@/db/schema";
import { getSession, getCurriculum, sanitizeLessonForRole } from "@/lib/content";
import { LessonRoomClient } from "@/components/lesson-room";
import { BRAND } from "@/lib/core";
import quizzesData from "@/data/quizzes.json";

export const dynamic = "force-dynamic";

export default async function LessonRoomPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const session = await getSession();

  if (session.role === "visitor") {
    redirect("/login");
  }

  const { tracks, lessons } = await getCurriculum();
  const lesson = lessons.find((l) => l.id === lessonId);
  const track = lesson ? tracks.find((t) => t.id === lesson.track) : null;

  if (!lesson || !track) {
    return (
      <div className="container-x grid min-h-[70vh] place-items-center py-20 text-center">
        <div>
          <h1 className="text-3xl font-bold text-ink-950">لم نعثر على هذه الحصة</h1>
          <Link href="/classroom" className="btn-primary mt-7 inline-flex">العودة إلى الحصص</Link>
        </div>
      </div>
    );
  }

  // Strict check for students: ONLY unlocked lessons are accessible!
  if (session.role === "student" && !session.learner.unlockedLessons.includes(lessonId)) {
    return (
      <div className="bg-mesh grid min-h-[75vh] place-items-center px-5 py-20">
        <div className="card max-w-lg p-10 text-center shadow-soft">
          <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.8rem] bg-brand-50 text-brand-700">
            <Lock size={34} />
          </span>
          <h1 className="mt-6 text-2xl font-bold text-ink-950">هذه الحصة لم تُفتح لك بعد</h1>
          <p className="mt-3 text-[15px] leading-8 text-ink-500">
            سيفتح لك المدرب {BRAND.trainer} هذه الحصة عندما تصل إليها في خطتك الدراسية خطوة بخطوة.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/classroom" className="btn-primary">
              <ArrowRight size={17} /> العودة لحصصي المفتوحة
            </Link>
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
      </div>
    );
  }

  const sortedAll = [...lessons].sort((a, b) => a.trackNumber - b.trackNumber || a.order - b.order);
  const visiblePool =
    session.role === "teacher"
      ? sortedAll
      : sortedAll.filter((l) => session.learner.unlockedLessons.includes(l.id));

  const idx = visiblePool.findIndex((l) => l.id === lessonId);
  const prev =
    idx > 0
      ? {
          id: visiblePool[idx - 1].id,
          title: visiblePool[idx - 1].title,
          trackNumber: visiblePool[idx - 1].trackNumber,
          order: visiblePool[idx - 1].order,
        }
      : null;
  const next =
    idx >= 0 && idx < visiblePool.length - 1
      ? {
          id: visiblePool[idx + 1].id,
          title: visiblePool[idx + 1].title,
          trackNumber: visiblePool[idx + 1].trackNumber,
          order: visiblePool[idx + 1].order,
        }
      : null;

  let initialCompleted = false;
  let initialNotes = "";
  if (session.role === "student") {
    const rows = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.learnerId, session.learner.id), eq(lessonProgress.lessonId, lessonId)))
      .limit(1);
    if (rows[0]) {
      initialCompleted = !!rows[0].completedAt;
      initialNotes = rows[0].notes ?? "";
    }
  }

  const safeLesson = sanitizeLessonForRole(lesson, session.role);
  const hasTrackQuiz = quizzesData.quizzes.some((q) => q.trackId === track.id);

  return (
    <LessonRoomClient
      key={safeLesson.id}
      role={session.role}
      learner={session.learner}
      lesson={safeLesson}
      track={track}
      prev={prev}
      next={next}
      hasTrackQuiz={hasTrackQuiz}
      initialCompleted={initialCompleted}
      initialNotes={initialNotes}
    />
  );
}
