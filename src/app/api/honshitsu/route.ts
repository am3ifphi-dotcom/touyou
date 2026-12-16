import { desc } from "drizzle-orm";
import { db } from "@/db";
import { honshitsu } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await db.select().from(honshitsu).orderBy(desc(honshitsu.id)).limit(30);
    return Response.json({ ok: true, items: rows });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { body?: string };
    const text = (body.body ?? "").trim().slice(0, 140);
    if (!text) return Response.json({ ok: false }, { status: 400 });
    const [row] = await db.insert(honshitsu).values({ body: text }).returning();
    return Response.json({ ok: true, item: row });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
