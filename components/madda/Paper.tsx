import type { CSSProperties, ReactNode } from "react";

/**
 * A section read on paper: its title keeps its place at the start of the page
 * while the text beside it moves.
 */
export function Part({
  id,
  title,
  lead,
  children,
  className = ""
}: {
  id: string;
  title: ReactNode;
  lead?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`part ${className}`.trim()} aria-labelledby={id}>
      <h2 id={id} className="part-title">
        {title}
      </h2>
      <div className="part-body">
        {lead ? <p className="part-lead">{lead}</p> : null}
        {children}
      </div>
    </section>
  );
}

/** Plain points, one per line. */
export function Points({ items }: { items: ReactNode[] }) {
  return (
    <ul className="points">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

/** Steps as stations on one thick line; a post stands where the system decides. */
export function Stations({
  label,
  items
}: {
  label: string;
  items: { name?: string; body: ReactNode; decisive?: boolean }[];
}) {
  return (
    <ol className="stations" aria-label={label} data-watch="" style={{ "--n": items.length } as CSSProperties}>
      {items.map((item, index) => (
        <li key={index} className={item.decisive ? "station station-gate" : "station"} style={{ "--at": index } as CSSProperties}>
          {item.name ? <p className="station-name">{item.name}</p> : null}
          <div className="station-body">{item.body}</div>
        </li>
      ))}
    </ol>
  );
}
