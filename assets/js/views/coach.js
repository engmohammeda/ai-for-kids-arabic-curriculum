// قسم المدرب: الملف المهني، استوديو الإلقاء، لوحة الطلاب، وإدارة حساباتهم.
import { lessons, tracks } from "../data.js";
import { QUIZZES } from "../quiz-data.js";
import { DEFAULT_COACH } from "../content.js";
import { state, esc, api, fmtDate, fmtDateTime, doneCount, nextLesson, toast, logout } from "../state.js";
import { icon } from "../icons.js";
import { pageHero, modal, coachName, ring } from "../ui.js";

function coachProfile() {
  const c = state.coach || DEFAULT_COACH;
  return {
    ...DEFAULT_COACH,
    ...c,
    credentials: Array.isArray(c.credentials) && c.credentials.length ? c.credentials : DEFAULT_COACH.credentials,
    avatar: c.avatar || c.coachAvatar || ""
  };
}

export function coachStudioView() {
  const c = coachProfile();
  const next = nextLesson();
  const isTeacher = state.user?.role === "teacher";
  const passed = Object.values(state.quizBest).filter(b => (b.percent ?? 0) >= 70).length;

  return `${pageHero({
    eyebrow: "قسم المدرب", eyebrowTone: "",
    title: "إلقاءٌ منظّم... لا مجرد شاشة دروس",
    text: "هنا يقود المدرب الحصة خطوةً بخطوة، ويُدير ملفه المهني وطلابه ونتائجهم من مكان واحد.",
    actions: `<a class="btn btn-white" href="#/session/${next?.id || "t1-l01"}?present=1">${icon("presentation")} ابدأ وضع الإلقاء</a>
              <a class="btn btn-glass" href="#/sessions">${icon("book")} خريطة الحصص</a>`
  })}
  <section class="section reveal">
    <div class="coach-hero">
      ${c.avatar
        ? `<img class="coach-portrait" src="${esc(c.avatar)}" alt="صورة المدرب">`
        : `<img class="coach-portrait" src="assets/images/coach-studio.webp" alt="صورة تمثيلية لاستوديو المدرب">`}
      <div>
        <span class="eyebrow">${icon("award")} المدرب المشرف للمنصة</span>
        <h1>${esc(c.displayName)}</h1>
        <p class="role-line">${esc(c.headline)}</p>
        <p>${esc(c.bio)}</p>
        <div class="cred-list">${c.credentials.map(x => `<span>${icon("check")} ${esc(x)}</span>`).join("")}</div>
        <div class="row" style="margin-block-start:1.3rem">
          ${isTeacher ? `<button class="btn btn-white btn-sm" id="editCoachBtn" type="button">${icon("edit")} تعديل الملف المهني</button>
                         <a class="btn btn-glass btn-sm" href="#/dashboard">${icon("users")} لوحة الطلاب</a>`
                       : state.needsSetup ? `<a class="btn btn-white btn-sm" href="#/setup">${icon("presentation")} أنشئ حساب المدرب</a>`
                       : `<a class="btn btn-glass btn-sm" href="#/login">${icon("login")} دخول المدرب</a>`}
        </div>
      </div>
    </div>
    <p class="tiny muted" style="margin-block-start:.6rem">${icon("info")} الصورة أعلاه تمثيلية لاستوديو المدرب؛ لاستبدالها بصورتك الشخصية ضع ملفًا في المسار <code>assets/images/coach-studio.webp</code> مع الحفاظ على التكوين نفسه.</p>
  </section>

  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow teal">${icon("presentation")} استوديو الإلقاء</span><h2>أطلق حصتك باحترافية</h2>
      <p>وضع الإلقاء يوفّر شاشة عرض كبيرة بخط واضح، خطوات مرتّبة، ومؤقّتًا للجلسة، مع تنقّل بالأسهم.</p></div></div>
    <div class="grid-3">
      <article class="card hover">
        <span class="stat-icon" style="background:var(--brand-soft);color:var(--brand)">${icon("play")}</span>
        <h3 style="margin-block-start:.8rem">جلسة الإلقاء المباشرة</h3>
        <p class="muted small">اختر الحصة وابدأ بوضع العرض المليء بالشاشة، مع سكربت الإلقاء أمامك خطوةً بخطوة.</p>
        <label class="field small">الحصة
          <select id="presentLessonSelect">${lessons.map(l => `<option value="${l.id}" ${next?.id === l.id ? "selected" : ""}>${l.trackNumber}.${l.order} — ${esc(l.title)}</option>`).join("")}</select></label>
        <div class="row" style="margin-block-start:.8rem"><button class="btn btn-primary btn-sm" id="launchPresentBtn" type="button">${icon("expand")} إطلاق وضع الإلقاء</button></div>
      </article>
      <article class="card hover">
        <span class="stat-icon" style="background:var(--teal-soft);color:var(--teal-deep)">${icon("compass")}</span>
        <h3 style="margin-block-start:.8rem">منهجية الإلقاء في خمس خطوات</h3>
        <ol class="small muted" style="margin:0;padding-inline-start:1.3rem;line-height:2">
          <li>سؤال افتتاحي يوقظ الفضول</li><li>فكرة محورية واحدة واضحة</li>
          <li>تشبيه من عالم الطفل + تصحيح مفهوم خاطئ</li><li>نشاط عملي بيد الطفل</li><li>سؤال تحقق ومهمة قصيرة</li>
        </ol>
        <a class="btn btn-outline btn-sm" style="margin-block-start:.8rem" href="#/session/t1-l01">جرّب نموذجًا ${icon("arrow-left")}</a>
      </article>
      <article class="card hover">
        <span class="stat-icon" style="background:var(--amber-soft);color:#B97300">${icon("chart")}</span>
        <h3 style="margin-block-start:.8rem">نظرة سريعة على التقدّم</h3>
        <div class="stack small" style="margin-block-start:.6rem">
          <div class="row-between"><span class="muted">الحصص المنجزة</span><strong>${doneCount()} / ${lessons.length}</strong></div>
          <div class="row-between"><span class="muted">الاختبارات المتقنة</span><strong>${passed} / ${QUIZZES.length}</strong></div>
          <div class="row-between"><span class="muted">المسارات</span><strong>${tracks.length}</strong></div>
        </div>
        <div class="progress-track" style="margin-block-start:.9rem"><div class="progress-fill" style="width:${Math.round(doneCount() / lessons.length * 100)}%"></div></div>
        <a class="btn btn-outline btn-sm" style="margin-block-start:.8rem" href="#/quizzes">مركز الاختبارات ${icon("arrow-left")}</a>
      </article>
    </div>
  </section>

  <section class="section reveal">
    <div class="alert info">${icon("shield")}<div><strong>دور المدرب في المنصة:</strong> أنت من يفتح الحصة ويشرحها ويوجّه تجربة الطفل ويتابع فهمه، والمنصة توفّر لك السكربت والأدوات والتوثيق والاختبارات — لا تُغني عنك، بل تُبرز احترافيتك.</div></div>
  </section>`;
}

