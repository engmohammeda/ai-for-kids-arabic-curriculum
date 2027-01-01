// قسم الحصة: خريطة المسارات، جدول الحصص، ومشغّل الحصة التفاعلي ووضع الإلقاء.
import { tracks, lessons } from "../data.js";
import { QUIZZES } from "../quiz-data.js";
import { state, esc, trackById, lessonById, trackLessons, trackDoneCount, doneCount, percentDone, nextLesson, setLessonComplete, saveLessonNote, copyText, toast } from "../state.js";
import { SESSION_STEPS } from "../content.js";
import { icon } from "../icons.js";
import { pageHero, lessonBadges, ring } from "../ui.js";

function lessonRow(l) {
  return `<a class="lesson-row ${state.progress[l.id] ? "done" : ""}" href="#/session/${l.id}">
    <span class="num">${state.progress[l.id] ? "✓" : `${l.trackNumber}.${l.order}`}</span>
    <span class="lesson-main"><strong>${esc(l.title)}</strong>
      <small>${l.duration} دقيقة · ${l.ages.join(" / ")} سنة ${l.suitableFor11 ? "· ⭐ عمر 11" : ""}</small></span>
    <span class="badge ${state.progress[l.id] ? "success" : "brand"}">${state.progress[l.id] ? "منجزة" : "افتح الحصة"} ${icon("arrow-left")}</span>
  </a>`;
}

export function sessionsHubView(params = new URLSearchParams()) {
  const track = params.get("track") || "all";
  const age = params.get("age") || "all";
  const q = (params.get("q") || "").trim();
  const filtered = lessons.filter(l =>
    (track === "all" || l.track === track) &&
    (age === "all" || l.ages.includes(age)) &&
    (!q || (l.title + l.objective + (l.keyIdea || "")).includes(q))
  );
  return `${pageHero({
    eyebrow: "قسم الحصة", eyebrowTone: "teal",
    title: "خمسون حصة... من الفهم إلى الإبداع",
    text: "كل حصة صُمّمت كتجربة تعليمية كاملة: افتتاحية تشوّق، فكرة محورية، سكربت إلقاء المدرب، مثال من الواقع، نشاط عملي، أمر نصي، وسؤال تحقق.",
    actions: `<a class="btn btn-white" href="#/session/t1-l01">${icon("play")} ابدأ من الحصة الأولى</a>`
  })}
  <section class="section">
    <div class="card tinted" style="display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap">
      ${ring(percentDone())}
      <div class="spacer"><h3 style="margin:0">تقدّمك في المنهج</h3>
        <p class="muted small" style="margin:.2rem 0 0">أنجزت ${doneCount()} من ${lessons.length} حصة · ${nextLesson() ? `الحصة التالية: <strong>${nextLesson().trackNumber}.${nextLesson().order} ${esc(nextLesson().title)}</strong>` : "أكملت المنهج بالكامل 🎉"}</p></div>
      ${nextLesson() ? `<a class="btn btn-teal" href="#/session/${nextLesson().id}">${icon("arrow-left")} متابعة</a>` : ""}
    </div>
  </section>
  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow">${icon("layers")} المسارات</span><h2>اختر مسارًا</h2></div></div>
    <div class="grid">${tracks.map(t => `<a class="card hover track-card" href="#/track/${t.id}" style="color:inherit">
      <div class="track-media"><img src="${t.image}" alt="${esc(t.title)}" loading="lazy"><span class="track-num">المسار ${t.number}</span></div>
      <div class="track-body"><h3>${esc(t.title)}</h3><p class="muted small">${esc(t.subtitle)}</p>
        <div class="track-progress"><div class="progress-meta"><span>${t.lessonIds.length} حصة</span><span>${trackDoneCount(t.id)} منجزة</span></div>
          <div class="progress-track"><div class="progress-fill" style="width:${Math.round(trackDoneCount(t.id) / t.lessonIds.length * 100)}%"></div></div></div>
      </div></a>`).join("")}</div>
  </section>
  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow teal">${icon("book")} جدول الحصص</span><h2>كل الحصص (${filtered.length})</h2></div></div>
    <form class="filters card flat" id="sessionFilterForm" style="margin-block-end:1.2rem">
      <input class="input" name="q" type="search" placeholder="ابحث في الحصص… مثل: هلوسات أو أوامر" value="${esc(q)}" aria-label="بحث">
      <select class="input" name="track" aria-label="المسار"><option value="all">كل المسارات</option>
        ${tracks.map(t => `<option value="${t.id}" ${track === t.id ? "selected" : ""}>المسار ${t.number}: ${esc(t.title)}</option>`).join("")}</select>
      <select class="input" name="age" aria-label="العمر"><option value="all">كل الأعمار</option>
        <option value="6-9" ${age === "6-9" ? "selected" : ""}>6–9 سنوات</option><option value="10-13" ${age === "10-13" ? "selected" : ""}>10–13 سنة</option></select>
      <button class="btn btn-primary" type="submit">${icon("filter")} تصفية</button>
    </form>
    <div class="stack">${filtered.map(lessonRow).join("") || `<div class="alert info">${icon("info")}<span>لا حصص مطابقة، جرّب كلمات بحث أخرى.</span></div>`}</div>
  </section>`;
}

