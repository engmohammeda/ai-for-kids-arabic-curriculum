"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket,
  Menu,
  X,
  CalendarCheck,
  LayoutDashboard,
  ShieldCheck,
  Map as MapIcon,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  Home,
  Phone,
  MessageCircle,
  LogIn,
  LogOut,
  Crown,
} from "lucide-react";
import { VISITOR_NAV, STUDENT_NAV, TEACHER_NAV, BRAND, cn } from "@/lib/core";
import { useLearner, useEnroll } from "@/components/providers";

/* ---------------------------------- Logo ---------------------------------- */

export function BrandLogo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label={BRAND.fullName}>
      <span
        className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-white shadow-glow-brand transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105"
        style={{ backgroundImage: "linear-gradient(135deg,#4a2bd8 0%,#6c52ff 52%,#f4529c 115%)" }}
      >
        <Rocket size={22} strokeWidth={2.4} className="-scale-x-100" />
        <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-spark-400" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className={cn("block font-display text-[19px] font-bold tracking-tight", light ? "text-white" : "text-ink-950")}>
            {BRAND.name}
          </span>
          <span className={cn("block text-[10px] font-black tracking-wide", light ? "text-brand-200" : "text-brand-600")}>
            المدرب محمد البخيتي
          </span>
        </span>
      )}
    </Link>
  );
}

/* ---------------------------------- Header --------------------------------- */

const MOBILE_ICONS = [Home, MapIcon, BookOpen, GraduationCap, CalendarCheck, ClipboardCheck];

export function SiteHeader() {
  const pathname = usePathname();
  const { role, learner, logoutAll } = useLearner();
  const { openEnroll } = useEnroll();
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navItems = role === "teacher" ? TEACHER_NAV : role === "student" ? STUDENT_NAV : VISITOR_NAV;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-[70]">
      {/* Top contact & supervision bar */}
      <div className="bg-ink-950 text-white">
        <div className="container-x flex h-9 items-center justify-between gap-3 text-[11.5px] font-bold sm:text-[12.5px]">
          <div className="flex items-center gap-2 truncate">
            <span className="hidden h-1.5 w-1.5 animate-pulse-soft rounded-full bg-spark-400 sm:inline-block" />
            <span className="truncate">دروس خصوصية في الذكاء الاصطناعي للأطفال (6–13 سنة) · المدرب محمد البخيتي</span>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-mint-300 hover:underline">
              <MessageCircle size={13} />
              <span className="hidden sm:inline">واتساب:</span>
              <span dir="ltr">{BRAND.phoneDisplay}</span>
            </a>
            <a href={BRAND.telUrl} className="hidden items-center gap-1 text-spark-300 hover:underline md:inline-flex">
              <Phone size={12} /> اتصال
            </a>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "border-b transition-all duration-300",
          scrolled ? "border-ink-900/[0.07] bg-paper/85 shadow-[0_8px_30px_-18px_rgba(20,16,60,0.25)] backdrop-blur-xl" : "border-transparent bg-paper/60 backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-3">
          <BrandLogo />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative rounded-xl px-3.5 py-2.5 text-[14.5px] font-extrabold transition-colors duration-200",
                    active ? "text-brand-700" : "text-ink-600 hover:bg-brand-50/70 hover:text-brand-700",
                  )}
                >
                  {item.label}
                  {item.highlight && !active && <span className="absolute left-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-blush-500" />}
                  {active && (
                    <motion.span layoutId="nav-pill" className="absolute inset-0 -z-10 rounded-xl bg-brand-100/80" transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {role === "teacher" ? (
              <>
                <Link href="/teacher" className="btn btn-sm border border-spark-300 bg-spark-50 text-ink-950 hover:bg-spark-100">
                  <Crown size={15} className="text-spark-600" />
                  <span className="hidden sm:inline">أ. محمد البخيتي</span>
                </Link>
                <button type="button" onClick={logoutAll} className="btn-icon !h-9 !w-9" title="تسجيل الخروج" aria-label="تسجيل الخروج">
                  <LogOut size={16} />
                </button>
              </>
            ) : role === "student" && learner ? (
              <>
                <Link href="/classroom" className="btn btn-sm border border-brand-200 bg-brand-50 text-brand-800 hover:border-brand-400">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-base shadow-sm">{learner.avatar ?? "🚀"}</span>
                  <span className="max-w-[7rem] truncate">{learner.name}</span>
                </Link>
                <button type="button" onClick={logoutAll} className="btn-icon !h-9 !w-9" title="تسجيل الخروج" aria-label="تسجيل الخروج">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-sm hidden border border-ink-900/10 bg-white text-ink-800 hover:border-brand-300 hover:text-brand-700 md:inline-flex">
                  <LogIn size={16} />
                  دخول الأعضاء
                </Link>
                <button type="button" onClick={() => openEnroll("full-journey")} className="btn-primary btn-sm hidden sm:inline-flex">
                  <CalendarCheck size={16} />
                  احجز موعد لولدك
                </button>
              </>
            )}

            <button
              type="button"
              className="btn-icon lg:hidden"
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-x-0 bottom-0 top-[108px] z-[60] overflow-y-auto bg-paper/98 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav className="container-x flex flex-col gap-2 py-7" aria-label="تنقل الجوال">
              {navItems.map((item, i) => {
                const Icon = MOBILE_ICONS[i] ?? BookOpen;
                const active = isActive(item.href);
                return (
                  <motion.div key={item.href} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05 }}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center justify-between rounded-2xl border px-5 py-4 text-lg font-extrabold",
                        active ? "border-brand-200 bg-brand-50 text-brand-800" : "border-ink-900/[0.07] bg-white text-ink-800",
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <span className={cn("grid h-10 w-10 place-items-center rounded-xl", active ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700")}>
                          <Icon size={19} />
                        </span>
                        {item.label}
                      </span>
                      <span className="text-ink-300">‹</span>
                    </Link>
                  </motion.div>
                );
              })}

              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }} className="mt-4 grid gap-2.5">
                {role === "visitor" ? (
                  <>
                    <button type="button" onClick={() => { setMenuOpen(false); openEnroll("full-journey"); }} className="btn-primary btn-lg w-full">
                      <CalendarCheck size={19} /> احجز موعدًا لولدك
                    </button>
                    <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-outline w-full">
                      <LogIn size={17} /> دخول الطالب أو المدرب
                    </Link>
                  </>
                ) : (
                  <button type="button" onClick={() => { setMenuOpen(false); logoutAll(); }} className="btn-outline w-full text-red-600">
                    <LogOut size={17} /> تسجيل الخروج
                  </button>
                )}
                <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn bg-mint-600 text-white hover:bg-mint-500 w-full">
                  <MessageCircle size={18} /> واتساب المدرب: <span dir="ltr">{BRAND.phoneDisplay}</span>
                </a>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------------------------------- Footer --------------------------------- */