export function bindCoachStudio() {
  const launch = document.getElementById("launchPresentBtn");
  if (launch) launch.addEventListener("click", () => {
    const id = document.getElementById("presentLessonSelect").value;
    location.hash = `#/session/${id}?present=1`;
  });
  const edit = document.getElementById("editCoachBtn");
  if (edit) edit.addEventListener("click", () => openCoachProfileModal());
}

function openCoachProfileModal() {
  const c = coachProfile();
  const { root, close } = modal(`<h3>${icon("edit")} تعديل الملف المهني للمدرب</h3>
    <p class="muted small">يظهر هذا الملف للطفل وولي الأمر في قسم المدرب والرئيسية.</p>
    <form id="coachForm" class="auth-form">
      <label class="field">اسم المدرب<input name="displayName" required minlength="2" maxlength="60" value="${esc(c.displayName)}"></label>
      <label class="field">العنوان المهني<input name="headline" maxlength="140" value="${esc(c.headline)}"></label>
      <label class="field">نبذة قصيرة<textarea name="bio" maxlength="1000">${esc(c.bio)}</textarea></label>
      <label class="field">نقاط الاعتماد (سطر لكل نقطة، 6 كحد أقصى)<textarea name="credentials">${esc((c.credentials || []).join("\n"))}</textarea></label>
      <label class="field">صورتك الشخصية
        <input type="file" name="avatar" accept="image/png,image/jpeg,image/webp" id="avatarInput">
        <span class="tiny muted">صورة مربّعة مفضّلة، تُصغَّر تلقائيًا إلى 320 بكسل ولا تتجاوز 220 كيلوبايت. تُخزَّن داخل المنصة فقط.</span>
      </label>
      <div id="avatarPreview" class="avatar-preview"></div>
      <p class="form-error" id="coachErr" role="alert"></p>
      <div class="row"><button class="btn btn-primary" type="submit">${icon("check")} حفظ الملف</button>
        <button class="btn btn-outline" type="button" id="cancelCoach">إلغاء</button></div>
    </form>`);
  root.querySelector("#cancelCoach").addEventListener("click", close);

  // معاينة الصورة وتصغيرها في المتصفح قبل إرسالها
  const preview = root.querySelector("#avatarPreview");
  const fileInput = root.querySelector("#avatarInput");
  let avatarData = "";
  const paint = (src) => {
    preview.innerHTML = src
      ? `<img src="${src}" alt="معاينة صورة المدرب" class="avatar-preview-img">
         <button type="button" class="btn btn-outline btn-sm" id="avatarClear">${icon("trash")} إزالة الصورة</button>`
      : `<span class="tiny muted">لم تُختر صورة بعد.</span>`;
    const clear = preview.querySelector("#avatarClear");
    if (clear) clear.addEventListener("click", () => {
      avatarData = ""; fileInput.value = ""; paint("");
    });
  };
  paint(c.avatar || "");
  fileInput.addEventListener("change", async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      root.querySelector("#coachErr").textContent = "اختر صورة بصيغة PNG أو JPG أو WebP.";
      return;
    }
    try {
      avatarData = await shrinkImage(file, 320, 200 * 1024);
      paint(avatarData);
      root.querySelector("#coachErr").textContent = "";
    } catch (err) {
      root.querySelector("#coachErr").textContent = err.message || "تعذّرت معالجة الصورة.";
    }
  });

  root.querySelector("#coachForm").addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const credentials = String(fd.get("credentials") || "").split("\n").map(s => s.trim()).filter(Boolean);
    try {
      const payload = {
        displayName: fd.get("displayName"), headline: fd.get("headline"),
        bio: fd.get("bio"), credentials
      };
      if (avatarData !== "") payload.avatar = avatarData;
      const data = await api("/api/coach", { method: "PATCH", body: JSON.stringify(payload) });
      state.coach = {
        configured: true, ...data.coach,
        headline: data.coach.coachHeadline, bio: data.coach.coachBio, credentials,
        avatar: data.coach.coachAvatar ?? avatarData
      };
      state.user = { ...state.user, displayName: data.coach.displayName };
      close();
      toast("حُفظ ملف المدرب ✓", "ok");
      window.__roowadRender?.();
    } catch (err) { root.querySelector("#coachErr").textContent = err.message; }
  });
}

