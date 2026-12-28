import { ensureArchiveReady } from "@/server/bootstrap";
import { randomPublished } from "@/server/domain/submissions";
import { serializeSubmission } from "@/lib/serialize";
import { jsonError } from "@/lib/http";

export async function GET(request: Request) {
  await ensureArchiveReady();
  const exclude = new URL(request.url).searchParams.get("exclude")?.split(",").filter(Boolean) ?? [];
  const submission = await randomPublished(exclude);
  if (!submission) return jsonError("The archive is empty.", 404);
  return Response.json({ submission: serializeSubmission(submission) });
}
