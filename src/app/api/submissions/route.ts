import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import { createSubmission, listPublished } from "@/server/domain/submissions";
import { submissionInputSchema, submissionKinds, type SubmissionKind } from "@/server/validation/submission";
import { serializeSubmission } from "@/lib/serialize";
import { clientKey, jsonError } from "@/lib/http";
import { consumeRateLimit } from "@/server/rate-limit";

export async function GET(request: Request) {
  await ensureArchiveReady();
  const url = new URL(request.url);
  const kindParam = url.searchParams.get("kind");
  const query = url.searchParams.get("q") ?? undefined;

  if (kindParam && !submissionKinds.includes(kindParam as SubmissionKind)) {
    return jsonError("Unknown kind.", 400);
  }

  const rows = await listPublished({
    kind: (kindParam as SubmissionKind | null) ?? undefined,
    query,
    limit: 60,
  });

  return Response.json({ submissions: rows.map(serializeSubmission) });
}

export async function POST(request: Request) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("A session is required to leave something here.", 401);

  const limit = consumeRateLimit(clientKey(request, owner.id), 8, 60 * 60 * 1000);
  if (!limit.allowed) return jsonError("The archive needs a pause before another fragment.", 429);

  const parsed = submissionInputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid submission.", 400);
  }

  const result = await createSubmission(owner, parsed.data);
  if (!result.ok) {
    return jsonError(result.screening.publicMessage ?? "This cannot be left in the archive.", 400);
  }

  return Response.json({
    submission: serializeSubmission(result.submission),
    held: result.screening.decision === "hold",
    message: result.screening.publicMessage,
  });
}
