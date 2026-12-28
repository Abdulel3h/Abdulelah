"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Icon } from "@/components/madda/icons";
import { Word } from "@/components/madda/Word";
import { useTurnstile } from "@/components/security/useTurnstile";
import {
  CONTACT_MAX_LENGTHS,
  CONTACT_PAGE_INTERESTS,
  validateContactRequest,
  type ContactField,
  type ContactFieldError,
  type ContactFieldErrors
} from "@/lib/contact";
import { trackEvent } from "@/lib/analytics";
import { localizeHref, type Locale } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import "@/app/fields.css";

type FormCopy = Dictionary["contact"]["form"];
type Status = "idle" | "sending" | "sent" | "invalid" | "rate_limited" | "verification" | "error" | "offline";

const FIELD_ORDER: ContactField[] = ["name", "email", "company", "interestType", "message"];

const subscribeNever = () => () => undefined;

/**
 * The contact form.
 *
 * - A real POST to /api/contact: with JavaScript it is sent as JSON; without
 *   it, the browser posts the form (same-origin checked on the server) and
 *   lands on a result page. Contact details never end up in a URL.
 * - Validation is shared with the server; the first invalid field receives
 *   focus and every error is tied to its field with aria-describedby.
 * - A failed send keeps everything the visitor typed.
 * - The answer is told by «تواصل» as well as in words: the message crosses its
 *   line, the halves meet when it arrives, and the line stays broken if not.
 */