export function trackView(trackId) {
  const t = trackById(trackId);
  if (!t) return `${pageHero({ eyebrow: "تنبيه", title: "المسار غير موجود", text: "عد إلى خريطة المسارات لاختيار مسار صحيح.", actions: `<a class="btn btn-white" href="#/sessions">كل المسارات</a>` })}`;
  const ls = trackLessons(t.id);
  const done = trackDoneCount(t.id);
  const quiz = QUIZZES.find(q => q.id === t.quizId);
  const best = state.quizBest[t.quizId];
  return `${pageHero({
    eyebrow: `المسار ${t.number} · ${t.shortTitle}`, eyebrowTone: "teal",
    title: t.title, text: t.subtitle + " — " + t.description,
    actions: `<a class="btn btn-white" href="#/session/${ls.find(l => !state.progress[l.id])?.id || ls[0].id}">${icon("play")} ابدأ/تابع المسار</a>
              <a class="btn btn-glass" href="#/quiz/${quiz.id}">${icon("clipboard")} اختبار المسار</a>`
  })}
  <section class="section">
    <div class="card tinted" style="display:flex;align-items:center;gap:1.2rem;flex-wrap:wrap">
      ${ring(Math.round(done / ls.length * 100))}
      <div class="spacer"><h3 style="margin:0">تقدّم المسار: ${done} من ${ls.length} حصة</h3>
        <p class="muted small" style="margin:.2rem 0 0">${best ? `أفضل نتيجة في اختبار المسار: <strong>${best.percent}%</strong> · ${best.score}/${best.total}` : "لم تخض اختبار المسار بعد — أنهِ الحصص ثم اختبر إتقانك."}</p></div>
      <a class="btn btn-outline" href="#/quiz/${quiz.id}">افتح الاختبار</a>
    </div>
  </section>
  <div class="grid-2 section">
    <article class="card"><h3>${icon("target")} أهداف المسار</h3>
      <ul style="margin:0;padding-inline-start:1.3rem">${(t.objectives || []).map(o => `<li style="margin-block:.35rem">${esc(o)}</li>`).join("")}</ul></article>
    <article class="card"><h3>${icon("trophy")} التحدي الختامي</h3><p>${esc(t.capstone || "")}</p>
      <div class="row" style="margin-block-start:1rem"><span class="badge amber">وسام: ${esc(t.badge)}</span><span class="badge">${ls.length} حصة</span></div></article>
  </div>
  <section class="section reveal">
    <div class="section-head"><div><h2>حصص المسار</h2><p>تُفتح الحصص بالترتيب، ويمكن للمدرب التنقل بينها بحرية.</p></div></div>
    <div class="stack">${ls.map(lessonRow).join("")}</div>
  </section>`;
}

