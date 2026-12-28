/**
 * The word on the page, as the lens needs it. CSS stays the layout: this reads
 * where the halves and the line lie when nothing is moving, and works out from
 * `s` where they are at any moment, exactly as app/madda.css does.
 * Lengths are CSS pixels from the canvas's own corner.
 */

export type Half = { text: string; left: number };

export type WordShape = {
  a: Half;
  b: Half | null;
  font: { weight: string; family: string };
  em: number;
  /** The advance of each half. */
  wide: { a: number; b: number };
  rtl: boolean;
  /** The line's place with the word fully stretched. */
  line: { left: number; right: number };
  base: number;
  thick: number;
  /** How far each half travels from rest to stretched. */
  travel: number;
  /** In a list the first half stays and the second does all the travelling. */
  start: boolean;
  hollow: boolean;
};

export type Rect = { x: number; y: number; width: number; height: number };

export function readWord(word: HTMLElement, origin: DOMRect): WordShape | null {
  const stage = word.querySelector<HTMLElement>(".stage");
  const first = word.querySelector<HTMLElement>(".half-a");
  const second = word.querySelector<HTMLElement>(".half-b");

  if (!stage || !first) return null;

  const style = getComputedStyle(word);
  const em = parseFloat(style.fontSize);
  const box = stage.getBoundingClientRect();

  if (!em || !box.height) return null;

  const read = (name: string) => parseFloat(style.getPropertyValue(name)) || 0;
  const half = (element: HTMLElement): Half => {
    const moved = getComputedStyle(element).transform;
    const by = moved && moved !== "none" ? new DOMMatrixReadOnly(moved).m41 : 0;

    return { text: element.dataset.t ?? element.textContent ?? "", left: element.getBoundingClientRect().left - by - origin.left };
  };

  return {
    a: half(first),
    b: second ? half(second) : null,
    font: { weight: style.fontWeight, family: style.fontFamily },
    em,
    wide: { a: read("--em-a") * em, b: read("--em-b") * em },
    rtl: style.direction === "rtl",
    line: { left: box.left - origin.left, right: box.right - origin.left },
    base: box.bottom - origin.top,
    thick: box.height,
    travel: Math.max(0, (word.getBoundingClientRect().width - (read("--em-a") + read("--em-b") - read("--overlap")) * em) / 2),
    start: word.classList.contains("word-start"),
    hollow: word.classList.contains("word-hollow")
  };
}

export type Placed = { a: number; b: number; line: { left: number; right: number } };

/** Where the halves (the left end of each) and the line are at a stretch of `s`. */
export function placed(shape: WordShape, s: number): Placed {
  const shift = shape.travel * (1 - s);
  const way = shape.rtl ? -1 : 1;
  const a = shape.a.left + (shape.start ? 0 : way * shift);
  const b = (shape.b?.left ?? 0) - way * shift * (shape.start ? 2 : 1);
  const near = shape.start ? 0 : shift;
  const far = shape.start ? shift * 2 : shift;

  return {
    a,
    b,
    line: { left: shape.line.left + (shape.rtl ? far : near), right: shape.line.right - (shape.rtl ? near : far) }
  };
}
