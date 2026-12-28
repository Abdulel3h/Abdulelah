import Link from "next/link";
import { Closing } from "@/components/madda/Closing";
import { Icon } from "@/components/madda/icons";
import { Part } from "@/components/madda/Paper";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { ProjectName } from "@/components/site/primitives";
import { getFeaturedProjects } from "@/data/projects";
import { getSkillGroups, type SkillLevel } from "@/data/skills";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { format } from "@/lib/i18n/format";
import { hourOf, type ProjectWord } from "@/lib/madda/hours";
import "@/app/pages.css";

const LEVELS: SkillLevel[] = ["Strong", "Practical Experience", "Familiar"];

const levelKey: Record<SkillLevel, "core" | "practical" | "familiar"> = {
  Strong: "core",
  "Practical Experience": "practical",
  Familiar: "familiar"
};

/** The same length for every level: what differs is how solid the line is. Never a bar, never a share. */
function Level({ level }: { level: SkillLevel }) {
  return <i className="level" data-level={levelKey[level]} aria-hidden="true" />;
}

/**
 * Skills, read two ways.
 *
 * 1. The honest read: every skill with its level, told by a word and a line of
 *    one length. The filter is native radios switched by `:has()`, so it works
 *    without JavaScript; it quiets the other levels, still readable.
 * 2. The evidence: the technologies each working project lists in
 *    data/projects.ts. Nothing is inferred, and concepts are left out.
 */
export function Skills({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).skills;
  const copy = siteCopy(locale).skills;
  const own = maddaCopy(locale).pages.skills;
  const mix = mixer(locale);
  const groups = getSkillGroups(locale);
  const technical = groups.slice(0, -1).flatMap((group) => group.skills);
  const named = (level: SkillLevel) => technical.filter((skill) => skill.level === level);
  const legend: Record<SkillLevel, string> = {
    Strong: t.legend.core,
    "Practical Experience": t.legend.practical,
    Familiar: t.legend.familiar
  };
  const projects = getFeaturedProjects(locale);
  const counts = new Map<string, number>();

  projects.forEach((project) => project.technologies.forEach((tech) => counts.set(tech, (counts.get(tech) ?? 0) + 1)));

  const technologies = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));

  return (
    <div className="whole">
      <header className="panel front front-skills" data-hour="duha" data-opens="duha">
        <div className="frame">
          <Word
            word="skills"
            locale={locale}
            size={locale === "ar" ? { k: [0.36, 0.62], base: [0.46, 0.35] } : { k: [0.34, 0.62], base: [0.46, 0.35] }}
            className="word-enter"
            over={
              <div className="stands">
                <ul className="strong" aria-label={own.strongest}>
                  {named("Strong").map((skill) => (
                    <li key={skill.name}>{mix(skill.name.replace(/^.*\((.+)\)$/, "$1"))}</li>
                  ))}
                </ul>
                <ul className="used" aria-label={own.used}>
                  {named("Practical Experience").map((skill) => (
                    <li key={skill.name}>{mix(skill.name)}</li>
                  ))}
                </ul>
              </div>
            }
          />
          <div className="say foot">
            <div>
              <h1 className="statement">{mix(copy.title)}</h1>
              <p className="facts">{copy.lede}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="paper" data-hour="paper" data-edge="">
        <section className="part part-wide skills" aria-labelledby="levels">
          <h2 id="levels" className="part-title">
            {own.groups}
          </h2>
          <fieldset className="choices">
            <legend className="sr">{copy.filterLabel}</legend>
            <label>
              <input type="radio" name="skill-level" value="all" defaultChecked />
              {copy.filterAll}
            </label>
            {LEVELS.map((level) => (
              <label key={level}>
                <input type="radio" name="skill-level" value={levelKey[level]} />
                <Level level={level} />
                {legend[level]}
              </label>
            ))}
          </fieldset>
          <div className="skill-groups">
            {groups.map((group, index) => (
              <section key={group.title} aria-labelledby={`skills-group-${index}`}>
                <h3 id={`skills-group-${index}`}>{group.title}</h3>
                <ul>
                  {group.skills.map((skill) => (
                    <li key={skill.name} data-level={levelKey[skill.level]}>
                      <Level level={skill.level} />
                      <b>{mix(skill.name)}</b>
                      <span>{t.levels[skill.level]}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </section>

        <section className="part part-wide" aria-labelledby="stack">
          <div className="part-head">
            <h2 id="stack" className="part-title">
              {copy.stackTitle}
            </h2>
            <p className="part-lead">{copy.stackNote}</p>
          </div>
          <div className="matrix-scroll" tabIndex={0} role="region" aria-labelledby="stack">
            <table className="matrix">
              <caption className="sr">{copy.stackLabel}</caption>
              <thead>
                <tr>
                  <th scope="col">{copy.stackTech}</th>
                  {projects.map((project) => (
                    <th key={project.slug} scope="col">
                      <Link href={localizeHref(`/projects/${project.slug}`, locale)} data-hour={hourOf[project.slug as ProjectWord]}>
                        <ProjectName name={project.name} />
                      </Link>
                    </th>
                  ))}
                  <th scope="col">
                    <span className="sr">{copy.stackLabel}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {technologies.map((tech) => (
                  <tr key={tech.name}>
                    <th scope="row">
                      <bdi lang="en" dir="ltr">
                        {tech.name}
                      </bdi>
                    </th>
                    {projects.map((project) => {
                      const used = project.technologies.includes(tech.name);

                      return (
                        <td key={project.slug}>
                          <i aria-hidden="true" className={used ? "bead" : "bead bead-none"} />
                          <span className="sr">{used ? copy.used : copy.unused}</span>
                        </td>
                      );
                    })}
                    <td className="num">{format(copy.usedIn, { n: tech.count, total: projects.length })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Part id="work" title={copy.closing}>
          <Link href={localizeHref("/projects", locale)} className="btn">
            {copy.closingCta}
            <Icon name="next" />
          </Link>
        </Part>
      </div>

      <Closing locale={locale} />
    </div>
  );
}