function stepContent(l, stepKey) {
  switch (stepKey) {
    case "open":
      return `<div class="stage-eyebrow">الخطوة 1 · افتتاحية الحصة</div>
        <h2>${esc(l.title)}</h2>
        <div class="row" style="margin-block-end:1.2rem">${lessonBadges(l)}</div>
        <div class="stage-body"><p><strong>هدف الحصة:</strong> ${esc(l.objective)}</p>
          <div class="script-block"><p style="font-size:var(--text-lg);margin:0">${icon("sparkles")} ${esc(l.hook)}</p></div>
          <p class="muted small" style="margin-block-start:1rem">${icon("info")} ابدأ بطرح السؤال الافتتاحي على الطفل وانتظر إجابته قبل الانتقال.</p></div>`;
    case "idea":
      return `<div class="stage-eyebrow">الخطوة 2 · الفكرة المحورية</div>
        <h2>${esc(l.keyIdea || l.objective)}</h2>
        <div class="stage-body">
          ${l.keyIdea ? `<div class="script-block"><p>${esc(l.keyIdea)}</p></div>` : ""}
          ${l.misconception ? `<div class="alert" style="margin-block-start:1rem">${icon("alert")}<div><strong>مفهوم خاطئ نصحّحه:</strong><br>${esc(l.misconception)}</div></div>` : ""}
        </div>`;
    case "script":
      return `<div class="stage-eyebrow">الخطوة 3 · سكربت إلقاء المدرب</div>
        <h2>ماذا تقول للطفل في هذه الحصة؟</h2>
        <div class="stage-body script-block">${(l.teacherScript || []).map(p => `<p>${esc(p)}</p>`).join("")}</div>`;
    case "example":
      return `<div class="stage-eyebrow">الخطوة 4 · المثال والتوضيح</div>
        <h2>قرّب الفكرة من عالم الطفل</h2>
        <div class="stage-body">
          <div class="script-block"><p><strong>التشبيه:</strong> ${esc(l.example)}</p></div>
          ${l.realExample ? `<p style="margin-block-start:1rem"><strong>🌍 من الواقع:</strong> ${esc(l.realExample)}</p>` : ""}
          ${l.ageAdaptation ? `<div class="grid-2" style="margin-block-start:1rem">
            <div class="card flat"><span class="badge age">6–9 سنوات</span><p style="margin-block-start:.5rem">${esc(l.ageAdaptation["6-9"])}</p></div>
            <div class="card flat"><span class="badge eleven">10–13 سنة</span><p style="margin-block-start:.5rem">${esc(l.ageAdaptation["10-13"])}</p></div>
          </div>` : ""}
        </div>`;
    case "activity":
      return `<div class="stage-eyebrow">الخطوة 5 · النشاط العملي</div>
        <h2>الطفل يطبّق بنفسه</h2>
        <div class="stage-body"><div class="script-block"><p style="font-size:var(--text-lg)">${icon("wand")} ${esc(l.activity)}</p></div>
          <p class="muted" style="margin-block-start:1rem">دور المدرب: رافق الطفل بالأسئلة ولا تُعطِ الحل جاهزًا. اطلب منه أن يشرح ما فعله بكلماته.</p></div>`;
    case "prompt":
      return `<div class="stage-eyebrow">الخطوة 6 · الأمر النصي الجاهز</div>
        <h2>نموذج تطبيق بإشراف المدرب</h2>
        <div class="alert info" style="margin-block-end:1rem">${icon("shield")}<span>يُستخدم هذا الأمر عبر حساب المدرب أو ولي الأمر فقط، دون إدخال أي بيانات شخصية للطفل.</span></div>
        <div class="prompt-block" id="promptText">${esc(l.promptExample)}<button class="btn btn-sm btn-glass copy-float" id="copyBtn" type="button">${icon("copy")} نسخ</button></div>
        <p class="muted small" style="margin-block-start:.8rem">جرّب الأمر ثم عدّل عنصرًا واحدًا في كل جولة وقارن النتيجة — هذه هي هندسة الأوامر بالتطبيق.</p>`;
    case "check":
      return `<div class="stage-eyebrow">الخطوة 7 · سؤال التحقق من الفهم</div>
        <h2>${esc(l.checkQuestion)}</h2>
        <div class="stage-body">
          <p class="muted">اسأل الطفل شفهيًا أولًا، ثم اضغط لعرض توجيه الإجابة:</p>
          <p><button class="btn btn-outline" id="revealAnswer" type="button">${icon("eye")} إظهار توجيه الإجابة</button></p>
          <div id="answerHint" class="script-block" hidden><p><strong>توجيه الإجابة:</strong> ${esc(l.keyIdea || l.objective)}</p>
            <p class="muted small">الهدف ليس حفظ العبارة، بل أن يشرح الطفل الفكرة بمثال من حياته.</p></div>
          <div class="row" style="margin-block-start:1.2rem"><span class="small muted">تقييم الفهم:</span>
            <button class="btn btn-sm btn-soft-teal" data-understanding="good" type="button">${icon("check")} فهم جيد</button>
            <button class="btn btn-sm btn-soft" data-understanding="review" type="button">${icon("refresh")} نحتاج مراجعة</button>
            <span id="understandingMsg" class="small muted"></span></div>
        </div>`;
    case "mission":
    default: {
      const idx = lessons.indexOf(l), prev = lessons[idx - 1], next = lessons[idx + 1];
      const quiz = QUIZZES.find(q => q.lessonId === l.id);
      return `<div class="stage-eyebrow">الخطوة 8 · المهمة والإنجاز</div>
        <h2>مهمة صغيرة بعد الحصة</h2>
        <div class="stage-body"><div class="script-block"><p style="font-size:var(--text-lg)">${icon("trophy")} ${esc(l.mission)}</p></div>
          <div class="card tinted" style="margin-block-start:1.2rem">
            <div class="row-between"><div><h3 style="margin:0">إتمام الحصة</h3><p class="muted small" style="margin:.2rem 0 0">يُحفظ الإنجاز في حساب الطفل ليتابع من حيث توقف.</p></div>
              <button class="btn ${state.progress[l.id] ? "btn-soft-teal" : "btn-primary"}" id="doneBtn" type="button">${state.progress[l.id] ? `${icon("check-circle")} منجزة — إلغاء` : `${icon("check")} تعليم كمنجزة`}</button></div>
            <div style="margin-block-start:1rem"><label class="field">ملاحظة المدرب / الطفل على الحصة
              <textarea id="sessionNote" placeholder="ماذا نجح؟ ما السؤال الذي بقي؟ ما خطوتك القادمة؟">${esc(state.notes[l.id] || "")}</textarea></label>
              <div class="row" style="margin-block-start:.5rem"><button class="btn btn-sm btn-outline" id="saveNoteBtn" type="button">${icon("check")} حفظ الملاحظة</button><span id="savedMsg" class="small muted"></span></div>
            </div>
          </div>
          ${quiz ? `<div class="alert info" style="margin-block-start:1rem">${icon("clipboard")}<div>وصلت إلى اختبار نهاية المسار! <a href="#/quiz/${quiz.id}"><strong>افتح ${esc(quiz.title)} ←</strong></a></div></div>` : ""}
          <div class="row" style="margin-block-start:1.4rem;justify-content:space-between">
            ${prev ? `<a class="btn btn-outline" href="#/session/${prev.id}">${icon("arrow-right")} السابق: ${esc(prev.title)}</a>` : "<span></span>"}
            ${next ? `<a class="btn btn-primary" href="#/session/${next.id}">التالي: ${esc(next.title)} ${icon("arrow-left")}</a>` : `<a class="btn btn-teal" href="#/quizzes">${icon("award")} انتقل إلى الاختبار الختامي</a>`}
          </div>
        </div>`;
    }
  }
}

