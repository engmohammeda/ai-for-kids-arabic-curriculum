"use client";

import * as React from "react";
import Link from "next/link";
import {
  Lock, Loader2, Users, CheckCircle2, ClipboardCheck, Inbox, Star, LogOut,
  ExternalLink, Check, RefreshCw, GraduationCap, Phone, Mail, CalendarClock,
  Plus, Unlock, BookOpen, KeyRound, Trash2, Crown, MessageCircle, SlidersHorizontal, Eye, EyeOff, Presentation,
} from "lucide-react";
import { cn, timeAgoAr, formatDateAr, AVATARS, BRAND } from "@/lib/core";
import { Stars, Modal } from "@/components/ui";
import { useLearner, useToast } from "@/components/providers";
import curriculumJson from "@/data/curriculum.json";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Overview = any;
type CLesson = { id: string; track: string; trackNumber: number; order: number; title: string };
type CTrack = { id: string; number: number; title: string; icon: string; color: string };
const tracks = curriculumJson.tracks as unknown as CTrack[];
const allLessons = (curriculumJson.lessons as unknown as CLesson[]).sort(
  (a, b) => a.trackNumber - b.trackNumber || a.order - b.order,
);

const TABS = [
  { id: "overview", label: "نظرة عامة", icon: GraduationCap },
  { id: "students", label: "الطلاب وحصصهم", icon: Users },
  { id: "leads", label: "طلبات المواعيد", icon: Inbox },
  { id: "reviews", label: "التقييمات", icon: Star },
];

