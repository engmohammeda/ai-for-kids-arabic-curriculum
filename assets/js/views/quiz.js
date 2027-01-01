// قسم الاختبار: مركز الاختبارات، مشغّل الأسئلة، النتائج مع الشرح التربوي، والشهادة.
import { QUESTIONS, QUIZZES, quizById } from "../quiz-data.js";
import { tracks } from "../data.js";
import { state, esc, submitQuiz, toast } from "../state.js";
import { icon } from "../icons.js";
import { pageHero, ring, certificateHtml } from "../ui.js";

const LETTERS = ["أ", "ب", "ج", "د"];
let run = null;       // { quizId, index, answers }
let lastResult = null; // last server-graded result

export function quizzesHubView() {
  const bestCount = QUIZZES.filter(q => (state.quizBest[q.id]?.percent ?? 0) >= 70).length;
  return `${pageHero({
    eyebrow: "قسم الاختبار", eyebrowTone: "amber",
    title: "اختبر الفهم... لا الحفظ",
    text: "خمسة اختبارات متدرجة تغطي المسارات الأربعة والرحلة كاملة. تُصحَّح إجاباتك على الخادم، وتحصل على شرح تربوي لكل سؤال وشهادة إنجاز عند الإتقان.",
    actions: `<a class="btn btn-white" href="#/quiz/quiz-final">${icon("award")} الاختبار الختامي</a>
              <a class="btn btn-glass" href="#/certificate">${icon("file-text")} معاينة الشهادة</a>`
  })}
  <section class="section">
    <div class="card tinted" style="display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap">
      ${ring(Math.round(bestCount / QUIZZES.length * 100))}
      <div class="spacer"><h3 style="margin:0">إتقان الاختبارات: ${bestCount} من ${QUIZZES.length}</h3>
        <p class="muted small" style="margin:.2rem 0 0">درجة اجتياز كل اختبار 70% على الأقل. يمكنك إعادة المحاولة في أي وقت؛ الخطأ فرصة للتعلّم لا حكم نهائي.</p></div>
      <span class="badge success">${icon("shield")} التصحيح بمعايير موثوقة</span>
    </div>
  </section>
  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow amber">${icon("clipboard")} الاختبارات المتاحة</span><h2>اختر اختبارًا</h2></div></div>
    <div class="grid-2">${QUIZZES.map(q => {
      const t = tracks.find(x => x.id === q.trackId);
      const color = t ? t.color : "#5B4BFF";
      const best = state.quizBest[q.id];
      const passed = (best?.percent ?? 0) >= 70;
      return `<article class="card hover quiz-hub-card" style="border-top:4px solid ${color}">
        <div class="quiz-top"><span class="quiz-icon" style="background:${color}">${icon(q.id === "quiz-final" ? "trophy" : "clipboard")}</span>
          <div class="spacer"><h3 style="margin:0">${esc(q.title)}</h3><span class="small muted">${esc(q.subtitle)}</span></div></div>
        <div class="row tiny">
          <span class="badge">${icon("file-text")} ${q.questionIds.length} سؤالًا</span>
          <span class="badge">${icon("clock")} ${q.minutes} دقائق</span>
          <span class="badge amber">الاجتياز ${Math.round(q.passScore / q.questionIds.length * 100)}%</span>
          ${best ? `<span class="badge ${passed ? "success" : "coral"}">أفضل نتيجة: ${best.percent}%</span>` : `<span class="badge">لم يُخض بعد</span>`}
        </div>
        <div class="row" style="margin-block-start:auto;padding-block-start:.5rem">
          <a class="btn btn-primary btn-sm" href="#/quiz/${q.id}">${icon("play")} ${best ? "أعد المحاولة" : "ابدأ الاختبار"}</a>
          ${best ? `<a class="btn btn-outline btn-sm" href="#/certificate?quiz=${q.id}">${icon("award")} الشهادة</a>` : ""}
        </div>
      </article>`;
    }).join("")}</div>
  </section>
  <section class="section reveal">
    <div class="alert info">${icon("info")}<div><strong>فلسفة التقييم في رُوّاد:</strong> الاختبار مرآةٌ للفهم تساعد المدرب والطفل على معرفة ما يحتاج مراجعة، لا أداةُ ترتيب أو ضغط. يُشجَّع الطفل على إعادة المحاولة بعد قراءة الشرح التربوي لكل سؤال.</div></div>
  </section>`;
}

