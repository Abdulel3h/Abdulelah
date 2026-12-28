/**
 * English copy for the site's compositions (components/site).
 *
 * Same shape and the same density as the Arabic (./ar.ts): one short line
 * where the Arabic has one short line. Written as plain English, not a
 * translation, and reusing the existing English wording where it was already
 * right (lib/i18n/dictionaries/en.ts). Every fact restates data/projects.ts,
 * data/achievements.ts or data/site.ts — nothing is added to them.
 */
import type { ProjectBrief, SiteCopy } from "./ar";

export const enBriefs: Record<string, ProjectBrief> = {
  raqmi: {
    line: "Bilingual retail support where the model can propose an action, but application code decides whether it may run.",
    problem: "Support mixes questions with actions on someone’s account, and a language model should not decide who may read or change an order.",
    built: "A router and a native tool loop over fictional store data, with strict schemas and an ownership check in code before any tool runs.",
    role: "I designed, built and evaluated it as my SDAIA Academy capstone, from the tool contracts to the captured evaluation.",
    result: "51 of 56 Golden Set cases passed on both models, all 24 high-risk ones included; a live cross-user lookup was denied. Not deployed."
  },
  chatub: {
    line: "An Arabic academic assistant for University of Bisha students, with every step running on a local machine.",
    problem: "University rules are spread across documents and offices, and the answer can depend on who you ask.",
    built: "A Flask app matches each question to the closest FAQ entry by meaning; a local model served by Ollama writes the answer.",
    role: "I led the graduation team from idea to working prototype, and chose to keep retrieval and generation on the machine.",
    result: "A working prototype with public code. Not deployed to students, and no accuracy figure is claimed."
  },
  althil: {
    line: "Suggests where urban planners should add shade, from the sun’s path, the heat at a site and a photo of it.",
    problem: "Street heat shifts with the sun’s path, and static plans rarely account for it.",
    built:
      "One FastAPI app computes sun position and a 0–100 heat-risk score, recommends a shade type and exports a report, in a container ready for Cloud Run.",
    role: "I built the backend and merged the analysis services into one deployable app, as part of a hackathon team.",
    result: "A hackathon prototype with public code. Urban density is simulated, and no measured cooling effect is claimed."
  },
  "absher-insight-ai": {
    line: "Flags risky sign-in behaviour early, with rules that explain every alert — built on synthetic data.",
    problem:
      "An account takeover looks like a valid sign-in from an unusual place or hour, and an analyst needs to know why it was flagged.",
    built: "A FastAPI service scores each access event with rules that state their reasons, and feeds an operations dashboard as events arrive.",
    role: "I helped shape the proactive-security idea and the risk scenarios, and supported the dashboard design and decision logic.",
    result: "A runnable prototype with public code. Not affiliated with any government entity, and no accuracy figures are claimed."
  },
  stadium: {
    line: "Counts people at stadium gates from video, flags crowding early and suggests where to move staff.",
    problem: "Crowding at an entrance turns dangerous before anyone has counted it, and gate staff only see their own queue.",
    built: "YOLO detects people in each frame, a decision engine sets the status of four gates, and a dashboard refreshes every two seconds.",
    role: "I built it solo: the detection, the decision engine, the API and the dashboard.",
    result: "A working prototype with public code. Not calibrated for a real venue, and no counting accuracy is claimed."
  },
  qanouni: {
    line: "A concept for an advisor that explains labour rights to private-sector employees in plain language.",
    problem: "Many employees don’t know their labour rights, or what to do next.",
    built: "An advisor design that maps an employee’s question to the right labour-law topic, built around Azure AI language services.",
    role: "I designed the advisor’s path from a question to clear next steps, and wrote its answers for responsible use.",
    result: "One of two ideas that took the team to the AthkaU Top 30. A concept, with no published prototype."
  },
  "virtual-astronauts": {
    line: "A concept for a VR experience, narrated by AI, for learning space science.",
    problem: "Science can feel static, especially subjects as hard to picture as space.",
    built: "A VR environment for exploring the universe, with AI-generated narration that follows what the learner looks at.",
    role: "I designed how the learning content is generated and narrated, and fitted it to the learning journey.",
    result: "Reached the AthkaU Top 30 alongside Qanouni. A concept, with no published build."
  },
  medad: {
    line: "A banking-app concept that turns spending data into clear guidance for the people banks overlook.",
    problem: "Underserved groups rarely get financial guidance that fits their situation.",
    built: "Dashboard and recommendation designs that turn analytics into insight instead of raw numbers.",
    role: "I helped design the insights and dashboard concepts, and tied the product goals to what users need.",
    result: "A product concept with dashboard designs. No published prototype."
  }
};

