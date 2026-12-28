import { clamp, easeInOut, easeOut, lerp, seg } from "@/lib/madda/motion";
import type { Rect } from "@/lib/lens/geometry";

/**
 * The shapes the kashida opens into, and how it gets there. An aperture is a
 * box around its centre; its kind says how the box is cut. Pure.
 */

export type ApertureKind = "slit" | "gate" | "device" | "four" | "ring";

/** What each project's line opens into: the shape is the project's own idea. The concepts open into nothing. */
export const apertureOf: Record<string, ApertureKind | undefined> = {
  raqmi: "gate",
  chatub: "device",
  althil: "slit",
  stadium: "four",
  "absher-insight-ai": "ring"
};

export type Aperture = {
  x: number;
  y: number;
  /** Half its width and half its height. */
  w: number;
  h: number;
  radius: number;
  /** 0 a box, 1 a row or a block of openings, 2 a disc. */
  cut: 0 | 1 | 2;
  cells: [number, number];
  /** What still stands between openings, as pixels; for a ring, how hollow it is (1 to 0). */
  gap: number;
};

/** The shape at full opening, inside the room between the bar and the caption. */
export function shapeOf(kind: ApertureKind, room: Rect, line: number, tall: boolean): Aperture {
  const most = room.width;
  let w = most;
  let h = room.height;
  let radius = 6;
  let cut: Aperture["cut"] = 0;
  let cells: [number, number] = [1, 1];
  let gap = 0;

  if (kind === "slit") {
    const shape = tall ? 1.75 : 2.39;

    w = Math.min(most * (tall ? 1 : 0.66), h * shape);
    h = w / shape;
    radius = 4;
  } else if (kind === "gate") {
    w = Math.min(h * 0.68, most * 0.82);
    h = Math.min(h, w * 1.62);
  } else if (kind === "device") {
    w = Math.min(h * 0.6, most * 0.78);
    h = Math.min(h, w * 1.9);
    radius = w * 0.12;
  } else if (kind === "four") {
    w = Math.min(most * (tall ? 1 : 0.68), h * 1.9);
    h = Math.min(h, tall ? w * 1.15 : w / 1.9);
    cut = 1;
    cells = tall ? [2, 2] : [4, 1];
    gap = w * (tall ? 0.018 : 0.011);
  } else {
    w = Math.min(most, h);
    h = w;
    cut = 2;
  }

  // As near to the line as the room allows, and never past the bar or the caption.
  const y = clamp(line - h * 0.16, room.y + h / 2, Math.max(room.y + h / 2, room.y + room.height - h / 2));

  return { x: room.x + room.width / 2, y, w: w / 2, h: h / 2, radius, cut, cells, gap };
}

/** The opening on its way: out of the line (`open`), then to the whole frame (`through`). */
export function apertureAt(full: Aperture, from: { x: number; y: number; w: number; h: number }, frame: { width: number; height: number }, open: number, through: number): Aperture {
  const wide = easeInOut(seg(open, 0, 0.72));
  const high = easeInOut(seg(open, full.cut === 2 ? 0 : 0.14, 1));
  const start = full.cut === 0 && full.w > full.h * 1.5 ? Math.min(from.w, full.w * 0.7) : full.cut === 1 ? Math.min(from.w, full.w * 0.6) : from.h;
  const move = easeInOut(open);
  const w = lerp(start, full.w, wide);
  const h = lerp(from.h, full.h, high);
  const out = through * through * (3 - 2 * through);
  const past = Math.max(frame.width, frame.height) * 0.02 + 12;
  const reach = full.cut === 2 ? Math.hypot(frame.width, frame.height) / 2 + past : 0;

  return {
    ...full,
    x: lerp(lerp(from.x, full.x, move), frame.width / 2, out),
    y: lerp(lerp(from.y, full.y, move), frame.height / 2, out),
    w: lerp(w, reach || frame.width / 2 + past, out),
    h: lerp(full.cut === 2 ? w : h, reach || frame.height / 2 + past, out),
    radius: lerp(Math.min(full.radius, h), 0, out),
    gap: full.cut === 2 ? (1 - easeOut(seg(open, 0.25, 1))) * (1 - out) : full.gap * (1 - seg(through, 0, 0.45))
  };
}

/** A wide slit is drawn closer than its height asks: the scene keeps this shape and loses a little above and below. */
const WIDEST = 1.9;

/**
 * The box a scene is composed for. Its shape never changes while the opening
 * grows, so nothing in the scene moves house: the camera only comes closer.
 */
export function viewOf(full: Aperture, frame: { width: number; height: number }, through: number): Aperture {
  const out = through * through * (3 - 2 * through);
  const shape = Math.min(WIDEST, full.w / full.h);
  const from = Math.max(full.h, full.w / shape);
  const h = lerp(from, Math.max(from, frame.height / 2), out);

  return { ...full, x: lerp(full.x, frame.width / 2, out), y: lerp(full.y, frame.height / 2, out), w: h * shape, h };
}
