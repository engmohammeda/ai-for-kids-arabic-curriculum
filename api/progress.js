// The signed-in user's own cloud progress: read all, update one lesson.
// A student can only ever touch their own rows (user_id comes from the session).
import { requireDb, readBody, sendJson, fail, requireUser, validLessonId } from "./_lib.js";

export default async function handler(req, res) {
  const sql = await requireDb(res);
  if (!sql) return;
  const user = await requireUser(sql, req, res);
  if (!user) return;

  if (req.method === "GET") {
    const rows = await sql`
      SELECT lesson_id, completed, note, updated_at FROM progress WHERE user_id = ${user.id}`;
    const progress = {}, notes = {};
    for (const r of rows) {
      if (r.completed) progress[r.lesson_id] = true;
      if (r.note) notes[r.lesson_id] = r.note;
    }
    return sendJson(res, 200, { ok: true, progress, notes });
  }

  if (req.method === "PUT") {
    const { lessonId, completed, note } = await readBody(req);
    if (!validLessonId(lessonId)) return fail(res, 400, "درس غير معروف.");
    if (note !== undefined && (typeof note !== "string" || note.length > 4000)) {
      return fail(res, 400, "الملاحظة طويلة جدًا (4000 حرف كحد أقصى).");
    }
    const existing = await sql`
      SELECT completed, note FROM progress WHERE user_id = ${user.id} AND lesson_id = ${lessonId}`;
    const nextCompleted = completed === undefined ? Boolean(existing[0]?.completed) : Boolean(completed);
    const nextNote = note === undefined ? (existing[0]?.note || "") : note;
    await sql`
      INSERT INTO progress (user_id, lesson_id, completed, note, updated_at)
      VALUES (${user.id}, ${lessonId}, ${nextCompleted}, ${nextNote}, now())
      ON CONFLICT (user_id, lesson_id)
      DO UPDATE SET completed = EXCLUDED.completed, note = EXCLUDED.note, updated_at = now()`;
    return sendJson(res, 200, { ok: true, lessonId, completed: nextCompleted });
  }

  return fail(res, 405, "طريقة غير مدعومة.");
}
