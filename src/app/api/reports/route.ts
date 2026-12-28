import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import { createReport } from "@/server/domain/reports";
import { reportInputSchema } from "@/server/validation/submission";
import { clientKey, jsonError } from "@/lib/http";
import { consumeRateLimit } from "@/server/rate-limit";

export async function POST(request: Request) {
  await ensureArchiveReady();
  const viewer = await getSessionUser();
  const limit = consumeRateLimit(clientKey(request, viewer?.id), 10, 60 * 60 * 1000);
  if (!limit.allowed) return jsonError("Too many reports from here just now.", 429);

  const parsed = reportInputSchema.safeParse(await request.json());
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid report.", 400);
  }

  const result = await createReport({
    ...parsed.data,
    reporterId: viewer?.id ?? null,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({ ok: true });
}
