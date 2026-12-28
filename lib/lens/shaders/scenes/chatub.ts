import { ease, mix, toFrame, toLabel, volumes, wrap, type Placing, type Vec2 } from "./kit";
import type { Label } from "../../scenes";

/** «الجهاز»: a glass slab on the plain; a question finds the nearest known one, inside the glass. */
export const PERIOD = 14;
export const POSTER = 7.5;

type Layout = {
  half: Vec2;
  first: Vec2;
  step: Vec2;
  hit: number; // which tile answers
  from: Vec2;
  bar: Vec2; // the right end of the first answer line
  gap: number; // the second line, below it
  long: Vec2; // the two lines' lengths
};
const WIDE: Layout = {
  half: [0.68, 0.33], first: [-0.48, 0.13], step: [0.24, 0], hit: 3,
  from: [0.61, -0.12], bar: [0.33, -0.075], gap: 0.09, long: [0.74, 0.5],
};
const TALL: Layout = {
  half: [0.41, 0.72], first: [0.23, 0.53], step: [0, -0.24], hit: 2,
  from: [0.23, -0.645], bar: [0.095, 0.085], gap: 0.09, long: [0.44, 0.32],
};
const layout = (l: Layout) =>
  `vec4(${l.half.concat(l.first).map((v) => v.toFixed(3)).join(", ")})`;

