import { eq } from "drizzle-orm";
import { getDb } from "../db/client";
import { archiveMeta } from "../db/schema";

export async function nextAccession() {
  const db = await getDb();

  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(archiveMeta)
      .where(eq(archiveMeta.key, "accession"))
      .limit(1);

    const next = (row?.value ?? 0) + 1;

    if (row) {
      await tx
        .update(archiveMeta)
        .set({ value: next })
        .where(eq(archiveMeta.key, "accession"));
    } else {
      await tx.insert(archiveMeta).values({ key: "accession", value: next });
    }

    return `NNH-${String(next).padStart(4, "0")}`;
  });
}