export default function TeacherPage() {
  const { setRole, setLearner } = useLearner();
  const { toast } = useToast();
  const [data, setData] = React.useState<Overview | null>(null);
  const [checking, setChecking] = React.useState(true);
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  const [tab, setTab] = React.useState("students");

  // Create student modal
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newStu, setNewStu] = React.useState({
    name: "",
    username: "",
    password: "",
    age: 11,
    avatar: AVATARS[0],
    preset: "first-one" as "first-one" | "first-three" | "none",
    teacherNotes: "",
  });

  // Manage student modal
  const [activeStu, setActiveStu] = React.useState<any | null>(null);
  const [editUnlocked, setEditUnlocked] = React.useState<string[]>([]);
  const [editNotes, setEditNotes] = React.useState("");
  const [resetPw, setResetPw] = React.useState("");
  const [savingStu, setSavingStu] = React.useState(false);

  const refresh = React.useCallback(async () => {
    try {
      const res = await fetch("/api/teacher", { cache: "no-store", credentials: "same-origin" });
      const json = await res.json();
      setData(json.authed ? json : null);
    } finally {
      setChecking(false);
    }
  }, []);

  React.useEffect(() => {
    document.title = `لوحة المدرب ${BRAND.trainer} | ${BRAND.name}`;
    refresh();
  }, [refresh]);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const res = await fetch("/api/teacher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "login", password }),
    });
    const json = await res.json().catch(() => ({}));
    setBusy(false);
    if (res.ok) {
      setPassword("");
      setLearner(null);
      setRole("teacher");
      window.location.assign("/teacher");
    } else {
      setError(json.error ?? "تعذر تسجيل الدخول");
    }
  }

  async function logout() {
    await fetch("/api/teacher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ action: "logout" }),
    });
    setRole("visitor");
    setData(null);
    window.location.assign("/");
  }

  async function act(action: string, extra: Record<string, unknown>) {
    const res = await fetch("/api/teacher", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      await refresh();
    }
    return { ok: res.ok, json };
  }

  async function createStudent(e: React.FormEvent) {
    e.preventDefault();
    setSavingStu(true);
    const initialUnlocked =
      newStu.preset === "first-one"
        ? ["t1-l01"]
        : newStu.preset === "first-three"
          ? ["t1-l01", "t1-l02", "t1-l03"]
          : [];
    const { ok, json } = await act("create-student", {
      name: newStu.name,
      username: newStu.username,
      password: newStu.password,
      age: newStu.age,
      avatar: newStu.avatar,
      unlockedLessons: initialUnlocked,
      teacherNotes: newStu.teacherNotes,
    });
    setSavingStu(false);
    if (ok) {
      toast(`تم إنشاء حساب الطالب «${newStu.name}»`);
      setCreateOpen(false);
      setNewStu({ name: "", username: "", password: "", age: 11, avatar: AVATARS[0], preset: "first-one", teacherNotes: "" });
    } else {
      toast(json.error ?? "تعذر إنشاء الحساب", "error");
    }
  }

  function openStudentManager(stu: any) {
    setActiveStu(stu);
    setEditUnlocked(stu.unlockedLessons ?? []);
    setEditNotes(stu.teacherNotes ?? "");
    setResetPw("");
  }

  function toggleLessonAccess(id: string) {
    setEditUnlocked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function unlockNextLesson() {
    const next = allLessons.find((l) => !editUnlocked.includes(l.id));
    if (next) {
      setEditUnlocked((prev) => [...prev, next.id]);
      toast(`أُضيفت الحصة التالية: ${next.trackNumber}.${next.order} ${next.title}`, "info");
    } else {
      toast("كل الحصص الخمسين مفتوحة بالفعل!", "info");
    }
  }

  function unlockTrack(trackId: string) {
    const ids = allLessons.filter((l) => l.track === trackId).map((l) => l.id);
    setEditUnlocked((prev) => Array.from(new Set([...prev, ...ids])));
  }

  async function saveStudentManager() {
    if (!activeStu) return;
    setSavingStu(true);
    const { ok } = await act("update-student", {
      learnerId: activeStu.id,
      unlockedLessons: editUnlocked,
      teacherNotes: editNotes,
    });
    setSavingStu(false);
    if (ok) {
      toast(`تم حفظ صلاحيات وملاحظات «${activeStu.name}»`);
      setActiveStu(null);
    } else {
      toast("تعذر حفظ التغييرات", "error");
    }
  }

  async function doResetPassword() {
    if (!activeStu || resetPw.trim().length < 4) {
      toast("أدخل كلمة مرور جديدة من 4 أحرف على الأقل", "error");
      return;
    }
    setSavingStu(true);
    const { ok } = await act("reset-student-password", { learnerId: activeStu.id, password: resetPw.trim() });
    setSavingStu(false);
    if (ok) {
      setResetPw("");
      toast("تم تحديث كلمة مرور الطالب وإنهاء جلساته القديمة");
    } else {
      toast("تعذر تحديث كلمة المرور", "error");
    }
  }

  async function doDeleteStudent() {
    if (!activeStu) return;
    setSavingStu(true);
    const { ok } = await act("delete-student", { learnerId: activeStu.id });
    setSavingStu(false);
    if (ok) {
      setActiveStu(null);
      toast("تم حذف حساب الطالب", "info");
    } else {
      toast("تعذر حذف حساب الطالب", "error");
    }
  }

  if (checking) {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        <Loader2 size={36} className="animate-spin text-brand-600" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[82vh] items-center justify-center bg-paper px-5 py-16">
        <form onSubmit={login} className="w-full max-w-md rounded-2xl border border-ink-200 bg-white p-8 sm:p-9">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink-950 text-white">
            <Crown size={22} />
          </div>
          <h1 className="mt-5 text-center font-display text-2xl font-bold text-ink-950">حساب المدرب {BRAND.trainer}</h1>
          <p className="mt-2 text-center text-[13.5px] leading-7 text-ink-500">
            هذه المنطقة خاصة بالمدرب والمطوّر الوحيد للمنصة: إدارة الطلاب، فتح الحصص، متابعة التقدّم اليومي، وتنسيق المواعيد.
          </p>
          <div className="mt-7">
            <label className="label-field" htmlFor="teacher-pass">كلمة مرور المدرب</label>
            <div className="relative">
              <input
                id="teacher-pass"
                type={showPassword ? "text" : "password"}
                required
                className="input-field pe-11"
                placeholder="أدخل كلمة المرور الخاصة بك"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                className="absolute inset-y-0 left-3 grid place-items-center text-ink-400 hover:text-ink-700"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="btn-dark btn-lg mt-6 w-full">
            {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={17} />}
            دخول آمن
          </button>
          <div className="mt-5 flex items-center justify-between border-t border-ink-200 pt-4 text-[13px] font-semibold">
            <Link href="/login" className="text-brand-700 hover:underline">بوابة دخول الطلاب</Link>
            <Link href="/" className="text-ink-500 hover:text-ink-900">العودة للرئيسية</Link>
          </div>
        </form>
      </div>
    );
  }

  const { stats, learners = [], leads = [], reviews = [], recentAttempts = [] } = data;

  const kpis = [
    { label: "الطلاب المسجلون", value: stats?.learners ?? 0, icon: Users, cls: "bg-brand-600" },
    { label: "حصص مكتملة", value: stats?.completions ?? 0, icon: CheckCircle2, cls: "bg-mint-500" },
    { label: "محاولات اختبار", value: stats?.attempts ?? 0, icon: ClipboardCheck, cls: "bg-blush-500" },
    { label: "طلبات مواعيد جديدة", value: stats?.newLeads ?? 0, icon: Inbox, cls: "bg-spark-500" },
    { label: "تقييمات للمراجعة", value: stats?.pendingReviews ?? 0, icon: Star, cls: "bg-ink-800" },
  ];

  return (
    <div className="bg-mesh min-h-screen">
      <div className="border-b border-ink-900/[0.07] bg-white/80 backdrop-blur-xl">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex items-center gap-4">
            <span className="grid h-13 w-13 place-items-center rounded-2xl bg-ink-950 p-3.5 text-spark-300"><Crown size={26} /></span>
            <div>
              <h1 className="text-2xl font-bold text-ink-950">لوحة المدرب · {BRAND.trainer}</h1>
              <p className="text-[12.5px] font-bold text-ink-400">صلاحيات كاملة: إدارة الطلاب · فتح الحصص · متابعة خطوة بخطوة · دليل الإلقاء</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/foundation" className="btn-dark btn-sm"><Presentation size={16} /> الجلسة التأسيسية</Link>
            <Link href="/curriculum" className="btn-primary btn-sm"><BookOpen size={16} /> المنهج والسكربتات (50)</Link>
            <button type="button" onClick={() => setCreateOpen(true)} className="btn-outline btn-sm"><Plus size={16} /> إضافة طالب</button>
            <button type="button" onClick={refresh} className="btn-icon !h-9 !w-9" aria-label="تحديث"><RefreshCw size={16} /></button>
            <Link href="/" className="btn-outline btn-sm"><ExternalLink size={15} /> الصفحة العامة</Link>
            <button type="button" onClick={logout} className="btn btn-sm border border-red-200 bg-white text-red-600 hover:bg-red-50"><LogOut size={15} /> خروج</button>
          </div>
        </div>
      </div>

      <div className="container-x py-8">
        {data.dbConnected === false && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-[13.5px] leading-7 text-amber-900">
            <strong>ملاحظة:</strong> يمكنك الآن تصفح المنهج الكامل (50 حصة) ودليل الإلقاء والخطة والاختبارات بحرية. لحفظ حسابات الطلاب وطلبات المواعيد بشكل دائم، أضف متغير <code>DATABASE_URL</code> (PostgreSQL) في إعدادات الاستضافة.
          </div>
        )}
        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {kpis.map((k) => (
            <div key={k.label} className="card p-5">
              <span className={cn("grid h-11 w-11 place-items-center rounded-2xl text-white shadow-card", k.cls)}><k.icon size={21} /></span>
              <p className="mt-4 font-display text-3xl font-bold text-ink-950 tnum">{k.value}</p>
              <p className="mt-1 text-[12px] font-bold leading-5 text-ink-500">{k.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto border-b border-ink-900/10 pb-px">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-t-2xl border-b-[3px] px-5 py-3 text-[14.5px] font-black transition-all",
                tab === t.id ? "border-brand-600 bg-brand-50 text-brand-800" : "border-transparent text-ink-500 hover:bg-white hover:text-ink-900",
              )}
            >
              <t.icon size={17} /> {t.label}
              {t.id === "leads" && stats?.newLeads > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-spark-500 px-1.5 text-[11px] text-white">{stats.newLeads}</span>}
              {t.id === "reviews" && stats?.pendingReviews > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-blush-500 px-1.5 text-[11px] text-white">{stats.pendingReviews}</span>}
            </button>
          ))}
        </div>

        <div className="py-8">
          {/* OVERVIEW */}
          {tab === "overview" && (
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="card p-7">
                <h2 className="flex items-center gap-2 text-lg font-black text-ink-950"><Inbox size={20} className="text-spark-500" /> أحدث طلبات المواعيد</h2>
                <div className="mt-5 space-y-3">
                  {leads.slice(0, 5).map((l: any) => (
                    <div key={l.id} className="flex items-center justify-between gap-3 rounded-2xl bg-mist p-4">
                      <div className="min-w-0">
                        <p className="truncate text-[14.5px] font-black text-ink-950">{l.parentName} <span className="font-bold text-ink-400">· {l.plan ?? "—"}</span></p>
                        <p className="truncate text-[12.5px] font-bold text-ink-500">{l.contact} {l.childName ? `· الطالب ${l.childName} (${l.childAge ?? "؟"})` : ""}</p>
                      </div>
                      <span className="shrink-0 text-[11px] font-black text-ink-400">{timeAgoAr(l.createdAt)}</span>
                    </div>
                  ))}
                  {leads.length === 0 && <Empty text="لا طلبات مواعيد بعد." />}
                </div>
              </section>
              <section className="card p-7">
                <h2 className="flex items-center gap-2 text-lg font-black text-ink-950"><ClipboardCheck size={20} className="text-brand-600" /> أحدث محاولات الاختبارات</h2>
                <div className="mt-5 space-y-3">
                  {recentAttempts.slice(0, 7).map((a: any) => {
                    const pct = Math.round((a.score / Math.max(1, a.total)) * 100);
                    return (
                      <div key={a.id} className="flex items-center justify-between gap-3 rounded-2xl bg-mist p-4">
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-black text-ink-950">{a.learnerName ?? "طالب"} · {a.trackId}</p>
                          <p className="text-[11.5px] font-bold text-ink-400">{timeAgoAr(a.createdAt)}</p>
                        </div>
                        <span className={cn("chip shrink-0", pct >= 70 ? "bg-mint-500/15 text-mint-700" : "bg-spark-100 text-spark-700")}>{a.score}/{a.total} · {pct}%</span>
                      </div>
                    );
                  })}
                  {recentAttempts.length === 0 && <Empty text="لا محاولات اختبار بعد." />}
                </div>
              </section>
            </div>
          )}

          {/* STUDENTS */}
          {tab === "students" && (
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[14.5px] font-bold text-ink-600">
                  أنشئ حسابًا لكل طالب، وافتح له الحصص تدريجيًا حسب مستواه وتقدّمه، وسجّل ملاحظاتك اليومية.
                </p>
                <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary btn-sm">
                  <Plus size={16} /> إنشاء حساب طالب جديد
                </button>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {learners.map((l: any) => {
                  const pct = Math.round((l.completed / 50) * 100);
                  const unlockedCount = (l.unlockedLessons ?? []).length;
                  return (
                    <article key={l.id} className="card flex flex-col p-6">
                      <div className="flex items-center gap-4">
                        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700"><GraduationCap size={26} /></span>
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate text-[17px] font-black text-ink-950">{l.name}</h3>
                          <p className="text-[12px] font-bold text-ink-400">
                            {l.username ? <span dir="ltr" className="text-brand-700">@{l.username}</span> : "حساب قديم بلا اسم مستخدم"}
                            {" · "}
                            {l.age ? `${l.age} سنوات` : "—"}
                          </p>
                        </div>
                      </div>
                      <div className="mt-5">
                        <div className="mb-1.5 flex justify-between text-[12px] font-black">
                          <span className="text-ink-500">المفتوح: {unlockedCount}/50 · المنجز: {l.completed}</span>
                          <span className="text-brand-700 tnum">{pct}%</span>
                        </div>
                        <div className="h-2.5 overflow-hidden rounded-full bg-ink-900/10">
                          <div className="h-full rounded-full bg-gradient-to-l from-brand-600 to-blush-500" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      {l.teacherNotes && (
                        <p className="mt-3 flex items-start gap-2 line-clamp-2 rounded-xl bg-spark-50 px-3 py-2 text-[12px] font-semibold text-spark-700">
                          <BookOpen size={14} className="mt-0.5 shrink-0" />
                          <span className="line-clamp-2">{l.teacherNotes}</span>
                        </p>
                      )}
                      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                        <MiniStat label="اختبارات" value={l.attempts} />
                        <MiniStat label="متوسط %" value={l.avgScore ?? "—"} />
                        <MiniStat label="آخر نشاط" value={timeAgoAr(l.lastActive)?.replace("قبل ", "") ?? "—"} small />
                      </div>
                      <button type="button" onClick={() => openStudentManager(l)} className="btn-dark btn-sm mt-5 w-full">
                        <SlidersHorizontal size={15} /> إدارة الحصص والملاحظات
                      </button>
                    </article>
                  );
                })}
                {learners.length === 0 && (
                  <div className="md:col-span-2 xl:col-span-3">
                    <Empty text="لا يوجد طلاب مسجلون بعد. اضغط «إنشاء حساب طالب جديد» لإضافة أول طالب." />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* LEADS */}
          {tab === "leads" && (
            <div className="grid gap-4 lg:grid-cols-2">
              {leads.map((l: any) => (
                <article key={l.id} className="card p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[18px] font-black text-ink-950">{l.parentName}</h3>
                      <p className="mt-1 flex flex-wrap items-center gap-3 text-[13px] font-bold text-ink-500">
                        <a href={l.contact.includes("@") ? `mailto:${l.contact}` : `tel:${String(l.contact).replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
                          {l.contact.includes("@") ? <Mail size={15} /> : <Phone size={15} />} {l.contact}
                        </a>
                      </p>
                    </div>
                    <span className={cn("chip shrink-0", l.status === "new" ? "bg-spark-400 text-ink-950" : "bg-mint-500/15 text-mint-700")}>
                      {l.status === "new" ? "موعد جديد" : "تم التواصل"}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2 text-[12px] font-extrabold">
                    <span className="chip-brand">{l.plan ?? "باقة غير محددة"}</span>
                    {l.childName && <span className="chip bg-ink-100 text-ink-700">الطالب: {l.childName}</span>}
                    {l.childAge && <span className="chip bg-ink-100 text-ink-700">{l.childAge} سنوات</span>}
                    <span className="chip inline-flex items-center gap-1 bg-ink-100 text-ink-500"><CalendarClock size={12} /> {formatDateAr(l.createdAt)}</span>
                  </div>
                  {l.message && <p className="mt-4 rounded-2xl bg-mist p-4 text-[13.5px] font-semibold leading-7 text-ink-700">{l.message}</p>}
                  <div className="mt-5 flex flex-wrap gap-2">
                    {l.status === "new" && (
                      <button type="button" onClick={() => act("lead-status", { id: l.id, status: "contacted" })} className="btn-primary btn-sm">
                        <Check size={16} strokeWidth={3} /> تعليم: تم التواصل
                      </button>
                    )}
                    {!l.contact.includes("@") && (
                      <a
                        href={`https://wa.me/${String(l.contact).replace(/[^0-9]/g, "").replace(/^05/, "9665")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm bg-mint-600 text-white hover:bg-mint-500"
                      >
                        <MessageCircle size={15} /> مراسلة واتساب
                      </a>
                    )}
                  </div>
                </article>
              ))}
              {leads.length === 0 && <Empty text="لا طلبات مواعيد بعد." />}
            </div>
          )}

          {/* REVIEWS */}
          {tab === "reviews" && (
            <div className="grid gap-4 lg:grid-cols-2">
              {reviews.map((r: any) => (
                <article key={r.id} className="card p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-blush-500 text-lg font-black text-white">{r.authorName.charAt(0)}</span>
                      <div>
                        <h3 className="text-[16px] font-black text-ink-950">{r.authorName}</h3>
                        <p className="text-[12px] font-bold text-ink-400">{r.role ?? "ولي أمر"}{r.childAge ? ` · طفل ${r.childAge}` : ""}</p>
                      </div>
                    </div>
                    <Stars rating={r.rating ?? 5} size={15} />
                  </div>
                  <p className="mt-4 text-[14px] leading-8 text-ink-600">{r.content}</p>
                  <div className="mt-5 flex items-center justify-between gap-3">
                    <span className="text-[11.5px] font-bold text-ink-400">{formatDateAr(r.createdAt)}</span>
                    {r.approved ? (
                      <span className="chip bg-mint-500/15 text-mint-700"><Check size={14} strokeWidth={3} /> منشور على الموقع</span>
                    ) : (
                      <button type="button" onClick={() => act("review-approve", { id: r.id })} className="btn-primary btn-sm">اعتماد ونشر الرأي</button>
                    )}
                  </div>
                </article>
              ))}
              {reviews.length === 0 && <Empty text="لا تقييمات بعد." />}
            </div>
          )}
        </div>
      </div>

      {/* ---------------- Create Student Modal ---------------- */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)}>
        <h2 className="text-xl font-bold text-ink-950">إنشاء حساب طالب جديد</h2>
        <p className="mt-1 text-[13px] font-semibold text-ink-500">سلّم اسم المستخدم وكلمة المرور لولي الأمر ليدخل الطالب من بوابة الأعضاء.</p>
        <form onSubmit={createStudent} className="mt-5 space-y-3.5">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label-field">اسم الطالب *</label>
              <input required className="input-field" placeholder="مثال: عبدالله" value={newStu.name} onChange={(e) => setNewStu({ ...newStu, name: e.target.value })} />
            </div>
            <div>
              <label className="label-field">العمر</label>
              <select className="input-field" value={newStu.age} onChange={(e) => setNewStu({ ...newStu, age: Number(e.target.value) })}>
                {[6, 7, 8, 9, 10, 11, 12, 13].map((a) => <option key={a} value={a}>{a} سنوات</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label className="label-field">اسم المستخدم (إنجليزي) *</label>
              <input required dir="ltr" className="input-field text-left" placeholder="abdullah11" value={newStu.username} onChange={(e) => setNewStu({ ...newStu, username: e.target.value })} />
            </div>
            <div>
              <label className="label-field">كلمة المرور *</label>
              <input required className="input-field" placeholder="مثال: Ai@2027" value={newStu.password} onChange={(e) => setNewStu({ ...newStu, password: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="label-field">الحصص المفتوحة مبدئيًا</label>
            <select className="input-field" value={newStu.preset} onChange={(e) => setNewStu({ ...newStu, preset: e.target.value as "first-one" | "first-three" | "none" })}>
              <option value="first-one">الحصة الأولى فقط (موصى به)</option>
              <option value="first-three">أول 3 حصص تمهيدية</option>
              <option value="none">مقفل مؤقتًا حتى أول جلسة</option>
            </select>
          </div>
          <div>
            <label className="label-field">الصورة الرمزية</label>
            <div className="grid grid-cols-6 gap-2">
              {AVATARS.map((a) => (
                <button key={a} type="button" onClick={() => setNewStu({ ...newStu, avatar: a })} className={cn("grid aspect-square place-items-center rounded-xl text-xl", newStu.avatar === a ? "bg-brand-600 text-white" : "bg-mist")}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label-field">ملاحظة المدرب (خاصة بك)</label>
            <textarea rows={2} className="input-field resize-none" placeholder="مواعيد الطالب أو نقاط تركيزه…" value={newStu.teacherNotes} onChange={(e) => setNewStu({ ...newStu, teacherNotes: e.target.value })} />
          </div>
          <button type="submit" disabled={savingStu} className="btn-primary btn-lg w-full">
            {savingStu ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
            إنشاء حساب الطالب
          </button>
        </form>
      </Modal>

      {/* ---------------- Manage Student Lessons & Notes Modal ---------------- */}
      <Modal open={!!activeStu} onClose={() => setActiveStu(null)} className="max-w-3xl">
        {activeStu && (
          <div>
            <div className="flex items-center gap-3.5 pe-10">
              <span className="grid h-13 w-13 place-items-center rounded-2xl bg-brand-50 text-3xl">{activeStu.avatar ?? "🚀"}</span>
              <div>
                <h2 className="text-xl font-bold text-ink-950">إدارة الطالب: {activeStu.name}</h2>
                <p className="text-[12.5px] font-bold text-ink-500">
                  الحصص المفتوحة له حاليًا: {editUnlocked.length} من 50 · المنجزة: {activeStu.completed}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={unlockNextLesson} className="btn-primary btn-sm">
                <Unlock size={15} /> فتح الحصة التالية تلقائيًا
              </button>
              <button type="button" onClick={() => setEditUnlocked([])} className="btn-outline btn-sm">
                <Lock size={15} /> قفل جميع الحصص
              </button>
            </div>

            <div className="mt-4 max-h-64 space-y-4 overflow-y-auto rounded-2xl border border-ink-900/10 bg-mist/60 p-4">
              {tracks.map((t) => {
                const trackLessons = allLessons.filter((l) => l.track === t.id);
                return (
                  <div key={t.id}>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <p className="text-[13.5px] font-black text-ink-900">{t.icon} {t.number}. {t.title}</p>
                      <button type="button" onClick={() => unlockTrack(t.id)} className="text-[11.5px] font-black text-brand-700 hover:underline">
                        فتح الجزيرة كاملة
                      </button>
                    </div>
                    <div className="grid gap-1.5 sm:grid-cols-2">
                      {trackLessons.map((l) => {
                        const open = editUnlocked.includes(l.id);
                        const done = (activeStu.completedLessons ?? []).includes(l.id);
                        return (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => toggleLessonAccess(l.id)}
                            className={cn(
                              "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-start text-[12px] font-bold transition-all",
                              open ? "border-brand-400 bg-white text-ink-950 shadow-sm" : "border-transparent bg-white/50 text-ink-400",
                            )}
                          >
                            <span className="truncate">{t.number}.{l.order} {l.title}</span>
                            <span className="flex shrink-0 items-center gap-1">
                              {done && <span className="rounded bg-mint-500/15 px-1.5 py-0.5 text-[10px] text-mint-700">منجز</span>}
                              {open ? <Unlock size={14} className="text-brand-600" /> : <Lock size={14} className="text-ink-300" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4">
              <label className="label-field">ملاحظات المتابعة اليومية (خاصة بالمدرب {BRAND.trainer})</label>
              <textarea
                rows={3}
                className="input-field resize-none"
                placeholder="سجّل تطور الطالب اليوم، نقاط القوة، وما سيُركز عليه الحصة القادمة…"
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={saveStudentManager} disabled={savingStu} className="btn-primary flex-1">
                {savingStu ? <Loader2 size={17} className="animate-spin" /> : <Check size={17} strokeWidth={3} />}
                حفظ الحصص المفتوحة والملاحظات
              </button>
            </div>

            <div className="mt-5 grid gap-3 border-t border-ink-900/10 pt-4 sm:grid-cols-[1fr_auto_auto]">
              <input
                className="input-field !py-2 text-sm"
                placeholder="تعيين كلمة مرور جديدة للطالب…"
                value={resetPw}
                onChange={(e) => setResetPw(e.target.value)}
              />
              <button type="button" onClick={doResetPassword} disabled={savingStu} className="btn-outline btn-sm">
                <KeyRound size={15} /> تغيير كلمة المرور
              </button>
              <button type="button" onClick={doDeleteStudent} disabled={savingStu} className="btn btn-sm border-2 border-red-200 bg-white text-red-600 hover:bg-red-50">
                <Trash2 size={15} /> حذف الحساب
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function MiniStat({ label, value, small }: { label: string; value: React.ReactNode; small?: boolean }) {
  return (
    <div className="rounded-2xl bg-mist px-2 py-3">
      <p className={cn("font-black text-ink-950 tnum", small ? "text-[11px] leading-5" : "text-[17px]")}>{value}</p>
      <p className="mt-0.5 text-[10.5px] font-bold text-ink-400">{label}</p>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="col-span-full rounded-3xl border-2 border-dashed border-ink-900/10 bg-white/60 p-12 text-center text-[14px] font-bold text-ink-400">
      {text}
    </div>
  );
}