export function sessionView(lessonId, params = new URLSearchParams()) {
  const l = lessonById(lessonId);
  if (!l) return `${pageHero({ eyebrow: "تنبيه", title: "الحصة غير موجودة", text: "تحقق من الرابط أو اختر حصة من خريطة المنهج.", actions: `<a class="btn btn-white" href="#/sessions">كل الحصص</a>` })}`;
  const step = Math.max(0, Math.min(SESSION_STEPS.length - 1, Number(params.get("step")) || 0));
  const t = trackById(l.track);
  state.presenter.active = params.get("present") === "1";
  state.presenter.lessonId = l.id;
  state.presenter.step = step;

  return `${state.presenter.active ? `<div class="presenter-hud">
      <div class="row"><span class="badge brand">وضع الإلقاء المباشر</span>
        <span>${esc(t.title)} · ${l.trackNumber}.${l.order} ${esc(l.title)}</span></div>
      <div class="row"><span class="presenter-timer" id="presenterTimer">00:00</span>
        <button class="btn btn-sm btn-glass" id="timerToggle" type="button">${icon("play")} ابدأ المؤقّت</button>
        <button class="btn btn-sm btn-glass" id="fullscreenBtn" type="button">${icon("expand")} ملء الشاشة</button>
        <a class="btn btn-sm btn-glass" href="#/session/${l.id}?step=${step}">${icon("x")} إنهاء الإلقاء</a></div>
    </div>` : `<div class="row-between" style="margin-block-end:1rem">
      <a class="btn btn-sm btn-outline" href="#/track/${l.track}">${icon("arrow-right")} ${esc(t.title)}</a>
      <div class="row"><span class="badge">${step + 1} من ${SESSION_STEPS.length}</span>
        <a class="btn btn-sm btn-dark" href="#/session/${l.id}?present=1&step=${step}">${icon("presentation")} وضع الإلقاء</a></div>
    </div>`}
  <div class="player-shell">
    <aside class="steps-rail" aria-label="خطوات الحصة">
      <h4>خطوات الحصة</h4>
      ${SESSION_STEPS.map((s, i) => `<button class="step-btn ${i === step ? "active" : ""} ${i < step ? "visited" : ""}" type="button" data-goto="${i}">
        <span class="step-n">${i + 1}</span><span>${esc(s.label)}</span></button>`).join("")}
    </aside>
    <div>
      <section class="session-stage" id="sessionStage">${stepContent(l, SESSION_STEPS[step].key)}</section>
      <div class="stage-nav no-print">
        <button class="btn btn-outline" id="stagePrev" type="button" ${step === 0 ? "disabled" : ""}>${icon("arrow-right")} السابق</button>
        <div class="stage-dots" aria-hidden="true">${SESSION_STEPS.map((_, i) => `<span class="${i === step ? "on" : ""}"></span>`).join("")}</div>
        <button class="btn btn-primary" id="stageNext" type="button" ${step === SESSION_STEPS.length - 1 ? "disabled" : ""}>التالي ${icon("arrow-left")}</button>
      </div>
      ${!state.presenter.active ? `<p class="tiny muted center" style="margin-block-start:.8rem">اختصارات لوحة المفاتيح في وضع الإلقاء: الأسهم للتنقل، وخروج من وضع الإلقاء بالزر أعلاه.</p>` : ""}
    </div>
  </div>`;
}

