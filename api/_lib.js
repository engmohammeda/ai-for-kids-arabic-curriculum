// Shared helpers for the platform API (Vercel Serverless + Neon Postgres).
// Passwords are hashed with scrypt (Node standard library) and a random salt.
// Session cookies carry a random token; only its SHA-256 hash is stored.
import { neon } from "@neondatabase/serverless";
import { randomBytes, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);
const SESSION_COOKIE = "aikids_session";
const SESSION_DAYS = 30;
const LESSON_COUNTS = { 1: 19, 2: 13, 3: 10, 4: 8 };

let sqlClient = null;
let schemaReady = null;

export function dbConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

export function getSql() {
  if (!dbConfigured()) return null;
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

export async function ensureSchema(sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          username TEXT NOT NULL UNIQUE,
          display_name TEXT NOT NULL,
          role TEXT NOT NULL CHECK (role IN ('teacher', 'student')),
          age INTEGER,
          password_hash TEXT NOT NULL,
          teacher_note TEXT NOT NULL DEFAULT '',
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          last_login_at TIMESTAMPTZ
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          expires_at TIMESTAMPTZ NOT NULL
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS progress (
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          lesson_id TEXT NOT NULL,
          completed BOOLEAN NOT NULL DEFAULT FALSE,
          note TEXT NOT NULL DEFAULT '',
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          PRIMARY KEY (user_id, lesson_id)
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS login_attempts (
          id SERIAL PRIMARY KEY,
          username TEXT NOT NULL,
          ip TEXT NOT NULL DEFAULT '',
          attempted_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS coach_headline TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS coach_bio TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS coach_credentials TEXT NOT NULL DEFAULT ''`;
      await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS coach_avatar TEXT NOT NULL DEFAULT ''`;
      await sql`
        CREATE TABLE IF NOT EXISTS quiz_attempts (
          id SERIAL PRIMARY KEY,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          quiz_id TEXT NOT NULL,
          score INTEGER NOT NULL,
          total INTEGER NOT NULL,
          answers JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )`;
      await sql`CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_login_attempts ON login_attempts(username, attempted_at)`;
      await sql`CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id, quiz_id, created_at DESC)`;
    })().catch(err => { schemaReady = null; throw err; });
  }
  return schemaReady;
}

export function sendJson(res, status, body) {
  res.status(status).setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export function fail(res, status, message) {
  sendJson(res, status, { ok: false, error: message });
}

// Returns the sql client, or sends a clear Arabic error and returns null.
export async function requireDb(res) {
  const sql = getSql();
  if (!sql) {
    fail(res, 503, "قاعدة البيانات غير مربوطة بعد. اربط Neon من Vercel حتى يعمل متغير DATABASE_URL، ثم أعد النشر.");
    return null;
  }
  try {
    await ensureSchema(sql);
  } catch {
    fail(res, 503, "تعذر الاتصال بقاعدة البيانات حاليًا. حاول بعد قليل.");
    return null;
  }
  return sql;
}

export async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string" && req.body) {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try { return JSON.parse(Buffer.concat(chunks).toString("utf8")); } catch { return {}; }
}

// ---------- validation ----------
export function validUsername(username) {
  return typeof username === "string" && /^[a-zA-Z0-9_.-]{3,32}$/.test(username);
}
export function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}
export function validDisplayName(name) {
  return typeof name === "string" && name.trim().length >= 2 && name.trim().length <= 60;
}

// ---------- coach avatar ----------
// تُرفع الصورة كـ data URL بعد تصغيرها في المتصفح، وتُخزَّن في عمود نصي.
// حدود صارمة تحمي القاعدة من بيانات ضخمة أو من محتوى غير صورة.
export const AVATAR_MAX_BYTES = 220 * 1024;
const AVATAR_TYPES = ["image/png", "image/jpeg", "image/webp"];
const AVATAR_PATTERN = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/;

