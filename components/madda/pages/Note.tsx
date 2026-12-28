import Link from "next/link";
import { AskDoor } from "@/components/madda/AskDoor";
import { Closing } from "@/components/madda/Closing";
import { Icon } from "@/components/madda/icons";
import { Part, Points } from "@/components/madda/Paper";
import { Shelf } from "@/components/madda/pages/Notes";
import { mixer } from "@/components/site/mixed";
import type { BlogPost } from "@/data/blog";
import { getBlogText, localizeBlogPost } from "@/data/blog.ar";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { siteCopy } from "@/lib/i18n/experience";
import "@/app/pages.css";

/**
 * One note. Its title is a sentence, and sentences do not stretch: it stands
 * on a line of its own that leaves the page. The text is the author's, as
 * written, on paper; the mark's line in the bar is the reading position.
 */
export function Note({ post, related, locale }: { post: BlogPost; related: BlogPost[]; locale: Locale }) {
  const dict = getDictionary(locale);
  const text = getBlogText(locale);
  const copy = siteCopy(locale).notes;
  const mix = mixer(locale);
  const view = localizeBlogPost(post, locale);

  return (
    <>
      <article aria-labelledby="article-title" className="note">
        <header className="panel front front-note" data-hour="layl" data-opens="layl" data-edge="">
          <div className="note-head">
            <p>
              <Link href={localizeHref("/blog", locale)} className="link">
                {dict.nav.notes}
              </Link>
            </p>
            <h1 id="article-title">{mix(view.title)}</h1>
            <span className="note-line" aria-hidden="true" />
            <p className="note-sub">{mix(view.subtitle)}</p>
            <ul className="note-facts">
              <li>
                <time dateTime={post.date} className="num">
                  {view.dateLabel}
                </time>
              </li>
              <li>{view.readingTime}</li>
              <li>{view.categoryLabel}</li>
              <li>
                {text.forAudiences} {view.audienceLabels.join(copy.audienceSeparator)}
              </li>
              {post.sourceUrl ? (
                <li>
                  <a href={post.sourceUrl} target="_blank" rel="noopener noreferrer" className="link">
                    {copy.source}: {post.sourceName ?? post.sourceUrl}
                    <span className="sr"> ({dict.common.opensInNewTab})</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </header>

        <div className="paper" data-hour="paper" data-edge="">
          <div className="part">
            <p className="part-body note-intro">{mix(view.content.intro)}</p>
          </div>

          {view.content.sections.map((section, index) => (
            <Part key={section.heading} id={`part-${index + 1}`} title={mix(section.heading)} className="part-note">
              <p className="text">{mix(section.body)}</p>
              {section.bullets?.length ? <Points items={section.bullets.map(mix)} /> : null}
            </Part>
          ))}

          <aside aria-label={copy.takeaway} className="takeaway">
            <p>{copy.takeaway}</p>
            <p>{mix(view.content.takeaway)}</p>
          </aside>

          <ul className="doors doors-two">
            <li>
              <AskDoor title={copy.askGuide} prompt={text.articlePrompt(view.title)} send={false} />
            </li>
            <li>
              <Link href={localizeHref("/projects", locale)} className="door">
                <b>{text.viewRelatedProjects}</b>
                <Icon name="next" />
              </Link>
            </li>
          </ul>
        </div>
      </article>

      <Shelf id="related" title={copy.related} posts={related} locale={locale} all />
      <Closing locale={locale} />
    </>
  );
}
