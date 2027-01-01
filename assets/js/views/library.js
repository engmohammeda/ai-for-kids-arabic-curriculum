// الصفحات المساندة: الأدوات، السلامة، الخطة، المشروع الختامي، الموارد، والشهادة.
import { lessons } from "../data.js";
import { QUIZZES, quizById } from "../quiz-data.js";
import { TOOLS, RESOURCES, PLAN, SAFETY_RULES, PARENT_CHECKLIST, CAPSTONE_STEPS, CAPSTONE_RUBRIC } from "../content.js";
import { state, esc } from "../state.js";
import { icon } from "../icons.js";
import { pageHero, certificateHtml } from "../ui.js";

export function toolsView() {
  return `${pageHero({
    eyebrow: "دليل الأدوات", eyebrowTone: "teal",
    title: "أدوات المنهج الأربعة عشر",
    text: "دليل مرجعي للمدرب وولي الأمر يوضّح دور كل أداة، وطريقة استخدامها التعليمي، وحدود الإشراف المطلوبة.",
    actions: `<a class="btn btn-glass" href="#/safety">${icon("shield")} قواعد السلامة</a>`
  })}
  <section class="section">
    <div class="alert">${icon("alert")}<div><strong>تنبيه إشراف:</strong> كثير من هذه الأدوات شروط استخدامها 13+ أو تتطلب إشراف بالغ. الطفل يستخدمها عبر حساب المدرب أو الولي وبإشرافه، دون حسابات شخصية ودون بيانات شخصية. تحقّق دائمًا من الشروط الحالية لكل أداة.</div></div>
  </section>
  <section class="section">
    <div class="table-wrap"><table><thead><tr><th>الأداة</th><th>النوع</th><th>الاستخدام التعليمي</th><th>ملاحظة الإشراف</th></tr></thead>
      <tbody>${TOOLS.map(t => `<tr><td><strong>${esc(t[0])}</strong></td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td class="muted">${icon("shield")} ${esc(t[3])}</td></tr>`).join("")}</tbody></table></div>
  </section>`;
}

export function safetyView() {
  return `${pageHero({
    eyebrow: "سلامة الأطفال", eyebrowTone: "teal",
    title: "قواعد تحمي الطفل قبل أول أمر نصي",
    text: "قواعد واضحة يقرؤها المدرب مع الطفل، ويُعلّقها قرب مكان التعلّم، ويُذكّر بها قبل كل نشاط عملي.",
    actions: `<button class="btn btn-glass" id="printSafetyBtn" type="button">${icon("printer")} طباعة القواعد</button>`
  })}
  <section class="section reveal"><div class="grid-3">
    ${SAFETY_RULES.map((r, i) => `<article class="card hover"><span class="stat-icon" style="background:var(--teal-soft);color:var(--teal-deep)">${icon(r.icon)}</span>
      <h3 style="margin-block-start:.8rem">${i + 1}. ${esc(r.title)}</h3><p class="muted">${esc(r.text)}</p></article>`).join("")}
  </div></section>
  <section class="section reveal"><div class="grid-2">
    <article class="card tinted"><h3>${icon("heart")} قائمة ولي الأمر قبل الجلسة</h3>
      <ul style="margin:0;padding-inline-start:1.3rem">${PARENT_CHECKLIST.map(x => `<li style="margin-block:.45rem">${esc(x)}</li>`).join("")}</ul></article>
    <article class="card"><h3>${icon("lock")} ما لا تجمعه المنصة عن الطفل</h3>
      <p class="muted">بيانات الأطفال في حدّها الأدنى: اسم عرض واسم مستخدم وعمر وتقدّم وملاحظات تعليمية فقط. لا بريد إلكتروني، ولا رقم جوال، ولا عنوان، ولا صور شخصية، ولا حسابات خارجية باسم الطفل.</p>
      <div class="alert success" style="margin-block-start:1rem">${icon("check-circle")}<span>القاعدة الذهبية: <strong>ما لا تقوله لغريب، لا تكتبه للمساعد.</strong></span></div>
    </article>
  </div></section>`;
}

export function planView() {
  return `${pageHero({
    eyebrow: "التخطيط التعليمي", eyebrowTone: "amber",
    title: "خطة 15 أسبوعًا لعمر 11 سنة",
    text: "جلستان إلى ثلاث جلسات أسبوعيًا، 30–45 دقيقة للجلسة، مع نشاط عملي في كل جلسة ومراجعة قصيرة في بدايتها. الخطة قابلة للتمديد أو التكثيف بحسب جدول الأسرة.",
    actions: `<a class="btn btn-white" href="#/session/t1-l05">${icon("play")} ابدأ الأسبوع الأول</a>`
  })}
  <section class="section reveal">
    <div class="timeline">${PLAN.map((p, i) => `<article class="timeline-item card hover" style="margin-block-end:1rem">
      <div class="row-between"><span class="week">${esc(p[0])}</span><span class="badge">${esc(p[3])}</span></div>
      <h3 style="margin:.3rem 0">${esc(p[1])}</h3>
      <p class="small muted" style="margin:0">الحصص: <span dir="ltr">${esc(p[2])}</span></p>
    </article>`).join("")}</div>
  </section>`;
}

