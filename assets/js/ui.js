// الهيكل العام والمكوّنات المشتركة: الترويسة، التذييل، الحلقات، النوافذ.
import { state, esc, fmtDate } from "./state.js";
import { NAV, DEFAULT_COACH } from "./content.js";
import { icon, BRAND_MARK } from "./icons.js";

export function coachName() {
  return state.coach?.displayName || state.user?.displayName || DEFAULT_COACH.displayName;
}

export function header(active = "") {
  const nav = NAV.map(n =>
    `<a class="nav-link ${active === n.href.slice(2) ? "active" : ""}" href="${n.href}">${icon(n.icon)}<span>${esc(n.label)}</span></a>`
  ).join("");
  const auth = !state.authChecked ? "" :
    state.user
      ? `${state.user.role === "teacher"
          ? `<a class="btn btn-sm btn-soft" href="#/dashboard">${icon("users")}<span class="label">لوحة الطلاب</span></a>`
          : `<span class="user-chip"><span class="dot"></span>${esc(state.user.displayName)}</span>`}
         <button class="btn btn-sm btn-outline" id="logoutBtn" type="button">${icon("logout")}<span class="label">خروج</span></button>`
      : state.needsSetup
        ? `<a class="btn btn-sm btn-primary" href="#/setup">${icon("presentation")}<span class="label">إنشاء حساب المدرب</span></a>`
        : `<a class="btn btn-sm btn-primary" href="#/login">${icon("login")}<span class="label">دخول</span></a>`;
  return `<header class="site-header"><div class="container header-inner">
    <a class="brand" href="#/home"><span class="brand-mark">${BRAND_MARK}</span>
      <span class="brand-text"><strong>رُوّاد</strong><small>أكاديمية الذكاء الاصطناعي للأطفال</small></span></a>
    <nav class="main-nav" id="mainNav" aria-label="التنقل الرئيسي">${nav}</nav>
    <div class="header-actions">${auth}
      <button class="menu-btn" id="menuBtn" type="button" aria-label="فتح القائمة" aria-expanded="false">${icon("menu")}</button>
    </div>
  </div></header>`;
}

export function footer() {
  return `<footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div><h4>رُوّاد — أكاديمية الذكاء الاصطناعي للأطفال</h4>
        <p class="small">منهج عربي أصلي يقوده المعلّم خطوةً بخطوة: 4 مسارات، 50 حصة، اختبارات إتقان، ومشروع ختامي. صُمّم للأولاد من 6 إلى 13 سنة، مع إشراف بالغ كامل وخصوصية محفوظة.</p>
        <img class="footer-wordmark" src="assets/images/brand-wordmark.webp" alt="رُوّاد" loading="lazy"></div>
      <div><h4>المنصة</h4><ul>
        <li><a href="#/coach">قسم المدرب</a></li><li><a href="#/sessions">قسم الحصة</a></li>
        <li><a href="#/quizzes">قسم الاختبار</a></li><li><a href="#/project">المشروع الختامي</a></li>
        <li><a href="#/certificate">الشهادة</a></li></ul></div>
      <div><h4>الإشراف والأمان</h4><ul>
        <li><a href="#/safety">قواعد السلامة الرقمية</a></li><li><a href="#/tools">دليل الأدوات</a></li>
        <li><a href="#/plan">خطة 15 أسبوعًا</a></li><li><a href="#/resources">مصادر إضافية</a></li></ul></div>
    </div>
    <div class="footer-bottom"><span>بإشراف ${esc(coachName())} · محتوى أصلي غير منسوخ</span><span>الخصوصية والأمان قبل كل شيء · لا حسابات شخصية للأطفال في أدوات خارجية</span></div>
  </div></footer>`;
}

export function layout(body, { active = "", presenter = false } = {}) {
  return `${presenter ? "" : header(active)}<main id="app" tabindex="-1" class="container">${body}</main>${presenter ? "" : footer()}`;
}

