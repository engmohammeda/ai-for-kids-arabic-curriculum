import "server-only";
import { cookies } from "next/headers";
import curriculumJson from "@/data/curriculum.json";
import reviewsJson from "@/data/reviews.json";
import { db } from "@/db";
import {
  tracks as tracksTable,
  lessons as lessonsTable,
  reviews as reviewsTable,
  learners as learnersTable,
  lessonProgress as lessonProgressTable,
} from "@/db/schema";
import { asc, desc, eq } from "drizzle-orm";
import { LEARNER_COOKIE, TEACHER_COOKIE, type UserRole } from "@/lib/core";
import { verifyTeacherToken } from "@/lib/auth";

/* ---------------------------------- Types ---------------------------------- */

export type AgeBand = "6-9" | "10-13";
export type AgeAdaptation = Partial<Record<AgeBand, string>>;

export interface Lesson {
  id: string;
  track: string;
  trackNumber: number;
  order: number;
  title: string;
  ages: string[];
  suitableFor11: boolean;
  duration: number;
  objective?: string;
  hook?: string;
  teacherScript?: string[];
  example?: string;
  activity?: string;
  promptExample?: string;
  checkQuestion?: string;
  mission?: string;
  keyIdea?: string;
  realExample?: string;
  misconception?: string;
  ageAdaptation?: AgeAdaptation;
}

export interface Track {
  id: string;
  number: number;
  title: string;
  subtitle?: string;
  color: string;
  icon: string;
  description?: string;
  lessonIds: string[];
  objectives?: string[];
  capstone?: string;
  image?: string;
  lessons?: Lesson[];
}

export interface Review {
  id?: string;
  authorName: string;
  role?: string | null;
  childAge?: number | null;
  rating: number;
  content: string;
  featured?: boolean;
}

export interface LearnerBrief {
  id: string;
  name: string;
  username: string | null;
  age: number | null;
  avatar: string | null;
  unlockedLessons: string[];
}

export type SessionInfo =
  | { role: "teacher"; learner: null }
  | { role: "student"; learner: LearnerBrief }
  | { role: "visitor"; learner: null };

/* --------------------------- Static fallback data -------------------------- */

const staticTracks: Track[] = (curriculumJson.tracks as unknown as Track[]).map((t) => ({
  ...t,
  image: `/images/track-${t.number}.jpg`,
}));

const staticLessons: Lesson[] = curriculumJson.lessons as unknown as Lesson[];

/* --------------------------------- Session --------------------------------- */

export async function getSession(): Promise<SessionInfo> {
  try {
    const store = await cookies();
    const teacherCookie = store.get(TEACHER_COOKIE)?.value;
    if (verifyTeacherToken(teacherCookie)) {
      return { role: "teacher", learner: null };
    }

    const token = store.get(LEARNER_COOKIE)?.value;
    if (!token) return { role: "visitor", learner: null };

    const rows = await db
      .select({
        id: learnersTable.id,
        name: learnersTable.name,
        username: learnersTable.username,
        age: learnersTable.age,
        avatar: learnersTable.avatar,
        unlockedLessons: learnersTable.unlockedLessons,
      })
      .from(learnersTable)
      .where(eq(learnersTable.token, token))
      .limit(1);

    if (!rows[0]) return { role: "visitor", learner: null };

    // Merge unlockedLessons with any lesson already marked in lesson_progress so existing students keep access to completed lessons.
    const progressRows = await db
      .select({ lessonId: lessonProgressTable.lessonId })
      .from(lessonProgressTable)
      .where(eq(lessonProgressTable.learnerId, rows[0].id));

    const merged = Array.from(
      new Set([...(rows[0].unlockedLessons ?? []), ...progressRows.map((p) => p.lessonId)]),
    );

    return {
      role: "student",
      learner: {
        id: rows[0].id,
        name: rows[0].name,
        username: rows[0].username,
        age: rows[0].age,
        avatar: rows[0].avatar,
        unlockedLessons: merged,
      },
    };
  } catch {
    return { role: "visitor", learner: null };
  }
}

export async function getCurrentLearner(): Promise<LearnerBrief | null> {
  const session = await getSession();
  return session.role === "student" ? session.learner : null;
}

