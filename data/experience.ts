import type { Locale } from "@/lib/i18n/config";

/**
 * Work experience, newest first — the one source for the roles named in the
 * opening, on About and Resume, in the shell, in the structured data and in
 * the guide's context.
 *
 * Sources (see docs/content-guidelines.md, "Work experience"):
 * - ESAP.AI: stated by Abdulelah in December 2026. Only the employer, the
 *   title and that the role is current are on record; his LinkedIn profile
 *   (read 23 December 2026) does not list the role yet. No start date,
 *   location or description is given, so none is written here: add `start`,
 *   a `summary` and `highlights` when he supplies them.
 * - BOOKIK: his live LinkedIn profile, read 23 December 2026. The summary and
 *   highlights restate LinkedIn's own words; do not strengthen them.
 */

type RoleText = {
  title: string;
  /** How the engagement is described, when it is not plain employment. */
  type?: string;
  location?: string;
  summary?: string;
  highlights: string[];
};

type RoleRecord = {
  id: string;
  /** Company names stay in Latin script in both languages. */
  company: string;
  /** Year and month, "2026-01". Left out when no dated source is on record. */
  start?: string;
  end?: string;
  current: boolean;
  en: RoleText;
  ar: RoleText;
};

export type WorkRole = RoleText & {
  id: string;
  company: string;
  start?: string;
  end?: string;
  current: boolean;
  /** The dates as the page prints them: "Jan 2026 – May 2026", "Present". */
  period: string;
};

const records: RoleRecord[] = [
  {
    id: "esap-ai",
    company: "ESAP.AI",
    current: true,
    en: { title: "Applied AI Engineer", highlights: [] },
    ar: { title: "مهندس ذكاء اصطناعي تطبيقي", highlights: [] }
  },
  {
    id: "bookik",
    company: "BOOKIK",
    start: "2026-01",
    end: "2026-05",
    current: false,
    en: {
      title: "AI Solutions Intern",
      type: "Cooperative training",
      location: "Riyadh, Saudi Arabia",
      summary:
        "Five-month cooperative training on Arabic Voice AI and automation for a local AI call-center concept, covering Arabic and Najdi-dialect conversational experiences.",
      highlights: [
        "Developed Python workflows and components for automated, AI agent-based customer interactions.",
        "Integrated AI components with application services through REST APIs.",
        "Refined prompts and conversation flows for more natural, context-aware Arabic and Najdi-dialect responses.",
        "Tested voice-agent responses for quality, conversational behavior and dialect suitability, and turned the findings into prompt and flow changes.",
        "Contributed to dashboards and automation workflows for customer-interaction and campaign data collection.",
        "Prepared and cleaned data used in AI workflows and testing."
      ]
    },
    ar: {
      title: "متدرب في حلول الذكاء الاصطناعي",
      type: "تدريب تعاوني",
      location: "الرياض، المملكة العربية السعودية",
      summary:
        "تدريب تعاوني لخمسة أشهر على الذكاء الاصطناعي الصوتي بالعربية والأتمتة، ضمن تصوّر لمركز اتصال محلي يعمل بالذكاء الاصطناعي، ويشمل تجارب المحادثة بالعربية وباللهجة النجدية.",
      highlights: [
        "طوّرت مسارات عمل ومكوّنات بلغة Python للتفاعل الآلي مع العملاء عبر وكلاء أذكياء.",
        "ربطت مكوّنات الذكاء الاصطناعي بخدمات التطبيق عبر واجهات REST API.",
        "حسّنت تعليمات النموذج ومسارات المحادثة لتكون الردود بالعربية وباللهجة النجدية أقرب إلى الطبيعي ومراعية للسياق.",
        "اختبرت ردود الوكيل الصوتي من حيث الجودة وسلوك المحادثة وملاءمة اللهجة، ثم حوّلت النتائج إلى تعديلات في التعليمات ومسارات المحادثة.",
        "أسهمت في لوحات متابعة ومسارات أتمتة لجمع بيانات التفاعل مع العملاء والحملات.",
        "جهّزت البيانات المستخدمة في مسارات الذكاء الاصطناعي واختباراته ونظّفتها."
      ]
    }
  }
];

// Gregorian months in both languages, as the rest of the site dates things,
// and Western digits (docs/content-guidelines.md, "Arabic").
const months: Record<Locale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"]
};

// "Present" after a start date; on its own when no start date is on record.
const present: Record<Locale, { after: string; alone: string }> = {
  en: { after: "Present", alone: "Present" },
  ar: { after: "حتى الآن", alone: "حاليًّا" }
};

/** "2026-01" → "Jan 2026" / "يناير 2026", with Western digits in both. */
function monthYear(value: string, locale: Locale) {
  const [year, month] = value.split("-");

  return `${months[locale][Number(month) - 1]} ${year}`;
}

function periodOf(record: RoleRecord, locale: Locale) {
  if (record.current) {
    return record.start ? `${monthYear(record.start, locale)} – ${present[locale].after}` : present[locale].alone;
  }

  return [record.start, record.end]
    .filter((value): value is string => Boolean(value))
    .map((value) => monthYear(value, locale))
    .join(" – ");
}

/** Every role, the current one first, then the most recent. */
export function getExperience(locale: Locale = "en"): WorkRole[] {
  return records.map((record) => ({
    id: record.id,
    company: record.company,
    ...(record.start ? { start: record.start } : {}),
    ...(record.end ? { end: record.end } : {}),
    current: record.current,
    period: periodOf(record, locale),
    ...record[locale]
  }));
}

/** The role held now. There is always exactly one (tests/unit/experience.test.ts). */
export function getCurrentRole(locale: Locale = "en"): WorkRole {
  return getExperience(locale).find((role) => role.current)!;
}

/** English facts for the guide's server-side context and the structured data. */
export const workExperience = getExperience("en");
export const currentRole = getCurrentRole("en");
