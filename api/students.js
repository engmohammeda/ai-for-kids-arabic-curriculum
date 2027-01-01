// Teacher-only student management: create, list with progress, detail,
// reset password, teacher note, delete. Students never reach this endpoint.
import {
  requireDb, readBody, sendJson, fail, requireUser,
  validUsername, validPassword, validDisplayName, validAge, hashPassword, LESSON_ORDER
} from "./_lib.js";

function studentSummary(row) {
  const completedIds = row.completed_ids || [];
  const nextLessonId = LESSON_ORDER.find(id => !completedIds.includes(id)) || null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    age: row.age,
    createdAt: row.created_at,
    lastLoginAt: row.last_login_at,
    lastActivityAt: row.last_activity_at,
    completedCount: completedIds.length,
    totalLessons: LESSON_ORDER.length,
    percent: Math.round(completedIds.length / LESSON_ORDER.length * 100),
    completedLessonIds: completedIds,
    nextLessonId,
    teacherNote: row.teacher_note || "",
    quizBest: row.quiz_best || {},
    quizzesPassed: Object.values(row.quiz_best || {}).filter(q => q.score / q.total >= 0.7).length
  };
}

const SUMMARY_SELECT = `
  SELECT u.id, u.username, u.display_name, u.age, u.created_at, u.last_login_at, u.teacher_note,
    COALESCE(array_agg(p.lesson_id) FILTER (WHERE p.completed), '{}') AS completed_ids,
    MAX(p.updated_at) AS last_activity_at,
    COALESCE((
      SELECT jsonb_object_agg(b.quiz_id, jsonb_build_object(
        'score', b.score, 'total', b.total, 'createdAt', b.created_at))
      FROM (
        SELECT DISTINCT ON (quiz_id) quiz_id, score, total, created_at
        FROM quiz_attempts WHERE user_id = u.id
        ORDER BY quiz_id, score DESC, created_at DESC
      ) b
    ), '{}'::jsonb) AS quiz_best
  FROM users u LEFT JOIN progress p ON p.user_id = u.id`;

export default async function handler(req, res) {
  const sql = await requireDb(res);
  if (!sql) return;
  const teacher = await requireUser(sql, req, res, "teacher");
  if (!teacher) return;

  const id = Number(new URL(req.url, "http://x").searchParams.get("id"));

  if (req.method === "GET" && !id) {
    const rows = await sql.query(
      `${SUMMARY_SELECT} WHERE u.role = 'student' GROUP BY u.id ORDER BY u.display_name`);
    return sendJson(res, 200, { ok: true, students: rows.map(studentSummary) });
  }

  if (req.method === "GET" && id) {
    const rows = await sql.query(
      `${SUMMARY_SELECT} WHERE u.role = 'student' AND u.id = $1 GROUP BY u.id`, [id]);
    if (!rows[0]) return fail(res, 404, "الطالب غير موجود.");
    const detail = await sql`
      SELECT lesson_id, completed, note, updated_at FROM progress
      WHERE user_id = ${id} ORDER BY updated_at DESC`;
    const quizAttempts = await sql`
      SELECT quiz_id, score, total, created_at FROM quiz_attempts
      WHERE user_id = ${id} ORDER BY created_at DESC LIMIT 20`;
    return sendJson(res, 200, {
      ok: true,
      student: studentSummary(rows[0]),
      lessons: detail.map(r => ({
        lessonId: r.lesson_id, completed: r.completed, note: r.note, updatedAt: r.updated_at
      })),
      quizAttempts: quizAttempts.map(r => ({
        quizId: r.quiz_id, score: r.score, total: r.total,
        percent: Math.round(r.score / r.total * 100), createdAt: r.created_at
      }))
    });
  }

  if (req.method === "POST") {
    const { username, displayName, password, age } = await readBody(req);
    if (!validDisplayName(displayName)) return fail(res, 400, "اكتب اسم الطالب (حرفان على الأقل). لا حاجة لبيانات شخصية إضافية.");
    if (!validUsername(username)) return fail(res, 400, "اسم المستخدم: 3–32 حرفًا إنجليزيًا أو رقمًا أو _ . - دون مسافات.");
    if (!validPassword(password)) return fail(res, 400, "كلمة مرور الطالب 8 أحرف على الأقل، وسجّلها عندك لتسليمها له.");
    if (!validAge(age)) return fail(res, 400, "عمر الطالب بين 4 و18 سنة.");
    try {
      const rows = await sql`
        INSERT INTO users (username, display_name, role, age, password_hash)
        VALUES (${username}, ${displayName.trim()}, 'student', ${age}, ${await hashPassword(password)})
        RETURNING id`;
      return sendJson(res, 201, { ok: true, id: rows[0].id });
    } catch (err) {
      if (String(err?.message || "").includes("unique")) return fail(res, 409, "اسم المستخدم مستخدم بالفعل، اختر غيره.");
      return fail(res, 500, "حدث خطأ أثناء إنشاء حساب الطالب. حاول مرة أخرى.");
    }
  }

  if ((req.method === "PATCH" || req.method === "DELETE") && id) {
    const target = await sql`SELECT id FROM users WHERE id = ${id} AND role = 'student'`;
    if (!target[0]) return fail(res, 404, "الطالب غير موجود.");

    if (req.method === "DELETE") {
      await sql`DELETE FROM users WHERE id = ${id} AND role = 'student'`;
      return sendJson(res, 200, { ok: true });
    }

    const body = await readBody(req);
    if (body.action === "resetPassword") {
      if (!validPassword(body.password)) return fail(res, 400, "كلمة المرور الجديدة 8 أحرف على الأقل.");
      await sql`UPDATE users SET password_hash = ${await hashPassword(body.password)} WHERE id = ${id}`;
      await sql`DELETE FROM sessions WHERE user_id = ${id}`;
      return sendJson(res, 200, { ok: true });
    }
    if (body.action === "teacherNote") {
      const note = String(body.note || "");
      if (note.length > 4000) return fail(res, 400, "الملاحظة طويلة جدًا (4000 حرف كحد أقصى).");
      await sql`UPDATE users SET teacher_note = ${note} WHERE id = ${id}`;
      return sendJson(res, 200, { ok: true });
    }
    if (body.action === "update") {
      if (!validDisplayName(body.displayName)) return fail(res, 400, "اكتب اسم الطالب (حرفان على الأقل).");
      if (!validAge(body.age)) return fail(res, 400, "عمر الطالب بين 4 و18 سنة.");
      await sql`UPDATE users SET display_name = ${body.displayName.trim()}, age = ${body.age} WHERE id = ${id}`;
      return sendJson(res, 200, { ok: true });
    }
    return fail(res, 400, "إجراء غير معروف.");
  }

  return fail(res, 405, "طريقة غير مدعومة.");
}