// تصغير الصورة في المتصفح قبل الرفع: مربّعة، حافة 320 بكسل، JPEG/WebP بضغط معقول.
function shrinkImage(file, maxSize, maxBytes) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذّرت قراءة الملف."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("ملف الصورة غير صالح."));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        const sx = (img.width - side) / 2;
        const sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        const isPng = file.type === "image/png";
        let out = canvas.toDataURL(isPng ? "image/png" : "image/jpeg", 0.86);
        // إن تجاوز الحجم، أعد الضغط بجودة أقل (ما لم تكن PNG بلا قابلية ضغط).
        if (!isPng) {
          let quality = 0.86;
          while (out.length * 0.75 > maxBytes && quality > 0.4) {
            quality -= 0.12;
            out = canvas.toDataURL("image/jpeg", quality);
          }
        }
        if (out.length * 0.75 > maxBytes) {
          reject(new Error("حجم الصورة كبير جدًا. اختر صورة أصغر."));
          return;
        }
        resolve(out);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function loginView() {
  if (state.user) return `<section class="card auth-card center"><h1>أنت مسجّل الدخول</h1>
    <p class="muted">مرحبًا ${esc(state.user.displayName)} (${state.user.role === "teacher" ? "مدرب" : "طالب"}).</p>
    <a class="btn btn-primary" href="${state.user.role === "teacher" ? "#/dashboard" : "#/home"}">الانتقال إلى منصتك</a></section>`;
  return `${pageHero({ eyebrow: "دخول المنصة", title: "مرحبًا بعودتك", text: "سجّل الدخول لمتابعة الحصص والاختبارات وملاحظات المدرب." })}
  <section class="card auth-card">
    <form id="loginForm" class="auth-form">
      <label class="field">اسم المستخدم<input name="username" autocomplete="username" required dir="ltr" placeholder="username"></label>
      <label class="field">كلمة المرور<input name="password" type="password" autocomplete="current-password" required></label>
      <p class="form-error" id="formError" role="alert"></p>
      <button class="btn btn-primary" type="submit">${icon("login")} تسجيل الدخول</button>
    </form>
    ${state.needsSetup ? `<p class="small center" style="margin-block-start:1rem">أول مرة هنا؟ <a href="#/setup">أنشئ حساب المدرب</a></p>` : ""}
    <p class="tiny muted center" style="margin-block-start:1rem">نسيت كلمة المرور؟ اطلب من المدرب إعادة تعيينها من لوحته.</p>
  </section>`;
}

