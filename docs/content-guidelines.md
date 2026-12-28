# Content Guidelines

Rules that keep the site credible, consistent and bilingual. They apply to page copy, project data, the guide's answers and metadata.

## Evidence and status

Every project in `data/projects.ts` carries one status. Never pick a stronger status than the evidence supports.

| Status | Use only when | Current projects |
| --- | --- | --- |
| Live / In production / Pilot | Real users or a real deployment can be shown | none |
| Working prototype | Runnable code exists and can be inspected or demonstrated | Stadium |
| Graduation project | Academic project that reached a working prototype | ChatUB |
| Hackathon prototype | Built during a hackathon; working code exists | Absher Insight AI, Althil |
| Concept | Designed or pitched, no working build is available | Qanouni, Virtual Astronauts, Medad |

Evidence types shown on cards and case studies:

- **Public repository** — linked GitHub repository (ChatUB, Althil, absher-insight, Stadium). Say "public code" or "public repository", never "open source": the repositories have no licence file.
- **Program record** — the achievement is documented (e.g. AthkaU Top 30), but no code is public.
- **Private project evidence** — work exists but is not published; nothing is linked.

Every case study states what is **not claimed** (deployment, users, accuracy). No invented metrics, rankings, users or outcomes. The code-drawn previews are always captioned **Concept visualization** and contain no measured numbers.

Verification sources used for the September 2026 audit: the public READMEs of `Abdulel3h/ChatUB`, `Abdulel3h/absher-insight` and `Abdulel3h/Stadium` (each states "Status: prototype"), `data/achievements.ts` for program records, and the Althil code, which shows a FastAPI backend containerised for Cloud Run with sun-position, heat and site-image analysis. The BigQuery, Cloud Storage and Vertex AI parts of the Althil design are not in the code and are described as design only.

November 2026, AthkaU date: SDAIA's training completion certificate ("The Preparatory Program for the Athka U Competition") states the period 28 October – 7 November 2024, so the program and the two concepts stay under 2024. No dated document for the Top 30 announcement exists in the repository; do not move the entry to another year without one.

October 2026: Althil was published as `Abdulel3h/Althil` (README states "Status: hackathon prototype" and lists every simulated input), so its evidence type is now a public repository.

## Work experience

`data/experience.ts` is the one source for the roles the site names: the opening's role line, the About facts and path, the Resume glance and Experience section, the shell (`whoami`, `experience`), the Person structured data (`jobTitle`, `worksFor`), the search index and the guide's context all restate it, and `tests/unit/experience.test.ts` fails if any of them drifts.

| Role | Status on the site | Source |
| --- | --- | --- |
| Applied AI Engineer, ESAP.AI | Current role | Stated by Abdulelah, December 2026. His LinkedIn profile (read 23 December 2026) does not list it yet. |
| AI Solutions Intern, BOOKIK (January – May 2026) | Past role, cooperative training | His live LinkedIn profile, read 23 December 2026 through his LinkedIn MCP server |

Rules:

- **ESAP.AI: employer, title and "current" only.** No start date, location, employment type or description is on record, so none is shown and the guide is told not to describe the work. Add `start`, a `summary` and `highlights` to the record when Abdulelah supplies them; nothing else needs to change.
- **BOOKIK restates LinkedIn's current words** (developed, integrated, refined, tested, contributed, prepared) and adds nothing to them. If the LinkedIn entry changes, change `data/experience.ts` to match; never strengthen it beyond LinkedIn. It is a cooperative training, not an engineering job.
- The eight projects are independent academic, capstone and hackathon work. Never present one as an employer's work; the Resume page says so under the roles.
- A role's dates are Gregorian months with Western digits. A current role with no start date prints "Present" / «حاليًّا».

Recognition from LinkedIn (read 23 December 2026): the Honors section records "Finalist (Top 25 Teams), Intelligent Planet Hackathon" (issued by KFUPM, February 2026) and "Top 10 Project, Biban 25" (Monsha’at, January 2026, for Medad), each with an issuer and a date, so both are in `data/achievements.ts`. LinkedIn dates the AthkaU Top 30 May 2025; the site keeps 2024 from SDAIA's certificate until a dated announcement says otherwise. The six LinkedIn certificates appear in the CVs only.

## CVs

`scripts/generate-cv.mjs` (`npm run cv`) prints both CVs in Chrome from one layout. They restate `data/experience.ts`, `data/projects.ts`, `data/achievements.ts` and the LinkedIn read above, and follow the same evidence rules: no project is called deployed, Althil lists only what its code shows, concepts are labelled concepts, and nothing is said about the work at ESAP.AI. Re-run the script after a fact changes, then update `resume.fileMeta` if the size moves.

## Terminology

- **Resume** names the page and its navigation item. **CV** names the two downloadable documents: *AI Engineer CV* and *AI Specialist CV*. "Résumé" is not used.
- **Abdulelah's guide** / **دليل عبدالإله** is the AI assistant; its launcher reads **Ask Abdulelah** / **اسأل عبدالإله**.
- **Notes** / **ملاحظات** is the blog; its URL stays `/blog`.
- Positioning line: **Applied AI Engineer at ESAP.AI · Arabic-first LLM applications & AI agents**. The employer comes from the current role in `data/experience.ts`; change both together.
- Availability: he works full time, so the site never says he is looking for a job or offers him as an internship or COOP candidate. It says he is **open to conversations with teams bringing AI into customer-facing work in Saudi Arabia** (his LinkedIn About).

## Arabic

- Modern Standard Arabic for the interface and pages; the Notes keep their existing Najdi-professional voice.
- Project, product and technology names stay in Latin script (ChatUB, Google Cloud, RAG).
- Western digits (0–9) throughout, matching the English pages and the CVs.
- Arabic pages set `lang="ar"` and `dir="rtl"` on `<html>`. Arabic inside English pages uses `lang="ar" dir="rtl"` (inline: `<bdi>`); email addresses and code use `dir="ltr"`. User-entered text uses `dir="auto"`.
- Layout uses logical properties (`ms-`, `pe-`, `start-`, `text-start`); arrows that express direction mirror with `rtl:-scale-x-100`.

## Accessibility and motion

- Text colours: `paper` (≈17:1), `paper-dim` (≈8:1), `paper-faint` (≈5.4:1) on the ink surfaces. Do not use lower-contrast opacity text for anything a visitor needs to read.
- Essential content never starts hidden: no `opacity: 0` first states, no JavaScript-gated reveals above the fold. Scroll reveals (`<Reveal>`) only hide content that is below the fold after hydration and always show it on focus.
- Every page ends with at most one closing call to action; the footer carries none.
- Analytics events never include names, emails, message text or guide questions.
