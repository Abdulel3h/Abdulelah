#!/usr/bin/env node
/**
 * Render the two downloadable CVs from one layout:
 *
 *   public/resume/Abdulelah_AI_Engineer_CV.pdf     (technical roles)
 *   public/resume/Abdulelah_AI_Specialist_CV.pdf   (solution-focused roles)
 *
 *   node scripts/generate-cv.mjs
 *
 * Both are printed once in Chrome and committed as static files. They are
 * built for applicant-tracking systems as much as for people: one column,
 * real selectable text, standard section names, no tables or images, and
 * ligatures off so words extract cleanly. Fraunces and Inter come from Google
 * Fonts, as in scripts/generate-og.mjs, so a render needs a network
 * connection. Run it again after changing a line below, then update
 * resume.fileMeta in lib/i18n/dictionaries if the size moves.
 *
 * Every line restates a source and adds nothing to it (docs/content-guidelines.md):
 * - Roles: data/experience.ts (ESAP.AI as stated by Abdulelah; BOOKIK as his
 *   LinkedIn profile words it, read 23 December 2026).
 * - Projects: data/projects.ts and the Projects section of the same LinkedIn
 *   read. Statuses never go beyond data/projects.ts: no project is called
 *   deployed, and Althil's BigQuery, Cloud Storage and Vertex AI parts are
 *   design only, so they are not listed.
 * - Skills, certifications, honours, education and languages: the same
 *   LinkedIn read, and data/achievements.ts.
 */
import { mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();

const contact = [
  ["Riyadh, Saudi Arabia", "me@abdulelah.de", "+966 53 764 8807"],
  ['<a href="https://www.abdulelah.de">abdulelah.de</a>',
  '<a href="https://www.linkedin.com/in/abdulelahalkhathami">linkedin.com/in/abdulelahalkhathami</a>',
  '<a href="https://github.com/Abdulel3h">github.com/Abdulel3h</a>']
];

const esap = {
  title: "Applied AI Engineer",
  org: "ESAP.AI",
  when: "Present",
  bullets: []
};

const bookik = {
  title: "AI Solutions Intern (Cooperative training)",
  org: "BOOKIK",
  where: "Riyadh, Saudi Arabia",
  when: "Jan 2026 – May 2026",
  lead: "Five-month cooperative training on Arabic Voice AI and automation for a local AI call-center concept, covering Arabic and Najdi-dialect conversational experiences.",
  bullets: [
    "Developed Python workflows and components for automated, AI agent-based customer interactions.",
    "Integrated AI components with application services through REST APIs.",
    "Refined prompts and conversation flows for more natural, context-aware Arabic and Najdi-dialect responses.",
    "Tested voice-agent responses for quality, conversational behavior and dialect suitability, and turned the findings into prompt and flow changes.",
    "Contributed to dashboards and automation workflows for customer-interaction and campaign data collection.",
    "Prepared and cleaned data used in AI workflows and testing."
  ]
};

const projects = {
  raqmi: {
    title: "Raqmi — Bilingual AI Retail Support",
    org: "Capstone, SDAIA Academy Large Language Model Application Engineering",
    when: "Sep 2026",
    link: "github.com/Abdulel3h/llm-application-engineering-Raqmi",
    bullets: [
      "Arabic-first, bilingual support agent that proposes actions through native tool calls (verified with DeepSeek); identity, ownership and permission checks stay in application code, with strict Pydantic schemas and structured outputs.",
      "Five-stage input/output guard pipeline: blocked 32 of 32 attacks on an offline test corpus with 0 of 32 false positives; 240 offline tests pass.",
      "Evaluated DeepSeek and ALLaM (served with vLLM) on one harness: in one captured run both passed 51 of 56 exact-case checks on a bilingual Golden Set, including all 24 high-risk cases. Fictional in-memory data; not a deployed product."
    ]
  },
  chatub: {
    title: "ChatUB — Local Arabic Academic Assistant",
    org: "Graduation project, team lead, University of Bisha",
    when: "Jul 2025 – Jan 2026",
    link: "github.com/Abdulel3h/ChatUB",
    bullets: [
      "Led the team and the design and development of an assistant that answers students’ academic questions from a curated Arabic FAQ knowledge base, entirely on local infrastructure so questions stay private.",
      "Multilingual Sentence Transformers embeddings and cosine-similarity retrieval; the closest answer goes to a locally served LLM (Qwen2.5-7B-Instruct via Ollama) for a short Arabic reply. Flask backend and web interface. Not deployed to students."
    ]
  },
  althil: {
    title: "Althil — Urban Thermal-Comfort Decision Support",
    org: "Intelligent Planet Hackathon (KFUPM × Google Cloud), finalist team",
    when: "Feb 2026",
    link: "github.com/Abdulel3h/Althil",
    bullets: [
      "Built the FastAPI backend and its analysis endpoints, integrating sun-position calculations (pysolar), rule-based heat scoring, OpenCV site-image analysis and report generation into one service.",
      "Containerized the service with Docker for Google Cloud Run. Some inputs are simulated, as the repository lists."
    ]
  },
  stadium: {
    title: "Stadium Gate Monitor — Computer Vision Crowd Monitoring",
    org: "Solo prototype, SDAIA Computer Vision program",
    when: "Apr 2026",
    link: "github.com/Abdulel3h/Stadium",
    bullets: [
      "Pretrained Ultralytics YOLO person detection with OpenCV video processing; each detection maps to one of four gate zones, and transparent rules set Normal, Busy, Critical or Overflow and raise overflow alerts.",
      "Flask API (/api/status) feeding a live dashboard. Not calibrated against a real stadium; no detection-accuracy claim."
    ]
  },
  absher: {
    title: "Absher Insight — Explainable Behavioral Risk Scoring",
    org: "Absher × Tuwaiq Hackathon",
    when: "Dec 2025",
    link: "github.com/Abdulel3h/absher-insight",
    bullets: [
      "FastAPI risk-scoring service with Pydantic validation and three transparent rules; every event gets a verdict, a rule-assigned risk score and the reason.",
      "Statistics API and analyst dashboard on a synthetic event stream. Independent hackathon project, not affiliated with Absher or any government entity."
    ]
  }
};

const concepts =
  "Concepts, no working build: Qanouni (AI legal-advisor concept) and Virtual Astronauts (AI and VR educational concept), presented in the SDAIA × Microsoft AthkaU program; Medad (financial-inclusion concept), a Top 10 project at Biban 25.";

const certifications = [
  ["Large Language Model Application Engineering", "SDAIA", "Sep 2026"],
  ["Developing Generative AI Solutions", "SDAIA", "May 2026"],
  ["Computer Vision for Developers", "SDAIA", "Apr 2026"],
  ["AWS AI Practitioner Challenge", "Udacity", "Apr 2026"],
  ["Data Fundamentals", "IBM", "Dec 2024"],
  ["Introduction to Artificial Intelligence", "IBM", "Jun 2024"]
];

const honors = [
  ["Finalist (Top 25 teams), Intelligent Planet Hackathon", "KFUPM × Google Cloud", "Feb 2026"],
  ["Top 10 Project (Medad), Biban 25", "Monsha’at", "Jan 2026"],
  ["Top 30 of 80+ teams, AthkaU program", "SDAIA × Microsoft", ""]
];

const education = {
  title: "Bachelor’s Degree, Information Systems",
  org: "University of Bisha",
  when: "Jun 2022 – Jun 2026"
};

const languages = "Arabic (native) · English (professional working proficiency)";

const cvs = {
  engineer: {
    file: "Abdulelah_AI_Engineer_CV.pdf",
    title: "Abdulelah Alkhathami — Applied AI Engineer CV",
    headline: "Applied AI Engineer at ESAP.AI · Arabic-First LLM Applications & AI Agents · Tool Calling, Guardrails & LLM Evaluation",
    summary:
      "Applied AI Engineer at ESAP.AI. I build Arabic-first AI agents and LLM applications that sound right to customers, take action on their behalf and stay within rules a team can read, test and own: the model proposes, the system decides. Information Systems graduate with a five-month cooperative training in Arabic voice AI, an SDAIA Academy LLM application engineering capstone with captured evaluations, and working prototypes in retrieval, computer vision and cloud backends.",
    skills: [
      ["LLM applications & agents", "LLM application development, AI agents, function calling (native tool calling), guardrails, structured outputs, LLM evaluation, prompt engineering, retrieval-augmented generation (RAG), semantic search"],
      ["Models & serving", "DeepSeek, ALLaM, Qwen2.5 · vLLM, Ollama, Sentence Transformers"],
      ["Arabic & voice AI", "Arabic NLP, natural language processing, conversational AI, voice AI, customer support automation"],
      ["Engineering", "Python, FastAPI, Flask, REST APIs, Pydantic, unit testing, Docker, Git, Google Cloud Run, Google Cloud Platform, SQL, Jupyter"],
      ["Computer vision & data", "YOLO, OpenCV, object detection, scikit-learn, data preparation, data analysis, dashboard building, Power BI, workflow automation"]
    ],
    projects: ["raqmi", "chatub", "althil", "stadium", "absher"]
  },
  specialist: {
    file: "Abdulelah_AI_Specialist_CV.pdf",
    title: "Abdulelah Alkhathami — AI Specialist CV",
    headline: "Applied AI Engineer at ESAP.AI · AI Solutions for Customer-Facing Work · Arabic Conversational AI & Data-Driven Insight",
    summary:
      "Applied AI Engineer at ESAP.AI and Information Systems graduate, focused on AI for customer-facing workflows. I turn a real problem into an AI workflow people can trust: define what the model may do, keep decisions in rules a team can read and test, and show the results in dashboards. Five months of cooperative training on Arabic voice AI for a call-center concept, a team-led graduation project, and hackathon prototypes in security analytics and urban planning.",
    skills: [
      ["AI solutions", "AI agents, conversational AI, voice AI, customer support automation, workflow automation, LLM application development, LLM evaluation, prompt engineering"],
      ["Analysis & data", "Systems analysis, information systems, data analysis, data preparation, statistics, dashboard building, Power BI, database management, SQL"],
      ["Arabic language AI", "Arabic NLP, natural language processing, retrieval-augmented generation (RAG), semantic search"],
      ["Technical foundation", "Python, FastAPI, Flask, REST APIs, Docker, Git, Google Cloud Run, computer vision (YOLO, OpenCV)"]
    ],
    projects: ["chatub", "absher", "raqmi", "althil", "stadium"]
  }
};

const esc = (text) => text.replace(/&(?![a-z]+;|#)/g, "&amp;");

function entry(item) {
  const meta = [item.org, item.where].filter(Boolean).join(" · ");
  const bullets = item.bullets?.length ? `<ul>${item.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>` : "";
  const lead = item.lead ? `<p class="lead">${esc(item.lead)}</p>` : "";
  const link = item.link ? ` · <span class="link">${item.link}</span>` : "";

  return `<article>
    <div class="row"><h3>${esc(item.title)}</h3><span class="when">${item.when}</span></div>
    <p class="meta">${esc(meta)}${link}</p>${lead}${bullets}
  </article>`;
}

function lines(rows) {
  return `<ul class="plain">${rows
    .map(([name, by, when]) => `<li><span><strong>${esc(name)}</strong> — ${esc(by)}</span>${when ? `<span class="when">${when}</span>` : ""}</li>`)
    .join("")}</ul>`;
}

function page(cv) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(cv.title)}</title>
<meta name="author" content="Abdulelah Alkhathami">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:wght@500;600&family=Inter:wght@400;500;600&display=block">
<style>
  @page { size: A4; margin: 12mm 14mm 12mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html { font-variant-ligatures: none; font-feature-settings: "liga" 0, "clig" 0; }
  body { font-family: Inter, Arial, sans-serif; font-size: 9pt; line-height: 1.38; color: #1d1b18; }
  a { color: inherit; text-decoration: none; }
  header { border-bottom: 1.2pt solid #a8823a; padding-bottom: 8pt; margin-bottom: 9pt; }
  h1 { font-family: Fraunces, Georgia, serif; font-weight: 600; font-size: 22pt; letter-spacing: -0.01em; line-height: 1.1; }
  .headline { margin-top: 3pt; font-size: 10.2pt; font-weight: 500; color: #7a5d22; }
  .contact { margin-top: 2pt; font-size: 8.6pt; color: #4a463f; }
  .headline + .contact { margin-top: 5pt; }
  .contact span + span::before { content: "  |  "; white-space: pre; color: #a8823a; }
  section { margin-top: 8pt; }
  h2 { font-size: 8.6pt; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; color: #7a5d22;
       border-bottom: 0.6pt solid #d9cdb3; padding-bottom: 2pt; margin-bottom: 4pt; break-after: avoid; }
  article { margin-top: 5pt; break-inside: avoid; }
  article:first-of-type { margin-top: 0; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 12pt; }
  h3 { font-size: 9.8pt; font-weight: 600; }
  .when { flex: none; font-size: 8.6pt; color: #4a463f; white-space: nowrap; }
  .meta { font-size: 8.8pt; color: #4a463f; }
  .meta .link { color: #7a5d22; }
  .lead { margin-top: 2pt; }
  ul { margin-top: 2pt; padding-left: 11pt; }
  li { margin-top: 1pt; }
  li::marker { color: #a8823a; }
  ul.plain { list-style: none; padding-left: 0; }
  ul.plain li { display: flex; justify-content: space-between; gap: 12pt; }
  .skills p { margin-top: 2pt; }
  .skills strong { font-weight: 600; }
  .note { margin-top: 5pt; font-size: 8.8pt; color: #4a463f; }
</style>
</head>
<body>
  <header>
    <h1>Abdulelah Alkhathami</h1>
    <p class="headline">${esc(cv.headline)}</p>
    ${contact.map((line) => `<p class="contact">${line.map((item) => `<span>${item}</span>`).join("")}</p>`).join("")}
  </header>

  <section>
    <h2>Summary</h2>
    <p>${esc(cv.summary)}</p>
  </section>

  <section>
    <h2>Experience</h2>
    ${entry(esap)}
    ${entry(bookik)}
  </section>

  <section class="skills">
    <h2>Skills</h2>
    ${cv.skills.map(([group, list]) => `<p><strong>${esc(group)}:</strong> ${esc(list)}</p>`).join("")}
  </section>

  <section>
    <h2>Projects</h2>
    ${cv.projects.map((key) => entry(projects[key])).join("")}
    <p class="note">${esc(concepts)} All projects above are independent academic, capstone and hackathon work, not employer work.</p>
  </section>

  <section>
    <h2>Education</h2>
    ${entry(education)}
  </section>

  <section>
    <h2>Certifications</h2>
    ${lines(certifications)}
  </section>

  <section>
    <h2>Honors &amp; Awards</h2>
    ${lines(honors)}
  </section>

  <section>
    <h2>Languages</h2>
    <p>${languages}</p>
  </section>
</body>
</html>`;
}

const browser = await chromium.launch({ channel: "chrome" });

for (const cv of Object.values(cvs)) {
  const output = path.join(root, "public/resume", cv.file);
  const tab = await browser.newPage();

  await tab.setContent(page(cv), { waitUntil: "networkidle" });
  await tab.evaluate(() => document.fonts.ready);

  const missing = await tab.evaluate(() => ["600 22pt Fraunces", "400 9pt Inter", "600 9pt Inter"].filter((font) => !document.fonts.check(font)));

  if (missing.length) throw new Error(`${cv.file}: fonts not loaded: ${missing.join(", ")}`);

  mkdirSync(path.dirname(output), { recursive: true });
  await tab.pdf({ path: output, format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  await tab.close();
  console.log(`Wrote ${path.relative(root, output)} (${Math.round(statSync(output).size / 1024)} KB)`);
}

await browser.close();
