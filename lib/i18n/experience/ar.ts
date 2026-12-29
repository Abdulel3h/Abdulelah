/**
 * Arabic copy for the site's compositions (components/site).
 *
 * Written in Arabic first — short, modern, professional Saudi Arabic; never
 * translated line by line from English. English (./en.ts) has the same shape
 * and the same density, written as natural English rather than translated.
 * The shared dictionaries (lib/i18n/dictionaries) keep the strings that shared
 * components and metadata need. Every fact here restates data/projects.ts,
 * data/achievements.ts or data/site.ts — nothing is added to them.
 *
 * Numerals: Western digits (0–9) everywhere, as in the dates, the project
 * data and every technical figure, so numbers never switch systems mid-page.
 */

export type ProjectBrief = {
  /** One line for the index and the homepage. */
  line: string;
  problem: string;
  built: string;
  role: string;
  result: string;
};

export const arBriefs: Record<string, ProjectBrief> = {
  raqmi: {
    line: "دعم عملاء بلغتين: النموذج يقترح، والكود يقرر ما يُنفَّذ.",
    problem: "بعض الطلبات تمسّ حساب العميل، ولا يصح أن يقرر النموذج من يقرأ الطلب أو يعدّله.",
    built: "موجّه وأدوات على بيانات متجر خيالي، وكود يتحقق من ملكية الطلب قبل تشغيل أي أداة.",
    role: "صممته وبنيته وقيّمته، مشروعًا ختاميًا في أكاديمية سدايا.",
    result: "نجحت 51 من 56 حالة تقييم على النموذجين، ومنها كل الحالات عالية الخطورة. غير منشور."
  },
  chatub: {
    line: "مساعد أكاديمي يجيب طلاب جامعة بيشة بالعربية.",
    problem: "أنظمة الجامعة موزعة بين مستندات وجهات، وقد تختلف الإجابة باختلاف من تسأله.",
    built: "تطبيق Flask يجد أقرب سؤال شائع بالمعنى، ثم يصوغ الإجابة نموذج محلي عبر Ollama.",
    role: "قدت فريق التخرج من الفكرة إلى نموذج يعمل، وقررت أن تبقى المعالجة على الجهاز.",
    result: "نموذج أولي عامل بكود منشور. لم يُطلق للطلاب، ولا أدّعي نسبة دقة."
  },
  althil: {
    line: "يقترح على المخطط أين يضع الظل، من مسار الشمس وحرارة الموقع.",
    problem: "حرارة الشارع تتغير مع مسار الشمس، والمخططات الثابتة نادرًا ما تحسب ذلك.",
    built:
      "تطبيق FastAPI يحسب موقع الشمس ودرجة الخطر الحراري، ثم يقترح نوع التظليل ويصدر تقريرًا.",
    role: "بنيت الأنظمة الخلفية وجمعت خدمات التحليل في تطبيق واحد، ضمن فريق في هاكاثون.",
    result: "نموذج هاكاثون بكود منشور. الكثافة العمرانية محاكاة، ولا أدّعي أثرًا حراريًا مقاسًا."
  },
  "absher-insight-ai": {
    line: "يرصد الدخول الخطِر مبكرًا، ويشرح سبب كل تنبيه.",
    problem:
      "الحساب المسروق يبدو دخولًا صحيحًا من مكان أو وقت غير معتاد، والمحلل يحتاج أن يعرف السبب.",
    built: "خدمة FastAPI تقيّم كل حدث دخول بقواعد تذكر أسبابها، وتغذي لوحة متابعة حيّة.",
    role: "شاركت في الفكرة وسيناريوهات المخاطر، ودعمت تصميم لوحة المتابعة ومنطق القرار.",
    result: "نموذج قابل للتشغيل بكود منشور. لا يتبع أي جهة حكومية، ولا أدّعي أرقام دقة."
  },
  stadium: {
    line: "يعدّ الناس عند بوابات الملعب، وينبّه للازدحام، ويقترح أين ينتقل الموظفون.",
    problem: "الازدحام عند المداخل يصير خطرًا قبل أن يحصيه أحد، وموظف البوابة لا يرى إلا طابوره.",
    built: "YOLO يرصد الناس في الفيديو، ومحرك قرار يحدد حالة البوابات الأربع، ولوحة تتحدث كل ثانيتين.",
    role: "بنيته وحدي: الرصد، ومحرك القرار، والواجهة البرمجية، ولوحة المتابعة.",
    result: "نموذج عامل بكود منشور. لم يُعاير في ملعب حقيقي، ولا أدّعي دقة عدّ."
  },
  qanouni: {
    line: "تصوّر لمستشار يشرح لموظف القطاع الخاص حقوقه العمالية.",
    problem: "كثير من الموظفين لا يعرفون حقوقهم العمالية ولا الخطوة التالية.",
    built: "تصميم يربط سؤال الموظف بموضوعه في نظام العمل، حول خدمات Azure AI اللغوية.",
    role: "صممت مسار المستشار من السؤال إلى خطوات واضحة، وصغت الإجابات لاستخدام مسؤول.",
    result: "إحدى فكرتين أوصلتا الفريق إلى أفضل 30 في AthkaU. تصوّر بلا نموذج منشور."
  },
  "virtual-astronauts": {
    line: "تصوّر لتجربة واقع افتراضي يرويها الذكاء الاصطناعي لتعلّم علوم الفضاء.",
    problem: "تعليم العلوم قد يبدو جامدًا، خصوصًا فيما يصعب تخيّله مثل الفضاء.",
    built: "تصميم لبيئة يستكشف فيها المتعلم الكون، يرافقه سرد مولَّد يتبع ما ينظر إليه.",
    role: "صممت طريقة توليد المحتوى التعليمي وسرده، وواءمتها مع رحلة التعلم.",
    result: "وصلت مع Qanouni إلى أفضل 30 في AthkaU. تصوّر بلا نسخة منشورة."
  },
  medad: {
    line: "تصوّر لتطبيق مصرفي يحوّل الإنفاق إلى إرشاد واضح.",
    problem: "الفئات الأقل حصولًا على الخدمات المالية نادرًا ما تجد إرشادًا يناسب وضعها.",
    built: "تصاميم لوحات وتوصيات مخصّصة تحوّل التحليلات إلى رؤى بدل أرقام خام.",
    role: "ساهمت في تصميم الرؤى ونماذج اللوحات، وربطت أهداف المنتج باحتياج المستخدمين.",
    result: "تصوّر منتج مع تصاميم للوحات. لا نموذج منشور."
  }
};

