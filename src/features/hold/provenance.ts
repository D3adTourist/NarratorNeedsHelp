import type { SerializedSubmission } from "@/lib/serialize";

export function provenanceLabel(submission: SerializedSubmission) {
  if (submission.provenance === "origin") return "origin material";
  if (submission.provenance === "demonstration") return "demonstration";
  if (submission.identityMode === "anonymous") return "anonymous";
  return submission.displayName ?? "anonymous";
}

export function excerpt(body: string, kind: SerializedSubmission["kind"]) {
  if (kind === "unfinished") {
    if (body.length <= 120) return body;
    return `${body.slice(0, 120).trim()}…`;
  }
  const limit = kind === "story" || kind === "fiction" || kind === "letter" ? 96 : 140;
  if (body.length <= limit) return body;
  return `${body.slice(0, limit).trim()}…`;
}