export function sanitizeLessonForRole(lesson: Lesson, role: UserRole): Lesson {
  if (role === "teacher") return lesson;
  const { teacherScript: _omit, ...rest } = lesson;
  void _omit;
  return rest;
}

/* -------------------------------- Loaders ---------------------------------- */

export async function getCurriculum(): Promise<{ tracks: Track[]; lessons: Lesson[] }> {
  try {
    const [dbTracks, dbLessons] = await Promise.all([
      db.select().from(tracksTable).orderBy(asc(tracksTable.number)),
      db.select().from(lessonsTable).orderBy(asc(lessonsTable.orderIndex)),
    ]);

    if (dbTracks.length === 0 || dbLessons.length === 0) {
      return { tracks: staticTracks, lessons: staticLessons };
    }

    const numberById = new Map(dbTracks.map((t) => [t.id, t.number]));

    const lessons: Lesson[] = dbLessons.map((l) => ({
      id: l.id,
      track: l.trackId,
      trackNumber: numberById.get(l.trackId) ?? 1,
      order: l.orderIndex,
      title: l.title,
      ages: (l.ages as string[] | null) ?? [],
      suitableFor11: l.suitableFor11 ?? false,
      duration: l.durationMin ?? 20,
      objective: l.objective ?? undefined,
      hook: l.hook ?? undefined,
      teacherScript: (l.teacherScript as string[] | null) ?? undefined,
      example: l.example ?? undefined,
      activity: l.activity ?? undefined,
      promptExample: l.promptExample ?? undefined,
      checkQuestion: l.checkQuestion ?? undefined,
      mission: l.mission ?? undefined,
      keyIdea: l.keyIdea ?? undefined,
      realExample: l.realExample ?? undefined,
      misconception: l.misconception ?? undefined,
      ageAdaptation: (l.ageAdaptation as AgeAdaptation | null) ?? undefined,
    }));

    const tracks: Track[] = dbTracks.map((t) => {
      const trackLessons = lessons.filter((l) => l.track === t.id).sort((a, b) => a.order - b.order);
      return {
        id: t.id,
        number: t.number,
        title: t.title,
        subtitle: t.subtitle ?? "",
        color: t.color ?? "#6c52ff",
        icon: t.icon ?? "✦",
        description: t.description ?? "",
        objectives: (t.objectives as string[] | null) ?? [],
        capstone: t.capstone ?? "",
        image: t.image ?? `/images/track-${t.number}.jpg`,
        lessonIds: trackLessons.map((l) => l.id),
      };
    });

    return { tracks, lessons };
  } catch (error) {
    console.error("[content] Database curriculum load failed, using static curriculum:", error);
    return { tracks: staticTracks, lessons: staticLessons };
  }
}

export async function getTracksWithLessons(): Promise<Track[]> {
  const { tracks, lessons } = await getCurriculum();
  const byTrack = new Map<string, Lesson[]>();
  for (const lesson of lessons) {
    const list = byTrack.get(lesson.track) ?? [];
    list.push(lesson);
    byTrack.set(lesson.track, list);
  }
  return tracks.map((track) => ({
    ...track,
    lessons: (byTrack.get(track.id) ?? []).sort((a, b) => a.order - b.order),
  }));
}

export async function getLessonById(id: string): Promise<{ lesson: Lesson | null; track: Track | null }> {
  const { tracks, lessons } = await getCurriculum();
  const lesson = lessons.find((l) => l.id === id) ?? null;
  const track = lesson ? tracks.find((t) => t.id === lesson.track) ?? null : null;
  return { lesson, track };
}

export async function getApprovedReviews(): Promise<Review[]> {
  try {
    const rows = await db
      .select()
      .from(reviewsTable)
      .where(eq(reviewsTable.approved, true))
      .orderBy(desc(reviewsTable.featured), desc(reviewsTable.createdAt))
      .limit(6);
    if (rows.length === 0) return reviewsJson as Review[];
    return rows.map((r) => ({
      id: r.id,
      authorName: r.authorName,
      role: r.role,
      childAge: r.childAge,
      rating: r.rating ?? 5,
      content: r.content,
      featured: r.featured ?? false,
    }));
  } catch (error) {
    console.error("[content] Reviews load failed, using static reviews:", error);
    return reviewsJson as Review[];
  }
}