export const FRAGMENT = `
vec4 gAx, gAy, gAh, gBx, gBy, gBhx, gBh; // four tiles; the fifth and the two answer lines
bool gIn;
${volumes([[[-1.18, 0.66, 0.11, 0.085, 0.13], [-0.90, 0.70, 0.08, 0.10, 0.08], [1.22, 0.62, 0.10, 0.08, 0.10]]], [
  { data: "gAx, gAy, vec4(0.088), vec4(0.066), gAh", id: 80, when: "gIn" },
  { data: "gBx, gBy, gBhx, vec4(0.066, 0.030, 0.030, 0.001), gBh", id: 84, when: "gIn" },
])}
const float TOP = 0.085;   // the slab's thickness
const float RAD = 0.075;
vec2 gHalf, gFirst, gStep, gFrom, gBar, gLong, gLight;
float gIdx, gLift, gGlow, gLamp;

float slab(vec2 q) { return sdBox(q, gHalf - RAD) - RAD; }

vec3 shadeAt(vec2 q, inout float edge) {
  // the slab: its top face, or the side that shows under it
  vec2 top = q - gV * TOP;
  float dt = slab(top), df = slab(q);
  float face = dt < 0.0 ? 1.0 : (min(df, slab(q - gV * TOP * 0.5)) < 0.0 ? 2.0 : 0.0);
  if (min(abs(dt), abs(df)) < gPx) edge = 1.0;
  vec2 q0 = q;
  gIn = df < 0.12 || dt < 0.12;
  // the glass lifts what lies in it, and bends more near its rounded edge
  if (face > 0.5) q -= (dt < 0.0 ? gV * 0.022 : vec2(0.0)) - top * 0.030 * smoothstep(-0.05, 0.0, dt);
  Hit hit = seen(q, edge);
  float z = hit.z; vec2 at = q - gV * z;
  vec2 rc = reaching(at, z, hit.id);
  float d = slab(at), sun = rc.x;
  vec3 c;
  // the slab's own shade: light, long-edged, with the light it gathers near the far side
  vec2 mid = at + gL * TOP * 0.5 * gCot;
  float sw = slab(mid) - TOP * 0.5 * gCot * 0.8, u = dot(mid, -gL);
  float shade = smoothstep(0.010, -0.010, sw);
  if (hit.id < 0.0) {
    vec2 pa = at - vec2(-0.98, 0.42), pb = at - vec2(0.98, 0.52);
    sun *= 1.0 - 0.85 * max(palmShade(pa, 0.13, 0.046, 0.5), palmShade(pb, 0.12, 0.043, 1.9));
    c = plain(at);
    if (d < 0.0) {
      // the bed under the glass: pale, quiet, closed by a fine line that nothing crosses
      vec3 bed = gKey * vec3(0.74, 0.86, 1.06);
      c = mix(c, bed, 0.90);
      float line = abs(d + 0.034);
      c *= 1.0 - 0.20 * stroke(line, 0.0012);
      vec2 w = at - gLight;
      c = mix(c, vec3(0.10, 0.34, 0.95), (0.55 * stroke(line, 0.0022) + 0.10 * exp(-line * 70.0)) * gLamp * exp(-dot(w, w) * 22.0));
      sun *= 0.90;
    } else {
      sun *= 1.0 - 0.36 * shade;
      c += gGround * vec3(1.0, 0.97, 0.90) * 0.45 * shade * rc.x * bell((sw + 0.018) * 95.0) * smoothstep(0.0, 0.5, u);
    }
    c *= mix(gShade, vec3(1.0), sun) * (1.0 - 0.36 * rc.y);
    if (d >= 0.0) c *= 1.0 - 0.28 * exp(-d * 60.0);
  } else {
    vec2 n = hit.face < 0.5 ? vec2(0.0) : hit.face < 1.5 ? vec2(-sign(gV.x), 0.0) : vec2(0.0, -sign(gV.y));
    float occ = 1.0 - 0.40 * rc.y; if (hit.face > 0.5) occ *= 0.76 + 0.24 * smoothstep(0.0, 0.03, z);
    vec2 l = at - hit.b.xy;
    c = white(n, sun, occ, z, 0.97);
    if (hit.id > 79.0 && hit.face < 0.5) {
      float me = hit.id - 80.0;
      if (me < 4.5) {
        // two scored lines stand for a question; the answering tile glows from inside
        float m = min(sdBox(l - vec2(0.012, 0.018), vec2(0.050, 0.0045)), sdBox(l - vec2(0.030, -0.014), vec2(0.032, 0.0045)));
        float my = step(abs(me - gIdx), 0.5) * gGlow;
        c = mix(c, c * vec3(0.80, 0.91, 1.05), 0.75 * my);
        c = mix(c, vec3(0.12, 0.38, 0.98), 0.35 * my * exp(-abs(sdBox(l, hit.b.zw)) * 90.0));
        c = mix(c, mix(c * 0.70, vec3(0.055, 0.20, 0.78), my), fill(m) * 0.9);
      } else {
        // the answer: a pale slab lit from inside, brightest at its edge
        c = mix(c, vec3(0.50, 0.70, 1.0), 0.50);
        c = mix(c, vec3(0.13, 0.38, 0.98), 0.42 * exp(-abs(sdBox(l, hit.b.zw)) * 130.0));
      }
    } else if (hit.id > 84.5) c = mix(c, vec3(0.10, 0.28, 0.80), 0.6);
    else if (hit.id < 79.0 && hit.face < 0.5) {
      float in1 = smoothstep(-gPx, gPx, -sdBox(l, hit.b.zw) - 0.0085);
      float pr = smoothstep(gPx, -gPx, sdBox(l + gL * min(0.010 * gCot, 0.026), hit.b.zw - 0.0085));
      c = mix(c, white(n, sun * pr, occ * 0.9, z, 0.95), in1);
    } else if (hit.id < 79.0) {
      float fl = (hit.h - z) / 0.032;
      c *= 1.0 - 0.075 * stroke((fract(fl + 0.5) - 0.5) * 0.032 * length(gV), 0.0010) * step(0.6, fl);
    }
  }
  // the question: a point of light that travels inside the glass
  if (gLamp > 0.0 && gIn) {
    float g = length(q - gV * 0.035 - gLight);
    vec3 ink = vec3(0.09, 0.32, 0.96);
    c = mix(c, ink, gLamp * (0.50 * exp(-g * g * 900.0) + 0.14 * exp(-g * 22.0)));
    c = mix(c, ink, gLamp * fill(g - 0.0165));
    c = mix(c, vec3(1.0), gLamp * smoothstep(0.012, 0.005, g));
  }
  if (face > 1.5) {
    // the cut side: deeper glass, a bright lower line
    c = mix(c * vec3(0.66, 0.86, 0.88), gAmb * vec3(0.62, 0.95, 0.98), 0.45);
    c += gKey * 0.30 * smoothstep(0.010, 0.0, abs(df + 0.006));
  } else if (face > 0.5) {
    vec2 e = normalize(vec2(slab(top + vec2(0.004, 0.0)) - slab(top - vec2(0.004, 0.0)), slab(top + vec2(0.0, 0.004)) - slab(top - vec2(0.0, 0.004))) + 1e-6);
    c = c * vec3(0.935, 0.975, 0.985) + gAmb * 0.03;
    c += gKey * 0.055 * (smoothstep(0.10, 0.0, abs(top.x * 0.8 - top.y * 0.6 - 0.20)) + 0.6 * smoothstep(0.03, 0.0, abs(top.x * 0.8 - top.y * 0.6 - 0.36)));
    c = mix(c, c * vec3(0.70, 0.88, 0.90), 0.6 * smoothstep(-0.022, -0.006, dt));
    float rim = smoothstep(0.0055 + gPx, 0.0025, abs(dt + 0.0035));
    c = mix(c, gKey * 1.15 + gAmb * 0.15, rim * (0.30 + 0.70 * smoothstep(0.1, 0.9, dot(e, gL))));
  }
  c = palm(c, q0 - vec2(-0.98, 0.42), 0.13, 0.046, 0.5, 1.0);
  return palm(c, q0 - vec2(0.98, 0.52), 0.12, 0.043, 1.9, 1.0);
}

vec3 scene(vec2 p) {
  bool tall = uAspect < 1.0;
  float a = tall ? 0.09 : -0.12, s = tall ? 0.72 : min(1.0, uAspect / 1.6);
  gT0 = mod(uTime, ${PERIOD.toFixed(1)});
  float back = 1.0 - ease(11.2, 12.8, gT0);
  vec4 box = tall ? ${layout(TALL)} : ${layout(WIDE)};
  gHalf = box.xy; gFirst = box.zw;
  gStep = tall ? vec2(${TALL.step[0].toFixed(3)}, ${TALL.step[1].toFixed(3)}) : vec2(${WIDE.step[0].toFixed(3)}, ${WIDE.step[1].toFixed(3)});
  gFrom = tall ? vec2(${TALL.from[0].toFixed(3)}, ${TALL.from[1].toFixed(3)}) : vec2(${WIDE.from[0].toFixed(3)}, ${WIDE.from[1].toFixed(3)});
  gBar = tall ? vec2(${TALL.bar[0].toFixed(3)}, ${TALL.bar[1].toFixed(3)}) : vec2(${WIDE.bar[0].toFixed(3)}, ${WIDE.bar[1].toFixed(3)});
  gLong = tall ? vec2(${TALL.long[0].toFixed(3)}, ${TALL.long[1].toFixed(3)}) : vec2(${WIDE.long[0].toFixed(3)}, ${WIDE.long[1].toFixed(3)});
  gIdx = tall ? ${TALL.hit}.0 : ${WIDE.hit}.0;
  gLift = ease(3.3, 4.5, gT0) * back * uK;
  gGlow = ease(3.2, 4.0, gT0) * back * uK;
  vec2 goal = gFirst + gStep * gIdx;
  float go = ease(1.4, 3.6, gT0);
  gLight = mix(gFrom, goal, go) + (tall ? vec2(0.0) : vec2(0.0, -0.05)) * sin(go * 3.14159);
  gLamp = ease(0.4, 1.1, gT0) * (1.0 - ease(3.2, 3.7, gT0)) * uK;

  vec4 i4 = vec4(0, 1, 2, 3), up = ease4(uK);
  gAx = gFirst.x + gStep.x * i4; gAy = gFirst.y + gStep.y * i4;
  gAh = 0.020 * up + 0.045 * gLift * (1.0 - step(0.5, abs(i4 - gIdx)));
  float g1 = ease(4.2, 6.0, gT0) * back * uK, g2 = ease(5.0, 6.8, gT0) * back * uK;
  vec2 h = max(vec2(g1, g2) * gLong * 0.5, 0.0005);
  gBx = vec4(gFirst.x + gStep.x * 4.0, gBar.x - h.x, gBar.x - h.y, 90.0);
  gBy = vec4(gFirst.y + gStep.y * 4.0, gBar.y, gBar.y - ${WIDE.gap.toFixed(3)}, 90.0);
  gBhx = vec4(0.088, h, 0.001);
  gBh = vec4(0.020 * ease(0.40, 0.75, uK), 0.014 * step(0.001, g1), 0.014 * step(0.001, g2), 0.0);

  light(uSun, uSunColor, a);
  vec2 q = place(p, tall ? vec2(0.0, 0.17) : vec2(-0.02, 0.05), a, s);
  vec3 c = vec3(0.0);
  int n = 1;
  for (int i = first(); i < n; i++) {
    float edge = 0.0;
    c += shadeAt(q + jitter(i) * gPx, edge);
    if (edge > 0.5 && uQuality > 0.5) n = 4;
  }
  return srgb(c / float(n));
}
`.replace("float slab(vec2 q)", `float gT0;
vec4 ease4(float k) { return vec4(ease(0.0, 0.35, k), ease(0.10, 0.45, k), ease(0.20, 0.55, k), ease(0.30, 0.65, k)); }
float slab(vec2 q)`);