export function validateAvatar(value) {
  if (value === "" || value === null || value === undefined) return { ok: true, value: "" };
  if (typeof value !== "string") return { ok: false, message: "صيغة الصورة غير صالحة." };
  const match = AVATAR_PATTERN.exec(value);
  if (!match) return { ok: false, message: "الصورة يجب أن تكون بصيغة PNG أو JPG أو WebP." };
  if (!AVATAR_TYPES.includes(match[1])) return { ok: false, message: "نوع الصورة غير مدعوم." };
  const approxBytes = Math.floor((match[2].length * 3) / 4);
  if (approxBytes > AVATAR_MAX_BYTES) {
    return { ok: false, message: "حجم الصورة كبير جدًا (الحد الأقصى 220 كيلوبايت). اختر صورة أصغر." };
  }
  return { ok: true, value };
}
export function validAge(age) {
  return Number.isInteger(age) && age >= 4 && age <= 18;
}
export function validLessonId(lessonId) {
  const m = /^t([1-4])-l(\d{2})$/.exec(String(lessonId || ""));
  if (!m) return false;
  const n = Number(m[2]);
  return n >= 1 && n <= LESSON_COUNTS[Number(m[1])];
}
export const LESSON_ORDER = Object.entries(LESSON_COUNTS).flatMap(([track, count]) =>
  Array.from({ length: count }, (_, i) => `t${track}-l${String(i + 1).padStart(2, "0")}`));

// ---------- passwords & sessions ----------
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const derived = await scryptAsync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${Buffer.from(derived).toString("base64")}`;
}

export async function verifyPassword(password, stored) {
  try {
    const [scheme, n, r, p, saltB64, hashB64] = String(stored).split("$");
    if (scheme !== "scrypt") return false;
    const expected = Buffer.from(hashB64, "base64");
    const derived = Buffer.from(await scryptAsync(password, Buffer.from(saltB64, "base64"), expected.length,
      { N: Number(n), r: Number(r), p: Number(p) }));
    return derived.length === expected.length && timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function newSessionToken() {
  return randomBytes(32).toString("base64url");
}
export function hashToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}

function parseCookies(req) {
  const header = req.headers?.cookie || "";
  const out = {};
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function setSessionCookie(res, token) {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  res.setHeader("Set-Cookie",
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`);
}
export function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

export async function createSession(sql, res, userId) {
  const token = newSessionToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (${hashToken(token)}, ${userId}, ${expires.toISOString()})`;
  setSessionCookie(res, token);
}

export async function currentUser(sql, req) {
  const token = parseCookies(req)[SESSION_COOKIE];
  if (!token) return null;
  const rows = await sql`
    SELECT u.id, u.username, u.display_name, u.role, u.age,
      u.coach_headline, u.coach_bio, u.coach_credentials, u.coach_avatar, u.created_at, u.last_login_at
    FROM sessions s JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${hashToken(token)} AND s.expires_at > now()`;
  return rows[0] ? publicUser(rows[0]) : null;
}

export function publicUser(u) {
  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    role: u.role,
    age: u.age,
    coachHeadline: u.coach_headline || '',
    coachBio: u.coach_bio || '',
    coachCredentials: u.coach_credentials || '',
    coachAvatar: u.coach_avatar || '',
    createdAt: u.created_at,
    lastLoginAt: u.last_login_at
  };
}

export async function requireUser(sql, req, res, role) {
  const user = await currentUser(sql, req);
  if (!user) { fail(res, 401, "سجّل الدخول أولًا."); return null; }
  if (role && user.role !== role) { fail(res, 403, "ليس لديك صلاحية لهذا الإجراء."); return null; }
  return user;
}

export function clientIp(req) {
  const fwd = req.headers?.["x-forwarded-for"];
  return (Array.isArray(fwd) ? fwd[0] : String(fwd || "")).split(",")[0].trim().slice(0, 64);
}
