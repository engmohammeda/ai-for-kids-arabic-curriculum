// ملف المدرب العام: يعرضه ولي الأمر والطفل قبل تسجيل الدخول،
// ولا يملك حق تعديله إلا حساب المعلّم.
import {
  requireDb, readBody, sendJson, fail, requireUser, validDisplayName, publicUser, validateAvatar
} from "./_lib.js";

const DEFAULT_PROFILE = {
  configured: false,
  displayName: "المدرب",
  headline: "مدرّب معتمد لتعليم الذكاء الاصطناعي للأطفال",
  bio: "يقود الطفل خطوةً بخطوة من الفهم إلى الممارسة، بإشرافٍ كامل وحرصٍ على الخصوصية والأمان.",
  credentials: [],
  avatar: ""
};

export default async function handler(req, res) {
  const sql = await requireDb(res);
  if (!sql) return;

  if (req.method === "GET") {
    const rows = await sql`
      SELECT id, username, display_name, role, age,
        coach_headline, coach_bio, coach_credentials, coach_avatar, created_at, last_login_at
      FROM users WHERE role = 'teacher' ORDER BY id ASC LIMIT 1`;
    if (!rows[0]) return sendJson(res, 200, { ok: true, coach: DEFAULT_PROFILE });
    const u = rows[0];
    let credentials = [];
    try { credentials = JSON.parse(u.coach_credentials || "[]"); } catch { credentials = []; }
    return sendJson(res, 200, {
      ok: true,
      coach: {
        configured: true,
        ...publicUser(u),
        headline: u.coach_headline || DEFAULT_PROFILE.headline,
        bio: u.coach_bio || DEFAULT_PROFILE.bio,
        credentials: Array.isArray(credentials) ? credentials.slice(0, 6) : [],
        avatar: u.coach_avatar || ""
      }
    });
  }

  if (req.method === "PATCH") {
    const teacher = await requireUser(sql, req, res, "teacher");
    if (!teacher) return;
    const { displayName, headline, bio, credentials, avatar } = await readBody(req);
    if (displayName !== undefined && !validDisplayName(displayName)) {
      return fail(res, 400, "اسم المدرب يجب أن يكون حرفين على الأقل.");
    }
    if (headline !== undefined && (typeof headline !== "string" || headline.length > 140)) {
      return fail(res, 400, "العنوان المهني طويل جدًا (140 حرفًا كحد أقصى).");
    }
    if (bio !== undefined && (typeof bio !== "string" || bio.length > 1000)) {
      return fail(res, 400, "نبذة المدرب طويلة جدًا (1000 حرف كحد أقصى).");
    }
    let credJson = null;
    if (credentials !== undefined) {
      if (!Array.isArray(credentials) || credentials.length > 6 ||
          credentials.some(c => typeof c !== "string" || c.trim().length < 2 || c.length > 120)) {
        return fail(res, 400, "أوراق الاعتماد غير صالحة (6 عناصر كحد أقصى).");
      }
      credJson = JSON.stringify(credentials.map(c => c.trim()));
    }
    let avatarValue = null;
    if (avatar !== undefined) {
      const check = validateAvatar(avatar);
      if (!check.ok) return fail(res, 400, check.message);
      avatarValue = check.value;
    }
    const rows = await sql`
      UPDATE users SET
        display_name = ${displayName !== undefined ? displayName.trim() : teacher.displayName},
        coach_headline = ${headline !== undefined ? String(headline).trim() : teacher.coachHeadline},
        coach_bio = ${bio !== undefined ? String(bio).trim() : teacher.coachBio},
        coach_credentials = COALESCE(${credJson}, coach_credentials),
        coach_avatar = COALESCE(${avatarValue}, coach_avatar)
      WHERE id = ${teacher.id}
      RETURNING id, username, display_name, role, age,
        coach_headline, coach_bio, coach_credentials, coach_avatar, created_at, last_login_at`;
    return sendJson(res, 200, { ok: true, coach: publicUser(rows[0]) });
  }

  return fail(res, 405, "طريقة غير مدعومة.");
}
