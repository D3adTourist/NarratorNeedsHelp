CREATE TYPE "submission_kind" AS ENUM ('thought', 'story', 'unfinished', 'letter', 'memory', 'confession', 'observation', 'fiction');
--> statement-breakpoint
CREATE TYPE "identity_mode" AS ENUM ('anonymous', 'pseudonym', 'name');
--> statement-breakpoint
CREATE TYPE "provenance" AS ENUM ('community', 'origin', 'demonstration');
--> statement-breakpoint
CREATE TYPE "submission_status" AS ENUM ('pending_review', 'published', 'hidden', 'removed');
--> statement-breakpoint
CREATE TYPE "report_status" AS ENUM ('open', 'resolved', 'dismissed');
--> statement-breakpoint
CREATE TYPE "user_role" AS ENUM ('reader', 'moderator', 'admin');
--> statement-breakpoint
CREATE TABLE "user" (
  "id" text PRIMARY KEY,
  "name" text NOT NULL,
  "email" text NOT NULL UNIQUE,
  "email_verified" boolean NOT NULL DEFAULT false,
  "image" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "is_anonymous" boolean DEFAULT false,
  "role" "user_role" NOT NULL DEFAULT 'reader'
);
--> statement-breakpoint
CREATE TABLE "session" (
  "id" text PRIMARY KEY,
  "expires_at" timestamptz NOT NULL,
  "token" text NOT NULL UNIQUE,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "ip_address" text,
  "user_agent" text,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE "account" (
  "id" text PRIMARY KEY,
  "account_id" text NOT NULL,
  "provider_id" text NOT NULL,
  "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
  "access_token" text,
  "refresh_token" text,
  "id_token" text,
  "access_token_expires_at" timestamptz,
  "refresh_token_expires_at" timestamptz,
  "scope" text,
  "password" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "verification" (
  "id" text PRIMARY KEY,
  "identifier" text NOT NULL,
  "value" text NOT NULL,
  "expires_at" timestamptz NOT NULL,
  "created_at" timestamptz DEFAULT now(),
  "updated_at" timestamptz DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "submissions" (
  "id" text PRIMARY KEY,
  "accession" text NOT NULL,
  "title" text,
  "body" text NOT NULL,
  "kind" "submission_kind" NOT NULL,
  "identity_mode" "identity_mode" NOT NULL,
  "display_name" text,
  "context_note" text,
  "provenance" "provenance" NOT NULL DEFAULT 'community',
  "status" "submission_status" NOT NULL DEFAULT 'pending_review',
  "content_warning" text,
  "screening_flags" text,
  "owner_id" text REFERENCES "user"("id") ON DELETE set null,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now(),
  "published_at" timestamptz
);
--> statement-breakpoint
CREATE UNIQUE INDEX "submissions_accession_idx" ON "submissions" ("accession");
--> statement-breakpoint
CREATE INDEX "submissions_status_kind_idx" ON "submissions" ("status", "kind");
--> statement-breakpoint
CREATE INDEX "submissions_owner_idx" ON "submissions" ("owner_id");
--> statement-breakpoint
CREATE INDEX "submissions_published_idx" ON "submissions" ("published_at");
--> statement-breakpoint
CREATE TABLE "drafts" (
  "id" text PRIMARY KEY,
  "owner_id" text NOT NULL REFERENCES "user"("id") ON DELETE cascade,
  "title" text,
  "body" text NOT NULL DEFAULT '',
  "kind" "submission_kind" NOT NULL DEFAULT 'thought',
  "identity_mode" "identity_mode" NOT NULL DEFAULT 'anonymous',
  "display_name" text,
  "context_note" text,
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "updated_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "drafts_owner_idx" ON "drafts" ("owner_id");
--> statement-breakpoint
CREATE TABLE "reports" (
  "id" text PRIMARY KEY,
  "submission_id" text NOT NULL REFERENCES "submissions"("id") ON DELETE cascade,
  "reporter_id" text REFERENCES "user"("id") ON DELETE set null,
  "reason" text NOT NULL,
  "details" text,
  "status" "report_status" NOT NULL DEFAULT 'open',
  "created_at" timestamptz NOT NULL DEFAULT now(),
  "resolved_at" timestamptz,
  "resolver_id" text REFERENCES "user"("id") ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX "reports_status_idx" ON "reports" ("status");
--> statement-breakpoint
CREATE INDEX "reports_submission_idx" ON "reports" ("submission_id");
--> statement-breakpoint
CREATE TABLE "moderation_actions" (
  "id" text PRIMARY KEY,
  "submission_id" text NOT NULL REFERENCES "submissions"("id") ON DELETE cascade,
  "actor_id" text REFERENCES "user"("id") ON DELETE set null,
  "action" text NOT NULL,
  "note" text,
  "created_at" timestamptz NOT NULL DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "archive_meta" (
  "key" text PRIMARY KEY,
  "value" integer NOT NULL
);
--> statement-breakpoint
INSERT INTO "archive_meta" ("key", "value") VALUES ('accession', 0);
