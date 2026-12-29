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
      line: "نجح في 51 من 56 حالة تقييم، ويرفض أي طلب يخص عميلًا آخر."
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
    note: "نتيجتان مسجّلتان من تشغيل سابق على DeepSeek. نموذج أولي عامل، 2026."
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
      facts: "Althil، نموذج هاكاثون، وفريقه من 25 فريقًا في النهائي الحضوري."
    },
    stadium: {
      statement: "أربع بوابات، ويعدّ من يراه عند كل واحدة.",
      facts: "Stadium، نموذج عامل. يلتقط القريبين ويفوته الزحام خلفهم، ودقته لم تُقَس."
    },
    "absher-insight-ai": {
      statement: "قواعد مكتوبة تفحص كل دخول.",
      facts: "Absher Insight AI، نموذج هاكاثون مستقل على بيانات اصطناعية."
    }
  },
  scenes: {
    denied: "مرفوض",
    allowed: "مسموح",
    question: "متى آخر موعد للاعتذار؟",
    answer: "أقرب سؤال شائع",
    answerThen: "ثم صياغة من نموذج محلي",
    gates: "فيديو مولّد بالذكاء الاصطناعي، والرصد حقيقي",
    najd: "نجد، 1 يناير 2021. تصوير Richard Mortel، CC BY 2.0",
    oddHour: "3:00 ص",
    oddWhy: "موقع غير معتاد",
    midnight: "12 ص",
    morning: "6 ص",
    noon: "12 م",
    evening: "6 م"
  },
  concepts: {
    statement: "وثلاثة تصوّرات.",
    facts: "صُمّمت وعُرضت ولم تُبنَ، فكلماتها مفرّغة.",
    all: "كل الأعمال",
    lines: {
      qanouni: "يشرح لموظف القطاع الخاص حقوقه العمالية",
      "virtual-astronauts": "تجربة واقع افتراضي تعلّم علوم الفضاء",
      medad: "تطبيق مصرفي يحوّل الإنفاق إلى إرشاد"
    }
  },
  index: {
    all: "ثمانية أعمال",
    working: "خمسة تعمل",
    concept: "ثلاثة تصوّرات",
    code: "بكود منشور",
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
    window:
      "نافذة البرنامج نفسها، من تشغيل الكود المنشور على مقطع مولّد بالذكاء الاصطناعي. رصد في هذا الإطار 23 شخصًا، منهم 12 داخل المناطق الأربع. وفاته الزحام الذي خلفهم، فبقيت البوابات كلها «طبيعية».",
    windowAlt: "صالة مزدحمة فيها لافتات أربع بوابات، ومربعات خضراء حول الأقرب إلى الكاميرا، وعدد من رُصدوا في كل بوابة: 4 و3 و3 و2 من 60.",
    talk: "محادثة حقيقية مع النموذج: خمسة أسئلة عن القبول والتسجيل، وإجاباتها كما خرجت منه. لم تُراجع على لوائح الجامعة.",
    talkAlt: "نافذة محادثة عربية: يسأل الطالب عن شروط القبول، ومن يعالج طلبات الحذف والإضافة، والحد الأدنى للساعات، وصلاحية المرشد الأكاديمي، وساعات التخرج، ويجيب النموذج عن كل سؤال في سطر أو سطرين.",
    capture: "لقطة حقيقية من النموذج. الخريطة من OpenStreetMap.",
    captures: "من داخل النموذج",
    analysis: "تحليل موقع في الرياض: موضع الشمس، وثلاثة اقتراحات للتظليل على الخريطة.",
    report: "التقرير الذي يصدره عن الموقع نفسه، ويمكن تنزيله PDF.",
    unbuilt: "صُمّم وعُرض، ولم يُبنَ.",
    next: "المشروع التالي",
    all: "كل الأعمال",
    model: "النموذج"
  },
  credits: {
    title: "الصور",
    photo: "صورة صحراء نجد في الصفحة الأولى من تصوير Richard Mortel، ومنشورة برخصة CC BY 2.0. قُصّت وعُدّلت ألوانها، وأُزيل أثر الغبار من سمائها.",
    clip: "مقطع البوابات في مشروع Stadium مولّد بأداة Google Veo. المربعات فوقه من تشغيل كود المشروع، وأُعيد رسمها بلون واحد.",
    licence: "نص الرخصة"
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
      line: "It passed 51 of 56 evaluation cases, and refuses an order that belongs to someone else."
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
    note: "Two results recorded from an earlier DeepSeek run. Working prototype, 2026."
  },
  chapters: {
    raqmi: {
      statement: "The model proposes. The system decides.",
      facts: "An order that belongs to someone else is refused in code before any tool runs. Working prototype, 2026."
    },
    chatub: {
      statement: "The question and the answer never leave the device.",
      facts: "ChatUB, for University of Bisha students. A working graduation project, not released to them."
    },
    althil: {
      statement: "It reads the sun, then suggests where the shade goes.",
      facts: "Althil, a hackathon prototype. Its team was one of 25 at the on-campus final."
    },
    stadium: {
      statement: "Four gates, and a count of everyone it sees at each.",
      facts: "Stadium, a working prototype. It finds the people in front and misses the crowd behind them. Accuracy not measured."
    },
    "absher-insight-ai": {
      statement: "Written rules check every sign-in.",
      facts: "Absher Insight AI, an independent hackathon prototype on synthetic data."
    }
  },
  scenes: {
    denied: "Denied",
    allowed: "Allowed",
    question: "When is the last day to withdraw?",
    answer: "The closest FAQ entry",
    answerThen: "then wording from a local model",
    gates: "AI-generated video, real detections",
    najd: "Najd, 1 January 2021. Photo: Richard Mortel, CC BY 2.0",
    oddHour: "3:00 AM",
    oddWhy: "Unusual location",
    midnight: "12 AM",
    morning: "6 AM",
    noon: "12 PM",
    evening: "6 PM"
  },
  concepts: {
    statement: "And three concepts.",
    facts: "Designed and presented, never built. So their words are hollow.",
    all: "All projects",
    lines: {
      qanouni: "Explains labour rights to private-sector staff",
      "virtual-astronauts": "Space science, taught in virtual reality",
      medad: "A banking app that turns spending into guidance"
    }
  },
  index: {
    all: "Eight projects",
    working: "Five working",
    concept: "Three concepts",
    code: "with public code",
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
    window:
      "The program’s own window, from running the published code on an AI-generated clip. In this frame it found 23 people, 12 of them inside the four zones. It missed the crowd behind them, so every gate stayed “normal”.",
    windowAlt: "A packed hall under four gate signs. Green boxes mark the people nearest the camera, and each gate shows how many were counted: 4, 3, 3 and 2 of 60.",
    talk: "A real conversation with the prototype, in Arabic: five questions on admission and registration, and its answers as they came. They have not been checked against the university’s rules.",
    talkAlt: "An Arabic chat window. A student asks about admission requirements, who handles add and drop requests, the minimum credit hours, what an academic advisor may do and the hours needed to graduate, and the prototype answers each in a line or two.",
    capture: "A real capture from the prototype. Map data from OpenStreetMap.",
    captures: "Inside the prototype",
    analysis: "One site in Riyadh analysed: where the sun stands, and three shade suggestions on the map.",
    report: "The report it writes for the same site, which can be downloaded as a PDF.",
    unbuilt: "Designed and presented, never built.",
    next: "Next project",
    all: "All projects",
    model: "The model"
  },
  credits: {
    title: "Pictures",
    photo: "The Najd desert on the home page was photographed by Richard Mortel and published under CC BY 2.0. Cropped, graded, and cleaned of dust marks in the sky.",
    clip: "The gates clip in the Stadium project was made with Google Veo. The boxes on it come from running the project’s own code, drawn again in one colour.",
    licence: "The licence"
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
