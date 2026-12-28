import { headers } from "next/headers";
import { getAuth } from "./auth";
import { getDb } from "./db/client";
import { user } from "./db/schema";
import { eq } from "drizzle-orm";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  isAnonymous: boolean;
  role: "reader" | "moderator" | "admin";
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const auth = await getAuth();
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  const db = await getDb();
  const [record] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      isAnonymous: user.isAnonymous,
      role: user.role,
    })
    .from(user)
    .where(eq(user.id, session.user.id))
    .limit(1);

  if (!record) return null;

  return {
    id: record.id,
    name: record.name,
    email: record.email,
    isAnonymous: Boolean(record.isAnonymous),
    role: record.role,
  };
}

export async function requireSessionUser() {
  const current = await getSessionUser();
  if (!current) {
    throw new Error("UNAUTHENTICATED");
  }
  return current;
}

export function isModerator(role: SessionUser["role"]) {
  return role === "moderator" || role === "admin";
}
