import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "node:crypto";
import { desc, eq, sql } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { learners, lessonProgress, quizAttempts, leads, reviews } from "@/db/schema";
import { TEACHER_COOKIE, LEARNER_COOKIE } from "@/lib/core";
import {
  checkTeacherPassword,
  createTeacherToken,
  verifyTeacherToken,
  getSessionCookieOptions,
  getDeleteCookieOptions,
  hashPassword,
} from "@/lib/auth";

async function isAuthed(): Promise<boolean> {
  const store = await cookies();
  return verifyTeacherToken(store.get(TEACHER_COOKIE)?.value);
}

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ authed: false, dbConnected: isDatabaseConfigured });

  const [learnerRows, progressRows, attemptRows, leadRows, reviewRows, counts] = await Promise.all([
    db.select().from(learners).orderBy(desc(learners.createdAt)).limit(100),
    db.select().from(lessonProgress).limit(3000),
    db.select().from(quizAttempts).orderBy(desc(quizAttempts.createdAt)).limit(100),
    db.select().from(leads).orderBy(desc(leads.createdAt)).limit(50),
    db.select().from(reviews).orderBy(desc(reviews.createdAt)).limit(50),
    Promise.all([
      db.select({ c: sql<number>`count(*)::int` }).from(learners),
      db.select({ c: sql<number>`count(*)::int` }).from(lessonProgress).where(eq(lessonProgress.status, "completed")),
      db.select({ c: sql<number>`count(*)::int` }).from(quizAttempts),
      db.select({ c: sql<number>`count(*)::int` }).from(leads).where(eq(leads.status, "new")),
      db.select({ c: sql<number>`count(*)::int` }).from(reviews).where(eq(reviews.approved, false)),
    ]),
  ]);

  const completedListBy = new Map<string, string[]>();
  const lastActiveBy = new Map<string, Date>();
  for (const p of progressRows) {
    if (p.completedAt) {
      const list = completedListBy.get(p.learnerId) ?? [];
      list.push(p.lessonId);
      completedListBy.set(p.learnerId, list);
    }
    const active = p.updatedAt ?? p.completedAt;
    if (active) {
      const current = lastActiveBy.get(p.learnerId);
      if (!current || active > current) lastActiveBy.set(p.learnerId, active);
    }
  }

  const scoreAgg = new Map<string, { sum: number; n: number }>();
  for (const a of attemptRows) {
    if (!a.learnerId) continue;
    const agg = scoreAgg.get(a.learnerId) ?? { sum: 0, n: 0 };
    agg.sum += Math.round((a.score / Math.max(1, a.total)) * 100);
    agg.n += 1;
    scoreAgg.set(a.learnerId, agg);
  }

  const learnerView = learnerRows.map((l) => {
    const agg = scoreAgg.get(l.id);
    const completedLessons = completedListBy.get(l.id) ?? [];
    return {
      id: l.id,
      name: l.name,
      username: l.username,
      age: l.age,
      avatar: l.avatar,
      unlockedLessons: l.unlockedLessons ?? [],
      teacherNotes: l.teacherNotes ?? "",
      createdAt: l.createdAt,
      completed: completedLessons.length,
      completedLessons,
      attempts: agg?.n ?? 0,
      avgScore: agg && agg.n ? Math.round(agg.sum / agg.n) : null,
      lastActive: lastActiveBy.get(l.id) ?? l.createdAt,
    };
  });

  return NextResponse.json({
    authed: true,
    dbConnected: isDatabaseConfigured,
    stats: {
      learners: counts[0][0]?.c ?? 0,
      completions: counts[1][0]?.c ?? 0,
      attempts: counts[2][0]?.c ?? 0,
      newLeads: counts[3][0]?.c ?? 0,
      pendingReviews: counts[4][0]?.c ?? 0,
    },
    learners: learnerView,
    leads: leadRows,
    reviews: reviewRows,
    recentAttempts: attemptRows.slice(0, 20),
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body?.action) return NextResponse.json({ error: "action required" }, { status: 400 });

  if (body.action === "login") {
    if (!checkTeacherPassword(String(body.password ?? ""))) {
      return NextResponse.json({ error: "كلمة المرور غير صحيحة" }, { status: 401 });
    }
    const response = NextResponse.json({ authed: true, dbConnected: isDatabaseConfigured });
    response.cookies.set(LEARNER_COOKIE, "", getDeleteCookieOptions(request));
    response.cookies.set(TEACHER_COOKIE, createTeacherToken(), getSessionCookieOptions(request));
    return response;
  }

  if (body.action === "logout") {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(TEACHER_COOKIE, "", getDeleteCookieOptions(request));
    return response;
  }

  if (!(await isAuthed())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  /* ---------- Create a student account ---------- */
  if (body.action === "create-student") {
    const name = String(body.name ?? "").trim().slice(0, 40);
    const username = String(body.username ?? "").trim().toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 32);
    const password = String(body.password ?? "");
    const ageNum = Number(body.age);
    const age = Number.isFinite(ageNum) && ageNum >= 5 && ageNum <= 15 ? Math.round(ageNum) : 11;
    const avatar = String(body.avatar ?? "🚀").slice(0, 8);
    const unlockedLessons = Array.isArray(body.unlockedLessons)
      ? body.unlockedLessons.map((x: unknown) => String(x))
      : ["t1-l01"];
    const teacherNotes = String(body.teacherNotes ?? "").slice(0, 2000) || null;

    if (name.length < 2) return NextResponse.json({ error: "اسم الطالب مطلوب" }, { status: 400 });
    if (username.length < 3) return NextResponse.json({ error: "اسم المستخدم يجب أن يكون 3 أحرف إنجليزية على الأقل" }, { status: 400 });
    if (password.length < 4) return NextResponse.json({ error: "كلمة المرور يجب أن تكون 4 أحرف على الأقل" }, { status: 400 });

    const existing = await db.select({ id: learners.id }).from(learners).where(eq(learners.username, username)).limit(1);
    if (existing[0]) return NextResponse.json({ error: "اسم المستخدم مسجل مسبقًا، اختر اسمًا آخر" }, { status: 409 });

    const [created] = await db
      .insert(learners)
      .values({
        token: crypto.randomBytes(24).toString("hex"),
        username,
        passwordHash: hashPassword(password),
        name,
        age,
        avatar,
        unlockedLessons,
        teacherNotes,
      })
      .returning({ id: learners.id, name: learners.name, username: learners.username });

    if (!created) {
      return NextResponse.json({ error: "Service temporarily unavailable (database offline)" }, { status: 503 });
    }
    return NextResponse.json({ ok: true, student: created }, { status: 201 });
  }

  /* ---------- Update student unlocked lessons & teacher notes ---------- */
  if (body.action === "update-student") {
    const learnerId = String(body.learnerId ?? "");
    if (!learnerId) return NextResponse.json({ error: "learnerId required" }, { status: 400 });

    const patch: Record<string, unknown> = {};
    if (Array.isArray(body.unlockedLessons)) {
      patch.unlockedLessons = body.unlockedLessons.map((x: unknown) => String(x));
    }
    if (body.teacherNotes !== undefined) {
      patch.teacherNotes = String(body.teacherNotes ?? "").slice(0, 2000);
    }
    if (Object.keys(patch).length > 0) {
      await db.update(learners).set(patch).where(eq(learners.id, learnerId));
    }
    return NextResponse.json({ ok: true });
  }

  /* ---------- Reset student password (revokes active sessions) ---------- */
  if (body.action === "reset-student-password") {
    const learnerId = String(body.learnerId ?? "");
    const password = String(body.password ?? "");
    if (!learnerId || password.length < 4) {
      return NextResponse.json({ error: "كلمة المرور الجديدة يجب أن تكون 4 أحرف على الأقل" }, { status: 400 });
    }
    await db
      .update(learners)
      .set({
        passwordHash: hashPassword(password),
        token: crypto.randomBytes(24).toString("hex"),
      })
      .where(eq(learners.id, learnerId));
    return NextResponse.json({ ok: true });
  }

  /* ---------- Delete student ---------- */
  if (body.action === "delete-student") {
    const learnerId = String(body.learnerId ?? "");
    if (!learnerId) return NextResponse.json({ error: "learnerId required" }, { status: 400 });
    await db.delete(learners).where(eq(learners.id, learnerId));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "lead-status") {
    await db.update(leads).set({ status: String(body.status ?? "contacted") }).where(eq(leads.id, String(body.id)));
    return NextResponse.json({ ok: true });
  }

  if (body.action === "review-approve") {
    await db.update(reviews).set({ approved: true }).where(eq(reviews.id, String(body.id)));
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "unknown action" }, { status: 400 });
}
