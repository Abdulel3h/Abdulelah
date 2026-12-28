"use client";

import { Icon } from "@/components/madda/icons";
import { openCompanion } from "@/lib/agent/companion";

/**
 * An invitation to ask, at the point in the reading where the question comes
 * up. It opens «اسأل» with that question; closing it returns focus here.
 */
export function AskDoor({ title, body, prompt, send = true }: { title: string; body?: string; prompt: string; send?: boolean }) {
  return (
    <button
      type="button"
      className="door door-ask"
      aria-haspopup="dialog"
      onClick={(event) => openCompanion({ prompt, send, returnFocusTo: event.currentTarget })}
    >
      <span>
        <b>{title}</b>
        {body ? <span>{body}</span> : null}
      </span>
      <Icon name="ask" />
    </button>
  );
}
