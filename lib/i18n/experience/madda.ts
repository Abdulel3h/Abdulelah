import type { Locale } from "@/lib/i18n/config";

/**
 * What the chapters say. Every sentence restates data/projects.ts and the
 * briefs beside this file: a status is never stronger than its evidence, and
 * each language is written on its own, not translated.
 */
const ar = {
  bar: {
    home: "عبدالإله الخثعمي، الصفحة الرئيسية",
    nav: "التنقل الرئيسي",
    work: "أعمال",
    about: "عنّي",
    resume: "سيرة",
    contact: "تواصل",
    language: "EN",
    languageAria: "Read this page in English",
    ask: "اسأل",
    askAria: "اسأل أو ابحث في الموقع",
    pause: "أوقف الحركة",
    play: "شغّل الحركة"
  },
  ask: {
    title: "اسأل عن أعمالي",
    label: "اكتب سؤالك أو ما تبحث عنه",
    placeholder: "سؤال، أو مشروع، أو صفحة",
    results: "اقتراحات ونتائج",
    guide: "اسأل الدليل",
    language: "اقرأ الموقع بالإنجليزية",
    clear: "امسح المحادثة",
    keys: "تفتحه من أي صفحة بـ Ctrl K أو /"
  },
  opening: {
    name: "عبدالإله الخثعمي",
    role: "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI",
    light: "الضوء الآن: الرياض",
    proof: {
      name: "رقمي، نموذج أولي لدعم العملاء",
      line: "يرفض طلبًا يخص عميلًا آخر قبل تشغيل أي أداة، ونجح في 51 من 56 حالة تقييم."
    },
    noon: "أين نضع الظل؟",
    sunset: "أين الزحام؟",
    night: "هل هذا الدخول طبيعي؟"
  },
  name: {
    role: "مهندس ذكاء اصطناعي تطبيقي",
    statement: "أحوّل الذكاء الاصطناعي إلى منتجات يفهمها الناس.",
    place: "ESAP.AI، الرياض"
  },
  open: "افتح المشروع",
  trial: {
    ask: "جرّب: عن طلب مَن تسأل؟",
    own: "طلبك",
    other: "طلب عميل آخر",
    note: "نتيجتان من تشغيل موثّق على DeepSeek، تُعرضان دون استدعاء نموذج. نموذج أولي عامل، 2026."
  },
  chapters: {
    raqmi: {
      statement: "النموذج يقترح، والنظام يقرّر.",
      facts: "طلب يخص عميلًا آخر يُرفض في الكود قبل تشغيل أي أداة. نموذج أولي عامل، 2026"
    },
    chatub: {
      statement: "السؤال والإجابة لا يغادران الجهاز.",
      facts: "ChatUB، مساعد لطلاب جامعة بيشة. مشروع تخرج عامل، لم يُطلق للطلاب."
    },
    althil: {
      statement: "يحسب موقع الشمس، ثم يقترح أين تضع الظل.",
      facts: "Althil، نموذج هاكاثون بكود منشور، وصل فريقه إلى النهائي الحضوري ضمن 25 فريقًا."
    },
    stadium: {
      statement: "يرى البوابات الأربع قبل أن يصير الطابور خطرًا.",
      facts: "Stadium، نموذج عامل يقرأ الفيديو. لم يُعاير في ملعب حقيقي."
    },
    "absher-insight-ai": {
      statement: "كل تنبيه يقول سببه.",
      facts: "Absher Insight AI، نموذج هاكاثون مستقل على بيانات اصطناعية."
    }
  },
  scenes: {
    denied: "مرفوض",
    allowed: "مسموح",
    question: "متى آخر موعد للاعتذار؟",
    answer: "أقرب سؤال شائع",
    answerThen: "ثم صياغة من نموذج محلي",
    crowded: "مزدحمة",
    move: "انقل موظفين",
    oddHour: "3:00 ص",
    oddWhy: "وقت متأخر، وموقع غير معتاد",
    midnight: "12 ص",
    morning: "6 ص",
    noon: "12 م",
    evening: "6 م"
  },
  concepts: {
    statement: "وثلاثة تصوّرات.",
    facts: "صُمّمت وعُرضت، بلا نموذج منشور. كلماتها مفرّغة لأنها لم تُبنَ.",
    all: "كل الأعمال",
    lines: {
      qanouni: "مستشار يشرح لموظف القطاع الخاص حقوقه العمالية",
      "virtual-astronauts": "واقع افتراضي يعلّم علوم الفضاء برواية الذكاء الاصطناعي",
      medad: "تطبيق مصرفي يحوّل الإنفاق إلى إرشاد واضح"
    }
  },
  index: {
    all: "ثمانية أعمال",
    working: "خمسة تعمل",
    concept: "ثلاثة تصوّرات",
    code: "كود منشور",
    proof: {
      raqmi: "نجحت 51 من 56 حالة في Golden Set",
      chatub: "المعالجة كلها على جهاز محلي",
      althil: "نهائي حضوري ضمن 25 فريقًا",
      stadium: "لم يُعاير في ملعب حقيقي",
      "absher-insight-ai": "مستقل، وبيانات اصطناعية",
      qanouni: "مع فريق من أفضل 30 في AthkaU",
      "virtual-astronauts": "مع فريق من أفضل 30 في AthkaU",
      medad: "تصاميم لوحات، بلا نموذج منشور"
    }
  },
  project: {
    code: "الكود",
    capture: "لقطة حقيقية من النموذج. الخريطة من OpenStreetMap.",
    captures: "من داخل النموذج",
    analysis: "تحليل موقع في الرياض: موضع الشمس، وثلاثة اقتراحات للتظليل على الخريطة.",
    report: "التقرير الذي يصدره عن الموقع نفسه، ويمكن تنزيله PDF.",
    unbuilt: "صُمّم وعُرض، ولم يُبنَ.",
    next: "المشروع التالي",
    all: "كل الأعمال",
    model: "النموذج"
  },
  closing: {
    statement: "عندك فكرة أو فرصة؟",
    facts: "راسلني، وأرد بنفسي.",
    copy: "انسخ البريد",
    links: "روابط أخرى"
  },
  pages: {
    about: {
      short: "باختصار",
      cv: "الخبرة، ونسختان للتنزيل"
    },
    resume: {
      line: "من الجامعة إلى اليوم",
      education: { name: "جامعة بيشة", role: "نظم المعلومات", when: "2026" },
      cv: { engineer: "سيرة مهندس الذكاء الاصطناعي", specialist: "سيرة أخصائي الذكاء الاصطناعي" },
      download: "نزّل الملف"
    },
    achievements: {
      line: "خمس محطات، من 2024 إلى 2026",
      // The order of the years, as data/achievements.ts dates them.
      marks: [
        { of: "athkau", year: "2024", name: "أفضل 30 فريقًا", from: "AthkaU، سدايا ومايكروسوفت" },
        { of: "absher", year: "2025", name: "هاكاثون أبشر", from: "مع أكاديمية طويق" },
        { of: "startup", year: "2025", name: "تمكين الشركات", from: "مشارك مختار" },
        { of: "planet", year: "2026", name: "النهائي الحضوري", from: "هاكاثون الكوكب الذكي" },
        { of: "biban", year: "2026", name: "أفضل 10 مشاريع", from: "بيبان 25، منشآت" }
      ]
    },
    skills: {
      strongest: "الأقوى",
      used: "وفي المشاريع",
      groups: "المهارات بمستواها"
    },
    lost: {
      body: "ارجع إلى الرئيسية، أو اسأل عمّا تبحث عنه.",
      home: "الرئيسية",
      ask: "اسأل"
    }
  }
};

