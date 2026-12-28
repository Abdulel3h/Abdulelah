import { ease, mix, toFrame, toLabel, volumes, wrap, type Placing, type Vec2 } from "./kit";
import type { Label } from "../../scenes";

/** «أربع بوابات»: the rim of a stadium at sunset; gate 3 fills, staff walk over, it evens out. */
export const PERIOD = 20;
export const POSTER = 9;

const RO = 1.28;
const STEP = 0.47; // radians between gates

// slim floodlight masts: they only matter for the length of their shadows
const MASTS: number[][][] = [
  [[-1.27, -0.96, 0.007, 0.007, 0.2], [0.0, -1.6, 0.007, 0.007, 0.2], [1.27, -0.96, 0.007, 0.007, 0.2]],
];

export const FRAGMENT = `
${volumes(MASTS)}
const float RO = ${RO.toFixed(3)};  // outer wall
const float RM = 1.200;  // the bowl behind the concourse
const float RI = 1.060;  // its inner edge
const float H1 = 0.060;
const float H2 = 0.150;
float gStep, gCrowd, gT;

// signed distance (along the wall) to the edge of the nearest gate; > 0 inside the opening
float gate(vec2 q) {
  float a = atan(q.x, -q.y) / gStep + 1.5;
  float i = clamp(floor(a + 0.5), 0.0, 3.0);
  return 0.047 - abs(a - i) * gStep * length(q);
}
// where a ray (o, along d) crosses the circle r: x entering, y leaving; x > y when it misses
vec2 ring(vec2 o, vec2 d, float r) {
  float a = dot(d, d), b = dot(o, d), k = b * b - a * (dot(o, o) - r * r);
  if (k < 0.0) return vec2(9.0, -9.0);
  k = sqrt(k); return vec2(-b - k, -b + k) / a;
}
// the wall of radius r and height h, as the pixel's ray comes down on it
void wall(vec2 q, float r, float ri, float h, inout float z, inout float face, inout float edge) {
  vec2 top = q - gV * h; float l = length(top), g = gate(top);
  if (h <= z) return;
  if (min(abs(l - r), abs(l - ri)) < gPx && g < gPx) edge = 1.0;
  if (l < r && l > ri) {
    if (abs(g) < gPx) edge = 1.0;
    if (g < 0.0) { z = h; face = 0.0; return; }
  }
  if (l >= r) {
    float t = ring(q, -gV, r).y;          // the highest point still on the wall
    if (t > z && t < h) {
      vec2 w = q - gV * t; g = gate(w);
      if (abs(g) < gPx || t < gPx * 2.0) edge = 1.0;
      if (g < 0.0) { z = t; face = 1.0; return; }
    }
  }
  // through the opening: the side of the passage
  float t = ring(q, -gV, ri).y; vec2 w = q - gV * max(z, 0.0);
  float lw = length(w);
  if (lw < r && lw > ri && gate(w) < 0.0) { z = min(h, max(0.012, h * 0.6)); face = 2.0; }
}
float sunPast(vec2 p, float z, float r, float ri, float h) {
  if (h <= z + 0.001) return 1.0;
  float reach = (h - z) * gCot, l = length(p);
  vec2 o = ring(p, gL, l < ri ? ri : r);
  float t = l < ri ? o.y : (l < r ? 0.0 : (o.x > 0.0 && o.x < o.y ? o.x : 99.0));
  if (t > reach + 0.1) return 1.0;
  float pen = 0.006 + t * 0.06, g = gate(p + gL * t);
  return 1.0 - smoothstep(-0.2, 1.8, (reach - t) / (pen * 1.6)) * smoothstep(pen, -pen, g) * (1.0 - 0.25 * sat(t));
}

// a: 1 where the plain itself is seen, so that people can be drawn on it
vec4 shadeAt(vec2 q, inout float edge) {
  Hit hit = seen(q, edge);
  float z = hit.z, face = 0.0;
  bool mast = hit.id >= 0.0;
  float zr = 0.0, fr = 0.0;
  if (length(q) < RO + 0.12) {
    wall(q, RO, RM, H1, zr, fr, edge);
    wall(q, RM, RI, H2, zr, fr, edge);
    if (zr > z) { z = zr; face = fr; mast = false; } else zr = 0.0;
  }
  vec2 at = q - gV * z; float l = length(at); vec2 out1 = at / max(l, 1e-4);
  float sun = reaching(at, z, hit.id).x;
  vec2 ps = face == 1.0 ? at + out1 * 0.004 : at;
  sun *= sunPast(ps, z, RO, RM, H1) * sunPast(ps, z, RM, RI, H2);
  vec3 c;
  if (mast) {
    vec2 n = hit.face < 0.5 ? vec2(0.0) : hit.face < 1.5 ? vec2(-sign(gV.x), 0.0) : vec2(0.0, -sign(gV.y));
    return vec4(white(n, 1.0, 1.0, z, 1.0), 0.0);
  }
  if (zr > 0.0) {
    float seg = atan(at.x, -at.y) * 46.0;
    float joint = stroke((fract(seg) - 0.5) / 46.0 * l, 0.0011);
    float tone = 0.95 + 0.06 * hash(vec2(floor(seg), l > RM ? 1.0 : 2.0)) - 0.10 * joint;
    if (face < 0.5) {
      float ao = l > RM ? 1.0 - 0.45 * exp(-(l - RM) * 40.0) : 1.0;
      c = white(vec2(0.0), sun, ao, z, tone);
      // the bowl's roof falls inwards and catches less of the sky
      if (l < RM) c *= mix(0.80, 1.0, smoothstep(RI, RM, l)) * (1.0 - 0.14 * stroke(l - 1.135, 0.0014));
      c += gKey * 0.55 * smoothstep(0.004, 0.0, (l > RM ? RO : RM) - l) * sat(dot(out1, gL) + 0.2) * sun;
    } else if (face < 1.5) {
      c = white(out1, sun, 0.72 + 0.28 * smoothstep(0.0, 0.05, z - (l < RO - 0.01 ? H1 : 0.0)), z, tone);
    } else c = gAmb * 0.32 + WARM * 0.05;
    // warm light leaves the passages
    float g = gate(at);
    c += WARM * 0.10 * exp(g * 34.0) * smoothstep(H1 + 0.02, 0.0, z) * uK;
    return vec4(c, 0.0);
  }
  c = plain(at) * mix(vec3(1.0), vec3(1.75, 1.32, 1.02), sun);
  if (l < RI) {
    // the steps of the bowl, then the pitch
    float st = fract(l * 26.0);
    c *= l > 0.62 ? 0.80 + 0.30 * st : 1.0;
    c *= 1.0 - 0.3 * stroke(l - 0.62, 0.003);
  }
  c *= mix(gShade * 1.25, vec3(1.0), sun);
  float o = l - RO;
  if (o > 0.0) c *= 1.0 - 0.35 * exp(-o * 26.0) * step(gate(at), 0.0);
  c *= 1.0 - 0.30 * exp(-abs(l - RI) * 30.0) * step(l, RI);
  return vec4(c, 1.0);
}

// One light of a crowd: soft, warm, small.
void lamp(inout vec3 add, inout float dark, vec2 d, float r, vec3 col, float a) {
  float l = length(d - gV * r), g = l / r;
  add += a * (col * (1.35 * exp(-g * g * 1.1) + 0.30 * exp(-g * 0.75)) + (col * 0.55 + 0.30) * exp(-g * g * 4.0));
  dark = max(dark, a * 0.55 * smoothstep(r * 1.1, 0.0, sdSeg(d, vec2(0.0), -gL * r * 6.0)));
}
vec2 polar(float o, float a) { return (RO + o) * vec2(sin(a), -cos(a)); }

vec3 people(vec3 c, vec2 q) {
  float l = length(q), o = l - RO;
  if (o < -0.24 || o > 0.95) return c;
  float a = atan(q.x, -q.y), gi = clamp(floor(a / gStep + 2.0), 0.0, 3.0);
  // streams bend as they come in from the plain
  float third = gi == 2.0 ? gCrowd : 0.0;
  float bend = 0.30 * o * o * (gi < 1.5 ? 0.9 : 0.35);
  float ag = (gi - 1.5) * gStep, v = (a - ag) * l - bend;
  float wide = 0.016 + 0.075 * smoothstep(0.0, 0.75, o) + 0.016 * third;
  float ends = smoothstep(gi < 0.5 ? 0.62 : 0.92, gi < 0.5 ? 0.25 : 0.45, o) * smoothstep(-0.20, -0.05, o) * uK;
  vec3 add = vec3(0.0); float dark = 0.0;
  add += mix(WARM, AMBER * 1.2, third) * (0.040 + 0.05 * third) * exp(-v * v / (wide * wide * 2.6 + 0.0012)) * ends * smoothstep(0.9, 0.1, o);
  for (int i = 0; i < 3; i++) {
    float f = float(i), u = o / 0.074 + gT * 24.0 / ${PERIOD.toFixed(1)} + f * 0.37 + gi * 0.21;
    float cell = floor(u), id = mod(cell, 24.0);
    float h = hash(vec2(id + gi * 31.0, f * 7.0 + 2.0)), h2 = fract(h * 57.0);
    float ou = o + (cell + 0.5 + 0.44 * (h2 - 0.5) - u) * 0.074;
    float w = 0.016 + 0.075 * smoothstep(0.0, 0.75, ou);
    float side = (h * 2.0 - 1.0 + (f - 1.0) * 0.5) * w * 0.9;
    vec2 at = polar(ou, ag + (side + 0.30 * ou * ou * (gi < 1.5 ? 0.9 : 0.35)) / (RO + ou));
    lamp(add, dark, q - at, 0.0062, mix(WARM, AMBER, third * smoothstep(0.5, 0.1, ou)), ends * step(h2, 0.80));
  }
  // the queue in front of gate 3: places that fill from the gate outwards
  if (gi == 2.0 && gCrowd > 0.0) {
    vec2 k = vec2(v, o - 0.03) / 0.030; k.x += 0.5 * mod(floor(k.y), 2.0); vec2 cell = floor(k);
    vec2 j = vec2(hash(cell + 3.0), hash(cell + 17.0)) * 0.64 + 0.18;
    vec2 m = (cell + j - vec2(0.5 * mod(cell.y, 2.0), 0.0)) * 0.030;
    float far = length(vec2(m.x * 1.15, m.y * 0.85));
    float on = smoothstep(0.0, 0.05, gCrowd * 0.215 - far) * step(0.0, m.y) * step(hash(cell + 41.0), 0.82);
    vec2 d = (k - cell - j) * 0.030;
    // back from the gate's own axes to the model's
    vec2 e = vec2(cos(a), sin(a)), n = vec2(sin(a), -cos(a));
    lamp(add, dark, e * d.x + n * d.y, 0.0058, AMBER * 1.15, on * uK);
    add += AMBER * 0.10 * gCrowd * exp(-dot(vec2(v, o - 0.07), vec2(v, o - 0.07)) * 75.0) * uK;
  }
  // staff, cool, along the wall from gate 4
  float go = gT / ${PERIOD.toFixed(1)};
  if (o < 0.22 && a > gStep * 0.4) for (int i = 0; i < 5; i++) {
    float f = float(i), s = ease(0.26 + f * 0.016, 0.50 + f * 0.016, go);
    float on = smoothstep(0.23, 0.27, go) * smoothstep(0.80, 0.72, go) * uK;
    float aa = mix(1.5 * gStep - 0.03 + f * 0.022, 0.5 * gStep + 0.075 + f * 0.026, s);
    lamp(add, dark, q - polar(0.050 + 0.024 * mod(f, 2.0) + 0.035 * s * f * 0.5, aa), 0.0068, COOL, on);
  }
  return c * (1.0 - dark) + add;
}

vec3 scene(vec2 p) {
  bool tall = uAspect < 1.0;
  float a = tall ? 0.0 : 0.06, s = tall ? 0.66 : min(1.0, uAspect / 1.6);
  gStep = tall ? 0.29 : ${STEP.toFixed(3)};
  gT = mod(uTime, ${PERIOD.toFixed(1)});
  float f = gT / ${PERIOD.toFixed(1)};
  gCrowd = ease(0.06, 0.28, f) * (1.0 - ease(0.52, 0.76, f));
  light(uSun, uSunColor, a);
  vec2 q = place(p, tall ? vec2(0.02, 1.06) : vec2(0.10, 1.36), a, s);
  vec4 c = vec4(0.0);
  int n = 1;
  for (int i = first(); i < n; i++) {
    float edge = 0.0;
    c += shadeAt(q + jitter(i) * gPx, edge);
    if (edge > 0.5 && uQuality > 0.5) n = 4;
  }
  c /= float(n);
  return srgb(mix(c.rgb, people(c.rgb, q), c.a));
}
`;

const frame = (aspect: number): Placing & { step: number } =>
  aspect < 1
    ? { o: [0.02, 1.06], a: 0, s: 0.66, step: 0.29 }
    : { o: [0.1, 1.36], a: 0.06, s: Math.min(1, aspect / 1.6), step: STEP };

export function labels(t: number, k: number, aspect: number): Label[] {
  const f = wrap(t, PERIOD) / PERIOD;
  const m = frame(aspect);
  const at = (o: number, a: number): Vec2 =>
    toLabel(toFrame([(RO + o) * Math.sin(a), -(RO + o) * Math.cos(a)], 0, m), aspect);
  const crowd = ease(0.06, 0.28, f) * (1 - ease(0.52, 0.76, f));
  const s = ease(0.29, 0.53, f);
  const here = at(0.27, 0.5 * m.step);
  const walk = at(0.17, mix(1.5 * m.step, 0.5 * m.step + 0.13, s));
  const built = ease(0.6, 0.95, k);
  return [
    { key: "crowded", x: here[0], y: here[1], show: ease(0.55, 0.9, crowd) * built },
    { key: "move", x: walk[0], y: walk[1], show: ease(0.25, 0.3, f) * (1 - ease(0.52, 0.6, f)) * built },
  ];
}
