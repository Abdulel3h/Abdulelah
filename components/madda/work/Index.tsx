import Link from "next/link";
import type { ReactNode } from "react";
import { IndexStage } from "@/components/madda/work/IndexStage";
import { Word, type WordSize } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { getProjects, type LocalizedProject } from "@/data/projects";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { projectBriefs, siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { hourOf, projectOrder, type ProjectWord } from "@/lib/madda/hours";
import { wordText } from "@/lib/madda/words";
import "@/app/work.css";

/** The word is the billboard: as large as it goes while its line still has somewhere to run. */
const SIZE: Record<Locale, WordSize> = {
  ar: { k: [0.5, 0.74], base: [0.55, 0.42] },
  en: { k: [0.56, 0.8], base: [0.55, 0.42] }
};

/** The project's other name when the word already is its name in this language. */
export function realName(project: LocalizedProject, locale: Locale) {
  return project.name === wordText(project.slug as ProjectWord, locale) && project.altName ? project.altName : project.name;
}

/**
 * The projects as a day: a billboard for each one that works, on the plate of
 * its own hour, then the three concepts at night, as hollow glass. Every one is
 * a plain link with all its facts in it, so nothing depends on hovering.
 */
export function Index({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const site = siteCopy(locale).projects;
  const copy = maddaCopy(locale);
  const briefs = projectBriefs(locale);
  const mix = mixer(locale);
  const projects = getProjects(locale);
  const items = projectOrder.map((slug) => projects.find((project) => project.slug === slug)).filter(Boolean) as LocalizedProject[];
  const working = items.filter((project) => project.status !== "concept");
  const concepts = items.filter((project) => project.status === "concept");
  const link = (project: LocalizedProject, children: ReactNode) => (
    <Link href={localizeHref(`/projects/${project.slug}`, locale)} className="bill-link">
      {children}
    </Link>
  );
  const status = (project: LocalizedProject) => (
    <>
      {dict.status[project.status]}
      {locale === "ar" ? "، " : ", "}
      <span className="num">{project.year}</span>
    </>
  );

  return (
    <IndexStage
      hour={hourOf.projects}
      total={items.length}
      working={working.length}
      word={
        <Word
          word="projects"
          locale={locale}
          size={locale === "ar" ? { k: [0.42, 0.66], base: [0.62, 0.52] } : { k: [0.5, 0.8], base: [0.62, 0.52] }}
          className="word-enter"
        />
      }
      labels={{
        title: `${site.title} ${site.titleSoft}`,
        filter: site.filterLabel,
        count: site.count,
        kinds: { all: copy.index.all, working: copy.index.working, concept: copy.index.concept }
      }}
    >
      <ol className="bills" aria-label={site.listLabel} data-kind="working">
        {working.map((project) => {
          const slug = project.slug as ProjectWord;

          return (
            <li key={slug} className="bill panel" data-hour={hourOf[slug]}>
              {link(
                project,
                <div className="frame">
                  <Word word={slug} locale={locale} size={SIZE[locale]} />
                  <div className="say">
                    <div>
                      <h2 className="bill-name">{mix(realName(project, locale))}</h2>
                      <p className="statement">{mix(briefs[slug].line)}</p>
                    </div>
                    <p className="slab proof">
                      <b>{mix(copy.index.proof[slug])}</b>
                      <span>{status(project)}</span>
                      {project.links.github ? <span>{copy.index.code}</span> : null}
                    </p>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <section className="hollows" data-kind="concept" data-hour="layl" aria-labelledby="concepts-title">
        <header className="hollows-head">
          <p id="concepts-title" className="statement">
            {copy.concepts.statement}
          </p>
          <p className="facts">{copy.concepts.facts}</p>
        </header>
        <ol>
          {concepts.map((project) => {
            const slug = project.slug as ProjectWord;

            return (
              <li key={slug}>
                {link(
                  project,
                  <>
                    <div className="hollow">
                      <Word word={slug} locale={locale} hollow size={{ k: [0.46, 0.72], base: [0.66, 0.66] }} />
                    </div>
                    <div className="hollow-says">
                      <h2>{mix(realName(project, locale))}</h2>
                      <p className="hollow-line">{mix(briefs[slug].line)}</p>
                      <p className="hollow-facts">
                        <span>{status(project)}</span>
                        <span>{mix(copy.index.proof[slug])}</span>
                      </p>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </IndexStage>
  );
}
