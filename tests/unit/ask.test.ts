import { describe, expect, it } from "vitest";
import { projects } from "@/data/projects";
import { askEntries, read, type AskEntry } from "@/lib/madda/ask";
import { buildSearchIndex } from "@/lib/search-index";

const actions: AskEntry[] = [
  { id: "action-cv-engineer", group: "actions", label: "Download the AI Engineer CV", keywords: "cv resume engineer download pdf سيرة", action: "cv-engineer" },
  { id: "action-email", group: "actions", label: "Email me@abdulelah.de", keywords: "email contact mail بريد تواصل", action: "email" },
  { id: "action-language", group: "actions", label: "Read the site in Arabic", keywords: "", action: "language" },
  { id: "action-clear", group: "actions", label: "Clear the conversation", keywords: "", action: "clear" }
];
const en = askEntries(buildSearchIndex("en"), actions);
const ar = askEntries(buildSearchIndex("ar"), actions);
const first = (entries: AskEntry[], typed: string) => read(entries, typed).matches[0]?.id;

describe("«اسأل»", () => {
  it("opens every project by its name, its slug and the start of its name, in both languages", () => {
    projects.forEach(({ slug }) => {
      [en, ar].forEach((entries) => {
        const label = entries.find((entry) => entry.id === `project-${slug}`)!.label;

        expect(first(entries, label), label).toBe(`project-${slug}`);
        expect(first(entries, slug), slug).toBe(`project-${slug}`);
        expect(first(entries, label.slice(0, 4)), label.slice(0, 4)).toBe(`project-${slug}`);
      });
    });

    expect(first(en, "رقمي")).toBe("project-raqmi");
    expect(first(ar, "raqmi")).toBe("project-raqmi");
    expect(first(ar, "ستاد")).toBe("project-stadium");
    expect(first(ar, "الظل")).toBe("project-althil");
    expect(first(en, "ابشر")).toBe("project-absher-insight-ai");
  });

  it("keeps the old terminal's words", () => {
    const ways: [string, string][] = [
      ["whoami", "page-about"],
      ["ls", "page-projects"],
      ["work", "page-projects"],
      ["jobs", "page-resume"],
      ["experience", "page-resume"],
      ["stack", "page-skills"],
      ["recognition", "page-achievements"],
      ["milestones", "page-achievements"],
      ["contact", "page-contact"],
      ["sudo", "page-contact"],
      ["lang", "action-language"],
      ["clear", "action-clear"],
      ["cd ~/projects/stadium", "project-stadium"],
      ["open raqmi", "project-raqmi"],
      ["$ open alth", "project-althil"]
    ];

    ways.forEach(([typed, id]) => expect(first(en, typed), typed).toBe(id));

    expect(first(ar, "افتح رقمي")).toBe("project-raqmi");
    expect(first(ar, "مشاريع")).toBe("page-projects");
    expect(first(ar, "تواصل")).toBe("page-contact");
    expect(first(ar, "محطات")).toBe("page-achievements");
    expect(read(en, "cv").matches.map((entry) => entry.id)).toEqual(expect.arrayContaining(["page-resume", "action-cv-engineer"]));
  });

  it("offers a place first when one was named, and the question first when one was asked", () => {
    const place = read(en, "stadium");

    expect(place.asks).toBe(false);
    expect(place.question).toBe("stadium");

    const question = read(ar, "وش أقوى مشروع بالعربي؟");

    expect(question).toEqual({ question: "وش أقوى مشروع بالعربي؟", matches: [], asks: true });
  });

  it("asks what follows «اسأل», and still points at the project it names", () => {
    const asked = read(en, "ask what is Raqmi?");

    expect(asked.question).toBe("what is Raqmi?");
    expect(asked.asks).toBe(true);
    expect(asked.matches.map((entry) => entry.id)).toEqual(["project-raqmi"]);
    expect(read(ar, "اسأل كيف بنى رقمي؟").matches.map((entry) => entry.id)).toEqual(["project-raqmi"]);
  });

  it("does nothing with nothing, and never matches markup", () => {
    expect(read(en, "   ")).toEqual({ question: "", matches: [], asks: false });
    expect(read(en, "<img src=x onerror=alert(1)>").matches).toEqual([]);
  });
});
