/*
 * The little formatting the guide's answers use: paragraphs, lists, bold and
 * code. Read into plain data, so an answer is always drawn as text and never
 * as markup.
 */

export type AnswerBlock =
  | { type: "paragraph"; lines: string[] }
  | { type: "bullets"; items: string[] }
  | { type: "numbers"; items: string[] };

export type AnswerPart = { type: "text" | "strong" | "code"; text: string };

const INLINE_TOKEN_PATTERN = /(\*\*[^*\n]+\*\*|`[^`\n]+`)/g;
const BULLET_PATTERN = /^-\s+(.+)$/;
const NUMBERED_PATTERN = /^\d+[.)]\s+(.+)$/;

export function answerParts(text: string): AnswerPart[] {
  return text
    .split(INLINE_TOKEN_PATTERN)
    .filter(Boolean)
    .map((token) => {
      if (token.startsWith("**") && token.endsWith("**")) return { type: "strong", text: token.slice(2, -2) };
      if (token.startsWith("`") && token.endsWith("`")) return { type: "code", text: token.slice(1, -1) };

      return { type: "text", text: token };
    });
}

export function answerBlocks(content: string) {
  const blocks: AnswerBlock[] = [];
  let paragraphLines: string[] = [];
  let listType: "bullets" | "numbers" | null = null;
  let listItems: string[] = [];

  function flushParagraph() {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "paragraph", lines: paragraphLines });
      paragraphLines = [];
    }
  }

  function flushList() {
    if (listType && listItems.length > 0) {
      blocks.push({ type: listType, items: listItems });
      listType = null;
      listItems = [];
    }
  }

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    const bullet = line.match(BULLET_PATTERN);
    const numbered = line.match(NUMBERED_PATTERN);

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (bullet || numbered) {
      const nextType = bullet ? "bullets" : "numbers";

      flushParagraph();

      if (listType && listType !== nextType) {
        flushList();
      }

      listType = nextType;
      listItems.push((bullet ?? numbered)![1]);
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}
