import { ensureArchiveReady } from "@/server/bootstrap";
import { holdFragments } from "@/server/domain/submissions";
import { submissionKinds, type SubmissionKind } from "@/server/validation/submission";
import { serializeSubmission } from "@/lib/serialize";
import { jsonError } from "@/lib/http";

export async function GET(request: Request) {
  await ensureArchiveReady();
  const url = new URL(request.url);
  const kindParam = url.searchParams.get("kind");
  const exclude = url.searchParams.get("exclude")?.split(",").filter(Boolean) ?? [];
  const limit = Number(url.searchParams.get("limit") ?? "5");

  if (kindParam && !submissionKinds.includes(kindParam as SubmissionKind)) {
    return jsonError("Unknown kind.", 400);
  }

  const fragments = await holdFragments({
    kind: (kindParam as SubmissionKind | null) ?? undefined,
    excludeIds: exclude,
    limit: Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 8) : 5,
  });

  return Response.json({ fragments: fragments.map(serializeSubmission) });
}
