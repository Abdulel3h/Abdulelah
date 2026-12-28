import { cn } from "@/lib/utils";

/** The few glyphs the site draws itself: rounded, two pixels thick. */
const paths = {
  ask: "M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 3V11.5A7.5 7.5 0 0 1 11.5 4h1a7.5 7.5 0 0 1 7.5 7.5z",
  pause: "M9 5v14M15 5v14",
  play: "M8 5.5v13l10.5-6.500z",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5",
  copy: "M9 11.5A2.500 2.500 0 0 1 11.500 9h6A2.500 2.500 0 0 1 20 11.500v6a2.500 2.500 0 0 1-2.500 2.500h-6A2.500 2.500 0 0 1 9 17.500zM5 15V6.500A2.500 2.500 0 0 1 7.500 4H15",
  close: "M6 6l12 12M18 6L6 18",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  check: "M5 12.500l4.500 4.500L19 7.500",
  file: "M7 3.500h7l4 4V20.500H7zM14 3.500v4h4",
  mail: "M4 6.500h16v11H4zM4 7l8 6 8-6",
  again: "M19 12a7 7 0 1 1-2.200-5.100M19 4v4h-4",
  down: "M12 4v14M6 12.500l6 6 6-6",
  plus: "M12 5v14M5 12h14",
  /* These two point the way the page reads (see `.icon-way`). */
  next: "M4 12h15M13 6l6 6-6 6",
  out: "M7 17L17 7M8.500 7H17v8.500"
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={cn("icon", (name === "next" || name === "out") && "icon-way", className)} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={paths[name]} />
    </svg>
  );
}
