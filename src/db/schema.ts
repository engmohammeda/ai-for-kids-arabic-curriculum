import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uuid,
  unique,
  index,
} from "drizzle-orm/pg-core";

/* ---------------- Curriculum (seeded from the open-source Arabic curriculum) ---------------- */

export const tracks = pgTable("tracks", {
  id: text("id").primaryKey(),
  number: integer("number").notNull().unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle"),
  description: text("description"),
  color: text("color").default("#6d5df6"),
  icon: text("icon"),
  image: text("image"),
  objectives: jsonb("objectives").$type<string[]>().default([]),
  capstone: text("capstone"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const lessons = pgTable(
  "lessons",
  {
    id: text("id").primaryKey(),
    trackId: text("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    orderIndex: integer("order_index").notNull(),
    title: text("title").notNull(),
    ages: jsonb("ages").$type<string[]>().default([]),
    suitableFor11: boolean("suitable_for_11").default(false),
    durationMin: integer("duration_min").default(20),
    objective: text("objective"),
    hook: text("hook"),
    teacherScript: jsonb("teacher_script").$type<string[]>().default([]),
    example: text("example"),
    activity: text("activity"),
    promptExample: text("prompt_example"),
    checkQuestion: text("check_question"),
    mission: text("mission"),
    keyIdea: text("key_idea"),
    realExample: text("real_example"),
    misconception: text("misconception"),
    ageAdaptation: jsonb("age_adaptation").$type<Record<string, string>>().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [index("lessons_track_idx").on(table.trackId)],
);

export const quizQuestions = pgTable(
  "quiz_questions",
  {
    id: text("id").primaryKey(),
    trackId: text("track_id").notNull(),
    orderIndex: integer("order_index").notNull(),
    lessonId: text("lesson_id"),
    question: text("question").notNull(),
    options: jsonb("options").$type<string[]>().notNull(),
    correctIndex: integer("correct_index").notNull(),
    explanation: text("explanation"),
  },
  (table) => [index("quiz_track_idx").on(table.trackId)],
);

/* ---------------- Learners & progress ---------------- */

export const learners = pgTable("learners", {
  id: uuid("id").defaultRandom().primaryKey(),
  token: text("token").notNull().unique(),
  username: text("username").unique(),
  passwordHash: text("password_hash"),
  name: text("name").notNull(),
  age: integer("age"),
  avatar: text("avatar").default("🚀"),
  unlockedLessons: jsonb("unlocked_lessons").$type<string[]>().default([]),
  teacherNotes: text("teacher_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    learnerId: uuid("learner_id")
      .notNull()
      .references(() => learners.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    status: text("status").default("completed"),
    notes: text("notes"),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [unique("lesson_progress_unique").on(table.learnerId, table.lessonId)],
);

export const quizAttempts = pgTable(
  "quiz_attempts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    learnerId: uuid("learner_id").references(() => learners.id, { onDelete: "set null" }),
    learnerName: text("learner_name"),
    trackId: text("track_id").notNull(),
    score: integer("score").notNull(),
    total: integer("total").notNull(),
    answers: jsonb("answers").$type<unknown>(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  },
  (table) => [index("attempts_learner_idx").on(table.learnerId)],
);

/* ---------------- Growth: leads (enrollment) & reviews ---------------- */

export const leads = pgTable("leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  parentName: text("parent_name").notNull(),
  contact: text("contact").notNull(),
  childName: text("child_name"),
  childAge: integer("child_age"),
  plan: text("plan"),
  message: text("message"),
  status: text("status").default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});

export const reviews = pgTable("reviews", {
  id: uuid("id").defaultRandom().primaryKey(),
  authorName: text("author_name").notNull(),
  role: text("role"),
  childAge: integer("child_age"),
  rating: integer("rating").default(5),
  content: text("content").notNull(),
  approved: boolean("approved").default(false),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
});