export function pageHero({ eyebrow, eyebrowTone = "", title, text, actions = "" }) {
  return `<section class="page-hero">
    ${eyebrow ? `<span class="eyebrow ${eyebrowTone}">${icon("sparkles")} ${esc(eyebrow)}</span>` : ""}
    <h1>${esc(title)}</h1><p>${esc(text)}</p>
    ${actions ? `<div class="row" style="margin-block-start:1.3rem">${actions}</div>` : ""}
  </section>`;
}

export function ring(pct, size = "") {
  return `<div class="ring ${size}" style="--pct:${pct}" role="img" aria-label="${pct} بالمئة"><svg viewBox="0 0 70 70">
    <circle class="ring-bg" cx="35" cy="35" r="30"></circle><circle class="ring-fg" cx="35" cy="35" r="30"></circle></svg><b>${pct}%</b></div>`;
}

export function lessonBadges(l) {
  const extra = [
    `<span class="badge brand">${esc(l.trackNumber)}.${String(l.order).padStart(2, "0")} · ${esc(l.title)}</span>`,
    ...l.ages.map(a => `<span class="badge age">${a} سنة</span>`),
    l.suitableFor11 ? `<span class="badge eleven">⭐ مناسب لعمر 11</span>` : "",
    `<span class="badge">${icon("clock")} ${l.duration} دقيقة</span>`,
    state.progress[l.id] ? `<span class="badge done">${icon("check")} منجزة</span>` : ""
  ];
  return extra.filter(Boolean).join(" ");
}

export function modal(html) {
  const host = document.getElementById("modalHost");
  host.innerHTML = `<div class="modal-backdrop" role="dialog" aria-modal="true">
    <div class="modal-box">${html}</div></div>`;
  const close = () => { host.innerHTML = ""; document.removeEventListener("keydown", onKey); };
  const onKey = e => { if (e.key === "Escape") close(); };
  host.querySelector(".modal-backdrop").addEventListener("click", e => { if (e.target.classList.contains("modal-backdrop")) close(); });
  document.addEventListener("keydown", onKey);
  return { close, root: host.querySelector(".modal-box") };
}

export function observeReveals() {
  const els = document.querySelectorAll(".reveal:not(.in)");
  if (!("IntersectionObserver" in window)) { els.forEach(el => el.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { threshold: .08 });
  els.forEach(el => io.observe(el));
}

export function certificateHtml({ studentName, percent = null, coach = null, date = null, quizTitle = "" }) {
  const c = coach || coachName();
  return `<section class="certificate">
    <div class="cert-seal">${icon("award", "lg")}</div>
    <img class="cert-wordmark" src="assets/images/brand-wordmark.webp" alt="أكاديمية رُوّاد">
    <span class="eyebrow">أكاديمية رُوّاد · شهادة إنجاز</span>
    <h2>${quizTitle ? esc(quizTitle) : "شهادة إتمام رحلة الذكاء الاصطناعي"}</h2>
    <p class="muted">تُمنح هذه الشهادة بكل فخر إلى</p>
    <div class="cert-name">${esc(studentName)}</div>
    <p>${quizTitle
      ? `لإثبات إتقانه مهارات هذا المسار بنسبة <strong>${percent}%</strong>، مع الالتزام بالتحقق والأمانة الرقمية.`
      : "لإتمامه مسارات المنصة الأربعة، وصنع مشروع ختامي يعكس الفهم والإبداع والقيادة الواعية للأدوات."}</p>
    <div class="row" style="justify-content:center;margin-block-start:1.6rem;gap:3rem">
      <div><strong>${esc(c)}</strong><div class="tiny muted">المدرب المشرف</div></div>
      <div><strong>${esc(date || fmtDate(new Date().toISOString()))}</strong><div class="tiny muted">تاريخ الإصدار</div></div>
    </div>
  </section>`;
}
