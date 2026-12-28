import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { achievementsInTime } from "@/components/madda/pages/Achievements";
import { getProjects, projectSlugs } from "@/data/projects";
import { locales } from "@/lib/i18n/config";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { glassOver, hourOf, hours, insides, projectOrder } from "@/lib/madda/hours";
import { words, wordShape, wordText, type WordKey } from "@/lib/madda/words";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

function shape(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => shape(item, `${prefix}[${index}]`));
  if (value && typeof value === "object") return Object.entries(value).flatMap(([key, item]) => shape(item, `${prefix}.${key}`));
  return [prefix];
}

function contrast(a: string, b: string) {
  const [high, low] = [a, b]
    .map((hex) => {
      const [red, green, blue] = [1, 3, 5].map((at) => {
        const value = parseInt(hex.slice(at, at + 2), 16) / 255;

        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      });

      return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    })
    .sort((one, other) => other - one);

  return (high + 0.05) / (low + 0.05);
}

describe("what the chapters say", () => {
  it("has the same shape in both languages", () => {
    expect(shape(maddaCopy("en")).sort()).toEqual(shape(maddaCopy("ar")).sort());
  });

  it.each([...locales])("%s: every line says something, in Western digits, and never claims a release", (locale) => {
    for (const text of strings(maddaCopy(locale))) {
      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(/[\u0660-\u0669\u06F0-\u06F9]/);
      expect(text).not.toMatch(/مفتوح المصدر|قيد التشغيل الفعلي|\b(open.?source|shipped|launched|in production|went live|is live)\b/i);
    }
  });

  it.each([...locales])("%s: the milestones on the line are the records in data/achievements.ts, in their years", (locale) => {
    const marks = maddaCopy(locale).pages.achievements.marks;

    expect(marks.map((mark) => mark.year)).toEqual(achievementsInTime(locale).map((record) => record.year));
  });
});

describe("the words that stretch", () => {
  it("opens every word in both languages, and reads it back whole", () => {
    for (const locale of locales) {
      for (const key of Object.keys(words[locale]) as WordKey[]) {
        const text = wordText(key, locale);
        const { first, second, line } = wordShape(key, locale);

        expect(text, key).not.toContain("ـ");
        expect(text.length, key).toBeGreaterThan(1);
        expect(first, key).toBeGreaterThan(0);
        // Only the lost word has lost its second half.
        if (key === "lost") expect(second).toBe(0);
        else expect(second, key).toBeGreaterThan(0);
        expect(line).toBeGreaterThan(0);
      }
    }
  });
});

describe("the hours", () => {
  const css = readFileSync("app/madda.css", "utf8");

  it("orders the projects as the day does: what works first, then the concepts", () => {
    expect([...projectOrder].sort()).toEqual([...projectSlugs].sort());

    const statuses = projectOrder.map((slug) => getProjects("en").find((project) => project.slug === slug)?.status);

    expect(statuses.slice(0, 5)).not.toContain("concept");
    expect(statuses.slice(5)).toEqual(["concept", "concept", "concept"]);
  });

  it("gives every word an hour, and every hour a line that stands out from its sky", () => {
    for (const hour of Object.values(hourOf)) expect(hours[hour]).toBeDefined();

    for (const [name, { ground, ink }] of Object.entries(hours)) expect(contrast(ground, ink), name).toBeGreaterThanOrEqual(4.5);
  });

  it("paints the browser's own bar in the colour the page has", () => {
    const grounds = [
      ...Object.entries(hours).map(([name, { ground }]) => [name, ground]),
      ...Object.values(insides).map(({ hour, ground }) => [hour, ground])
    ];

    for (const [name, ground] of grounds) {
      const rule = css.match(new RegExp(`\\[data-hour="${name}"\\][^{]*\\{([^}]*)\\}`))?.[1] ?? "";

      expect(rule.toLowerCase(), name).toContain(ground);
    }
  });

  it("wears dark glass over the dark hours only", () => {
    for (const name of ["fajr", "maghrib", "layl", "maghrib-in", "layl-in"]) expect(glassOver(name), name).toBe("night");
    for (const name of ["sabah", "duha", "dhuhr", "paper", "sabah-in", "duha-in", "dhuhr-in"]) expect(glassOver(name), name).toBe("day");
  });
});
