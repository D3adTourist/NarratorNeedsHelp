import { z } from "zod";

export const submissionKinds = [
  "thought",
  "story",
  "unfinished",
  "letter",
  "memory",
  "confession",
  "observation",
  "fiction",
] as const;

export const identityModes = ["anonymous", "pseudonym", "name"] as const;

export const submissionInputSchema = z
  .object({
    title: z.string().trim().max(120).optional().nullable(),
    body: z.string().trim().min(1).max(20000),
    kind: z.enum(submissionKinds),
    identityMode: z.enum(identityModes),
    displayName: z.string().trim().max(60).optional().nullable(),
    contextNote: z.string().trim().max(280).optional().nullable(),
  })
  .superRefine((value, ctx) => {
    if (value.identityMode !== "anonymous" && !value.displayName) {
      ctx.addIssue({
        code: "custom",
        path: ["displayName"],
        message: "A chosen name is required unless you remain anonymous.",
      });
    }
  });

export const draftInputSchema = z.object({
  title: z.string().max(120).optional().nullable(),
  body: z.string().max(20000),
  kind: z.enum(submissionKinds),
  identityMode: z.enum(identityModes),
  displayName: z.string().max(60).optional().nullable(),
  contextNote: z.string().max(280).optional().nullable(),
});

export const reportInputSchema = z.object({
  submissionId: z.string().min(1),
  reason: z.enum([
    "harassment",
    "personal_information",
    "spam",
    "hate",
    "sexual_content_involving_minors",
    "self_harm_instruction",
    "other",
  ]),
  details: z.string().trim().max(1000).optional().nullable(),
});

export type SubmissionInput = z.infer<typeof submissionInputSchema>;
export type DraftInput = z.infer<typeof draftInputSchema>;
export type SubmissionKind = (typeof submissionKinds)[number];
export type IdentityMode = (typeof identityModes)[number];
