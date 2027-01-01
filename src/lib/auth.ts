import "server-only";
import crypto from "node:crypto";
import { TEACHER_COOKIE } from "@/lib/core";

const TOKEN_MESSAGE = "qada-leaders-teacher-session-v1";

function secret(): string {
  return process.env.TEACHER_SECRET || process.env.TEACHER_PASSWORD || "development-only-secret";
}

/** Deterministic signed session token for the single teacher cockpit (محمد البخيتي). */
export function createTeacherToken(): string {
  return crypto.createHmac("sha256", secret()).update(TOKEN_MESSAGE).digest("hex");
}

export function verifyTeacherToken(value: string | undefined | null): boolean {
  if (!value) return false;
  const expected = createTeacherToken();
  if (value.length !== expected.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(value), Buffer.from(expected));
  } catch {
    return false;
  }
}

export function checkTeacherPassword(password: string): boolean {
  const expected = process.env.TEACHER_PASSWORD || "Mohammed@AI2027";
  if (!expected || !password) return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Per-student scrypt password hashing (random 16-byte salt). */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string | null | undefined): boolean {
  if (!password || !stored) return false;
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export const teacherCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
};

export { TEACHER_COOKIE };
