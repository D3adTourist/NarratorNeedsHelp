import { describe, expect, it } from "vitest";
import { screenSubmission } from "@/server/screening/screen";

describe("screenSubmission", () => {
  it("publishes ordinary writing", () => {
    const result = screenSubmission("I almost said it and then didn't.");
    expect(result.decision).toBe("publish");
  });

  it("holds writing that contains an email address", () => {
    const result = screenSubmission("write to me at person@example.com");
    expect(result.decision).toBe("hold");
    expect(result.flags).toContain("email_address");
  });

  it("blocks sexual content involving minors", () => {
    const result = screenSubmission("sexual content with a minor");
    expect(result.decision).toBe("block");
  });
});
