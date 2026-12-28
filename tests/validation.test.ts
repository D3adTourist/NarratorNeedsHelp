import { describe, expect, it } from "vitest";
import { submissionInputSchema } from "@/server/validation/submission";

describe("submissionInputSchema", () => {
  it("accepts an anonymous thought", () => {
    const parsed = submissionInputSchema.safeParse({
      body: "left here",
      kind: "thought",
      identityMode: "anonymous",
    });
    expect(parsed.success).toBe(true);
  });

  it("requires a chosen name for a pseudonym", () => {
    const parsed = submissionInputSchema.safeParse({
      body: "left here",
      kind: "letter",
      identityMode: "pseudonym",
    });
    expect(parsed.success).toBe(false);
  });
});
