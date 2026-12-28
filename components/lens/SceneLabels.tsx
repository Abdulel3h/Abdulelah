import type { MaddaCopy } from "@/lib/i18n/experience/madda";

type Copy = MaddaCopy["scenes"];

/** What each scene says about itself. The lens moves the labels with the picture. */
const LABELS: Record<string, (keyof Copy)[]> = {
  raqmi: ["allowed", "denied"],
  chatub: ["question", "answer", "answerThen"],
  althil: ["morning", "noon", "evening"],
  stadium: ["crowded", "move"],
  "absher-insight-ai": ["oddHour", "oddWhy"]
};

/** The labels picture what the chapter's text already says, so they are not read out. */
export function SceneLabels({ scene, copy }: { scene: string; copy: Copy }) {
  const keys = LABELS[scene];

  if (!keys) return null;

  return (
    <div className="scene-labels" data-labels="" aria-hidden="true">
      {keys.map((key) => (
        <span key={key} className="scene-label" data-label={key}>
          {copy[key]}
        </span>
      ))}
    </div>
  );
}
