CREATE TABLE "results" (
	"id" serial PRIMARY KEY,
	"user_id" text NOT NULL,
	"user_email" text NOT NULL,
	"user_name" text,
	"name_a" text NOT NULL,
	"name_b" text NOT NULL,
	"relationship" text NOT NULL,
	"score" integer NOT NULL,
	"verdict" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "results_user_email_idx" ON "results" ("user_email");--> statement-breakpoint
CREATE INDEX "results_created_at_idx" ON "results" ("created_at");