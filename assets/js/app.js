// موجّه التطبيق الرئيسي وربط الأحداث.
import { state, esc, api, initPlatform, logout } from "./state.js";
import { layout, observeReveals } from "./ui.js";
import { homeView } from "./views/home.js";
import { sessionsHubView, trackView, sessionView, bindSessionView } from "./views/sessions.js";
import { quizzesHubView, quizView, bindQuizView } from "./views/quiz.js";
import { coachStudioView, bindCoachStudio, loginView, setupView, dashboardView, loadStudents, studentShellView, loadStudent, handleAuthForm } from "./views/coach.js";
import { toolsView, safetyView, planView, projectView, resourcesView, certificateView, bindLibraryView } from "./views/library.js";

const TITLES = {
  home: "الرئيسية", coach: "قسم المدرب", sessions: "قسم الحصة", quizzes: "قسم الاختبار",
  safety: "السلامة الرقمية", tools: "دليل الأدوات", plan: "خطة 15 أسبوعًا",
  project: "المشروع الختامي", resources: "مصادر إضافية", certificate: "الشهادة",
  dashboard: "لوحة الطلاب", login: "تسجيل الدخول", setup: "إنشاء حساب المدرب"
};

function parseRoute() {
  const hash = location.hash || "#/home";
  const [path, query] = hash.slice(2).split("?");
  return { parts: path.split("/").filter(Boolean), params: new URLSearchParams(query || "") };
}

export function render() {
  const { parts, params } = parseRoute();
  const [page, arg] = parts;
  let body = "", active = page || "home", presenter = false, title = TITLES[page] || "رُوّاد";

  if (page === "sessions") body = sessionsHubView(params);
  else if (page === "track") { body = trackView(arg); active = "sessions"; }
  else if (page === "session") {
    body = sessionView(arg, params);
    presenter = state.presenter.active;
    active = "sessions";
  }
  else if (page === "quiz") { body = quizView(arg); active = "quizzes"; }
  else if (page === "quizzes") body = quizzesHubView();
  else if (page === "coach") body = coachStudioView();
  else if (page === "dashboard") body = dashboardView();
  else if (page === "student") { body = studentShellView(arg); active = "dashboard"; }
  else if (page === "login") body = loginView();
  else if (page === "setup") body = setupView();
  else if (page === "tools") body = toolsView();
  else if (page === "safety") body = safetyView();
  else if (page === "plan") body = planView();
  else if (page === "project") body = projectView();
  else if (page === "resources") body = resourcesView();
  else if (page === "certificate") body = certificateView(params);
  else { body = homeView(); active = "home"; }

  if (!presenter && state.presenter.timer) {
    clearInterval(state.presenter.timer);
    state.presenter.timer = null;
  }
  document.body.classList.toggle("presenter-mode", presenter);
  document.title = `${title} | رُوّاد — أكاديمية الذكاء الاصطناعي للأطفال`;
  const app = document.getElementById("app");
  app.innerHTML = layout(body, { active, presenter });
  window.scrollTo(0, 0);
  observeReveals();
  bindCommon();

  // View-specific bindings
  if (page === "session") bindSessionView(arg);
  if (page === "quiz") bindQuizView(arg);
  if (page === "coach") bindCoachStudio();
  if (page === "dashboard") loadStudents();
  if (page === "student") loadStudent(arg);
  if (["safety", "certificate"].includes(page)) bindLibraryView(page);

  const filter = document.getElementById("sessionFilterForm");
  if (filter) filter.addEventListener("submit", e => {
    e.preventDefault();
    const fd = new FormData(filter);
    location.hash = `#/sessions?q=${encodeURIComponent(fd.get("q") || "")}&track=${fd.get("track")}&age=${fd.get("age")}`;
  });
  const loginForm = document.getElementById("loginForm");
  if (loginForm) loginForm.addEventListener("submit", e => { e.preventDefault(); handleAuthForm("login", loginForm); });
  const setupForm = document.getElementById("setupForm");
  if (setupForm) setupForm.addEventListener("submit", e => { e.preventDefault(); handleAuthForm("setup", setupForm); });
  const createStudentForm = document.getElementById("createStudentForm");
  if (createStudentForm) createStudentForm.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(createStudentForm);
    const err = document.getElementById("formError");
    try {
      await api("/api/students", { method: "POST", body: JSON.stringify({
        displayName: fd.get("displayName"), username: fd.get("username"),
        password: fd.get("password"), age: Number(fd.get("age"))
      }) });
      createStudentForm.reset();
      err.textContent = "✅ أُنشئ حساب الطالب. سلّمه اسم المستخدم وكلمة المرور التي سجّلتها.";
      err.style.color = "var(--success)";
      loadStudents();
    } catch (ex) { err.textContent = ex.message; err.style.color = "var(--danger)"; }
  });
  const refreshBtn = document.getElementById("refreshStudentsBtn");
  if (refreshBtn) refreshBtn.addEventListener("click", loadStudents);
}

function bindCommon() {
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("mainNav");
  if (menuBtn && nav) menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", async () => {
    await logout();
    location.hash = "#/home";
    render();
  });
}

window.__roowadRender = render;
window.addEventListener("hashchange", render);
initPlatform().then(render).catch(render);
