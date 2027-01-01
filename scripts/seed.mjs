// Idempotent database seeder: curriculum (4 tracks / 50 lessons), quiz bank, starter reviews.
// Run with: node scripts/seed.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import pg from "pg";
import dotenv from "dotenv";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
dotenv.config({ path: join(root, ".env") });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is missing.");
  process.exit(1);
}

const curriculum = JSON.parse(readFileSync(join(root, "src/data/curriculum.json"), "utf8"));
const quizzes = JSON.parse(readFileSync(join(root, "src/data/quizzes.json"), "utf8"));
const reviews = JSON.parse(readFileSync(join(root, "src/data/reviews.json"), "utf8"));

const pool = new pg.Pool({ connectionString });

async function main() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    /* Tracks */
    for (const t of curriculum.tracks) {
      await client.query(
        `INSERT INTO tracks (id, number, slug, title, subtitle, description, color, icon, image, objectives, capstone)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         ON CONFLICT (id) DO UPDATE SET
           number = EXCLUDED.number, slug = EXCLUDED.slug, title = EXCLUDED.title,
           subtitle = EXCLUDED.subtitle, description = EXCLUDED.description, color = EXCLUDED.color,
           icon = EXCLUDED.icon, image = EXCLUDED.image, objectives = EXCLUDED.objectives, capstone = EXCLUDED.capstone`,
        [
          t.id,
          t.number,
          `track-${t.number}`,
          t.title,
          t.subtitle ?? "",
          t.description ?? "",
          t.color ?? "#6c52ff",
          t.icon ?? "✦",
          `/images/track-${t.number}.png`,
          JSON.stringify(t.objectives ?? []),
          t.capstone ?? "",
        ],
      );
    }
    console.log(`✓ ${curriculum.tracks.length} tracks upserted`);

    /* Lessons */
    let lessonCount = 0;
    for (const l of curriculum.lessons) {
      await client.query(
        `INSERT INTO lessons (
           id, track_id, order_index, title, ages, suitable_for_11, duration_min,
           objective, hook, teacher_script, example, activity, prompt_example, check_question,
           mission, key_idea, real_example, misconception, age_adaptation
         ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         ON CONFLICT (id) DO UPDATE SET
           track_id = EXCLUDED.track_id, order_index = EXCLUDED.order_index, title = EXCLUDED.title,
           ages = EXCLUDED.ages, suitable_for_11 = EXCLUDED.suitable_for_11, duration_min = EXCLUDED.duration_min,
           objective = EXCLUDED.objective, hook = EXCLUDED.hook, teacher_script = EXCLUDED.teacher_script,
           example = EXCLUDED.example, activity = EXCLUDED.activity, prompt_example = EXCLUDED.prompt_example,
           check_question = EXCLUDED.check_question, mission = EXCLUDED.mission, key_idea = EXCLUDED.key_idea,
           real_example = EXCLUDED.real_example, misconception = EXCLUDED.misconception,
           age_adaptation = EXCLUDED.age_adaptation`,
        [
          l.id,
          l.track,
          l.order,
          l.title,
          JSON.stringify(l.ages ?? []),
          !!l.suitableFor11,
          l.duration ?? 20,
          l.objective ?? null,
          l.hook ?? null,
          JSON.stringify(l.teacherScript ?? []),
          l.example ?? null,
          l.activity ?? null,
          l.promptExample ?? null,
          l.checkQuestion ?? null,
          l.mission ?? null,
          l.keyIdea ?? null,
          l.realExample ?? null,
          l.misconception ?? null,
          JSON.stringify(l.ageAdaptation ?? {}),
        ],
      );
      lessonCount += 1;
    }
    console.log(`✓ ${lessonCount} lessons upserted`);

    /* Quiz questions */
    let questionCount = 0;
    for (const quiz of quizzes.quizzes) {
      for (const q of quiz.questions) {
        questionCount += 1;
        await client.query(
          `INSERT INTO quiz_questions (id, track_id, order_index, lesson_id, question, options, correct_index, explanation)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (id) DO UPDATE SET
             track_id = EXCLUDED.track_id, order_index = EXCLUDED.order_index, lesson_id = EXCLUDED.lesson_id,
             question = EXCLUDED.question, options = EXCLUDED.options, correct_index = EXCLUDED.correct_index,
             explanation = EXCLUDED.explanation`,
          [
            q.id,
            quiz.trackId,
            questionCount,
            q.lessonId ?? null,
            q.question,
            JSON.stringify(q.options),
            q.correctIndex,
            q.explanation ?? null,
          ],
        );
      }
    }
    console.log(`✓ ${questionCount} quiz questions upserted`);

    /* Starter reviews (only when empty so owner edits are preserved) */
    const reviewCount = await client.query(`SELECT count(*)::int AS n FROM reviews`);
    if (reviewCount.rows[0].n === 0) {
      for (const r of reviews) {
        await client.query(
          `INSERT INTO reviews (author_name, role, child_age, rating, content, approved, featured)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [r.authorName, r.role ?? null, r.childAge ?? null, r.rating ?? 5, r.content, !!r.approved, !!r.featured],
        );
      }
      console.log(`✓ ${reviews.length} starter reviews inserted`);
    } else {
      console.log(`• reviews table not empty (${reviewCount.rows[0].n}), skipped`);
    }

    await client.query("COMMIT");
    console.log("🌱 Seeding complete.");
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

main();
