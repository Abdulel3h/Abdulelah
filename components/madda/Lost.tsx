import type { ReactNode } from "react";
import { Word } from "@/components/madda/Word";
import type { Locale } from "@/lib/i18n/config";
import "@/app/pages.css";

/**
 * Nothing here: the word loses its second half and its line runs off the page.
 * Used for unknown addresses and for errors, so it holds no server-only code.
 */
export function Lost({ id, locale, title, body, children }: { id: string; locale: Locale; title: string; body: string; children: ReactNode }) {
  return (
    <section className="panel front front-lost" aria-labelledby={id} data-hour="layl" data-opens="layl">
      <div className="frame">
        <Word
          word="lost"
          locale={locale}
          size={locale === "ar" ? { k: [0.42, 0.74], base: [0.56, 0.44] } : { k: [0.6, 0.8], base: [0.56, 0.44] }}
          className="word-enter word-start"
        />
        <div className="say">
          <div>
            <h1 id={id} className="statement">
              {title}
            </h1>
            <p className="facts">{body}</p>
          </div>
          <div className="ways">{children}</div>
        </div>
      </div>
    </section>
  );
}
