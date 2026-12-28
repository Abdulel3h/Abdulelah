import type { Locale } from "@/lib/i18n/config";
import { join, metrics } from "@/lib/madda/word-metrics";

/**
 * The words that stretch. Arabic opens a word at any join («عبـ·ـدالإله»);
 * the Latin words were chosen because they open from the foot of an L or an E
 * (HEL·P), so both languages carry the same line.
 *
 * After changing a word or the font, run `node scripts/measure-words.mjs`.
 */
export const words = {
  ar: {
    name: ["عبـ", "ـدالإله"],
    raqmi: ["رقـ", "ـمي"],
    chatub: ["سـ", "ـؤال"],
    althil: ["الظـ", "ـل"],
    stadium: ["البوابـ", "ـة"],
    "absher-insight-ai": ["السلـ", "ـوك"],
    qanouni: ["قانـ", "ـوني"],
    "virtual-astronauts": ["الفضـ", "ـاء"],
    medad: ["مـ", "ـداد"],
    projects: ["أعمـ", "ـال"],
    about: ["عنـ", "ـي"],
    resume: ["سيـ", "ـرة"],
    achievements: ["محطـ", "ـات"],
    skills: ["مهـ", "ـارات"],
    notes: ["ملاحظـ", "ـات"],
    contact: ["تواصـ", "ـل"],
    privacy: ["خصوصيـ", "ـة"],
    lost: ["مفقـ", ""]
  },
  en: {
    name: ["ABDUL", "ELAH"],
    raqmi: ["RUL", "ES"],
    chatub: ["HEL", "P"],
    althil: ["SHE", "LTER"],
    stadium: ["GATE", "S"],
    "absher-insight-ai": ["AL", "ERT"],
    qanouni: ["L", "EGAL"],
    "virtual-astronauts": ["WEIGHTL", "ESS"],
    medad: ["ME", "DAD"],
    projects: ["PROJE", "CTS"],
    about: ["HEL", "LO"],
    resume: ["RE", "SUME"],
    achievements: ["MIL", "ESTONES"],
    skills: ["SKIL", "LS"],
    notes: ["NOTE", "S"],
    contact: ["SE", "ND"],
    privacy: ["CL", "EAR"],
    lost: ["NOWHE", ""]
  }
} as const satisfies Record<Locale, Record<string, readonly [string, string]>>;

export type WordKey = keyof (typeof words)["ar"];

const TATWEEL = /ـ/g;

/** The word as it is read: whole, without its tatweel. */
export function wordText(key: WordKey, locale: Locale) {
  return words[locale][key].join("").replace(TATWEEL, "");
}

export type WordShape = {
  start: string;
  end: string;
  /** Advance width of each half, in em. */
  first: number;
  second: number;
  /** How far the line runs under each half to meet its ink, in em. */
  meetStart: number;
  meetEnd: number;
  /** How far the halves overlap when the word rests at its natural length. */
  overlap: number;
  /** Thickness of the line, in em. */
  line: number;
};

export function wordShape(key: WordKey, locale: Locale): WordShape {
  const [start, end] = words[locale][key];
  const [first, second, meetStart, meetEnd] = metrics[locale][key];

  return { start, end, first, second, meetStart, meetEnd, overlap: join[locale].overlap, line: join[locale].line };
}
