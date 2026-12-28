#!/usr/bin/env node
/**
 * Render the share images, in both languages:
 *
 *   public/images/og/<word>-<locale>.png          each page's word, stretched in its hour
 *   public/images/og/abdulelah-og-<locale>.png    the name, for anything without a word of its own
 *   public/images/og/home-<locale>.jpg            the city at sunset
 *
 *   node scripts/generate-og.mjs [word ...]
 *
 * They are drawn once in Chrome with the site's own stylesheet, words and
 * sentences, and committed: a request-time renderer cannot join Arabic
 * letters. Run it again after changing a word, a headline, the colours, the
 * font or the city's stills. Needs Node 22.18 or later (scripts/typescript.mjs).
 */
import "./typescript.mjs";
import { mkdirSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const { getProjects } = await import("@/data/projects");
const { getDictionary } = await import("@/lib/i18n/dictionaries");
const { projectBriefs, siteCopy } = await import("@/lib/i18n/experience");
const { maddaCopy } = await import("@/lib/i18n/experience/madda");
const { hourOf, insides, projectOrder } = await import("@/lib/madda/hours");
const { wordShape, words } = await import("@/lib/madda/words");

const root = process.cwd();
const folder = path.join(root, "public/images/og");
const only = process.argv.slice(2);
const read = (file) => readFileSync(path.join(root, file));
const data = (file, type) => `data:${type};base64,${read(file).toString("base64")}`;
const css = read("app/madda.css")
  .toString("utf8")
  .replace(/url\("(\/fonts\/[^"]+)"\)/g, (_, file) => `url("${data(`public${file}`, "font/woff2")}")`);

/** What each picture says under its word: the page's own headline, or what the project does. */
function says(word, locale) {
  const site = siteCopy(locale);
  const dict = getDictionary(locale);
  const pages = {
    name: [dict.common.name, maddaCopy(locale).opening?.role ?? ""],
    projects: [`${site.projects.title} ${site.projects.titleSoft}`],
    about: [site.about.title],
    resume: [site.resume.title],
    achievements: [site.achievements.title],
    skills: [site.skills.title],
    notes: [site.notes.title],
    contact: [maddaCopy(locale).closing.statement],
    privacy: [dict.privacy.title]
  };

  if (pages[word]) return pages[word];

  const project = getProjects(locale).find((entry) => entry.slug === word);

  return project ? [project.name, projectBriefs(locale)[word].line] : null;
}

function wordPage(word, locale) {
  const shape = wordShape(word, locale);
  const hour = projectOrder.includes(word) ? (insides[hourOf[word]]?.hour ?? hourOf[word]) : hourOf[word];
  const [first, second] = says(word, locale);
  const vars = { "--em-a": shape.first, "--em-b": shape.second, "--ms": shape.meetStart, "--me": shape.meetEnd, "--overlap": shape.overlap, "--line": shape.line, "--k-wide": 0.66, "--base-wide": 0.53 };
  const hollow = getProjects(locale).find((entry) => entry.slug === word)?.status === "concept";

  return `<!doctype html><html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>${css}
    :root { --pad: 64px; }
    .word { --edge: 64px; }
    .word-hollow { --stroke: 3px; }
    .says { position: absolute; inset-inline: 64px; inset-block-end: 50px; font-weight: 700; line-height: 1.4; text-wrap: balance; }
    .says b { display: block; font-size: ${second ? 40 : 54}px; }
    .says span { display: block; font-size: 31px; font-weight: 500; }
  </style></head><body><div class="panel" data-hour="${hour}"><div class="frame">
    <div class="word${hollow ? " word-hollow" : ""}" style="${Object.entries(vars).map(([key, value]) => `${key}:${value}`).join(";")}">
      <span class="half half-a" data-t="${shape.start}">${shape.start}</span><div class="stage"><span class="line"></span></div>${shape.end ? `<span class="half half-b" data-t="${shape.end}">${shape.end}</span>` : ""}
    </div>
    <p class="says"><b><bdi>${first}</bdi></b>${second ? `<span>${second}</span>` : ""}</p>
  </div></div></body></html>`;
}

function homePage(locale) {
  const [name, role] = says("name", locale);

  return `<!doctype html><html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><style>${css}
    img { position: absolute; inset: 0; width: 1200px; height: 630px; max-width: none; object-fit: cover; object-position: 50% 26%; }
    .says { position: absolute; inset-inline: 56px; inset-block-end: 40px; color: #2a1206; line-height: 1.35; }
    .says b { display: block; font-size: 58px; }
    .says span { display: block; font-size: 32px; }
  </style></head><body><img src="${data(`public/images/city/${locale}-maghrib-wide.avif`, "image/avif")}" alt=""><p class="says"><b>${name}</b><span>${role}</span></p></body></html>`;
}

mkdirSync(folder, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

for (const locale of ["ar", "en"]) {
  for (const word of ["home", ...Object.keys(words[locale])]) {
    if (word === "lost" || (only.length && !only.includes(word))) continue;

    const output = path.join(folder, word === "home" ? `home-${locale}.jpg` : word === "name" ? `abdulelah-og-${locale}.png` : `${word}-${locale}.png`);

    await tab.setContent(word === "home" ? homePage(locale) : wordPage(word, locale));
    await tab.evaluate(async () => {
      await Promise.all([document.fonts.load('700 40px "Thmanyah Sans"', "عبد Abd"), document.fonts.load('500 40px "Thmanyah Sans"', "عبد Abd")]);
      await Promise.all([...document.images].map((image) => image.decode()));
    });

    if (!(await tab.evaluate(() => document.fonts.check('700 40px "Thmanyah Sans"')))) throw new Error("The site's font did not load.");

    rmSync(output, { force: true });
    await tab.screenshot(word === "home" ? { path: output, type: "jpeg", quality: 86 } : { path: output, type: "png" });
    console.log(`${path.relative(root, output)}  ${Math.round(statSync(output).size / 1024)} KB`);
  }
}

await browser.close();
