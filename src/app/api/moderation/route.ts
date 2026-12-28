import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser, isModerator } from "@/server/session";
import { applyModeration, dismissReport, listModerationQueue } from "@/server/domain/moderation";
import { jsonError } from "@/lib/http";
import { z } from "zod";

const actionSchema = z.object({
  submissionId: z.string().min(1),
  action: z.enum(["publish", "hide", "remove", "restore"]),
  note: z.string().max(500).optional(),
  reportId: z.string().optional(),
});

export async function GET() {
  await ensureArchiveReady();
  const actor = await getSessionUser();
  if (!actor || !isModerator(actor.role)) return jsonError("Not found.", 404);
  const queue = await listModerationQueue();
  return Response.json(queue);
}

export async function POST(request: Request) {
  await ensureArchiveReady();
  const actor = await getSessionUser();
  if (!actor || !isModerator(actor.role)) return jsonError("Not found.", 404);

  const body = await request.json();
  if (body?.dismissReportId) {
    await dismissReport(actor, String(body.dismissReportId));
    return Response.json({ ok: true });
  }

  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) return jsonError("Invalid moderation action.", 400);
  const result = await applyModeration({ actor, ...parsed.data });
  if (!result.ok) return jsonError(result.error, 404);
  return Response.json({ ok: true });
}
