import Link from "next/link";
import { CopyEmail } from "@/components/madda/CopyEmail";
import { Word } from "@/components/madda/Word";
import { siteConfig } from "@/data/site";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { maddaCopy } from "@/lib/i18n/experience/madda";
import "@/app/pages.css";

/**
 * Where the contact form lands without JavaScript (never indexed). The halves
 * have met if the message arrived; if not the line is broken, and the address
 * is there to use instead.
 */
export function ContactResult({ locale, outcome }: { locale: Locale; outcome: "sent" | "failed" }) {
  const dict = getDictionary(locale);
  const t = dict.contactResult;
  const sent = outcome === "sent";

  return (
    <section className="panel closing front front-result" data-hour="fajr" data-opens="fajr" data-state={sent ? "met" : "broken"} aria-labelledby="result-title">
      <div className="frame">
        <Word word="contact" locale={locale} size={locale === "ar" ? { k: [0.36, sent ? 0.56 : 0.42], base: [0.54, 0.4] } : { k: [0.34, sent ? 0.5 : 0.32], base: [0.54, 0.4] }}>
          {sent ? null : (
            <>
              <p className="mail">
                <a href={`mailto:${siteConfig.email}`} className="ltr" lang="en">
                  {siteConfig.email}
                </a>
              </p>
              <div className="mail-copy">
                <CopyEmail
                  email={siteConfig.email}
                  labels={{ copy: maddaCopy(locale).closing.copy, copied: dict.common.copied, failed: dict.common.copyFailed }}
                />
              </div>
            </>
          )}
        </Word>
        <div className="say">
          <div>
            <h1 id="result-title" className="statement">
              {sent ? t.sentTitle : t.failedTitle}
            </h1>
            <p className="facts">{sent ? t.sentBody : t.failedBody}</p>
          </div>
          <div className="ways">
            <Link href={localizeHref(sent ? "/" : "/contact", locale)} className="btn">
              {sent ? t.home : t.backToForm}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
