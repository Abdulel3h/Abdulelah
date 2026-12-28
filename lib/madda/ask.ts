import type { SearchIndexItem } from "@/lib/search-index";

/*
 * What «اسأل» understands, as plain functions: the panel only draws what these
 * return. A visitor types one thing and gets both answers to it: the places on
 * the site it names, and the question it would make for the guide.
 */

export type AskAction = "cv-engineer" | "cv-specialist" | "github" | "email" | "language" | "clear";

export type AskEntry = {
  id: string;
  group: "pages" | "projects" | "notes" | "actions";
  label: string;
  hint?: string;
  keywords: string;
  href?: string;
  action?: AskAction;
};

export type AskReading = {
  /** What the guide would be asked, or "" when there is nothing to ask. */
  question: string;
  /** Places and actions that answer it, best first. */
  matches: AskEntry[];
  /** True when the question should be offered before the places. */
  asks: boolean;
};

/**
 * Words the old opening's terminal took as commands. They still lead where
 * they led, as extra keywords on the page or action that took their place.
 */
const COMMANDS: Record<string, string> = {
  "page-home": "~ home بداية",
  "page-about": "whoami من",
  "page-projects": "ls work projects أعمال شغل",
  "page-resume": "cv experience jobs job career employer خبرة",
  "page-achievements": "recognition achievements milestones محطات جوائز",
  "page-skills": "stack skills تقنيات",
  "page-notes": "blog articles مقالات مدونة",
  "page-contact": "mail email hire sudo راسلني بريد",
  "action-language": "lang ar en arabic english عربي إنجليزي لغة",
  "action-clear": "clear cls مسح",
  // The projects as they are said in Arabic, whichever language the page is in.
  "project-raqmi": "رقمي raqmi",
  "project-chatub": "شات جات يوبي",
  "project-althil": "الظل",
  "project-stadium": "ستاد استاد ستاديوم ملعب",
  "project-absher-insight-ai": "أبشر",
  "project-qanouni": "قانوني",
  "project-virtual-astronauts": "رواد الفضاء",
  "project-medad": "مداد"
};

const OPEN = /^(?:open|cd|cat|go|افتح|اعرض)\s+/i;
const ASK = /^(?:ask|guide|اسأل|اسال)\s+/i;

export function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[«»“”"'’?؟!.,،:؛()[\]{}<>]/g, " ");
}

/** Words as typed, and without the Arabic article, so «مشاريع» finds «المشاريع». */
function words(value: string) {
  return normalize(value)
    .split(/[\s·/\\|_]+/)
    .filter(Boolean)
    .reduce<string[]>((all, word) => {
      all.push(word);
      if (/^ال.{3,}/.test(word)) all.push(word.slice(2));

      return all;
    }, []);
}

/** 0 is the best place a term can be found; undefined is nowhere. */
function rank(term: string, label: string[], keywords: string[]) {
  const bare = /^ال.{3,}/.test(term) ? term.slice(2) : term;
  const among = (list: string[], test: (word: string) => boolean) => list.some(test);
  const inside = (word: string) => bare.length >= 3 && word.includes(bare);

  if (among(label, (word) => word === bare || word === term)) return 0;
  if (among(keywords, (word) => word === bare || word === term)) return 1;
  if (among(label, (word) => word.startsWith(bare))) return 2;
  if (among(label, inside)) return 3;
  if (among(keywords, (word) => word.startsWith(bare))) return 4;
  if (among(keywords, inside)) return 5;

  return undefined;
}

export function askEntries(index: SearchIndexItem[], actions: AskEntry[]): AskEntry[] {
  return [...index, ...actions].map((entry) => ({
    ...entry,
    keywords: `${entry.keywords} ${COMMANDS[entry.id] ?? ""}`
  }));
}

/** Reads what was typed: which places it names, and whether it is really a question. */
export function read(entries: AskEntry[], typed: string): AskReading {
  const line = typed.trim().replace(/^[$%>#]\s*/, "");

  if (!line) return { question: "", matches: [], asks: false };

  if (ASK.test(line)) {
    const question = line.replace(ASK, "").trim();

    return { question, matches: named(entries, question), asks: true };
  }

  const wanted = line.replace(OPEN, "").replace(/^~\/(?:projects\/)?/, "").replace(/\/$/, "");
  const terms = normalize(wanted).split(/\s+/).filter(Boolean);
  const found = entries
    .map((entry, order) => {
      const label = words(entry.label);
      const keywords = words(`${entry.hint ?? ""} ${entry.keywords} ${entry.id.replace(/^[a-z]+-/, "")}`);
      const ranks = terms.map((term) => rank(term, label, keywords));

      return { entry, order, score: ranks.some((value) => value === undefined) ? undefined : Math.max(0, ...(ranks as number[])) };
    })
    .filter((item): item is { entry: AskEntry; order: number; score: number } => item.score !== undefined && terms.length > 0)
    .sort((a, b) => a.score - b.score || a.order - b.order)
    .map((item) => item.entry);

  // «وش أقوى مشروع بالعربي؟» names no single place, but may name one in passing.
  if (!found.length) return { question: line, matches: named(entries, line), asks: true };

  return { question: line, matches: found, asks: /[?؟]\s*$/.test(line) };
}

/** Projects a sentence mentions by name. */
function named(entries: AskEntry[], sentence: string) {
  const said = words(sentence);

  return entries.filter((entry) => {
    if (entry.group !== "projects") return false;

    const [first = ""] = words(entry.label);
    const slug = entry.id.replace(/^project-/, "");
    const [slugFirst = ""] = slug.split("-");

    return said.some((word) => word === first || word === slug || (slugFirst.length > 4 && word === slugFirst));
  });
}
