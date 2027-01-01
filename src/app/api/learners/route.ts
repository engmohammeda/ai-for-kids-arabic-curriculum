import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { learners } from "@/db/schema";
import { LEARNER_COOKIE, TEACHER_COOKIE } from "@/lib/core";
import { verifyPassword } from "@/lib/auth";

function publicLearner(row: typeof learners.$inferSelect) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    age: row.age,
    avatar: row.avatar,
    unlockedLessons: row.unlockedLessons ?? [],
    createdAt: row.createdAt,
  };
}

async function tokenFromCookie(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(LEARNER_COOKIE)?.value;
}

export async function GET() {
  const token = await tokenFromCookie();
  if (!token) return NextResponse.json({ learner: null });
  const rows = await db.select().from(learners).where(eq(learners.token, token)).limit(1);
  return NextResponse.json({ learner: rows[0] ? publicLearner(rows[0]) : null });
}

/** Student login via username + password created by the trainer (محمد البخيتي). */
export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const username = String(body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!username || !password) {
    return NextResponse.json({ error: "أدخل اسم المستخدم وكلمة المرور" }, { status: 400 });
  }

  const rows = await db.select().from(learners).where(eq(learners.username, username)).limit(1);
  const student = rows[0];
  if (!student || !verifyPassword(password, student.passwordHash)) {
    return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
  }

  const response = NextResponse.json({ learner: publicLearner(student) });
  response.cookies.delete(TEACHER_COOKIE);
  response.cookies.set(LEARNER_COOKIE, student.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(LEARNER_COOKIE);
  return response;
}
