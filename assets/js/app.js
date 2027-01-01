"use strict";
const { tracks, lessons } = window.CURRICULUM;
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store = {
  get(k, d){ try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v){ localStorage.setItem(k, JSON.stringify(v)); }
};
let progress = store.get("aikids-progress", {});
let notes = store.get("aikids-notes", {});
// Platform account state. Guests keep localStorage progress; signed-in users
// read/write progress in the database so they can continue on any device.
let currentUser = null;
let needsSetup = false;
let dbConfigured = true;
let authChecked = false;
async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...options
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON response */ }
  if (!res.ok) throw new Error(data.error || "حدث خطأ غير متوقع. حاول مرة أخرى.");
  return data;
}
const nextLesson = () => lessons.find(l => !progress[l.id]) || null;
const fmtDate = iso => iso ? new Date(iso).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }) : "—";
const trackById = id => tracks.find(t => t.id === id);
const lessonById = id => lessons.find(l => l.id === id);
const doneCount = () => lessons.filter(l => progress[l.id]).length;

const TOOLS = [
 ["ChatGPT","بوت محادثة","شرح الدروس وكتابة القصص وأسئلة المراجعة بأوامر مهندسة","حساب المعلّم/الولي وإشرافه؛ لا بيانات شخصية"],
 ["Microsoft Copilot","مساعد مدمج في أدوات مايكروسوفت","هياكل عروض مدرسية وتلخيص وكتابة داخل بيئة مألوفة","إشراف بالغ؛ التحقق من الحقائق"],
 ["Google Gemini","بوت محادثة من جوجل","شرح مبسط وأفكار مشاريع ومساعدة بحثية","إشراف بالغ؛ التحقق من المعلومات الحديثة بمصادر"],
 ["Anthropic Claude","بوت محادثة","كتابة قصص وتحليل نصوص وتلخيص منظم","إشراف بالغ؛ مراجعة المخرجات"],
 ["Excel","جداول بيانات","تنظيم بيانات بسيطة وحساب متوسطات ورسوم بيانية","بيانات مدرسية غير حساسة فقط"],
 ["DALL-E","توليد صور","صور شخصيات القصص وملصقات تعليمية","عبر حساب المعلّم؛ احترام الحقوق وعدم تقليد أشخاص حقيقيين"],
 ["Midjourney","توليد صور فنية","استكشاف الأساليب الفنية والتكوين والإضاءة","حساب المعلّم فقط؛ إشراف كامل"],
 ["Suno.ai","توليد موسيقى وأغاني","أغنية مشروع بكلمات أصلية يكتبها الطفل","كلمات أصلية؛ لا نسخ أغاني مشهورة"],
 ["Runway ML","توليد وتحرير فيديو","تحريك صورة القصة إلى مقطع قصير","لا تقليد أشخاص حقيقيين؛ مراجعة قبل العرض"],
 ["Luma Dream Machine","توليد فيديو","بديل لتوليد مقاطع قصيرة من وصف أو صورة","إشراف بالغ؛ التحقق من شروط الاستخدام الحالية"],
 ["Gamma","عروض تقديمية بالذكاء الاصطناعي","تحويل خطة مشروع الطالب إلى شرائح بأيقونات وصور","حساب المعلّم؛ مراجعة كل شريحة قبل العرض"],
 ["Llama","نموذج مفتوح من Meta","التعرف إلى فكرة النماذج المفتوحة التي تعمل على خوادم خاصة","للعرض التعليمي بإشراف المعلّم؛ لا حسابات للطفل"],
 ["Grok","بوت محادثة من X","مثال إضافي على تنوع المساعدين واختلاف شخصياتهم","إشراف كامل؛ محتوى منصات التواصل لا يناسب الطفل"],
 ["نماذج مفتوحة المصدر","Mistral وJais وFalcon وغيرها","فهم أن بعض النماذج تُشغَّل على خوادم خاصة لحماية الخصوصية","شرح مفاهيمي فقط؛ التشغيل بيد المعلّم أو جهة موثوقة"]
];
const RESOURCES = [
 ["إدراك: الذكاء الاصطناعي من أجل التوظيف","تخصص عربي مجاني من أربع دورات في أدوات الإنتاجية وهندسة الأوامر والاستخدام المسؤول، مناسب للمعلّم.","https://edraak.org/programs/specialization/ai-for-employment-v1/"],
 ["سماي — سدايا","مبادرة مليون سعودي للذكاء الاصطناعي: تدريب عربي مجاني عن بُعد للمواطنين السعوديين؛ تحقق من فتح التسجيل.","https://samai.futurex.sa"],
 ["منصة سطر وأكاديمية طويق","مسارات عربية مجانية في الذكاء الاصطناعي وعلم البيانات والبرمجة، ومعسكرات أعمق تقنيًا.","https://tuwaiq.edu.sa"],
 ["Elements of AI","مدخل مفاهيمي عالمي من جامعة هلسنكي بلا برمجة، مع شهادة مجانية.","https://www.elementsofai.com"],
 ["Machine Learning for Kids","الطفل يدرّب نموذجًا حقيقيًا ثم يستخدمه داخل مشروع Scratch.","https://machinelearningforkids.co.uk"],
 ["Teachable Machine","أداة جوجل لتدريب نموذج صور أو أصوات في المتصفح خلال جلسة واحدة.","https://teachablemachine.withgoogle.com"],
 ["CodeAI / Code.org","دورات علوم حاسب وذكاء اصطناعي منظمة حسب الصف مع أدلة للمعلّم.","https://code.org"],
 ["Day of AI — MIT","دروس ذكاء اصطناعي وأخلاقياته يقودها معلّم أو ولي أمر.","https://dayofai.org"],
 ["AI4K12","إطار الأفكار الخمس الكبرى في الذكاء الاصطناعي وموارد للمعلّمين.","https://ai4k12.org"]
];
const PLAN = [
 ["الأسبوع 1","ما الذكاء الاصطناعي؟","t1-l05 – t1-l08"],["الأسبوع 2","كيف يتعلم النموذج؟","t1-l09 – t1-l13"],
 ["الأسبوع 3","الذكاء التوليدي والأوامر","t1-l14 – t1-l19"],["الأسبوع 4","لقاء البوتات","t2-l01 – t2-l03"],
 ["الأسبوع 5","الأمر الممتاز","t2-l04 – t2-l06"],["الأسبوع 6","جولة الأدوات","t2-l07 – t2-l10"],
 ["الأسبوع 7","الصوت والهلوسات والأمان","t2-l11 – t2-l13"],["الأسبوع 8","الذكاء الاصطناعي للمدرسة","t3-l01 – t3-l02"],
 ["الأسبوع 9","فريق ومنتج وملصق","t3-l03 – t3-l05"],["الأسبوع 10","برمجة وتلخيص","t3-l06 – t3-l07"],
 ["الأسبوع 11","خصوصية وبيانات","t3-l08 – t3-l10"],["الأسبوع 12","صور بالذكاء التوليدي","t4-l01 – t4-l03"],
 ["الأسبوع 13","موسيقى وفيديو","t4-l04 – t4-l06"],["الأسبوع 14","بناء المشروع الختامي","t4-l07"],
 ["الأسبوع 15","عرض المشروع والاحتفال","t4-l08"]
];

