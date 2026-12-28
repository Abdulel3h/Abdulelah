import type { ReactNode } from "react";
import { Icon } from "@/components/madda/icons";
import { Part, Stations } from "@/components/madda/Paper";
import { Gate } from "@/components/madda/work/Gate";
import { mixed, phrase } from "@/components/site/mixed";
import type { ProjectStory, StoryFigure } from "@/data/projects";
import type { Locale } from "@/lib/i18n/config";

/*
 * The longer story Raqmi tells (data/projects.ts → ProjectStory). Each block is
 * plain, ordered text first; a drawing only shows what the text says, and
 * figures always appear with their scope.
 */

type Block<K extends keyof ProjectStory> = { story: NonNullable<ProjectStory[K]>; locale: Locale };

function Figures({ figures }: { figures: StoryFigure[] }) {
  return (
    <ul className="figures">
      {figures.map((figure) => (
        <li key={`${figure.value}-${figure.label}`}>
          <b className="ltr num" lang="en">
            {figure.value}
          </b>
          <span>{figure.label}</span>
        </li>
      ))}
    </ul>
  );
}

function Scope({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="scope">
      <b>{label}</b> {children}
    </p>
  );
}

/** From a plain question to one that must be refused. */
export function Requests({ story, locale }: Block<"requests">) {
  return (
    <Part id="requests" title={story.title} lead={story.intro}>
      <ol className="asks">
        {story.items.map((item) => (
          <li key={item.text} data-tone={item.tone}>
            <p>{phrase(item.text, locale)}</p>
            <p>{mixed(item.outcome, locale)}</p>
          </li>
        ))}
      </ol>
      <p className="turn">{story.question}</p>
    </Part>
  );
}

/** The principle at full width, in the project's own hour. */
export function Principle({ story, locale }: Block<"principle">) {
  return (
    <section className="principle" aria-labelledby="principle" data-hour="sabah" data-edge="">
      <h2 id="principle">{story.kicker}</h2>
      <p className="principle-lines">
        <span>{story.lines[0]}</span> <span>{story.lines[1]}</span>
      </p>
      <p className="text">{mixed(story.body, locale)}</p>
    </section>
  );
}

export function Architecture({ story, locale, label }: Block<"architecture"> & { label: string }) {
  return (
    <>
      <Stations
        label={label}
        items={story.groups.map((group) => ({
          name: group.label,
          decisive: group.decisive,
          body: (
            <ol>
              {group.steps.map((step) => (
                <li key={step}>{mixed(step, locale)}</li>
              ))}
            </ol>
          )
        }))}
      />
      <div className="ends">
        <p>{story.outcomesLabel}</p>
        <ul>
          {story.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
        <p className="text">{mixed(story.note, locale)}</p>
      </div>
    </>
  );
}

export function Boundary({ story, locale, project }: Block<"boundary"> & { project: string }) {
  return (
    <section className="part part-wide" aria-labelledby="boundary">
      <div className="part-head">
        <h2 id="boundary" className="part-title">
          {story.title}
        </h2>
        <div className="part-lead">
          <p>{mixed(story.intro, locale)}</p>
          <p>{mixed(story.body, locale)}</p>
          <p>{mixed(story.counterpart, locale)}</p>
        </div>
      </div>
      {story.gate ? <Gate id="boundary" project={project} rows={story.rows} gate={story.gate} locale={locale} /> : null}
    </section>
  );
}

/** Every case is a bead on the line; the ones that failed are hollow. */
export function Evaluation({ story, locale, scope }: Block<"evaluation"> & { scope: string }) {
  return (
    <Part id="evaluation" title={story.title} lead={mixed(story.intro, locale)}>
      <p className="score">
        <span className="ltr num" lang="en">
          <b>{story.passed}</b> / {story.total}
        </span>
        <span>
          {story.passed} {story.passedLabel}
          {locale === "ar" ? "، " : ", "}
          {story.total - story.passed} {story.failedLabel}
        </span>
      </p>
      <div className="beads" aria-hidden="true" data-watch="">
        {Array.from({ length: story.total }, (_, index) => (
          <i key={index} className={index < story.passed ? undefined : "missed"} />
        ))}
      </div>
      <p className="text">{mixed(story.providers, locale)}</p>
      <Figures figures={story.figures} />
      <Scope label={scope}>{mixed(story.scope, locale)}</Scope>
    </Part>
  );
}

export function Failures({ story, locale }: Block<"failures">) {
  return (
    <Part id="failures" title={story.title} lead={mixed(story.body, locale)}>
      <p className="small-title">{story.casesLabel}</p>
      <ol className="missed-list">
        {story.cases.map((item) => (
          <li key={item}>{phrase(item, locale)}</li>
        ))}
      </ol>
      <p className="text missed-how">{mixed(story.detail, locale)}</p>
    </Part>
  );
}

/** Four guards before the model and one after it, as posts on the line. */
export function Guardrails({ story, locale, scope, model }: Block<"guardrails"> & { scope: string; model: string }) {
  const before = story.layers.length - 1;

  return (
    <Part id="guardrails" title={story.title} lead={story.intro}>
      <ol className="guards" style={{ "--n": story.layers.length + 1 } as React.CSSProperties}>
        {story.layers.map((layer, index) => (
          <li key={layer} style={{ "--slot": index < before ? index + 1 : index + 2 } as React.CSSProperties}>
            {layer}
          </li>
        ))}
      </ol>
      <p className="guards-model" aria-hidden="true" style={{ "--n": story.layers.length + 1, "--slot": before + 1 } as React.CSSProperties}>
        <span>{model}</span>
      </p>
      <Figures figures={story.figures} />
      <Scope label={scope}>{mixed(story.scope, locale)}</Scope>
    </Part>
  );
}

export function Checks({ story, locale, scope }: Block<"checks"> & { scope: string }) {
  return (
    <Part id="checks" title={story.title} lead={mixed(story.intro, locale)}>
      <div className="checks">
        <code lang="en" dir="ltr">
          {story.subject}
        </code>
        <ol>
          {story.steps.map((step) => (
            <li key={step}>
              <Icon name="check" />
              {step}
            </li>
          ))}
        </ol>
        <p>
          <b>{story.outcomes[0]}</b> <span>{story.outcomes[1]}</span>
        </p>
      </div>
      <Figures figures={story.figures} />
      <Scope label={scope}>{mixed(story.scope, locale)}</Scope>
    </Part>
  );
}

export function Providers({ story, locale }: Block<"providers">) {
  return (
    <Part id="providers" title={story.title}>
      <ul className="columns">
        {story.items.map((item) => (
          <li key={item.name}>
            <h3 className="ltr" lang="en">
              {item.name}
            </h3>
            <p>{mixed(item.body, locale)}</p>
          </li>
        ))}
      </ul>
      <p className="text">{mixed(story.note, locale)}</p>
    </Part>
  );
}
