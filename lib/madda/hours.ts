import type { Locale } from "@/lib/i18n/config";
import type { WordKey } from "@/lib/madda/words";

/**
 * The hours of the day are the site's plates. The CSS side is the `[data-hour]`
 * rules in app/madda.css; `ground` is the plate's zenith, which is what the
 * browser's own chrome (theme-color) meets, and it reads no stylesheet.
 */
export const hours = {
  fajr: { ground: "#1a2440", ink: "#fff4ea", glass: "night", name: { ar: "الفجر", en: "Dawn" } },
  sabah: { ground: "#6f9fd0", ink: "#14213a", glass: "day", name: { ar: "الصباح", en: "Morning" } },
  duha: { ground: "#4f8fd6", ink: "#10203c", glass: "day", name: { ar: "الضحى", en: "Late morning" } },
  dhuhr: { ground: "#77a9dc", ink: "#13233d", glass: "day", name: { ar: "الظهر", en: "Noon" } },
  maghrib: { ground: "#33415f", ink: "#fff1e2", glass: "night", name: { ar: "المغرب", en: "Sunset" } },
  layl: { ground: "#070b1a", ink: "#e6ecff", glass: "night", name: { ar: "الليل", en: "Night" } },
  paper: { ground: "#f6f7f9", ink: "#1b3fe0", glass: "day", name: { ar: "", en: "" } }
} as const satisfies Record<string, { ground: string; ink: string; glass: "day" | "night"; name: Record<Locale, string> }>;

export type Hour = keyof typeof hours;

/** Kept for what still names them: inside a project the plate is the same hour's. */
export const insides = {
  sabah: { hour: "sabah-in", ground: "#6f9fd0" },
  duha: { hour: "duha-in", ground: "#4f8fd6" },
  dhuhr: { hour: "dhuhr-in", ground: "#77a9dc" },
  maghrib: { hour: "maghrib-in", ground: "#33415f" },
  layl: { hour: "layl-in", ground: "#070b1a" }
} as const;

export type Inside = keyof typeof insides;

/** Which glass the bar wears over whatever carries this `data-hour`. */
export function glassOver(name: string): "day" | "night" {
  if (name === "dark") return "night";

  return hours[name.replace(/-in$/, "") as Hour]?.glass ?? "day";
}

/** The hour each word lives in: a project keeps it on the home, in the list and on its own page. */
export const hourOf: Record<WordKey, Hour> = {
  name: "fajr",
  raqmi: "sabah",
  chatub: "duha",
  althil: "dhuhr",
  stadium: "maghrib",
  "absher-insight-ai": "layl",
  qanouni: "layl",
  "virtual-astronauts": "layl",
  medad: "layl",
  projects: "dhuhr",
  about: "sabah",
  resume: "paper",
  achievements: "maghrib",
  skills: "duha",
  notes: "layl",
  contact: "fajr",
  privacy: "paper",
  lost: "layl"
};

/** The day's own order: the home, the list and "next project" all follow it. */
export const projectOrder = [
  "raqmi",
  "chatub",
  "althil",
  "stadium",
  "absher-insight-ai",
  "qanouni",
  "virtual-astronauts",
  "medad"
] as const satisfies readonly WordKey[];

export type ProjectWord = (typeof projectOrder)[number];

export function hourViewport(hour: Hour, ground: string = hours[hour].ground) {
  return { themeColor: ground, colorScheme: "light" as const, viewportFit: "cover" as const, interactiveWidget: "resizes-content" as const };
}
