import { clamp, lerp, seg } from "@/lib/madda/motion";

/**
 * The light of the site's one place, as numbers. An hour is a point on a ring
 * of six plates (0 fajr, 1 sabah, 2 duha, 3 dhuhr, 4 maghrib, 5 layl, 6 is
 * fajr again), so a sky can stand anywhere between two of them. Pure.
 */

export type Rgb = [number, number, number];

export const PLATES = ["fajr", "sabah", "duha", "dhuhr", "maghrib", "layl"] as const;

export type PlateHour = (typeof PLATES)[number];

type Plate = {
  zenith: string;
  horizon: string;
  ground: string;
  band: string;
  sun: string;
  /** Where the disc stands: x of the frame, y from the horizon (down is positive), radius, strength. */
  disc: [number, number, number, number];
  night: number;
  /** The sun's track on the plain. */
  track: number;
};

const NONE = "#000000";

const TABLE: Record<PlateHour, Plate> = {
  fajr: { zenith: "#1a2440", horizon: "#f0b48f", ground: "#2a2630", band: NONE, sun: "#ffb488", disc: [0.3, 0.05, 0.02, 0.55], night: 0.1, track: 0.45 },
  sabah: { zenith: "#6f9fd0", horizon: "#f3e3c8", ground: "#c9b089", band: NONE, sun: "#fff0d2", disc: [0.27, -0.16, 0.022, 0.75], night: 0, track: 0.1 },
  duha: { zenith: "#4f8fd6", horizon: "#d7e7f2", ground: "#d9c49f", band: NONE, sun: "#fff8ea", disc: [0.24, -0.46, 0.021, 0.62], night: 0, track: 0 },
  dhuhr: { zenith: "#77a9dc", horizon: "#eef3f5", ground: "#e7d7b6", band: NONE, sun: "#ffffff", disc: [0.45, -0.54, 0.022, 0.9], night: 0, track: 0 },
  maghrib: { zenith: "#33415f", horizon: "#f2a25c", ground: "#3a2a24", band: NONE, sun: "#ffc58a", disc: [0.658, -0.012, 0.034, 0.62], night: 0, track: 1 },
  layl: { zenith: "#070b1a", horizon: "#1b2444", ground: "#0b0e1c", band: "#b9783f", sun: "#ffc58a", disc: [0.74, 0.1, 0.03, 0], night: 1, track: 0 }
};

export const channels = (hex: string): Rgb => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb;

const linear = (hex: string): Rgb => channels(hex).map((value) => Math.pow(value, 2.2)) as Rgb;
const blend = <T extends number[]>(a: T, b: T, t: number) => a.map((value, at) => lerp(value, b[at], t)) as T;

const BAND = 0.55;

const lit = PLATES.map((hour) => {
  const plate = TABLE[hour];

  return {
    ...plate,
    zenith: linear(plate.zenith),
    horizon: linear(plate.horizon),
    ground: linear(plate.ground),
    band: linear(plate.band).map((value) => value * BAND) as Rgb,
    sun: linear(plate.sun)
  };
});

export type Sky = {
  zenith: Rgb;
  horizon: Rgb;
  ground: Rgb;
  band: Rgb;
  sun: Rgb;
  disc: [number, number, number, number];
  night: number;
  track: number;
  /** How bright the plate is behind a word, 0 to 1: the glass answers to it. */
  bright: number;
};

const ring = (value: number) => value - Math.floor(value / PLATES.length) * PLATES.length;

export const plateOf = (hour: string): number => Math.max(0, PLATES.indexOf(hour as PlateHour));

/** The hour whose plate a point on the ring is nearest to. */
export const nearest = (at: number): PlateHour => PLATES[Math.round(ring(at)) % PLATES.length];

export function skyAt(at: number): Sky {
  const place = ring(at);
  const from = Math.floor(place) % PLATES.length;
  const a = lit[from];
  const b = lit[(from + 1) % PLATES.length];
  const t = place - Math.floor(place);
  const horizon = blend(a.horizon, b.horizon, t);
  const zenith = blend(a.zenith, b.zenith, t);
  const middle = blend(horizon, zenith, 0.5);
  const luma = middle[0] * 0.2126 + middle[1] * 0.7152 + middle[2] * 0.0722;

  return {
    zenith,
    horizon,
    ground: blend(a.ground, b.ground, t),
    band: blend(a.band, b.band, t),
    sun: blend(a.sun, b.sun, t),
    disc: blend(a.disc, b.disc, t),
    night: lerp(a.night, b.night, t),
    track: lerp(a.track, b.track, t),
    bright: seg(luma, 0.14, 0.4)
  };
}

/** lib/city/day's number for the light over Riyadh, as a point on the ring. */
const TURNS: [number, number][] = [
  [-0.14, -1],
  [-0.05, -1],
  [-0.015, 0],
  [0, 0.25],
  [0.08, 1],
  [0.2, 2],
  [0.36, 3],
  [0.54, 3.4],
  [0.69, 4],
  [0.74, 4.2],
  [0.86, 5]
];

export function plateFromDay(phase: number): number {
  const wrapped = phase - Math.floor(phase);
  const p = wrapped > 0.86 ? wrapped - 1 : wrapped;

  for (let at = 1; at < TURNS.length; at += 1) {
    const [end, to] = TURNS[at];
    const [start, from] = TURNS[at - 1];

    if (p <= end) return ring(lerp(from, to, clamp((p - start) / (end - start))));
  }

  return 5;
}

/** The hour whose light Riyadh is nearest to; lib/madda/head repeats it before the first paint. */
export const hourNow = (phase: number): PlateHour => nearest(plateFromDay(phase));

/** Where a sky that only runs forward stops to be at `hour` again. */
export function onwards(from: number, hour: PlateHour): number {
  const goal = PLATES.indexOf(hour);

  // Already there, give or take: stay in this morning.
  return Math.abs(from - goal) < 0.35 || from < goal ? goal : goal + PLATES.length;
}

export type SceneLight = { sun: Rgb; sunColor: Rgb; sky: Rgb; ground: Rgb; night: number };

/** Elevation and azimuth (from east towards north) of the light on a scene, then its colours. */
const SCENE: Record<PlateHour, [number, number, string, number, string, string]> = {
  fajr: [6, -10, "#ffb488", 0.6, "#1a2440", "#2a2630"],
  sabah: [18, -15, "#ffe2b0", 1, "#6f9fd0", "#c9b089"],
  duha: [42, -40, "#fff3d6", 1, "#4f8fd6", "#d9c49f"],
  dhuhr: [68, -90, "#ffffff", 1, "#77a9dc", "#e7d7b6"],
  maghrib: [9, -165, "#ff9d4a", 1, "#33415f", "#3a2a24"],
  layl: [50, 60, "#9db4e8", 0.25, "#070b1a", "#0b0e1c"]
};

export function sceneLight(hour: string): SceneLight {
  const [height, azimuth, sun, strength, sky, ground] = SCENE[hour as PlateHour] ?? SCENE.duha;
  const up = (height * Math.PI) / 180;
  const round = (azimuth * Math.PI) / 180;

  return {
    sun: [Math.cos(up) * Math.cos(round), Math.cos(up) * Math.sin(round), Math.sin(up)],
    sunColor: channels(sun).map((value) => value * strength) as Rgb,
    sky: channels(sky),
    ground: channels(ground),
    night: hour === "layl" ? 1 : 0
  };
}
