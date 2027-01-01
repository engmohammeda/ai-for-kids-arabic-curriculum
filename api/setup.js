// First-run setup: creates the (single) teacher account chosen by the owner.
// Once a teacher exists, setup is closed. No default password anywhere.
import {
  requireDb, readBody, sendJson, fail, dbConfigured,
  validUsername, validPassword, validDisplayName, hashPassword, createSession, publicUser
} from "./_lib.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!dbConfigured()) return sendJson(res, 200, { ok: true, dbConfigured: false, needsSetup: false });
    const sql = await requireDb(res);
    if (!sql) return;
    const rows = await sql`SELECT COUNT(*)::int AS n FROM users WHERE role = 'teacher'`;
    return sendJson(res, 200, { ok: true, dbConfigured: true, needsSetup: rows[0].n === 0 });
  }

  if (req.method === "POST") {
    const sql = await requireDb(res);
    if (!sql) return;
    const teachers = await sql`SELECT COUNT(*)::int AS n FROM users WHERE role = 'teacher'`;
    if (teachers[0].n > 0) return fail(res, 409, "حساب المعلّم موجود بالفعل، والإعداد الأولي مغلق. سجّل الدخول.");
    const { username, displayName, password } = await readBody(req);
    if (!validDisplayName(displayName)) return fail(res, 400, "اكتب اسم المعلّم (حرفان على الأقل).");
    if (!validUsername(username)) return fail(res, 400, "اسم المستخدم: 3–32 حرفًا إنجليزيًا أو رقمًا أو _ . - دون مسافات.");
    if (!validPassword(password)) return fail(res, 400, "كلمة المرور 8 أحرف على الأقل.");
    try {
      const rows = await sql`
        INSERT INTO users (username, display_name, role, password_hash)
        VALUES (${username}, ${displayName.trim()}, 'teacher', ${await hashPassword(password)})
        RETURNING id, username, display_name, role, age, created_at, last_login_at`;
      await createSession(sql, res, rows[0].id);
      return sendJson(res, 201, { ok: true, user: publicUser(rows[0]) });
    } catch (err) {
      if (String(err?.message || "").includes("unique")) return fail(res, 409, "اسم المستخدم مستخدم بالفعل، اختر غيره.");
      return fail(res, 500, "حدث خطأ أثناء إنشاء الحساب. حاول مرة أخرى.");
    }
  }

  return fail(res, 405, "طريقة غير مدعومة.");
}
