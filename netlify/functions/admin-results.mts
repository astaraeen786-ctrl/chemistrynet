import type { Config } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { desc, ilike, or, sql } from "drizzle-orm";
import { db } from "../../db/index.js";
import { results } from "../../db/schema.js";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", "cache-control": "private, no-store" },
  });
}

export default async (req: Request) => {
  if (req.method !== "GET") return new Response("Method not allowed", { status: 405 });

  const user = await getUser();
  if (!user) return json({ error: "Please sign in." }, 401);
  if (!user.roles?.includes("admin")) return json({ error: "Admins only." }, 403);

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 100);
  const limit = Math.min(Math.max(Number(url.searchParams.get("limit")) || 100, 1), 500);

  const pattern = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
  const where = q
    ? or(
        ilike(results.userEmail, pattern),
        ilike(results.userName, pattern),
        ilike(results.nameA, pattern),
        ilike(results.nameB, pattern),
        ilike(results.verdict, pattern),
      )
    : undefined;

  const rows = await db
    .select()
    .from(results)
    .where(where)
    .orderBy(desc(results.createdAt))
    .limit(limit);

  const [stats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      people: sql<number>`count(distinct ${results.userEmail})::int`,
      avg: sql<number>`coalesce(round(avg(${results.score})), 0)::int`,
    })
    .from(results);

  return json({ rows, stats });
};

export const config: Config = {
  path: "/api/admin/results",
};
