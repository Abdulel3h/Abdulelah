"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { useGuide } from "@/components/agent/useGuide";
import { useKeyboardInset } from "@/components/agent/useKeyboardInset";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Answer } from "@/components/madda/ask/Answer";
import type { AskRequest } from "@/components/madda/ask/Ask";
import { Message } from "@/components/madda/ask/Message";
import { Icon, type IconName } from "@/components/madda/icons";
import { useTurnstile } from "@/components/security/useTurnstile";
import { siteConfig } from "@/data/site";
import { useSession } from "@/lib/agent/session-memory";
import { trackEvent } from "@/lib/analytics";
import { otherLocale, switchLocaleHref } from "@/lib/i18n/config";
import type { MaddaCopy } from "@/lib/i18n/experience/madda";
import { format, joinNames } from "@/lib/i18n/format";
import { askEntries, read, type AskAction, type AskEntry } from "@/lib/madda/ask";
import { going } from "@/lib/madda/going";
import type { SearchIndexItem } from "@/lib/search-index";
import { restoreFocus } from "@/lib/ui-events";
import type { AgentAction, AgentChatMessage } from "@/types/agent";
import "@/app/ask.css";

type Row = { id: string; group: string; icon?: IconName; label: ReactNode; hint?: string } & ({ prompt: string } | { entry: AskEntry });

const ICONS: Record<AskAction, IconName> = {
  "cv-engineer": "down",
  "cv-specialist": "down",
  github: "out",
  email: "mail",
  language: "next",
  clear: "again"
};

/** The pages the bar has no room for. */
const PLACES = ["page-achievements", "page-skills", "page-notes"];
const MOST = 7;

/**
 * The panel: a dialog whose field is a combobox. Places on the site answer as
 * you type; the question itself goes to the guide, and the conversation takes
 * the list's place. It stays mounted after its first use, so closing it does
 * not lose what was said.
 */
