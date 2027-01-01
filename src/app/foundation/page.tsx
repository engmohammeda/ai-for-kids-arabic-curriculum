import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/content";
import { FoundationDeckClient } from "@/components/foundation-deck";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "الجلسة الأولى التأسيسية · العرض التقديمي ودليل المدرب",
  description:
    "العرض التقديمي الاحترافي ودليل المدرب للجلسة الأولى التأسيسية التقييمية (35 دقيقة) — خاص بالمدرب محمد البخيتي.",
};

export default async function FoundationSessionPage({
  searchParams,
}: {
  searchParams: Promise<{ present?: string }>;
}) {
  const session = await getSession();
  if (session.role === "visitor") redirect("/login");
  if (session.role === "student") redirect("/classroom");

  const { present } = await searchParams;
  return <FoundationDeckClient initialPresent={present === "1"} />;
}
