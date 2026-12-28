import { and, desc, eq, ilike, ne, or, sql } from "drizzle-orm";
import { getDb } from "../db/client";
import { submissions } from "../db/schema";
import { nextAccession } from "./accession";
import { screenSubmission } from "../screening/screen";
import type { SessionUser } from "../session";
import { isModerator } from "../session";
import type { SubmissionInput, SubmissionKind } from "../validation/submission";

export type PublicSubmission = {
  id: string;
  accession: string;
  title: string | null;
  body: string;
  kind: SubmissionKind;
  identityMode: "anonymous" | "pseudonym" | "name";
  displayName: string | null;
  contextNote: string | null;
  provenance: "community" | "origin" | "demonstration";
  status: "pending_review" | "published" | "hidden" | "removed";
  contentWarning: string | null;
  ownerId: string | null;
  createdAt: Date;
  publishedAt: Date | null;
};

function toPublic(row: typeof submissions.$inferSelect): PublicSubmission {
  return {
    id: row.id,
    accession: row.accession,
    title: row.title,
    body: row.body,
    kind: row.kind,
    identityMode: row.identityMode,
    displayName: row.identityMode === "anonymous" ? null : row.displayName,
    contextNote: row.contextNote,
    provenance: row.provenance,
    status: row.status,
    contentWarning: row.contentWarning,
    ownerId: row.ownerId,
    createdAt: row.createdAt,
    publishedAt: row.publishedAt,
  };
}

export async function listPublished(options?: {
  kind?: SubmissionKind;
  query?: string;
  limit?: number;
  excludeIds?: string[];
}) {
  const db = await getDb();
  const limit = options?.limit ?? 24;
  const filters = [eq(submissions.status, "published")];

  if (options?.kind) filters.push(eq(submissions.kind, options.kind));
  if (options?.query) {
    const pattern = `%${options.query}%`;
    filters.push(
      or(
        ilike(submissions.body, pattern),
        ilike(submissions.title, pattern),
        ilike(submissions.displayName, pattern),
        ilike(submissions.accession, pattern),
      )!,
    );
  }
  if (options?.excludeIds?.length) {
    filters.push(
      sql`${submissions.id} NOT IN (${sql.join(
        options.excludeIds.map((id) => sql`${id}`),
        sql`, `,
      )})`,
    );
  }

  const rows = await db
    .select()
    .from(submissions)
    .where(and(...filters))
    .orderBy(desc(submissions.publishedAt), desc(submissions.createdAt))
    .limit(limit);

  return rows.map(toPublic);
}

export async function getSubmissionForViewer(id: string, viewer: SessionUser | null) {
  const db = await getDb();
  const [row] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  if (!row) return null;

  const owner = viewer && row.ownerId === viewer.id;
  const moderator = viewer && isModerator(viewer.role);
  if (row.status === "published" || owner || moderator) {
    return toPublic(row);
  }
  return null;
}

export async function createSubmission(owner: SessionUser, input: SubmissionInput) {
  const screening = screenSubmission(input.body, input.displayName);
  if (screening.decision === "block") {
    return { ok: false as const, screening };
  }

  const db = await getDb();
  const accession = await nextAccession();
  const id = crypto.randomUUID();
  const status = screening.decision === "hold" ? "pending_review" : "published";
  const now = new Date();

  await db.insert(submissions).values({
    id,
    accession,
    title: input.title || null,
    body: input.body,
    kind: input.kind,
    identityMode: input.identityMode,
    displayName: input.identityMode === "anonymous" ? null : input.displayName || null,
    contextNote: input.contextNote || null,
    provenance: "community",
    status,
    screeningFlags: screening.flags.join(",") || null,
    ownerId: owner.id,
    publishedAt: status === "published" ? now : null,
  });

  const [row] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  return { ok: true as const, submission: toPublic(row), screening };
}

export async function updateOwnSubmission(
  owner: SessionUser,
  id: string,
  input: SubmissionInput,
) {
  const db = await getDb();
  const [row] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  if (!row) return { ok: false as const, error: "Not found", status: 404 };
  if (row.ownerId !== owner.id && !isModerator(owner.role)) {
    return { ok: false as const, error: "You cannot change this.", status: 403 };
  }
  if (row.provenance !== "community" && !isModerator(owner.role)) {
    return { ok: false as const, error: "Origin and demonstration material stays as filed.", status: 403 };
  }

  const screening = screenSubmission(input.body, input.displayName);
  if (screening.decision === "block") {
    return { ok: false as const, error: screening.publicMessage ?? "Blocked", status: 400 };
  }

  const status = screening.decision === "hold" ? "pending_review" : row.status === "hidden" ? "hidden" : "published";

  await db
    .update(submissions)
    .set({
      title: input.title || null,
      body: input.body,
      kind: input.kind,
      identityMode: input.identityMode,
      displayName: input.identityMode === "anonymous" ? null : input.displayName || null,
      contextNote: input.contextNote || null,
      status,
      screeningFlags: screening.flags.join(",") || null,
      updatedAt: new Date(),
      publishedAt: status === "published" ? row.publishedAt ?? new Date() : row.publishedAt,
    })
    .where(eq(submissions.id, id));

  const [updated] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  return { ok: true as const, submission: toPublic(updated), screening };
}

export async function deleteOwnSubmission(owner: SessionUser, id: string) {
  const db = await getDb();
  const [row] = await db.select().from(submissions).where(eq(submissions.id, id)).limit(1);
  if (!row) return { ok: false as const, error: "Not found", status: 404 };
  if (row.ownerId !== owner.id && !isModerator(owner.role)) {
    return { ok: false as const, error: "You cannot remove this.", status: 403 };
  }
  if (row.provenance !== "community" && !isModerator(owner.role)) {
    return { ok: false as const, error: "Origin and demonstration material stays as filed.", status: 403 };
  }

  await db
    .update(submissions)
    .set({ status: "removed", updatedAt: new Date() })
    .where(eq(submissions.id, id));

  return { ok: true as const };
}

export async function listOwnSubmissions(ownerId: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(submissions)
    .where(and(eq(submissions.ownerId, ownerId), ne(submissions.status, "removed")))
    .orderBy(desc(submissions.updatedAt));
  return rows.map(toPublic);
}

export async function randomPublished(excludeIds: string[] = []) {
  const db = await getDb();
  const filters = [eq(submissions.status, "published")];
  if (excludeIds.length) {
    filters.push(
      sql`${submissions.id} NOT IN (${sql.join(
        excludeIds.map((id) => sql`${id}`),
        sql`, `,
      )})`,
    );
  }

  const [row] = await db
    .select()
    .from(submissions)
    .where(and(...filters))
    .orderBy(sql`random()`)
    .limit(1);

  if (row) return toPublic(row);

  const [fallback] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.status, "published"))
    .orderBy(sql`random()`)
    .limit(1);

  return fallback ? toPublic(fallback) : null;
}

export async function holdFragments(options: {
  kind?: SubmissionKind;
  excludeIds?: string[];
  limit?: number;
}) {
  const published = await listPublished({
    kind: options.kind,
    excludeIds: options.excludeIds,
    limit: 80,
  });

  const shuffled = [...published].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, options.limit ?? 5);
}
