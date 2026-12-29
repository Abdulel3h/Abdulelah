import { apertureAt, viewOf, type Aperture } from "@/lib/lens/aperture";
import { gallery, type Look } from "@/lib/lens/gallery";
import { placed, type WordShape } from "@/lib/lens/geometry";
import { bind, drop, program, target, texture, type Program, type Target, type Texture } from "@/lib/lens/gl";
import { plateOf, sceneLight, skyAt, type Sky } from "@/lib/lens/palette";
import { blockOf, cropOf, pictures, type PictureId } from "@/lib/lens/pictures";
import { scenes as registered, type Cue, type Scene, type SceneId } from "@/lib/lens/scenes";
import { halfField, type Field } from "@/lib/lens/sdf";
import { BLUR } from "@/lib/lens/shaders/blur";
import { BACK, GLASS } from "@/lib/lens/shaders/glass";
import { KIT } from "@/lib/lens/shaders/scenes/kit";
import { SKY } from "@/lib/lens/shaders/sky";
import { clamp, lerp, seg } from "@/lib/madda/motion";

/**
 * «العدسة»: one canvas behind the page's text. It draws a sky or a scene, soft
 * and a little dimmed, and the page's word as a slab of clear glass through
 * which the same picture is in focus. The page says what stands where
 * (`update`); the lens draws it, and keeps drawing only while a scene plays.
 */

/** What can be seen: the horizon at a point of the day, one of the scenes, or a real picture. */
export type Film =
  | { kind: "sky"; /** A point on palette's ring. */ at: number; /** The horizon's height, a share of the frame from its top. */ horizon: number }
  | {
      kind: "scene";
      id: string;
      hour: string;
      /** One of the scene's own moments (`cues`), then a count: a new value plays it from its beginning. */
      cue?: string;
      /** How far it is built. */
      built: number;
      /** The sun's own clock, where a scene has one. */
      day: number;
      /** Until the scene can be drawn, the plate of its hour stands in, with its horizon here. */
      horizon: number;
    }
  | { kind: "picture"; id: PictureId; hour: string; /** How far its opening has come. */ built: number; horizon: number };

export type Body = {
  shape: WordShape;
  /** 0 at rest, 1 stretched. */
  s: number;
  /** 0 nothing, a hairline, then 1 the full stroke. */
  swell: number;
  aperture?: Aperture;
  /** 0 to 1: out of the line. */
  open?: number;
  /** 0 to 1: to the whole frame. */
  through?: number;
};

export type LensState = {
  /** What is around the glass and seen through the letters. */
  world: Film;
  /** What is seen through the aperture, when it is another picture. */
  slot?: Film | null;
  /** How much of the frame the slot covers, and how sharp it is there: the hand-over. */
  show?: number;
  focus?: number;
  bodies: Body[];
  /** The slot's opening, also after its word has gone. */
  frame?: Aperture | null;
  /** Where the slot's labels go. */
  labels?: HTMLElement | null;
};

export type Lens = {
  update: (state: LensState) => void;
  /** Makes these words and scenes ready while the page is idle, in this order. */
  prepare: (shapes: WordShape[], scenes: string[]) => void;
  resize: () => void;
  /** Something lies over the whole plate: stop until it is gone. */
  cover: (on: boolean) => void;
  dispose: () => void;
  /** The scenes that can be drawn. */
  has: (id: string) => id is SceneId;
  /** Fetches a picture the reader comes to soon. */
  near: (id: PictureId) => void;
};

export type LensOptions = {
  /** After the first good frame. */
  onReady?: () => void;
  /** The lens has stopped for good: the page goes back to its CSS look. */
  onLost?: () => void;
};

type Kept = { film: Target; soft: [Target, Target]; use: [number, number]; key: string; rough: boolean; softKey: string };

/** The film is never wider than this while it moves; a still sky is drawn finer once. */
const FILM = 960;
const STILL = 1440;
const MOST_RATIO = 2;
/** What is drawn around an opening for its rim to bend, in pixels of the page. */
const SPARE = 24;
/** Letters turn to mush below these: the first for ordinary screens, the second for a phone's. */
const LOWEST = [0.8, 1.35];

const all: Partial<Record<SceneId, Scene>> = registered;

/** As `sceneSource` does it: back to light, with the last pass's shoulder undone in advance. */
const PICTURE = `#version 300 es
precision highp float;
in vec2 vUv; out vec4 outColor;
uniform sampler2D P; uniform vec4 uMap,uCrop; uniform vec4 uBlock[4]; uniform float uFour;
void main(){ vec2 v = uMap.xy+vec2(vUv.x,1.-vUv.y)*uMap.zw, p = uCrop.xy+v*uCrop.zw;
 if(uFour>.5){ vec2 k = clamp(floor(v*2.),0.,1.); vec4 r = uBlock[int(k.x+2.*k.y)]; p = r.xy+(v*2.-k)*r.zw; }
 vec3 c = pow(texture(P,p).rgb,vec3(2.2));
 outColor = vec4(mix(c,0.7-0.3*log(1.0-(min(c,vec3(0.985))-0.7)/0.3),step(0.7,c)),0.0); }`;
