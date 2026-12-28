import { notFound } from "next/navigation";
import { HeldSubmission } from "@/features/submission/HeldSubmission";
import { serializeSubmission } from "@/lib/serialize";
import { ensureArchiveReady } from "@/server/bootstrap";
import { getSubmissionForViewer } from "@/server/domain/submissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function HeldPage({ params }: { params: Promise<{ id: string }> }) {
  await ensureArchiveReady();
  const { id } = await params;
  const viewer = await getSessionUser();
  const submission = await getSubmissionForViewer(id, viewer);
  if (!submission) notFound();
  return <HeldSubmission submission={serializeSubmission(submission)} />;
}
