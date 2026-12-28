import { ensureArchiveReady } from "@/server/bootstrap";
import { getSessionUser } from "@/server/session";
import { listOwnSubmissions } from "@/server/domain/submissions";
import { serializeSubmission } from "@/lib/serialize";

export async function GET() {
  await ensureArchiveReady();
  const user = await getSessionUser();
  if (!user) return Response.json({ user: null, submissions: [] });
  const submissions = user.isAnonymous ? [] : await listOwnSubmissions(user.id);
  return Response.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.isAnonymous ? null : user.email,
      isAnonymous: user.isAnonymous,
      role: user.role,
    },
    submissions: submissions.map(serializeSubmission),
  });
}
