import * as React from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/content";
import { CurriculumExplorerClient } from "@/components/curriculum-explorer";

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  const session = await getSession();
  if (session.role === "visitor") redirect("/login");
  if (session.role === "student") redirect("/classroom");

  return (
    <React.Suspense fallback={<div className="container-x py-32 text-center text-lg font-bold text-ink-400">جارٍ تجهيز المنهج…</div>}>
      <CurriculumExplorerClient />
    </React.Suspense>
  );
}
