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
 ["Luma Dream Machine","توليد فيديو","بديل لتوليد مقاطع قصيرة من وصف أو صورة","إشراف بالغ؛ التحقق من شروط الاستخدام الحالية"]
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
function home(){
  return `<section class="hero"><h1>علّم طفلك الذكاء الاصطناعي…<br>ليقود الأدوات، لا لتقوده</h1>
  <p>منهج عربي احترافي للأولاد من 6 إلى 13 سنة، بتركيز على عمر 11 سنة: أربعة مسارات وخمسون درسًا، لكل درس سكربت إلقاء للمعلّم ونشاط عملي وأمر جاهز وسؤال تحقق ومهمة صغيرة.</p>
  <div class="cta"><a class="btn light" href="#/lessons">تصفح الدروس الخمسين</a><a class="btn ghost" href="#/plan">خطة 15 أسبوعًا لعمر 11</a></div></section>
  <section class="stats"><div class="stat"><b>4</b><span>مسارات تعليمية</span></div><div class="stat"><b>50</b><span>درسًا بسكربت إلقاء</span></div>
  <div class="stat"><b>6–13</b><span>الفئة العمرية المستهدفة</span></div><div class="stat"><b>10</b><span>أدوات مشروحة بإشراف آمن</span></div></section>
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
  return `<h1>الدروس الخمسون</h1><p class="muted">ابحث وصفِّ حسب المسار أو الفئة العمرية. التقدم والملاحظات تُحفظ في متصفحك.</p>${progressHtml()}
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
  <h2>📝 ملاحظات المعلّم</h2><textarea id="note" placeholder="ما الذي نجح؟ أين تعثر الطفل؟ ما خطوتك التالية؟">${esc(notes[l.id] || "")}</textarea>
  <p><button class="btn secondary" id="saveNote" type="button">حفظ الملاحظة</button> <span id="savedMsg" class="muted"></span></p>
  <hr><p>${prev ? `<a href="#/lesson/${prev.id}">→ الدرس السابق: ${esc(prev.title)}</a>` : ""}</p>
  <p>${next ? `<a href="#/lesson/${next.id}">الدرس التالي: ${esc(next.title)} ←</a>` : ""}</p></article>`;
}
function toolsView(){
  return `<h1>الأدوات العشر المستخدمة في المنهج</h1>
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
  if (doneBtn) doneBtn.addEventListener("click", () => {
    const id = parts[1];
    progress[id] = !progress[id];
    if (!progress[id]) delete progress[id];
    store.set("aikids-progress", progress);
    render();
  });
  const saveNote = $("#saveNote");
  if (saveNote) saveNote.addEventListener("click", () => {
    notes[parts[1]] = $("#note").value;
    store.set("aikids-notes", notes);
    $("#savedMsg").textContent = "حُفظت ✓";
  });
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
