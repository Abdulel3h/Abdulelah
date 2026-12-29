import { mixed } from "@/components/site/mixed";
import type { Locale } from "@/lib/i18n/config";
import type { MaddaCopy } from "@/lib/i18n/experience/madda";

type Copy = MaddaCopy["scenes"];

/** What each opening says about what is in it. The lens moves the labels with the picture. */
const LABELS: Record<string, (keyof Copy)[]> = {
  raqmi: ["allowed", "denied"],
  chatub: ["question", "answer", "answerThen"],
  althil: ["morning", "noon", "evening"],
  stadium: ["gates"],
  name: ["najd"],
  "absher-insight-ai": ["oddHour", "oddWhy"]
};

/** The labels picture what the chapter's text already says, so they are not read out. */
export function SceneLabels({ scene, copy, locale }: { scene: string; copy: Copy; locale: Locale }) {
  const keys = LABELS[scene];

  if (!keys) return null;

  return (
    <div className="scene-labels" data-labels="" aria-hidden="true">
      {keys.map((key) => (
        <span key={key} className="scene-label" data-label={key}>
          {mixed(copy[key], locale)}
        </span>
      ))}
    </div>
  );
}
