import Link from "next/link";
import { ProjectViewRecorder } from "@/components/agent/ProjectViewRecorder";
import { TrackedLink } from "@/components/analytics/TrackedLink";
import { Glass } from "@/components/glass/Glass";
import { Lens } from "@/components/lens/Lens";
import { SceneLabels } from "@/components/lens/SceneLabels";
import { Closing } from "@/components/madda/Closing";
import { Icon } from "@/components/madda/icons";
import { Part, Points, Stations } from "@/components/madda/Paper";
import { Word, type WordSize } from "@/components/madda/Word";
import {
  Architecture,
  Boundary,
  Checks,
  Evaluation,
  Failures,
  Guardrails,
  Principle,
  Providers,
  Requests
} from "@/components/madda/work/Story";
import { mixer } from "@/components/site/mixed";
import { ProjectName } from "@/components/site/primitives";
import { getProjects, type LocalizedProject } from "@/data/projects";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { projectBriefs, siteCopy } from "@/lib/i18n/experience";
import { maddaCopy, type MaddaCopy } from "@/lib/i18n/experience/madda";
import { apertureOf } from "@/lib/lens/aperture";
import { pictureOf } from "@/lib/lens/pictures";
import { hourOf, projectOrder, type ProjectWord } from "@/lib/madda/hours";
import { cn } from "@/lib/utils";
import "@/app/pages.css";
import "@/app/work.css";

/** The word is the title. Its horizon leaves the ground to the sentence and the sheet of facts. */
const SIZE: Record<Locale, WordSize> = {
  ar: { k: [0.52, 0.76], base: [0.55, 0.4] },
  en: { k: [0.58, 0.82], base: [0.55, 0.4] }
};

/** What was captured from each running prototype. All are 1280 wide. */
const shotsOf = (text: MaddaCopy["project"]): Partial<Record<ProjectWord, { name: string; height: number; alt: string; says: string }[]>> => ({
  chatub: [{ name: "chatub-talk", height: 400, alt: text.talkAlt, says: text.talk }],
  althil: [
    { name: "althil-analysis", height: 800, alt: text.analysis, says: `${text.analysis} ${text.capture}` },
    { name: "althil-report", height: 897, alt: text.report, says: text.report }
  ],
  stadium: [{ name: "stadium-window", height: 720, alt: text.windowAlt, says: text.window }]
});

/** The next project, seen through a line that starts to open. */
function Next({ project, locale }: { project: LocalizedProject; locale: Locale }) {
  const copy = maddaCopy(locale);
  const slug = project.slug as ProjectWord;

  return (
    <nav className="next" aria-label={copy.project.next} data-watch="">
      <Link
        href={localizeHref(`/projects/${slug}`, locale)}
        className="next-link panel"
        data-hour={hourOf[slug]}
        // Its words are hidden until it opens; its name never is.
        aria-label={`${copy.project.next} ${project.title}`}
      >
        <span className="next-says">
          <span>{copy.project.next}</span>
          <b>
            <ProjectName name={project.name} />
          </b>
        </span>
        <Word word={slug} locale={locale} hollow={project.status === "concept"} className="word-wait" />
      </Link>
    </nav>
  );
}

/**
 * A project: its word and its picture on the first screen with everything a
 * reviewer looks for first, then the study on paper in the order the questions
 * are asked, then the next project.
 */
