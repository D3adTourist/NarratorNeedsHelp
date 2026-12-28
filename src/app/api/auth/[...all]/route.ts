import { getAuth } from "@/server/auth";
import { ensureArchiveReady } from "@/server/bootstrap";

async function handle(request: Request) {
  await ensureArchiveReady();
  const auth = await getAuth();
  return auth.handler(request);
}

export const GET = handle;
export const POST = handle;
