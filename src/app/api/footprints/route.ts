import { desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { footprints } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db
      .select({ x: footprints.x, y: footprints.y })
      .from(footprints)
      .orderBy(desc(footprints.id))
      .limit(600);
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(footprints);
    return Response.json({ ok: true, points: rows, total: Number(count) });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { x?: number; y?: number };
    const x = Number(body.x);
    const y = Number(body.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
      return Response.json({ ok: false }, { status: 400 });
    }
    await db.insert(footprints).values({ x, y });
    const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(footprints);
    return Response.json({ ok: true, total: Number(count) });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