export function setupView() {
  if (!state.dbConfigured) return `<section class="card auth-card"><h2>قاعدة البيانات غير مربوطة</h2>
    <p class="muted">اربط Neon Postgres من إعدادات النشر حتى يعمل متغير <code>DATABASE_URL</code>، ثم أعد النشر لإنشاء حساب المدرب.</p></section>`;
  if (!state.needsSetup) return `<section class="card auth-card"><h2>الإعداد الأولي مغلق</h2>
    <p class="muted">حساب المدرب موجود بالفعل. <a href="#/login">سجّل الدخول</a>.</p></section>`;
  return `${pageHero({ eyebrow: "الإعداد الأول", title: "أنشئ حساب المدرب", text: "خطوة واحدة لمرة واحدة؛ اختر اسم مستخدم وكلمة مرور قوية واحفظهما عندك." })}
  <section class="card auth-card">
    <form id="setupForm" class="auth-form">
      <label class="field">اسم المدرب<input name="displayName" autocomplete="name" required minlength="2" placeholder="مثال: الأستاذ محمد"></label>
      <label class="field">اسم المستخدم<input name="username" autocomplete="username" required dir="ltr" placeholder="coach"></label>
      <label class="field">كلمة المرور (8 أحرف على الأقل)<input name="password" type="password" autocomplete="new-password" required minlength="8"></label>
      <p class="form-error" id="formError" role="alert"></p>
      <button class="btn btn-primary" type="submit">${icon("check-circle")} إنشاء الحساب والدخول</button>
    </form>
    <p class="tiny muted center" style="margin-block-start:1rem">بعد إنشاء الحساب تُغلق هذه الصفحة نهائيًا، وتبدأ من لوحتك بإنشاء حسابات الطلاب.</p>
  </section>`;
}

