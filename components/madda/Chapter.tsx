import Link from "next/link";
import type { ReactNode } from "react";
import { Glass } from "@/components/glass/Glass";
import { Word, type WordSize } from "@/components/madda/Word";
import type { Locale } from "@/lib/i18n/config";
import type { ApertureKind } from "@/lib/lens/aperture";
import { pictureOf } from "@/lib/lens/pictures";
import { hours, type Hour } from "@/lib/madda/hours";
import type { WordKey } from "@/lib/madda/words";
import { cn } from "@/lib/utils";

/**
 * One chapter: a word on the plate of its hour, and what there is to say.
 *
 * It is a complete screen on its own. On the home, components/madda/Reel pins
 * the chapters on one stage and the lens opens each word's line into
 * `aperture`, with the project's scene in it; without motion they simply
 * follow each other down the page.
 */
export function Chapter({
  id,
  hour,
  word,
  locale,
  size,
  length,
  heading,
  statement,
  facts,
  action,
  aperture,
  children,
  trial,
  cue,
  className
}: {
  id: string;
  hour: Hour;
  word: WordKey;
  locale: Locale;
  size: WordSize;
  /** How long it stays, in screens: on a wide screen, on a phone. */
  length: [number, number];
  /** The heading as it is read: the project's real name, then its word. */
  heading: string;
  statement?: ReactNode;
  facts?: ReactNode;
  action?: { href: string; label: string };
  /** What the word's line opens into (lib/lens/aperture). */
  aperture?: ApertureKind;
  /** Laid over the plate: the labels of its scene. */
  children?: ReactNode;
  /** Something to try, in the place of the facts. */
  trial?: ReactNode;
  /** The moment its scene begins with. */
  cue?: string;
  className?: string;
}) {
  const hourName = hours[hour].name[locale];

  return (
    <section
      id={id}
      className={cn("panel chapter", className)}
      aria-labelledby={`${id}-title`}
      data-chapter=""
      data-hour={hour}
      data-wide={length[0]}
      data-tall={length[1]}
      data-scene={pictureOf[id] ? undefined : id}
      data-picture={pictureOf[id]}
      data-aperture={aperture}
      data-cue={cue}
    >
      <div className="frame">
        <h2 id={`${id}-title`} className="sr">
          {heading}
        </h2>
        <Word word={word} locale={locale} size={size} />
        {statement ? (
          <div className={cn("say", trial ? "say-trial" : null)}>
            <div>
              <p className="statement">{statement}</p>
              {facts && !trial ? <p className="facts">{facts}</p> : null}
            </div>
            {action ? (
              <div className="leave">
                {hourName ? <p className="hour">{hourName}</p> : null}
                <Glass as="span">
                  <Link href={action.href} className="btn btn-glass">
                    {action.label}
                    <span className="sr"> ({heading})</span>
                  </Link>
                </Glass>
              </div>
            ) : null}
            {trial}
          </div>
        ) : null}
      </div>
      {children}
    </section>
  );
}
