"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Sparkles, X, Loader2, PartyPopper, MessageCircle, Phone } from "lucide-react";
import { cn, TRAINING_MODES, BRAND, type TrainingMode, type UserRole } from "@/lib/core";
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
  const [modeId, setModeId] = React.useState<"online" | "in-person">(
    initialPlanId === "in-person" ? "in-person" : "online",
  );
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "offline">("idle");
  const [form, setForm] = React.useState({
    parentName: "",
    contact: "",
    childName: "",
    childAge: "11",
    location: "",
    message: "",
  });

  React.useEffect(() => {
    if (open) {
      setModeId(initialPlanId === "in-person" ? "in-person" : "online");
      setStatus("idle");
    }
  }, [open, initialPlanId]);

  const mode: TrainingMode = TRAINING_MODES.find((m) => m.id === modeId) ?? TRAINING_MODES[0];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.parentName.trim() || !form.contact.trim()) return;
    setStatus("loading");
    const composedMessage = [
      `نوع التدريب: ${mode.name}`,
      form.location.trim() ? `موقع الطفل / المدينة: ${form.location.trim()}` : "",
      form.message.trim(),
    ]
      .filter(Boolean)
      .join(" | ");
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
          plan: mode.name,
          message: composedMessage,
        }),
      });
      if (res.status === 503) {
        setStatus("offline");
        return;
      }
      if (!res.ok) throw new Error("request failed");
      setStatus("success");
    } catch {
      setStatus("offline");
    }
  }

  return (
    <Modal open={open} onClose={() => setOpen(false)}>
      {status === "success" || status === "offline" ? (
        <div className="py-6 text-center">
          <motion.div
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-mint-500/10 text-mint-700"
          >
            {status === "success" ? <PartyPopper size={30} /> : <MessageCircle size={30} />}
          </motion.div>
          <h3 className="mt-5 font-display text-2xl font-bold text-ink-950">
            {status === "success" ? "تم استلام طلب الموعد بنجاح" : "تواصل معنا مباشرة لتأكيد الموعد"}
          </h3>
          <p className="mx-auto mt-3 max-w-sm text-[14.5px] leading-8 text-ink-600">
            {status === "success"
              ? `شكرًا لثقتك بـ${BRAND.rightsHolder}. سنتواصل معك عبر الواتساب أو الهاتف لتأكيد نوع التدريب (${mode.name}) وتحديد السعر والمواعيد المناسبة.`
              : "تعذر حفظ الطلب مؤقتًا لأن قاعدة البيانات غير متصلة حاليًا. اضغط أيقونة الواتساب أو الاتصال للتنسيق المباشر وتحديد السعر والموعد."}
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              title="تواصل عبر واتساب"
              className="grid h-11 w-11 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-700"
            >
              <MessageCircle size={20} />
            </a>
            <a
              href={BRAND.telUrl}
              aria-label="اتصال مباشر"
              title="اتصال مباشر"
              className="grid h-11 w-11 place-items-center rounded-xl border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
            >
              <Phone size={19} />
            </a>
            <button type="button" className="btn-outline" onClick={() => setOpen(false)}>
              إغلاق
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mb-5 pe-10">
            <p className="eyebrow">دروس خصوصية بإشراف {BRAND.trainer}</p>
            <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-ink-950">احجز موعدًا لولدك</h3>
            <p className="mt-1.5 text-[14px] leading-7 text-ink-500">
              اختر نوع التدريب المناسب؛ وتُحدَّد الرسوم والمواعيد عند التواصل المباشر حسب موقع الطفل ونوع التدريب.
            </p>
          </div>

          <div className="mb-5 grid gap-2 sm:grid-cols-2">
            {TRAINING_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setModeId(m.id)}
                className={cn(
                  "flex flex-col items-start gap-1 rounded-xl border px-4 py-3 text-start transition-colors",
                  modeId === m.id ? "border-brand-700 bg-brand-50/50" : "border-ink-200 bg-white hover:border-ink-300",
                )}
              >
                <span className="flex w-full items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-ink-950">{m.name}</span>
                  <span
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                      modeId === m.id ? "border-brand-700 bg-brand-700 text-white" : "border-ink-300",
                    )}
                  >
                    {modeId === m.id && <CheckCircle2 size={13} />}
                  </span>
                </span>
                <span className="text-[12px] font-medium text-ink-500">{m.badge}</span>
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
              <label className="label-field" htmlFor="lead-location">
                موقع الطفل / المدينة {mode.requiresLocation ? "*" : "(اختياري)"}
              </label>
              <input
                id="lead-location"
                required={mode.requiresLocation}
                className="input-field"
                placeholder={mode.requiresLocation ? "المدينة والحي لتنسيق الحضور وتحديد التكلفة" : "مثال: الرياض / جدة / خارج المملكة"}
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </div>
            <div>
              <label className="label-field" htmlFor="lead-msg">الأيام والأوقات المناسبة وملاحظاتك (اختياري)</label>
              <textarea id="lead-msg" rows={2} className="input-field resize-none" placeholder="مثال: الفترة المسائية بعد الساعة 5 مساءً" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <p className="text-[12.5px] font-medium text-ink-500">
              يُحدَّد السعر النهائي عند الاتصال أو الواتساب حسب نوع التدريب وموقع الطفل.
            </p>
            <button type="submit" disabled={status === "loading"} className="btn-primary btn-lg mt-1 w-full">
              {status === "loading" ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
              {status === "loading" ? "جارٍ إرسال الطلب…" : `تأكيد طلب الموعد · ${mode.name}`}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-center gap-3 border-t border-ink-200 pt-4">
            <a
              href={BRAND.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="تواصل عبر واتساب"
              title="تواصل عبر واتساب"
              className="grid h-10 w-10 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-700"
            >
              <MessageCircle size={18} />
            </a>
            <a
              href={BRAND.telUrl}
              aria-label="اتصال مباشر"
              title="اتصال مباشر"
              className="grid h-10 w-10 place-items-center rounded-xl border border-ink-300 bg-white text-ink-900 transition-colors hover:border-ink-900"
            >
              <Phone size={17} />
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