function badges(l){
  return `<span class="badge">${esc(trackById(l.track).title)}</span>` +
    l.ages.map(a => `<span class="badge age">${a} سنة</span>`).join("") +
    (l.suitableFor11 ? `<span class="badge eleven">⭐ مناسب لعمر 11</span>` : "") +
    `<span class="badge">⏱ ${l.duration} دقيقة</span>` +
    (progress[l.id] ? `<span class="badge age">✅ منجز</span>` : "");
}
function progressHtml(){
  const n = doneCount(), pct = Math.round(n / lessons.length * 100);
  return `<section class="progress-wrap"><strong>تقدّمك: ${n} من ${lessons.length} درسًا (${pct}%)</strong>
  <div class="progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div class="progress-fill" style="width:${pct}%"></div></div></section>`;
}
function lessonCard(l){
  return `<article class="card lesson-card"><div>${badges(l)}</div><h3>${l.trackNumber}.${l.order} ${esc(l.title)}</h3>
  <p class="muted">${esc(l.objective)}</p><div class="spacer"></div>
  <a class="btn secondary" href="#/lesson/${l.id}">افتح الدرس وسكربت الإلقاء</a></article>`;
}
function continueCard(){
  if (!authChecked) return "";
  if (!dbConfigured) return `<div class="alert">ℹ️ المنصة تعمل الآن بوضع التصفح: تقدمك يُحفظ في هذا المتصفح فقط. لربط قاعدة البيانات والحسابات، اربط Neon من Vercel حتى يعمل متغير DATABASE_URL.</div><p></p>`;
  if (needsSetup && !currentUser) return `<section class="continue-card"><h2>👋 أول مرة هنا؟ أنشئ حساب المعلّم</h2>
    <p>أنشئ حسابك كمعلّم باسم مستخدم وكلمة مرور تختارهما بنفسك، ثم أنشئ حسابًا لكل طالب وتابعه من حيث توقف كل يوم.</p>
    <a class="btn" href="#/setup">إنشاء حساب المعلّم</a></section>`;
  if (!currentUser) return `<section class="continue-card"><h2>🔐 سجّل الدخول لتكمل من حيث توقفت</h2>
    <p>أنت تتصفح كزائر: تقدمك الحالي محفوظ في هذا المتصفح فقط. سجّل الدخول بحسابك ليُحفظ تقدمك وملاحظاتك في قاعدة البيانات وتكمل على أي جهاز.</p>
    <a class="btn" href="#/login">تسجيل الدخول</a></section>`;
  if (currentUser.role === "teacher") return `<section class="continue-card"><h2>👨‍🏫 مرحبًا ${esc(currentUser.displayName)}</h2>
    <p>تابع طلابك، وأنشئ حسابًا لكل طالب، واعرف الدرس التالي لكل واحد منهم.</p>
    <a class="btn" href="#/dashboard">لوحة المعلّم وطلابي</a></section>`;
  const next = nextLesson();
  return `<section class="continue-card"><h2>🚀 مرحبًا ${esc(currentUser.displayName)}، تابع من حيث توقفت</h2>
    ${next ? `<p>أنجزت ${doneCount()} من ${lessons.length} درسًا. درسك التالي: <strong>${next.trackNumber}.${next.order} ${esc(next.title)}</strong></p>
    <a class="btn" href="#/lesson/${next.id}">▶️ ابدأ الدرس التالي</a>`
    : `<p>🎉 أكملت الدروس الخمسين كلها! راجع مشروعك الختامي واعرضه بفخر.</p><a class="btn" href="#/project">المشروع الختامي</a>`}
    </section>`;
}
function home(){
  return `<section class="hero"><h1>علّم طفلك الذكاء الاصطناعي…<br>ليقود الأدوات، لا لتقوده</h1>
  <p>منهج عربي احترافي للأولاد من 6 إلى 13 سنة، بتركيز على عمر 11 سنة: أربعة مسارات وخمسون درسًا، لكل درس سكربت إلقاء للمعلّم ونشاط عملي وأمر جاهز وسؤال تحقق ومهمة صغيرة.</p>
  <div class="cta"><a class="btn light" href="#/lessons">تصفح الدروس الخمسين</a><a class="btn ghost" href="#/plan">خطة 15 أسبوعًا لعمر 11</a></div></section>
  <section class="stats"><div class="stat"><b>4</b><span>مسارات تعليمية</span></div><div class="stat"><b>50</b><span>درسًا بسكربت إلقاء</span></div>
  <div class="stat"><b>6–13</b><span>الفئة العمرية المستهدفة</span></div><div class="stat"><b>14</b><span>أداة مشروحة بإشراف آمن</span></div></section>
  ${continueCard()}
  ${progressHtml()}
  <h2 class="section">المسارات الأربعة</h2><section class="grid">
  ${tracks.map(t => `<article class="card track-card" style="--c:${t.color}"><div class="icon">${t.icon}</div>
    <h3>المسار ${t.number}: ${esc(t.title)}</h3><p><strong>${esc(t.subtitle)}</strong></p><p class="muted">${esc(t.description)}</p>
    <p>${t.lessonIds.length} درسًا · أُنجز ${t.lessonIds.filter(id => progress[id]).length}</p>
    ${t.objectives ? `<h4>🎯 أهداف المسار</h4><ul>${t.objectives.map(o => `<li>${esc(o)}</li>`).join("")}</ul>` : ""}
    ${t.capstone ? `<h4>🏆 التحدي الختامي</h4><p>${esc(t.capstone)}</p>` : ""}
    <a class="btn secondary" href="#/lessons?track=${t.id}">دروس هذا المسار</a></article>`).join("")}
  </section>
  <h2 class="section">كيف تستخدم المنهج؟</h2><section class="grid">
    <article class="card"><h3>👦 6–9 سنوات</h3><p>جلسات قصيرة، قصص ورسم وألعاب تصنيف، والأدوات بيد المعلّم فقط.</p></article>
    <article class="card"><h3>🧑 10–13 سنة</h3><p>مشاريع وتفكير نقدي وكتابة أوامر وتحقق من المعلومات، بإشراف بالغ.</p></article>
    <article class="card"><h3>⭐ عمر 11 سنة</h3><p>الدروس الموسومة بالنجمة هي العمود الفقري، وخطة الأسابيع الخمسة عشر ترتبها لك.</p></article>
  </section>`;
}
function lessonsView(params){
  const track = params.get("track") || "all", age = params.get("age") || "all", q = params.get("q") || "";
  const filtered = lessons.filter(l =>
    (track === "all" || l.track === track) &&
    (age === "all" || l.ages.includes(age)) &&
    (!q || (l.title + l.objective).includes(q)));
  return `<h1>الدروس الخمسون</h1><p class="muted">ابحث وصفِّ حسب المسار أو الفئة العمرية. ${currentUser ? "تقدمك وملاحظاتك تُحفظ في حسابك وتكمل من أي جهاز." : "أنت زائر: التقدم يُحفظ في هذا المتصفح فقط، وسجّل الدخول للحفظ السحابي."}</p>${continueCard()}${progressHtml()}
  <form class="filters" id="filterForm">
    <input name="q" type="search" placeholder="ابحث عن درس… مثل: هلوسات" value="${esc(q)}" aria-label="بحث">
    <select name="track" aria-label="المسار"><option value="all">كل المسارات</option>
      ${tracks.map(t => `<option value="${t.id}" ${track===t.id?"selected":""}>المسار ${t.number}: ${esc(t.title)}</option>`).join("")}</select>
    <select name="age" aria-label="الفئة العمرية"><option value="all">كل الأعمار</option>
      <option value="6-9" ${age==="6-9"?"selected":""}>6–9 سنوات</option>
      <option value="10-13" ${age==="10-13"?"selected":""}>10–13 سنة</option></select>
    <button class="btn" type="submit">تصفية</button>
  </form>
  <p>عُرض ${filtered.length} درسًا</p>
  <section class="grid">${filtered.map(lessonCard).join("") || "<p>لا دروس مطابقة، جرّب بحثًا آخر.</p>"}</section>`;
}
function lessonView(id){
  const l = lessonById(id);
  if (!l) return `<h1>الدرس غير موجود</h1><p><a href="#/lessons">عودة إلى الدروس</a></p>`;
  const idx = lessons.indexOf(l), prev = lessons[idx-1], next = lessons[idx+1];
  return `<p><a href="#/lessons?track=${l.track}">← كل دروس ${esc(trackById(l.track).title)}</a></p>
  <article class="detail"><div>${badges(l)}</div><h1>${l.trackNumber}.${l.order} ${esc(l.title)}</h1>
  <p><strong>الهدف:</strong> ${esc(l.objective)}</p>
  ${l.keyIdea ? `<div class="alert"><strong>🧭 الفكرة المحورية:</strong> ${esc(l.keyIdea)}</div>` : ""}
  <h2>🎬 افتتاحية مشوقة</h2><p>${esc(l.hook)}</p>
  <h2>🎤 سكربت إلقاء المعلّم</h2><div class="script">${l.teacherScript.map(p => `<p>${esc(p)}</p>`).join("")}</div>
  <h2>💡 مثال يقرب الفكرة</h2><p>${esc(l.example)}</p>
  ${l.realExample ? `<h2>🌍 من الواقع ومن فيديوهات الدورة</h2><p>${esc(l.realExample)}</p>` : ""}
  ${l.misconception ? `<h2>⚠️ مفهوم خاطئ نصححه</h2><p>${esc(l.misconception)}</p>` : ""}
  ${l.ageAdaptation ? `<h2>👦 تكييف حسب العمر</h2><p><strong>6–9 سنوات:</strong> ${esc(l.ageAdaptation["6-9"])}</p><p><strong>10–13 سنة:</strong> ${esc(l.ageAdaptation["10-13"])}</p>` : ""}
  <h2>🧪 نشاط عملي</h2><p>${esc(l.activity)}</p>
  <h2>⌨️ أمر نصي جاهز للتجربة بإشراف المعلّم</h2><div class="prompt" id="promptText">${esc(l.promptExample)}</div>
  <p><button class="btn secondary" id="copyBtn" type="button">نسخ الأمر</button></p>
  <h2>❓ سؤال تحقق من الفهم</h2><p>${esc(l.checkQuestion)}</p>
  <h2>🏠 مهمة صغيرة</h2><p>${esc(l.mission)}</p>
  <p><button class="btn ${progress[l.id] ? "done" : ""}" id="doneBtn" type="button">${progress[l.id] ? "✅ منجز — اضغط لإلغاء الإنجاز" : "علّم الدرس منجزًا"}</button></p>
  <h2>📝 ${currentUser?.role === "student" ? "ملاحظاتي على الدرس" : "ملاحظات المعلّم"}</h2><textarea id="note" placeholder="${currentUser?.role === "student" ? "ماذا تعلمت؟ ما الذي كان صعبًا؟ ما سؤالك للمعلّم؟" : "ما الذي نجح؟ أين تعثر الطفل؟ ما خطوتك التالية؟"}">${esc(notes[l.id] || "")}</textarea>
  <p><button class="btn secondary" id="saveNote" type="button">حفظ الملاحظة</button> <span id="savedMsg" class="muted"></span></p>
  <hr><p>${prev ? `<a href="#/lesson/${prev.id}">→ الدرس السابق: ${esc(prev.title)}</a>` : ""}</p>
  <p>${next ? `<a href="#/lesson/${next.id}">الدرس التالي: ${esc(next.title)} ←</a>` : ""}</p></article>`;
}
function toolsView(){
  return `<h1>أدوات المنهج الأربعة عشر</h1>
  <div class="alert"><strong>تنبيه إشراف:</strong> كثير من هذه الأدوات شروط استخدامها 13+ أو تتطلب إشراف بالغ. الطفل يستخدمها عبر حساب المعلّم أو الولي وبإشرافه، دون حسابات شخصية ودون بيانات شخصية. تحقق دائمًا من الشروط الحالية لكل أداة.</div>
  <p></p><table><thead><tr><th>الأداة</th><th>النوع</th><th>الاستخدام التعليمي</th><th>ملاحظة إشراف</th></tr></thead>
  <tbody>${TOOLS.map(t => `<tr><td><strong>${esc(t[0])}</strong></td><td>${esc(t[1])}</td><td>${esc(t[2])}</td><td>${esc(t[3])}</td></tr>`).join("")}</tbody></table>`;
}
function safetyView(){
  const rules = [
   ["إشراف بالغ دائمًا","الطفل دون 13 سنة يستخدم الأدوات عبر حساب المعلّم أو الولي وبوجوده، ولا ينشئ حسابات شخصية في أدوات شروطها 13+."],
   ["لا بيانات شخصية","لا اسم كامل ولا مدرسة ولا عنوان ولا صور خاصة ولا كلمات مرور ولا معلومات أسرية داخل أي أداة."],
   ["التحقق من الهلوسات","البوت قد يختلق بثقة. نتحقق من الحقائق والأرقام والتواريخ بمصدرين موثوقين قبل اعتمادها."],
   ["مساعدة لا غش","الأداة تقترح هيكلًا وأفكارًا وتراجع، والطفل يكتب ويفهم ويشرح بنفسه."],
   ["حقوق المحتوى","لا نسخ نصوص أو أغاني أو صور محمية وتقديمها كعملنا، ولا تقليد أشخاص حقيقيين صوتًا أو صورة."],
   ["أخبر شخصًا موثوقًا","إذا طلبت أداة أو شخص غريب معلومات أو صورًا أو لقاءً، توقف وأخبر ولي أمرك فورًا."],
   ["وقت وشاشة متوازنان","جلسات قصيرة محددة الهدف، وفواصل حركة، ولا أدوات قبل النوم مباشرة."]
  ];
  return `<h1>السلامة الرقمية للأطفال</h1><p class="muted">قواعد يقرؤها المعلّم مع الطفل قبل أول استخدام لأي أداة، وتُعلّق قرب مكان التعلم.</p>
  <section class="grid">${rules.map(r => `<article class="card"><h3>🛡️ ${esc(r[0])}</h3><p>${esc(r[1])}</p></article>`).join("")}</section>`;
}
function planView(){
  return `<h1>خطة 15 أسبوعًا لعمر 11 سنة</h1><p class="muted">جلستان إلى ثلاث جلسات أسبوعيًا، 30–45 دقيقة للجلسة، مع نشاط عملي في كل جلسة ومراجعة قصيرة في بدايتها.</p>
  <table><thead><tr><th>الأسبوع</th><th>التركيز</th><th>الدروس</th></tr></thead>
  <tbody>${PLAN.map(p => `<tr><td><strong>${esc(p[0])}</strong></td><td>${esc(p[1])}</td><td dir="ltr">${esc(p[2])}</td></tr>`).join("")}</tbody></table>
  <p><a class="btn" href="#/lessons?age=10-13">ابدأ بدروس 10–13 سنة</a></p>`;
}
function projectView(){
  const steps = [
   ["1. الفكرة والقصة","يختار الطفل بطلًا ومشكلة، ويكتب هيكل قصة من خمسة مشاهد بأوامر مهندسة، ثم يكتب الحوار بنفسه."],
   ["2. الصور","يولّد صور الشخصيات والمشاهد بـDALL-E أو Midjourney عبر حساب المعلّم، بوصف دقيق وأسلوب موحد."],
   ["3. الأغنية","يكتب كلمات أصلية قصيرة ويولّد لحنها بـSuno.ai، مع لازمة سهلة الحفظ."],
   ["4. الفيديو","يحوّل صورة أو مشهدًا إلى مقطع قصير بـRunway ML أو Luma، دون تقليد أشخاص حقيقيين."],
   ["5. العرض والتقييم","يعرض المشروع ويشرح خطواته وما تحقق منه وما تعلمه. التقييم على الفهم والإبداع والأمان."]
  ];
  return `<h1>المشروع الختامي: قصة + صورة + أغنية + فيديو</h1>
  <p>مشروع متكامل يجمع المسارات الأربعة ويُظهر أن الطفل يقود الأدوات بوعي وأمان.</p>
  <section class="grid">${steps.map(s => `<article class="card"><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p></article>`).join("")}</section>
  <p><a class="btn" href="#/lesson/t4-l07">افتح درس المشروع والتقييم الختامي</a></p>`;
}
function resourcesView(){
  return `<h1>مبادرات ودورات مشابهة مفيدة</h1><p class="muted">للمعلّم الذي يريد التعمق، ولأنشطة أطفال إضافية. تحقق من شروط التسجيل والأعمار في كل منصة.</p>
  <section class="grid">${RESOURCES.map(r => `<article class="card"><h3>${esc(r[0])}</h3><p>${esc(r[1])}</p>
  <a class="btn secondary" href="${esc(r[2])}" target="_blank" rel="noopener noreferrer">زيارة الموقع الرسمي ↗</a></article>`).join("")}</section>`;
}
function loginView(){
  if (currentUser) return `<section class="auth-card"><h1>أنت مسجل الدخول</h1>
    <p>مرحبًا ${esc(currentUser.displayName)} (${currentUser.role === "teacher" ? "معلّم" : "طالب"}).</p>
    <p>${currentUser.role === "teacher" ? `<a class="btn" href="#/dashboard">لوحة المعلّم</a>` : `<a class="btn" href="#/home">تابع من حيث توقفت</a>`}</p></section>`;
  return `<section class="auth-card"><h1>🔐 تسجيل الدخول</h1>
  <p class="muted">ادخل باسم المستخدم وكلمة المرور التي سجّلها لك المعلّم، لتكمل كل يوم من حيث توقفت وعلى أي جهاز.</p>
  <form id="loginForm" class="auth-form">
    <label>اسم المستخدم<input name="username" autocomplete="username" required dir="ltr"></label>
    <label>كلمة المرور<input name="password" type="password" autocomplete="current-password" required></label>
    <p class="form-error" id="formError" role="alert"></p>
    <button class="btn" type="submit">دخول</button>
  </form>
  ${needsSetup ? `<p>لا يوجد حساب معلّم بعد؟ <a href="#/setup">أنشئ حساب المعلّم أولًا</a></p>` : ""}
  <p class="muted">نسيت كلمة المرور؟ اطلب من المعلّم إعادة تعيينها من لوحته.</p></section>`;
}
function setupView(){
  if (!dbConfigured) return `<section class="auth-card"><h1>قاعدة البيانات غير مربوطة</h1>
    <p>اربط Neon Postgres من Vercel حتى يعمل متغير DATABASE_URL، ثم أعد النشر وعد إلى هنا لإنشاء حساب المعلّم.</p></section>`;
  if (!needsSetup) return `<section class="auth-card"><h1>الإعداد الأولي مغلق</h1>
    <p>حساب المعلّم موجود بالفعل. <a href="#/login">سجّل الدخول</a> بحسابك.</p></section>`;
  return `<section class="auth-card"><h1>👨‍🏫 إنشاء حساب المعلّم</h1>
  <p class="muted">هذه خطوة لمرة واحدة. اختر اسم مستخدم وكلمة مرور قوية واحفظهما عندك؛ بعد إنشاء الحساب تُغلق هذه الصفحة، ومن لوحتك تنشئ حسابًا لكل طالب بكلمة مرور تسجلها له.</p>
  <form id="setupForm" class="auth-form">
    <label>اسم المعلّم<input name="displayName" autocomplete="name" required placeholder="مثال: الأستاذ محمد"></label>
    <label>اسم المستخدم<input name="username" autocomplete="username" required dir="ltr" placeholder="teacher"></label>
    <label>كلمة المرور (8 أحرف على الأقل)<input name="password" type="password" autocomplete="new-password" required minlength="8"></label>
    <p class="form-error" id="formError" role="alert"></p>
    <button class="btn" type="submit">إنشاء حساب المعلّم والدخول</button>
  </form></section>`;
}
function dashboardView(){
  if (!currentUser) return loginView();
  if (currentUser.role !== "teacher") return `<h1>لوحة المعلّم</h1><p>هذه الصفحة للمعلّم فقط.</p>${continueCard()}`;
  return `<h1>👨‍🏫 لوحة المعلّم</h1><p class="muted">أنشئ حسابًا لكل طالب بكلمة مرور تسجلها عنده، وتابع تقدمه ودرسه التالي لتكملوا كل يوم من حيث توقفتم.</p>
  <section class="card"><h2>➕ إنشاء حساب طالب</h2>
  <form id="createStudentForm" class="auth-form grid-form">
    <label>اسم الطالب<input name="displayName" required placeholder="الاسم الأول يكفي"></label>
    <label>اسم المستخدم<input name="username" required dir="ltr" placeholder="student1"></label>
    <label>كلمة المرور التي ستسلمها له<input name="password" required minlength="8" placeholder="8 أحرف على الأقل"></label>
    <label>العمر<input name="age" type="number" min="4" max="18" required placeholder="11"></label>
    <p class="form-error" id="formError" role="alert"></p>
    <button class="btn" type="submit">إنشاء حساب الطالب</button>
  </form>
  <p class="muted">لا تجمع بيانات شخصية زائدة عن الاسم والعمر. سجّل كلمة المرور عندك في مكان آمن وسلمها للطالب وولي أمره.</p></section>
  <h2 class="section">طلابي</h2><div id="studentsBody"><p class="muted">جارٍ تحميل الطلاب…</p></div>`;
}
async function loadStudents(){
  const body = $("#studentsBody");
  if (!body) return;
  try {
    const { students } = await api("/api/students");
    if (!$("#studentsBody")) return;
    if (!students.length) { body.innerHTML = `<p>لا طلاب بعد. أنشئ أول حساب طالب من النموذج أعلاه.</p>`; return; }
    body.innerHTML = `<section class="grid">${students.map(s => {
      const next = s.nextLessonId ? lessonById(s.nextLessonId) : null;
      return `<article class="card"><h3>🧑 ${esc(s.displayName)} <span class="badge age">${s.age} سنة</span></h3>
      <p class="muted" dir="ltr">@${esc(s.username)}</p>
      <div class="progress-bar"><div class="progress-fill" style="width:${s.percent}%"></div></div>
      <p><strong>${s.completedCount} من ${s.totalLessons} درسًا (${s.percent}%)</strong></p>
      <p>${next ? `الدرس التالي: <strong>${next.trackNumber}.${next.order} ${esc(next.title)}</strong>` : "🎉 أكمل كل الدروس"}</p>
      <p class="muted">آخر نشاط: ${fmtDate(s.lastActivityAt)} · آخر دخول: ${fmtDate(s.lastLoginAt)}</p>
      <a class="btn secondary" href="#/student/${s.id}">عرض التقدم والملاحظات</a></article>`;
    }).join("")}</section>`;
  } catch (e) {
    if ($("#studentsBody")) body.innerHTML = `<div class="alert">${esc(e.message)}</div>`;
  }
}
function studentView(id){
  if (!currentUser) return loginView();
  if (currentUser.role !== "teacher") return `<h1>غير متاح</h1><p>هذه الصفحة للمعلّم فقط.</p>`;
  return `<p><a href="#/dashboard">← لوحة المعلّم وكل الطلاب</a></p><div id="studentBody"><p class="muted">جارٍ تحميل تقدم الطالب…</p></div>`;
}
async function loadStudent(id){
  const body = $("#studentBody");
  if (!body) return;
  try {
    const { student: s, lessons: rows } = await api(`/api/students?id=${encodeURIComponent(id)}`);
    if (!$("#studentBody")) return;
    const next = s.nextLessonId ? lessonById(s.nextLessonId) : null;
    const done = rows.filter(r => r.completed);
    body.innerHTML = `<h1>🧑 ${esc(s.displayName)} <span class="badge age">${s.age} سنة</span></h1>
    <p class="muted">اسم المستخدم: <span dir="ltr">@${esc(s.username)}</span> · آخر نشاط: ${fmtDate(s.lastActivityAt)} · آخر دخول: ${fmtDate(s.lastLoginAt)}</p>
    <section class="progress-wrap"><strong>التقدم: ${s.completedCount} من ${s.totalLessons} درسًا (${s.percent}%)</strong>
    <div class="progress-bar"><div class="progress-fill" style="width:${s.percent}%"></div></div>
    <p>${next ? `▶️ <strong>نكمل من حيث توقفنا:</strong> ${next.trackNumber}.${next.order} ${esc(next.title)} — <a href="#/lesson/${next.id}">افتح الدرس</a>` : "🎉 أكمل كل الدروس الخمسين"}</p></section>
    <section class="card"><h2>📝 ملاحظات المعلّم عن الطالب</h2>
      <textarea id="teacherNote" placeholder="نقاط القوة، ما يحتاج دعمًا، خطة الجلسة القادمة…">${esc(s.teacherNote)}</textarea>
      <p><button class="btn secondary" id="saveTeacherNote" type="button">حفظ ملاحظة المعلّم</button> <span id="teacherNoteMsg" class="muted"></span></p></section>
    <h2 class="section">الدروس المنجزة وملاحظات الطالب</h2>
    ${done.length ? `<section class="grid">${done.map(r => { const l = lessonById(r.lessonId); return l ?
      `<article class="card"><h3>✅ ${l.trackNumber}.${l.order} ${esc(l.title)}</h3>
       <p class="muted">أُنجز/حُدّث: ${fmtDate(r.updatedAt)}</p>
       ${r.note ? `<p><strong>ملاحظة الطالب:</strong> ${esc(r.note)}</p>` : `<p class="muted">لا ملاحظة من الطالب على هذا الدرس.</p>`}
       <a href="#/lesson/${l.id}">فتح الدرس</a></article>` : ""; }).join("")}</section>`
      : `<p>لم ينجز أي درس بعد. ابدأ معه من الدرس الأول.</p>`}
    <section class="card danger-zone"><h2>⚙️ إدارة الحساب</h2>
      <form id="resetPwForm" class="auth-form">
        <label>كلمة مرور جديدة للطالب<input name="password" required minlength="8" placeholder="8 أحرف على الأقل، وسجّلها عندك"></label>
        <p class="form-error" id="resetError" role="alert"></p>
        <button class="btn secondary" type="submit">إعادة تعيين كلمة المرور</button>
      </form>
      <hr>
      <p><button class="btn danger" id="deleteStudent" type="button">🗑️ حذف حساب الطالب وتقدمه نهائيًا</button></p>
    </section>`;
    $("#saveTeacherNote").addEventListener("click", async () => {
      try {
        await api(`/api/students?id=${id}`, { method: "PATCH", body: JSON.stringify({ action: "teacherNote", note: $("#teacherNote").value }) });
        $("#teacherNoteMsg").textContent = "حُفظت ✓";
      } catch (e) { $("#teacherNoteMsg").textContent = e.message; }
    });
    $("#resetPwForm").addEventListener("submit", async e => {
      e.preventDefault();
      const password = new FormData(e.target).get("password");
      try {
        await api(`/api/students?id=${id}`, { method: "PATCH", body: JSON.stringify({ action: "resetPassword", password }) });
        e.target.reset();
        $("#resetError").textContent = "✅ عُيّنت كلمة المرور الجديدة وسُجّل خروج الطالب من أجهزته. سلّمها له.";
      } catch (err) { $("#resetError").textContent = err.message; }
    });
    $("#deleteStudent").addEventListener("click", async () => {
      if (!confirm(`حذف حساب ${s.displayName} وتقدمه وملاحظاته نهائيًا؟ لا يمكن التراجع.`)) return;
      try {
        await api(`/api/students?id=${id}`, { method: "DELETE" });
        location.hash = "#/dashboard";
      } catch (e) { alert(e.message); }
    });
  } catch (e) {
    if ($("#studentBody")) body.innerHTML = `<div class="alert">${esc(e.message)}</div>`;
  }
}
function renderAuthNav(){
  const el = $("#authNav");
  if (!el) return;
  if (!authChecked) { el.innerHTML = ""; return; }
  if (!currentUser) {
    el.innerHTML = needsSetup ? `<a class="btn small" href="#/setup">إنشاء حساب المعلّم</a>`
      : `<a class="btn small" href="#/login">تسجيل الدخول</a>`;
    return;
  }
  el.innerHTML = `${currentUser.role === "teacher"
      ? `<a href="#/dashboard">لوحة المعلّم</a>` : `<a href="#/home">متابعتي</a>`}
    <span class="user-chip">${esc(currentUser.displayName)}</span>
    <button class="btn small secondary" id="logoutBtn" type="button">خروج</button>`;
  $("#logoutBtn").addEventListener("click", async () => {
    try { await api("/api/auth", { method: "POST", body: JSON.stringify({ action: "logout" }) }); } catch { /* ignore */ }
    currentUser = null;
    progress = store.get("aikids-progress", {});
    notes = store.get("aikids-notes", {});
    renderAuthNav();
    location.hash = "#/home";
    render();
  });
}
async function loadCloudProgress(){
  const data = await api("/api/progress");
  progress = data.progress || {};
  notes = data.notes || {};
}
async function initAuth(){
  try {
    const setup = await api("/api/setup");
    dbConfigured = setup.dbConfigured !== false;
    needsSetup = Boolean(setup.needsSetup);
    if (dbConfigured) {
      const me = await api("/api/auth");
      currentUser = me.user || null;
      if (currentUser) await loadCloudProgress();
    }
  } catch {
    dbConfigured = false;
  }
  authChecked = true;
  renderAuthNav();
  render();
}
function render(){
  const hash = location.hash || "#/home";
  const [path, query] = hash.slice(2).split("?");
  const parts = path.split("/"), params = new URLSearchParams(query || "");
  let html;
  if (parts[0] === "lessons") html = lessonsView(params);
  else if (parts[0] === "lesson") html = lessonView(parts[1]);
  else if (parts[0] === "tools") html = toolsView();
  else if (parts[0] === "safety") html = safetyView();
  else if (parts[0] === "plan") html = planView();
  else if (parts[0] === "project") html = projectView();
  else if (parts[0] === "resources") html = resourcesView();
  else if (parts[0] === "login") html = loginView();
  else if (parts[0] === "setup") html = setupView();
  else if (parts[0] === "dashboard") html = dashboardView();
  else if (parts[0] === "student") html = studentView(parts[1]);
  else html = home();
  $("#app").innerHTML = html;
  window.scrollTo(0, 0);
  const form = $("#filterForm");
  if (form) form.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(form);
    location.hash = `#/lessons?q=${encodeURIComponent(fd.get("q"))}&track=${fd.get("track")}&age=${fd.get("age")}`;
  });
  const doneBtn = $("#doneBtn");
  if (doneBtn) doneBtn.addEventListener("click", async () => {
    const id = parts[1];
    const next = !progress[id];
    if (currentUser) {
      doneBtn.disabled = true;
      try {
        await api("/api/progress", { method: "PUT", body: JSON.stringify({ lessonId: id, completed: next }) });
      } catch (e) { alert(e.message); doneBtn.disabled = false; return; }
    }
    progress[id] = next;
    if (!progress[id]) delete progress[id];
    if (!currentUser) store.set("aikids-progress", progress);
    render();
  });
  const saveNote = $("#saveNote");
  if (saveNote) saveNote.addEventListener("click", async () => {
    const value = $("#note").value;
    if (currentUser) {
      saveNote.disabled = true;
      try {
        await api("/api/progress", { method: "PUT", body: JSON.stringify({ lessonId: parts[1], note: value }) });
        $("#savedMsg").textContent = "حُفظت في حسابك ✓";
      } catch (e) { $("#savedMsg").textContent = e.message; }
      saveNote.disabled = false;
    } else {
      $("#savedMsg").textContent = "حُفظت في هذا المتصفح ✓";
    }
    notes[parts[1]] = value;
    if (!currentUser) store.set("aikids-notes", notes);
  });
  const loginForm = $("#loginForm");
  if (loginForm) loginForm.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(loginForm);
    try {
      const data = await api("/api/auth", { method: "POST",
        body: JSON.stringify({ username: fd.get("username"), password: fd.get("password") }) });
      currentUser = data.user;
      needsSetup = false;
      await loadCloudProgress();
      renderAuthNav();
      location.hash = currentUser.role === "teacher" ? "#/dashboard" : "#/home";
      render();
    } catch (err) { $("#formError").textContent = err.message; }
  });
  const setupForm = $("#setupForm");
  if (setupForm) setupForm.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(setupForm);
    try {
      const data = await api("/api/setup", { method: "POST", body: JSON.stringify({
        displayName: fd.get("displayName"), username: fd.get("username"), password: fd.get("password") }) });
      currentUser = data.user;
      needsSetup = false;
      await loadCloudProgress();
      renderAuthNav();
      location.hash = "#/dashboard";
      render();
    } catch (err) { $("#formError").textContent = err.message; }
  });
  const createStudentForm = $("#createStudentForm");
  if (createStudentForm) createStudentForm.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(createStudentForm);
    try {
      await api("/api/students", { method: "POST", body: JSON.stringify({
        displayName: fd.get("displayName"), username: fd.get("username"),
        password: fd.get("password"), age: Number(fd.get("age")) }) });
      createStudentForm.reset();
      $("#formError").textContent = "✅ أُنشئ حساب الطالب. سلّمه اسم المستخدم وكلمة المرور التي سجلتها.";
      loadStudents();
    } catch (err) { $("#formError").textContent = err.message; }
  });
  if (parts[0] === "dashboard") loadStudents();
  if (parts[0] === "student") loadStudent(parts[1]);
  const copyBtn = $("#copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText($("#promptText").textContent); copyBtn.textContent = "نُسخ ✓"; }
    catch { copyBtn.textContent = "انسخ يدويًا من المربع أعلاه"; }
  });
  $("#mainNav").classList.remove("open");
}
$("#menuBtn").addEventListener("click", () => {
  const nav = $("#mainNav"), open = nav.classList.toggle("open");
  $("#menuBtn").setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", render);
render();
initAuth();
