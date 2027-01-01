import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock, ArrowRight } from "lucide-react";
import { getSession, getCurriculum } from "@/lib/content";
import { QuizPlayerClient } from "@/components/quiz-player";
import { BRAND } from "@/lib/core";

export const dynamic = "force-dynamic";

export default async function QuizTrackPage({ params }: { params: Promise<{ trackId: string }> }) {
  const { trackId } = await params;
  const session = await getSession();

  if (session.role === "visitor") {
    redirect("/login");
  }

  if (session.role === "student") {
    const { lessons } = await getCurriculum();
    const unlockedSet = new Set(session.learner.unlockedLessons);
    const unlockedTracks = new Set(lessons.filter((l) => unlockedSet.has(l.id)).map((l) => l.track));
    const allowed = trackId === "mixed" ? unlockedTracks.size >= 2 : unlockedTracks.has(trackId);

    if (!allowed) {
      return (
        <div className="bg-mesh grid min-h-[75vh] place-items-center px-5 py-20">
          <div className="card max-w-lg p-10 text-center shadow-soft">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-[1.8rem] bg-brand-50 text-brand-700"><Lock size={34} /></span>
            <h1 className="mt-6 text-2xl font-bold text-ink-950">هذا الاختبار لم يُفتح لك بعد</h1>
            <p className="mt-3 text-[15px] leading-8 text-ink-500">
              يُفتح اختبار كل جزيرة بعد أن تبدأ حصصها مع المدرب {BRAND.trainer}.
            </p>
            <Link href="/quiz" className="btn-primary mt-7 inline-flex">
              <ArrowRight size={17} /> العودة للاختبارات المتاحة
            </Link>
          </div>
        </div>
      );
    }
  }

  return <QuizPlayerClient trackId={trackId} role={session.role} hasLearner={session.role === "student"} />;
}
