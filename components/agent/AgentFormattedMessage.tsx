import { Fragment } from "react";
import { answerBlocks, answerParts } from "@/lib/answer-blocks";
import { cn } from "@/lib/utils";
import { getTextDirection } from "@/lib/text-direction";

function renderInlineFormatting(text: string) {
  return answerParts(text).map((part, index) => {
    const key = `${part.text}-${index}`;

    if (part.type === "strong") return <strong key={key}>{part.text}</strong>;

    if (part.type === "code") {
      return (
        <code key={key} dir="ltr" className="rounded bg-white/[0.08] px-1 py-0.5 font-mono text-[0.92em] text-accent">
          {part.text}
        </code>
      );
    }

    return <Fragment key={key}>{part.text}</Fragment>;
  });
}

function renderParagraph(lines: string[]) {
  return lines.flatMap((line, index) => [
    ...(index > 0 ? [<br key={`break-${index}`} />] : []),
    ...renderInlineFormatting(line)
  ]);
}

export function AgentFormattedMessage({ content }: { content: string }) {
  const direction = getTextDirection(content);
  const blocks = answerBlocks(content);
  const listPadding = direction === "rtl" ? "pr-5" : "pl-5";

  return (
    <div
      dir={direction}
      className={cn(
        "max-w-full space-y-2.5 overflow-visible leading-relaxed [overflow-wrap:anywhere]",
        direction === "rtl" ? "text-right" : "text-left"
      )}
    >
      {blocks.map((block, index) => {
        if (block.type === "paragraph") {
          return <p key={`paragraph-${index}`}>{renderParagraph(block.lines)}</p>;
        }

        const List = block.type === "bullets" ? "ul" : "ol";

        return (
          <List
            key={`${block.type}-${index}`}
            className={cn(
              "max-w-full list-outside space-y-1 [overflow-wrap:anywhere]",
              block.type === "bullets" ? "list-disc" : "list-decimal",
              listPadding
            )}
          >
            {block.items.map((item, itemIndex) => (
              <li key={`${item}-${itemIndex}`}>{renderInlineFormatting(item)}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
