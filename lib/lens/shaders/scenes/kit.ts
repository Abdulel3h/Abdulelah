/**
 * The maquette kit: one plain, one sun, solid white volumes, clear glass, small lights.
 *
 * Projection. The camera hangs over the plain and leans a little, so a point (x, y, z) of the
 * model lands at  p = (xy + LEAN * z) / (1 - PERSP * z)  and every pixel is a straight ray,
 * q(z) = p - (LEAN + PERSP * p) * z.  Boxes are therefore met analytically: no marching.
 * A scene lays its model in its own turned and scaled frame (`place`), and everything after
 * that call is in model units.
 */

export const LEAN_X = 0.1;
export const LEAN_Y = 0.42;
export const PERSP = 0.3;

export const KIT = `
precision highp float;
uniform float uTime;
uniform float uK;
uniform float uAspect;
uniform vec3 uSun;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec3 uGroundColor;
uniform float uNight;
uniform float uDay;
uniform float uQuality; // 1: edges drawn four times; 0: a single sample

const float TAU = 6.2831853;
const vec3 WARM = vec3(1.0, 0.60, 0.25);     // people, 2700 K (linear)
const vec3 COOL = vec3(0.66, 0.84, 1.0);     // data
const vec3 AMBER = vec3(0.89, 0.36, 0.045);  // #f2a23a
const vec3 VERMILION = vec3(0.69, 0.053, 0.024); // #d9412b

// ---- frame state, set by place() and light() ----
vec2 gV;        // the ray's lean in model units, per unit of height
vec2 gL;        // horizontal unit vector toward the sun, model frame
vec2 gN;        // its normal
float gCot;     // shadow length per unit of height
float gPx;      // one pixel in model units
vec3 gKey;      // sunlight on a white horizontal surface (linear)
vec3 gAmb;      // skylight on a white surface (linear)
vec3 gGround;   // the sunlit plain (linear)
vec3 gShade;    // what is left of the plain in full shadow, as a ratio
float gSz;      // sine of the sun's height
float gLow;     // 1 when the light is low or it is night: lights bloom

vec3 lin(vec3 c) { return c * (c * (c * 0.305306 + 0.682171) + 0.012523); }
vec3 srgb(vec3 c) {
  c = max(c, 0.0);
  c = mix(c, 0.72 + 0.28 * (1.0 - exp(-(c - 0.72) / 0.28)), step(0.72, c));
  return max(1.055 * pow(c, vec3(0.41667)) - 0.055, 0.0);
}
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
// A loop bound the compiler cannot see through. Without it Direct3D unrolls every loop and a
// scene takes most of a minute to compile; with it, about a second.
int upTo(int n) { return uAspect > 0.0 ? n : 0; }
// Edge pixels are drawn four times: for (i = first(); i < n) { shade(q + jitter(i) * gPx); if (edge && uQuality) n = 4; }
// first() is 0, but the compiler must not know: it would peel off a second copy of the scene.
int first() { return uAspect > 0.0 ? 0 : 1; }
vec2 jitter(int i) { float a = float(i) * 1.5707963 - 1.25; return 0.395 * vec2(cos(a), sin(a)); }
float bell(float x) { return exp(-x * x); } // pow() of a negative number is undefined
float sat(float x) { return clamp(x, 0.0, 1.0); }
float ease(float a, float b, float x) { x = sat((x - a) / (b - a)); return x * x * x * (x * (x * 6.0 - 15.0) + 10.0); }

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// value and gradient of a smooth noise
vec3 noised(vec2 p) {
  vec2 i = floor(p), f = p - i, u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
  vec4 x = fract((i.x + vec4(0, 1, 0, 1)) * 0.1031), y = fract((i.y + vec4(0, 0, 1, 1)) * 0.1030);
  vec4 d = x * (y + 33.33) + y * (x + 31.32) + x * 17.7;
  vec4 h = fract((x + y + d * 2.0) * (x + d) * 3.17);
  float k1 = h.y - h.x, k2 = h.z - h.x, k3 = h.x - h.y - h.z + h.w;
  return vec3(h.x + k1 * u.x + k2 * u.y + k3 * u.x * u.y, du * (vec2(k1, k2) + k3 * u.yx));
}
float noise(vec2 p) { return noised(p).x; }
float sdBox(vec2 p, vec2 b) { vec2 d = abs(p) - b; return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * sat(dot(pa, ba) / max(dot(ba, ba), 1e-9))); }
float fill(float d) { return sat(0.5 - d / gPx); }
float stroke(float d, float w) { return sat(0.5 + (w - abs(d)) / gPx) * min(1.0, 2.0 * w / gPx); }

// Lay the model: o is where its origin sits on the frame, a its turn, s its scale.
vec2 place(vec2 p, vec2 o, float a, float s) {
  gV = (vec2(${LEAN_X.toFixed(3)}, ${LEAN_Y.toFixed(3)}) + p * ${PERSP.toFixed(3)}) * rot(a);
  gV += vec2(gV.x < 0.0 ? -1e-4 : 1e-4, gV.y < 0.0 ? -1e-4 : 1e-4);
  gPx = max(fwidth(p.y), 1e-5) / s;
  return ((p - o) * rot(a)) / s;
}
void light(vec3 sun, vec3 sunColor, float a) {
  vec2 h = sun.xy * rot(a);
  gL = normalize(h + 1e-5); gN = vec2(-gL.y, gL.x);
  gL += vec2(gL.x < 0.0 ? -1e-4 : 1e-4, gL.y < 0.0 ? -1e-4 : 1e-4);
  gSz = max(sun.z, 0.05);
  gCot = min(length(sun.xy) / gSz, 4.6);
  gLow = max(uNight, 1.0 - smoothstep(0.14, 0.34, gSz));
  float level = mix(0.10, 1.0, smoothstep(0.0, 0.44, gSz));
  gKey = lin(sunColor) * level * 0.86;
  vec3 sky = lin(uSkyColor); sky /= max(lum(sky), 1e-4);
  gShade = mix(vec3(1.0), sky, mix(0.72, 0.30, uNight)) * mix(0.29, 0.40, gLow);
  gAmb = max(lum(gKey), 0.012) * mix(vec3(1.0), sky, 0.38) * mix(0.33, 0.42, gLow);
  gGround = lin(uGroundColor);
}

// ---- solid volumes ----
// Boxes standing on the plain, taken four at a time (cx, cy: centres; hx, hy: halves; h: heights)
// with their numbers written into the code. Constant arrays would be copied to scratch memory at
// every pixel by the Direct3D translator, which made the block three times slower.
struct Hit {
  float z;      // height of the surface met; 0 is the plain
  float face;   // 0 roof, 1 side in x, 2 side in y
  float id;     // -1 for the plain
  vec4 b;       // the volume met: centre, half
  float h;
  float miss;   // height of the highest edge the ray only just missed
};
void seen4(vec2 q, vec4 cx, vec4 cy, vec4 hx, vec4 hy, vec4 h, float id, inout Hit o) {
  vec2 iv = 1.0 / gV, av = abs(iv);
  vec4 x = (q.x - cx) * iv.x, y = (q.y - cy) * iv.y, kx = hx * av.x, ky = hy * av.y;
  vec4 zt = min(min(x + kx, y + ky), h), gap = zt - max(max(x - kx, y - ky), 0.0);
  float px = gPx * 0.9 / length(gV);
  vec4 ms = zt * step(-px, gap) * step(gap, vec4(0.0)) * step(0.001, h);
  o.miss = max(o.miss, max(max(ms.x, ms.y), max(ms.z, ms.w)));
  vec4 z = zt * step(1e-6, gap);
  float m = max(max(z.x, z.y), max(z.z, z.w));
  if (m > o.z) { o.z = m; o.id = id + dot(step(vec4(m), z), vec4(0, 1, 2, 3)); }
}
// The winner's own measures, read back once the winner is known (much lighter to compile).
void pick4(vec4 cx, vec4 cy, vec4 hx, vec4 hy, vec4 h, float id, inout Hit o) {
  vec4 w = step(abs(vec4(0, 1, 2, 3) + id - o.id), vec4(0.5));
  o.b += vec4(dot(cx, w), dot(cy, w), dot(hx, w), dot(hy, w)); o.h += dot(h, w);
}
// Finish the hit: which face it is, and whether the pixel lies on an edge.
void face(vec2 q, inout Hit o, inout float edge) {
  if (o.miss > o.z) edge = 1.0;
  if (o.id < 0.0) return;
  vec2 iv = 1.0 / gV, c = (q - o.b.xy) * iv, k = abs(iv) * o.b.zw, hi = c + k, nv = normalize(vec2(-gV.y, gV.x));
  float side = min(hi.x, hi.y), px = gPx * 0.9 / length(gV);
  o.face = side >= o.h ? 0.0 : (hi.x < hi.y ? 1.0 : 2.0);
  if (o.z - max(max(c.x - k.x, c.y - k.y), 0.0) < px || abs(side - o.h) < px || (side < o.h && abs(hi.x - hi.y) < px * 1.3)
      || dot(abs(nv), o.b.zw) - abs(dot(q - o.b.xy, nv)) < gPx * 0.7) edge = 1.0;
}
// x: how much of the sun four volumes let through to (q, z), the penumbra opening with distance.
// y: how much sky they leave at the point (contact shading).
vec2 past4(vec2 q, float z, float id, vec4 cx, vec4 cy, vec4 hx, vec4 hy, vec4 h, float id0) {
  vec4 rx = q.x + gL.x * 0.0015 - cx, ry = q.y + gL.y * 0.0015 - cy;
  vec4 other = step(0.5, abs(vec4(0, 1, 2, 3) + id0 - id));
  vec4 dx = max(abs(rx) - hx, 0.0), dy = max(abs(ry) - hy, 0.0);
  vec4 a = max(1.0 - (sqrt(dx * dx + dy * dy) + max(z - h, 0.0) * 4.0) / (0.032 + 0.36 * h), 0.0);
  a = 1.0 - a * a * a * other * step(0.001, h);
  vec4 w = abs(gN.x) * hx + abs(gN.y) * hy, n = rx * gN.x + ry * gN.y;
  vec4 to = clamp(n, -w * 0.96, w * 0.96) - n;
  rx += gN.x * to; ry += gN.y * to;
  vec2 iv = 1.0 / gL, av = abs(iv);
  vec4 x = -rx * iv.x, y = -ry * iv.y, kx = hx * av.x, ky = hy * av.y;
  vec4 tn = max(max(x - kx, y - ky), 0.0), tf = min(x + kx, y + ky);
  vec4 reach = max(h - z - 0.0005, 0.0) * gCot, pen = 0.7 * gPx + tn * 0.09;
  vec4 s = clamp((w - abs(n)) / pen * 0.5 + 0.5, 0.0, 1.0) * clamp((reach - tn) / (pen + 0.002) * 0.5 + 0.1, 0.0, 1.0);
  s = 1.0 - s * s * (3.0 - 2.0 * s) * (1.0 - 0.30 * min(tn / 0.6, 1.0)) * step(1e-3, tf) * step(z + 0.001, h) * other;
  return vec2(s.x * s.y * s.z * s.w, min(min(a.x, a.y), min(a.z, a.w)));
}
// A cheap refusal for a whole group of volumes, given its bounds.
bool groupShades(vec2 q, float z, vec4 b, float h) {
  vec2 r = q - b.xy, iv = 1.0 / gL, c = -r * iv, k = abs(iv) * (b.zw + 0.06);
  float tn = max(c.x - k.x, c.y - k.y), tf = min(c.x + k.x, c.y + k.y);
  return tf > max(tn, 0.0) && tn < max(h - z, 0.0) * gCot + 0.05;
}
// A thin plate held at height h: the shade it drops at (q, z).
float plateShade(vec2 q, float z, vec4 b, float h) {
  float up = max(h - z, 0.0) * gCot;
  float pen = 0.7 * gPx + up * 0.06;
  return smoothstep(pen, -pen, sdBox(q + gL * up - b.xy, b.zw)) * step(z, h);
}

// ---- a solid bar of clear glass, from height z0 to h ----
// x: how deep the ray runs in it (0 = not met), y: the face it enters by, z: height there
vec3 glassHit(vec2 q, vec4 b, float z0, float h) {
  vec2 iv = 1.0 / gV, c = (q - b.xy) * iv, k = abs(iv) * b.zw, hi = c + k;
  float side = min(hi.x, hi.y), zt = min(side, h), zb = max(max(c.x - k.x, c.y - k.y), z0);
  return vec3(max(zt - zb, 0.0), side >= h ? 0.0 : (hi.x < hi.y ? 1.0 : 2.0), zt);
}
// Its shade: the footprint swept along the sun. x shade, y the gathered light inside it.
vec2 glassShade(vec2 q, vec4 b, float z0, float h) {
  float m = (z0 + h) * 0.5 * gCot, e = (h - z0) * 0.5 * gCot;
  vec2 s = q + gL * m - b.xy, r = b.zw + abs(gL) * e;
  float d = sdBox(s, r), pen = 0.004 + m * 0.05;
  float u = dot(s, gL) / max(dot(r, abs(gL)), 1e-4);
  return vec2(smoothstep(pen, -pen, d), smoothstep(0.0, -0.02, d) * (bell((u + 0.62) * 9.0) + 0.45 * bell((u - 0.05) * 16.0)));
}
// What is behind it (c), seen through the bar.
vec3 glassLook(vec3 c, vec2 q, vec4 b, float h, vec3 g, vec3 rimTint) {
  float deep = sat(g.x / 0.10);
  vec3 o = c * mix(vec3(1.0), vec3(0.72, 0.89, 0.92), deep) + gAmb * (g.y < 0.5 ? 0.11 : 0.05);
  vec2 l = q - gV * g.z - b.xy, d = b.zw - abs(l);
  if (g.y < 0.5) {
    vec2 n = d.x < d.y ? vec2(sign(l.x), 0.0) : vec2(0.0, sign(l.y));
    float e = smoothstep(0.0048 + gPx, 0.0025, min(d.x, d.y));
    o += gKey * 0.05 * smoothstep(0.03, 0.0, abs(l.x * 0.7 - l.y * 0.7 - 0.05));
    o = mix(o, gKey * rimTint * 1.1 + gAmb * 0.2, e * (0.45 + 0.55 * smoothstep(0.0, 0.9, dot(n, gL))));
  } else {
    float along = g.y < 1.5 ? d.y : d.x;
    o = mix(o, o * vec3(0.72, 0.90, 0.92), 0.55);
    o += gAmb * 0.16 * smoothstep(0.02, 0.0, abs(h - g.z - 0.03));
    o = mix(o, gKey * rimTint * 0.8 + gAmb * 0.3, 0.75 * smoothstep(gPx * 1.4, 0.0, min(along, (h - g.z) * length(gV)) - 0.0012));
  }
  return o;
}

// Light on white. n.xy is the wall's outward normal (model frame), n = 0 on a roof.
vec3 white(vec2 n, float lit, float ao, float z, float tone) {
  bool roof = dot(n, n) < 0.5;
  float f = roof ? 1.0 : min(max(dot(n, gL), 0.0) * length(vec2(gCot)) * 0.7071, 2.3);
  vec3 key = gKey * f * lit;
  vec3 sky = gAmb * (roof ? 1.0 : 0.80);
  vec3 bounce = roof ? vec3(0.0) : gGround * (0.10 + 0.20 * exp(-z * 14.0)) * (1.0 - uNight);
  return (key + sky * ao + bounce * ao) * tone;
}

// The plain: slow drift, wind relief read by the sun, fine grain. Returns the sunlit colour.
vec3 plain(vec2 q) {
  vec2 r = vec2(q.x * 0.83 + q.y * 0.55, q.y * 0.83 - q.x * 0.55);
  float drift = noise(q * 1.3 + 7.0) - 0.5;
  vec2 g = noised(r * vec2(3.2, 13.0)).yz * vec2(3.2, 13.0);
  float wind = g.x * (gL.x * 0.83 + gL.y * 0.55) + g.y * (gL.y * 0.83 - gL.x * 0.55);
  float grain = noise(q * 210.0) - 0.5;
  float v = 1.0 + drift * 0.13 - wind * 0.0026 * (1.0 + gCot * 0.35) + grain * 0.085;
  return gGround * v * mix(vec3(1.0), vec3(1.03, 1.0, 0.95), drift + 0.5);
}

// ---- figures and trees ----
// A peg: a maquette figure, matte white, with its own small shadow. at = its foot, h = its height.
vec3 peg(vec3 c, vec2 q, vec2 at, float h, float lit, float a) {
  vec2 d = q - at;
  if (a < 0.003 || dot(d, d) > h * h * 14.0) return c;
  float r = h * 0.19;
  float sh = sdSeg(d, vec2(0.0), -gL * min(gCot, 3.2) * h) - r * 0.8;
  c *= mix(vec3(1.0), gShade, a * (0.25 + 0.65 * lit) * smoothstep(r * 0.9, -r * 0.5, sh));
  vec2 top = gV * h;
  float l = sdSeg(d, top * 0.12, top * 0.72) - r, hd = length(d - top) - r * 0.95;
  float side = dot(normalize(d - top * 0.45 + 1e-6), gL);
  vec3 w = gKey * (0.62 + 0.50 * side) * (0.25 + 0.75 * lit) + gAmb * 0.75;
  return mix(c, w, a * smoothstep(gPx * 0.8, -gPx * 0.8, min(l, hd)));
}
float crown(vec2 d, float r, float turn) {
  float l = length(d), a = atan(d.y, d.x) + turn;
  float f = abs(fract(a * 9.0 / TAU) - 0.5) * 2.0;
  return l - r * (0.52 + 0.48 * f * f * (1.0 - 0.2 * sin(a * 2.0)));
}
// s: the point carried up the sun's ray to the crown's height, from the palm's foot
float crownShade(vec2 s, float h, float r, float turn) {
  float pen = gPx + h * gCot * 0.05;
  return smoothstep(pen, -pen, crown(s, r, turn)) * 0.85;
}
float trunkShade(vec2 d, float h) {
  return smoothstep(gPx, -gPx, sdSeg(d, vec2(0.0), -gL * h * gCot) - h * 0.022) * 0.7;
}
float palmShade(vec2 d, float h, float r, float turn) {
  return max(crownShade(d + gL * h * gCot, h, r, turn), trunkShade(d, h));
}
vec3 palm(vec3 c, vec2 d, float h, float r, float turn, float lit) {
  float t = sdSeg(d, vec2(0.0), gV * h) - h * 0.026;
  c = mix(c, gKey * 0.42 * (0.3 + 0.7 * lit) + gAmb * 0.6, smoothstep(gPx, -gPx, t));
  vec2 s = d - gV * h; float l = length(s), k = crown(s, r, turn);
  float a = atan(s.y, s.x) + turn, rib = abs(fract(a * 9.0 / TAU) - 0.5) * 2.0;
  float f = 0.62 + 0.40 * dot(s / r, gL) + 0.20 * rib - 0.30 * smoothstep(r * 0.35, 0.0, l);
  vec3 w = (gKey * f * (0.3 + 0.7 * lit) + gAmb * 0.55) * vec3(0.66, 0.74, 0.55);
  return mix(c, w, smoothstep(gPx, -gPx, k));
}

// ---- small lights ----
// A bead of light standing on the plain: its shadow by day, its core, its glow.
vec3 bead(vec3 c, vec2 q, vec2 at, float r, vec3 col, float a) {
  if (a < 0.003) return c;
  vec2 d = q - at;
  float R = r * (9.0 + 9.0 * gLow);
  if (dot(d, d) > R * R * 1.2) return c;
  float day = 1.0 - gLow;
  float sh = sdSeg(d, vec2(0.0), -gL * min(gCot, 3.0) * r * 2.2) - r * 0.75;
  c *= 1.0 - (0.62 * day + 0.2) * a * smoothstep(r * 0.7, -r * 0.4, sh);
  float l = length(d - gV * r);
  float g = l / r;
  c += col * a * (exp(-g * g * 0.16) * mix(0.16, 0.34, gLow) + exp(-g * 0.42) * 0.20 * gLow) * (1.0 - 0.25 * uNight);
  float core = sat(0.5 + (r * 0.92 - l) / max(gPx * 1.3, r * 0.35));
  vec3 hot = mix(col * mix(1.05, 1.5, gLow), vec3(1.0, 0.95, 0.86) * mix(1.0, 1.5, gLow), exp(-g * g * mix(2.8, 1.5, gLow)));
  return mix(c, hot, core * a);
}
`;