export function Project({ project, locale }: { project: LocalizedProject; locale: Locale }) {
  const dict = getDictionary(locale);
  const site = siteCopy(locale);
  const text = site.caseStudy;
  const copy = maddaCopy(locale);
  const brief = projectBriefs(locale)[project.slug];
  const mix = mixer(locale);
  const slug = project.slug as ProjectWord;
  const hour = hourOf[slug];
  const concept = project.status === "concept";
  const story = project.story;
  const all = getProjects(locale);
  const at = projectOrder.indexOf(slug);
  const beside = (step: number) =>
    all.find((item) => item.slug === projectOrder[(at + step + projectOrder.length) % projectOrder.length]) as LocalizedProject;
  const previous = beside(-1);
  const statement = concept ? brief.line : copy.chapters[slug as keyof typeof copy.chapters].statement;
  const code = project.links.github;
  const shots = shotsOf(copy.project)[slug] ?? [];
  const door = code ? (
    <Glass as="span">
      <TrackedLink
        href={code}
        external
        event="evidence_opened"
        props={{ project: slug, type: "repository", source: "case-study-header" }}
        className="btn btn-glass"
      >
        <Icon name="code" />
        {site.home.work.openCode}
        <span className="sr"> ({dict.common.opensInNewTab})</span>
      </TrackedLink>
    </Glass>
  ) : null;

  return (
    <div className="whole">
      <ProjectViewRecorder slug={slug} name={project.name} category={project.domain} />

      <header
        className={cn("panel opened", `opened-${slug}`)}
        data-hour={hour}
        data-opens={hour}
        data-plate={concept ? "horizon" : slug}
        data-aperture={apertureOf[slug]}
        data-picture={pictureOf[slug]}
      >
        <Lens plate />
        <div className="frame">
          <Word word={slug} locale={locale} size={SIZE[locale]} hollow={concept} className="word-enter" />
          <div className="say">
            <div>
              <h1 className="opened-name">
                <ProjectName name={project.name} />
                {project.altName ? (
                  <span className="opened-other">
                    {" "}
                    <ProjectName name={project.altName} />
                  </span>
                ) : null}
              </h1>
              <p className="statement">{mix(statement)}</p>
            </div>
            <div className="slab">
              <ul className="facts">
                <li>
                  {concept ? (
                    copy.project.unbuilt
                  ) : (
                    <>
                      {dict.status[project.status]}
                      {locale === "ar" ? "، " : ", "}
                      <span className="num">{project.year}</span>
                    </>
                  )}
                </li>
                <li>{mix(copy.index.proof[slug])}</li>
                <li>{mix(project.role)}</li>
              </ul>
              {door}
            </div>
          </div>
        </div>
        <SceneLabels scene={slug} copy={copy.scenes} locale={locale} />
      </header>

      <div className="paper study" data-hour="paper" data-edge="">
        <Part id="in-lines" title={text.inLines} className="part-first">
          <dl className="brief">
            {[
              [text.problem, brief.problem],
              [text.built, brief.built],
              [text.role, brief.role],
              [text.result, brief.result]
            ].map(([label, line]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{mix(line)}</dd>
              </div>
            ))}
          </dl>
        </Part>

        {shots.length ? (
          <section className="shots" aria-labelledby="captures">
            <h2 id="captures" className="part-title">
              {copy.project.captures}
            </h2>
            {shots.map(({ name, height: high, alt, says }) => (
              <figure key={name}>
                {/* eslint-disable-next-line @next/next/no-img-element -- already an AVIF at its own size */}
                <img src={`/images/projects/${name}.avif`} width={1280} height={high} alt={alt} loading="lazy" decoding="async" />
                <figcaption>{mix(says)}</figcaption>
              </figure>
            ))}
          </section>
        ) : null}

        {story?.requests ? <Requests story={story.requests} locale={locale} /> : null}
        {story?.principle ? <Principle story={story.principle} locale={locale} /> : null}

        <section className="part part-wide" aria-labelledby="how">
          <h2 id="how" className="part-title">
            {text.how}
          </h2>
          {story?.architecture ? (
            <Architecture story={story.architecture} locale={locale} label={text.how} />
          ) : (
            <Stations
              label={text.how}
              items={project.flow.map((step, index) => ({
                name: text.stages[Math.min(index, text.stages.length - 1)],
                body: <p>{mix(step)}</p>
              }))}
            />
          )}
        </section>

        {story?.boundary ? <Boundary story={story.boundary} locale={locale} project={slug} /> : null}
        {story?.evaluation ? <Evaluation story={story.evaluation} locale={locale} scope={text.scope} /> : null}
        {story?.failures ? <Failures story={story.failures} locale={locale} /> : null}

        <Part id="decisions" title={text.decisions}>
          <ul className="columns">
            {project.decisions.map((decision) => (
              <li key={decision.title}>
                <h3>{mix(decision.title)}</h3>
                <p>{mix(decision.body)}</p>
              </li>
            ))}
          </ul>
        </Part>

        <section className="honest" aria-labelledby="honest">
          <h2 id="honest" className="part-title">
            {text.honest}
          </h2>
          <div className="honest-columns">
            <div>
              <h3>{text.notClaimed}</h3>
              <p>{mix(project.notClaimed)}</p>
            </div>
            <div>
              <h3>{text.limitations}</h3>
              <Points items={project.limitations.map(mix)} />
            </div>
            <div>
              <h3>{text.next}</h3>
              <Points items={project.next.map(mix)} />
            </div>
          </div>
        </section>

        <Part id="evidence" title={text.evidence} lead={mix(project.statusDetail)}>
          <ul className="doors">
            {project.evidence.map((item) => {
              const external = Boolean(item.href?.startsWith("http"));
              const body = (
                <span>
                  <b>{mix(item.label)}</b>
                  <span>{mix(item.detail)}</span>
                </span>
              );

              return (
                <li key={`${item.kind}-${item.label}`}>
                  {item.href ? (
                    <TrackedLink
                      href={external ? item.href : localizeHref(item.href, locale)}
                      external={external}
                      event="evidence_opened"
                      props={{ project: slug, type: item.kind, source: "case-study" }}
                      className="door"
                    >
                      {body}
                      <Icon name={external ? "out" : "next"} />
                      {external ? <span className="sr">({dict.common.opensInNewTab})</span> : null}
                    </TrackedLink>
                  ) : (
                    <div className="door">{body}</div>
                  )}
                </li>
              );
            })}
          </ul>

          <h3 className="small-title">{text.stack}</h3>
          <ul className="stack">
            {project.technologies.map((technology) => (
              <li key={technology}>{mix(technology)}</li>
            ))}
          </ul>
          {project.technologiesNote ? <p className="text">{mix(project.technologiesNote)}</p> : null}
        </Part>

        {/* For whoever is checking, not for whoever is reading: one step away, never two. */}
        {story ? (
          <details className="record">
            <summary>
              <span>
                <b>{text.depth}</b>
                <span>{text.depthHint}</span>
              </span>
              <Icon name="plus" />
            </summary>
            <div className="record-parts">
              <Part id="capabilities" title={text.capabilities}>
                <Points items={project.capabilities.map(mix)} />
              </Part>
              {story.guardrails ? <Guardrails story={story.guardrails} locale={locale} scope={text.scope} model={copy.project.model} /> : null}
              {story.checks ? <Checks story={story.checks} locale={locale} scope={text.scope} /> : null}
              {story.providers ? <Providers story={story.providers} locale={locale} /> : null}
            </div>
          </details>
        ) : null}

        {project.lesson || project.quote ? (
          <blockquote className="lesson">
            {site.quote.open}
            {mix(project.lesson ?? project.quote ?? "")}
            {site.quote.close}
          </blockquote>
        ) : null}

        <details className="record">
          <summary>
            <span>
              <b>{text.full}</b>
              <span>{text.fullHint}</span>
            </span>
            <Icon name="plus" />
          </summary>
          <div className="record-body">
            <div>
              {[
                [text.context, project.context],
                [text.problem, project.problem],
                [text.built, project.solution],
                [text.result, project.outcome]
              ].map(([label, line]) => (
                <section key={label}>
                  <h3>{label}</h3>
                  <p>{mix(line)}</p>
                </section>
              ))}
            </div>
            <div>
              {[
                { label: text.constraints, items: project.constraints },
                { label: text.responsibilities, items: project.responsibilities },
                { label: text.approach, items: project.approach }
              ].map(({ label, items }) => (
                <section key={label}>
                  <h3>{label}</h3>
                  <Points items={items.map(mix)} />
                </section>
              ))}
            </div>
          </div>
        </details>

        <p className="study-ways">
          <Link href={localizeHref("/projects", locale)} className="link">
            {copy.project.all}
          </Link>
          <Link href={localizeHref(`/projects/${previous.slug}`, locale)} className="link">
            {text.previousProject}: <ProjectName name={previous.name} />
          </Link>
          <Link href={localizeHref("/contact", locale)} className="link">
            {text.discuss}
          </Link>
        </p>
      </div>

      <Next project={beside(1)} locale={locale} />
      <Closing locale={locale} />
    </div>
  );
}
