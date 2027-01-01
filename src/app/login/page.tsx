"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Lock,
  GraduationCap,
  User,
  Loader2,
  ArrowRight,
  Crown,
  MessageCircle,
  Phone,
  Eye,
  EyeOff,
} from "lucide-react";
import { useLearner, useToast } from "@/components/providers";
import { BRAND, cn } from "@/lib/core";

export default function LoginPage() {
  const { setRole, setLearner } = useLearner();
  const { toast } = useToast();
  const [tab, setTab] = React.useState<"student" | "teacher">("student");

  const [username, setUsername] = React.useState("");
  const [studentPw, setStudentPw] = React.useState("");
  const [showStudentPw, setShowStudentPw] = React.useState(false);

  const [teacherPw, setTeacherPw] = React.useState("");
  const [showTeacherPw, setShowTeacherPw] = React.useState(false);

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    document.title = "دخول الأعضاء · الطالب والمدرب | قادة الذكاء";
  }, []);

  async function loginStudent(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/learners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ username: username.trim(), password: studentPw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "بيانات الدخول غير صحيحة");
        setBusy(false);
        return;
      }
      setLearner(data.learner);
      setRole("student");
      toast(`مرحبًا يا ${data.learner.name}!`);
      window.location.assign("/classroom");
    } catch {
      setError("حدث خطأ أثناء الاتصال، حاول مرة أخرى");
      setBusy(false);
    }
  }

  async function loginTeacher(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ action: "login", password: teacherPw }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "كلمة مرور المدرب غير صحيحة");
        setBusy(false);
        return;
      }
      setLearner(null);
      setRole("teacher");
      toast(`أهلًا أستاذ ${BRAND.trainer}!`);
      window.location.assign("/teacher");
    } catch {
      setError("حدث خطأ أثناء الاتصال، حاول مرة أخرى");
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[82vh] items-center justify-center bg-paper px-5 py-16">
      <motion.div
        initial={{ opacity: 1, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-2xl border border-ink-200 bg-white p-7 sm:p-9"
      >
        <div className="text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-ink-950 text-white">
            {tab === "student" ? <GraduationCap size={22} /> : <Crown size={20} />}
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-ink-950">بوابة الدخول الخاصة</h1>
          <p className="mt-1.5 text-[14px] leading-7 text-ink-500">
            الدخول مخصص للطلاب المسجّلين وللمدرب {BRAND.trainer} فقط.
          </p>
        </div>

        {/* Clean segmented tabs */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-xl border border-ink-200 bg-paper p-1">
          <button
            type="button"
            onClick={() => {
              setTab("student");
              setError("");
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg py-2.5 text-[13.5px] font-bold transition-colors",
              tab === "student"
                ? "bg-white text-ink-950 shadow-card"
                : "text-ink-500 hover:text-ink-900",
            )}
          >
            <User size={15} /> دخول الطالب
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("teacher");
              setError("");
            }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg py-2.5 text-[13.5px] font-bold transition-colors",
              tab === "teacher"
                ? "bg-ink-950 text-white"
                : "text-ink-500 hover:text-ink-900",
            )}
          >
            <Crown size={15} /> حساب المدرب
          </button>
        </div>

        {tab === "student" ? (
          <form onSubmit={loginStudent} className="mt-6 space-y-4">
            <div>
              <label className="label-field" htmlFor="stu-user">
                اسم المستخدم
              </label>
              <input
                id="stu-user"
                required
                autoComplete="username"
                dir="ltr"
                className="input-field text-left"
                placeholder="student_name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="label-field" htmlFor="stu-pass">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="stu-pass"
                  type={showStudentPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  className="input-field pe-11"
                  placeholder="أدخل كلمة المرور"
                  value={studentPw}
                  onChange={(e) => setStudentPw(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowStudentPw((v) => !v)}
                  aria-label={showStudentPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute inset-y-0 left-3 grid place-items-center text-ink-400 hover:text-ink-700"
                >
                  {showStudentPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-primary btn-lg w-full">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <GraduationCap size={18} />}
              دخول إلى حصصي
            </button>
            <p className="rounded-xl border border-ink-200 bg-paper px-4 py-3 text-center text-[12.5px] leading-6 text-ink-500">
              يُنشئ {BRAND.rightsHolder} حساب الطالب ويزوّد ولي الأمر ببيانات الدخول بعد تأكيد الموعد.
            </p>
          </form>
        ) : (
          <form onSubmit={loginTeacher} className="mt-6 space-y-4">
            <div className="rounded-xl border border-ink-200 bg-paper px-4 py-3 text-center">
              <p className="text-[12px] font-medium text-ink-500">حساب المدرب والمطوّر الوحيد</p>
              <p className="mt-0.5 text-[15px] font-bold text-ink-950">{BRAND.rightsHolder}</p>
            </div>
            <div>
              <label className="label-field" htmlFor="tch-pass">
                كلمة مرور المدرب
              </label>
              <div className="relative">
                <input
                  id="tch-pass"
                  type={showTeacherPw ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  className="input-field pe-11"
                  placeholder="أدخل كلمة المرور الخاصة بك"
                  value={teacherPw}
                  onChange={(e) => setTeacherPw(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowTeacherPw((v) => !v)}
                  aria-label={showTeacherPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute inset-y-0 left-3 grid place-items-center text-ink-400 hover:text-ink-700"
                >
                  {showTeacherPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700">
                {error}
              </p>
            )}
            <button type="submit" disabled={busy} className="btn-dark btn-lg w-full">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Lock size={17} />}
              دخول لوحة المدرب والمنهج
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-ink-200 pt-4 text-[13px] font-semibold">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-ink-500 transition-colors hover:text-ink-950"
          >
            <ArrowRight size={15} /> العودة للرئيسية
          </Link>
          <div className="flex items-center gap-2">
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              title="تواصل عبر واتساب"
              className="grid h-9 w-9 place-items-center rounded-lg bg-mint-600 text-white transition-colors hover:bg-mint-700"
            >
              <MessageCircle size={16} />
            </a>
            <a
              href={BRAND.telUrl}
              aria-label="اتصال مباشر"
              title="اتصال مباشر"
              className="grid h-9 w-9 place-items-center rounded-lg border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
            >
              <Phone size={15} />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
