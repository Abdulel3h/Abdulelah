"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { OPEN_AGENT_EVENT, type OpenCompanionDetail } from "@/lib/agent/companion";
import { trackEvent } from "@/lib/analytics";
import type { MaddaCopy } from "@/lib/i18n/experience/madda";
import { MOTION_EVENT } from "@/lib/madda/reel";
import type { SearchIndexItem } from "@/lib/search-index";
import { OPEN_SEARCH_EVENT, type OpenSearchDetail } from "@/lib/ui-events";
import { whenIdle } from "@/lib/when-idle";

const load = () => import("@/components/madda/ask/Panel");
const Panel = dynamic(load, { ssr: false });

/** A question brought in from the page: asked at once, or left in the field to edit. */
export type AskRequest = { prompt: string; send: boolean };

const typingIn = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/**
 * «اسأل»: one panel for looking something up and for asking the guide. Only
 * its listeners ship with the page; the panel itself is fetched when the
 * browser is idle, or on first use.
 */
export function Ask({ index, copy }: { index: SearchIndexItem[]; copy: MaddaCopy["ask"] }) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const [typed, setTyped] = useState("");
  const [request, setRequest] = useState<AskRequest | null>(null);
  const returnRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    function show(from?: HTMLElement | null) {
      returnRef.current = from ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      setWanted(true);
      setOpen(true);
    }

    function onSearch(event: Event) {
      trackEvent("companion_open", { source: "launcher" });
      show((event as CustomEvent<OpenSearchDetail>).detail?.returnFocusTo);
    }

    function onAsk(event: Event) {
      const { prompt = "", send = false, returnFocusTo } = (event as CustomEvent<OpenCompanionDetail>).detail ?? {};

      trackEvent("companion_open", { source: "cue" });
      setRequest({ prompt, send });
      show(returnFocusTo);
    }

    function onKeyDown(event: KeyboardEvent) {
      const command = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !open && !typingIn(event.target);

      if (!command && !slash) return;

      event.preventDefault();
      if (open) setOpen(false);
      else show();
    }

    window.addEventListener(OPEN_SEARCH_EVENT, onSearch);
    window.addEventListener(OPEN_AGENT_EVENT, onAsk);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onSearch);
      window.removeEventListener(OPEN_AGENT_EVENT, onAsk);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => whenIdle(() => void load()), []);

  // The tools give their place to the panel, and the scenes behind it rest.
  useEffect(() => {
    document.documentElement.toggleAttribute("data-asking", open);
    window.dispatchEvent(new Event(MOTION_EVENT));
  }, [open]);

  // What is typed before the panel has arrived is kept, and becomes its first query.
  useEffect(() => {
    if (!open || ready) return;

    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.key.length === 1) {
        event.preventDefault();
        setTyped((current) => current + event.key);
      } else if (event.key === "Backspace") {
        setTyped((current) => current.slice(0, -1));
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, ready]);

  return wanted ? (
    <Panel
      index={index}
      copy={copy}
      open={open}
      onOpenChange={setOpen}
      returnRef={returnRef}
      request={request}
      typed={typed}
      onReady={() => setReady(true)}
    />
  ) : null;
}