export function dashboardView() {
  if (!state.user) return loginView();
  if (state.user.role !== "teacher") return `${pageHero({ eyebrow: "صلاحيات", title: "لوحة المدرب", text: "هذه اللوحة مخصّصة لحساب المدرب فقط." })}
    <section class="section"><a class="btn btn-primary" href="#/home">العودة إلى متابعتي</a></section>`;
  return `${pageHero({
    eyebrow: "لوحة المدرب", eyebrowTone: "teal",
    title: "إدارة الطلاب ومتابعة الرحلة",
    text: "أنشئ حسابًا لكل طالب، وتابع حصصه ونتائج اختباراته وملاحظاتك عنه من مكان واحد.",
    actions: `<a class="btn btn-glass" href="#/coach">${icon("presentation")} استوديو الإلقاء</a>`
  })}
  <section class="section">
    <div class="card"><h2>${icon("plus")} إنشاء حساب طالب</h2>
      <form id="createStudentForm" class="auth-form form-grid">
        <label class="field">اسم الطالب<input name="displayName" required minlength="2" placeholder="الاسم الأول يكفي"></label>
        <label class="field">اسم المستخدم<input name="username" required dir="ltr" placeholder="student1"></label>
        <label class="field">كلمة المرور<input name="password" required minlength="8" placeholder="8 أحرف على الأقل"></label>
        <label class="field">العمر<input name="age" type="number" min="4" max="18" required placeholder="11"></label>
        <p class="form-error" id="formError" role="alert" style="grid-column:1/-1"></p>
        <button class="btn btn-primary" type="submit">${icon("check")} إنشاء الحساب</button>
      </form>
      <p class="tiny muted" style="margin-block-start:.8rem">${icon("lock")} لا تجمع بيانات شخصية زائدة عن الاسم والعمر. سجّل كلمة المرور عندك وسلّمها للطالب وولي أمره.</p>
    </div>
  </section>
  <section class="section">
    <div class="section-head"><div><h2>طلابي</h2><p>تحديث مباشر لتقدّم كل طالب ونتائج اختباراته.</p></div>
      <button class="btn btn-outline btn-sm" id="refreshStudentsBtn" type="button">${icon("refresh")} تحديث</button></div>
    <div id="studentsBody"><p class="muted">جارٍ تحميل الطلاب…</p></div>
  </section>`;
}

export async function loadStudents() {
  const body = document.getElementById("studentsBody");
  if (!body) return;
  try {
    const { students } = await api("/api/students");
    if (!document.getElementById("studentsBody")) return;
    state.students = students;
    if (!students.length) {
      body.innerHTML = `<div class="alert info">${icon("info")}<span>لا طلاب بعد. أنشئ أول حساب طالب من النموذج أعلاه.</span></div>`;
      return;
    }
    body.innerHTML = `<div class="grid">${students.map(s => {
      const next = s.nextLessonId ? lessons.find(l => l.id === s.nextLessonId) : null;
      const avg = Math.round(Object.values(s.quizBest || {}).reduce((a, b) => a + b.percent, 0) / Math.max(1, Object.values(s.quizBest || {}).length));
      return `<article class="card hover">
        <div class="row-between"><h3 style="margin:0">${esc(s.displayName)}</h3><span class="badge age">${s.age} سنة</span></div>
        <p class="tiny muted" dir="ltr" style="margin:.2rem 0 .8rem">@${esc(s.username)}</p>
        <div class="progress-meta"><span>تقدّم الحصص</span><strong>${s.percent}%</strong></div>
        <div class="progress-track"><div class="progress-fill" style="width:${s.percent}%"></div></div>
        <p class="small" style="margin-block:.8rem">${s.completedCount} من ${s.totalLessons} حصة · ${s.quizzesPassed} اختبارات متقنة
          ${Object.keys(s.quizBest || {}).length ? `· متوسط الاختبارات ${avg}%` : ""}</p>
        <p class="small muted">الدرس التالي: ${next ? `<strong>${next.trackNumber}.${next.order} ${esc(next.title)}</strong>` : "🎉 أكمل كل الحصص"}</p>
        <p class="tiny muted">آخر نشاط: ${fmtDate(s.lastActivityAt)}</p>
        <a class="btn btn-primary btn-sm" href="#/student/${s.id}">${icon("eye")} ملف الطالب والملاحظات</a>
      </article>`;
    }).join("")}</div>`;
  } catch (e) {
    if (document.getElementById("studentsBody")) body.innerHTML = `<div class="alert danger">${icon("alert")}<span>${esc(e.message)}</span></div>`;
  }
}

