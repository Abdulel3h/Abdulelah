import type { Locale } from "@/lib/i18n/config";

type TimelineText = {
  title: string;
  description: string;
  tags: string[];
};

export type TimelineEvent = TimelineText & {
  year: string;
};

/**
 * `year` is a calendar year, except on the last stop, which is the present:
 * it reads "Now" and takes an Arabic label (`yearAr`). The current role it
 * names restates data/experience.ts.
 */
const records: { year: string; yearAr?: string; en: TimelineText; ar: TimelineText }[] = [
  {
    year: "2024",
    en: {
      title: "Qanouni, Virtual Astronauts and AthkaU",
      description:
        "Developed the Qanouni and Virtual Astronauts concepts in SDAIA × Microsoft’s AthkaU program and reached the Top 30 of 80+ teams with his team.",
      tags: ["Legal tech", "VR", "SDAIA × Microsoft", "Top 30"]
    },
    ar: {
      title: "Qanouni وVirtual Astronauts وبرنامج AthkaU",
      description:
        "طوّر تصوّري Qanouni وVirtual Astronauts ضمن برنامج AthkaU من سدايا ومايكروسوفت، ووصل مع فريقه إلى أفضل 30 من أكثر من 80 فريقًا.",
      tags: ["التقنية القانونية", "الواقع الافتراضي", "سدايا × مايكروسوفت", "أفضل 30"]
    }
  },
  {
    year: "2025",
    en: {
      title: "ChatUB, Absher Insight AI and Medad",
      description:
        "Led the ChatUB graduation project to a working prototype, built the Absher Insight AI prototype at the Absher Tuwaiq Hackathon, and designed the Medad inclusive-banking concept.",
      tags: ["Project leadership", "Arabic NLP", "Security analytics", "Fintech"]
    },
    ar: {
      title: "ChatUB وAbsher Insight AI وMedad",
      description:
        "قاد مشروع التخرج ChatUB حتى نموذج أولي عامل، وبنى النموذج الأولي Absher Insight AI في هاكاثون أبشر مع طويق، وصمّم تصوّر Medad للخدمات المصرفية الشاملة.",
      tags: ["قيادة المشاريع", "معالجة اللغة العربية", "تحليلات الأمن", "التقنية المالية"]
    }
  },
  {
    year: "2026",
    en: {
      title: "Althil, Stadium and graduation",
      description:
        "Completed a five-month cooperative training at BOOKIK, built the Althil prototype with a team at the Intelligent Planet Hackathon (KFUPM × Google Cloud), built Stadium solo, and graduated from the University of Bisha.",
      tags: ["Cooperative training", "Google Cloud", "Computer vision", "Graduation"]
    },
    ar: {
      title: "Althil وStadium والتخرج",
      description:
        "أتمّ تدريبًا تعاونيًا لخمسة أشهر في BOOKIK، وبنى مع فريقه النموذج الأولي Althil في هاكاثون الكوكب الذكي (جامعة الملك فهد للبترول والمعادن × Google Cloud)، وبنى Stadium منفردًا، وتخرج في جامعة بيشة.",
      tags: ["تدريب تعاوني", "Google Cloud", "الرؤية الحاسوبية", "التخرج"]
    }
  },
  {
    year: "Now",
    yearAr: "الآن",
    en: {
      title: "Applied AI Engineer at ESAP.AI",
      description: "His current role.",
      tags: ["Applied AI", "Current role"]
    },
    ar: {
      title: "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI",
      description: "وظيفته الحالية.",
      tags: ["الذكاء الاصطناعي التطبيقي", "الوظيفة الحالية"]
    }
  }
];

export function getTimeline(locale: Locale = "en"): TimelineEvent[] {
  return records.map((record) => ({
    year: locale === "ar" ? record.yearAr ?? record.year : record.year,
    ...record[locale]
  }));
}

/** English facts for the guide's server-side context. */
export const journeyTimeline = getTimeline("en");
