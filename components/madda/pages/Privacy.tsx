import { Fragment } from "react";
import { Closing } from "@/components/madda/Closing";
import { Part, Points } from "@/components/madda/Paper";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { siteConfig } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { NAJD } from "@/lib/lens/pictures";
import "@/app/pages.css";

/** The privacy notice: plain text on paper, one topic at a time. */
export function Privacy({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).privacy;
  const copy = siteCopy(locale).privacy;
  const credits = maddaCopy(locale).credits;
  const mix = mixer(locale);

  return (
    <>
      <header className="panel front front-privacy" data-hour="paper" data-opens="paper" data-edge="">
        <div className="frame">
          <Word
            word="privacy"
            locale={locale}
            size={locale === "ar" ? { k: [0.46, 0.72], base: [0.44, 0.34] } : { k: [0.32, 0.6], base: [0.44, 0.34] }}
            className="word-enter"
          />
          <div className="say foot">
            <div>
              <h1 className="statement">{t.title}</h1>
              <p className="facts">{t.intro}</p>
              <p className="facts">{t.updated}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="paper paper-flat" data-hour="paper" data-edge="">
        {t.sections.map((section, index) => (
          <Part key={section.title} id={`privacy-${index}`} title={mix(section.title)} className="part-note">
            <Points items={section.points.map(mix)} />
          </Part>
        ))}
        <Part id="pictures" title={credits.title} className="part-note">
          <Points items={[credits.photo, credits.clip].map(mix)} />
          <p>
            {[
              { label: NAJD.title, href: NAJD.source, english: true },
              { label: credits.licence, href: NAJD.licence, english: false }
            ].map(({ label, href, english }, index) => (
              <Fragment key={href}>
                {index ? " · " : null}
                <a href={href} target="_blank" rel="noopener noreferrer" className="link">
                  {english ? (
                    <bdi lang="en" dir="ltr">
                      {label}
                    </bdi>
                  ) : (
                    label
                  )}
                  <span className="sr"> ({getDictionary(locale).common.opensInNewTab})</span>
                </a>
              </Fragment>
            ))}
          </p>
        </Part>
        <Part id="privacy-contact" title={copy.contactTitle} lead={copy.contactBody} className="part-note">
          <a href={`mailto:${siteConfig.email}`} className="address link ltr" lang="en">
            {siteConfig.email}
          </a>
        </Part>
      </div>

      <Closing locale={locale} />
    </>
  );
}
