import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lessonProgress, quizAttempts } from "@/db/schema";
import { getSession, getTracksWithLessons } from "@/lib/content";
import { ClassroomView } from "@/components/classroom-view";

export const dynamic = "force-dynamic";

export default async function ClassroomPage() {
  const session = await getSession();
  if (session.role === "visitor") {
    redirect("/login");
  }

  const allTracks = await getTracksWithLessons();

  if (session.role === "teacher") {
    const cleanTracks = allTracks.map((t) => ({
      ...t,
      lessons: (t.lessons ?? []).map(({ teacherScript: _omit, ...rest }) => {
        void _omit;
        return rest;
      }),
    }));
    const allIds = cleanTracks.flatMap((t) => (t.lessons ?? []).map((l) => l.id));
    return (
      <ClassroomView
        role="teacher"
        learner={null}
        tracks={cleanTracks}
        unlockedIds={allIds}
        progressMap={{}}
        attemptsCount={0}
      />
    );
  }

  // Student: filter strictly to their unlocked lessons on the server!
  const unlockedSet = new Set(session.learner.unlockedLessons);
  const studentTracks = allTracks
    .map((t) => ({
      ...t,
      lessons: (t.lessons ?? [])
        .filter((l) => unlockedSet.has(l.id))
        .map(({ teacherScript: _omit, ...rest }) => {
          void _omit;
          return rest;
        }),
    }))
    .filter((t) => (t.lessons ?? []).length > 0);

  const [pRows, aRows] = await Promise.all([
    db.select().from(lessonProgress).where(eq(lessonProgress.learnerId, session.learner.id)),
    db.select({ id: quizAttempts.id }).from(quizAttempts).where(eq(quizAttempts.learnerId, session.learner.id)),
  ]);

  const progressMap: Record<string, { lessonId: string; completedAt: string | null; notes?: string | null }> = {};
  for (const r of pRows) {
    progressMap[r.lessonId] = {
      lessonId: r.lessonId,
      completedAt: r.completedAt ? r.completedAt.toISOString() : null,
      notes: r.notes,
    };
  }

  return (
    <ClassroomView
      role="student"
      learner={session.learner}
      tracks={studentTracks}
      unlockedIds={session.learner.unlockedLessons}
      progressMap={progressMap}
      attemptsCount={aRows.length}
    />
  );
}
