import { Suspense } from "react";
import { HoldRoom } from "@/features/hold/HoldRoom";
import { ensureArchiveReady } from "@/server/bootstrap";
import { holdFragments } from "@/server/domain/submissions";
import { serializeSubmission } from "@/lib/serialize";
import { submissionKinds, type SubmissionKind } from "@/server/validation/submission";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  await ensureArchiveReady();
  const params = await searchParams;
  const kind = submissionKinds.includes(params.kind as SubmissionKind)
    ? (params.kind as SubmissionKind)
    : undefined;
  const fragments = await holdFragments({ kind, limit: 4 });

  return (
    <Suspense>
      <HoldRoom initial={fragments.map(serializeSubmission)} />
    </Suspense>
  );
}
