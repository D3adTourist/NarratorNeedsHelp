import type { PublicSubmission } from "@/server/domain/submissions";

export function serializeSubmission(submission: PublicSubmission) {
  return {
    ...submission,
    createdAt: submission.createdAt.toISOString(),
    publishedAt: submission.publishedAt?.toISOString() ?? null,
  };
}

export type SerializedSubmission = ReturnType<typeof serializeSubmission>;