export function ContactForm({ copy, locale, email }: { copy: FormCopy; locale: Locale; email: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const { containerRef, getToken } = useTurnstile();
  // false during server render and hydration, true once the script runs:
  // native validation stays on until the form can validate itself.
  const enhanced = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<ContactFieldErrors>({});

  function errorText(error: ContactFieldError | undefined, field: ContactField) {
    if (!error) return "";
    if (error === "too_long") return copy.errors.tooLong;
    if (error === "email") return copy.errors.emailInvalid;
    if (error === "interest") return copy.errors.interestInvalid;
    if (field === "name") return copy.errors.nameRequired;
    if (field === "email") return copy.errors.emailRequired;

    return copy.errors.messageRequired;
  }

  function focusFirstInvalid(fieldErrors: ContactFieldErrors) {
    const first = FIELD_ORDER.find((field) => fieldErrors[field]);

    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (status === "sending") return;

    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const validation = validateContactRequest({ ...values, source: "contact-page" });

    if (!validation.ok) {
      setErrors(validation.errors);
      setStatus("invalid");
      focusFirstInvalid(validation.errors);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const turnstileToken = await getToken();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, source: "contact-page", locale, turnstileToken })
      });
      const payload = (await response.json().catch(() => ({}))) as {
        code?: string;
        errors?: ContactFieldErrors;
      };

      if (response.ok) {
        form.reset();
        setStatus("sent");
        trackEvent("contact_submitted", { source: "contact-page" });
        window.requestAnimationFrame(() => statusRef.current?.focus());
        return;
      }

      if (response.status === 400 && payload.errors) {
        setErrors(payload.errors);
        setStatus("invalid");
        focusFirstInvalid(payload.errors);
        return;
      }

      setStatus(response.status === 429 ? "rate_limited" : response.status === 403 ? "verification" : "error");
    } catch {
      setStatus(typeof navigator !== "undefined" && !navigator.onLine ? "offline" : "error");
    }
  }

  const sending = status === "sending";
  const failed = status === "rate_limited" || status === "verification" || status === "error" || status === "offline";
  const describedBy = (field: ContactField, hintId?: string) =>
    [hintId, errors[field] ? `contact-${field}-error` : undefined].filter(Boolean).join(" ") || undefined;

  /** What every control shares: its name, its errors and its limits. */
  const control = (field: ContactField, hintId?: string) => ({
    id: `contact-${field}`,
    name: field,
    "aria-invalid": errors[field] ? (true as const) : undefined,
    "aria-describedby": describedBy(field, hintId)
  });

  function label(field: ContactField, text: string, required: boolean) {
    return (
      <label htmlFor={`contact-${field}`}>
        {text} <span>({required ? copy.required : copy.optional})</span>
      </label>
    );
  }

  function problem(field: ContactField) {
    const message = errorText(errors[field], field);

    return message ? (
      <p id={`contact-${field}-error`} className="field-error">
        {message}
      </p>
    ) : null;
  }

  return (
    <form
      ref={formRef}
      method="post"
      action="/api/contact"
      noValidate={enhanced}
      onSubmit={handleSubmit}
      aria-labelledby="contact-form-title"
      aria-busy={sending || undefined}
      className="form"
    >
      <h3 id="contact-form-title" className="sr">
        {copy.title}
      </h3>
      <p>{copy.requiredHint}</p>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="source" value="contact-page" />

      <div className="fields">
        <div className="field">
          {label("name", copy.name, true)}
          <input {...control("name")} type="text" required dir="auto" autoComplete="name" maxLength={CONTACT_MAX_LENGTHS.name} placeholder={copy.namePlaceholder} />
          {problem("name")}
        </div>

        <div className="field">
          {label("email", copy.email, true)}
          <input
            {...control("email")}
            type="email"
            required
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={CONTACT_MAX_LENGTHS.email}
            placeholder={copy.emailPlaceholder}
          />
          {problem("email")}
        </div>

        <div className="field">
          {label("company", copy.company, false)}
          <input
            {...control("company")}
            type="text"
            dir="auto"
            autoComplete="organization"
            maxLength={CONTACT_MAX_LENGTHS.company}
            placeholder={copy.companyPlaceholder}
          />
          {problem("company")}
        </div>

        <div className="field">
          {label("interestType", copy.interest, true)}
          <span className="select">
            <select {...control("interestType")} required defaultValue="Hiring">
              {CONTACT_PAGE_INTERESTS.map((interest) => (
                <option key={interest} value={interest}>
                  {copy.interests[interest]}
                </option>
              ))}
            </select>
            <Icon name="down" />
          </span>
          {problem("interestType")}
        </div>

        <div className="field field-wide">
          {label("message", copy.message, true)}
          <textarea
            {...control("message", "contact-message-hint")}
            required
            dir="auto"
            rows={6}
            maxLength={CONTACT_MAX_LENGTHS.message}
            placeholder={copy.messagePlaceholder}
          />
          <p id="contact-message-hint">{copy.messageHint}</p>
          {problem("message")}
        </div>
      </div>

      {/* Honeypot for bots. Off-screen, out of the tab order, and removed from
          the accessibility tree (aria-hidden + inert), but still a real field
          so naive bots fill it. */}
      <div aria-hidden="true" inert className="trap">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div ref={containerRef} className="check" />

      <div className="send">
        <button type="submit" disabled={sending} aria-disabled={sending || undefined} className="btn">
          {sending ? copy.sending : copy.submit}
        </button>
        <p>
          {copy.privacy}{" "}
          <Link href={localizeHref("/privacy", locale)} className="link">
            {copy.privacyLink}
          </Link>
        </p>
      </div>

      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="answer"
        data-hour={sending || failed || status === "sent" ? "fajr" : undefined}
        data-state={sending ? "crossing" : failed ? "broken" : status === "sent" ? "met" : undefined}
      >
        {sending || failed || status === "sent" ? <Word word="contact" locale={locale} /> : null}
        {status === "sent" ? (
          <p>
            <strong>{copy.successTitle}.</strong> {copy.success}
          </p>
        ) : null}
        {sending ? <p>{copy.sending}</p> : null}
        {status === "invalid" ? <p className="field-error">{copy.errors.summary}</p> : null}
        {failed ? (
          <p>
            {status === "rate_limited" ? (
              copy.rateLimited
            ) : status === "verification" ? (
              copy.verification
            ) : status === "offline" ? (
              copy.networkError
            ) : (
              <>
                {copy.serverError}{" "}
                <a href={`mailto:${email}`} className="link ltr" lang="en">
                  {email}
                </a>
              </>
            )}
          </p>
        ) : null}
      </div>
    </form>
  );
}
