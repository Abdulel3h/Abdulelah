import { describe, expect, it } from "vitest";
import { getCurrentRole, getExperience } from "@/data/experience";
import { siteConfig } from "@/data/site";
import { getTimeline } from "@/data/timeline";
import { buildPortfolioContext } from "@/lib/agent/context";
import { getFallbackAgentResponse } from "@/lib/agent/fallback";
import { recruiterRoleProfiles } from "@/lib/agent/recruiter";
import { locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { askEntries, read } from "@/lib/madda/ask";
import { buildSearchIndex } from "@/lib/search-index";
import { personJsonLd } from "@/lib/structured-data";

function shape(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) return value.flatMap((item, index) => shape(item, `${prefix}[${index}]`));
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => shape(item, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

describe("work experience", () => {
  it("leads with one current role: Applied AI Engineer at ESAP.AI", () => {
    const roles = getExperience("en");

    expect(roles.filter((role) => role.current)).toHaveLength(1);
    expect(roles[0]).toMatchObject({ company: "ESAP.AI", title: "Applied AI Engineer", current: true });
    expect(roles[0].end).toBeUndefined();
    expect(getCurrentRole("en")).toEqual(roles[0]);
  });

  it("keeps the BOOKIK cooperative training as a past role with its dates", () => {
    const bookik = getExperience("en").find((role) => role.company === "BOOKIK");

    expect(bookik).toMatchObject({
      title: "AI Solutions Intern",
      current: false,
      start: "2026-01",
      end: "2026-05",
      period: "Jan 2026 – May 2026"
    });
    expect(bookik!.highlights.length).toBeGreaterThan(0);
  });

  it("restates BOOKIK as the live LinkedIn profile words it (read 23 December 2026)", () => {
    const bookik = getExperience("en").find((role) => role.company === "BOOKIK")!;
    const bookikAr = getExperience("ar").find((role) => role.company === "BOOKIK")!;

    expect(bookik.summary).toBe(
      "Five-month cooperative training on Arabic Voice AI and automation for a local AI call-center concept, covering Arabic and Najdi-dialect conversational experiences."
    );
    expect(bookik.highlights).toEqual([
      "Developed Python workflows and components for automated, AI agent-based customer interactions.",
      "Integrated AI components with application services through REST APIs.",
      "Refined prompts and conversation flows for more natural, context-aware Arabic and Najdi-dialect responses.",
      "Tested voice-agent responses for quality, conversational behavior and dialect suitability, and turned the findings into prompt and flow changes.",
      "Contributed to dashboards and automation workflows for customer-interaction and campaign data collection.",
      "Prepared and cleaned data used in AI workflows and testing."
    ]);
    expect(bookikAr.highlights).toHaveLength(bookik.highlights.length);
  });

  it("states availability in a way that fits a current job, in both languages", () => {
    const en = getDictionary("en").resume.glance.map((row) => `${row.label}: ${row.value}`).join("\n");
    const ar = getDictionary("ar").resume.glance.map((row) => `${row.label}: ${row.value}`).join("\n");

    expect(en).not.toMatch(/Looking for/i);
    expect(en).toContain("Open to: Conversations with teams bringing AI into customer-facing work in Saudi Arabia");
    expect(ar).not.toMatch(/يبحث عن|أبحث عن/);
    expect(ar).toContain("منفتح على");
    expect(buildPortfolioContext()).not.toMatch(/Open to AI engineering roles/i);
  });

  it("never offers him as an internship or COOP candidate now that he works full time", () => {
    const byId = (id: string) => recruiterRoleProfiles.find((item) => item.id === id)!;
    const profile = byId("internship-coop");

    expect(profile.fitSummary).not.toMatch(/strong internship|COOP candidate/i);
    expect(profile.fitSummary).toContain("ESAP.AI");
    expect(byId("general-hiring-fit").fitSummary).toContain("Applied AI Engineer at ESAP.AI");
  });

  it("writes a period the way each language reads it, with Western digits", () => {
    const [currentEn, pastEn] = getExperience("en");
    const [currentAr, pastAr] = getExperience("ar");

    expect(currentEn.period).toBe("Present");
    expect(currentAr.period).toBe("حاليًّا");
    expect(pastEn.period).toBe("Jan 2026 – May 2026");
    expect(pastAr.period).toBe("يناير 2026 – مايو 2026");
  });

  it("says the same thing in English and Arabic, and never claims production use", () => {
    expect(shape(getExperience("en")).sort()).toEqual(shape(getExperience("ar")).sort());

    for (const locale of locales) {
      for (const value of strings(getExperience(locale))) {
        expect(value.trim().length).toBeGreaterThan(0);
        expect(value).not.toMatch(/[\u0660-\u0669\u06F0-\u06F9]/);
        expect(value).not.toMatch(/قيد التشغيل الفعلي|\b(shipped|launched|in production|went live)\b/i);
      }
    }
  });
});

describe("the current role across the site", () => {
  for (const locale of locales) {
    const role = getCurrentRole(locale);

    it(`${locale}: the opening, the About facts and the Resume glance all name the employer`, () => {
      const site = siteCopy(locale);
      const dict = getDictionary(locale);

      expect(maddaCopy(locale).opening.role).toContain(role.company);
      expect(maddaCopy(locale).opening.role).toContain(role.title);
      expect(site.about.facts[0].value).toContain(role.company);
      expect(site.about.lede).toContain(role.company);
      expect(dict.resume.glance[0].value).toContain(role.company);
      expect(dict.resume.glance[0].value).toContain(role.title);
    });

    it(`${locale}: the page title and description name the employer`, () => {
      const dict = getDictionary(locale);

      expect(dict.home.metaTitle).toContain(role.company);
      expect(dict.home.metaDescription).toContain(role.company);
    });

    it(`${locale}: the path ends at the current role`, () => {
      const timeline = getTimeline(locale);

      expect(timeline.at(-1)!.title).toContain(role.company);
      expect(timeline.at(-1)!.title).toContain(role.title);
      expect(new Set(timeline.map((event) => event.year)).size).toBe(timeline.length);
    });

    it(`${locale}: searching for the employer or "experience" finds the Resume page`, () => {
      const resume = buildSearchIndex(locale).find((item) => item.id === "page-resume");

      expect(resume!.keywords.toLowerCase()).toContain("experience");
      expect(resume!.keywords).toContain(role.company);
    });
  }

  it("answers the everyday words for experience, in both languages", () => {
    for (const [locale, typed] of [["ar", "خبرة"], ["en", "jobs"], ["en", "ESAP"]] as const) {
      expect(read(askEntries(buildSearchIndex(locale), []), typed).matches[0]?.id, typed).toBe("page-resume");
    }
  });

  it("describes the employer in the site description and structured data", () => {
    const role = getCurrentRole("en");

    expect(siteConfig.description).toContain(`${role.title} at ${role.company}`);
    expect(siteConfig.keywords).toContain(role.company);
    expect(personJsonLd.jobTitle).toBe(role.title);
    expect(personJsonLd.worksFor).toEqual({ "@type": "Organization", name: role.company });
  });
});

describe("the guide and the current role", () => {
  it("is given every role, and told what it may not say about the employer", () => {
    const context = buildPortfolioContext();

    expect(context).toContain("EXPERIENCE");

    for (const role of getExperience("en")) {
      expect(context).toContain(`${role.title} at ${role.company}`);
    }

    expect(context).toMatch(/Experience rule:.*ESAP\.AI/);
    expect(context).toMatch(/never describe/i);
  });

  it("names the employer in its built-in summaries, in both languages", () => {
    expect(getFallbackAgentResponse("Give me the 30-second summary")).toContain("Applied AI Engineer at ESAP.AI");
    expect(getFallbackAgentResponse("من هو عبدالإله؟")).toContain("ESAP.AI");
  });

  it("answers where he works from the experience record only", () => {
    const english = getFallbackAgentResponse("Where does he work now?");
    const arabic = getFallbackAgentResponse("وين يشتغل عبدالإله حاليًا؟");

    expect(english).toContain("Applied AI Engineer at ESAP.AI");
    expect(english).toContain("BOOKIK");
    expect(arabic).toContain("ESAP.AI");
    expect(arabic).toContain("BOOKIK");
    // Nothing about the work itself is on record, and none is invented.
    expect(english).not.toMatch(/\b(clients?|customers?|revenue|team of|leads? a)\b/i);
  });
});
