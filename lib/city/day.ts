import { clamp, lerp, seg, smoothstep } from "@/lib/madda/motion";

/**
 * The day over the city, as one number that goes round:
 *   0      sunrise
 *   0–0.72 the sun crosses the sky
 *   0.86   night has fallen
 *   0.95–1 the sky lightens towards the next sunrise (1 is 0 again)
 */

type Rgb = readonly [number, number, number];

export type Light = {
  /** Unit vector towards the sun (the moon at night). */
  direction: [number, number, number];
  sun: [number, number, number];
  ambient: [number, number, number];
  haze: [number, number, number];
  /** 0 by day, 1 at night: windows, street lights and the name's own glow. */
  night: number;
};

export const DAY_END = 0.72;
export const NIGHT = 0.86;
/** Where the opening holds the night while the camera rises. */
export const NIGHT_HOLD = 0.93;
const NIGHT_END = 0.95;

const mix = (a: Rgb, b: Rgb, t: number): [number, number, number] => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t)
];

function unit([x, y, z]: Rgb): [number, number, number] {
  const length = Math.hypot(x, y, z) || 1;

  return [x / length, y / length, z / length];
}

export const wrap = (phase: number) => phase - Math.floor(phase);

export function lightAt(phase: number): Light {
  const p = wrap(phase);
  const night = smoothstep(0.7, NIGHT, p) * (1 - smoothstep(NIGHT_END, 1, p));
  // Past the end of the night the sun is already waiting at sunrise.
  const day = p > NIGHT_END ? 0 : clamp(p / DAY_END);
  const arc = Math.PI * (0.055 + 0.89 * day);
  const height = Math.sin(arc);
  const sunlight = unit([Math.cos(arc) * 1.15, 0.16 + height * 1.25, -0.42 * height + 0.1]);
  const moonlight = unit([-0.5, 0.9, 0.35]);

  return {
    direction: unit(mix(sunlight, moonlight, night)),
    sun: mix(mix([4.6, 1.75, 0.62], [3, 2.72, 2.3], smoothstep(0.22, 0.9, height)), [0.1, 0.15, 0.34], night),
    ambient: mix(mix([0.26, 0.24, 0.46], [0.45, 0.555, 0.75], smoothstep(0.1, 0.8, height)), [0.018, 0.028, 0.085], night),
    haze: mix(mix([1.25, 0.55, 0.32], [0.72, 0.82, 0.95], smoothstep(0.15, 0.8, height)), [0.03, 0.04, 0.12], night),
    night
  };
}

const RIYADH = { latitude: 24.7136, longitude: 46.6753, offset: 3 };
const RAD = Math.PI / 180;
/** Minutes of half-light on either side of the sun, as hours. */
const TWILIGHT = 0.9;

/** Sunrise and sunset in Riyadh, in local hours (good to a couple of minutes). */
export function riyadhSun(date: Date): { sunrise: number; sunset: number } {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start) / 86_400_000);
  const tilt = -23.44 * RAD * Math.cos(((2 * Math.PI) / 365) * (day + 10));
  const b = ((2 * Math.PI) / 364) * (day - 81);
  const equation = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  const noon = 12 - RIYADH.longitude / 15 + RIYADH.offset - equation / 60;
  const latitude = RIYADH.latitude * RAD;
  const half =
    Math.acos((Math.sin(-0.833 * RAD) - Math.sin(latitude) * Math.sin(tilt)) / (Math.cos(latitude) * Math.cos(tilt))) / RAD / 15;

  return { sunrise: noon - half, sunset: noon + half };
}

/** The phase of the light over Riyadh at a moment. */
export function phaseAt(date: Date): number {
  const hour = (date.getUTCHours() + date.getUTCMinutes() / 60 + RIYADH.offset) % 24;
  const { sunrise, sunset } = riyadhSun(date);
  const dusk = sunset + TWILIGHT;
  const firstLight = sunrise - TWILIGHT;

  if (hour >= sunrise && hour <= sunset) return DAY_END * seg(hour, sunrise, sunset);
  if (hour > sunset && hour <= dusk) return lerp(DAY_END, NIGHT, seg(hour, sunset, dusk));
  if (hour > firstLight && hour < sunrise) return wrap(lerp(NIGHT_END, 1, seg(hour, firstLight, sunrise)));

  const sinceDusk = hour > dusk ? hour - dusk : hour + 24 - dusk;

  return lerp(NIGHT, NIGHT_END, clamp(sinceDusk / (firstLight + 24 - dusk)));
}

/** The still that stands in for the live city, one per part of the day. */
export const STILLS = [
  { key: "fajr", phase: 0.02 },
  { key: "duha", phase: 0.2 },
  { key: "dhuhr", phase: 0.36 },
  { key: "maghrib", phase: 0.655 },
  { key: "layl", phase: 0.9 }
] as const;

export type StillKey = (typeof STILLS)[number]["key"];

export function stillFor(phase: number): StillKey {
  const p = wrap(phase);

  if (p < 0.1 || p >= 0.97) return "fajr";
  if (p < 0.28) return "duha";
  if (p < 0.52) return "dhuhr";
  if (p < 0.78) return "maghrib";

  return "layl";
}
