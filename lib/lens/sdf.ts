/**
 * A half of a word as a distance field: at every point, how far its edge is
 * and which way it faces. Built from the page's own font, so a new word or a
 * new font needs no assets. About 15 to 40 ms each; the lens builds them while
 * the page is idle and keeps them.
 */

export type Field = {
  width: number;
  height: number;
  /** RGBA: distance in field pixels (negative inside), then the smoothed slope. */
  data: Float32Array;
  /** The left end of the text's advance, and its baseline, in field pixels. */
  left: number;
  base: number;
  /** Type size it was drawn at. */
  em: number;
};

const EM = 184;
const PAD = 30;
/** Field pixels at most: very long halves are drawn a little smaller. */
const MOST = 190_000;
const FAR = 1e10;

/** Exact squared distance transform, in place (Felzenszwalb and Huttenlocher). */
export function spread(grid: Float64Array, width: number, height: number) {
  const most = Math.max(width, height);
  const f = new Float64Array(most);
  const v = new Int32Array(most);
  const z = new Float64Array(most + 1);

  const line = (offset: number, step: number, length: number) => {
    for (let q = 0; q < length; q += 1) f[q] = grid[offset + q * step];

    let k = 0;

    v[0] = 0;
    z[0] = -1e20;
    z[1] = 1e20;

    for (let q = 1; q < length; q += 1) {
      let s: number;

      do {
        const r = v[k];

        s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
      } while (s <= z[k] && --k > -1);

      k += 1;
      v[k] = q;
      z[k] = s;
      z[k + 1] = 1e20;
    }

    k = 0;

    for (let q = 0; q < length; q += 1) {
      while (z[k + 1] < q) k += 1;

      grid[offset + q * step] = f[v[k]] + (q - v[k]) * (q - v[k]);
    }
  };

  for (let x = 0; x < width; x += 1) line(x, width, height);
  for (let y = 0; y < height; y += 1) line(y * width, 1, width);
}

/** One pass of a box blur, both ways, in place. */
function soften(grid: Float32Array, width: number, height: number, radius: number) {
  const row = new Float32Array(grid.length);
  const share = 1 / (2 * radius + 1);

  for (let y = 0; y < height; y += 1) {
    const at = y * width;
    let sum = 0;

    for (let i = -radius; i <= radius; i += 1) sum += grid[at + Math.min(width - 1, Math.max(0, i))];

    for (let x = 0; x < width; x += 1) {
      row[at + x] = sum * share;
      sum += grid[at + Math.min(width - 1, x + radius + 1)] - grid[at + Math.max(0, x - radius)];
    }
  }

  const sums = new Float32Array(width);

  for (let i = -radius; i <= radius; i += 1) {
    const at = Math.min(height - 1, Math.max(0, i)) * width;

    for (let x = 0; x < width; x += 1) sums[x] += row[at + x];
  }

  for (let y = 0; y < height; y += 1) {
    const at = y * width;
    const add = Math.min(height - 1, y + radius + 1) * width;
    const less = Math.max(0, y - radius) * width;

    for (let x = 0; x < width; x += 1) {
      grid[at + x] = sums[x] * share;
      sums[x] += row[add + x] - row[less + x];
    }
  }
}

/** Coverage (0 to 1 per pixel) to distances and slopes. Pure. */
export function fieldOf(cover: Float32Array, width: number, height: number, round: number): Float32Array {
  const size = width * height;
  const out = new Float64Array(size);
  const within = new Float64Array(size);

  for (let i = 0; i < size; i += 1) {
    const a = cover[i];

    out[i] = a >= 1 ? 0 : a <= 0 ? FAR : Math.max(0, 0.5 - a) ** 2;
    within[i] = a >= 1 ? FAR : a <= 0 ? 0 : Math.max(0, a - 0.5) ** 2;
  }

  spread(out, width, height);
  spread(within, width, height);

  const distance = new Float32Array(size);

  for (let i = 0; i < size; i += 1) distance[i] = Math.sqrt(out[i]) - Math.sqrt(within[i]);

  const smooth = distance.slice();

  soften(distance, width, height, 1);
  soften(smooth, width, height, round);
  soften(smooth, width, height, round);

  const data = new Float32Array(size * 4);

  for (let y = 0; y < height; y += 1) {
    const up = Math.max(0, y - 1) * width;
    const down = Math.min(height - 1, y + 1) * width;

    for (let x = 0; x < width; x += 1) {
      const at = y * width + x;

      data[at * 4] = distance[at];
      data[at * 4 + 1] = (smooth[y * width + Math.min(width - 1, x + 1)] - smooth[y * width + Math.max(0, x - 1)]) / 2;
      data[at * 4 + 2] = (smooth[down + x] - smooth[up + x]) / 2;
    }
  }

  return data;
}

const kept: Record<string, Field> = {};

/** The distance field of a piece of text, `font` being everything but the size. */
export function halfField(text: string, font: { weight: string; family: string }, rtl: boolean): Field {
  const key = `${text}|${font.weight}|${font.family}`;

  if (kept[key]) return kept[key];

  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d", { willReadFrequently: true });

  if (!pen) throw new Error("lens: no 2D canvas");

  const set = (em: number) => {
    pen.font = `${font.weight} ${em}px ${font.family}`;
    pen.direction = rtl ? "rtl" : "ltr";
    pen.textAlign = "left";
    pen.textBaseline = "alphabetic";

    return pen.measureText(text);
  };
  const box = (size: TextMetrics) => ({
    left: Math.ceil(size.actualBoundingBoxLeft) + PAD,
    right: Math.ceil(Math.max(size.actualBoundingBoxRight, size.width)) + PAD,
    up: Math.ceil(size.actualBoundingBoxAscent) + PAD,
    down: Math.ceil(size.actualBoundingBoxDescent) + PAD
  });
  let em = EM;
  let room = box(set(em));
  const area = (room.left + room.right) * (room.up + room.down);

  if (area > MOST) {
    em = Math.floor(EM * Math.sqrt(MOST / area));
    room = box(set(em));
  }

  const width = room.left + room.right;
  const height = room.up + room.down;

  canvas.width = width;
  canvas.height = height;
  set(em);
  pen.fillStyle = "#fff";
  pen.fillText(text, room.left, room.up);

  const pixels = pen.getImageData(0, 0, width, height).data;
  const cover = new Float32Array(width * height);

  for (let i = 0; i < cover.length; i += 1) cover[i] = pixels[i * 4 + 3] / 255;

  kept[key] = {
    width,
    height,
    data: fieldOf(cover, width, height, Math.max(2, Math.round(em * 0.014))),
    left: room.left,
    base: room.up,
    em
  };

  return kept[key];
}
