export type ScreeningDecision = "publish" | "hold" | "block";

export type ScreeningResult = {
  decision: ScreeningDecision;
  flags: string[];
  publicMessage: string | null;
};

const emailPattern = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i;
const phonePattern = /(?:\+?\d[\d\s().-]{8,}\d)/;
const urlPattern = /\bhttps?:\/\/\S+/i;
const addressHintPattern =
  /\b\d{1,5}\s+[A-Za-z0-9.'-]+\s+(street|st|road|rd|avenue|ave|lane|ln|boulevard|blvd)\b/i;

const holdPatterns: Array<{ flag: string; pattern: RegExp }> = [
  { flag: "possible_threat", pattern: /\b(i will kill|going to kill|i'll kill)\b/i },
  { flag: "self_harm_instruction", pattern: /\b(how to (kill|end) (myself|yourself)|suicide method)\b/i },
  { flag: "minor_sexual_content", pattern: /\b(child porn|underage sex|sexual.{0,20}(minor|child))\b/i },
];

export function screenSubmission(body: string, displayName?: string | null): ScreeningResult {
  const text = `${displayName ?? ""}\n${body}`;
  const flags: string[] = [];

  if (emailPattern.test(text)) flags.push("email_address");
  if (phonePattern.test(text)) flags.push("phone_number");
  if (urlPattern.test(text)) flags.push("url");
  if (addressHintPattern.test(text)) flags.push("street_address");

  for (const rule of holdPatterns) {
    if (rule.pattern.test(text)) flags.push(rule.flag);
  }

  if (flags.includes("minor_sexual_content")) {
    return {
      decision: "block",
      flags,
      publicMessage: "This cannot be left in the archive.",
    };
  }

  const holdFlags = flags.filter((flag) =>
    [
      "email_address",
      "phone_number",
      "street_address",
      "possible_threat",
      "self_harm_instruction",
      "url",
    ].includes(flag),
  );

  if (holdFlags.length > 0) {
    return {
      decision: "hold",
      flags,
      publicMessage:
        "This was received and is waiting before it can be left in the archive.",
    };
  }

  return { decision: "publish", flags, publicMessage: null };
}
