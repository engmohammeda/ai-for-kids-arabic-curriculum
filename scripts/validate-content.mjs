// التحقق من سلامة بنك الأسئلة ومطابقته لمفتاح التصحيح الخادمي.
import { QUESTIONS, QUIZZES } from "../assets/js/quiz-data.js";
import { ANSWER_KEY, QUIZ_DEFS } from "../api/_quiz-key.js";

const fail = msg => { console.error("✗ " + msg); process.exit(1); };
const qids = Object.keys(QUESTIONS);
if (qids.length !== 40) fail(`expected 40 questions, got ${qids.length}`);
const dist = [0, 0, 0, 0];
for (const id of qids) {
  const q = QUESTIONS[id];
  if (!q.prompt || !q.concept) fail(`question ${id} missing prompt/concept`);
  if (!Array.isArray(q.options) || q.options.length !== 4 || q.options.some(o => !o || typeof o !== "string")) fail(`question ${id} needs 4 non-empty options`);
  const key = ANSWER_KEY[id];
  if (!key || !Number.isInteger(key.correct) || key.correct < 0 || key.correct > 3) fail(`missing/invalid answer key for ${id}`);
  if (!key.explanation || key.explanation.length < 20) fail(`missing explanation for ${id}`);
  dist[key.correct]++;
}
if (dist.some(n => n < 6)) fail(`answer positions too skewed: ${dist.join(",")}`);
if (QUIZZES.length !== 5) fail(`expected 5 quizzes, got ${QUIZZES.length}`);
for (const q of QUIZZES) {
  const def = QUIZ_DEFS[q.id];
  if (!def) fail(`missing server def for ${q.id}`);
  if (def.passScore !== q.passScore) fail(`passScore mismatch for ${q.id}`);
  if (def.questionIds.join(",") !== q.questionIds.join(",")) fail(`questionIds mismatch for ${q.id}`);
  if (new Set(q.questionIds).size !== q.questionIds.length) fail(`duplicate question in ${q.id}`);
  for (const id of q.questionIds) if (!QUESTIONS[id]) fail(`${q.id} references unknown ${id}`);
}
console.log(`✓ ${qids.length} questions, ${QUIZZES.length} quizzes, server/client aligned, answer balance ${dist.join("/")}`);