export const enCopy: SiteCopy = {
  quote: { open: "“", close: "”" },
  header: {
    homeAria: "Abdulelah Alkhathami — home",
    search: "Search",
    searchAria: "Search the site",
    menu: "Menu",
    contact: "Contact",
    otherLanguage: "العربية",
    otherLanguageShort: "عربي"
  },
  menu: {
    title: "Site menu",
    close: "Close",
    quick: "Shortcuts",
    guide: "The 30-second summary, from the guide",
    elsewhere: "Elsewhere",
    readOther: "اقرأ بالعربية"
  },
  shell: {
    // The current role restates data/experience.ts (tests/unit/experience.test.ts).
    role: "Applied AI Engineer at ESAP.AI · Arabic-first LLM applications & AI agents",
    inputLabel: "Type a command",
    placeholder: "type a command, or help",
    run: "Run",
    logLabel: "Terminal output",
    chipsLabel: "Quick commands",
    hint: "↑↓ history · Tab completes",
    chips: {
      work: "Selected work",
      raqmi: "Raqmi",
      about: "About",
      resume: "Resume",
      contact: "Contact",
      ask: "Ask the guide"
    },
    helpTitle: "Commands",
    help: {
      whoami: "who I am",
      projects: "every project and its status",
      open: "open a case study, e.g. open raqmi",
      work: "jump to the selected work",
      about: "how I think",
      experience: "where I work, and where I trained",
      skills: "what I build with",
      recognition: "where the work was tested",
      cv: "the two CVs",
      contact: "how to reach me",
      ask: "ask my guide, e.g. ask what is Raqmi?",
      lang: "اقرأ بالعربية",
      clear: "clear the screen"
    },
    notFound: "command not found: {cmd}. Type help for the list.",
    openUsage: "Name a project after open, e.g. open raqmi",
    openNotFound: "No project called “{name}”. Type projects.",
    opening: "Opening {path}…",
    jumping: "Jumping to the selected work…",
    projectsSummary: "{total} projects · {working} working, with public code · {concepts} concepts",
    projectsHint: "Open any of them: open <name>",
    skillsCore: "Strongest",
    skillsPractical: "Used in projects",
    cvLine: "Two versions. Pick the one that fits the role.",
    contactLine: "I reply to every message personally.",
    asking: "Opening the guide with your question…",
    askUsage: "Put your question after ask, e.g. ask what is Raqmi?",
    sudo: "Proposal noted. The decision stays with a human: write to me.",
    switching: "Switching to Arabic…",
    more: "More"
  },
  home: {
    kicker: "Applied AI Engineer at ESAP.AI · Riyadh",
    statement: {
      before: "I turn",
      gloss1: "AI",
      middle: "into",
      gloss2: "products",
      gloss3: "people understand",
      end: "."
    },
    notes: {
      1: "LLM · Agents · RAG · Computer Vision",
      2: "{total} projects, {code} with public code",
      3: "Arabic first, with privacy by design"
    },
    notesLabel: "Margin notes",
    primary: "View selected work",
    secondary: "Choose a CV",
    stripLabel: "On this page",
    // The featured-project notice above the name. Change `label` to
    // "Featured project" once it is no longer new; nothing else moves.
    notice: {
      label: "New project",
      line: "The model proposes. The system decides.",
      cta: "Explore the project"
    },
    work: {
      kicker: "Selected work",
      title: "Five working prototypes.",
      titleSoft: "Public code, limits in writing.",
      role: "Role",
      status: "Status",
      code: "Code",
      noCode: "No public code",
      howItWorks: "How it works",
      caseStudy: "Case study",
      openCode: "Open the code"
    },
    concepts: {
      title: "And three concepts",
      body: "Ideas designed and presented, with no published prototype — and labelled that way.",
      all: "All projects"
    },
    recognition: {
      kicker: "Milestones",
      title: "Where the work was tested.",
      all: "All recognition",
      built: "Built there"
    },
    belief: {
      kicker: "What I believe",
      statement:
        "Adding intelligence to a product is easy. The hard part is keeping it calm, clear and trustworthy — until people forget there’s a machine behind it."
    },
    closing: {
      kicker: "Next step",
      title: "Have an idea or an opening?",
      titleSoft: "Write to me. I reply personally.",
      resume: "Resume and CVs",
      contactPage: "Contact form"
    }
  },
  projects: {
    kicker: "Projects",
    title: "Eight projects.",
    titleSoft: "Five working, three concepts.",
    filterLabel: "Filter projects",
    filters: { all: "All", working: "Working, with public code", concept: "Concepts" },
    count: "{n} of {total}",
    listLabel: "All projects",
    previewLabel: "Project preview",
    open: "Open the case study"
  },
  caseStudy: {
    all: "All projects",
    inLines: "In brief",
    problem: "The problem",
    built: "What was built",
    role: "My role",
    result: "Outcome",
    how: "How it works",
    decisions: "Decisions that shaped it",
    honest: "The honest part",
    notClaimed: "Not claimed",
    limitations: "Limits today",
    next: "If it continued",
    evidence: "What you can verify",
    stack: "Stack",
    full: "The full record",
    fullHint: "Context, constraints and engineering notes, as written.",
    context: "Context",
    constraints: "Constraints",
    responsibilities: "Responsibilities",
    approach: "Engineering notes",
    nextProject: "Next project",
    previousProject: "Previous",
    discuss: "Discuss similar work",
    year: "Year",
    code: "Code",
    stages: ["Input", "Processing", "Intelligence", "Output"],
    capabilities: "What it can do",
    scope: "Scope"
  },
  about: {
    kicker: "About",
    title: "I build things that didn’t exist yesterday.",
    lede: "I’m Abdulelah, from Riyadh, and an Applied AI Engineer at ESAP.AI. I take a messy, real problem and turn it into something people can use.",
    facts: [
      { label: "Now", value: "Applied AI Engineer at ESAP.AI" },
      { label: "Education", value: "Information Systems — University of Bisha, 2026" },
      { label: "Focus", value: "LLM · Agents · RAG · Arabic NLP" },
      { label: "City", value: "Riyadh" }
    ],
    thinkKicker: "How I think",
    think: [
      { title: "Context before the model", body: "I start with the place and the people, then choose the technology." },
      { title: "The smallest thing that works", body: "A simple system that runs beats a perfect plan on paper." },
      { title: "Privacy from the start", body: "Local processing, and synthetic data when it’s needed." },
      { title: "Honest about limits", body: "I call a prototype a prototype, and a concept a concept." }
    ],
    pathKicker: "The path",
    pathTitle: "From first concepts to ESAP.AI.",
    toolsKicker: "What I work with",
    toolsTitle: "The tools, when the work calls for them.",
    toolsCore: "Strongest",
    toolsPractical: "Used in projects",
    toolsAll: "All skills",
    linksKicker: "Find me here",
    cv: "Resume",
    quote: "Real innovation starts when technology respects context, privacy, and real human needs."
  },
  resume: {
    kicker: "Resume",
    title: "The short version.",
    lede: "Everything that matters in thirty seconds, then the CV that fits the role.",
    glanceLabel: "At a glance",
    experienceKicker: "Experience",
    currentRole: "Current role",
    experienceNote: "The projects on this site are independent work: academic, capstone and hackathon builds, not made for an employer.",
    versionsKicker: "Two CVs",
    evidenceTitle: "Evidence before the CV",
    evidenceBody: "Five projects with public code say more than any page.",
    evidenceCta: "See the projects"
  },
  contact: {
    kicker: "Contact",
    title: "Let’s build something.",
    lede: "Hiring, collaborating or a question about a project. Messages reach my inbox, and I reply personally.",
    direct: "The direct line",
    elsewhere: "Elsewhere",
    basedIn: "Riyadh, Saudi Arabia",
    formTitle: "Or leave a short message",
    guideTitle: "In a hurry?",
    guideBody: "Ask the guide. It knows the work and can point you to the right project or CV."
  },
  skills: {
    kicker: "Skills",
    title: "What I build with, and how far.",
    lede: "No bars, no percentages. An honest read: where I’m strongest, what I’ve actually used, and what I’m still learning.",
    closing: "Skills show in the work.",
    closingCta: "See the projects",
    filterLabel: "Show level",
    filterAll: "All",
    stackKicker: "In the code",
    stackTitle: "What the five working projects are built with.",
    stackNote: "Read from each project’s listed technologies. Concepts are left out.",
    stackLabel: "Technologies by project",
    stackTech: "Technology",
    usedIn: "{n} of {total}",
    used: "Used",
    unused: "Not used"
  },
  achievements: {
    kicker: "Recognition",
    title: "Where the work was tested.",
    lede: "Hackathons and national programs where the ideas had to hold up.",
    built: "Built there",
    closing: "The next challenge is the interesting one.",
    closingCta: "Get in touch"
  },
  notes: {
    kicker: "Notes",
    title: "I write about what I build.",
    lede: "Practical notes on agents, language models, privacy and building AI products.",
    featured: "Start here",
    library: "All notes",
    read: "Read",
    takeaway: "Takeaway",
    related: "Read next",
    all: "All notes",
    askGuide: "Ask the guide about this note",
    source: "Source",
    audienceSeparator: ", "
  },
  privacy: {
    kicker: "Privacy",
    contactTitle: "A question about privacy?",
    contactBody: "Email me directly. I reply personally."
  },
  footer: {
    line: "I build AI products, and state each project’s evidence and limits.",
    riyadh: "Riyadh",
    timeLabel: "Current time in Riyadh",
    pages: "Pages",
    rights: "All rights reserved"
  }
};
