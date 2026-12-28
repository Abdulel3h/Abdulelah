import type { CSSProperties } from "react";

export type Mark = {
  key: string;
  /** Where it stands on the line, from 0 at the first half to 1 at the second. */
  at: number;
  name: string;
  lines: string[];
  /** Hangs under the line instead of standing on it. */
  under?: boolean;
  /** Its place further down the page. */
  href?: string;
};

/**
 * Moments on a word's own line: the line is the time they happened in. On a
 * narrow screen the line turns down the page and they hang from it.
 */
export function Marks({ label, items, ring = false }: { label: string; items: Mark[]; ring?: boolean }) {
  return (
    <ol className={ring ? "marks marks-ring" : "marks"} aria-label={label} style={{ "--n": items.length } as CSSProperties}>
      {items.map((item, index) => {
        const text = (
          <>
            <b>{item.name}</b>
            {item.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </>
        );

        return (
          <li key={item.key} className={item.under ? "mark-at mark-under" : "mark-at"} style={{ "--at": item.at, "--idx": index } as CSSProperties}>
            {item.href ? (
              <a href={item.href} className="mark-says">
                {text}
              </a>
            ) : (
              <span className="mark-says">{text}</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
