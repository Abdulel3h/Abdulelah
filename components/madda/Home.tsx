import Link from "next/link";
import { Glass } from "@/components/glass/Glass";
import { Lens } from "@/components/lens/Lens";
import { SceneLabels } from "@/components/lens/SceneLabels";
import { Chapter } from "@/components/madda/Chapter";
import { Closing } from "@/components/madda/Closing";
import { OpenAsk } from "@/components/madda/OpenAsk";
import { Reel } from "@/components/madda/Reel";
import { RiyadhClock } from "@/components/madda/RiyadhClock";
import { Word, type WordSize } from "@/components/madda/Word";
import { getProjects } from "@/data/projects";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { maddaCopy, type MaddaCopy } from "@/lib/i18n/experience/madda";
import { apertureOf } from "@/lib/lens/aperture";
import { hourOf } from "@/lib/madda/hours";
import { wordText, type WordKey } from "@/lib/madda/words";
import "@/app/reel.css";

type Told = keyof MaddaCopy["chapters"];

/** How long each chapter stays, in screens: wide, then phone. */
const LENGTHS = {
  name: [2.2, 1.9],
  raqmi: [2.4, 2.1],
  chatub: [2.4, 2.1],
  althil: [2.4, 2.1],
  stadium: [2.4, 2.1],
  "absher-insight-ai": [2.4, 2.1],
  concepts: [1.7, 1.5],
  closing: [1, 1]
} as const;

const total = (at: 0 | 1) => Object.values(LENGTHS).reduce((sum, length) => sum + length[at], 0);

const SIZES: Record<Locale, Record<"name" | Told, WordSize>> = {
  ar: {
    name: { k: [0.92, 0.96], base: [0.61, 0.5] },
    raqmi: { k: [0.62, 0.8], base: [0.6, 0.44] },
    chatub: { k: [0.62, 0.8], base: [0.6, 0.44] },
    althil: { k: [0.58, 0.8], base: [0.6, 0.44] },
    stadium: { k: [0.68, 0.84], base: [0.6, 0.44] },
    "absher-insight-ai": { k: [0.76, 0.9], base: [0.6, 0.44] }
  },
  en: {
    name: { k: [0.94, 0.96], base: [0.61, 0.5] },
    raqmi: { k: [0.64, 0.86], base: [0.6, 0.44] },
    chatub: { k: [0.58, 0.8], base: [0.6, 0.44] },
    althil: { k: [0.78, 0.92], base: [0.6, 0.44] },
    stadium: { k: [0.64, 0.86], base: [0.6, 0.44] },
    "absher-insight-ai": { k: [0.64, 0.86], base: [0.6, 0.44] }
  }
};

const CONCEPTS = ["qanouni", "virtual-astronauts", "medad"] as const;
const ROWS = { wide: [0.262, 0.458, 0.654], tall: [0.2, 0.375, 0.55] };

/**
 * The home is one day. The name stands in the light Riyadh has right now;
 * its line opens on the morning, and every project after it on its own hour.
 */
export function Home({ locale }: { locale: Locale }) {
  const copy = maddaCopy(locale);
  const projects = getProjects(locale);
  const size = SIZES[locale];

  /** The project's real name first, then its word when the two differ. */
  const heading = (slug: WordKey) => {
    const name = projects.find((project) => project.slug === slug)?.title ?? "";
    const word = wordText(slug, locale);

    return name === word ? name : `${name}: ${word}`;
  };

  const chapter = (slug: Told) => ({
    id: slug,
    word: slug,
    locale,
    hour: hourOf[slug],
    size: size[slug],
    length: [...LENGTHS[slug]] as [number, number],
    heading: heading(slug),
    statement: copy.chapters[slug].statement,
    facts: copy.chapters[slug].facts,
    action: { href: localizeHref(`/projects/${slug}`, locale), label: copy.open },
    className: `chapter-${slug}`,
    aperture: apertureOf[slug],
    children: <SceneLabels scene={slug} copy={copy.scenes} />
  });

  return (
    <Reel wide={total(0)} tall={total(1)}>
      <Lens />

      {/* The head script and the reel light it with the hour in Riyadh. */}
      <section
        id="top"
        className="panel chapter chapter-name"
        aria-labelledby="home-title"
        data-chapter=""
        data-light=""
        data-hour="fajr"
        data-opens="fajr"
        data-aperture="slit"
        data-wide={LENGTHS.name[0]}
        data-tall={LENGTHS.name[1]}
        suppressHydrationWarning
      >
        <div className="frame">
          <Word word="name" locale={locale} size={size.name} />
          <div className="hello">
            <h1 id="home-title" className="hello-name">
              {copy.opening.name}
            </h1>
            <p className="hello-role">{copy.opening.role}</p>
            <p className="hello-light">
              {copy.opening.light} <RiyadhClock locale={locale} />
            </p>
            <div className="hello-doors">
              <Glass as="span">
                <Link href={localizeHref("/projects", locale)} className="btn btn-glass">
                  {copy.concepts.all}
                </Link>
              </Glass>
              <OpenAsk>{copy.bar.ask}</OpenAsk>
            </div>
          </div>
        </div>
      </section>

      <Chapter {...chapter("raqmi")} />
      <Chapter {...chapter("chatub")} />
      <Chapter {...chapter("althil")} />
      <Chapter {...chapter("stadium")} />
      <Chapter {...chapter("absher-insight-ai")} />

      <section
        id="concepts"
        className="panel chapter chapter-concepts"
        aria-labelledby="concepts-title"
        data-chapter=""
        data-hour="layl"
        data-wide={LENGTHS.concepts[0]}
        data-tall={LENGTHS.concepts[1]}
      >
        <div className="frame">
          <div className="sky plate-sky" aria-hidden="true" />
          <ul className="concepts">
            {CONCEPTS.map((slug, index) => (
              <li key={slug}>
                <Link
                  href={localizeHref(`/projects/${slug}`, locale)}
                  className="concept"
                  prefetch={false}
                  aria-label={`${heading(slug)}. ${copy.concepts.lines[slug]}`}
                  style={{ "--row-wide": ROWS.wide[index], "--row-tall": ROWS.tall[index] } as React.CSSProperties}
                >
                  <Word word={slug} locale={locale} hollow>
                    <span className="concept-line">{copy.concepts.lines[slug]}</span>
                  </Word>
                </Link>
              </li>
            ))}
          </ul>
          <div className="say">
            <div>
              <h2 id="concepts-title" className="statement">
                {copy.concepts.statement}
              </h2>
              <p className="facts">{copy.concepts.facts}</p>
            </div>
            <div className="leave">
              <Glass as="span">
                <Link href={localizeHref("/projects", locale)} className="btn btn-glass">
                  {copy.concepts.all}
                </Link>
              </Glass>
            </div>
          </div>
        </div>
      </section>

      <Closing locale={locale} chapter />
    </Reel>
  );
}
