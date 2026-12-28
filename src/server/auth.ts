import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { anonymous } from "better-auth/plugins";
import { eq } from "drizzle-orm";
import { getDb } from "./db/client";
import { authSchema, drafts, reports, submissions } from "./db/schema";

async function createAuth() {
  const db = await getDb();

  return betterAuth({
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: authSchema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          defaultValue: "reader",
          input: false,
        },
      },
    },
    plugins: [
      anonymous({
        generateName: () => "Someone",
        onLinkAccount: async ({ anonymousUser, newUser }) => {
          await db
            .update(submissions)
            .set({ ownerId: newUser.user.id })
            .where(eq(submissions.ownerId, anonymousUser.user.id));
          await db
            .update(drafts)
            .set({ ownerId: newUser.user.id })
            .where(eq(drafts.ownerId, anonymousUser.user.id));
          await db
            .update(reports)
            .set({ reporterId: newUser.user.id })
            .where(eq(reports.reporterId, anonymousUser.user.id));
        },
      }),
      nextCookies(),
    ],
  });
}

type AuthInstance = Awaited<ReturnType<typeof createAuth>>;

const store = globalThis as typeof globalThis & {
  auth?: Promise<AuthInstance>;
};

export async function getAuth(): Promise<AuthInstance> {
  if (!store.auth) {
    store.auth = createAuth().catch((error) => {
      store.auth = undefined;
      throw error;
    });
  }
  return store.auth;
}
