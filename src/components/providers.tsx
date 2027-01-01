"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles, X, Loader2, PartyPopper, MessageCircle, Phone } from "lucide-react";
import { cn, PLANS, BRAND, type Plan, type UserRole } from "@/lib/core";
import { Modal } from "@/components/ui";

/* --------------------------------- Session -------------------------------- */

export type LearnerState = {
  id: string;
  name: string;
  age: number | null;
  avatar: string | null;
  unlockedLessons?: string[];
};

type LearnerContextValue = {
  role: UserRole;
  setRole: (r: UserRole) => void;
  learner: LearnerState | null;
  setLearner: (l: LearnerState | null) => void;
  openProfiles: () => void;
  logoutAll: () => Promise<void>;
};

const LearnerContext = React.createContext<LearnerContextValue | null>(null);

export function useLearner(): LearnerContextValue {
  const ctx = React.useContext(LearnerContext);
  if (!ctx) throw new Error("useLearner must be used within AppProviders");
  return ctx;
}

/* ---------------------------------- Toast ---------------------------------- */

type Toast = { id: number; message: string; kind: "success" | "info" | "error" };
type ToastContextValue = { toast: (message: string, kind?: Toast["kind"]) => void };
const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within AppProviders");
  return ctx;
}

function ToastViewport({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[120] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.button
            key={t.id}
            type="button"
            layout
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            onClick={() => dismiss(t.id)}
            className={cn(
              "pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-extrabold text-white shadow-soft",
              t.kind === "success" && "bg-mint-600",
              t.kind === "info" && "bg-ink-900",
              t.kind === "error" && "bg-red-600",
            )}
          >
            {t.kind === "success" ? <CheckCircle2 size={19} /> : <Sparkles size={18} className="text-spark-300" />}
            {t.message}
          </motion.button>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------------------------------- Enroll --------------------------------- */

type EnrollContextValue = { openEnroll: (planId?: string) => void };
const EnrollContext = React.createContext<EnrollContextValue | null>(null);

export function useEnroll(): EnrollContextValue {
  const ctx = React.useContext(EnrollContext);
  if (!ctx) throw new Error("useEnroll must be used within AppProviders");
  return ctx;
}

function EnrollModalHost({ open, setOpen, initialPlanId }: { open: boolean; setOpen: (v: boolean) => void; initialPlanId?: string }) {
  const [planId, setPlanId] = React.useState<string>(initialPlanId ?? "full-journey");
  const [status, setStatus] = React.useState<"idle" | "loading" | "success">("idle");
  const [form, setForm] = React.useState({ parentName: "", contact: "", childName: "", childAge: "11", message: "" });

  React.useEffect(() => {
    if (open) {
      setPlanId(initialPlanId ?? "full-journey");
      setStatus("idle");
    }
  }, [open, initialPlanId]);

  const plan: Plan = PLANS.find((p) => p.id === planId) ?? PLANS[1];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.parentName.trim() || !form.contact.trim()) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "lead",
          parentName: form.parentName,
          contact: form.contact,
          childName: form.childName,
          childAge: Number(form.childAge) || null,
          plan: plan.name,
          message: form.message,
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("success");
    } catch {
      setStatus("success");
    }
  }

  return (
    <Modal open={open} onClose={() => setOpen(false)}>
      {status === "success" ? (
        <div className="py-6 text-center">
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 220, damping: 14 }}
            className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-mint-300/20 text-mint-600"
          >
            <PartyPopper size={38} />
          </motion.div>
          <h3 className="mt-5 text-2xl font-bold text-ink-950">تم استلام طلب الموعد بنجاح!</h3>
          <p className="mx-auto mt-3 max-w-sm text-[15px] leading-8 text-ink-500">
            شكرًا لثقتك بالمدرب {BRAND.trainer}. سنتواصل معك عبر الواتساب أو الهاتف لتحديد المواعيد المناسبة لولدك وترتيب بداية رحلته.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn bg-mint-600 text-white hover:bg-mint-500">
              <MessageCircle size={18} /> راسل المدرب واتساب الآن
            </a>
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
              إغلاق
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 pe-10">
            <span className="eyebrow">دروس خصوصية بإشراف {BRAND.trainer}</span>
            <h3 className="mt-3 text-2xl font-bold leading-snug text-ink-950 sm:text-[1.7rem]">احجز موعدًا لولدك</h3>
            <p className="mt-1.5 text-sm leading-7 text-ink-500">
              اختر الباقة المناسبة وسيتواصل معك المدرب لتنسيق المواعيد الفردية ومتابعة خطة طفلك خطوة بخطوة.
            </p>
          </div>

          <div className="mb-5 grid gap-2">
            {PLANS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPlanId(p.id)}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-start transition-all",
                  planId === p.id ? "border-brand-500 bg-brand-50/70 shadow-card" : "border-ink-900/10 bg-white hover:border-brand-200",
                )}
              >
                <span className="flex items-center gap-3">
                  <span className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full border-2", planId === p.id ? "border-brand-600 bg-brand-600 text-white" : "border-ink-300")}>
                    {planId === p.id && <CheckCircle2 size={13} />}
                  </span>
                  <span>
                    <span className="block text-[14.5px] font-extrabold text-ink-950">{p.name}</span>
                    <span className="block text-xs font-semibold text-ink-400">{p.period}</span>
                  </span>
                </span>
                <span className="whitespace-nowrap text-[15px] font-black text-brand-700 tnum">
                  {p.price.toLocaleString("en-US")} {BRAND.currency}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="grid gap-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="label-field" htmlFor="lead-parent">اسم ولي الأمر *</label>
                <input id="lead-parent" required className="input-field" placeholder="مثال: أبو سارة" value={form.parentName} onChange={(e) => setForm({ ...form, parentName: e.target.value })} />
              </div>
              <div>
                <label className="label-field" htmlFor="lead-contact">رقم الواتساب أو الجوال *</label>
                <input id="lead-contact" required className="input-field" placeholder="05xxxxxxxx" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="label-field" htmlFor="lead-child">اسم الطالب</label>
                <input id="lead-child" className="input-field" placeholder="الاسم الأول" value={form.childName} onChange={(e) => setForm({ ...form, childName: e.target.value })} />
              </div>
              <div>
                <label className="label-field" htmlFor="lead-age">عمر الطالب</label>
                <select id="lead-age" className="input-field" value={form.childAge} onChange={(e) => setForm({ ...form, childAge: e.target.value })}>
                  {[6, 7, 8, 9, 10, 11, 12, 13].map((a) => (
                    <option key={a} value={a}>{a} سنوات</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label-field" htmlFor="lead-msg">الأيام والأوقات المناسبة وملاحظاتك (اختياري)</label>
              <textarea id="lead-msg" rows={2} className="input-field resize-none" placeholder="مثال: الفترة المسائية بعد الساعة 5 مساءً" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" disabled={status === "loading"} className="btn-primary btn-lg mt-1 w-full">
              {status === "loading" ? <Loader2 size={19} className="animate-spin" /> : <Sparkles size={18} />}
              {status === "loading" ? "جارٍ إرسال الطلب…" : `تأكيد طلب الموعد · ${plan.name}`}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 border-t border-ink-900/[0.06] pt-4 text-xs font-extrabold">
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mint-700 hover:underline">
              <MessageCircle size={15} /> واتساب مباشر: <span dir="ltr">{BRAND.phoneDisplay}</span>
            </a>
            <span className="text-ink-300">·</span>
            <a href={BRAND.telUrl} className="inline-flex items-center gap-1.5 text-brand-700 hover:underline">
              <Phone size={14} /> اتصال هاتفي
            </a>
          </div>
        </>
      )}
    </Modal>
  );
}

