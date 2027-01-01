// تصحيح الاختبارات على الخادم: الإجابات الصحيحة لا تغادر api/_quiz-key.js.
// يحفظ نتيجة كل محاولة ويُرجع شرحًا تربويًا لكل سؤال.
import { requireDb, readBody, sendJson, fail, currentUser } from "./_lib.js";
import { ANSWER_KEY, QUIZ_DEFS } from "./_quiz-key.js";

function mastery(percent) {
  if (percent >= 90) return { label: "إتقان متميز", level: "excellent" };
  if (percent >= 70) return { label: "أتقن المهارة", level: "good" };
  if (percent >= 50) return { label: "تقدّم جيد، يحتاج مراجعة", level: "developing" };
  return { label: "بداية الرحلة، أعد المحاولة بعد المراجعة", level: "review" };
}

export default async function handler(req, res) {
  const sql = await requireDb(res);
  if (!sql) return;
  const user = await currentUser(sql, req);

  if (req.method === "GET") {
    if (!user) return fail(res, 401, "سجّل الدخول لعرض سجل نتائجك.");
    const rows = await sql`
      SELECT id, quiz_id, score, total, created_at FROM quiz_attempts
      WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 60`;
    const attempts = rows.map(r => ({
      id: r.id, quizId: r.quiz_id, score: r.score, total: r.total,
      percent: Math.round(r.score / r.total * 100), createdAt: r.created_at
    }));
    const best = {};
    for (const a of attempts) {
      if (!best[a.quizId] || a.percent > best[a.quizId].percent) best[a.quizId] = a;
    }
    return sendJson(res, 200, { ok: true, attempts, best });
  }

  if (req.method !== "POST") return fail(res, 405, "طريقة غير مدعومة.");

  const body = await readBody(req);
  const def = Object.hasOwn(QUIZ_DEFS, body.quizId) ? QUIZ_DEFS[body.quizId] : null;
  if (!def) return fail(res, 400, "اختبار غير معروف.");
  const answers = body.answers;
  if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
    return fail(res, 400, "الإجابات غير صالحة.");
  }

  const review = [];
  let score = 0;
  for (const qid of def.questionIds) {
    const key = ANSWER_KEY[qid];
    if (!key) return fail(res, 500, "مفتاح التصحيح غير مكتمل.");
    const selected = Number.isInteger(answers[qid]) ? answers[qid] : -1;
    const isCorrect = selected === key.correct;
    if (isCorrect) score++;
    review.push({
      questionId: qid,
      selected,
      correct: key.correct,
      isCorrect,
      explanation: key.explanation
    });
  }

  const total = def.questionIds.length;
  const percent = Math.round(score / total * 100);
  const passed = score >= def.passScore;
  let attempts = [];
  let best = {};
  let attemptId = null;

  if (user) {
    const saved = await sql`
      INSERT INTO quiz_attempts (user_id, quiz_id, score, total, answers)
      VALUES (${user.id}, ${body.quizId}, ${score}, ${total}, ${JSON.stringify(answers)}::jsonb)
      RETURNING id`;
    attemptId = saved[0].id;
    const rows = await sql`
      SELECT id, quiz_id, score, total, created_at FROM quiz_attempts
      WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 60`;
    attempts = rows.map(r => ({
      id: r.id, quizId: r.quiz_id, score: r.score, total: r.total,
      percent: Math.round(r.score / r.total * 100), createdAt: r.created_at
    }));
    for (const a of attempts) {
      if (!best[a.quizId] || a.percent > best[a.quizId].percent) best[a.quizId] = a;
    }
  }

  return sendJson(res, 201, {
    ok: true,
    attemptId,
    quizId: body.quizId,
    score,
    total,
    passScore: def.passScore,
    percent,
    passed,
    mastery: mastery(percent),
    review,
    attempts,
    best
  });
}