const frame = (aspect: number): Placing =>
  aspect < 1 ? { o: [0, 0.17], a: 0.09, s: 0.72 } : { o: [-0.02, 0.05], a: -0.12, s: Math.min(1, aspect / 1.6) };

export function labels(t: number, k: number, aspect: number): Label[] {
  const now = wrap(t, PERIOD);
  const m = frame(aspect);
  const l = aspect < 1 ? TALL : WIDE;
  const built = ease(0.6, 0.95, k);
  const back = 1 - ease(10.8, 11.6, now);
  const go = ease(1.4, 3.6, now);
  const goal: Vec2 = [l.first[0] + l.step[0] * l.hit, l.first[1] + l.step[1] * l.hit];
  const bow = Math.sin(go * Math.PI);
  const light: Vec2 = [
    mix(l.from[0], goal[0], go),
    mix(l.from[1], goal[1], go) - (aspect < 1 ? 0 : 0.05 * bow),
  ];
  const place = (at: Vec2) => toLabel(toFrame(at, 0.03, m), aspect);
  const ask = place([light[0], light[1] - 0.07]);
  // the middle of each answer line: the words sit on it
  const one = place([l.bar[0] - l.long[0] / 2, l.bar[1]]);
  const two = place([l.bar[0] - l.long[1] / 2, l.bar[1] - l.gap]);
  return [
    { key: "question", x: ask[0], y: ask[1], show: ease(0.5, 1.2, now) * (1 - ease(3.3, 3.9, now)) * built },
    { key: "answer", x: one[0], y: one[1], show: ease(5.0, 6.0, now) * back * built },
    { key: "answerThen", x: two[0], y: two[1], show: ease(5.8, 6.8, now) * back * built },
  ];
}
