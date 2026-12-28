/** The few curves every scene shares. Pure, so they are unit-tested. */

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));

export const lerp = (from: number, to: number, t: number) => from + (to - from) * t;

/** Where `x` stands between two marks: 0 before the first, 1 after the second. */
export const seg = (x: number, start: number, end: number) => clamp((x - start) / (end - start));

export const smooth = (t: number) => t * t * (3 - 2 * t);

export const smoothstep = (start: number, end: number, x: number) => smooth(seg(x, start, end));

export const easeOut = (t: number) => 1 - (1 - t) ** 4;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/**
 * Frame-rate independent pursuit. Scrolling stays native; the scene follows
 * it, so a wheel's steps read as one movement.
 */
export const follow = (from: number, to: number, seconds: number, rate = 7) =>
  from + (to - from) * (1 - Math.exp(-seconds * rate));

/** A repeatable number in [0, 1) for a pair of indices: scenes never reshuffle. */
export function scatter(a: number, b = 0, salt = 0) {
  const value = Math.sin(a * 127.1 + b * 311.7 + salt * 74.7) * 43758.5453;

  return value - Math.floor(value);
}
