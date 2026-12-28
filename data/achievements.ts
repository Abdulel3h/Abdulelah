import type { Locale } from "@/lib/i18n/config";

type AchievementText = {
  title: string;
  organization: string;
  /** The result in a few words — what a reviewer should take away. */
  outcome: string;
  description: string;
  tags: string[];
};

export type Achievement = AchievementText & {
  year: string;
  /** Case studies that came out of this program (project slugs). */
  projects: string[];
};

type AchievementRecord = {
  year: string;
  projects?: string[];
  en: AchievementText;
  ar: AchievementText;
};

// Sources: SDAIA's AthkaU certificate (see docs/content-guidelines.md) and,
// for the Intelligent Planet final and Biban 25, the Honors section of
// Abdulelah's LinkedIn profile as read on 23 December 2026.
const records: AchievementRecord[] = [
  {
    year: "2026",
    projects: ["althil"],
    en: {
      title: "Intelligent Planet Hackathon",
      organization: "KFUPM × Google Cloud",
      outcome: "Finalist: one of 25 teams at the on-campus final",
      description:
        "He built the FastAPI backend of Althil, a prototype that suggests where planners should place shade, and the team presented it working at the final.",
      tags: ["Google Cloud", "Urban sustainability", "Hackathon prototype"]
    },
    ar: {
      title: "هاكاثون الكوكب الذكي",
      organization: "جامعة الملك فهد للبترول والمعادن × Google Cloud",
      outcome: "ضمن المتأهلين للنهائي: أحد 25 فريقًا في النهائي الحضوري",
      description:
        "بنى الأنظمة الخلفية لمشروع Althil، وهو نموذج أولي يقترح على المخططين أين يضعون التظليل، وعرضه الفريق عاملًا في النهائي.",
      tags: ["Google Cloud", "الاستدامة الحضرية", "نموذج أولي في هاكاثون"]
    }
  },
  {
    year: "2026",
    projects: ["medad"],
    en: {
      title: "Biban 25 — Top 10 project",
      organization: "Monsha’at",
      outcome: "Top 10 project: Medad",
      description:
        "Medad is a financial-inclusion concept that brings digital banking closer to underserved users.",
      tags: ["Fintech", "Financial inclusion", "Concept"]
    },
    ar: {
      title: "بيبان 25 — ضمن أفضل 10 مشاريع",
      organization: "منشآت",
      outcome: "ضمن أفضل 10 مشاريع: Medad",
      description:
        "Medad تصوّر للشمول المالي، يقرّب الخدمات المصرفية الرقمية من الفئات الأقل خدمةً.",
      tags: ["التقنية المالية", "الشمول المالي", "تصوّر"]
    }
  },
  {
    year: "2025",
    projects: ["absher-insight-ai"],
    en: {
      title: "Absher Tuwaiq Hackathon",
      organization: "Absher × Tuwaiq",
      outcome: "Hackathon prototype with public code: Absher Insight AI",
      description:
        "Worked on Absher Insight AI, an independent prototype for proactive, explainable risk monitoring built entirely on synthetic data.",
      tags: ["Security analytics", "Synthetic data", "Explainable rules", "Dashboards"]
    },
    ar: {
      title: "هاكاثون أبشر مع طويق",
      organization: "أبشر × أكاديمية طويق",
      outcome: "نموذج أولي في هاكاثون بكود منشور: Absher Insight AI",
      description:
        "نموذج أولي مستقل يرصد المخاطر مبكرًا ويشرح أسبابها، على بيانات اصطناعية بالكامل.",
      tags: ["تحليلات الأمن", "بيانات اصطناعية", "قواعد قابلة للتفسير", "لوحات المتابعة"]
    }
  },
  {
    year: "2024",
    projects: ["qanouni", "virtual-astronauts"],
    en: {
      title: "#AthkaU Program — Top 30",
      organization: "SDAIA × Microsoft",
      outcome: "Top 30 of 80+ teams nationwide",
      description:
        "Completed the qualifying program and got there with his team on two ideas: Qanouni and Virtual Astronauts.",
      tags: ["AI", "Innovation", "Microsoft ecosystem"]
    },
    ar: {
      title: "برنامج ‎#AthkaU‎ — أفضل 30 فريقًا",
      organization: "سدايا × مايكروسوفت",
      outcome: "ضمن أفضل 30 من أكثر من 80 فريقًا على مستوى المملكة",
      description:
        "أكمل برنامج التأهيل، ووصل مع فريقه بفكرتين: Qanouni وVirtual Astronauts.",
      tags: ["الذكاء الاصطناعي", "الابتكار", "منظومة مايكروسوفت"]
    }
  },
  {
    year: "2025",
    en: {
      title: "Startup Empowerment Initiative",
      organization: "Digital entrepreneurship program",
      outcome: "Selected participant",
      description:
        "Selected participant in an initiative focused on digital marketing, AI and data analytics.",
      tags: ["Digital marketing", "AI", "Data analytics"]
    },
    ar: {
      title: "مبادرة تمكين الشركات الناشئة",
      organization: "برنامج لريادة الأعمال الرقمية",
      outcome: "مشارك مختار",
      description: "مشارك مختار في مبادرة تركز على التسويق الرقمي والذكاء الاصطناعي وتحليل البيانات.",
      tags: ["التسويق الرقمي", "الذكاء الاصطناعي", "تحليل البيانات"]
    }
  }
];

export function getAchievements(locale: Locale = "en"): Achievement[] {
  return records.map((record) => ({ year: record.year, projects: record.projects ?? [], ...record[locale] }));
}

/** Newest first, in the order the record list was written within a year. */
export function getAchievementsByYear(locale: Locale = "en"): Achievement[] {
  return [...getAchievements(locale)].sort((a, b) => Number(b.year) - Number(a.year));
}

/** English facts for the guide's server-side context. */
export const achievements = getAchievements("en");
