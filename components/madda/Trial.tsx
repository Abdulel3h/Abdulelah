"use client";

import { useRef, useState } from "react";
import { phrase } from "@/components/site/mixed";
import type { BoundaryRow } from "@/data/projects";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";
import { CUE_EVENT } from "@/lib/madda/reel-plan";

type Run = { key: "denied" | "allowed"; order: string; whose: string; verdict: string; rows: BoundaryRow[] };

/**
 * Raqmi, tried on the home: the reader picks whose order to ask about, and sees
 * what the model proposed and what the code decided. Both runs are captured
 * ones, told with the rows of data/projects.ts; nothing here calls a model.
 *
 * Two native radios, and CSS shows the chosen run, so it answers without
 * JavaScript. With the lens, the scene in the gate plays the same moment.
 */
export function Trial({
  runs,
  copy,
  locale
}: {
  runs: Run[];
  copy: { ask: string; proposes: string; decides: string; note: string };
  locale: Locale;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const [turn, setTurn] = useState(0);

  const choose = (key: Run["key"]) => {
    const chapter = box.current?.closest<HTMLElement>("[data-chapter]");

    setTurn(turn + 1);
    trackEvent("signature_interaction_used", { project: "raqmi", scenario: key });
    if (!chapter) return;

    chapter.dataset.cue = `${key}:${turn + 1}`;
    chapter.dispatchEvent(new Event(CUE_EVENT, { bubbles: true }));
  };

  return (
    <div className="trial" ref={box}>
      <fieldset className="trial-ask">
        <legend>{copy.ask}</legend>
        <div className="trial-choices">
          {runs.map(({ key, order, whose }) => (
            <label key={key} className="trial-choice">
              <input type="radio" name="home-trial" value={key} defaultChecked={key === "denied"} onChange={() => choose(key)} />
              <span>
                <b>{whose}</b> <span className="trial-order">{order}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="trial-runs" aria-live="polite">
        {runs.map(({ key, verdict, rows }) => {
          const proposal = rows[1];
          const executed = rows[3];

          return (
            <dl key={`${key}-${turn}`} className="trial-run" data-run={key}>
              <div>
                <dt>{copy.proposes}</dt>
                <dd>
                  <code lang="en" dir="ltr">
                    {proposal.value}
                  </code>
                </dd>
              </div>
              <div className="trial-verdict">
                <dt>{copy.decides}</dt>
                <dd>
                  <b>{verdict}</b>
                  <span>
                    {executed.label}: {phrase(executed.value, locale)}
                  </span>
                </dd>
              </div>
            </dl>
          );
        })}
      </div>

      <p className="trial-note">{phrase(copy.note, locale)}</p>
    </div>
  );
}
