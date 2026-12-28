import { and, desc, eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { drafts } from "../db/schema";
import type { DraftInput } from "../validation/submission";

export async function listDrafts(ownerId: string) {
  const db = await getDb();
  return db
    .select()
    .from(drafts)
    .where(eq(drafts.ownerId, ownerId))
    .orderBy(desc(drafts.updatedAt));
}

export async function getDraft(ownerId: string, id: string) {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(drafts)
    .where(and(eq(drafts.id, id), eq(drafts.ownerId, ownerId)))
    .limit(1);
  return row ?? null;
}

export async function saveDraft(ownerId: string, input: DraftInput, id?: string) {
  const db = await getDb();
  const now = new Date();
  const draftId = id ?? crypto.randomUUID();

  if (id) {
    const existing = await getDraft(ownerId, id);
    if (!existing) return null;
    await db
      .update(drafts)
      .set({
        title: input.title || null,
        body: input.body,
        kind: input.kind,
        identityMode: input.identityMode,
        displayName: input.displayName || null,
        contextNote: input.contextNote || null,
        updatedAt: now,
      })
      .where(and(eq(drafts.id, id), eq(drafts.ownerId, ownerId)));
  } else {
    await db.insert(drafts).values({
      id: draftId,
      ownerId,
      title: input.title || null,
      body: input.body,
      kind: input.kind,
      identityMode: input.identityMode,
      displayName: input.displayName || null,
      contextNote: input.contextNote || null,
    });
  }

  return getDraft(ownerId, draftId);
}

export async function deleteDraft(ownerId: string, id: string) {
  const db = await getDb();
  await db.delete(drafts).where(and(eq(drafts.id, id), eq(drafts.ownerId, ownerId)));
}