export type MaddaCopy = typeof ar;

const en: MaddaCopy = {
  bar: {
    home: "Abdulelah Alkhathami, home",
    nav: "Main navigation",
    work: "Work",
    about: "About",
    resume: "Resume",
    contact: "Contact",
    language: "ع",
    languageAria: "اقرأ هذه الصفحة بالعربية",
    ask: "Ask",
    askAria: "Ask, or search the site",
    pause: "Pause motion",
    play: "Play motion"
  },
  ask: {
    title: "Ask about my work",
    label: "Type a question, or what you are looking for",
    placeholder: "A question, a project or a page",
    results: "Suggestions and results",
    guide: "Ask the guide",
    language: "Read the site in Arabic",
    clear: "Clear the conversation",
    keys: "Opens from any page with Ctrl K or /"
  },
  opening: {
    name: "Abdulelah Alkhathami",
    role: "Applied AI Engineer at ESAP.AI",
    light: "The light now: Riyadh,",
    proof: {
      name: "Raqmi, a customer support prototype",
      line: "It refuses an order that belongs to someone else before any tool runs, and passed 51 of 56 evaluation cases."
    },
    noon: "Where should the shade go?",
    sunset: "Where is the crowd building?",
    night: "Is this sign-in normal?"
  },
  name: {
    role: "Applied AI Engineer",
    statement: "I turn AI into products people understand.",
    place: "ESAP.AI, Riyadh"
  },
  open: "Open the project",
  trial: {
    ask: "Try it: whose order do you ask about?",
    own: "Yours",
    other: "Someone else’s",
    note: "Results of a captured live DeepSeek run; no model is called here. Working prototype, 2026."
  },
  chapters: {
    raqmi: {
      statement: "The model proposes. The system decides.",
      facts: "An order that belongs to someone else is refused in code before any tool runs. Working prototype, 2026."
    },
    chatub: {
      statement: "The question and the answer never leave the device.",
      facts: "ChatUB, an assistant for University of Bisha students. A working graduation project, not released to students."
    },
    althil: {
      statement: "It reads the sun, then suggests where the shade goes.",
      facts: "Althil, a hackathon prototype with public code. Its team was one of 25 at the on-campus final."
    },
    stadium: {
      statement: "It watches four gates before a queue turns dangerous.",
      facts: "Stadium, a working prototype that reads video. Not calibrated for a real venue."
    },
    "absher-insight-ai": {
      statement: "Every alert gives its reason.",
      facts: "Absher Insight AI, an independent hackathon prototype on synthetic data."
    }
  },
  scenes: {
    denied: "Denied",
    allowed: "Allowed",
    question: "When is the last day to withdraw?",
    answer: "The closest FAQ entry",
    answerThen: "then wording from a local model",
    crowded: "Crowded",
    move: "Move staff here",
    oddHour: "3:00 AM",
    oddWhy: "Late hour, unusual location",
    midnight: "12 AM",
    morning: "6 AM",
    noon: "12 PM",
    evening: "6 PM"
  },
  concepts: {
    statement: "And three concepts.",
    facts: "Designed and presented, with no published prototype. Their words are hollow because they were never built.",
    all: "All projects",
    lines: {
      qanouni: "An advisor that explains labour rights to private-sector employees",
      "virtual-astronauts": "A VR experience, narrated by AI, for learning space science",
      medad: "A banking app that turns spending into clear guidance"
    }
  },
  index: {
    all: "Eight projects",
    working: "Five working",
    concept: "Three concepts",
    code: "Public code",
    proof: {
      raqmi: "51 of 56 Golden Set cases passed",
      chatub: "Everything runs on a local machine",
      althil: "One of 25 teams at the on-campus final",
      stadium: "Not calibrated for a real venue",
      "absher-insight-ai": "Independent, on synthetic data",
      qanouni: "With a team in the AthkaU Top 30",
      "virtual-astronauts": "With a team in the AthkaU Top 30",
      medad: "Dashboard designs, no published prototype"
    }
  },
  project: {
    code: "Code",
    capture: "A real capture from the prototype. Map data from OpenStreetMap.",
    captures: "Inside the prototype",
    analysis: "One site in Riyadh analysed: where the sun stands, and three shade suggestions on the map.",
    report: "The report it writes for the same site, which can be downloaded as a PDF.",
    unbuilt: "Designed and presented, never built.",
    next: "Next project",
    all: "All projects",
    model: "The model"
  },
  closing: {
    statement: "Have an idea or an opening?",
    facts: "Write to me. I reply personally.",
    copy: "Copy the address",
    links: "More links"
  },
  pages: {
    about: {
      short: "In short",
      cv: "Experience, and two CVs to download"
    },
    resume: {
      line: "From university to today",
      education: { name: "University of Bisha", role: "Information Systems", when: "2026" },
      cv: { engineer: "AI Engineer CV", specialist: "AI Specialist CV" },
      download: "Download the file"
    },
    achievements: {
      line: "Five milestones, 2024 to 2026",
      marks: [
        { of: "athkau", year: "2024", name: "Top 30 teams", from: "AthkaU, SDAIA × Microsoft" },
        { of: "absher", year: "2025", name: "Absher Hackathon", from: "with Tuwaiq" },
        { of: "startup", year: "2025", name: "Startup initiative", from: "Selected participant" },
        { of: "planet", year: "2026", name: "On-campus final", from: "Intelligent Planet" },
        { of: "biban", year: "2026", name: "Top 10 projects", from: "Biban 25, Monsha’at" }
      ]
    },
    skills: {
      strongest: "Strongest",
      used: "And in projects",
      groups: "Every skill, with its level"
    },
    lost: {
      body: "Go back to the home page, or ask for what you were looking for.",
      home: "Home",
      ask: "Ask"
    }
  }
};

const copies: Record<Locale, MaddaCopy> = { ar, en };

export function maddaCopy(locale: Locale): MaddaCopy {
  return copies[locale];
}
