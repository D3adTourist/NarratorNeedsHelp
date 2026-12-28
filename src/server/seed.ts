import { eq } from "drizzle-orm";
import originStories from "@/content/origin-stories.json";
import { demonstrationFragments } from "@/content/demo-fragments";
import { getDb } from "./db/client";
import { submissions, user } from "./db/schema";
import { nextAccession } from "./domain/accession";
import { getAuth } from "./auth";

const SYSTEM_USER_ID = "archive-system";

async function ensureSystemUser() {
  const db = await getDb();
  const [existing] = await db.select().from(user).where(eq(user.id, SYSTEM_USER_ID)).limit(1);
  if (existing) return;

  await db.insert(user).values({
    id: SYSTEM_USER_ID,
    name: "Archive",
    email: "archive@narrator.invalid",
    emailVerified: true,
    role: "admin",
    isAnonymous: false,
  });
}

async function ensureAdminUser() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;

  const db = await getDb();
  const [existing] = await db.select().from(user).where(eq(user.email, email)).limit(1);
  if (existing) {
    if (existing.role !== "admin") {
      await db.update(user).set({ role: "admin" }).where(eq(user.id, existing.id));
    }
    return;
  }

  try {
    const auth = await getAuth();
    await auth.api.signUpEmail({
      body: {
        email,
        password,
        name: process.env.ADMIN_NAME ?? "Moderator",
      },
    });
    await db.update(user).set({ role: "admin", emailVerified: true }).where(eq(user.email, email));
  } catch (error) {
    console.error("Moderator account could not be created.", error);
  }
}

async function insertSeed(fragment: {
  seedKey: string;
  title?: string;
  body: string;
  kind: (typeof demonstrationFragments)[number]["kind"];
  identityMode: (typeof demonstrationFragments)[number]["identityMode"];
  displayName?: string;
  provenance: "origin" | "demonstration";
  contentWarning?: string;
}) {
  const db = await getDb();
  const [existing] = await db
    .select({ id: submissions.id })
    .from(submissions)
    .where(eq(submissions.id, fragment.seedKey))
    .limit(1);
  if (existing) return;

  const accession = await nextAccession();
  await db.insert(submissions).values({
    id: fragment.seedKey,
    accession,
    title: fragment.title ?? null,
    body: fragment.body,
    kind: fragment.kind,
    identityMode: fragment.identityMode,
    displayName: fragment.displayName ?? null,
    provenance: fragment.provenance,
    status: "published",
    contentWarning: fragment.contentWarning ?? null,
    ownerId: SYSTEM_USER_ID,
    publishedAt: new Date(),
  });
}

export async function seedArchive() {
  await ensureSystemUser();
  await ensureAdminUser();

  for (const story of originStories) {
    await insertSeed({
      seedKey: `origin-${story.id}`,
      title: story.title,
      body: story.text,
      kind: "story",
      identityMode: "name",
      displayName: "NarratorNeedsHelp",
      provenance: "origin",
      contentWarning:
        story.id === 1
          ? "This origin story includes a death by suicide."
          : undefined,
    });
  }

  for (const fragment of demonstrationFragments) {
    await insertSeed(fragment);
  }
}
