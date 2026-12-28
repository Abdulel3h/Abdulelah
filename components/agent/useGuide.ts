"use client";

import { useRef, useState } from "react";
import { localizeAgentAction } from "@/lib/agent/localize-actions";
import { clearSessionMemory } from "@/lib/agent/session-memory";
import type { ClientDictionary } from "@/lib/i18n/client-dictionary";
import type { Locale } from "@/lib/i18n/config";
import type {
  AgentApiResponse,
  AgentChatMessage,
  AgentHistoryMessage,
  AgentMode,
  AgentSessionContext
} from "@/types/agent";

const MAX_HISTORY_MESSAGES = 8;
const PROJECT_SLUGS: Record<NonNullable<AgentSessionContext["lastProject"]>, string> = {
  Raqmi: "raqmi",
  ChatUB: "chatub",
  Althil: "althil",
  "Absher Insight AI": "absher-insight-ai",
  Qanouni: "qanouni",
  Medad: "medad",
  "Virtual Astronauts": "virtual-astronauts",
  Stadium: "stadium"
};

class AgentRequestError extends Error {}

function createEmptySessionContext(): AgentSessionContext {
  return {
    lastProject: null,
    lastIntent: null,
    lastRoleInterest: null,
    lastLanguage: null,
    lastRecommendedCV: null
  };
}

function createMessageId(role: AgentChatMessage["role"]) {
  return `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * One conversation with the guide: what was said, what the server remembers of
 * it for this tab, and the two things that can be done (ask, clear). Whatever
 * draws the conversation holds no rules of its own.
 */
export function useGuide({
  copy,
  locale,
  getToken,
  welcome
}: {
  copy: ClientDictionary["agent"];
  locale: Locale;
  /** Solves a Turnstile challenge when the server needs one. */
  getToken: () => Promise<string | null>;
  /** An opening line from the guide, where the design has one. */
  welcome?: string;
}) {
  // The server mints a short-lived signed cookie after the first verified
  // message, so later messages do not run a challenge unless it rejects them.
  const isVerifiedRef = useRef(false);
  const opening: AgentChatMessage[] = welcome ? [{ id: "welcome", role: "assistant", content: welcome }] : [];
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<AgentMode>();
  const [messages, setMessages] = useState<AgentChatMessage[]>(opening);
  const [chatHistory, setChatHistory] = useState<AgentHistoryMessage[]>([]);
  const [sessionContext, setSessionContext] = useState<AgentSessionContext>(createEmptySessionContext);

  const latestMessage = messages[messages.length - 1];
  const projectSlug = sessionContext.lastProject ? PROJECT_SLUGS[sessionContext.lastProject] : null;
  const showProjectFollowUps =
    Boolean(projectSlug) &&
    latestMessage?.role === "assistant" &&
    !latestMessage.isError &&
    !isLoading &&
    (sessionContext.lastIntent === "project_explanation" ||
      sessionContext.lastIntent === "technical_details" ||
      sessionContext.lastIntent === "comparison");

  function clear() {
    setMessages(opening);
    setChatHistory([]);
    setSessionContext(createEmptySessionContext());
    setMode(undefined);
    clearSessionMemory();
  }

  async function send(prompt: string) {
    const message = prompt.trim();

    if (!message || isLoading) return;

    setMessages((current) => [...current, { id: createMessageId("user"), role: "user", content: message }]);
    setIsLoading(true);

    try {
      const postMessage = (turnstileToken: string | null) =>
        fetch("/api/agent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            history: chatHistory.slice(-MAX_HISTORY_MESSAGES),
            sessionContext,
            locale,
            turnstileToken
          })
        });

      let response = await postMessage(isVerifiedRef.current ? null : await getToken());

      // The session grant expired or was never issued: solve one challenge
      // and retry, so the visitor never sees a verification error mid-chat.
      if (response.status === 403) {
        isVerifiedRef.current = false;
        response = await postMessage(await getToken());
      }

      if (response.ok) {
        isVerifiedRef.current = true;
      }

      if (response.status === 429) {
        throw new AgentRequestError(copy.rateLimited);
      }

      if (response.status === 403) {
        throw new AgentRequestError(copy.verification);
      }

      const payload = (await response.json()) as AgentApiResponse;

      setSessionContext(payload.sessionContext);

      if (!response.ok) {
        throw new AgentRequestError(payload.answer || copy.errorGeneric);
      }

      setMode(payload.mode);
      setMessages((current) => [
        ...current,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content: payload.answer,
          actions: payload.actions.map((action) => localizeAgentAction(action, locale)),
          mode: payload.mode
        }
      ]);

      if (payload.scopeJudgeAllowed) {
        setChatHistory((current) =>
          [
            ...current,
            { role: "user", content: message } satisfies AgentHistoryMessage,
            { role: "assistant", content: payload.answer } satisfies AgentHistoryMessage
          ].slice(-MAX_HISTORY_MESSAGES)
        );
      }
    } catch (error) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;

      setMessages((current) => [
        ...current,
        {
          id: createMessageId("assistant"),
          role: "assistant",
          content:
            error instanceof AgentRequestError ? error.message : offline ? copy.errorOffline : copy.errorGeneric,
          isError: true,
          actions: [localizeAgentAction({ label: "Contact Abdulelah", href: "/contact", type: "internal" }, locale)]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return {
    messages,
    isLoading,
    mode,
    /** The project being talked about, once an answer is about one. */
    project: showProjectFollowUps && sessionContext.lastProject && projectSlug ? { name: sessionContext.lastProject, slug: projectSlug } : null,
    send,
    clear
  };
}
