import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../assets/js/data.js", import.meta.url), "utf8");
const window = {};
eval(src.replace("window.CURRICULUM", "window.CURRICULUM"));
const { tracks, lessons } = window.CURRICULUM;
const fail = msg => { console.error("✗ " + msg); process.exit(1); };
if (tracks.length !== 4) fail(`expected 4 tracks, got ${tracks.length}`);
if (lessons.length !== 50) fail(`expected 50 lessons, got ${lessons.length}`);
const counts = tracks.map(t => t.lessonIds.length).join(",");
if (counts !== "19,13,10,8") fail(`track lesson counts ${counts} != 19,13,10,8`);
const ids = new Set();
const required = ["id","track","title","ages","duration","objective","hook","teacherScript","example","activity","promptExample","checkQuestion","mission"];
for (const l of lessons) {
  for (const f of required) if (l[f] === undefined || l[f] === "" || (Array.isArray(l[f]) && !l[f].length)) fail(`lesson ${l.id} missing ${f}`);
  if (ids.has(l.id)) fail(`duplicate lesson id ${l.id}`);
  ids.add(l.id);
}
console.log(`✓ ${tracks.length} tracks, ${lessons.length} lessons (${counts}), all required fields present`);
