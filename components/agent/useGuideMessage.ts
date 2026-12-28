"use client";

import { useState, type FormEvent } from "react";
import { trackEvent } from "@/lib/analytics";
import type { AgentContactIntent } from "@/lib/contact";
import type { Locale } from "@/lib/i18n/config";

export type GuideMessageStatus = "idle" | "success" | "error" | "unverified" | "rate_limited" | "invalid";

/** The short message a visitor can send from inside the guide. Delivered by email, never to the AI. */
export function useGuideMessage({ locale, getToken }: { locale: Locale; getToken: () => Promise<string | null> }) {
  const [intent, setIntent] = useState<AgentContactIntent | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<GuideMessageStatus>("idle");

  function choose(next: AgentContactIntent | null) {
    setIntent(next);
    setStatus("idle");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!intent || isSending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    setIsSending(true);
    setStatus("idle");

    try {
      const turnstileToken = await getToken();
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          company: formData.get("company"),
          interestType: intent,
          message: formData.get("message"),
          website: formData.get("website"),
          source: "agent-abdulelah",
          locale,
          turnstileToken
        })
      });

      if (response.ok) {
        form.reset();
        setStatus("success");
        trackEvent("contact_submitted", { source: "guide" });
        return;
      }

      setStatus(
        response.status === 403
          ? "unverified"
          : response.status === 429
            ? "rate_limited"
            : response.status === 400
              ? "invalid"
              : "error"
      );
    } catch {
      setStatus("error");
    } finally {
      setIsSending(false);
    }
  }

  return { intent, choose, isSending, status, submit };
}
