"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ArrowLeft,
  ShieldCheck,
  BookOpen,
  GraduationCap,
  Phone,
  MessageCircle,
  LogOut,
  Crown,
} from "lucide-react";
import { VISITOR_NAV, STUDENT_NAV, TEACHER_NAV, BRAND, cn } from "@/lib/core";
import { useLearner, useEnroll } from "@/components/providers";

/* ---------------------------------- Logo ---------------------------------- */

export function BrandLogo({ light = false }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
      aria-label={BRAND.fullName}
    >
      <span
        className={cn(
          "grid h-8 w-8 shrink-0 place-items-center rounded-lg transition-transform duration-150 group-hover:scale-105",
          light ? "bg-white text-ink-950" : "bg-ink-950 text-white",
        )}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M12 2L14.9 9.1L22 12L14.9 14.9L12 22L9.1 14.9L2 12L9.1 9.1L12 2Z"
            fill="currentColor"
          />
        </svg>
      </span>
      <span
        className={cn(
          "font-display text-[18px] font-bold tracking-tight whitespace-nowrap",
          light ? "text-white" : "text-ink-950",
        )}
      >
        {BRAND.name}
      </span>
    </Link>
  );
}

/* ---------------------------------- Header --------------------------------- */
/* Clean 3-zone Top Bar Contract — ZERO announcement bar above header */

export function SiteHeader() {
  const pathname = usePathname();
  const { role, learner, logoutAll } = useLearner();
  const { openEnroll } = useEnroll();
  const [scrolled, setScrolled] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navItems = role === "teacher" ? TEACHER_NAV : role === "student" ? STUDENT_NAV : VISITOR_NAV;

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <>
      <header
        className={cn(
          "sticky top-0 z-[70] border-b transition-colors duration-150",
          scrolled
            ? "border-ink-200 bg-white/95 backdrop-blur-md"
            : "border-ink-200/70 bg-white/95 backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand wordmark */}
          <BrandLogo />

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden items-center gap-7 lg:flex" aria-label="التنقل الرئيسي">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative shrink-0 whitespace-nowrap py-1 text-[14.5px] font-semibold transition-colors duration-150",
                    active
                      ? "text-ink-950"
                      : "text-ink-600 hover:text-ink-950",
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[25px] h-[2px] bg-brand-700" aria-hidden />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action (+ quiet member link where appropriate) */}
          <div className="flex shrink-0 items-center gap-3">
            {role === "teacher" ? (
              <>
                <Link
                  href="/teacher"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[13.5px] font-bold text-ink-900 hover:text-brand-700"
                >
                  <Crown size={15} className="text-brand-700" />
                  <span className="hidden sm:inline">{BRAND.trainer}</span>
                </Link>
                <button
                  type="button"
                  onClick={logoutAll}
                  className="btn-icon !h-9 !w-9"
                  title="تسجيل الخروج"
                  aria-label="تسجيل الخروج"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : role === "student" && learner ? (
              <>
                <Link
                  href="/classroom"
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[13.5px] font-bold text-ink-900 hover:text-brand-700"
                >
                  <GraduationCap size={16} className="text-brand-700" />
                  <span className="max-w-[7rem] truncate">{learner.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={logoutAll}
                  className="btn-icon !h-9 !w-9"
                  title="تسجيل الخروج"
                  aria-label="تسجيل الخروج"
                >
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden shrink-0 whitespace-nowrap text-[14px] font-semibold text-ink-600 transition-colors hover:text-ink-950 sm:inline-flex"
                >
                  دخول الأعضاء
                </Link>
                <button
                  type="button"
                  onClick={() => openEnroll("online")}
                  className="btn-primary btn-sm hidden shrink-0 sm:inline-flex"
                >
                  احجز موعدًا لولدك
                </button>
              </>
            )}

            <button
              type="button"
              className="btn-icon lg:hidden"
              aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu rendered outside backdrop-blur header so fixed positioning uses the viewport */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="القائمة الجانبية"
          className="fixed inset-x-0 bottom-0 top-[72px] z-[80] overflow-y-auto border-t border-ink-200 bg-white lg:hidden"
        >
          <nav className="container-x flex flex-col py-6" aria-label="تنقل الجوال">
            <div className="divide-y divide-ink-200/80 border-b border-ink-200/80">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between py-4 text-[16px] font-bold transition-colors",
                      active ? "text-brand-700" : "text-ink-800 hover:text-brand-700",
                    )}
                  >
                    <span>{item.label}</span>
                    <ArrowLeft size={16} className="text-ink-400" />
                  </Link>
                );
              })}
            </div>

            <div className="mt-6 grid gap-3">
              {role === "visitor" ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      openEnroll("online");
                    }}
                    className="btn-primary btn-lg w-full"
                  >
                    احجز موعدًا لولدك
                  </button>
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="btn-outline w-full"
                  >
                    دخول الطالب أو المدرب
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    logoutAll();
                  }}
                  className="btn-outline w-full text-red-600"
                >
                  <LogOut size={16} /> تسجيل الخروج
                </button>
              )}
              <div className="flex items-center justify-center gap-3 pt-2">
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
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