export const arCopy = {
  quote: { open: "«", close: "»" },
  header: {
    homeAria: "عبدالإله الخثعمي — الرئيسية",
    search: "بحث",
    searchAria: "البحث في الموقع",
    menu: "القائمة",
    contact: "تواصل",
    otherLanguage: "English",
    otherLanguageShort: "EN"
  },
  menu: {
    title: "قائمة الموقع",
    close: "إغلاق",
    quick: "اختصارات",
    guide: "ملخص في 30 ثانية من الدليل",
    elsewhere: "في مكان آخر",
    readOther: "Read in English"
  },
  // The opening's shell («الطرفية»). Commands stay Latin, as code does in both
  // languages, and also answer to Arabic words (lib/shell/data.ts); everything
  // they print is Arabic.
  shell: {
    // الوظيفة الحالية تعيد ما في data/experience.ts (tests/unit/experience.test.ts).
    role: "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI · تطبيقات النماذج اللغوية والوكلاء الأذكياء، بالعربية أولًا",
    inputLabel: "اكتب أمرًا",
    placeholder: "اكتب أمرًا، أو help",
    run: "تنفيذ",
    logLabel: "مخرجات الطرفية",
    chipsLabel: "أوامر سريعة",
    hint: "↑↓ السجل · Tab للإكمال",
    chips: {
      work: "الأعمال المختارة",
      raqmi: "رقمي",
      about: "نبذة",
      resume: "السيرة الذاتية",
      contact: "تواصل",
      ask: "اسأل الدليل"
    },
    helpTitle: "الأوامر المتاحة",
    help: {
      whoami: "من أنا",
      projects: "كل المشاريع وحالة كل منها",
      open: "افتح دراسة حالة، مثل: open raqmi",
      work: "انتقل إلى الأعمال المختارة",
      about: "كيف أفكر",
      experience: "أين أعمل، وأين تدرّبت",
      skills: "ما أبني به",
      recognition: "حيث اختُبر العمل",
      cv: "نسختا السيرة الذاتية",
      contact: "طرق التواصل",
      ask: "اسأل دليلي سؤالًا، مثل: ask ما هو رقمي؟",
      lang: "Read in English",
      clear: "امسح الشاشة"
    },
    notFound: "أمر غير معروف: {cmd}. اكتب help لعرض الأوامر.",
    openUsage: "اكتب اسم المشروع بعد open، مثل: open raqmi",
    openNotFound: "لا يوجد مشروع باسم «{name}». اكتب projects.",
    opening: "فتح {path}…",
    jumping: "الانتقال إلى الأعمال المختارة…",
    projectsSummary: "{total} مشاريع · {working} تعمل بكود منشور · {concepts} تصوّرات",
    projectsHint: "افتح أيًّا منها: open <الاسم>",
    skillsCore: "الأقوى",
    skillsPractical: "استخدمتها في مشاريع",
    cvLine: "نسختان، اختر ما يناسب الدور. الملفات بالإنجليزية.",
    contactLine: "أرد بنفسي على كل رسالة.",
    asking: "فتح الدليل بسؤالك…",
    askUsage: "اكتب سؤالك بعد ask، مثل: ask ما هو رقمي؟",
    sudo: "سُجّل اقتراحك. القرار يبقى لإنسان: راسلني.",
    switching: "التحويل إلى الإنجليزية…",
    more: "المزيد"
  },
  home: {
    kicker: "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI · الرياض",
    statement: {
      before: "أحوّل",
      gloss1: "الذكاء الاصطناعي",
      middle: "إلى",
      gloss2: "منتجات",
      gloss3: "يفهمها الناس",
      end: "."
    },
    notes: {
      1: "LLM · Agents · RAG · Computer Vision",
      2: "{total} مشاريع، {code} منها بكود منشور",
      3: "عربي أولًا، والخصوصية جزء من التصميم"
    },
    notesLabel: "حواشٍ",
    primary: "استعرض المشاريع",
    secondary: "السيرة الذاتية",
    stripLabel: "في هذه الصفحة",
    notice: {
      label: "مشروع جديد",
      line: "النموذج يقترح، والنظام يقرّر.",
      cta: "استكشف المشروع"
    },
    work: {
      kicker: "أعمال مختارة",
      title: "خمسة نماذج تعمل.",
      titleSoft: "كودها منشور، وحدودها مكتوبة.",
      role: "الدور",
      status: "الحالة",
      code: "الكود",
      noCode: "لا يوجد كود منشور",
      howItWorks: "كيف يعمل",
      caseStudy: "دراسة الحالة",
      openCode: "افتح الكود"
    },
    concepts: {
      title: "وثلاثة تصوّرات",
      body: "أفكار صُمّمت وعُرضت، بلا نموذج منشور — وأقولها بوضوح.",
      all: "كل المشاريع"
    },
    recognition: {
      kicker: "محطات",
      title: "حيث اختُبر العمل.",
      all: "كل الإنجازات",
      built: "خرج منه"
    },
    belief: {
      kicker: "ما أؤمن به",
      statement:
        "إضافة الذكاء إلى منتج أمر سهل. الصعب أن يبقى هادئًا وواضحًا وجديرًا بالثقة، حتى ينسى الإنسان أن خلفه آلة."
    },
    closing: {
      kicker: "الخطوة التالية",
      title: "عندك فكرة أو فرصة؟",
      titleSoft: "راسلني، وأرد بنفسي.",
      resume: "السيرة الذاتية",
      contactPage: "نموذج التواصل"
    }
  },
  projects: {
    kicker: "المشاريع",
    title: "ثمانية أعمال.",
    titleSoft: "خمسة تعمل، وثلاثة تصوّرات.",
    filterLabel: "تصفية المشاريع",
    filters: { all: "الكل", working: "تعمل بكود منشور", concept: "تصوّرات" },
    count: "{n} من {total}",
    listLabel: "قائمة المشاريع",
    previewLabel: "معاينة المشروع",
    open: "افتح دراسة الحالة"
  },
  caseStudy: {
    all: "كل المشاريع",
    inLines: "في سطور",
    problem: "المشكلة",
    built: "ما بُني",
    role: "دوري",
    result: "النتيجة",
    how: "كيف يعمل",
    decisions: "قرارات شكّلته",
    honest: "بصراحة",
    notClaimed: "ما لا أدّعيه",
    limitations: "حدوده الآن",
    next: "لو استمر",
    evidence: "ما يمكنك التحقق منه",
    stack: "التقنيات",
    full: "السجل الكامل",
    fullHint: "السياق والقيود والملاحظات الهندسية كما هي.",
    depth: "التفاصيل الهندسية",
    depthHint: "ما يستطيع فعله، والحمايات وحدودها، وفحص الإرجاع، والنموذجان.",
    context: "السياق",
    constraints: "القيود",
    responsibilities: "المسؤوليات",
    approach: "ملاحظات هندسية",
    nextProject: "المشروع التالي",
    previousProject: "السابق",
    discuss: "ناقش عملًا مشابهًا",
    year: "السنة",
    code: "الكود",
    stages: ["المدخل", "المعالجة", "الذكاء", "المخرج"],
    capabilities: "ما يستطيع فعله",
    scope: "النطاق"
  },
  about: {
    kicker: "عنّي",
    title: "أبني ما لم يكن موجودًا بالأمس.",
    lede: "أنا عبدالإله، من الرياض، مهندس ذكاء اصطناعي تطبيقي في ESAP.AI. آخذ مشكلة متشابكة، وأحوّلها إلى شيء يستخدمه الناس.",
    facts: [
      { label: "الآن", value: "مهندس ذكاء اصطناعي تطبيقي في ESAP.AI" },
      { label: "التخصص", value: "نظم المعلومات — جامعة بيشة، 2026" },
      { label: "التركيز", value: "LLM · Agents · RAG · Arabic NLP" },
      { label: "المدينة", value: "الرياض" }
    ],
    thinkKicker: "كيف أفكر",
    think: [
      { title: "السياق قبل النموذج", body: "أبدأ من المكان والناس، ثم أختار التقنية." },
      { title: "أصغر شيء يعمل", body: "نظام بسيط يعمل خير من خطة مثالية." },
      { title: "الخصوصية من البداية", body: "معالجة محلية، وبيانات اصطناعية عند اللزوم." },
      { title: "الصدق في الحدود", body: "أسمّي النموذج نموذجًا، والتصوّر تصوّرًا." }
    ],
    pathKicker: "الرحلة",
    pathTitle: "من أول تصوّر إلى ESAP.AI.",
    toolsKicker: "ما أعمل به",
    toolsTitle: "الأدوات حين يحتاجها العمل.",
    toolsCore: "الأقوى",
    toolsPractical: "استخدمتها في مشاريع",
    toolsAll: "كل المهارات",
    linksKicker: "تجدني هنا",
    cv: "السيرة الذاتية",
    quote: "يبدأ الابتكار حين تحترم التقنية السياق والخصوصية واحتياج الناس الفعلي."
  },
  resume: {
    kicker: "السيرة الذاتية",
    title: "النسخة المختصرة.",
    lede: "الأهم في ثلاثين ثانية، ثم النسخة التي تناسب الوظيفة.",
    glanceLabel: "لمحة",
    experienceKicker: "الخبرة العملية",
    currentRole: "الوظيفة الحالية",
    experienceNote: "مشاريع الموقع أعمال مستقلة، أكاديمية ومن هاكاثونات، ولم تُبنَ لجهة عمل.",
    versionsKicker: "نسختان من السيرة",
    evidenceTitle: "الأدلة قبل السيرة",
    evidenceBody: "خمسة مشاريع بكود منشور تقول أكثر من أي صفحة.",
    evidenceCta: "استعرض المشاريع"
  },
  contact: {
    kicker: "تواصل",
    title: "لنبنِ شيئًا معًا.",
    lede: "للتوظيف أو التعاون أو سؤال عن مشروع. تصل الرسالة إلى بريدي، وأرد بنفسي.",
    direct: "البريد المباشر",
    elsewhere: "في مكان آخر",
    basedIn: "الرياض، المملكة العربية السعودية",
    formTitle: "أو اترك رسالة قصيرة",
    guideTitle: "على عجلة؟",
    guideBody: "اسأل الدليل، يرشدك إلى المشروع أو السيرة المناسبة."
  },
  skills: {
    kicker: "المهارات",
    title: "بماذا أبني، وإلى أي حد.",
    lede: "بلا أشرطة ولا نسب: الأقوى، وما استخدمته، وما زلت أتعلمه.",
    closing: "المهارات تظهر في العمل.",
    closingCta: "استعرض المشاريع",
    filterLabel: "اعرض المستوى",
    filterAll: "الكل",
    stackKicker: "في الكود",
    stackTitle: "بماذا بُنيت النماذج الخمسة العاملة.",
    stackNote: "من التقنيات المذكورة لكل مشروع في بياناته، ولا تشمل التصوّرات.",
    stackLabel: "التقنيات حسب المشروع",
    stackTech: "التقنية",
    usedIn: "{n} من {total}",
    used: "مستخدمة",
    unused: "غير مستخدمة"
  },
  achievements: {
    kicker: "الإنجازات",
    title: "حيث اختُبر العمل.",
    lede: "هاكاثونات وبرامج وطنية كان على الأفكار أن تصمد فيها.",
    built: "خرج منه",
    closing: "التحدي القادم هو الأمتع.",
    closingCta: "تواصل معي"
  },
  notes: {
    kicker: "ملاحظات",
    title: "أكتب عمّا أبنيه.",
    lede: "أفكار عملية عن الوكلاء والنماذج اللغوية والخصوصية وبناء منتجات الذكاء الاصطناعي.",
    featured: "ابدأ من هنا",
    library: "كل الملاحظات",
    read: "اقرأ",
    takeaway: "الخلاصة",
    related: "اقرأ بعدها",
    all: "كل الملاحظات",
    askGuide: "اسأل الدليل عن هذه الملاحظة",
    source: "المصدر",
    audienceSeparator: "، "
  },
  privacy: {
    kicker: "الخصوصية",
    contactTitle: "سؤال عن الخصوصية؟",
    contactBody: "راسلني مباشرة، وأرد بنفسي."
  },
  footer: {
    line: "أبني منتجات الذكاء الاصطناعي، وأذكر لكل مشروع دليله وحدوده.",
    riyadh: "الرياض",
    timeLabel: "الوقت الآن في الرياض",
    pages: "صفحات",
    rights: "جميع الحقوق محفوظة"
  }
};

export type SiteCopy = typeof arCopy;
