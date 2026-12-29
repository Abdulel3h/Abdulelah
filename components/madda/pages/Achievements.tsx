import { Band } from "@/components/madda/Band";
import { Closing } from "@/components/madda/Closing";
import { Marks } from "@/components/madda/Marks";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { getAchievements, type Achievement } from "@/data/achievements";
import { getProjects, type LocalizedProject } from "@/data/projects";
import type { Locale } from "@/lib/i18n/config";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import "@/app/pages.css";

/** The records in the order of their years, which is the order of the marks on the line. */
export function achievementsInTime(locale: Locale): Achievement[] {
  return [...getAchievements(locale)].sort((a, b) => Number(a.year) - Number(b.year));
}

/**
 * Milestones: five of them stand and hang on the word's own line, in the order
 * they happened. On paper the newest comes first, each with what was built there.
 */
export function Achievements({ locale }: { locale: Locale }) {
  const copy = siteCopy(locale).achievements;
  const own = maddaCopy(locale).pages.achievements;
  const mix = mixer(locale);
  const projects = getProjects(locale);
  // The first and the last keep clear of the letters beside them.
  const [from, to] = locale === "ar" ? [0.145, 0.875] : [0.155, 0.85];
  const records = achievementsInTime(locale).map((record, index) => ({ ...record, mark: own.marks[index] }));

  return (
    <div className="whole">
      <header className="panel front front-stations" data-hour="maghrib" data-opens="maghrib">
        <div className="frame">
          <Word
            word="achievements"
            locale={locale}
            size={locale === "ar" ? { k: [0.38, 0.6], base: [0.53, 0.2] } : { k: [0.36, 0.72], base: [0.53, 0.19] }}
            className="word-enter"
          >
            <Marks
              ring
              label={own.line}
              items={own.marks.map((mark, index) => ({
                key: mark.of,
                at: from + (index * (to - from)) / (own.marks.length - 1),
                name: mark.year,
                lines: [mark.name, mark.from],
                under: index % 2 === 1,
                href: `#${mark.of}`
              }))}
            />
          </Word>
          <div className="say foot">
            <div>
              <h1 className="statement">{copy.title}</h1>
              <p className="facts">{copy.lede}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="paper" data-hour="paper" data-edge="">
        {[...records].reverse().map((record) => {
          const built = record.projects
            .map((slug) => projects.find((project) => project.slug === slug))
            .filter((project): project is LocalizedProject => Boolean(project));

          return (
            <section key={record.mark.of} id={record.mark.of} className="part" aria-labelledby={`${record.mark.of}-title`}>
              <p className="part-title year num">{record.year}</p>
              <div className="part-body">
                <h2 id={`${record.mark.of}-title`} className="part-name">
                  {mix(record.title)}
                </h2>
                <p className="part-lead">
                  <b>{mix(record.outcome)}</b>
                </p>
                <p className="text">{mix(record.organization)}</p>
                <p className="text">{mix(record.description)}</p>
                {built.length ? (
                  <>
                    <h3 className="small-title">{copy.built}</h3>
                    <ul className="bands">
                      {built.map((project) => (
                        <li key={project.slug}>
                          <Band project={project} locale={locale} />
                        </li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>

      <Closing locale={locale} />
    </div>
  );
}
