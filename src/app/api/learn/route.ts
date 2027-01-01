import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { learners, lessonProgress, quizAttempts } from "@/db/schema";
import { LEARNER_COOKIE, TEACHER_COOKIE } from "@/lib/core";
import { verifyTeacherToken } from "@/lib/auth";

async function resolveActor(): Promise<{ isTeacher: boolean; learner: typeof learners.$inferSelect | null }> {
  const store = await cookies();
  if (verifyTeacherToken(store.get(TEACHER_COOKIE)?.value)) {
    return { isTeacher: true, learner: null };
  }
  const token = store.get(LEARNER_COOKIE)?.value;
  if (!token) return { isTeacher: false, learner: null };
  const rows = await db.select().from(learners).where(eq(learners.token, token)).limit(1);
  return { isTeacher: false, learner: rows[0] ?? null };
}

export async function GET(request: Request) {
  const actor = await resolveActor();
  const kind = new URL(request.url).searchParams.get("kind") ?? "progress";

  if (!actor.isTeacher && !actor.learner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let targetId = actor.learner?.id ?? null;
  const explicit = new URL(request.url).searchParams.get("learnerId");
  if (actor.isTeacher && explicit) targetId = explicit;

  if (!targetId) return NextResponse.json({ learnerId: null, items: [] });

  if (kind === "attempts") {
    const items = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.learnerId, targetId))
      .orderBy(desc(quizAttempts.createdAt))
      .limit(60);
    return NextResponse.json({ learnerId: targetId, items });
  }

  const items = await db.select().from(lessonProgress).where(eq(lessonProgress.learnerId, targetId));
  return NextResponse.json({ learnerId: targetId, items });
}

export async function POST(request: Request) {
  const actor = await resolveActor();
  if (!actor.isTeacher && !actor.learner) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || !body.kind) return NextResponse.json({ error: "kind required" }, { status: 400 });

  /* ---------- Save lesson progress / notes ---------- */
  if (body.kind === "progress") {
    const lessonId = String(body.lessonId ?? "");
    if (!lessonId) return NextResponse.json({ error: "lessonId required" }, { status: 400 });

    const learnerId = actor.isTeacher && body.learnerId ? String(body.learnerId) : actor.learner?.id;
    if (!learnerId) return NextResponse.json({ ok: true, completed: false });

    // If student, verify lesson is unlocked for them
    if (!actor.isTeacher && actor.learner) {
      const unlocked = new Set(actor.learner.unlockedLessons ?? []);
      if (!unlocked.has(lessonId)) {
        return NextResponse.json({ error: "هذه الحصة لم تُفتح لك بعد" }, { status: 403 });
      }
    }

    const existing = await db
      .select()
      .from(lessonProgress)
      .where(and(eq(lessonProgress.learnerId, learnerId), eq(lessonProgress.lessonId, lessonId)))
      .limit(1);

    const now = new Date();
    let completedAt: Date | null = existing[0]?.completedAt ?? null;
    if (body.completed === true) completedAt = now;
    if (body.completed === false) completedAt = null;

    if (existing[0]) {
      await db
        .update(lessonProgress)
        .set({
          notes: body.notes !== undefined ? String(body.notes) : existing[0].notes,
          completedAt,
          status: completedAt ? "completed" : "in-progress",
          updatedAt: now,
        })
        .where(eq(lessonProgress.id, existing[0].id));
    } else {
      await db.insert(lessonProgress).values({
        learnerId,
        lessonId,
        notes: body.notes !== undefined ? String(body.notes) : null,
        completedAt,
        status: completedAt ? "completed" : "in-progress",
      });
    }

    return NextResponse.json({ ok: true, completed: !!completedAt, completedAt });
  }

  /* ---------- Save a quiz attempt ---------- */
  if (body.kind === "attempt") {
    const trackId = String(body.trackId ?? "");
    const score = Number(body.score);
    const total = Number(body.total);
    if (!trackId || !Number.isFinite(score) || !Number.isFinite(total)) {
      return NextResponse.json({ error: "trackId/score/total required" }, { status: 400 });
    }
    const learnerId = actor.learner?.id ?? null;
    const learnerName = actor.learner?.name ?? (actor.isTeacher ? "المدرب محمد البخيتي" : null);

    const [attempt] = await db
      .insert(quizAttempts)
      .values({
        learnerId,
        learnerName,
        trackId,
        score: Math.round(score),
        total: Math.round(total),
        answers: body.answers ?? null,
      })
      .returning();
    if (!attempt) {
      return NextResponse.json({ error: "Service temporarily unavailable (database offline)" }, { status: 503 });
    }
    return NextResponse.json({ ok: true, attemptId: attempt.id });
  }

  return NextResponse.json({ error: "unknown kind" }, { status: 400 });
}
