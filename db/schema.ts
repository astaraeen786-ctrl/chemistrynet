import { pgTable, serial, text, integer, timestamp, index } from "drizzle-orm/pg-core";

// One row per compatibility reading, tied to the signed-in Google account that ran it.
export const results = pgTable(
  "results",
  {
    id: serial().primaryKey(),
    // Who ran the reading (from their verified Google sign-in).
    userId: text("user_id").notNull(),
    userEmail: text("user_email").notNull(),
    userName: text("user_name"),
    // What they entered.
    nameA: text("name_a").notNull(),
    nameB: text("name_b").notNull(),
    relationship: text("relationship").notNull(),
    score: integer("score").notNull(),
    verdict: text("verdict").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [
    index("results_user_email_idx").on(t.userEmail),
    index("results_created_at_idx").on(t.createdAt),
  ],
);