export function quizView(quizId) {
  const q = quizById(quizId);
  if (!q) return `${pageHero({ eyebrow: "تنبيه", title: "الاختبار غير موجود", text: "اختر اختبارًا من مركز الاختبارات.", actions: `<a class="btn btn-white" href="#/quizzes">كل الاختبارات</a>` })}`;

  // Show graded result if this quiz was just submitted
  if (lastResult && lastResult.quizId === quizId) return resultView(q, lastResult);

  if (!run || run.quizId !== quizId) {
    const best = state.quizBest[quizId];
    return `${pageHero({
      eyebrow: "اختبار", eyebrowTone: "amber", title: q.title, text: q.subtitle,
      actions: `<a class="btn btn-glass" href="#/quizzes">${icon("arrow-right")} كل الاختبارات</a>`
    })}
    <section class="quiz-runner section">
      <article class="card" style="text-align:center;padding:2.2rem">
        <span class="eyebrow amber">${icon("clipboard")} ${q.questionIds.length} سؤالًا · ${q.minutes} دقائق تقريبًا</span>
        <h2 style="font-family:var(--font-display);margin:1rem 0 .5rem">هل أنت مستعد؟</h2>
        <p class="muted">اقرأ كل سؤال بهدوء، واختر الإجابة الأقرب لما تعلّمته. بعد الإرسال سترى نتيجتك وشرحًا واضحًا لكل سؤال.</p>
        <div class="row" style="justify-content:center;margin-block:1.2rem">
          <span class="badge">الاجتياز: ${q.passScore} من ${q.questionIds.length}</span>
          ${best ? `<span class="badge ${best.percent >= 70 ? "success" : "coral"}">أفضل نتيجة سابقة: ${best.percent}%</span>` : ""}
        </div>
        <button class="btn btn-primary btn-lg" id="startQuizBtn" type="button">${icon("play")} ابدأ الاختبار</button>
        <p class="tiny muted" style="margin-block-start:1rem">${icon("lock")} تُحفظ النتيجة في حساب الطفل لتظهر للمدرب عند الربط السحابي.</p>
      </article>
    </section>`;
  }

  const qid = q.questionIds[run.index];
  const item = QUESTIONS[qid];
  const chosen = run.answers[qid];
  const pct = Math.round(run.index / q.questionIds.length * 100);
  const isLast = run.index === q.questionIds.length - 1;
  const answered = Object.keys(run.answers).length;

  return `${pageHero({
    eyebrow: q.title, eyebrowTone: "amber", title: "السؤال " + (run.index + 1) + " من " + q.questionIds.length,
    text: item.concept,
    actions: `<a class="btn btn-glass" href="#/quizzes">${icon("x")} خروج</a>`
  })}
  <section class="quiz-runner section">
    <div class="quiz-progress"><div class="progress-track" style="flex:1"><div class="progress-fill amber" style="width:${pct}%"></div></div>
      <span class="badge">أُجيب ${answered} / ${q.questionIds.length}</span></div>
    <article class="card" style="padding:clamp(1.4rem,3vw,2.2rem)">
      <span class="badge amber">${icon("target")} ${esc(item.concept)}</span>
      <h2 class="quiz-question" style="margin-block-start:1rem">${esc(item.prompt)}</h2>
      <div class="options-list" role="radiogroup" aria-label="الإجابات">
        ${item.options.map((opt, i) => `<button class="option-btn ${chosen === i ? "selected" : ""}" type="button" data-opt="${i}" role="radio" aria-checked="${chosen === i}">
          <span class="option-letter">${LETTERS[i]}</span><span>${esc(opt)}</span></button>`).join("")}
      </div>
      <div class="stage-nav">
        <button class="btn btn-outline" id="quizPrev" type="button" ${run.index === 0 ? "disabled" : ""}>${icon("arrow-right")} السابق</button>
        ${isLast
          ? `<button class="btn btn-teal" id="quizSubmit" type="button" ${answered < q.questionIds.length ? "disabled" : ""}>${icon("check-circle")} إرسال وتصحيح الاختبار</button>`
          : `<button class="btn btn-primary" id="quizNext" type="button" ${chosen === undefined ? "disabled" : ""}>التالي ${icon("arrow-left")}</button>`}
      </div>
      ${answered < q.questionIds.length && isLast ? `<p class="tiny muted center" style="margin-block-start:.7rem">أجب عن باقي الأسئلة لتفعيل زر الإرسال (${q.questionIds.length - answered} متبقية).</p>` : ""}
    </article>
  </section>`;
}

