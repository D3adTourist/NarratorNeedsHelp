# Architecture

NarratorNeedsHelp is a Next.js App Router application. Pages and route handlers live in `src/app`. Domain rules live in `src/server`. Presentation for the hold, writing desk, register, and moderation live in `src/features`. The living room field lives in `src/features/atmosphere` and `src/rendering/ink-field.ts`. Motion helpers live in `src/rendering`. Design tokens live in `src/design`.

## Persistence

PostgreSQL is the system of record. Local development uses PGlite when `DATABASE_URL` is unset. Hosted production must set `DATABASE_URL`.

Schema and SQL migrations live in `src/server/db/schema.ts` and `drizzle/`.

## Identity

Better Auth provides optional email-and-password accounts and anonymous sessions. Anonymous visitors can write, keep drafts, and later link an account. Display identity on a fragment is independent of the account: anonymous, chosen name, or the person's own name.

## Publishing

A submission is stored exactly as written. Automated screening can publish, hold for review, or block. Moderators handle the queue and reports.

## Discovery

The hold is the default encounter. The register is the searchable catalogue. Elsewhere opens one unexpected published fragment.