const sceneSource = (scene: Scene) => `#version 300 es
${KIT}
${scene.fragment}
in vec2 vUv; out vec4 outColor;
uniform vec4 uMap;
void main(){ vec2 p = vUv*uMap.xy+uMap.zw;
 // back to light, and undo the last pass's shoulder in advance: a scene has already rolled its highlights off
 vec3 c = pow(clamp(scene(p),0.0,1.0),vec3(2.2));
 outColor = vec4(mix(c,0.7-0.3*log(1.0-(min(c,vec3(0.985))-0.7)/0.3),step(0.7,c)),0.0); }`;

/** What a scene may cost: its film's width, and whether its edges are sampled more than once. It only ever steps down. */
const LADDER = [
  { width: 960, quality: 1 },
  { width: 960, quality: 0 },
  { width: 640, quality: 0 },
  { width: 480, quality: 0 }
];
/** Milliseconds a scene's film may take on the graphics card, on average. */
const DEAR = 8;

/** Tileable fractal noise, 0 to 1. */
function clouds(size: number): Float32Array {
  const sum = new Float32Array(size * size);
  let seed = 7;
  let amp = 1;
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

  for (let f = 4; f <= size / 2; f *= 2, amp *= 0.52) {
    const grid = new Float32Array(f * f);

    for (let i = 0; i < grid.length; i += 1) grid[i] = next();

    for (let y = 0; y < size; y += 1) {
      const v = (y * f) / size;
      const j = Math.floor(v);
      const b = ease(v - j);
      const j1 = (j + 1) % f;

      for (let x = 0; x < size; x += 1) {
        const u = (x * f) / size;
        const i = Math.floor(u);
        const c = ease(u - i);
        const i1 = (i + 1) % f;

        sum[y * size + x] += amp * ((grid[j * f + i] * (1 - c) + grid[j * f + i1] * c) * (1 - b) + (grid[j1 * f + i] * (1 - c) + grid[j1 * f + i1] * c) * b);
      }
    }
  }

  let low = 1e9;
  let high = -1e9;

  for (let i = 0; i < sum.length; i += 1) {
    low = Math.min(low, sum[i]);
    high = Math.max(high, sum[i]);
  }
  for (let i = 0; i < sum.length; i += 1) sum[i] = (sum[i] - low) / (high - low);

  return sum;
}

