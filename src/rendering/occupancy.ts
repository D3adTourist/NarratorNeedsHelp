import type { SubmissionKind } from "@/server/validation/submission";

export type Occupancy = {
  top: string;
  left: string;
  width: string;
  rotate: number;
  scale: number;
  zIndex: number;
};

function hash(input: string) {
  let value = 0;
  for (let index = 0; index < input.length; index += 1) {
    value = (value * 33 + input.charCodeAt(index)) >>> 0;
  }
  return value;
}

const kindBias: Record<SubmissionKind, { top: number; left: number; width: number }> = {
  letter: { top: 18, left: 8, width: 34 },
  unfinished: { top: 42, left: 28, width: 46 },
  memory: { top: 22, left: 48, width: 38 },
  story: { top: 28, left: 16, width: 52 },
  confession: { top: 54, left: 12, width: 36 },
  observation: { top: 12, left: 62, width: 28 },
  fiction: { top: 36, left: 40, width: 40 },
  thought: { top: 30, left: 22, width: 42 },
};

export function occupy(
  id: string,
  kind: SubmissionKind,
  index: number,
  compact: boolean,
): Occupancy {
  const seed = hash(id);
  const bias = kindBias[kind];
  const jitterX = (seed % 11) - 5;
  const jitterY = ((seed >> 3) % 9) - 4;
  const rotate = ((seed >> 5) % 7) - 3;

  if (compact) {
    return {
      top: `${10 + index * 16 + jitterY}%`,
      left: `${6 + (index % 2) * 8}%`,
      width: "86%",
      rotate: rotate * 0.35,
      scale: kind === "observation" ? 0.94 : 1,
      zIndex: 4 + index,
    };
  }

  return {
    top: `${Math.min(76, Math.max(2, 2 + index * 20 + jitterY * 0.4))}%`,
    left: `${Math.min(18, Math.max(0, (index % 2) * 10 + jitterX * 0.3))}%`,
    width: `${kind === "observation" ? 72 : Math.min(88, bias.width + 42)}%`,
    rotate: kind === "memory" ? rotate * 0.25 : rotate * 0.35,
    scale: kind === "observation" ? 0.96 : 1,
    zIndex: 5 + index,
  };
}
