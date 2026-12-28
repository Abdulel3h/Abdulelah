import { AskDoor } from "@/components/madda/AskDoor";
import { Closing } from "@/components/madda/Closing";
import { ContactForm } from "@/components/madda/ContactForm";
import { Icon } from "@/components/madda/icons";
import { Part } from "@/components/madda/Paper";
import { siteConfig } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import "@/app/pages.css";

/** Contact, the fast way first: the address on its line. Then a short form for whoever prefers one, and where else to write. */
export function Contact({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const copy = siteCopy(locale).contact;
  const profiles = [
    { label: "LinkedIn", handle: "in/abdulelah-alkhathami", href: siteConfig.social.linkedin },
    { label: "GitHub", handle: "@Abdulel3h", href: siteConfig.social.github }
  ];

  return (
    <>
      <Closing locale={locale} page />

      <div className="paper paper-dawn" data-hour="paper" data-edge="">
        <Part id="contact-form" title={copy.formTitle} lead={copy.lede}>
          <ContactForm copy={dict.contact.form} locale={locale} email={siteConfig.email} />
        </Part>

        <Part id="elsewhere" title={copy.elsewhere} lead={copy.basedIn}>
          <ul className="doors">
            {profiles.map((profile) => (
              <li key={profile.href}>
                <a href={profile.href} target="_blank" rel="noopener noreferrer" className="door">
                  <span>
                    <b lang="en">{profile.label}</b>
                    <bdi dir="ltr">{profile.handle}</bdi>
                  </span>
                  <Icon name="out" />
                  <span className="sr">({dict.common.opensInNewTab})</span>
                </a>
              </li>
            ))}
            <li>
              <AskDoor title={copy.guideTitle} body={copy.guideBody} prompt={dict.nav.guideSummaryPrompt} />
            </li>
          </ul>
        </Part>
      </div>
    </>
  );
}
