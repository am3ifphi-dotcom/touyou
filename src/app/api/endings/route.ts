import { sql } from "drizzle-orm";
import { db } from "@/db";
import { endingCounts } from "@/db/schema";

export const dynamic = "force-dynamic";

const VALID = new Set(["omo", "ha", "maa", "hon", "shot", "true"]);

export async function GET() {
  try {
    const rows = await db.select().from(endingCounts);
    const counts: Record<string, number> = {};
    for (const r of rows) counts[r.ending] = r.count;
    return Response.json({ ok: true, counts });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { ending?: string };
    const ending = body.ending ?? "";
    if (!VALID.has(ending)) return Response.json({ ok: false }, { status: 400 });
    const [row] = await db
      .insert(endingCounts)
      .values({ ending, count: 1 })
      .onConflictDoUpdate({
        target: endingCounts.ending,
        set: { count: sql`${endingCounts.count} + 1` },
      })
      .returning();
    return Response.json({ ok: true, count: row.count });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
