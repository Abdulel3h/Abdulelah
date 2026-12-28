import Link from "next/link";
import { Word } from "@/components/madda/Word";
import { ProjectName } from "@/components/site/primitives";
import type { LocalizedProject } from "@/data/projects";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { hourOf, type ProjectWord } from "@/lib/madda/hours";

/** A project named somewhere else on the site: a strip of its hour, with its word on it. */
export function Band({ project, locale }: { project: LocalizedProject; locale: Locale }) {
  const slug = project.slug as ProjectWord;

  return (
    <Link href={localizeHref(`/projects/${slug}`, locale)} className="band" data-hour={hourOf[slug]} data-watch="" prefetch={false}>
      <Word word={slug} locale={locale} hollow={project.status === "concept"} className="word-wait" />
      <span className="band-says">
        <b>
          <ProjectName name={project.name} />
        </b>
        <span>
          {getDictionary(locale).status[project.status]}
          {locale === "ar" ? "، " : ", "}
          <span className="num">{project.year}</span>
        </span>
      </span>
    </Link>
  );
}
