import { describe, expect, it } from "vitest";
import { getAchievements, getAchievementsByYear } from "@/data/achievements";
import { getProject } from "@/data/projects";

describe("recognition records", () => {
  it("give every record an outcome in both languages", () => {
    for (const locale of ["en", "ar"] as const) {
      for (const item of getAchievements(locale)) {
        expect(item.outcome.length).toBeGreaterThan(5);
        expect(item.organization.length).toBeGreaterThan(2);
      }
    }
  });

  it("link only to case studies that exist", () => {
    for (const item of getAchievements("en")) {
      for (const slug of item.projects) {
        expect(getProject(slug, "en"), slug).toBeDefined();
      }
    }

    const intelligentPlanet = getAchievements("en").find((item) => item.title === "Intelligent Planet Hackathon");
    expect(intelligentPlanet?.projects).toEqual(["althil"]);
  });

  it("carry the results the live LinkedIn profile records (read 23 December 2026)", () => {
    const records = getAchievements("en");
    const planet = records.find((item) => item.title === "Intelligent Planet Hackathon");
    const biban = records.find((item) => item.title.startsWith("Biban 25"));

    expect(planet?.outcome).toBe("Finalist: one of 25 teams at the on-campus final");
    expect(biban).toMatchObject({ year: "2026", organization: "Monsha’at", projects: ["medad"] });
    expect(biban?.outcome).toBe("Top 10 project: Medad");

    const arabic = getAchievements("ar");
    expect(arabic).toHaveLength(records.length);
    expect(arabic.find((item) => item.projects.includes("medad"))?.year).toBe("2026");
  });

  it("list the newest first", () => {
    const years = getAchievementsByYear("en").map((item) => Number(item.year));
    expect(years).toEqual([...years].sort((a, b) => b - a));
  });

  it("never upgrade a result beyond the record", () => {
    const text = JSON.stringify(getAchievements("en"));
    expect(text).not.toMatch(/\bwon\b|\bwinner\b|first place|national finalist/i);
  });
});
