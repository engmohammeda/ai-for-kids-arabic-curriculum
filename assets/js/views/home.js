// الرئيسية — واجهة الأكاديمية: هوية المدرب، الركائز الثلاث، والمسارات.
import { tracks, lessons } from "../data.js";
import { state, esc, doneCount, percentDone, nextLesson, trackDoneCount } from "../state.js";
import { DEFAULT_COACH } from "../content.js";
import { icon } from "../icons.js";
import { ring, coachName } from "../ui.js";

function continuePanel() {
  if (!state.authChecked) return `<div class="alert info">${icon("info")}<span>جارٍ تحميل حالة حسابك…</span></div>`;
  if (!state.dbConfigured) return `<div class="alert info">${icon("info")}<span>تتصفح الآن وضع التصفح: تقدّمك ونتائجك تُحفظ في هذا المتصفح. لربط الحسابات والتقدم السحابي، اربط قاعدة البيانات في إعدادات النشر.</span></div>`;
  if (state.needsSetup && !state.user) return `<section class="continue-panel brand-tint">
    <img class="mascot" src="assets/images/mascot-roowad.webp" alt="روبوت رُوّاد">
    <div class="spacer"><h3>أهلًا بك في أكاديمية رُوّاد</h3>
      <p>أنشئ حساب المدرب مرة واحدة، ثم أنشئ حسابًا لكل طالب لمتابعة دروسه واختباراته ومشاريعه باحترافية.</p></div>
    <a class="btn btn-primary" href="#/setup">${icon("presentation")} إنشاء حساب المدرب</a></section>`;
  if (!state.user) return `<section class="continue-panel brand-tint">
    <img class="mascot" src="assets/images/mascot-roowad.webp" alt="روبوت رُوّاد">
    <div class="spacer"><h3>سجّل الدخول لمتابعة رحلة الطفل</h3>
      <p>تُحفظ الحصص المنجزة ونتائج الاختبارات وملاحظات المدرب في حسابك، ليكمل الطفل من أي جهاز.</p></div>
    <a class="btn btn-primary" href="#/login">${icon("login")} تسجيل الدخول</a></section>`;
  if (state.user.role === "teacher") return `<section class="continue-panel brand-tint">
    <img class="mascot" src="assets/images/mascot-roowad.webp" alt="روبوت رُوّاد">
    <div class="spacer"><h3>مرحبًا ${esc(state.user.displayName)}، منصّة المدرب جاهزة</h3>
      <p>ابدأ جلسة إلقاء، أو تابع طلابك ونتائج اختباراتهم وملاحظاتك عن كل واحد منهم.</p></div>
    <a class="btn btn-primary" href="#/dashboard">${icon("users")} لوحة الطلاب</a>
    <a class="btn btn-outline" href="#/coach">استوديو المدرب</a></section>`;
  const next = nextLesson();
  return `<section class="continue-panel">
    <img class="mascot" src="assets/images/mascot-roowad.webp" alt="روبوت رُوّاد">
    <div class="spacer"><h3>أهلًا ${esc(state.user.displayName)}، تابع من حيث توقفت</h3>
      <p>${next ? `أنجزت ${doneCount()} من ${lessons.length} حصة · حصتك التالية: <strong>${next.trackNumber}.${next.order} ${esc(next.title)}</strong>` : "أكملت الحصص الخمسين! حان وقت الاختبار الختامي وعرض المشروع."}</p></div>
    ${next ? `<a class="btn btn-teal" href="#/session/${next.id}">${icon("play")} ابدأ الحصة التالية</a>` : `<a class="btn btn-teal" href="#/quizzes">الاختبار الختامي</a>`}
  </section>`;
}

