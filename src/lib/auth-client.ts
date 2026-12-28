import { createAuthClient } from "better-auth/react";
import { anonymousClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [anonymousClient()],
});

export async function ensureSession() {
  const session = await authClient.getSession();
  if (session.data?.session) return session.data;
  const created = await authClient.signIn.anonymous();
  if (created.error) {
    throw new Error(created.error.message ?? "Could not open a private session.");
  }
  return created.data;
}
