import { desc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { reports, submissions } from "../db/schema";

export async function createReport(input: {
  submissionId: string;
  reporterId?: string | null;
  reason: string;
  details?: string | null;
}) {
  const db = await getDb();
  const [submission] = await db
    .select({ id: submissions.id, status: submissions.status })
    .from(submissions)
    .where(eq(submissions.id, input.submissionId))
    .limit(1);

  if (!submission || submission.status !== "published") {
    return { ok: false as const, error: "That fragment is not in the archive.", status: 404 };
  }

  const id = crypto.randomUUID();
  await db.insert(reports).values({
    id,
    submissionId: input.submissionId,
    reporterId: input.reporterId ?? null,
    reason: input.reason,
    details: input.details ?? null,
  });

  return { ok: true as const, id };
}

export async function listOpenReports() {
  const db = await getDb();
  return db
    .select()
    .from(reports)
    .where(eq(reports.status, "open"))
    .orderBy(desc(reports.createdAt));
}