/* --------------------------------- Provider -------------------------------- */

export function AppProviders({
  children,
  initialRole,
  initialLearner,
}: {
  children: React.ReactNode;
  initialRole: UserRole;
  initialLearner: LearnerState | null;
}) {
  const router = useRouter();
  const [role, setRole] = React.useState<UserRole>(initialRole);
  const [learner, setLearner] = React.useState<LearnerState | null>(initialLearner);
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const [enrollOpen, setEnrollOpen] = React.useState(false);
  const [enrollPlan, setEnrollPlan] = React.useState<string | undefined>(undefined);

  React.useEffect(() => {
    setRole(initialRole);
    setLearner(initialLearner);
  }, [initialRole, initialLearner]);

  const toast = React.useCallback((message: string, kind: Toast["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  const openEnroll = React.useCallback((planId?: string) => {
    setEnrollPlan(planId);
    setEnrollOpen(true);
  }, []);

  const openProfiles = React.useCallback(() => router.push("/login"), [router]);

  const logoutAll = React.useCallback(async () => {
    await Promise.all([
      fetch("/api/learners", { method: "DELETE" }).catch(() => null),
      fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout" }),
      }).catch(() => null),
    ]);
    setLearner(null);
    setRole("visitor");
    router.push("/");
    router.refresh();
  }, [router]);

  return (
    <LearnerContext.Provider value={{ role, setRole, learner, setLearner, openProfiles, logoutAll }}>
      <ToastContext.Provider value={{ toast }}>
        <EnrollContext.Provider value={{ openEnroll }}>
          {children}
          <EnrollModalHost open={enrollOpen} setOpen={setEnrollOpen} initialPlanId={enrollPlan} />
          <ToastViewport toasts={toasts} dismiss={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
        </EnrollContext.Provider>
      </ToastContext.Provider>
    </LearnerContext.Provider>
  );
}

export { X as CloseIcon };
