import { tracks, lessons } from "../assets/js/data.js";

const fail = msg => { console.error("✗ " + msg); process.exit(1); };
if (tracks.length !== 4) fail(`expected 4 tracks, got ${tracks.length}`);
if (lessons.length !== 50) fail(`expected 50 lessons, got ${lessons.length}`);
const counts = tracks.map(t => t.lessonIds.length).join(",");
if (counts !== "19,13,10,8") fail(`track lesson counts ${counts} != 19,13,10,8`);

const ids = new Set();
const required = [
  "id", "track", "title", "ages", "duration", "objective", "hook", "teacherScript",
  "example", "activity", "promptExample", "checkQuestion", "mission", "keyIdea"
];
for (const l of lessons) {
  for (const f of required) if (l[f] === undefined || l[f] === "" || (Array.isArray(l[f]) && !l[f].length)) fail(`lesson ${l.id} missing ${f}`);
  if (ids.has(l.id)) fail(`duplicate lesson id ${l.id}`);
  ids.add(l.id);
  if (!l.ageAdaptation?.["6-9"] || !l.ageAdaptation?.["10-13"]) fail(`lesson ${l.id} missing ageAdaptation`);
}
for (const t of tracks) {
  if (!t.objectives?.length) fail(`track ${t.id} missing objectives`);
  if (!t.capstone) fail(`track ${t.id} missing capstone`);
  if (!t.image) fail(`track ${t.id} missing image`);
  if (!t.quizId || !t.quizLessonId) fail(`track ${t.id} missing quiz linkage`);
  for (const id of t.lessonIds) if (!ids.has(id)) fail(`track ${t.id} references unknown lesson ${id}`);
}
console.log(`✓ ${tracks.length} tracks, ${lessons.length} lessons (${counts}), all v3 fields & quiz linkages intact`);
