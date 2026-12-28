import Link from "next/link";
import { AskDoor } from "@/components/madda/AskDoor";
import { Closing } from "@/components/madda/Closing";
import { Icon } from "@/components/madda/icons";
import { Part, Stations } from "@/components/madda/Paper";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { siteConfig } from "@/data/site";
import { getSkillGroups, type SkillLevel } from "@/data/skills";
import { getTimeline } from "@/data/timeline";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import "@/app/pages.css";

/**
 * About: one sentence stands on the word's line, who he is hangs under it,
 * and how he thinks is at its foot. On paper: the path as one line, the tools,
 * where else to find him. It ends on what he believes.
 */
export function About({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const site = siteCopy(locale);
  const copy = site.about;
  const own = maddaCopy(locale).pages.about;
  const mix = mixer(locale);
  // The professional skills are a matter of character, not of tools.
  const technical = getSkillGroups(locale).slice(0, -1).flatMap((group) => group.skills);
  const named = (level: SkillLevel) => technical.filter((skill) => skill.level === level);
  const doors = [
    { label: copy.cv, detail: own.cv, href: localizeHref("/resume", locale), external: false },
    { label: "LinkedIn", detail: "in/abdulelah-alkhathami", href: siteConfig.social.linkedin, external: true },
    { label: "GitHub", detail: "@Abdulel3h", href: siteConfig.social.github, external: true }
  ];

  return (
    <div className="whole">
      <header className="panel front front-about" data-hour="sabah" data-opens="sabah">
        <div className="frame">
          <Word
            word="about"
            locale={locale}
            size={locale === "ar" ? { k: [0.26, 0.5], base: [0.56, 0.44] } : { k: [0.32, 0.56], base: [0.56, 0.385] }}
            className="word-enter"
            over={
              <div className="stands">
                <h1>{copy.title}</h1>
                <p>{mix(copy.lede)}</p>
              </div>
            }
          />
          <section className="say foot" aria-labelledby="think">
            <h2 id="think" className="sr">
              {copy.thinkKicker}
            </h2>
            <ul className="four">
              {copy.think.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </header>

      <div className="paper" data-hour="paper" data-edge="">
        <Part id="short" title={own.short}>
          <dl className="ledger">
            {copy.facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>{mix(fact.value)}</dd>
              </div>
            ))}
          </dl>
        </Part>

        <section className="part part-wide" aria-labelledby="path">
          <h2 id="path" className="part-title">
            {mix(copy.pathTitle)}
          </h2>
          <Stations
            label={copy.pathKicker}
            items={getTimeline(locale).map((stop) => ({
              name: stop.year,
              body: (
                <>
                  <p>
                    <b>{mix(stop.title)}</b>
                  </p>
                  <p>{mix(stop.description)}</p>
                </>
              )
            }))}
          />
        </section>

        <Part id="tools" title={copy.toolsTitle}>
          <h3 className="small-title">{copy.toolsCore}</h3>
          <ul className="names names-big">
            {named("Strong").map((skill) => (
              <li key={skill.name}>{mix(skill.name)}</li>
            ))}
          </ul>
          <h3 className="small-title">{copy.toolsPractical}</h3>
          <ul className="names">
            {named("Practical Experience").map((skill) => (
              <li key={skill.name}>{mix(skill.name)}</li>
            ))}
          </ul>
          <p className="onward">
            <Link href={localizeHref("/skills", locale)} className="link">
              {copy.toolsAll}
            </Link>
          </p>
        </Part>

        <Part id="elsewhere" title={copy.linksKicker}>
          <ul className="doors">
            {doors.map((door) => {
              const body = (
                <>
                  <span>
                    <b>{mix(door.label)}</b>
                    {door.external ? <bdi dir="ltr">{door.detail}</bdi> : <span>{door.detail}</span>}
                  </span>
                  <Icon name={door.external ? "out" : "next"} />
                </>
              );

              return (
                <li key={door.href}>
                  {door.external ? (
                    <a href={door.href} target="_blank" rel="noopener noreferrer" className="door">
                      {body}
                      <span className="sr">({dict.common.opensInNewTab})</span>
                    </a>
                  ) : (
                    <Link href={door.href} className="door">
                      {body}
                    </Link>
                  )}
                </li>
              );
            })}
            <li>
              <AskDoor title={dict.about.cueTitle} body={dict.about.cueBody} prompt={dict.about.cuePrompt} />
            </li>
          </ul>
        </Part>
      </div>

      <section className="wall" aria-labelledby="belief" data-hour="sabah-in">
        <h2 id="belief">{site.home.belief.kicker}</h2>
        <blockquote className="wall-says">{site.home.belief.statement}</blockquote>
      </section>

      <Closing locale={locale} />
    </div>
  );
}
