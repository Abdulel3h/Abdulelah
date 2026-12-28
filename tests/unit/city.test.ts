import { describe, expect, it } from "vitest";
import { DAY_END, lightAt, NIGHT, phaseAt, riyadhSun, STILLS, stillFor } from "@/lib/city/day";

const riyadh = (iso: string) => new Date(`${iso}+03:00`);

describe("the light over Riyadh", () => {
  it("knows sunrise and sunset to within a few minutes", () => {
    // Published times for Riyadh.
    const winter = riyadhSun(riyadh("2026-12-27T12:00"));
    const summer = riyadhSun(riyadh("2026-06-21T12:00"));

    expect(winter.sunrise).toBeCloseTo(6 + 33 / 60, 0);
    expect(winter.sunset).toBeCloseTo(17 + 11 / 60, 0);
    expect(Math.abs(summer.sunrise - (5 + 4 / 60))).toBeLessThan(0.15);
    expect(Math.abs(summer.sunset - (18 + 45 / 60))).toBeLessThan(0.15);
  });

  it("follows the clock from sunrise through night and back", () => {
    const phases = Array.from({ length: 24 * 6 }, (_, i) => phaseAt(new Date(riyadh("2026-12-27T07:00").getTime() + i * 600_000)));
    const falls = phases.filter((phase, i) => i > 0 && phase < phases[i - 1] - 1e-9).length;

    // It only ever moves forward, and starts over once, at sunrise.
    expect(falls).toBe(1);
    expect(phaseAt(riyadh("2026-12-27T11:50"))).toBeGreaterThan(0.3);
    expect(phaseAt(riyadh("2026-12-27T11:50"))).toBeLessThan(0.42);
    expect(phaseAt(riyadh("2026-12-27T23:00"))).toBeGreaterThan(NIGHT);
    expect(lightAt(phaseAt(riyadh("2026-12-27T23:00"))).night).toBe(1);
    expect(lightAt(phaseAt(riyadh("2026-12-27T10:00"))).night).toBe(0);
  });

  it("meets itself at sunrise without a jump", () => {
    const before = lightAt(0.99999);
    const after = lightAt(0);

    before.sun.forEach((value, i) => expect(value).toBeCloseTo(after.sun[i], 2));
    before.direction.forEach((value, i) => expect(value).toBeCloseTo(after.direction[i], 2));
  });

  it("has a still for every part of the day", () => {
    for (const { key, phase } of STILLS) expect(stillFor(phase)).toBe(key);
    expect(stillFor(DAY_END + 0.1)).toBe("layl");
  });
});