// ---- the same maths for the labels ----

export type Vec2 = [number, number];
export type Placing = { o: Vec2; a: number; s: number };

export const clamp01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (a: number, b: number, x: number): number => {
  const v = clamp01((x - a) / (b - a));
  return v * v * v * (v * (v * 6 - 15) + 10);
};
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
export const wrap = (t: number, period: number): number => ((t % period) + period) % period;

/** Four volumes a scene moves itself: seen4's five vec4 arguments, their first id, when they exist. */
export type Moving = { data: string; id: number; when?: string };

/** Volumes [cx, cy, hx, hy, h], in groups of up to four neighbours, written out as GLSL. */
export function volumes(groups: number[][][], moving: Moving[] = []): string {
  const f = (v: number) => v.toFixed(4);
  const vec = (v: number[]) => `vec4(${v.map(f).join(", ")})`;
  let pick = "";
  let look = "";
  let sun = "";
  groups.forEach((g, n) => {
    const x0 = Math.min(...g.map((b) => b[0] - b[2]));
    const x1 = Math.max(...g.map((b) => b[0] + b[2]));
    const y0 = Math.min(...g.map((b) => b[1] - b[3]));
    const y1 = Math.max(...g.map((b) => b[1] + b[3]));
    const bounds = vec([(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2]);
    const top = f(Math.max(...g.map((b) => b[4])));
    const four = [0, 1, 2, 3].map((i) => g[i] || [90, 90, 0.001, 0.001, 0]);
    const data = [0, 1, 2, 3, 4].map((k) => vec(four.map((b) => b[k]))).join(", ");
    const id = f(n * 4);
    look += `  seen4(q, ${data}, ${id}, o);\n`;
    pick += `  pick4(${data}, ${id}, o);\n`;
    sun += `  if (groupShades(at, z, ${bounds}, ${top})) r *= past4(at, z, id, ${data}, ${id});\n`;
  });
  moving.forEach((m) => {
    const id = f(m.id);
    const when = m.when ? `if (${m.when}) ` : "";
    look += `  ${when}seen4(q, ${m.data}, ${id}, o);\n`;
    pick += `  pick4(${m.data}, ${id}, o);\n`;
    sun += `  ${when}r *= past4(at, z, id, ${m.data}, ${id});\n`;
  });
  return `
// the first volume the pixel's ray meets
Hit seen(vec2 q, inout float edge) {
  Hit o = Hit(0.0, 0.0, -1.0, vec4(0.0), 0.0, 0.0);
${look}${pick}  face(q, o, edge);
  return o;
}
// x: how much sun gets past every volume to (at, z); y: contact shading
vec2 reaching(vec2 at, float z, float id) {
  vec2 r = vec2(1.0);
${sun}  return vec2(r.x, 1.0 - r.y);
}
`;
}

/** A model point (height in model units) to the frame, p space. */
export function toFrame(at: Vec2, z: number, m: Placing): Vec2 {
  const c = Math.cos(m.a);
  const s = Math.sin(m.a);
  const x = (at[0] * c - at[1] * s) * m.s + m.o[0];
  const y = (at[0] * s + at[1] * c) * m.s + m.o[1];
  const h = z * m.s;
  const w = 1 - PERSP * h;
  return [(x + LEAN_X * h) / w, (y + LEAN_Y * h) / w];
}

/** p space to label space: x from the left, y from the top, 0..1. */
export function toLabel(p: Vec2, aspect: number): Vec2 {
  return [(p[0] / aspect + 1) / 2, (1 - p[1]) / 2];
}
