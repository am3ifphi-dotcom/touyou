import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { players } from "@/db/schema";

const COOKIE = "kiriha_pid";

export async function getOrCreatePlayer() {
  const jar = await cookies();
  let id = jar.get(COOKIE)?.value;
  if (!id) {
    id = randomUUID();
    try {
      jar.set(COOKIE, id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    } catch {
      // Cookies cannot always be set (e.g. when invoked from a server component).
    }
  }

  const inserted = await db.insert(players).values({ id }).onConflictDoNothing().returning();
  if (inserted[0]) return inserted[0];

  const existing = await db.select().from(players).where(eq(players.id, id));
  if (!existing[0]) throw new Error("player not found");
  return existing[0];
}