export function SiteFooter() {
  const { role } = useLearner();
  const { openEnroll } = useEnroll();

  const platformLinks =
    role === "teacher"
      ? [
          { href: "/teacher", label: "لوحة المدرب" },
          { href: "/curriculum", label: "المنهج الكامل (50)" },
          { href: "/classroom", label: "غرفة الحصّة" },
          { href: "/quiz", label: "قسم الاختبارات" },
          { href: "/program", label: "خطة الـ 15 أسبوعًا" },
          { href: "/roadmap", label: "خارطة التطوير" },
        ]
      : role === "student"
        ? [
            { href: "/", label: "الرئيسية" },
            { href: "/classroom", label: "حصصي المفتوحة" },
            { href: "/quiz", label: "اختباراتي" },
            { href: "/trainer", label: "عن المدرب محمد البخيتي" },
          ]
        : [
            { href: "/", label: "الرئيسية" },
            { href: "/#tracks", label: "جزر التعلم الأربع" },
            { href: "/#method", label: "منهجية المتابعة" },
            { href: "/#pricing", label: "الباقات والمواعيد" },
            { href: "/trainer", label: "عن المدرب محمد البخيتي" },
            { href: "/login", label: "دخول الأعضاء" },
          ];

  return (
    <footer className="noise-layer relative mt-10 overflow-hidden bg-ink-950 text-ink-200">
      <div className="absolute inset-0 bg-dark-mesh opacity-90" aria-hidden />
      <div className="bg-grid-dark absolute inset-0 opacity-40 [mask-image:radial-gradient(70%_60%_at_50%_0%,#000,transparent)]" aria-hidden />
      <div className="container-x relative z-10">
        {/* CTA strip */}
        <div className="-mt-2 mb-16 flex flex-col items-start justify-between gap-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 backdrop-blur-xl md:flex-row md:items-center md:p-10">
          <div>
            <h3 className="text-gradient-light text-2xl font-bold leading-snug sm:text-3xl">احجز موعدًا لولدك مع المدرب محمد البخيتي</h3>
            <p className="mt-2 max-w-xl text-[15px] leading-8 text-ink-200/80">
              دروس خصوصية وفق خطة ومنهج مدروس في 4 جزر تعلم، مع متابعة وتوثيق يومي لتقدّم طفلك خطوة بخطوة.
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <button type="button" onClick={() => openEnroll("full-journey")} className="btn-spark btn-lg">
              <CalendarCheck size={19} /> احجز موعدًا لولدك
            </button>
            <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost-light btn-lg">
              <MessageCircle size={18} className="text-mint-300" /> تواصل واتساب
            </a>
          </div>
        </div>

        <div className="grid gap-12 pb-12 md:grid-cols-2 lg:grid-cols-[1.45fr_1fr_1.15fr_1.2fr]">
          <div>
            <div className="inline-flex rounded-2xl bg-white/95 p-2.5 pe-4">
              <BrandLogo />
            </div>
            <p className="mt-5 max-w-sm text-[14.5px] leading-8 text-ink-200/75">
              برنامج متخصص لتعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة عبر دروس خصوصية منظمة، بإشراف المدرب{" "}
              <strong className="text-white">{BRAND.trainer}</strong>. لا نمشي عشوائيًا… بل بخطة مدروسة ومتابعة خطوة بخطوة.
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl border border-mint-400/30 bg-mint-500/15 px-4 py-2.5 text-[13px] font-extrabold text-mint-300 transition-all hover:bg-mint-500/25"
              >
                <MessageCircle size={17} />
                واتساب: <span dir="ltr">{BRAND.phoneDisplay}</span>
              </a>
              <a
                href={BRAND.telUrl}
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-[13px] font-extrabold text-white transition-all hover:bg-white/10"
              >
                <Phone size={16} className="text-spark-300" />
                اتصال مباشر
              </a>
            </div>
          </div>

          <nav aria-label="روابط المنصة">
            <h4 className="mb-5 text-[15px] font-black text-white">أقسام المنصة</h4>
            <ul className="space-y-3">
              {platformLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link href={link.href} className="group inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink-200/70 transition-colors hover:text-spark-300">
                    <span className="h-px w-0 bg-spark-400 transition-all duration-300 group-hover:w-4" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h4 className="mb-5 text-[15px] font-black text-white">تواصل المدرب</h4>
            <ul className="space-y-3.5 text-[14px] font-semibold text-ink-200/80">
              <li className="flex items-center gap-2.5">
                <GraduationCap size={18} className="shrink-0 text-brand-300" />
                <span>المدرب: <strong className="text-white">{BRAND.trainer}</strong></span>
              </li>
              <li>
                <a href={BRAND.telUrl} className="flex items-center gap-2.5 hover:text-spark-300">
                  <Phone size={17} className="shrink-0 text-spark-300" />
                  <span dir="ltr">{BRAND.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 hover:text-mint-300">
                  <MessageCircle size={17} className="shrink-0 text-mint-400" />
                  مراسلة فورية على واتساب
                </a>
              </li>
              <li>
                <Link href="/login" className="flex items-center gap-2.5 hover:text-white">
                  <LayoutDashboard size={17} className="shrink-0 text-brand-300" />
                  بوابة دخول الطالب والمدرب
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-5 text-[15px] font-black text-white">التزامنا مع ولي الأمر</h4>
            <ul className="space-y-3.5 text-[13.5px] font-semibold leading-7 text-ink-200/75">
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={18} className="mt-0.5 shrink-0 text-mint-400" />
                خصوصية الأطفال أولًا: لا حسابات في أدوات خارجية دون إشراف بالغ.
              </li>
              <li className="flex items-start gap-2.5">
                <BookOpen size={18} className="mt-0.5 shrink-0 text-brand-300" />
                خطة مدروسة وتوثيق يومي لتقدّم الطالب في كل حصة.
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap size={18} className="mt-0.5 shrink-0 text-spark-300" />
                تدريب خصوصي لبناء مهارة حقيقية ومشروع عملي يعرضه الطفل بفخر.
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-7 text-[12.5px] font-semibold text-ink-300/80 md:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.fullName} — جميع الحقوق محفوظة.</p>
          <p className="flex items-center gap-1.5">
            تدريب خصوصي للأطفال بإشراف <strong className="text-white">{BRAND.trainer}</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