export default function Panel({
  index,
  copy,
  open,
  onOpenChange,
  returnRef,
  request,
  typed,
  onReady
}: {
  index: SearchIndexItem[];
  copy: MaddaCopy["ask"];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  returnRef: MutableRefObject<HTMLElement | null>;
  request: AskRequest | null;
  typed: string;
  onReady: () => void;
}) {
  const { t, locale } = useI18n();
  const a = t.agent;
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const { containerRef, getToken } = useTurnstile();
  const { messages, isLoading, mode, project, send, clear } = useGuide({ copy: a, locale, getToken });
  const { projects: seen, ready: remembers } = useSession();
  const [query, setQuery] = useState(typed);
  const [at, setAt] = useState(0);
  const [writing, setWriting] = useState(false);
  const [notice, setNotice] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const keyboard = useKeyboardInset(open);
  const talking = messages.length > 0 || writing;

  useEffect(onReady, [onReady]);

  const entries = useMemo(() => {
    const action = (id: AskAction, label: string, keywords: string): AskEntry => ({ id: `action-${id}`, group: "actions", label, keywords, action: id });

    return askEntries(index, [
      action("cv-engineer", t.search.actions.engineerCv, "cv resume engineer download pdf سيرة تنزيل"),
      action("cv-specialist", t.search.actions.specialistCv, "cv resume specialist download pdf سيرة تنزيل"),
      action("github", t.search.actions.github, "github code repositories source كود"),
      action("email", t.search.actions.email, "email contact mail بريد تواصل"),
      action("language", copy.language, "language"),
      action("clear", copy.clear, "conversation chat")
    ]);
  }, [index, t, copy]);

  const rows = useMemo<Row[]>(() => {
    const go = (entry: AskEntry): Row => ({
      id: entry.id,
      group: entry.group,
      icon: entry.action ? ICONS[entry.action] : undefined,
      label: entry.label,
      hint: entry.hint,
      entry
    });

    if (!query.trim()) {
      if (talking) return [];

      const starters = a.suggestions.slice(0, 4).map((prompt, number): Row => ({ id: `ask-${number}`, group: "questions", icon: "ask", label: prompt, prompt }));
      const places = PLACES.map((id) => entries.find((entry) => entry.id === id)).filter((entry): entry is AskEntry => Boolean(entry));

      // What this visit has opened decides what to read next (kept in this tab only).
      const work = entries.filter((entry) => entry.group === "projects");
      const opened = remembers ? seen.map((item) => work.find((entry) => entry.id === `project-${item.slug}`)?.label ?? item.name) : [];
      const next = work.find((entry) => !seen.some((item) => entry.id === `project-${item.slug}`));
      const onward: Row[] = !opened.length
        ? []
        : next
          ? [{ ...go(next), label: format(t.readingPath.nextTitle, { names: joinNames(opened, locale, t.readingPath.andMore), next: next.label }), hint: undefined }]
          : [{ id: "ask-all-seen", group: "questions", icon: "ask", label: t.readingPath.allSeenBody, prompt: t.readingPath.allSeenPrompt }];

      return [...onward, ...starters, ...places.map(go)];
    }

    const { question, matches, asks } = read(entries, query);
    const known = matches.filter((entry) => entry.action !== "clear" || talking);
    const ask: Row[] = question
      ? [
          {
            id: "ask-this",
            group: "questions",
            icon: "ask",
            label: (
              <>
                {copy.guide}: <q dir="auto">{question}</q>
              </>
            ),
            prompt: question
          }
        ]
      : [];

    if (talking) return [...ask, ...known.slice(0, 3).map(go)];

    return asks ? [...ask, ...known.slice(0, MOST).map(go)] : [...known.slice(0, MOST).map(go), ...ask];
  }, [query, talking, a, entries, remembers, seen, t, locale, copy]);

  const chosen = rows[Math.min(at, rows.length - 1)];

  /** New words, new list: the choice goes back to its first row. */
  function write(text: string) {
    setQuery(text);
    setAt(0);
  }

  function ask(prompt: string) {
    if (!prompt.trim() || isLoading) return;

    setNotice("");
    setWriting(false);
    write("");
    void send(prompt);

    // On a phone the keyboard steps back so the answer has the screen.
    if (window.matchMedia("(hover: none)").matches) field.current?.blur();
    else field.current?.focus();
  }

  // A question brought in from the page. The timer lets a strict double run cancel the first.
  const asking = useRef(ask);

  useEffect(() => {
    asking.current = ask;
  });

  useEffect(() => {
    if (!request?.prompt) return;

    const timer = window.setTimeout(() => {
      if (request.send) asking.current(request.prompt);
      else write(request.prompt);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [request]);

  // The newest question goes to the top of the panel, with its answer under it.
  useLayoutEffect(() => {
    const box = body.current;
    const turn = box?.querySelector<HTMLElement>(".ask-turn:last-of-type");

    if (!open || !box || !turn) return;

    const calm = !document.documentElement.hasAttribute("data-motion");

    box.scrollTo({ top: turn.offsetTop - box.offsetTop - 4, behavior: calm ? "auto" : "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (chosen) document.getElementById(`ask-row-${chosen.id}`)?.scrollIntoView({ block: "nearest" });
  }, [chosen]);

  /** Following a link closes the panel, and focus goes with the reader to the new page. */
  function leave() {
    returnRef.current = null;
    onOpenChange(false);
  }

  function forget() {
    clear();
    write("");
    setWriting(false);
    setNotice(a.cleared);
    field.current?.focus();
  }

  function download(file: string, cv: "engineer" | "specialist") {
    trackEvent("cv_downloaded", { cv, source: "search" });

    const link = document.createElement("a");

    link.href = file;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function choose(row: Row) {
    if ("prompt" in row) return ask(row.prompt);

    const { href, action } = row.entry;

    if (action === "clear") return forget();

    write("");

    if (href) {
      leave();
      if (href !== pathname) going();
      router.push(href);
      return;
    }

    onOpenChange(false);

    if (action === "cv-engineer") download(siteConfig.resumes.engineer, "engineer");
    if (action === "cv-specialist") download(siteConfig.resumes.specialist, "specialist");
    if (action === "github") window.open(siteConfig.social.github, "_blank", "noopener,noreferrer");
    if (action === "email") window.location.assign(`mailto:${siteConfig.email}`);
    if (action === "language") window.location.assign(switchLocaleHref(pathname, otherLocale(locale)));
  }

  function onAction(action: AgentAction) {
    if (action.type === "prompt") ask(action.prompt);
    if (action.type === "contact") setWriting(true);
    if (action.type === "internal") leave();
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !rows.length) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setAt((current) => (Math.min(current, rows.length - 1) + (event.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length);
    }
  }

  // Each question with the answer that followed it.
  const turns = messages.reduce<{ question: AgentChatMessage; answer?: AgentChatMessage }[]>((all, message) => {
    if (message.role === "user") all.push({ question: message });
    else if (all.length) all[all.length - 1].answer = message;

    return all;
  }, []);
  const groups = rows.reduce<{ name: string; rows: Row[] }[]>((all, row) => {
    const last = all[all.length - 1];

    if (last?.name === row.group) last.rows.push(row);
    else all.push({ name: row.group, rows: [row] });

    return all;
  }, []);
  const groupLabels: Record<string, string> = { ...t.search.groups, questions: a.suggestionsTitle };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) write("");
      }}
    >
      <Dialog.Portal>
        <Veil />
        <Dialog.Content
          asChild
          aria-describedby="ask-says"
          onOpenAutoFocus={(event) => {
            event.preventDefault();

            // A finger sees the suggestions first; the keyboard comes when the field is touched.
            if (window.matchMedia("(hover: none)").matches && !(request && !request.send)) panel.current?.focus();
            else field.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            const target = returnRef.current;

            returnRef.current = null;
            event.preventDefault();

            if (target && !restoreFocus(target)) document.getElementById("main-content")?.focus({ preventScroll: true });
          }}
        >
          <section
            ref={panel}
            className="ask glass glass-day"
            data-hour="paper"
            data-talking={talking ? "" : undefined}
            style={keyboard ? { bottom: keyboard + 8 } : undefined}
          >
            <header>
              <Dialog.Title>{copy.title}</Dialog.Title>
              {talking ? (
                <button type="button" className="chip" onClick={forget} aria-label={a.clearLabel}>
                  <Icon name="again" />
                  {a.clear}
                </button>
              ) : null}
              <Dialog.Close className="round" aria-label={a.close}>
                <Icon name="close" />
              </Dialog.Close>
            </header>
            <p id="ask-says" className={talking ? "ask-says" : "sr"}>
              {mode === "blocked" ? a.subtitleBlocked : a.subtitle}
            </p>

            <form
              className="ask-field"
              onSubmit={(event) => {
                event.preventDefault();
                if (chosen) choose(chosen);
              }}
            >
              <input
                ref={field}
                type="text"
                role="combobox"
                aria-label={copy.label}
                aria-expanded={rows.length > 0}
                aria-controls="ask-rows"
                aria-autocomplete="list"
                aria-activedescendant={chosen ? `ask-row-${chosen.id}` : undefined}
                value={query}
                onChange={(event) => write(event.target.value)}
                onKeyDown={onKeyDown}
                placeholder={copy.placeholder}
                maxLength={1_200}
                dir="auto"
                enterKeyHint="go"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
              />
              <button type="submit" className="round" disabled={!query.trim() || isLoading} aria-label={a.send}>
                <Icon name="next" />
              </button>
            </form>

            <div ref={body} className="ask-body">
              <div id="ask-rows" role="listbox" aria-label={copy.results} hidden={!rows.length}>
                {groups.map((group) => (
                  <div key={group.rows[0].id} role="group" aria-label={groupLabels[group.name]} data-group={group.name}>
                    {group.rows.map((row) => (
                      <div
                        key={row.id}
                        id={`ask-row-${row.id}`}
                        role="option"
                        aria-selected={row === chosen}
                        onPointerMove={() => setAt(rows.indexOf(row))}
                        onClick={() => choose(row)}
                      >
                        <span>
                          <b dir="auto">{row.label}</b>
                          {row.hint ? <span dir="auto">{row.hint}</span> : null}
                        </span>
                        {row.icon ? <Icon name={row.icon} /> : null}
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              {turns.length ? (
                <div role="log" aria-live="polite" aria-relevant="additions" aria-label={a.guide} className="ask-turns">
                  {turns.map(({ question, answer }, number) => {
                    const last = number === turns.length - 1;

                    return (
                      <article key={question.id} className="ask-turn">
                        <p className="ask-question" dir="auto">
                          <span className="sr">{a.you}: </span>
                          {question.content}
                        </p>
                        {answer ? <Answer message={answer} onAction={onAction} /> : null}
                        {last && isLoading ? (
                          <p role="status" className="ask-wait">
                            <span aria-hidden="true" />
                            {a.thinking}
                          </p>
                        ) : null}
                        {last && project ? (
                          <div className="ask-more">
                            <h3>{format(a.followUpsTitle, { project: project.name })}</h3>
                            <ul className="chips">
                              {a.followUps.map((followUp) => (
                                <li key={followUp}>
                                  <button type="button" className="chip" onClick={() => ask(followUp)}>
                                    {followUp}
                                  </button>
                                </li>
                              ))}
                              <li>
                                <Link href={locale === "ar" ? `/ar/projects/${project.slug}` : `/projects/${project.slug}`} className="chip" onClick={leave}>
                                  {a.viewCaseStudy}
                                  <Icon name="next" />
                                </Link>
                              </li>
                            </ul>
                          </div>
                        ) : null}
                        {last && !isLoading && !writing ? (
                          <button type="button" className="link" onClick={() => setWriting(true)}>
                            {a.sendMessageCta}
                          </button>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              ) : null}

              {writing ? <Message onClose={() => setWriting(false)} onLeave={leave} /> : null}

              <footer>
                <div ref={containerRef} className="check" />
                <p>
                  {a.disclosure}{" "}
                  <Link href={locale === "ar" ? "/ar/privacy" : "/privacy"} onClick={leave} className="link">
                    {a.privacyLink}
                  </Link>
                </p>
                <p className="ask-keys">{copy.keys}</p>
              </footer>
            </div>

            <p role="status" className="sr">
              {notice}
            </p>
          </section>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Behind the panel: takes the click that closes it, and keeps the page from scrolling under it. */
function Veil() {
  const veil = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = veil.current;
    const hold = (event: Event) => event.preventDefault();

    element?.addEventListener("wheel", hold, { passive: false });
    element?.addEventListener("touchmove", hold, { passive: false });

    return () => {
      element?.removeEventListener("wheel", hold);
      element?.removeEventListener("touchmove", hold);
    };
  }, []);

  return <div ref={veil} className="ask-veil" aria-hidden="true" />;
}
