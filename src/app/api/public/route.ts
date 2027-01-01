import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leads, reviews } from "@/db/schema";

export async function GET(request: Request) {
  const type = new URL(request.url).searchParams.get("type") ?? "reviews";
  if (type === "reviews") {
    try {
      const rows = await db
        .select()
        .from(reviews)
        .where(eq(reviews.approved, true))
        .orderBy(desc(reviews.featured), desc(reviews.createdAt))
        .limit(12);
      return NextResponse.json({ items: rows });
    } catch {
      return NextResponse.json({ items: [] });
    }
  }
  return NextResponse.json({ items: [] });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || !body.type) return NextResponse.json({ error: "type required" }, { status: 400 });

  if (body.type === "lead") {
    const parentName = String(body.parentName ?? "").trim().slice(0, 80);
    const contact = String(body.contact ?? "").trim().slice(0, 120);
    if (parentName.length < 2 || contact.length < 4) {
      return NextResponse.json({ error: "name and contact required" }, { status: 400 });
    }
    const childAge = Number(body.childAge);
    const [lead] = await db
      .insert(leads)
      .values({
        parentName,
        contact,
        childName: String(body.childName ?? "").trim().slice(0, 60) || null,
        childAge: Number.isFinite(childAge) && childAge > 0 ? Math.round(childAge) : null,
        plan: String(body.plan ?? "").slice(0, 80) || null,
        message: String(body.message ?? "").slice(0, 1000) || null,
        status: "new",
      })
      .returning({ id: leads.id });
    if (!lead) {
      return NextResponse.json({ error: "Service temporarily unavailable (database offline)" }, { status: 503 });
    }
    return NextResponse.json({ ok: true, id: lead.id }, { status: 201 });
  }

  if (body.type === "review") {
    const authorName = String(body.authorName ?? "").trim().slice(0, 80);
    const content = String(body.content ?? "").trim().slice(0, 1200);
    if (authorName.length < 2 || content.length < 8) {
      return NextResponse.json({ error: "name and content required" }, { status: 400 });
    }
    const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));
    const childAge = Number(body.childAge);
    const [review] = await db
      .insert(reviews)
      .values({
        authorName,
        role: String(body.role ?? "ولي أمر").slice(0, 120),
        childAge: Number.isFinite(childAge) && childAge > 0 ? Math.round(childAge) : null,
        rating,
        content,
        approved: false,
        featured: false,
      })
      .returning({ id: reviews.id });
    if (!review) {
      return NextResponse.json({ error: "Service temporarily unavailable (database offline)" }, { status: 503 });
    }
    return NextResponse.json({ ok: true, id: review.id, note: "شكرًا! سيظهر رأيك بعد مراجعة المدرب." }, { status: 201 });
  }

  return NextResponse.json({ error: "unknown type" }, { status: 400 });
}

// Keep asc import used for potential ordered public queries tree-shaking consistency.
void asc;
