"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useI18n } from "@/components/i18n/LocaleProvider";
import { Icon, type IconName } from "@/components/madda/icons";
import { answerBlocks, answerParts } from "@/lib/answer-blocks";
import { trackEvent } from "@/lib/analytics";
import { getTextDirection } from "@/lib/text-direction";
import type { AgentAction, AgentChatMessage } from "@/types/agent";

function Parts({ text }: { text: string }) {
  return (
    <>
      {answerParts(text).map((part, index) => {
        const key = `${part.text}-${index}`;

        if (part.type === "strong") return <strong key={key}>{part.text}</strong>;

        if (part.type === "code") {
          return (
            <code key={key} dir="ltr">
              {part.text}
            </code>
          );
        }

        return <Fragment key={key}>{part.text}</Fragment>;
      })}
    </>
  );
}

/** What the guide answered, drawn as text: never as markup. */
function Words({ content }: { content: string }) {
  return (
    <div dir={getTextDirection(content)} className="said">
      {answerBlocks(content).map((block, index) => {
        if (block.type === "paragraph") {
          return (
            <p key={index}>
              {block.lines.map((line, at) => (
                <Fragment key={at}>
                  {at ? <br /> : null}
                  <Parts text={line} />
                </Fragment>
              ))}
            </p>
          );
        }

        const List = block.type === "bullets" ? "ul" : "ol";

        return (
          <List key={index}>
            {block.items.map((item, at) => (
              <li key={at}>
                <Parts text={item} />
              </li>
            ))}
          </List>
        );
      })}
    </div>
  );
}

const ICONS: Record<AgentAction["type"], IconName> = {
  internal: "next",
  external: "out",
  download: "down",
  email: "mail",
  contact: "mail",
  prompt: "ask"
};

/** The evidence under an answer: pages, files, addresses, and what to ask next. */
function Actions({ actions, onAction }: { actions: AgentAction[]; onAction: (action: AgentAction) => void }) {
  const { t } = useI18n();
  const shown = [
    ...actions.filter((action) => action.type === "prompt"),
    ...actions.filter((action) => action.type !== "prompt").slice(0, 5)
  ];

  return (
    <ul className="chips">
      {shown.map((action) => {
        const key = `${action.type}-${action.href}-${action.label}`;
        const inside = (
          <>
            {action.label}
            <Icon name={ICONS[action.type]} />
          </>
        );

        if (action.type === "contact" || action.type === "prompt") {
          return (
            <li key={key}>
              <button type="button" className="chip" onClick={() => onAction(action)}>
                {inside}
              </button>
            </li>
          );
        }

        if (action.type === "internal") {
          return (
            <li key={key}>
              <Link href={action.href} className="chip" onClick={() => onAction(action)}>
                {inside}
              </Link>
            </li>
          );
        }

        const external = action.type === "external";

        return (
          <li key={key}>
            <a
              href={action.href}
              className="chip"
              download={action.type === "download" || undefined}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              onClick={() => {
                if (action.type === "download") {
                  trackEvent("cv_downloaded", {
                    cv: action.href.includes("Specialist") ? "specialist" : "engineer",
                    source: "guide"
                  });
                }

                onAction(action);
              }}
            >
              {inside}
              {external ? <span className="sr"> ({t.common.opensInNewTab})</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function Answer({ message, onAction }: { message: AgentChatMessage; onAction: (action: AgentAction) => void }) {
  const { t } = useI18n();

  return (
    <div className="ask-answer" data-error={message.isError ? "" : undefined}>
      <span className="sr">{t.agent.guide}: </span>
      <Words content={message.content} />
      {message.actions?.length ? <Actions actions={message.actions} onAction={onAction} /> : null}
    </div>
  );
}
