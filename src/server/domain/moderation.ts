import { desc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { moderationActions, reports, submissions } from "../db/schema";
import type { SessionUser } from "../session";

export async function listModerationQueue() {
  const db = await getDb();
  const pending = await db
    .select()
    .from(submissions)
    .where(eq(submissions.status, "pending_review"))
    .orderBy(desc(submissions.createdAt));
  const openReports = await db
    .select()
    .from(reports)
    .where(eq(reports.status, "open"))
    .orderBy(desc(reports.createdAt));
  return { pending, openReports };
}

export async function applyModeration(input: {
  actor: SessionUser;
  submissionId: string;
  action: "publish" | "hide" | "remove" | "restore";
  note?: string;
  reportId?: string;
}) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.id, input.submissionId))
    .limit(1);
  if (!row) return { ok: false as const, error: "Not found" };

  const nextStatus =
    input.action === "publish" || input.action === "restore"
      ? "published"
      : input.action === "hide"
        ? "hidden"
        : "removed";

  await db
    .update(submissions)
    .set({
      status: nextStatus,
      publishedAt: nextStatus === "published" ? row.publishedAt ?? new Date() : row.publishedAt,
      updatedAt: new Date(),
    })
    .where(eq(submissions.id, input.submissionId));

  await db.insert(moderationActions).values({
    id: crypto.randomUUID(),
    submissionId: input.submissionId,
    actorId: input.actor.id,
    action: input.action,
    note: input.note ?? null,
  });

  if (input.reportId) {
    await db
      .update(reports)
      .set({
        status: "resolved",
        resolvedAt: new Date(),
        resolverId: input.actor.id,
      })
      .where(eq(reports.id, input.reportId));
  }

  return { ok: true as const };
}

export async function dismissReport(actor: SessionUser, reportId: string) {
  const db = await getDb();
  await db
    .update(reports)
    .set({
      status: "dismissed",
      resolvedAt: new Date(),
      resolverId: actor.id,
    })
    .where(eq(reports.id, reportId));
}
