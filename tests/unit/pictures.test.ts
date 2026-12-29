import { statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { locales } from "@/lib/i18n/config";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { apertureOf } from "@/lib/lens/aperture";
import { blockOf, cropOf, pictureOf, pictures } from "@/lib/lens/pictures";

const shots = Object.values(pictures);

describe("real pictures", () => {
  it("are all there, and light enough to send", () => {
    for (const { still, clip } of shots) {
      expect(statSync(join("public", still)).size, still).toBeLessThan(260_000);
      if (clip) expect(statSync(join("public", clip)).size, clip).toBeLessThan(2_200_000);
    }
  });

  it("give each opening of a block its own part of the picture, whole and unstretched", () => {
    for (const aspect of [0.87, 1, 1.2, 1.6]) {
      const parts = blockOf(pictures.gates, aspect)!;

      expect(parts).toHaveLength(4);
      for (const [x, y, w, h] of parts) {
        expect((w * 1280) / (h * 720)).toBeCloseTo(aspect, 5);
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(Math.max(x + w, y + h)).toBeLessThanOrEqual(1);
      }
      // The generator's mark, at 1200 to 1262 across and 675 to 700 down, is never cut away.
      expect(parts[3][0] * 1280).toBeLessThan(1200);
      expect(parts[3][1] * 720).toBeLessThan(675);
      expect((parts[3][1] + parts[3][3]) * 720).toBeCloseTo(720);
    }
  });

  it("fill any opening without being stretched or leaving their edges", () => {
    for (const shot of shots) {
      for (const aspect of [0.6, 0.87, 1.5, 1.75, 1.9, 2.4]) {
        const [x, y, w, h] = cropOf(shot, aspect, 1.08);

        expect((w * shot.size[0]) / (h * shot.size[1])).toBeCloseTo(aspect, 5);
        for (const edge of [x, y, x + w, y + h]) {
          expect(edge).toBeGreaterThanOrEqual(-1e-9);
          expect(edge).toBeLessThanOrEqual(1 + 1e-9);
        }
      }
    }
  });

  it("say what they are, in both languages", () => {
    for (const locale of locales) {
      const { scenes, credits } = maddaCopy(locale);

      expect(scenes.gates).toMatch(/AI-generated|بالذكاء الاصطناعي/);
      for (const text of [scenes.najd, credits.photo]) expect(text).toMatch(/Richard Mortel.*CC BY 2\.0/);
    }
  });

  it("only stand in chapters whose word opens", () => {
    for (const word of Object.keys(pictureOf)) if (word !== "name") expect(apertureOf[word], word).toBeDefined();
  });
});
