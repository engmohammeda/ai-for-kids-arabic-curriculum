// Login / logout / current user, with a simple failed-login rate limit.
import {
  requireDb, readBody, sendJson, fail, currentUser, verifyPassword,
  createSession, clearSessionCookie, hashToken, clientIp, publicUser
} from "./_lib.js";

export default async function handler(req, res) {
  const sql = await requireDb(res);
  if (!sql) return;

  if (req.method === "GET") {
    const user = await currentUser(sql, req);
    return sendJson(res, 200, { ok: true, user });
  }

  if (req.method !== "POST") return fail(res, 405, "طريقة غير مدعومة.");
  const body = await readBody(req);

  if (body.action === "logout") {
    const cookie = String(req.headers?.cookie || "");
    const match = cookie.match(/aikids_session=([^;]+)/);
    if (match) await sql`DELETE FROM sessions WHERE token_hash = ${hashToken(decodeURIComponent(match[1]))}`;
    clearSessionCookie(res);
    return sendJson(res, 200, { ok: true });
  }

  const username = String(body.username || "").trim();
  const password = String(body.password || "");
  if (!username || !password) return fail(res, 400, "اكتب اسم المستخدم وكلمة المرور.");

  const recent = await sql`
    SELECT COUNT(*)::int AS n FROM login_attempts
    WHERE username = ${username} AND attempted_at > now() - interval '15 minutes'`;
  if (recent[0].n >= 10) {
    return fail(res, 429, "محاولات دخول فاشلة كثيرة. انتظر 15 دقيقة ثم حاول مرة أخرى، أو اطلب من المعلّم إعادة تعيين كلمة المرور.");
  }

  const rows = await sql`
    SELECT id, username, display_name, role, age, password_hash,
      coach_headline, coach_bio, coach_credentials, coach_avatar, created_at, last_login_at
    FROM users WHERE username = ${username}`;
  const user = rows[0];
  const ok = user && await verifyPassword(password, user.password_hash);
  if (!ok) {
    await sql`INSERT INTO login_attempts (username, ip) VALUES (${username}, ${clientIp(req)})`;
    return fail(res, 401, "اسم المستخدم أو كلمة المرور غير صحيحة.");
  }

  await sql`DELETE FROM login_attempts WHERE username = ${username}`;
  await sql`UPDATE users SET last_login_at = now() WHERE id = ${user.id}`;
  await createSession(sql, res, user.id);
  return sendJson(res, 200, { ok: true, user: publicUser(user) });
}
