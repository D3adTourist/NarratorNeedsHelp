import { describe, expect, it } from "vitest";
import { occupy } from "@/rendering/occupancy";

describe("occupy", () => {
  it("returns a stable placement for the same fragment", () => {
    expect(occupy("demo-thought-1", "thought", 0, false)).toEqual(
      occupy("demo-thought-1", "thought", 0, false),
    );
  });

  it("uses a compact stack on small screens", () => {
    const place = occupy("demo-thought-1", "thought", 1, true);
    expect(place.width).toBe("86%");
  });
});
