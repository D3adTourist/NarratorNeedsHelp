export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function clientKey(request: Request, userId?: string | null) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return `${userId ?? "anon"}:${ip}`;
}
