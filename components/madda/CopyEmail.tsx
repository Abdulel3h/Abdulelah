"use client";

import { useEffect, useRef, useState } from "react";
import { Glass } from "@/components/glass/Glass";
import { Icon } from "@/components/madda/icons";
import { trackEvent } from "@/lib/analytics";
import { copyText } from "@/lib/clipboard";

type Labels = { copy: string; copied: string; failed: string };

/** Copies the address and says so, in the button and to a screen reader. */
export function CopyEmail({ email, labels }: { email: string; labels: Labels }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    const copied = await copyText(email);

    setState(copied ? "copied" : "failed");
    if (copied) trackEvent("email_copied");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2400);
  }

  const said = state === "copied" ? labels.copied : state === "failed" ? labels.failed : "";

  return (
    <>
      <Glass as="span">
        <button type="button" className="btn btn-glass" onClick={copy}>
          <Icon name={state === "copied" ? "check" : "copy"} />
          {said || labels.copy}
        </button>
      </Glass>
      <span role="status" aria-live="polite" className="sr">
        {said}
      </span>
    </>
  );
}
