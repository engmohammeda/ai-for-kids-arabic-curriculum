// حالة المنصة المركزية، المزامنة السحابية، وأدوات مساعدة مشتركة.
import { tracks, lessons } from "./data.js";

export const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota / private mode */ } },
  del(k) { try { localStorage.removeItem(k); } catch { /* ignore */ } }
};

export const state = {
  user: null,
  coach: null,
  needsSetup: false,
  dbConfigured: true,
  authChecked: false,
  progress: store.get("roowad-progress", {}),
  notes: store.get("roowad-notes", {}),
  quizBest: store.get("roowad-quiz-best", {}),
  quizAttempts: store.get("roowad-quiz-attempts", []),
  students: [],
  presenter: { active: false, lessonId: null, step: 0, seconds: 0, timer: null }
};

export const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const fmtDate = iso => iso ? new Date(iso).toLocaleDateString("ar-SA", {
  year: "numeric", month: "long", day: "numeric"
}) : "—";

export const fmtDateTime = iso => iso ? new Date(iso).toLocaleString("ar-SA", {
  dateStyle: "medium", timeStyle: "short"
}) : "—";

export const trackById = id => tracks.find(t => t.id === id);
export const lessonById = id => lessons.find(l => l.id === id);
export const doneCount = () => lessons.filter(l => state.progress[l.id]).length;
export const percentDone = () => Math.round(doneCount() / lessons.length * 100);
export const nextLesson = () => lessons.find(l => !state.progress[l.id]) || null;
export const trackLessons = trackId => lessons.filter(l => l.track === trackId);
export const trackDoneCount = trackId => trackLessons(trackId).filter(l => state.progress[l.id]).length;

export async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error(data.error || "حدث خطأ غير متوقع. حاول مرة أخرى.");
  return data;
}

export function toast(msg, type = "") {
  const host = document.getElementById("toastHost");
  if (!host) return;
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  host.append(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    setTimeout(() => el.remove(), 250);
  }, 3200);
}

export async function copyText(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
    toast("نُسخ الأمر بنجاح ✓", "ok");
    if (btn) { const old = btn.textContent; btn.textContent = "نُسخ ✓"; setTimeout(() => btn.textContent = old, 1800); }
  } catch {
    toast("تعذّر النسخ التلقائي، انسخ النص يدويًا", "err");
  }
}

export async function initPlatform() {
  try {
    const setup = await api("/api/setup");
    state.dbConfigured = setup.dbConfigured !== false;
    state.needsSetup = Boolean(setup.needsSetup);
    if (state.dbConfigured) {
      const me = await api("/api/auth");
      state.user = me.user || null;
      if (state.user) {
        await Promise.all([loadCloudProgress(), loadCloudQuizzes()]);
      }
      try {
        const c = await api("/api/coach");
        state.coach = c.coach;
      } catch { state.coach = null; }
    }
  } catch {
    state.dbConfigured = false;
  }
  state.authChecked = true;
}

export async function loadCloudProgress() {
  const data = await api("/api/progress");
  state.progress = data.progress || {};
  state.notes = data.notes || {};
}

export async function loadCloudQuizzes() {
  try {
    const data = await api("/api/quiz");
    state.quizBest = data.best || {};
    state.quizAttempts = data.attempts || [];
  } catch { /* optional */ }
}

export async function setLessonComplete(lessonId, completed) {
  if (state.user) {
    await api("/api/progress", { method: "PUT", body: JSON.stringify({ lessonId, completed }) });
  }
  if (completed) state.progress[lessonId] = true;
  else delete state.progress[lessonId];
  if (!state.user) store.set("roowad-progress", state.progress);
}

export async function saveLessonNote(lessonId, note) {
  if (state.user) await api("/api/progress", { method: "PUT", body: JSON.stringify({ lessonId, note }) });
  state.notes[lessonId] = note;
  if (!state.user) store.set("roowad-notes", state.notes);
}

export async function submitQuiz(quizId, answers) {
  const data = await api("/api/quiz", { method: "POST", body: JSON.stringify({ quizId, answers }) });
  if (state.user) {
    state.quizBest = data.best || state.quizBest;
    state.quizAttempts = data.attempts || state.quizAttempts;
  } else {
    const prev = state.quizBest[quizId];
    if (!prev || data.percent > prev.percent) {
      state.quizBest[quizId] = { quizId, score: data.score, total: data.total, percent: data.percent, createdAt: new Date().toISOString() };
    }
    state.quizAttempts.unshift({ quizId, score: data.score, total: data.total, percent: data.percent, createdAt: new Date().toISOString() });
    state.quizAttempts = state.quizAttempts.slice(0, 40);
    store.set("roowad-quiz-best", state.quizBest);
    store.set("roowad-quiz-attempts", state.quizAttempts);
  }
  return data;
}

export async function logout() {
  try { await api("/api/auth", { method: "POST", body: JSON.stringify({ action: "logout" }) }); } catch { /* ignore */ }
  state.user = null;
  state.progress = store.get("roowad-progress", {});
  state.notes = store.get("roowad-notes", {});
  state.quizBest = store.get("roowad-quiz-best", {});
  state.quizAttempts = store.get("roowad-quiz-attempts", []);
  state.students = [];
}