export function homeView() {
  const c = state.coach || DEFAULT_COACH;
  const credentials = Array.isArray(c.credentials) && c.credentials.length ? c.credentials : DEFAULT_COACH.credentials;
  const coachAvatar = c.avatar || c.coachAvatar || "";
  return `
  <section class="home-hero reveal in">
    <div class="home-hero-copy">
      <span class="eyebrow" style="background:rgba(255,255,255,.14);color:#fff;border:1px solid rgba(255,255,255,.22)">${icon("sparkles")} أكاديمية يقودها المدرب · للأطفال 6–13 سنة</span>
      <h1>علّم طفلك الذكاء الاصطناعي…<br><em>ليقود الأدوات، لا لتقوده</em></h1>
      <p>منصة تعليمية متكاملة من إشراف <strong>${esc(coachName())}</strong>: أربعة مسارات متدرجة، خمسون حصة بإلقاء منظّم، اختبارات إتقان تُصحَّح بدقة، ومشروع ختامي يصنعه الطفل بثقة وأمان.</p>
      <div class="cta">
        <a class="btn btn-white btn-lg" href="#/sessions">${icon("book")} تصفّح الحصص</a>
        <a class="btn btn-glass btn-lg" href="#/coach">${icon("presentation")} تعرّف على المدرب</a>
        <a class="btn btn-glass btn-lg" href="#/quizzes">${icon("clipboard")} الاختبارات</a>
      </div>
      <div class="trust-strip">
        <span>${icon("shield")} إشراف بالغ كامل</span>
        <span>${icon("lock")} خصوصية الأطفال أولًا</span>
        <span>${icon("award")} محتوى أصلي غير منسوخ</span>
        <span>${icon("target")} تعلّم بالممارسة لا بالحفظ</span>
      </div>
    </div>
    <div class="home-hero-art">
      <img src="assets/images/hero-academy.webp" alt="المدرب يقود طفلين وروبوتًا تعليميًا في حصة ذكاء اصطناعي" loading="eager">
      <div class="float-chip one"><span>${icon("layers")}</span><span><strong>4 مسارات</strong>من الفهم إلى الإبداع</span></div>
      <div class="float-chip two"><span>${icon("award")}</span><span><strong>50 حصة</strong>بإلقاء المدرب</span></div>
    </div>
  </section>

  <section class="stat-strip section" aria-label="أرقام المنصة">
    <div class="stat-card"><span class="stat-icon" style="background:var(--brand-soft);color:var(--brand)">${icon("layers")}</span><div><b>4</b><span>مسارات متدرجة</span></div></div>
    <div class="stat-card"><span class="stat-icon" style="background:var(--teal-soft);color:var(--teal-deep)">${icon("book")}</span><div><b>50</b><span>حصة بسكربت إلقاء</span></div></div>
    <div class="stat-card"><span class="stat-icon" style="background:var(--amber-soft);color:#B97300">${icon("clipboard")}</span><div><b>5</b><span>اختبارات إتقان</span></div></div>
    <div class="stat-card"><span class="stat-icon" style="background:var(--coral-soft);color:var(--coral)">${icon("users")}</span><div><b>6–13</b><span>الفئة العمرية</span></div></div>
  </section>

  <section class="section">${continuePanel()}</section>

  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow teal">${icon("presentation")} من يقف أمامك؟</span><h2>مدرّب يرافق الطفل خطوةً بخطوة</h2>
      <p>ليس موقع دروس جاهزة، بل تجربة تعليمية يُديرها معلّم واضح المنهج، يشرح ويُشرف ويتابع التقدّم.</p></div>
      <a class="btn btn-outline" href="#/coach">ملف المدرب الكامل ${icon("arrow-left")}</a></div>
    <div class="grid-2" style="align-items:stretch">
      <article class="card hover" style="padding:0;overflow:hidden;position:relative">
        <img src="assets/images/coach-studio.webp" alt="استوديو المدرب" style="width:100%;height:290px;object-fit:cover;object-position:top">
        ${coachAvatar ? `<img src="${esc(coachAvatar)}" alt="${esc(coachName())}" class="coach-badge-img">` : ""}
      </article>
      <article class="card hover" style="display:flex;flex-direction:column;justify-content:center">
        <span class="eyebrow">${icon("award")} قيادة تعليمية واعية</span>
        <h2 style="margin-block-start:.7rem">${esc(coachName())}</h2>
        <p class="muted" style="font-weight:600;color:var(--brand-deep)">${esc(c.headline || DEFAULT_COACH.headline)}</p>
        <p>${esc(c.bio || DEFAULT_COACH.bio)}</p>
        <div class="cred-list" style="margin-block:.8rem">${credentials.map(x => `<span class="badge brand">${icon("check")} ${esc(x)}</span>`).join("")}</div>
        <div class="row" style="margin-block-start:.5rem">
          <a class="btn btn-primary" href="#/coach">${icon("presentation")} ادخل قسم المدرب</a>
          <a class="btn btn-outline" href="#/safety">${icon("shield")} التزامنا بالسلامة</a>
        </div>
      </article>
    </div>
  </section>

  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow amber">${icon("compass")} بنية المنصة</span><h2>ثلاثة أقسام متكاملة... رحلة واحدة</h2>
      <p>من الإلقاء المنظّم، إلى الممارسة في الحصة، إلى قياس الإتقان والشهادة.</p></div></div>
    <div class="grid-3">
      <a class="card hover" href="#/coach" style="display:block;color:inherit">
        <span class="stat-icon" style="background:var(--brand-soft);color:var(--brand);margin-bottom:.9rem">${icon("presentation", "lg")}</span>
        <h3>قسم المدرب</h3><p class="muted">ملف المدرب، لوحة الإلقاء المباشرة بمؤقّت وخطوات منظّمة، وإدارة الطلاب وملاحظاتهم ونتائجهم.</p>
        <span class="badge brand">وضع الإلقاء · لوحة الطلاب ${icon("arrow-left")}</span>
      </a>
      <a class="card hover" href="#/sessions" style="display:block;color:inherit">
        <span class="stat-icon" style="background:var(--teal-soft);color:var(--teal-deep);margin-bottom:.9rem">${icon("book", "lg")}</span>
        <h3>قسم الحصة</h3><p class="muted">خريطة المسارات الأربعة و50 حصة، بخطوات واضحة: افتتاحية، فكرة محورية، سكربت، نشاط، أمر جاهز، ومهمة.</p>
        <span class="badge teal">50 حصة · تكييف عمري ${icon("arrow-left")}</span>
      </a>
      <a class="card hover" href="#/quizzes" style="display:block;color:inherit">
        <span class="stat-icon" style="background:var(--amber-soft);color:#B97300;margin-bottom:.9rem">${icon("clipboard", "lg")}</span>
        <h3>قسم الاختبار</h3><p class="muted">أربعة اختبارات مسارات واختبار ختامي، تُصحَّح على الخادم مع شرح تربوي لكل إجابة وشهادة إنجاز.</p>
        <span class="badge amber">تصحيح فوري · شهادة ${icon("arrow-left")}</span>
      </a>
    </div>
  </section>

  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow">${icon("layers")} المنهج</span><h2>المسارات الأربعة</h2>
      <p>كل مسار يبني على الذي قبله، ويُختَم بتحدٍّ عملي واختبار إتقان.</p></div>
      <a class="btn btn-outline" href="#/sessions">كل الحصص ${icon("arrow-left")}</a></div>
    <div class="grid">
      ${tracks.map(t => `<a class="card hover track-card" href="#/track/${t.id}" style="color:inherit;--c:${t.color}">
        <div class="track-media"><img src="${t.image}" alt="${esc(t.title)}" loading="lazy"><span class="track-num">المسار ${t.number} · ${esc(t.shortTitle)}</span></div>
        <div class="track-body"><h3>${esc(t.title)}</h3><p class="muted small">${esc(t.subtitle)}</p>
          <p class="small">${esc(t.description.slice(0, 130))}…</p>
          <div class="track-progress"><div class="progress-meta"><span>${t.lessonIds.length} حصة</span><span>أُنجز ${trackDoneCount(t.id)}</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.round(trackDoneCount(t.id) / t.lessonIds.length * 100)}%"></div></div></div>
        </div></a>`).join("")}
    </div>
  </section>

  <section class="section reveal">
    <div class="section-head"><div><span class="eyebrow teal">${icon("heart")} لولي الأمر</span><h2>لماذا يثق ولي الأمر بهذه المنصة؟</h2></div></div>
    <div class="grid-3">
      <article class="card"><h3>${icon("shield")} أمان مُصمَّم للطفل</h3><p class="muted">قواعد خصوصية صريحة، إشراف بالغ لكل أداة، ولا حسابات شخصية للطفل في الأدوات الخارجية. لا بيانات تُجمع سوى الاسم والعمر والتقدّم.</p></article>
      <article class="card"><h3>${icon("brain")} فهم قبل استخدام</h3><p class="muted">الطفل يتعلّم ما الذكاء الاصطناعي وكيف يفكر وكيف يكشف الخطأ، قبل أن يلمس أداة واحدة — فيصبح قائدًا واعيًا لا مستخدمًا مقلدًا.</p></article>
      <article class="card"><h3>${icon("chart")} تقدّم مرئي وحقيقي</h3><p class="muted">كل حصة تُوثَّق، وكل اختبار يقيس الفهم لا الحفظ، وملاحظات المدرب تبقى قريبة من ولي الأمر ليشارك في رحلة النمو.</p></article>
    </div>
  </section>

  <section class="section reveal">
    <div class="card tinted" style="display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;padding:1.8rem">
      <img src="assets/images/mascot-roowad.webp" alt="تميمة رُوّاد" style="width:100px;flex:none">
      <div class="spacer"><h2 style="margin:0 0 .3rem">جاهز لتبدأ الرحلة؟</h2>
        <p class="muted" style="margin:0">ابدأ من الحصة الأولى مع المدرب، أو استعرض الاختبارات لتعرف مستوى الطفل الحالي.</p></div>
      <div class="row"><a class="btn btn-primary btn-lg" href="#/session/t1-l01">${icon("play")} ابدأ الحصة الأولى</a>
        <a class="btn btn-outline btn-lg" href="#/quizzes">تصفّح الاختبارات</a></div>
    </div>
  </section>`;
}
