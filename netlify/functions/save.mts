import type { Config, Context } from "@netlify/functions";
import { getUser } from "@netlify/identity";
import { db } from "../../db/index.js";
import { results } from "../../db/schema.js";

const RELATIONSHIPS = new Set(["close", "friends", "crush", "stranger"]);

export default async (req: Request, _context: Context) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const user = await getUser();
  if (!user) {
    return new Response(JSON.stringify({ error: "Please sign in first." }), {
      status: 401,
      headers: { "content-type": "application/json" },
    });
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const nameA = String(body?.nameA ?? "").trim().slice(0, 60);
  const nameB = String(body?.nameB ?? "").trim().slice(0, 60);
  const relationship = String(body?.relationship ?? "");
  const score = Number(body?.score);
  const verdict = String(body?.verdict ?? "").trim().slice(0, 200);

  if (!nameA || !nameB || !RELATIONSHIPS.has(relationship) ||
      !Number.isFinite(score) || score < 0 || score > 100) {
    return new Response(JSON.stringify({ error: "Invalid result data." }), {
      status: 400,
      headers: { "content-type": "application/json" },
    });
  }

  const [row] = await db
    .insert(results)
    .values({
      userId: user.id,
      userEmail: user.email ?? "",
      userName: user.name ?? null,
      nameA,
      nameB,
      relationship,
      score: Math.round(score),
      verdict,
    })
    .returning({ id: results.id });

  return Response.json({ ok: true, id: row.id });
};

export const config: Config = {
  path: "/api/save",
};
