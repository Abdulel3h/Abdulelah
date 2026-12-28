"use client";

import { useState } from "react";
import { Icon } from "@/components/madda/icons";
import { phrase } from "@/components/site/mixed";
import type { BoundaryRow, ProjectStory } from "@/data/projects";
import { trackEvent } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n/config";

type GateCopy = NonNullable<NonNullable<ProjectStory["boundary"]>["gate"]>;

/**
 * Raqmi's own moment, replayed: one order at a time travels the line. The
 * model proposes, the gate decides, and only an order the session owns passes.
 *
 * The choice is two native radios and CSS shows the chosen run, so it works
 * before (and without) JavaScript. The client only sends the order along the
 * line again, and records one anonymous event per switch.
 */
export function Gate({
  id,
  project,
  rows,
  gate,
  locale
}: {
  id: string;
  project: string;
  rows: BoundaryRow[];
  gate: GateCopy;
  locale: Locale;
}) {
  const [run, setRun] = useState(0);
  const runs = [
    { key: "denied", order: "5521", ...gate.denied, rows },
    { key: "allowed", order: "1024", ...gate.allowed }
  ];

  return (
    <div className="run-box">
      <fieldset className="run-ask">
        <legend>{gate.legend}</legend>
        <div className="run-choices">
          {runs.map((item) => (
            <label key={item.key} className="run-choice">
              <input
                type="radio"
                name={`${id}-scenario`}
                value={item.key}
                defaultChecked={item.key === "denied"}
                onChange={() => {
                  setRun((count) => count + 1);
                  trackEvent("signature_interaction_used", { project, scenario: item.key });
                }}
              />
              <span>
                <b>{item.choice}</b>
                <span>{item.detail}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {runs.map((item) => {
        const [message, proposal, decision, ...outcome] = item.rows;

        return (
          <div key={item.key} className="run" data-scenario={item.key}>
            <div key={run} className="run-line" data-hour="sabah" aria-hidden="true">
              <span className="run-post" />
              <span className="run-order">
                <b className="ltr">{item.order}</b>
                <i />
              </span>
            </div>
            <div className="run-zones">
              <div>
                <p className="run-who">{gate.proposes}</p>
                <dl>
                  <Row row={message} locale={locale} />
                  <Row row={proposal} locale={locale} />
                </dl>
              </div>
              <div className="run-gate">
                <p className="run-who">
                  {gate.decides} <b>{item.verdict}</b>
                </p>
                <dl>
                  <Row row={decision} locale={locale} />
                </dl>
              </div>
              <div>
                <dl>
                  {outcome.map((row) => (
                    <Row key={row.label} row={row} locale={locale} />
                  ))}
                </dl>
              </div>
            </div>
          </div>
        );
      })}

      <div className="run-foot">
        <p>{phrase(gate.note, locale)}</p>
        <button type="button" className="btn btn-line run-again" onClick={() => setRun((count) => count + 1)}>
          <Icon name="again" />
          {gate.replay}
        </button>
      </div>
    </div>
  );
}

function Row({ row, locale }: { row: BoundaryRow; locale: Locale }) {
  return (
    <div className="run-row" data-tone={row.tone}>
      <dt>{row.label}</dt>
      <dd>
        {row.code ? (
          <code lang="en" dir="ltr">
            {row.value}
          </code>
        ) : (
          phrase(row.value, locale)
        )}
      </dd>
    </div>
  );
}
