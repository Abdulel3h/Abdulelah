import { describe, expect, it } from "vitest";
import { getProjects } from "@/data/projects";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { scenes } from "@/lib/lens/scenes";
import { beatAt, LENGTHS, spans } from "@/lib/madda/reel-plan";

/** What the caption needs of its opening before it can be read (app/reel.css, `--shown`). */
const READABLE = 0.35 + 1 / 2.4;

describe("the way to the first proof", () => {
  it.each([
    ["wide", 0],
    ["phone", 1]
  ] as const)("shows the first project's answer within two screens: %s", (_, at) => {
    const raqmi = spans(Object.values(LENGTHS).map((length) => length[at]))[1];
    let phase = 0;

    while (beatAt(phase).open < READABLE) phase += 0.001;

    expect(raqmi.start + phase * raqmi.length).toBeLessThan(2);
  });

  it("reads for longer than it moves", () => {
    const steps = Array.from({ length: 1001 }, (_, index) => beatAt(index / 1000));
    const readable = steps.filter(({ open, through }) => open >= READABLE && through === 0).length;

    expect(readable / steps.length).toBeGreaterThan(0.4);
  });
});

describe.each(["ar", "en"] as const)("the trial and the proof: %s", (locale) => {
  const story = getProjects(locale).find(({ slug }) => slug === "raqmi")?.story;
  const copy = maddaCopy(locale);

  it("quotes the evaluation as the project records it", () => {
    const { passed, total } = story!.evaluation!;

    expect(copy.opening.proof.line).toContain(String(passed));
    expect(copy.opening.proof.line).toContain(String(total));
  });

  it("tells captured runs, and says that they are", () => {
    const { rows, gate } = story!.boundary!;

    expect(rows[1].value).toContain("5521");
    expect(rows[3].tone).toBe("deny");
    expect(gate!.allowed.rows[1].value).toContain("1024");
    expect(gate!.allowed.rows[3].tone).toBe("allow");
    expect(copy.trial.note).toContain("DeepSeek");
    expect(copy.trial.note).toContain(locale === "ar" ? "نموذج أولي" : "prototype");
  });
});

describe("the scene's own moments", () => {
  const { cues, labels, period } = scenes.raqmi;

  it.each(["denied", "allowed"])("has a still that shows its label: %s", (name) => {
    const cue = cues![name];

    [0.68, 1.9].forEach((aspect) => {
      expect(labels(cue.still, 1, aspect).find(({ key }) => key === cue.only)!.show).toBeGreaterThan(0.9);
    });
    expect(cue.at).toBeLessThan(cue.still);
  });

  it("starts the allowed orders over without a jump: whole steps of the path", () => {
    const { at, until } = cues!.allowed;

    expect(((until! - at) / period) * 6).toBeCloseTo(Math.round(((until! - at) / period) * 6));
  });
});
