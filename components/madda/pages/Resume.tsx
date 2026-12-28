import Link from "next/link";
import { ResumeViewRecorder } from "@/components/agent/ResumeViewRecorder";
import { AskDoor } from "@/components/madda/AskDoor";
import { Closing } from "@/components/madda/Closing";
import { Download } from "@/components/madda/Download";
import { Icon } from "@/components/madda/icons";
import { Marks, type Mark } from "@/components/madda/Marks";
import { Part, Points } from "@/components/madda/Paper";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { getExperience } from "@/data/experience";
import { siteConfig } from "@/data/site";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import "@/app/pages.css";

type Version = "engineer" | "specialist";

const PLACES = [0.06, 0.4, 0.74];

/**
 * The CV on white paper: the word's line is the time he has worked in, the two
 * files are beneath it, and the rest is what a reviewer checks. It prints as
 * one clean document (see the print rules in app/pages.css).
 */
export function Resume({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.resume;
  const copy = siteCopy(locale).resume;
  const own = maddaCopy(locale).pages.resume;
  const mix = mixer(locale);
  const roles = getExperience(locale);
  const { education } = own;
  const line: Mark[] = [
    ...roles.map((role) => ({ key: role.id, name: role.company, lines: [role.title, role.period] })),
    { key: "education", name: education.name, lines: [education.role, education.when] }
  ].map((item, index) => ({ ...item, at: PLACES[index] ?? 0.9 }));

  return (
    <>
      <ResumeViewRecorder />
      <header className="panel front front-resume" data-hour="paper" data-opens="paper" data-edge="">
        {/* On the page the bar carries the name; on paper the document says whose it is. */}
        <p className="on-print">
          <b>{dict.common.name}</b>
          <span>{siteConfig.email}</span>
          <span>{new URL(siteConfig.url).host}</span>
        </p>
        <div className="frame">
          <Word
            word="resume"
            locale={locale}
            size={locale === "ar" ? { k: [0.3, 0.58], base: [0.45, 0.21] } : { k: [0.31, 0.62], base: [0.45, 0.2] }}
            className="word-enter"
          >
            <Marks label={own.line} items={line} />
          </Word>
          <div className="say foot">
            <ul className="files">
              {t.versions.map((version, index) => {
                const cv = version.key as Version;

                return (
                  <li key={cv}>
                    <Download href={siteConfig.resumes[cv]} cv={cv} meta={t.fileMeta} className={index ? "btn btn-soft" : "btn"}>
                      <Icon name="down" />
                      {own.cv[cv]}
                      <span className="ltr" lang="en">
                        PDF
                      </span>
                    </Download>
                  </li>
                );
              })}
            </ul>
            <div>
              <h1 className="statement">{copy.title}</h1>
              <p className="facts">{copy.lede}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="paper paper-flat" data-hour="paper" data-edge="">
        <Part id="glance" title={copy.glanceLabel}>
          <dl className="ledger">
            {t.glance.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{mix(item.value)}</dd>
              </div>
            ))}
          </dl>
        </Part>

        <Part id="experience" title={copy.experienceKicker}>
          <ol className="roles">
            {roles.map((role) => (
              <li key={role.id} data-role={role.id} data-current={role.current ? "" : undefined}>
                <h3>
                  {role.title}
                  <span lang="en">{role.company}</span>
                </h3>
                <p className="role-when">
                  <span className="num">{role.current ? copy.currentRole : role.period}</span>
                  {[role.type, role.location].filter(Boolean).map((fact) => (
                    <span key={fact}>{fact}</span>
                  ))}
                </p>
                {role.summary ? <p className="text">{mix(role.summary)}</p> : null}
                {role.highlights.length ? <Points items={role.highlights.map(mix)} /> : null}
              </li>
            ))}
          </ol>
          <p className="text aside">{copy.experienceNote}</p>
        </Part>

        <Part id="versions" title={copy.versionsKicker} lead={t.fileMeta} className="no-print">
          <ul className="columns">
            {t.versions.map((version) => {
              const cv = version.key as Version;

              return (
                <li key={cv}>
                  <h3>{own.cv[cv]}</h3>
                  <p>{mix(version.positioning)}</p>
                  <p className="onward">
                    <Download href={siteConfig.resumes[cv]} cv={cv} meta={t.fileMeta} className="link">
                      {version.button}
                    </Download>
                  </p>
                </li>
              );
            })}
          </ul>
          <AskDoor title={t.cueTitle} body={t.cueBody} prompt={t.cuePrompt} />
        </Part>

        <Part id="evidence" title={copy.evidenceTitle} lead={copy.evidenceBody} className="no-print">
          <Link href={localizeHref("/projects", locale)} className="btn">
            {copy.evidenceCta}
            <Icon name="next" />
          </Link>
        </Part>
      </div>

      <Closing locale={locale} />
    </>
  );
}