function resultView(q, result) {
  const passed = result.passed;
  return `${pageHero({
    eyebrow: "نتيجة الاختبار", eyebrowTone: passed ? "teal" : "amber",
    title: q.title, text: q.subtitle,
    actions: `<a class="btn btn-glass" href="#/quizzes">${icon("arrow-right")} كل الاختبارات</a>`
  })}
  <section class="quiz-runner section">
    <article class="card result-hero">
      ${ring(result.percent, "large")}
      <span class="badge ${passed ? "success" : "amber"}">${icon(passed ? "award" : "refresh")} ${esc(result.mastery.label)}</span>
      <h2>${passed ? "أحسنت! أتقنت هذا المسار 🎉" : "بداية جيدة — راجع وحاول مجددًا"}</h2>
      <p class="muted">إجابات صحيحة: <strong>${result.score} من ${result.total}</strong> · درجة الاجتياز ${result.passScore}</p>
      <div class="row" style="justify-content:center;margin-block-start:1rem">
        <button class="btn btn-primary" id="retryQuizBtn" type="button">${icon("refresh")} إعادة المحاولة</button>
        ${passed ? `<a class="btn btn-teal" href="#/certificate?quiz=${q.id}">${icon("award")} عرض الشهادة</a>` : `<a class="btn btn-outline" href="#/sessions">${icon("book")} مراجعة الحصص</a>`}
      </div>
    </article>
    <div class="section-head" style="margin-block-start:2rem"><div><h2>مراجعة الأسئلة والشروحات</h2><p>تعلّم من كل إجابة: لماذا كانت الصحيحة صحيحة؟</p></div></div>
    <div class="stack">
      ${result.review.map((r, idx) => {
        const item = QUESTIONS[r.questionId];
        return `<article class="review-item ${r.isCorrect ? "ok" : "no"}">
          <div class="row-between"><span class="badge ${r.isCorrect ? "success" : "coral"}">${r.isCorrect ? `${icon("check")} صحيحة` : `${icon("x")} تحتاج مراجعة`}</span>
            <span class="tiny muted">السؤال ${idx + 1} · ${esc(item.concept)}</span></div>
          <p style="font-weight:600;margin:.6rem 0">${esc(item.prompt)}</p>
          ${!r.isCorrect ? `<p class="small muted">إجابتك: ${r.selected >= 0 ? esc(item.options[r.selected]) : "لم تُجب"}</p>` : ""}
          <p class="small" style="color:var(--success);font-weight:600">الإجابة الصحيحة: ${esc(item.options[r.correct])}</p>
          <p class="small muted" style="margin:0">${icon("lightbulb")} ${esc(r.explanation)}</p>
        </article>`;
      }).join("")}
    </div>
  </section>`;
}

export function bindQuizView(quizId) {
  const q = quizById(quizId);
  if (!q) return;
  const start = document.getElementById("startQuizBtn");
  if (start) start.addEventListener("click", () => {
    run = { quizId, index: 0, answers: {} };
    window.__roowadRender?.();
  });
  const retry = document.getElementById("retryQuizBtn");
  if (retry) retry.addEventListener("click", () => {
    lastResult = null;
    run = { quizId, index: 0, answers: {} };
    window.__roowadRender?.();
  });
  document.querySelectorAll("[data-opt]").forEach(btn => btn.addEventListener("click", () => {
    if (!run || run.quizId !== quizId) return;
    run.answers[q.questionIds[run.index]] = Number(btn.dataset.opt);
    window.__roowadRender?.();
  }));
  const prev = document.getElementById("quizPrev");
  const next = document.getElementById("quizNext");
  if (prev) prev.addEventListener("click", () => { run.index--; window.__roowadRender?.(); });
  if (next) next.addEventListener("click", () => { run.index++; window.__roowadRender?.(); });
  const submit = document.getElementById("quizSubmit");
  if (submit) submit.addEventListener("click", async () => {
    submit.disabled = true;
    submit.textContent = "جارٍ التصحيح…";
    try {
      const result = await submitQuiz(quizId, run.answers);
      lastResult = result;
      run = null;
      toast(`النتيجة: ${result.score}/${result.total} · ${result.mastery.label}`, result.passed ? "ok" : "");
      window.__roowadRender?.();
    } catch (e) {
      toast(e.message, "err");
      submit.disabled = false;
      submit.textContent = "إرسال وتصحيح الاختبار";
    }
  });
}
