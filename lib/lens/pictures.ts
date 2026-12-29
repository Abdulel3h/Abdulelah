import type { Label } from "@/lib/lens/scenes";

/**
 * What an opening shows when there is something real to show: a photograph, or
 * a clip that a still stands in for until it plays.
 *
 * najd: "Najd desert landscape, Saudi Arabia (1)", Richard Mortel, CC BY 2.0,
 *   cropped, graded and cleaned of dust marks. Its credit is on the picture and on /privacy.
 * gates: the published Stadium code, run unchanged on its own scenario1.mp4.
 *   The clip was made with Google Veo and keeps its mark; the boxes are what
 *   YOLOv8n found in each frame, drawn again in one colour. Where the four
 *   openings stand in a block, each shows a gate of its own.
 */
export type PictureId = "najd" | "gates";

export type Picture = {
  still: string;
  clip?: string;
  size: [number, number];
  /** The point that stays in view when the opening's shape cuts the picture, from its left and top. */
  keep: [number, number];
  /** For a block of two by two openings: how much of the picture's width each shows, and the corner it starts from, a top one or a bottom one. */
  block?: { width: number; from: [x: number, y: number, bottom?: boolean][] };
  labels: Label[];
};

/** Where the photograph and its licence are, for its credit. */
export const NAJD = {
  title: "Najd desert landscape, Saudi Arabia (1)",
  source: "https://commons.wikimedia.org/wiki/File:Najd_desert_landscape,_Saudi_Arabia_(1).jpg",
  licence: "https://creativecommons.org/licenses/by/2.0/"
};

const at = "/images/real";

export const pictures: Record<PictureId, Picture> = {
  najd: {
    still: `${at}/najd.avif`,
    size: [1920, 1120],
    keep: [0.5, 0.62],
    labels: [{ key: "najd", x: 0.5, y: 0.9, show: 1 }]
  },
  gates: {
    still: `${at}/gates.avif`,
    clip: `${at}/gates.mp4`,
    size: [1280, 720],
    keep: [0.5, 1],
    // The last one keeps the mark that says how the clip was made.
    block: { width: 320, from: [[36, 84], [330, 84], [620, 84], [960, 720, true]] },
    labels: [{ key: "gates", x: 0.5, y: 0.97, show: 1 }]
  }
};

/** What the word of a chapter opens on, where there is something real to show. */
export const pictureOf: Record<string, PictureId | undefined> = { name: "najd", stadium: "gates" };

/** The part of a picture that fills a box of this shape: left, top, width and height, all shares of the picture. */
export function cropOf({ size, keep }: Picture, aspect: number, closer = 1): [number, number, number, number] {
  const own = size[0] / size[1];
  const w = Math.min(1, aspect / own) / closer;
  const h = Math.min(1, own / aspect) / closer;

  return [(1 - w) * keep[0], (1 - h) * keep[1], w, h];
}

/** The same for each opening of a block, row by row; `aspect` is the shape of one of them. */
export function blockOf({ size, block }: Picture, aspect: number): [number, number, number, number][] | null {
  if (!block) return null;

  const high = block.width / aspect;

  return block.from.map(([x, y, bottom]) => [x / size[0], (bottom ? y - high : y) / size[1], block.width / size[0], high / size[1]]);
}
