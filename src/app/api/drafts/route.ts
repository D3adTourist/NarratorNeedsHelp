import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import { listDrafts, saveDraft } from "@/server/domain/drafts";
import { draftInputSchema } from "@/server/validation/submission";
import { jsonError } from "@/lib/http";

export async function GET() {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("A session is required.", 401);
  const rows = await listDrafts(owner.id);
  return Response.json({
    drafts: rows.map((draft) => ({
      ...draft,
      createdAt: draft.createdAt.toISOString(),
      updatedAt: draft.updatedAt.toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("A session is required.", 401);
  const body = await request.json();
  const parsed = draftInputSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid draft.", 400);
  }
  const draft = await saveDraft(owner.id, parsed.data, body.id);
  if (!draft) return jsonError("Draft not found.", 404);
  return Response.json({
    draft: {
      ...draft,
      createdAt: draft.createdAt.toISOString(),
      updatedAt: draft.updatedAt.toISOString(),
    },
  });
}
