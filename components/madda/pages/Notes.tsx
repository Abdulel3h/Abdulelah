import Link from "next/link";
import { Closing } from "@/components/madda/Closing";
import { Word } from "@/components/madda/Word";
import { mixer } from "@/components/site/mixed";
import { blogPosts, featuredBlogPost, type BlogPost } from "@/data/blog";
import { localizeBlogPost } from "@/data/blog.ar";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { siteCopy } from "@/lib/i18n/experience";
import "@/app/pages.css";

/** Notes as rows on the night: the date, the title at a size worth choosing by, and a line that answers. */
export function Shelf({ id, title, posts, locale, all = false }: { id: string; title: string; posts: BlogPost[]; locale: Locale; all?: boolean }) {
  const mix = mixer(locale);

  return (
    <section className="shelf" aria-labelledby={id} data-hour="layl" data-edge="">
      <h2 id={id}>{title}</h2>
      <ol>
        {posts.map((post) => {
          const view = localizeBlogPost(post, locale);

          return (
            <li key={post.slug}>
              <Link href={localizeHref(`/blog/${post.slug}`, locale)} className="note-row" prefetch={false}>
                <span className="note-when">
                  <span className="num">{view.dateLabel}</span>
                  <span>{view.readingTime}</span>
                </span>
                <b>{mix(view.title)}</b>
                <span className="note-what">{mix(view.subtitle)}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      {all ? (
        <p className="onward">
          <Link href={localizeHref("/blog", locale)} className="link">
            {siteCopy(locale).notes.all}
          </Link>
        </p>
      ) : null}
    </section>
  );
}

/** The notes, at night: the one to start with stands on the word's line. */
export function Notes({ locale }: { locale: Locale }) {
  const copy = siteCopy(locale).notes;
  const mix = mixer(locale);
  const first = localizeBlogPost(featuredBlogPost, locale);
  const rest = blogPosts.filter((post) => post.slug !== featuredBlogPost.slug);

  return (
    <>
      <header className="panel front front-notes" data-hour="layl" data-opens="layl" data-edge="">
        <div className="frame">
          <Word
            word="notes"
            locale={locale}
            size={locale === "ar" ? { k: [0.4, 0.66], base: [0.5, 0.45] } : { k: [0.34, 0.6], base: [0.5, 0.45] }}
            className="word-enter"
            over={
              <div className="stands">
                <h2 className="first-note">
                  <Link href={localizeHref(`/blog/${featuredBlogPost.slug}`, locale)}>{mix(first.title)}</Link>
                </h2>
                <p className="first-says">
                  <b>{copy.featured}</b>
                  <span className="num">{first.dateLabel}</span>
                  <span>{first.readingTime}</span>
                </p>
              </div>
            }
          />
          <div className="say foot">
            <div>
              <h1 className="statement">{copy.title}</h1>
              <p className="facts">{copy.lede}</p>
            </div>
          </div>
        </div>
      </header>
      <Shelf id="library" title={copy.library} posts={rest} locale={locale} />
      <Closing locale={locale} />
    </>
  );
}