export function projectView() {
  return `${pageHero({
    eyebrow: "المشروع الختامي", eyebrowTone: "coral",
    title: "استوديو رُوّاد: قصة + صورة + أغنية + فيديو",
    text: "مشروع متكامل يجمع المسارات الأربعة، ويُظهر أن الطفل يقود الأدوات بوعي وأمان، ويشرح قراراته بثقة أمام المدرب والأسرة.",
    actions: `<a class="btn btn-white" href="#/session/t4-l07">${icon("play")} افتح حصة المشروع</a>
              <a class="btn btn-glass" href="#/quiz/quiz-final">${icon("clipboard")} الاختبار الختامي</a>`
  })}
  <section class="section reveal"><div class="grid-3">
    ${CAPSTONE_STEPS.map(s => `<article class="card hover">
      <div class="row-between"><span class="stat-icon" style="background:var(--brand-soft);color:var(--brand)">${icon(s.icon)}</span><span class="badge">${s.n}</span></div>
      <h3 style="margin-block-start:.9rem">${esc(s.title)}</h3><p class="muted">${esc(s.text)}</p></article>`).join("")}
  </div></section>
  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow amber">${icon("award")} معيار التقييم</span><h2>سلم تقييم المشروع الختامي (100 درجة)</h2></div></div>
    <div class="table-wrap"><table><thead><tr><th>المعيار</th><th>ماذا نلاحظ؟</th><th>الوزن</th></tr></thead>
      <tbody>${CAPSTONE_RUBRIC.map(r => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td><span class="badge brand">${r[2]}%</span></td></tr>`).join("")}</tbody></table></div>
  </section>`;
}

export function resourcesView() {
  return `${pageHero({
    eyebrow: "مصادر إضافية", eyebrowTone: "teal",
    title: "مبادرات ودورات موثوقة",
    text: "للمدرب الذي يريد التعمّق، ولأنشطة أطفال إضافية. تحقّق من شروط التسجيل والأعمار في كل منصة.",
    actions: `<a class="btn btn-glass" href="#/plan">${icon("compass")} خطة 15 أسبوعًا</a>`
  })}
  <section class="section reveal"><div class="grid-3">
    ${RESOURCES.map(r => `<article class="card hover"><h3>${esc(r[0])}</h3><p class="muted">${esc(r[1])}</p>
      <a class="btn btn-outline btn-sm" href="${esc(r[2])}" target="_blank" rel="noopener noreferrer">زيارة الموقع ${icon("external")}</a></article>`).join("")}
  </div></section>`;
}

export function certificateView(params = new URLSearchParams()) {
  const quizId = params.get("quiz");
  const q = quizId ? quizById(quizId) : null;
  const best = quizId ? state.quizBest[quizId] : null;
  const name = state.user?.displayName || "";
  const passedAll = Object.values(state.quizBest).filter(b => (b.percent ?? 0) >= 70).length === QUIZZES.length;
  const canShow = !quizId || Boolean(best && best.percent >= 70);
  return `${pageHero({
    eyebrow: "الشهادة", eyebrowTone: "amber",
    title: q ? `شهادة إتقان: ${q.title}` : "شهادة إنجاز رُوّاد",
    text: "شهادة تُطبع وتُمنح للطفل بعد إتمام الرحلة أو اجتياز اختبار المسار، باسم المدرب المشرف.",
    actions: `<button class="btn btn-white" id="printCertBtn" type="button">${icon("printer")} طباعة الشهادة</button>`
  })}
  <section class="section">
    <div class="card" style="max-width:860px;margin-inline:auto">
      <div class="row" style="margin-block-end:1rem">
        <label class="field" style="flex:1">اسم الطالب على الشهادة
          <input id="certNameInput" class="input" value="${esc(name)}" placeholder="اكتب اسم الطفل" maxlength="60"></label>
        <label class="field" style="flex:1">اسم المدرب المشرف
          <input id="certCoachInput" class="input" value="${esc(state.coach?.displayName || state.user?.displayName || "المدرب")}" maxlength="60"></label>
      </div>
      <div id="certPreview">${canShow
        ? certificateHtml({ studentName: name || "اسم الطالب", percent: best?.percent ?? null, quizTitle: q ? `إتقان ${q.title}` : "", coach: state.coach?.displayName || state.user?.displayName })
        : `<div class="alert">${icon("lock")}<div>تُصدر شهادة هذا المسار بعد اجتياز اختباره بنسبة 70% على الأقل. <a href="#/quiz/${quizId}">افتح الاختبار الآن</a>.</div></div>`}</div>
      ${!quizId ? `<p class="tiny muted center" style="margin-block-start:1rem">${passedAll ? "🎉 أتقن الطفل جميع الاختبارات الخمسة — الشهادة جاهزة للطباعة!" : "تُمنح شهادة إتمام الرحلة الكاملة بعد إنجاز الحصص الخمسين واختبارات المسارات."}</p>` : ""}
    </div>
  </section>`;
}

export function bindLibraryView(name) {
  const printSafety = document.getElementById("printSafetyBtn");
  if (printSafety) printSafety.addEventListener("click", () => window.print());
  const printCert = document.getElementById("printCertBtn");
  if (printCert) printCert.addEventListener("click", () => window.print());
  const nameInput = document.getElementById("certNameInput");
  const coachInput = document.getElementById("certCoachInput");
  if (nameInput && coachInput) {
    const update = () => {
      const preview = document.getElementById("certPreview");
      if (!preview || !preview.querySelector(".certificate")) return;
      preview.querySelector(".cert-name").textContent = nameInput.value.trim() || "اسم الطالب";
      const els = preview.querySelectorAll(".certificate .row strong");
      if (els[0]) els[0].textContent = coachInput.value.trim() || "المدرب";
    };
    nameInput.addEventListener("input", update);
    coachInput.addEventListener("input", update);
  }
}
