import Link from "next/link";
import { CopyEmail } from "@/components/madda/CopyEmail";
import { RiyadhClock } from "@/components/madda/RiyadhClock";
import { Word } from "@/components/madda/Word";
import { siteConfig } from "@/data/site";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import { cn } from "@/lib/utils";

const PAGES = [
  { key: "achievements", href: "/achievements" },
  { key: "skills", href: "/skills" },
  { key: "notes", href: "/blog" },
  { key: "privacy", href: "/privacy" }
] as const;

/**
 * The last chapter, on the home and at the foot of every other page, and the
 * opening of the contact page itself: the address stands on the line of
 * «تواصل», and the rest of the site is one row beneath it.
 */
export function Closing({ locale, chapter = false, page = false }: { locale: Locale; chapter?: boolean; page?: boolean }) {
  const dict = getDictionary(locale);
  const copy = maddaCopy(locale);
  const Heading = page ? "h1" : chapter ? "h2" : "p";

  return (
    <section
      id="contact"
      className={cn("panel closing", chapter && "chapter chapter-contact", page && "front front-contact")}
      aria-labelledby="closing-title"
      data-hour="fajr"
      {...(chapter ? { "data-chapter": "", "data-wide": 1, "data-tall": 1 } : page ? { "data-opens": "fajr" } : { "data-watch": "" })}
    >
      <div className="frame">
        <Word
          word="contact"
          locale={locale}
          size={locale === "ar" ? { k: [0.36, 0.42], base: [0.54, 0.44] } : { k: [0.34, 0.32], base: [0.54, 0.44] }}
          className={page ? "word-enter" : "word-wait"}
        >
          <p className="mail">
            <a href={`mailto:${siteConfig.email}`} className="ltr" lang="en">
              {siteConfig.email}
            </a>
          </p>
          <div className="mail-copy">
            <CopyEmail
              email={siteConfig.email}
              labels={{ copy: copy.closing.copy, copied: dict.common.copied, failed: dict.common.copyFailed }}
            />
          </div>
        </Word>
        <div className="say">
          <div>
            <Heading id="closing-title" className="statement">
              {copy.closing.statement}
            </Heading>
            <p className="facts">{copy.closing.facts}</p>
          </div>
          <nav className="elsewhere" aria-label={copy.closing.links}>
            {PAGES.map((page) => (
              <Link key={page.href} href={localizeHref(page.href, locale)} prefetch={false}>
                {dict.nav[page.key]}
              </Link>
            ))}
            {[
              { label: "GitHub", href: siteConfig.social.github },
              { label: "LinkedIn", href: siteConfig.social.linkedin }
            ].map((profile) => (
              <a key={profile.href} href={profile.href} target="_blank" rel="noopener noreferrer" lang="en" className="ltr">
                {profile.label}
                <span className="sr" lang={locale}>
                  {" "}
                  ({dict.common.opensInNewTab})
                </span>
              </a>
            ))}
            <span>
              {locale === "ar" ? "الرياض" : "Riyadh"} <RiyadhClock locale={locale} />
            </span>
          </nav>
        </div>
      </div>
    </section>
  );
}