export function studentShellView(id) {
  if (!state.user) return loginView();
  if (state.user.role !== "teacher") return `${pageHero({ eyebrow: "صلاحيات", title: "غير متاح", text: "هذه الصفحة للمدرب فقط." })}`;
  return `<div class="row" style="margin-block-end:1rem"><a class="btn btn-outline btn-sm" href="#/dashboard">${icon("arrow-right")} كل الطلاب</a></div>
    <div id="studentBody"><p class="muted">جارٍ تحميل ملف الطالب…</p></div>`;
}

export async function loadStudent(id) {
  const body = document.getElementById("studentBody");
  if (!body) return;
  try {
    const { student: s, lessons: rows, quizAttempts } = await api(`/api/students?id=${encodeURIComponent(id)}`);
    if (!document.getElementById("studentBody")) return;
    const next = s.nextLessonId ? lessons.find(l => l.id === s.nextLessonId) : null;
    const done = rows.filter(r => r.completed);
    body.innerHTML = `${pageHero({
      eyebrow: "ملف الطالب", eyebrowTone: "teal",
      title: s.displayName,
      text: `العمر ${s.age} سنة · اسم المستخدم ${s.username} · آخر نشاط ${fmtDate(s.lastActivityAt)}`,
      actions: next ? `<a class="btn btn-white" href="#/session/${next.id}">${icon("play")} الدرس التالي: ${esc(next.title)}</a>` : ""
    })}
    <section class="section">
      <div class="kpi-grid">
        <div class="kpi"><div class="kpi-val">${s.percent}%</div><div class="kpi-label">تقدّم الحصص (${s.completedCount}/${s.totalLessons})</div></div>
        <div class="kpi"><div class="kpi-val">${s.quizzesPassed}</div><div class="kpi-label">اختبارات متقنة</div></div>
        <div class="kpi"><div class="kpi-val">${quizAttempts?.length || 0}</div><div class="kpi-label">محاولات اختبار</div></div>
      </div>
    </section>
    <div class="grid-2 section">
      <section class="card"><h2>${icon("clipboard")} نتائج الاختبارات</h2>
        ${Object.keys(s.quizBest || {}).length ? `<div class="stack">${Object.entries(s.quizBest).map(([qid, b]) => {
          const q = QUIZZES.find(x => x.id === qid);
          return `<div class="row-between"><span>${esc(q?.title || qid)}</span><span class="badge ${b.percent >= 70 ? "success" : "coral"}">${b.percent}% (${b.score}/${b.total})</span></div>`;
        }).join("")}</div>` : `<p class="muted small">لم يخض الطفل أي اختبار بعد.</p>`}
      </section>
      <section class="card"><h2>${icon("edit")} ملاحظات المدرب عن الطالب</h2>
        <label class="field"><textarea id="teacherNote" placeholder="نقاط القوة، ما يحتاج دعمًا، خطة الجلسة القادمة…">${esc(s.teacherNote || "")}</textarea></label>
        <div class="row" style="margin-block-start:.6rem"><button class="btn btn-primary btn-sm" id="saveTeacherNote" type="button">${icon("check")} حفظ الملاحظة</button><span id="teacherNoteMsg" class="small muted"></span></div>
      </section>
    </div>
    <section class="section"><div class="section-head"><div><h2>الحصص المنجزة وملاحظات الطالب</h2></div></div>
      ${done.length ? `<div class="stack">${done.map(r => {
        const l = lessons.find(x => x.id === r.lessonId);
        return l ? `<article class="lesson-row done"><span class="num">✓</span><span class="lesson-main">
          <strong><a href="#/session/${l.id}">${l.trackNumber}.${l.order} ${esc(l.title)}</a></strong>
          <small>${fmtDateTime(r.updatedAt)}${r.note ? " · " + esc(r.note) : ""}</small></span></article>` : "";
      }).join("")}</div>` : `<div class="alert info">${icon("info")}<span>لم ينجز أي حصة بعد.</span></div>`}
    </section>
    <section class="card danger-zone section" style="border-color:#F7C6C6"><h2>${icon("settings")} إدارة الحساب</h2>
      <form id="resetPwForm" class="stack" style="max-width:420px">
        <label class="field">كلمة مرور جديدة للطالب<input name="password" required minlength="8" placeholder="8 أحرف على الأقل، وسجّلها عندك"></label>
        <p class="form-error" id="resetError" role="alert"></p>
        <button class="btn btn-outline" type="submit">إعادة تعيين كلمة المرور</button>
      </form>
      <hr><button class="btn btn-danger btn-sm" id="deleteStudent" type="button">${icon("trash")} حذف حساب الطالب وتقدّمه نهائيًا</button>
    </section>`;

    body.querySelector("#saveTeacherNote").addEventListener("click", async () => {
      try {
        await api(`/api/students?id=${id}`, { method: "PATCH", body: JSON.stringify({ action: "teacherNote", note: body.querySelector("#teacherNote").value }) });
        body.querySelector("#teacherNoteMsg").textContent = "حُفظت ✓";
        toast("حُفظت ملاحظة المدرب", "ok");
      } catch (e) { body.querySelector("#teacherNoteMsg").textContent = e.message; }
    });
    body.querySelector("#resetPwForm").addEventListener("submit", async e => {
      e.preventDefault();
      try {
        await api(`/api/students?id=${id}`, { method: "PATCH", body: JSON.stringify({ action: "resetPassword", password: new FormData(e.target).get("password") }) });
        e.target.reset();
        body.querySelector("#resetError").textContent = "✅ عُيّنت كلمة المرور الجديدة وسُجّل خروج الطالب من أجهزته.";
      } catch (err) { body.querySelector("#resetError").textContent = err.message; }
    });
    body.querySelector("#deleteStudent").addEventListener("click", async () => {
      if (!confirm(`حذف حساب ${s.displayName} وتقدّمه وملاحظاته نهائيًا؟ لا يمكن التراجع.`)) return;
      try { await api(`/api/students?id=${id}`, { method: "DELETE" }); location.hash = "#/dashboard"; }
      catch (e) { toast(e.message, "err"); }
    });
  } catch (e) {
    if (document.getElementById("studentBody")) body.innerHTML = `<div class="alert danger">${icon("alert")}<span>${esc(e.message)}</span></div>`;
  }
}

export async function handleAuthForm(which, form) {
  const fd = new FormData(form);
  try {
    let data;
    if (which === "login") {
      data = await api("/api/auth", { method: "POST", body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }) });
    } else {
      data = await api("/api/setup", { method: "POST", body: JSON.stringify({ displayName: fd.get("displayName"), username: fd.get("username"), password: fd.get("password") }) });
    }
    state.user = data.user;
    state.needsSetup = false;
    try {
      const c = await api("/api/coach");
      state.coach = c.coach;
      const { progress, notes } = await api("/api/progress");
      state.progress = progress || {};
      state.notes = notes || {};
      const q = await api("/api/quiz");
      state.quizBest = q.best || {};
      state.quizAttempts = q.attempts || [];
    } catch { /* ignore */ }
    toast(`أهلًا ${data.user.displayName} 👋`, "ok");
    location.hash = "#/dashboard";
  } catch (err) {
    const el = document.getElementById("formError");
    if (el) el.textContent = err.message;
  }
}
