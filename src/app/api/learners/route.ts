import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/db";
import { learners } from "@/db/schema";
import { LEARNER_COOKIE, TEACHER_COOKIE } from "@/lib/core";
import { verifyPassword, getSessionCookieOptions, getDeleteCookieOptions } from "@/lib/auth";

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
  if (!isDatabaseConfigured) return NextResponse.json({ learner: null });
  const token = await tokenFromCookie();
  if (!token) return NextResponse.json({ learner: null });
  const rows = await db.select().from(learners).where(eq(learners.token, token)).limit(1);
  return NextResponse.json({ learner: rows[0] ? publicLearner(rows[0]) : null });
}

/** Student login via username + password created by the trainer (محمد البخيتي). */
export async function POST(request: Request) {
  if (!isDatabaseConfigured) {
    return NextResponse.json(
      { error: "قاعدة بيانات الطلاب غير متصلة حاليًا. اربط DATABASE_URL لتفعيل دخول وحفظ بيانات الطلاب." },
      { status: 503 },
    );
  }

  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  }

  const username = String(body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "").trim();
  if (!username || !password) {
    return NextResponse.json({ error: "أدخل اسم المستخدم وكلمة المرور" }, { status: 400 });
  }

  const rows = await db.select().from(learners).where(eq(learners.username, username)).limit(1);
  const student = rows[0];
  if (!student || !verifyPassword(password, student.passwordHash)) {
    return NextResponse.json({ error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, { status: 401 });
  }

  const response = NextResponse.json({ learner: publicLearner(student) });
  response.cookies.set(TEACHER_COOKIE, "", getDeleteCookieOptions(request));
  response.cookies.set(LEARNER_COOKIE, student.token, getSessionCookieOptions(request));
  return response;
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(LEARNER_COOKIE, "", getDeleteCookieOptions(request));
  return response;
}