export function startLens(canvas: HTMLCanvasElement, options: LensOptions = {}): Lens {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "default" })!;

  if (!gl) throw new Error("lens: no WebGL2");
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) throw new Error("lens: no half-float targets");

  const html = document.documentElement;
  const timer = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  const sky = program(gl, SKY);
  const blur = program(gl, BLUR);
  const back = program(gl, BACK);
  const glass = program(gl, GLASS);
  const print = program(gl, PICTURE);
  const scenes: Partial<Record<SceneId, Program | null>> = {};
  const fields: Record<string, { field: Field; texture: Texture }> = {};
  const noise = texture(gl, 256, 256, [gl.R16F, gl.RED, gl.FLOAT], clouds(256), { repeat: true });
  const grain = (() => {
    const data = new Uint8Array(256 * 256 * 4);

    for (let i = 0; i < data.length; i += 1) data[i] = (255 * (Math.random() + Math.random())) / 2;

    return texture(gl, 256, 256, [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], data, { smooth: false, repeat: true });
  })();
  const nothing = texture(gl, 1, 1, [gl.RGBA16F, gl.RGBA, gl.FLOAT], new Float32Array([1e3, 0, 0, 0]));

  gl.bindVertexArray(gl.createVertexArray());

  let state: LensState | null = null;
  let world: Kept | null = null;
  let slot: Kept | null = null;
  let width = 1;
  let height = 1;
  let ratio = 1;
  let ratioCap = MOST_RATIO;
  let time = 0;
  /** The moment asked of the scene that plays. */
  let cue: Cue | undefined;
  let asked = "";
  let last = 0;
  let beat = 0;
  let frame = 0;
  let started = false;
  let gone = false;
  let seen = true;
  const lowest = LOWEST[window.devicePixelRatio > 1.5 ? 1 : 0];
  let slow = 0;
  let covered = false;
  let level = canvas.clientWidth < 700 ? 1 : 0;
  let cost = 0;
  let samples = 0;
  let query: WebGLQuery | null = null;
  let playing = "";
  let grainAt: [number, number] = [0, 0];
  let grainWhen = 0;
  let idle = 0;
  let queue: WordShape[] = [];
  let wanted: SceneId[] = [];

  const paused = () => html.hasAttribute("data-paused") || html.hasAttribute("data-asking");
  const three = (made: Program, name: string, value: number[]) => gl.uniform3f(made.at(name), value[0], value[1], value[2]);

  /* ------------------------------------------------------------- films */

  function keep(): Kept {
    const w = Math.min(STILL, Math.max(FILM, Math.round(width * Math.min(ratio, 1.25))));
    const h = Math.round((w * height) / width);
    // A tall phone: the same number of pixels, in its own shape.
    const fit = Math.min(1, Math.sqrt(1_500_000 / (w * h)));
    const fw = Math.max(16, Math.round(w * fit));
    const fh = Math.max(16, Math.round(h * fit));
    const bw = Math.max(8, Math.round((width >= height ? FILM : FILM * 0.62) / 4));
    const bh = Math.max(8, Math.round((bw * height) / width));

    return {
      film: target(gl, fw, fh),
      soft: [target(gl, bw, bh), target(gl, bw, bh)],
      use: [1, 1],
      key: "",
      rough: false,
      softKey: ""
    };
  }

  function free(kept: Kept | null) {
    if (!kept) return;

    drop(gl, kept.film);
    kept.soft.forEach((made) => drop(gl, made));
  }

  /** Whether a scene's program is still with the driver. */
  const making = () =>
    (Object.keys(scenes) as SceneId[]).some((id) => {
      try {
        return Boolean(scenes[id]) && !scenes[id]!.ready();
      } catch {
        scenes[id] = null;

        return false;
      }
    });

  function compile(name: string): Program | null {
    const id = name as SceneId;
    const scene = all[id];

    if (!scene) return null;
    if (scenes[id] === undefined) {
      // One at a time: the driver may need seconds for each.
      if (making()) {
        wanted = [id].concat(wanted.filter((other) => other !== id));

        return null;
      }

      scenes[id] = program(gl, sceneSource(scene));
    }

    const made = scenes[id];

    if (!made) return null;

    try {
      return made.ready() ? made : null;
    } catch (error) {
      if (process.env.NODE_ENV !== "production") console.warn(error);
      scenes[id] = null;

      return null;
    }
  }

  function drawSky(kept: Kept, at: number, horizon: number, rough: boolean) {
    const light = skyAt(at);
    const share = rough ? Math.min(1, Math.max(FILM, width * 0.5) / kept.film.width) : 1;
    const w = Math.round(kept.film.width * share);
    const h = Math.round(kept.film.height * share);
    const aspect = width / height;
    const town = Math.max(0.42, Math.min(1, 0.2 + 0.5 * aspect));
    const unit = 0.047 * town;

    kept.use = [w / kept.film.width, h / kept.film.height];
    gl.bindFramebuffer(gl.FRAMEBUFFER, kept.film.frame);
    gl.viewport(0, 0, w, h);
    sky.use();
    gl.uniform1f(sky.at("ASP"), aspect);
    gl.uniform1f(sky.at("PX"), 1 / h);
    gl.uniform1f(sky.at("T"), 20 + time);
    gl.uniform1f(sky.at("NI"), light.night);
    gl.uniform1f(sky.at("GLOW"), light.track);
    gl.uniform1f(sky.at("HOR"), horizon);
    gl.uniform1f(sky.at("SKS"), town);
    three(sky, "ZEN", light.zenith);
    three(sky, "HZN", light.horizon);
    three(sky, "GND", light.ground);
    three(sky, "BAND", light.band);
    three(sky, "SUNC", light.sun);
    // The three known towers, in units of their own height from the middle.
    three(sky, "LM", [(-0.0165 * aspect) / unit, (-0.204 * aspect) / unit, (0.247 * aspect) / unit]);
    gl.uniform4f(sky.at("SUN"), light.disc[0], light.disc[1] + horizon, light.disc[2] * Math.min(1, 0.5 + 0.5 * aspect), light.disc[3]);
    bind(gl, sky.at("NT"), noise, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** A rolling average of what the scene costs, where the browser can tell. */
  function timed(work: () => void) {
    if (!timer) return work();

    if (query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) {
      const spent = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6;

      if (!gl.getParameter(timer.GPU_DISJOINT_EXT)) cost = cost ? lerp(cost, spent, 0.08) : spent;
      samples += 1;
      gl.deleteQuery(query);
      query = null;

      if (samples > 24 && cost > DEAR) ease();
    }

    if (query) return work();

    query = gl.createQuery();
    if (query) gl.beginQuery(timer.TIME_ELAPSED_EXT, query);
    work();
    if (query) gl.endQuery(timer.TIME_ELAPSED_EXT);
  }

  /** One step down the ladder, and a fresh measure. */
  function ease(): boolean {
    if (level >= LADDER.length - 1) return false;

    level += 1;
    cost = 0;
    samples = 0;

    return true;
  }

  /** `at` is where the picture is composed; `part` is what of the frame is drawn. */
  function drawScene(kept: Kept, made: Program, film: Extract<Film, { kind: "scene" }>, at: { x: number; y: number; w: number; h: number }, part: [number, number, number, number]) {
    const light = sceneLight(film.hour);
    const [px, py, pw, ph] = part;
    const { width: wide, quality } = LADDER[level];
    const most = Math.min(1, (pw * ratio) / kept.film.width, wide / kept.film.width);
    // A narrow opening is drawn at the screen's own size; the whole frame at the film's.
    const w = Math.max(8, Math.round(kept.film.width * most));
    const h = Math.max(8, Math.min(kept.film.height, Math.round((w * ph) / pw)));

    kept.use = [w / kept.film.width, h / kept.film.height];
    gl.bindFramebuffer(gl.FRAMEBUFFER, kept.film.frame);
    gl.viewport(0, 0, w, h);
    made.use();
    gl.uniform4f(made.at("uMap"), pw / at.h, ph / at.h, (px - at.x) / at.h, (at.y - py - ph) / at.h);
    gl.uniform1f(made.at("uTime"), time);
    gl.uniform1f(made.at("uK"), film.built);
    gl.uniform1f(made.at("uAspect"), at.w / at.h);
    three(made, "uSun", light.sun);
    three(made, "uSunColor", light.sunColor);
    three(made, "uSkyColor", light.sky);
    three(made, "uGroundColor", light.ground);
    gl.uniform1f(made.at("uNight"), light.night);
    gl.uniform1f(made.at("uDay"), film.day);
    gl.uniform1f(made.at("uQuality"), quality);
    timed(() => gl.drawArrays(gl.TRIANGLES, 0, 3));
  }

  /** A picture fills the box it is composed for, and all of the opening once that is larger; `rim` is the wall around the box, where nothing has to be. */
  function drawPicture(kept: Kept, { texture: source, shot }: Look, built: number, at: { x: number; y: number; w: number; h: number }, part: [number, number, number, number], four: boolean, rim: number) {
    const [px, py, pw, ph] = part;
    const reach = Math.max(1, (Math.max(at.x - px, px + pw - at.x) - SPARE - rim) / at.w, (Math.max(at.y - py, py + ph - at.y) - SPARE - rim) / at.h);
    const across = 1 / (at.w * reach * 2);
    const down = 1 / (at.h * reach * 2);
    const block = four ? blockOf(shot, at.w / at.h) : null;
    const most = Math.min(1, (pw * ratio) / kept.film.width);
    const w = Math.max(8, Math.round(kept.film.width * most));
    const h = Math.max(8, Math.min(kept.film.height, Math.round((w * ph) / pw)));

    kept.use = [w / kept.film.width, h / kept.film.height];
    gl.bindFramebuffer(gl.FRAMEBUFFER, kept.film.frame);
    gl.viewport(0, 0, w, h);
    print.use();
    bind(gl, print.at("P"), source, 0);
    gl.uniform4f(print.at("uMap"), 0.5 + (px - at.x) * across, 0.5 + (py - at.y) * down, pw * across, ph * down);
    gl.uniform4f(print.at("uCrop"), ...cropOf(shot, at.w / at.h, lerp(1.08, 1, built)));
    gl.uniform1f(print.at("uFour"), block ? 1 : 0);
    if (block) gl.uniform4fv(print.at("uBlock"), block.flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function blurOf(kept: Kept, width: number) {
    const [one, two] = kept.soft;

    const key = `${kept.key} ${width.toFixed(2)}`;

    if (kept.softKey === key) return;

    kept.softKey = key;
    blur.use();
    gl.viewport(0, 0, one.width, one.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, one.frame);
    bind(gl, blur.at("F"), kept.film.texture, 0);
    gl.uniform2f(blur.at("SUB"), kept.use[0], kept.use[1]);
    gl.uniform2f(blur.at("STEP"), (kept.use[0] * width) / one.width, 0);
    gl.uniform2f(blur.at("FINE"), (kept.use[0] * 0.25) / one.width, (kept.use[1] * 0.25) / one.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, two.frame);
    bind(gl, blur.at("F"), one.texture, 0);
    gl.uniform2f(blur.at("SUB"), 1, 1);
    gl.uniform2f(blur.at("STEP"), 0, width / two.height);
    gl.uniform2f(blur.at("FINE"), 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Draws a film if anything in it has changed. Returns the part of the frame it covers. */
  function shoot(kept: Kept, film: Film, at: { x: number; y: number; w: number; h: number }, part: [number, number, number, number], rim = 0): [number, number, number, number] {
    const whole: [number, number, number, number] = [0, 0, width, height];

    if (film.kind === "scene") {
      const made = compile(film.id);

      if (made) {
        const key = [film.id, film.hour, film.built.toFixed(3), film.day.toFixed(4), time.toFixed(3), part.map((value) => value.toFixed(1)), at.w.toFixed(1), at.y.toFixed(1)].join();

        if (key !== kept.key) {
          drawScene(kept, made, film, at, part);
          kept.key = key;
        }

        return part;
      }
    }

    if (film.kind === "picture") {
      const seen = walls.look(film.id);

      if (seen && print.ready()) {
        const four = state?.frame?.cells[1] === 2;
        const key = [film.id, four, seen.stamp, film.built.toFixed(3), part.map((value) => value.toFixed(1)), at.w.toFixed(1), at.y.toFixed(1)].join();

        if (key !== kept.key) {
          drawPicture(kept, seen, film.built, at, part, four, rim);
          kept.key = key;
        }

        return part;
      }
    }

    {
      const at = film.kind === "sky" ? film.at : plateOf(film.hour);
      const key = `sky ${at.toFixed(3)} ${film.horizon.toFixed(4)}`;

      if (key !== kept.key || kept.rough) {
        // While the hour runs the sky is drawn small; once it stands, once more in full.
        const rough = key !== kept.key && kept.key.indexOf("sky") === 0;

        drawSky(kept, at, film.horizon, rough);
        kept.rough = rough;
        kept.key = key;
        kept.softKey = "";
      }
    }

    return whole;
  }

  /* ------------------------------------------------------------- glass */

  function fieldFor(shape: WordShape, text: string) {
    const key = `${text}|${shape.font.weight}|${shape.font.family}`;

    if (!fields[key]) {
      const field = halfField(text, shape.font, shape.rtl);

      fields[key] = { field, texture: texture(gl, field.width, field.height, [gl.RGBA16F, gl.RGBA, gl.FLOAT], field.data) };
      // The texture is all that is needed from here.
      field.data = new Float32Array(0);
    }

    return fields[key];
  }

  function common(made: Program, light: Sky, part: [number, number, number, number]) {
    made.use();
    gl.uniform2f(made.at("R"), canvas.width, canvas.height);
    gl.uniform1f(made.at("DPR"), ratio);
    gl.uniform1f(made.at("NI"), light.night);
    gl.uniform1f(made.at("DIM"), lerp(0.87, 0.96, light.bright));
    gl.uniform2f(made.at("FS"), world!.use[0], world!.use[1]);
    gl.uniform4f(made.at("SR"), part[0] * ratio, part[1] * ratio, part[2] * ratio, part[3] * ratio);
    gl.uniform2f(made.at("SS"), slot ? slot.use[0] : 1, slot ? slot.use[1] : 1);
    gl.uniform2f(made.at("GO"), grainAt[0], grainAt[1]);
    gl.uniform1f(made.at("GS"), Math.max(1, ratio * 0.5));
    bind(gl, made.at("F"), world!.film.texture, 0);
    bind(gl, made.at("B"), world!.soft[1].texture, 1);
    bind(gl, made.at("S"), slot ? slot.film.texture : nothing, 2);
    bind(gl, made.at("GN"), grain, 3);
  }

  /** Where a word and its opening are now. */
  function laid(body: Body) {
    const { shape } = body;
    const at = placed(shape, body.s);
    const half = shape.thick / 2;
    const bar = { x: (at.line.left + at.line.right) / 2, y: shape.base - half, w: (at.line.right - at.line.left) / 2, h: half };
    const open = body.open ?? 0;

    return { at, bar, hole: body.aperture && open > 0 ? apertureAt(body.aperture, bar, { width, height }, open, body.through ?? 0) : null };
  }

  /** The frame around the glass. What a plain opening is sure to cover is not drawn twice. */
  function drawBack(hole: Aperture | null) {
    const inset = hole ? hole.radius + 2 : 0;

    if (!hole || hole.cut !== 0 || hole.w <= inset || hole.h <= inset) return gl.drawArrays(gl.TRIANGLES, 0, 3);

    const held = (value: number, most: number) => Math.round(clamp(value * ratio, 0, most));
    const x0 = held(hole.x - hole.w + inset, canvas.width);
    const x1 = held(hole.x + hole.w - inset, canvas.width);
    const y0 = held(height - (hole.y + hole.h - inset), canvas.height);
    const y1 = held(height - (hole.y - hole.h + inset), canvas.height);

    gl.enable(gl.SCISSOR_TEST);
    [
      [0, 0, canvas.width, y0],
      [0, y1, canvas.width, canvas.height - y1],
      [0, y0, x0, y1 - y0],
      [x1, y0, canvas.width - x1, y1 - y0]
    ].forEach(([x, y, w, h]) => {
      if (w <= 0 || h <= 0) return;

      gl.scissor(x, y, w, h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    gl.disable(gl.SCISSOR_TEST);
  }

  function drawBody(body: Body, light: Sky, horizon: number, own: number, old: boolean) {
    const { shape } = body;
    const { at, bar, hole } = laid(body);
    const open = body.open ?? 0;
    // A word that never opened does not leave with the opening.
    const through = hole ? (body.through ?? 0) : 0;
    const half = shape.thick / 2;
    const edge = shape.em * 0.05;
    let { left, right } = at.line;
    let a = at.a;
    let b = at.b;

    if (hole) {
      // The halves make room for the opening, and leave with it.
      const roomLeft = Math.max(0, left - (hole.x - hole.w - edge));
      const roomRight = Math.max(0, hole.x + hole.w + edge - right);

      left -= roomLeft;
      right += roomRight;
      a += shape.rtl ? roomRight : -roomLeft;
      b += shape.rtl ? -roomLeft : roomRight;
    }

    const one = fieldFor(shape, shape.a.text);
    const two = shape.b ? fieldFor(shape, shape.b.text) : null;
    const stem = half * ratio;
    const box = [1e6, 1e6, -1e6, -1e6];
    const cover = (x: number, y: number, x1: number, y1: number) => {
      box[0] = Math.min(box[0], x);
      box[1] = Math.min(box[1], y);
      box[2] = Math.max(box[2], x1);
      box[3] = Math.max(box[3], y1);
    };
    const place = (name: string, size: string, from: { field: Field } | null, x: number) => {
      if (!from) return gl.uniform4f(glass.at(name), 0, 0, 1, 0);

      const { field } = from;
      const scale = shape.em / field.em;
      const l = x - field.left * scale;
      const t = shape.base - field.base * scale;

      cover(l, t, l + field.width * scale, t + field.height * scale);
      gl.uniform4f(glass.at(name), l * ratio, t * ratio, scale * ratio, 1);

      return gl.uniform2f(glass.at(size), field.width, field.height);
    };

    common(glass, light, slotPart);
    place("LA", "TA", one, a);
    place("LB", "TB", two, b);
    bind(gl, glass.at("DA"), one.texture, 4);
    bind(gl, glass.at("DB"), two ? two.texture : nothing, 5);

    // At rest the halves lie over each other along the tatweel they share: each is drawn as far as the middle of it.
    const ends = shape.rtl ? [a, b + shape.wide.b] : [b, a + shape.wide.a];
    const over = shape.b ? ends[1] - ends[0] : 0;

    gl.uniform2f(glass.at("CUT"), ((ends[0] + ends[1]) / 2) * ratio, over > shape.em * 0.12 ? (shape.rtl ? 1 : -1) : 0);

    const long = (right - left) / 2;

    if (long > 0) cover(left - half, shape.base - half * 3, right + half, shape.base + half);
    gl.uniform4f(glass.at("BAR"), ((left + right) / 2) * ratio, bar.y * ratio, long * ratio, stem);
    gl.uniform1f(glass.at("OPEN"), hole ? open : 0);

    if (hole) {
      cover(hole.x - hole.w - half * 2, hole.y - hole.h - half * 2, hole.x + hole.w + half * 2, hole.y + hole.h + half * 2);
      gl.uniform4f(glass.at("AP"), hole.x * ratio, hole.y * ratio, hole.w * ratio, hole.h * ratio);
      gl.uniform1f(glass.at("APR"), hole.radius * ratio);
      gl.uniform1i(glass.at("KIND"), hole.cut);
      gl.uniform2f(glass.at("CELL"), hole.cells[0], hole.cells[1]);
      gl.uniform1f(glass.at("GAP"), hole.cut === 2 ? hole.gap : hole.gap * ratio);
    }

    // Morning and noon must not turn to milk: there the face is deeper than the sky, never lighter.
    const calm = 1 - through;

    gl.uniform1f(glass.at("OWN"), own);
    gl.uniform1f(glass.at("STEM"), stem);
    gl.uniform1f(glass.at("THIN"), (1 - body.swell) * stem * 1.02);
    gl.uniform1f(glass.at("ALPHA"), seg(body.swell, 0, 0.25));
    gl.uniform1f(glass.at("HOLLOW"), shape.hollow ? 1 : 0);
    gl.uniform1f(glass.at("GAIN"), 1 + lerp(0.08, shape.hollow ? -0.22 : -0.42, light.bright) * calm);
    gl.uniform1f(glass.at("SAT"), 1 + lerp(0, shape.hollow ? 0.34 : 0.55, light.bright) * calm);
    gl.uniform1f(glass.at("FACE"), calm);
    gl.uniform1f(glass.at("DAY"), light.bright * calm);
    gl.uniform1f(glass.at("MAG"), 1 + 0.04 * calm);
    gl.uniform1f(glass.at("HY"), horizon * canvas.height);
    // The line sits where app/madda.css paints it, so nothing moves when the canvas comes in.
    gl.uniform1f(glass.at("YM"), (shape.base - shape.em * 0.344) * ratio);
    gl.uniform1f(glass.at("EM"), shape.em * ratio);
    gl.uniform1f(glass.at("OLD"), old ? 1 : 0);
    gl.uniform1f(glass.at("SEAM"), 1 - seg(through, 0.15, 0.45));
    gl.uniform1f(glass.at("LEAVE"), 1 - seg(through, 0, 0.45));
    gl.uniform2f(glass.at("L"), lerp(0.32, light.disc[0], 0.35), 0.08);

    const spare = half * 2.4;
    const x0 = Math.max(0, Math.floor((box[0] - spare) * ratio));
    const y0 = Math.max(0, Math.floor((box[1] - spare) * ratio));
    const x1 = Math.min(canvas.width, Math.ceil((box[2] + spare) * ratio));
    const y1 = Math.min(canvas.height, Math.ceil((box[3] + spare) * ratio));

    if (x1 <= x0 || y1 <= y0) return;

    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.scissor(x0, canvas.height - y1, x1 - x0, y1 - y0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
    gl.disable(gl.SCISSOR_TEST);
  }

  /* ------------------------------------------------------------- a frame */

  /** How far a scene that came late has risen out of the sky it stood in for. */
  let rise = 1;
  let slotPart: [number, number, number, number] = [0, 0, 1, 1];
  let named: Record<string, HTMLElement> = {};
  let namedIn: HTMLElement | null = null;
  let sizes: Record<string, [number, number]> = {};

  /** Whether what the opening asks for is there to be drawn. */
  const canShow = (film: Film | null | undefined) =>
    film?.kind === "scene"
      ? Boolean(all[film.id as SceneId]) && Boolean(compile(film.id))
      : film?.kind === "picture" && Boolean(slot?.key.startsWith(`${film.id},`));

  function label(holder: HTMLElement | null | undefined, film: Film | null | undefined, view: Aperture | null, hole: Aperture | null, shown: number) {
    if (namedIn !== (holder ?? null)) {
      Object.keys(named).forEach((key) => (named[key].style.opacity = "0"));
      named = {};
      sizes = {};
      namedIn = holder ?? null;
      holder?.querySelectorAll<HTMLElement>("[data-label]").forEach((element) => (named[element.dataset.label!] = element));
    }

    if (!holder || !film || film.kind === "sky" || !view || !hole || !canShow(film)) return;

    const taken: [number, number, number, number][] = [];
    const told = film.kind === "picture" ? pictures[film.id].labels : all[film.id as SceneId]!.labels(time, film.built, view.w / view.h, film.day);

    told.forEach(({ key, x, y, show: seen }) => {
      const element = named[key];
      const show = film.kind === "scene" && cue?.only && cue.only !== key ? 0 : seen;

      if (!element) return;

      const [wide, high] = sizes[key] ?? (sizes[key] = [element.offsetWidth / 2 + 8, element.offsetHeight / 2 + 8]);
      const px = view.x - view.w + x * view.w * 2;
      const py = view.y - view.h + y * view.h * 2;
      // A label stays inside its opening, and on the screen.
      const cx = clamp(px, Math.min(hole.x, Math.max(0, hole.x - hole.w) + wide), Math.max(hole.x, Math.min(width, hole.x + hole.w) - wide));
      let cy = clamp(py, Math.min(hole.y, hole.y - hole.h + high), Math.max(hole.y, hole.y + hole.h - high));

      if (show > 0.02) {
        // Two labels never lie on each other: the later one goes under the first.
        taken.forEach(([x, y, w, h]) => {
          if (Math.abs(x - cx) < w + wide - 12 && Math.abs(y - cy) < h + high - 10) cy = y + h + high - 10;
        });
        taken.push([cx, cy, wide, high]);
      }

      element.style.opacity = (show * shown).toFixed(3);
      element.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px) translate(-50%, -50%)`;
    });
  }

  const movesAlone = () => Boolean(state?.slot?.kind === "scene" && all[state.slot.id as SceneId] && (state.slot.built > 0 || (state.show ?? 0) > 0) && (state.show ?? 0) < 0.02) || state?.world.kind === "scene";

  function draw() {
    if (!state || gone || gl.isContextLost()) return;
    if (!sky.ready() || !blur.ready() || !back.ready() || !glass.ready()) return void wake();

    if (!world) world = keep();
    if (state.slot && !slot) slot = keep();

    const show = state.show ?? 0;
    const focus = state.focus ?? 0;
    const lead = state.bodies.filter((body) => body.aperture && (body.open ?? 0) > 0)[0];
    const through = lead?.through ?? (show > 0 ? 1 : 0);
    const frameBox = { x: width / 2, y: height / 2, w: width / 2, h: height / 2 };
    const view = lead?.aperture ? viewOf(lead.aperture, { width, height }, through) : null;
    const hole = lead ? laid(lead).hole : null;

    const light = skyAt(state.world.kind === "sky" ? state.world.at : plateOf(state.world.hour));
    // A bright plate needs less blur to fall behind the glass, and keeps its horizon.
    const softness = lerp(1, 0.7, light.bright);

    shoot(world, state.world, frameBox, [0, 0, width, height]);
    if (show < 0.999 || state.bodies.length) blurOf(world, softness);

    if (state.slot && slot && (lead || show > 0.001)) {
      const spare = SPARE;
      const x = hole ? Math.max(0, hole.x - hole.w - spare) : 0;
      const y = hole ? Math.max(0, hole.y - hole.h - spare) : 0;
      const part: [number, number, number, number] =
        show > 0 || !hole ? [0, 0, width, height] : [x, y, Math.min(width, hole.x + hole.w + spare) - x, Math.min(height, hole.y + hole.h + spare) - y];

      // In the hand-over the opening is gone, but the scene stays as it left it.
      const box = state.frame ? viewOf(state.frame, { width, height }, through) : frameBox;
      // The walls around a row of openings hide nothing of a real picture: it is composed inside them.
      const rim = state.slot.kind === "picture" && hole?.cut === 1 ? hole.gap : 0;

      slotPart = shoot(slot, state.slot, rim ? { ...box, w: box.w - rim, h: box.h - rim } : box, part, rim);
      if (show > 0.001 && focus < 0.999) blurOf(slot, softness);
    }

    const horizon = state.world.horizon;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    common(back, light, slotPart);
    bind(gl, back.at("SB"), slot ? slot.soft[1].texture : nothing, 4);
    gl.uniform1f(back.at("SHOW"), state.slot ? show : 0);
    gl.uniform1f(back.at("FOCUS"), focus);
    gl.uniform1f(back.at("HY"), horizon * canvas.height);
    drawBack(hole);

    const film = state.slot;
    const ready = canShow(film);

    if (ready) rise = paused() ? 1 : Math.min(1, rise + 0.06);
    else if (film && film.kind !== "sky" && (lead?.open ?? 0) > 0) {
      // Not made yet: it will begin, and come up, when it is.
      rise = 0;
      time = cue?.at ?? 0;
    } else rise = 1;

    const own = film ? (ready ? rise * rise * (3 - 2 * rise) : film.kind === "sky" ? 1 : 0) : 0;

    state.bodies.forEach((body) => {
      if (body.swell <= 0.001) return;

      // In the hand-over the world is already the next chapter's: a stretched word still on its way out keeps its own sky.
      if (film?.kind === "sky" && show > 0 && body.s > 0.001) drawBody(body, skyAt(film.at), film.horizon, own, true);
      else drawBody(body, light, horizon, own, false);
    });

    label(state.labels, state.slot, view, hole, (lead?.open ?? 0) * (1 - seg(through, 0, 0.35)));

    if (!started) {
      if (gl.getError() !== gl.NO_ERROR) throw new Error("lens: the first frame failed");

      started = true;
      options.onReady?.();
      idle = window.setTimeout(ahead, 300);
    }

    // A picture that came late goes on rising; its clip asks for a frame when it has one.
    if (world.rough || movesAlone() || (film?.kind === "picture" && ready && rise < 1)) wake();
  }

  function fail(error: unknown) {
    if (process.env.NODE_ENV !== "production") console.warn(error);
    dispose();
    options.onLost?.();
  }

  function safely(work: () => void) {
    try {
      work();
    } catch (error) {
      fail(error);
    }
  }

  /** The pictures: which one is on stage, and whether its clip may run. */
  const walls = gallery(
    gl,
    () => wake(),
    () => hang()
  );

  function hang() {
    const film = state?.slot?.kind === "picture" ? state.slot : null;
    const open = Boolean(film) && (film!.built > 0 || (state?.show ?? 0) > 0);

    walls.stage(film?.id ?? null, open && !paused() && seen && !covered && !document.hidden);
  }

  function wake() {
    if (!frame && !gone && seen && !covered && !document.hidden) frame = window.requestAnimationFrame(tick);
  }

  /** Slower than the screen can show: draw fewer pixels. */
  function pace(seconds: number) {
    slow = seconds > 0.026 && seconds < 0.25 ? slow + 1 : Math.max(0, slow - 0.5);

    if (slow < 24 || (ratio <= lowest && level >= LADDER.length - 1)) return;

    slow = 0;
    // The scene gives way first, then the whole canvas.
    if (ease()) return;

    ratioCap = Math.max(lowest, ratio * 0.8);
    resize();
  }

  /** Time, and a new throw of the grain at a film's own rate. */
  function clock(now: number) {
    const seconds = last ? Math.min(0.1, (now - last) / 1000) : 0;

    if (!paused()) {
      if (movesAlone()) time += seconds;
      if (cue?.until && time > cue.until) time -= cue.until - cue.at;

      if (now - grainWhen > 41) {
        grainAt = [Math.floor(Math.random() * 256), Math.floor(Math.random() * 256)];
        grainWhen = now;
      }
    }

    last = now;
  }

  function tick(now: number) {
    frame = 0;

    const moving = movesAlone();

    if (paused() && !world?.rough && started) {
      last = 0;
      beat = 0;

      return;
    }

    if (moving && beat) pace((now - beat) / 1000);
    beat = moving ? now : 0;

    // A scene playing by itself runs at a film's pace; scrolling draws every frame.
    if (moving && started && now - last < 28) return wake();

    clock(now);
    safely(draw);
  }

  /** What the reader will reach next: the scenes' programs, which the driver builds on the side, then the words. */
  function ahead() {
    if (gone) return;

    const waiting = wanted.filter((id) => all[id] && scenes[id] === undefined)[0];
    const busy = making();

    if (waiting && !busy) {
      compile(waiting);
    } else {
      const next = queue.shift();

      if (!next) {
        if (waiting) idle = window.setTimeout(ahead, 300);

        return;
      }

      safely(() => {
        fieldFor(next, next.a.text);
      });
      if (next.b) queue.unshift({ ...next, a: next.b, b: null });
    }

    idle = window.setTimeout(() => ("requestIdleCallback" in window ? window.requestIdleCallback(ahead, { timeout: 800 }) : ahead()), 60);
  }

  function resize() {
    if (gone) return;

    const box = canvas.getBoundingClientRect();

    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    ratio = Math.min(window.devicePixelRatio || 1, ratioCap);
    sizes = {};

    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);

    if (canvas.width === w && canvas.height === h && world) return;

    canvas.width = w;
    canvas.height = h;
    free(world);
    free(slot);
    world = null;
    slot = null;
    wake();
  }

  const watch = new IntersectionObserver((entries) => {
    seen = entries[entries.length - 1].isIntersecting;
    last = 0;
    hang();
    wake();
  });
  const onShow = () => {
    last = 0;
    hang();
    wake();
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    // Whatever was on the card is gone: hand the page back to CSS.
    dispose();
    options.onLost?.();
  };
  const switches = new MutationObserver(onShow);

  function dispose() {
    if (gone) return;

    gone = true;
    window.cancelAnimationFrame(frame);
    window.clearTimeout(idle);
    watch.disconnect();
    switches.disconnect();
    document.removeEventListener("visibilitychange", onShow);
    canvas.removeEventListener("webglcontextlost", onLost);
    walls.dispose();
    Object.keys(named).forEach((key) => (named[key].style.opacity = "0"));

    if (gl.isContextLost()) return;

    free(world);
    free(slot);
    [sky, blur, back, glass, print].forEach((made) => made.dispose());
    (Object.keys(scenes) as SceneId[]).forEach((id) => scenes[id]?.dispose());
    Object.keys(fields).forEach((key) => gl.deleteTexture(fields[key].texture));
    [noise, grain, nothing].forEach((made) => gl.deleteTexture(made));
  }

  watch.observe(canvas);
  switches.observe(html, { attributes: true, attributeFilter: ["data-paused", "data-asking"] });
  document.addEventListener("visibilitychange", onShow);
  canvas.addEventListener("webglcontextlost", onLost);
  resize();

  return {
    has: (id): id is SceneId => Boolean(all[id as SceneId]) && scenes[id as SceneId] !== null,
    prepare(shapes, ids) {
      queue = shapes.slice();
      wanted = ids.slice() as SceneId[];
    },
    resize,
    near: walls.near,
    cover(on) {
      if (covered === on) return;

      covered = on;
      onShow();
    },
    update(next) {
      if (gone) return;

      const film = next.slot?.kind === "scene" ? next.slot : next.world.kind === "scene" ? next.world : null;
      const id = film?.id ?? "";
      const wish = film?.cue ?? "";

      // A scene begins at its beginning each time it opens.
      if (id && (id !== playing || wish !== asked)) {
        cue = all[id as SceneId]?.cues?.[wish.split(":")[0]];
        time = cue ? (paused() ? cue.still : cue.at) : 0;
        asked = wish;
        playing = id;
      }
      state = next;
      hang();

      if (!seen || document.hidden) return;

      clock(performance.now());
      safely(draw);
    },
    dispose
  };
}

