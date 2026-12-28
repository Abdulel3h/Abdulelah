import { describe, expect, it } from "vitest";
import { bend } from "@/lib/madda/string";

const points = Array.from({ length: 41 }, (_, index) => index / 40);

describe("the line as a string", () => {
  it("is held still at both ends, so the letters never come apart", () => {
    for (let ms = 0; ms <= 900; ms += 20) {
      expect(bend(0, 0.3, 14, ms)).toBe(0);
      expect(bend(1, 0.3, 14, ms)).toBe(0);
    }
  });

  it("bends most where it is touched, by what it was asked and never more", () => {
    expect(bend(0.3, 0.3, 14, 0)).toBeCloseTo(14, 5);

    for (let ms = 0; ms <= 900; ms += 10) {
      points.forEach((x) => expect(Math.abs(bend(x, 0.3, 14, ms))).toBeLessThanOrEqual(14));
    }
  });

  it("swings through rest, then rings itself still by 900 ms", () => {
    const middle = Array.from({ length: 90 }, (_, index) => bend(0.5, 0.5, 14, index * 10));
    const swings = middle.filter((value, index) => index > 0 && Math.sign(value) !== Math.sign(middle[index - 1])).length;

    expect(swings).toBeGreaterThan(6);
    expect(Math.max(...middle.slice(70).map(Math.abs))).toBeLessThan(0.4);
    points.forEach((x) => expect(bend(x, 0.5, 14, 900)).toBe(0));
  });
});
