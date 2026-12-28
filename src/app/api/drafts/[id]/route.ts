import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import { deleteDraft, getDraft } from "@/server/domain/drafts";
import { jsonError } from "@/lib/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("A session is required.", 401);
  const { id } = await context.params;
  const draft = await getDraft(owner.id, id);
  if (!draft) return jsonError("Not found.", 404);
  return Response.json({
    draft: {
      ...draft,
      createdAt: draft.createdAt.toISOString(),
      updatedAt: draft.updatedAt.toISOString(),
    },
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  await ensureArchiveReady();
  const owner = await getSessionUser();
  if (!owner) return jsonError("A session is required.", 401);
  const { id } = await context.params;
  await deleteDraft(owner.id, id);
  return Response.json({ ok: true });
}
