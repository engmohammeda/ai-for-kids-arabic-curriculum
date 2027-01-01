"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, GraduationCap, User, Loader2, ArrowRight, Crown, MessageCircle } from "lucide-react";
import { useLearner, useToast } from "@/components/providers";
import { BRAND, cn } from "@/lib/core";

export default function LoginPage() {
  const router = useRouter();
  const { setRole, setLearner } = useLearner();
  const { toast } = useToast();
  const [tab, setTab] = React.useState<"student" | "teacher">("student");

  // Student form
  const [username, setUsername] = React.useState("");
  const [studentPw, setStudentPw] = React.useState("");
  // Teacher form
  const [teacherPw, setTeacherPw] = React.useState("");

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
      router.push("/classroom");
      router.refresh();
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
      router.push("/teacher");
      router.refresh();
    } catch {
      setError("حدث خطأ أثناء الاتصال، حاول مرة أخرى");
      setBusy(false);
    }
  }

  return (
    <div className="bg-mesh relative flex min-h-[88vh] items-center justify-center overflow-hidden px-5 py-16">
      <div className="bg-grid-light absolute inset-0 opacity-60 [mask-image:radial-gradient(60%_60%_at_50%_40%,#000,transparent)]" aria-hidden />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="card relative w-full max-w-md overflow-hidden p-7 shadow-soft sm:p-9"
      >
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-[1.4rem] bg-ink-950 text-spark-300 shadow-card">
            {tab === "student" ? <GraduationCap size={30} /> : <Crown size={28} />}
          </span>
          <h1 className="mt-4 text-2xl font-bold text-ink-950">بوابة الدخول الخاصة</h1>
          <p className="mt-1.5 text-[13.5px] font-semibold leading-7 text-ink-500">
            الدخول مخصص للطلاب المسجّلين وللمدرب {BRAND.trainer} فقط.
          </p>
        </div>

        {/* Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-2 rounded-2xl bg-mist p-1.5">
          <button
            type="button"
            onClick={() => { setTab("student"); setError(""); }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-black transition-all",
              tab === "student" ? "bg-white text-brand-700 shadow-card" : "text-ink-500 hover:text-ink-800",
            )}
          >
            <User size={16} /> دخول الطالب
          </button>
          <button
            type="button"
            onClick={() => { setTab("teacher"); setError(""); }}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 text-[14px] font-black transition-all",
              tab === "teacher" ? "bg-ink-950 text-spark-300 shadow-card" : "text-ink-500 hover:text-ink-800",
            )}
          >
            <Crown size={16} /> حساب المدرب
          </button>
        </div>

        {tab === "student" ? (
          <form onSubmit={loginStudent} className="mt-6 space-y-4">
            <div>
              <label className="label-field" htmlFor="stu-user">اسم المستخدم</label>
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
              <label className="label-field" htmlFor="stu-pass">كلمة المرور</label>
              <input
                id="stu-pass"
                type="password"
                required
                autoComplete="current-password"
                className="input-field"
                placeholder="أدخل كلمة المرور"
                value={studentPw}
                onChange={(e) => setStudentPw(e.target.value)}
              />
            </div>
            {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-bold text-red-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary btn-lg w-full">
              {busy ? <Loader2 size={19} className="animate-spin" /> : <GraduationCap size={19} />}
              دخول إلى حصصي
            </button>
            <p className="rounded-2xl bg-mist px-4 py-3 text-center text-[12px] font-bold leading-6 text-ink-500">
              يُنشئ المدرب {BRAND.trainer} حساب الطالب ويزوّد ولي الأمر ببيانات الدخول بعد تأكيد الموعد.
            </p>
          </form>
        ) : (
          <form onSubmit={loginTeacher} className="mt-6 space-y-4">
            <div className="rounded-2xl border border-brand-100 bg-brand-50/70 px-4 py-3 text-center">
              <p className="text-[12px] font-black text-brand-700">حساب المدرب الوحيد</p>
              <p className="text-[15px] font-black text-ink-950">{BRAND.trainer}</p>
            </div>
            <div>
              <label className="label-field" htmlFor="tch-pass">كلمة مرور المدرب</label>
              <input
                id="tch-pass"
                type="password"
                required
                autoComplete="current-password"
                className="input-field"
                placeholder="أدخل كلمة المرور الخاصة بك"
                value={teacherPw}
                onChange={(e) => setTeacherPw(e.target.value)}
              />
            </div>
            {error && <p className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-bold text-red-600">{error}</p>}
            <button type="submit" disabled={busy} className="btn-dark btn-lg w-full">
              {busy ? <Loader2 size={19} className="animate-spin" /> : <Lock size={18} />}
              دخول لوحة المدرب والمنهج
            </button>
          </form>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-ink-900/[0.07] pt-4 text-[13px] font-bold">
          <Link href="/" className="inline-flex items-center gap-1.5 text-ink-500 hover:text-brand-700">
            <ArrowRight size={15} /> العودة للرئيسية
          </Link>
          <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mint-700 hover:underline">
            <MessageCircle size={15} /> تواصل واتساب
          </a>
        </div>
      </motion.div>
    </div>
  );
}
