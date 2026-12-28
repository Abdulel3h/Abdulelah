"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useGuideMessage } from "@/components/agent/useGuideMessage";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Icon } from "@/components/madda/icons";
import { useTurnstile } from "@/components/security/useTurnstile";
import { siteConfig } from "@/data/site";
import { AGENT_CONTACT_INTENTS, CONTACT_MAX_LENGTHS } from "@/lib/contact";
import "@/app/fields.css";

/** The short message form inside «اسأل». Delivered by email, never to the AI. */
export function Message({ onClose, onLeave }: { onClose: () => void; onLeave: () => void }) {
  const { t, href, locale } = useI18n();
  const c = t.agent.contactForm;
  const first = useRef<HTMLInputElement>(null);
  const section = useRef<HTMLElement>(null);
  const { containerRef, getToken } = useTurnstile();
  const { intent, choose, isSending, status, submit } = useGuideMessage({ locale, getToken });
  const refused =
    status === "unverified" ? c.unverified : status === "rate_limited" ? c.rateLimited : status === "invalid" ? c.invalid : "";

  useEffect(() => {
    if (intent) first.current?.focus();
    else section.current?.querySelector<HTMLElement>("fieldset button")?.focus({ preventScroll: true });
    section.current?.scrollIntoView({ block: "nearest" });
  }, [intent]);

  return (
    <section ref={section} id="agent-contact" aria-labelledby="ask-message-title" className="ask-message" data-hour="paper">
      <header>
        <div>
          <h3 id="ask-message-title">{c.title}</h3>
          <p>{c.body}</p>
        </div>
        <button type="button" onClick={onClose} className="round" aria-label={c.close}>
          <Icon name="close" />
        </button>
      </header>

      {intent ? (
        <form onSubmit={submit}>
          <p className="ask-topic">
            <span>
              {c.intentLabel}: <b>{c.intents[intent]}</b>
            </span>
            <button type="button" className="link" onClick={() => choose(null)}>
              {c.change}
            </button>
          </p>

          <div className="field">
            <label htmlFor="ask-name">{c.name}</label>
            <input ref={first} id="ask-name" required name="name" dir="auto" autoComplete="name" maxLength={CONTACT_MAX_LENGTHS.name} />
          </div>
          <div className="field">
            <label htmlFor="ask-email">{c.email}</label>
            <input
              id="ask-email"
              required
              type="email"
              name="email"
              dir="ltr"
              inputMode="email"
              autoComplete="email"
              spellCheck={false}
              maxLength={CONTACT_MAX_LENGTHS.email}
            />
          </div>
          <div className="field">
            <label htmlFor="ask-company">
              {c.company} <span>({c.optional})</span>
            </label>
            <input id="ask-company" name="company" dir="auto" autoComplete="organization" maxLength={CONTACT_MAX_LENGTHS.company} />
          </div>
          <div className="field">
            <label htmlFor="ask-text">{c.message}</label>
            <textarea
              id="ask-text"
              required
              name="message"
              dir="auto"
              rows={4}
              maxLength={CONTACT_MAX_LENGTHS.message}
              placeholder={c.messagePlaceholder}
            />
          </div>

          {/* Honeypot: invisible, unfocusable and absent from the accessibility tree. */}
          <div aria-hidden="true" inert className="trap">
            <label htmlFor="ask-website">Website</label>
            <input id="ask-website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <div ref={containerRef} className="check" />

          <div role="status" aria-live="polite">
            {status === "success" ? (
              <p className="field-done">
                <Icon name="check" />
                {c.success}
              </p>
            ) : null}
            {refused ? <p className="field-error">{refused}</p> : null}
            {status === "error" ? (
              <p className="field-error">
                {c.error}{" "}
                <a href={`mailto:${siteConfig.email}`} className="link ltr" lang="en">
                  {siteConfig.email}
                </a>
              </p>
            ) : null}
          </div>

          <button type="submit" disabled={isSending} className="btn">
            {isSending ? c.sending : c.submit}
          </button>
        </form>
      ) : (
        <fieldset>
          <legend>{c.intentLegend}</legend>
          <div className="chips">
            {AGENT_CONTACT_INTENTS.map((option) => (
              <button key={option} type="button" className="chip" onClick={() => choose(option)}>
                {c.intents[option]}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <p>
        <Link href={href("/privacy")} className="link" onClick={onLeave}>
          {c.privacy}
        </Link>
      </p>
    </section>
  );
}
