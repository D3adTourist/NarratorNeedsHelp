import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import {
  deleteOwnSubmission,
  getSubmissionForViewer,
  updateOwnSubmission,
} from "@/server/domain/submissions";
import { submissionInputSchema } from "@/server/validation/submission";
import { serializeSubmission } from "@/lib/serialize";
import { jsonError } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  await ensureArchiveReady();
  const { id } = await context.params;
  const viewer = await getSessionUser();
  const submission = await getSubmissionForViewer(id, viewer);
  if (!submission) return jsonError("Not found.", 404);
  return Response.json({ submission: serializeSubmission(submission) });
}

export async function PATCH(request: Request, context: RouteContext) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("Sign in to edit.", 401);
  const { id } = await context.params;
  const parsed = submissionInputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid submission.", 400);
  }
  const result = await updateOwnSubmission(owner, id, parsed.data);
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({
    submission: serializeSubmission(result.submission),
    held: result.screening.decision === "hold",
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("Sign in to remove this.", 401);
  const { id } = await context.params;
  const result = await deleteOwnSubmission(owner, id);
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({ ok: true });
}
