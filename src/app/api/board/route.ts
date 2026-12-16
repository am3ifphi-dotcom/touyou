import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { GOKAKU_SEED, HEIKATSU_SEED } from "@/lib/game/data";

export const dynamic = "force-dynamic";

const THREADS: Record<string, { start: number; seed: { name: string; body: string }[]; defaultName: string }> = {
  heikatsu: { start: 600, seed: HEIKATSU_SEED, defaultName: "名無しの地形図好き" },
  gokaku: { start: 210, seed: GOKAKU_SEED, defaultName: "内緒さん" },
};

async function ensureSeed(thread: string) {
  const conf = THREADS[thread];
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(posts)
    .where(eq(posts.thread, thread));
  if (Number(count) > 0) return;
  await db.insert(posts).values(
    conf.seed.map((s, i) => ({ thread, number: conf.start + i, name: s.name, body: s.body })),
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const thread = url.searchParams.get("thread") ?? "heikatsu";
  if (!THREADS[thread]) return Response.json({ ok: false }, { status: 400 });
  try {
    await ensureSeed(thread);
    const rows = await db
      .select()
      .from(posts)
      .where(eq(posts.thread, thread))
      .orderBy(asc(posts.number))
      .limit(200);
    return Response.json({ ok: true, posts: rows });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { thread?: string; name?: string; body?: string };
    const thread = body.thread ?? "heikatsu";
    const conf = THREADS[thread];
    if (!conf) return Response.json({ ok: false }, { status: 400 });
    const text = (body.body ?? "").trim().slice(0, 300);
    if (!text) return Response.json({ ok: false, error: "empty" }, { status: 400 });
    const name = (body.name ?? "").trim().slice(0, 30) || conf.defaultName;
    await ensureSeed(thread);
    const [{ max }] = await db
      .select({ max: sql<number>`coalesce(max(${posts.number}), ${conf.start - 1})::int` })
      .from(posts)
      .where(eq(posts.thread, thread));
    const [row] = await db
      .insert(posts)
      .values({ thread, number: Number(max) + 1, name, body: text })
      .returning();
    return Response.json({ ok: true, post: row });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
}
