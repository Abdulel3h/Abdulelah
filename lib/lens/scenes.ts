import * as absher from "./shaders/scenes/absher";
import * as althil from "./shaders/scenes/althil";
import * as chatub from "./shaders/scenes/chatub";
import * as raqmi from "./shaders/scenes/raqmi";
import * as stadium from "./shaders/scenes/stadium";

export type SceneId = "raqmi" | "chatub" | "althil" | "stadium" | "absher-insight-ai";

/** x from the left, y from the top, both 0..1 of the frame; show 0..1. */
export type Label = { key: string; x: number; y: number; show: number };

export type Scene = {
  id: SceneId;
  hour: "sabah" | "duha" | "dhuhr" | "maghrib" | "layl";
  /** GLSL that defines `vec3 scene(vec2 p)`; compiled after KIT. */
  fragment: string;
  /** Loop length, seconds. */
  period: number;
  /** The time of the best still frame, seconds. */
  poster: number;
  /** `day` is the value given to uDay; only althil reads it. */
  labels(t: number, k: number, aspect: number, day?: number): Label[];
};

type Source = { FRAGMENT: string; PERIOD: number; POSTER: number; labels: Scene["labels"] };

const make = (id: SceneId, hour: Scene["hour"], s: Source): Scene => ({
  id,
  hour,
  fragment: s.FRAGMENT,
  period: s.PERIOD,
  poster: s.POSTER,
  labels: s.labels,
});

export const scenes: Record<SceneId, Scene> = {
  raqmi: make("raqmi", "sabah", raqmi),
  chatub: make("chatub", "duha", chatub),
  althil: make("althil", "dhuhr", althil),
  stadium: make("stadium", "maghrib", stadium),
  "absher-insight-ai": make("absher-insight-ai", "layl", absher),
};
