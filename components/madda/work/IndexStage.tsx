"use client";

import { useState, type ReactNode } from "react";
import type { Hour } from "@/lib/madda/hours";

type Kind = "all" | "working" | "concept";
type Labels = { title: string; filter: string; count: string; kinds: Record<Kind, string> };

const KINDS: Kind[] = ["all", "working", "concept"];

/**
 * The opening of the list, whose sentence is also its filter: eight projects,
 * five working, three concepts. The server has already drawn all of them; the
 * choice only hides one group (app/work.css).
 */
export function IndexStage({
  hour,
  total,
  working,
  labels,
  word,
  children
}: {
  hour: Hour;
  total: number;
  working: number;
  labels: Labels;
  word: ReactNode;
  children: ReactNode;
}) {
  const [kind, setKind] = useState<Kind>("all");
  const count = kind === "all" ? total : kind === "working" ? working : total - working;

  return (
    <section className="index" aria-labelledby="projects-title" data-shows={kind}>
      <header className="index-front panel" data-hour={hour} data-opens={hour}>
        <div className="frame">
          {word}
          <div className="say">
            <h1 id="projects-title" className="statement">
              {labels.title}
            </h1>
            <div className="index-head" role="group" aria-label={labels.filter}>
              {KINDS.map((key) => (
                <button key={key} type="button" aria-pressed={kind === key} onClick={() => setKind(key)}>
                  {labels.kinds[key]}
                </button>
              ))}
              <p role="status" className="sr">
                {labels.count.replace("{n}", String(count)).replace("{total}", String(total))}
              </p>
            </div>
          </div>
        </div>
      </header>
      {children}
    </section>
  );
}