export function bindSessionView(lessonId) {
  const l = lessonById(lessonId);
  if (!l) return;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const current = () => Math.max(0, Math.min(SESSION_STEPS.length - 1, Number(params.get("step")) || 0));

  function go(step) {
    const clamped = Math.max(0, Math.min(SESSION_STEPS.length - 1, step));
    const present = state.presenter.active ? "&present=1" : "";
    location.hash = `#/session/${l.id}?step=${clamped}${present}`;
  }
  document.querySelectorAll("[data-goto]").forEach(btn =>
    btn.addEventListener("click", () => go(Number(btn.dataset.goto))));
  const prev = document.getElementById("stagePrev");
  const next = document.getElementById("stageNext");
  if (prev) prev.addEventListener("click", () => go(current() - 1));
  if (next) next.addEventListener("click", () => go(current() + 1));

  const copyBtn = document.getElementById("copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", () => copyText(l.promptExample, copyBtn));
  const reveal = document.getElementById("revealAnswer");
  if (reveal) reveal.addEventListener("click", () => {
    const box = document.getElementById("answerHint");
    box.hidden = !box.hidden;
    reveal.textContent = box.hidden ? "إظهار توجيه الإجابة" : "إخفاء توجيه الإجابة";
  });
  document.querySelectorAll("[data-understanding]").forEach(btn => btn.addEventListener("click", async () => {
    const val = btn.dataset.understanding === "good" ? "فهم جيد ✓" : "يحتاج مراجعة";
    const msg = document.getElementById("understandingMsg");
    if (msg) msg.textContent = val;
    try { await saveLessonNote(l.id, `${state.notes[l.id] ? state.notes[l.id] + "\n" : ""}[تقييم الفهم: ${val}]`); } catch { /* ignore */ }
  }));
  const doneBtn = document.getElementById("doneBtn");
  if (doneBtn) doneBtn.addEventListener("click", async () => {
    doneBtn.disabled = true;
    try {
      await setLessonComplete(l.id, !state.progress[l.id]);
      toast(state.progress[l.id] ? "أُعلّمت الحصة منجزة ✓" : "أُلغي إنجاز الحصة", "ok");
      const target = `#/session/${l.id}?step=${SESSION_STEPS.length - 1}`;
      if (location.hash === target) window.__roowadRender?.();
      else location.hash = target;
    } catch (e) { toast(e.message, "err"); doneBtn.disabled = false; }
  });
  const saveNoteBtn = document.getElementById("saveNoteBtn");
  if (saveNoteBtn) saveNoteBtn.addEventListener("click", async () => {
    const val = document.getElementById("sessionNote").value;
    try {
      await saveLessonNote(l.id, val);
      document.getElementById("savedMsg").textContent = "حُفظت ✓";
      toast("حُفظت الملاحظة", "ok");
    } catch (e) { document.getElementById("savedMsg").textContent = e.message; }
  });

  // Presenter mode tools
  if (state.presenter.active) {
    const timerEl = document.getElementById("presenterTimer");
    const toggle = document.getElementById("timerToggle");
    if (state.presenter.timer) { clearInterval(state.presenter.timer); state.presenter.timer = null; }
    const paint = () => {
      const s = state.presenter.seconds;
      timerEl.textContent = `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
    };
    paint();
    toggle.addEventListener("click", () => {
      if (state.presenter.timer) {
        clearInterval(state.presenter.timer); state.presenter.timer = null;
        toggle.innerHTML = `${icon("play")} متابعة المؤقّت`;
      } else {
        state.presenter.timer = setInterval(() => { state.presenter.seconds++; paint(); }, 1000);
        toggle.innerHTML = `${icon("pause")} إيقاف مؤقت`;
      }
    });
    const fs = document.getElementById("fullscreenBtn");
    if (fs) fs.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    });
  }
}
