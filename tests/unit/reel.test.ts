import { describe, expect, it } from "vitest";
import { phaseAt } from "@/lib/city/day";
import { apertureAt, shapeOf, type ApertureKind } from "@/lib/lens/aperture";
import { hourNow, nearest, onwards, plateFromDay, PLATES, skyAt } from "@/lib/lens/palette";
import { fieldOf } from "@/lib/lens/sdf";
import { partOfDay } from "@/lib/madda/head";
import { beatAt, chapterAt, handAt, PHASES, REST, spans } from "@/lib/madda/reel-plan";

describe("the light on the first screen", () => {
  it("is the same hour in the head script as in the lens", () => {
    const early = new Function(`return ${partOfDay}`)() as (date: Date) => string;
    const start = Date.UTC(2026, 0, 1);

    // Every 29 minutes for 13 months: all hours, all seasons.
    for (let at = start; at < start + 396 * 86_400_000; at += 29 * 60_000) {
      const date = new Date(at);

      expect(early(date), date.toISOString()).toBe(hourNow(phaseAt(date)));
    }
  });
});

describe("the chapters on one stage", () => {
  const list = spans([2.6, 1.1, 1.4, 1]);

  it("stand one after another", () => {
    expect(list.map(({ start }) => Number(start.toFixed(4)))).toEqual([0, 2.6, 3.7, 5.1]);
  });

  it("knows which one is on stage, and how far through it the reader is", () => {
    expect(chapterAt(list, 0)).toEqual({ index: 0, phase: 0 });
    expect(chapterAt(list, 1.3)).toEqual({ index: 0, phase: 0.5 });
    expect(chapterAt(list, 2.6)).toEqual({ index: 1, phase: 0 });
    expect(chapterAt(list, 4.4).index).toBe(2);
    expect(chapterAt(list, 4.4).phase).toBeCloseTo(0.5);
    // The last is only ever arrived at.
    expect(chapterAt(list, 5.1)).toEqual({ index: 3, phase: 0 });
  });

  it("rests a link where the scene is built and the next chapter has not begun", () => {
    expect(REST).toBeGreaterThanOrEqual(PHASES.stretch[1]);
    expect(REST).toBeGreaterThanOrEqual(PHASES.open[1]);
    expect(REST).toBeLessThan(PHASES.through[0]);
  });
});

describe("a chapter's scroll", () => {
  const steps = Array.from({ length: 501 }, (_, index) => index / 500);

  it("stretches, opens, goes through and hands over, and never goes back", () => {
    const beats = steps.map((phase) => beatAt(phase));

    expect(beats[0]).toEqual({ stretch: 0, open: 0, through: 0, hand: 0 });
    expect(beatAt(REST)).toEqual({ stretch: 1, open: 1, through: 0, hand: 0 });
    expect(beats[beats.length - 1]).toEqual({ stretch: 1, open: 1, through: 1, hand: 1 });
    beats.slice(1).forEach((beat, index) => {
      (["stretch", "open", "through", "hand"] as const).forEach((key) => expect(beat[key]).toBeGreaterThanOrEqual(beats[index][key]));
      // The next chapter comes only once the opening has taken the whole frame.
      if (beat.hand > 0) expect(beat.through).toBe(1);
    });
  });

  it("hands over from a sharp frame to the next word at rest", () => {
    expect(handAt(0)).toEqual({ focus: 1, show: 1, swell: 0 });
    expect(handAt(1)).toEqual({ focus: 0, show: 0, swell: 1 });
  });

  it.each(["slit", "gate", "device", "four", "ring"] as ApertureKind[])("opens a %s inside its room, then covers the frame", (kind) => {
    [
      { frame: { width: 1440, height: 900 }, room: { x: 48, y: 92, width: 1344, height: 620 }, line: 520, tall: false },
      { frame: { width: 390, height: 844 }, room: { x: 14, y: 78, width: 362, height: 470 }, line: 360, tall: true }
    ].forEach(({ frame, room, line, tall }) => {
      const full = shapeOf(kind, room, line, tall);
      const bar = { x: frame.width / 2, y: line, w: 90, h: 14 };

      expect(full.x - full.w).toBeGreaterThanOrEqual(room.x - 0.01);
      expect(full.y - full.h).toBeGreaterThanOrEqual(room.y - 0.01);
      expect(full.y + full.h).toBeLessThanOrEqual(room.y + room.height + 0.01);

      const start = apertureAt(full, bar, frame, 0, 0);
      const end = apertureAt(full, bar, frame, 1, 1);

      expect(start.h).toBeCloseTo(bar.h);
      expect(end.gap).toBe(0);
      expect(end.w).toBeGreaterThan(frame.width / 2);
      expect(end.h).toBeGreaterThan(frame.height / 2);
    });
  });
});

describe("the sky", () => {
  it("runs on to the next morning, never back", () => {
    for (let at = 0; at < 6; at += 0.05) {
      const goal = onwards(at, "sabah");

      expect(goal).toBeGreaterThan(at - 0.351);
      expect(nearest(goal)).toBe("sabah");
    }
  });

  it("has no jump anywhere in the day", () => {
    PLATES.forEach((hour, index) => expect(nearest(index)).toBe(hour));

    for (let step = 1; step <= 600; step += 1) {
      const a = skyAt((step - 1) / 100).horizon[0];
      const b = skyAt(step / 100).horizon[0];
      const turn = Math.abs(plateFromDay(step / 600) - plateFromDay((step - 1) / 600));

      expect(Math.abs(a - b)).toBeLessThan(0.02);
      expect(Math.min(turn, 6 - turn)).toBeLessThan(0.1);
    }
  });
});

describe("a distance field", () => {
  it("measures to the edge, inside and out", () => {
    const size = 40;
    const cover = new Float32Array(size * size);

    for (let y = 10; y < 30; y += 1) for (let x = 10; x < 30; x += 1) cover[y * size + x] = 1;

    const data = fieldOf(cover, size, size, 2);
    const at = (x: number, y: number) => data[(y * size + x) * 4];

    expect(at(20, 20)).toBeLessThan(-8);
    expect(at(20, 4)).toBeGreaterThan(4);
    expect(at(20, 4)).toBeLessThan(7);
    // The slope points out of the shape.
    expect(data[(20 * size + 12) * 4 + 1]).toBeLessThan(0);
    expect(data[(12 * size + 20) * 4 + 2]).toBeLessThan(0);
  });
});
