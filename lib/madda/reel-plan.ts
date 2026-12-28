import { clamp, easeInOut, seg, smooth } from "@/lib/madda/motion";

/** Where everything on the home stands for a given scroll. Pure, so it is unit-tested. */

/** How long each chapter of the home stays, in screens: wide, then phone. */
export const LENGTHS = {
  name: [1, 0.9],
  // The one the reader can try: it holds longer than the rest.
  raqmi: [2.2, 2],
  chatub: [1.8, 1.6],
  althil: [1.8, 1.6],
  stadium: [1.8, 1.6],
  "absher-insight-ai": [1.8, 1.6],
  concepts: [1.3, 1.2],
  closing: [1, 1]
} as const;

/** A chapter's scene was asked for one of its moments (`data-cue`). */
export const CUE_EVENT = "madda:cue";

export type Span = { start: number; length: number };

/** Chapters one after another, in screens. The last one is only ever arrived at. */
export function spans(lengths: number[]): Span[] {
  let start = 0;

  return lengths.map((length) => {
    const span = { start, length };

    start += length;

    return span;
  });
}

/** The chapter on stage at a scroll position, and how far through it we are. */
export function chapterAt(list: Span[], position: number): { index: number; phase: number } {
  for (let index = list.length - 1; index > 0; index -= 1) {
    if (position >= list[index].start) return { index, phase: clamp((position - list[index].start) / list[index].length) };
  }

  return { index: 0, phase: clamp(position / list[0].length) };
}

/** The part of a chapter its links lead to: the scene is open, and has not begun to leave. */
export const REST = 0.58;

/**
 * A chapter's scroll. The word stretches, its line opens into the aperture,
 * the scene holds, the aperture grows to the whole frame, and what is left
 * softens into the next chapter. The reading time is the longest part of it:
 * a screen that only moves tells the reader nothing.
 */
export const PHASES = { stretch: [0.02, 0.26], open: [0.08, 0.38], through: [0.76, 0.9], hand: [0.9, 1] } as const;

export type Beat = {
  /** How far the word has stretched, its line opened, and the opening taken the frame. */
  stretch: number;
  open: number;
  through: number;
  /** 0 to 1 while the next chapter comes. */
  hand: number;
};

export function beatAt(phase: number, last = false): Beat {
  if (last) return { stretch: 1, open: 0, through: 0, hand: 0 };

  return {
    stretch: easeInOut(seg(phase, PHASES.stretch[0], PHASES.stretch[1])),
    open: seg(phase, PHASES.open[0], PHASES.open[1]),
    through: seg(phase, PHASES.through[0], PHASES.through[1]),
    hand: seg(phase, PHASES.hand[0], PHASES.hand[1])
  };
}

/** The hand-over: the frame goes soft, the next film comes up behind the blur, then its word out of a hairline. */
export function handAt(hand: number) {
  return {
    focus: 1 - smooth(seg(hand, 0, 0.4)),
    show: 1 - smooth(seg(hand, 0.22, 0.72)),
    swell: smooth(seg(hand, 0.5, 1))
  };
}