/* ---------------------------------- Footer --------------------------------- */

export function SiteFooter() {
  const { role } = useLearner();

  const platformLinks =
    role === "teacher"
      ? [
          { href: "/teacher", label: "لوحة المدرب" },
          { href: "/foundation", label: "الجلسة التأسيسية" },
          { href: "/curriculum", label: "المنهج الكامل (50)" },
          { href: "/classroom", label: "غرفة الحصة" },
          { href: "/quiz", label: "الاختبارات" },
          { href: "/program", label: "الخطة والأدوات" },
          { href: "/roadmap", label: "خارطة التطوير" },
        ]
      : role === "student"
        ? [
            { href: "/", label: "الرئيسية" },
            { href: "/classroom", label: "حصصي المفتوحة" },
            { href: "/quiz", label: "اختباراتي" },
            { href: "/trainer", label: "المدرب محمد البخيتي" },
          ]
        : [
            { href: "/", label: "الرئيسية" },
            { href: "/#tracks", label: "جزر التعلم الأربع" },
            { href: "/#method", label: "منهجية المتابعة" },
            { href: "/#training", label: "نظام التدريب والحجز" },
            { href: "/trainer", label: "المدرب والمطوّر م. محمد البخيتي" },
            { href: "/login", label: "دخول الأعضاء" },
          ];

  return (
    <footer className="border-t border-white/10 bg-ink-950 text-ink-300">
      <div className="container-x py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1.1fr_1.2fr]">
          <div>
            <BrandLogo light />
            <p className="mt-5 max-w-sm text-[14.5px] leading-8 text-ink-400">
              برنامج تدريب خصوصي لتعليم الذكاء الاصطناعي للأطفال من 6 إلى 13 سنة (عن بُعد أو حضوري حسب موقع الطفل)، تصميم وتطوير وتدريب{" "}
              <span className="font-bold text-white">{BRAND.rightsHolder}</span> — مهندس برمجيات ومدرب.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تواصل عبر واتساب"
                title="تواصل عبر واتساب"
                className="grid h-10 w-10 place-items-center rounded-xl bg-mint-600 text-white transition-colors hover:bg-mint-500"
              >
                <MessageCircle size={18} />
              </a>
              <a
                href={BRAND.telUrl}
                aria-label="اتصال مباشر"
                title="اتصال مباشر"
                className="grid h-10 w-10 place-items-center rounded-xl border border-white/20 bg-white/[0.06] text-white transition-colors hover:bg-white/15"
              >
                <Phone size={17} />
              </a>
            </div>
          </div>

          <nav aria-label="أقسام المنصة">
            <h3 className="mb-4 text-[13.5px] font-bold text-white">أقسام المنصة</h3>
            <ul className="space-y-3">
              {platformLinks.map((link) => (
                <li key={link.href + link.label}>
                  <Link
                    href={link.href}
                    className="text-[14px] font-medium text-ink-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-4 text-[13.5px] font-bold text-white">التواصل المباشر</h3>
            <ul className="space-y-3 text-[14px] text-ink-400">
              <li>المدرب: <span className="font-semibold text-white">{BRAND.trainer}</span></li>
              <li>
                <div className="flex items-center gap-2.5 pt-1">
                  <a
                    href={BRAND.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="تواصل عبر واتساب"
                    title="تواصل عبر واتساب"
                    className="grid h-9 w-9 place-items-center rounded-lg bg-mint-600/20 text-mint-400 transition-colors hover:bg-mint-600 hover:text-white"
                  >
                    <MessageCircle size={16} />
                  </a>
                  <a
                    href={BRAND.telUrl}
                    aria-label="اتصال مباشر"
                    title="اتصال مباشر"
                    className="grid h-9 w-9 place-items-center rounded-lg border border-white/15 text-white/85 transition-colors hover:bg-white/15 hover:text-white"
                  >
                    <Phone size={15} />
                  </a>
                </div>
              </li>
              <li>
                <Link href="/login" className="hover:text-white">
                  بوابة الطالب والمدرب
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-[13.5px] font-bold text-white">التزامنا مع الأسرة</h3>
            <ul className="space-y-3.5 text-[13.5px] leading-7 text-ink-400">
              <li className="flex items-start gap-2.5">
                <ShieldCheck size={17} className="mt-1 shrink-0 text-mint-400" />
                <span>خصوصية الأطفال أولًا ولا حسابات خارجية دون إشراف بالغ.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <BookOpen size={17} className="mt-1 shrink-0 text-brand-400" />
                <span>توثيق يومي لتقدّم الطالب في كل حصة خطوة بخطوة.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <GraduationCap size={17} className="mt-1 shrink-0 text-white/75" />
                <span>التركيز على المهارة العملية الحقيقية ومشروع متكامل يعرضه الطفل.</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-7 text-[13px] text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} جميع حقوق التصميم والتطوير والمنهج محفوظة لـ {BRAND.rightsHolder}.</p>
          <p>هندسة وتطوير: {BRAND.trainerShort} · مهندس برمجيات</p>
        </div>
      </div>
    </footer>
  );
}
