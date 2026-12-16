import { eq } from "drizzle-orm";
import { db } from "@/db";
import { players } from "@/db/schema";
import { getOrCreatePlayer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const p = await getOrCreatePlayer();
    return Response.json({ ok: true, state: p.state ?? null });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { state?: Record<string, unknown> };
    if (!body.state || typeof body.state !== "object") {
      return Response.json({ ok: false }, { status: 400 });
    }
    const p = await getOrCreatePlayer();
    await db
      .update(players)
      .set({ state: body.state, updatedAt: new Date() })
      .where(eq(players.id, p.id));
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
