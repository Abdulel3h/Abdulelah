import { ease, toFrame, toLabel, volumes, wrap, type Placing, type Vec2 } from "./kit";
import type { Label } from "../../scenes";

/** «الدخول الغريب»: a day's sign-ins on a 24-hour dial; one light at three in the morning. */
export const PERIOD = 16;
export const POSTER = 9;

const R = 0.5;
const ODD: Vec2 = [0.7 * Math.SQRT1_2, 0.7 * Math.SQRT1_2]; // three o'clock on a 24-hour dial
const FAR: Vec2 = [1.3, 0.22];
const FAR_TALL: Vec2 = [0.24, 0.9];

const near = (f: Vec2): number[][] => [
  [f[0] + 0.115, f[1] + 0.02, 0.05, 0.04, 0.07],
  [f[0] + 0.02, f[1] + 0.12, 0.04, 0.045, 0.11],
  [f[0] - 0.1, f[1] + 0.085, 0.045, 0.035, 0.055],
];

export const FRAGMENT = `
${volumes([[[0, 0, 0.013, 0.013, 0.2]], near(FAR)])
  .replace("Hit seen(", "Hit seenWide(")
  .replace("vec2 reaching(", "vec2 reachingWide(")}
${volumes([[[0, 0, 0.013, 0.013, 0.2]], near(FAR_TALL)])
  .replace("Hit seen(", "Hit seenTall(")
  .replace("vec2 reaching(", "vec2 reachingTall(")}
const float R = ${R.toFixed(3)};
const vec2 ODD = vec2(${ODD[0].toFixed(4)}, ${ODD[1].toFixed(4)});
vec2 gFar;
float gT, gOdd, gFlare, gLine;

// an hour marker: a small white slab lying along the radius. d.x across, d.y outwards
float tick(vec2 q, float grow) {
  float a = atan(q.x, q.y) / TAU * 24.0, i = floor(a + 0.5);
  float big = step(abs(mod(i + 24.0, 6.0) - 0.0), 0.5);
  float t = i / 24.0 * TAU; vec2 u = vec2(sin(t), cos(t));
  vec2 l = vec2(dot(q, vec2(u.y, -u.x)), dot(q, u) - (R + 0.030 + 0.012 * big));
  return sdBox(l, vec2(0.0042 + 0.0022 * big, 0.017 + 0.015 * big) + grow);
}

vec4 shadeAt(vec2 q, inout float edge) {
  bool tall = uAspect < 1.0;
  Hit hit; if (tall) hit = seenTall(q, edge); else hit = seenWide(q, edge);
  float z = hit.z; vec2 at = q - gV * z;
  vec2 rc = tall ? reachingTall(at, z, hit.id) : reachingWide(at, z, hit.id);
  vec2 od = at - ODD, fd = at - gFar;
  float spill = gOdd * (0.35 + 0.65 * gFlare);
  if (hit.id >= 0.0) {
    vec2 n = hit.face < 0.5 ? vec2(0.0) : hit.face < 1.5 ? vec2(-sign(gV.x), 0.0) : vec2(0.0, -sign(gV.y));
    vec3 c = white(n, rc.x, 1.0 - 0.45 * rc.y, z, 1.35);
    // walls that face a lamp take its colour
    vec2 toFar = normalize(gFar - at + 1e-5);
    float w = hit.face < 0.5 ? 0.12 : max(dot(n, toFar), 0.0);
    c += AMBER * 0.42 * gLine * w * exp(-dot(fd, fd) * 70.0) * smoothstep(0.12, 0.0, z);
    return vec4(c, 0.0);
  }
  vec3 c = plain(at); c = c * 2.7 + (c - gGround) * 3.0;
  float l = length(at);
  float lit = rc.x;
  // the dial: a disc just off the sand's own tone, an inlaid ring, markers with their own shadows
  c *= 1.0 + 0.16 * smoothstep(R + 0.002, R - 0.002, l);
  c *= 1.0 - 0.45 * stroke(l - R, 0.003);
  c += gKey * 0.22 * stroke(l - R + 0.004, 0.0012);
  c += gKey * 0.05 * stroke(l - 0.335, 0.0010);
  if (abs(l - R - 0.03) < 0.09) {
    lit *= 1.0 - 0.85 * smoothstep(0.003, -0.002, min(tick(at + gL * 0.008, 0.0), tick(at + gL * 0.018, 0.0)));
    c *= mix(gShade * 0.9, vec3(1.0), lit) * (1.0 - 0.3 * rc.y);
    float top = tick(at - gV * 0.018, 0.0), foot = min(tick(at, 0.0), tick(at - gV * 0.009, 0.0));
    c = mix(c, gAmb * 0.8 + gKey * 0.15, fill(foot));
    c = mix(c, (gKey + gAmb * 0.6) * 1.35, fill(top));
  } else c *= mix(gShade * 0.9, vec3(1.0), lit) * (1.0 - 0.3 * rc.y);
  c += AMBER * spill * (0.17 * exp(-dot(od, od) * 42.0) + 0.045 * exp(-dot(od, od) * 7.0));
  c += AMBER * gLine * 0.10 * exp(-dot(fd, fd) * 60.0);
  return vec4(c, 1.0);
}

vec3 lamp(vec2 d, float r, vec3 col, float a) {
  float g = length(d - gV * r) / r;
  return a * (col * (1.3 * exp(-g * g * 1.1) + 0.26 * exp(-g * 0.72)) + (col * 0.55 + 0.35) * exp(-g * g * 4.0));
}

vec3 lights(vec3 c, vec2 q) {
  float l = length(q);
  // the usual day: three loose rows of lights, dense from seven to twenty-two
  if (l > 0.33 && l < 0.50) {
    float ha = atan(q.x, q.y) / TAU * 24.0; if (ha < 0.0) ha += 24.0;
    float row = floor((l - 0.345) / 0.043);
    if (row >= 0.0 && row < 3.0) {
      float n = 60.0 + row * 9.0, cell = floor(ha / 24.0 * n);
      float h = hash(vec2(cell, row * 13.0 + 5.0)), h2 = fract(h * 91.7), h3 = fract(h * 37.3);
      float hour = (cell + 0.5 + 0.5 * (h2 - 0.5)) / n * 24.0, t = hour / 24.0 * TAU;
      float busy = smoothstep(6.6, 8.6, hour) * (1.0 - smoothstep(20.8, 22.4, hour));
      busy *= 0.42 + 0.40 * bell((hour - 9.5) / 2.2) + 0.45 * bell((hour - 19.0) / 2.4);
      float on = step(h3, busy) * smoothstep(0.15 + 0.5 * h, 0.35 + 0.5 * h, uK);
      float rr = 0.345 + (row + 0.5 + 0.4 * (h - 0.5)) * 0.043;
      float breath = 0.62 + 0.38 * sin(gT / ${PERIOD.toFixed(1)} * TAU * (1.0 + floor(h2 * 3.0)) + h * 40.0);
      c += lamp(q - rr * vec2(sin(t), cos(t)), 0.0056, COOL, on * breath * (0.45 + 0.55 * h2)) * sat(1.35 - length(q - rr * vec2(sin(t), cos(t))) * 62.0);
    }
  }
  // and the ground remembers where they gather
  float ha = atan(q.x, q.y) / TAU * 24.0; if (ha < 0.0) ha += 24.0;
  c += COOL * 0.017 * uK * exp(-pow2((l - 0.41) / 0.06)) * smoothstep(6.0, 9.0, ha) * (1.0 - smoothstep(20.0, 23.0, ha));

  // the odd one, set apart, and the thin line back to where it came from
  vec2 way = gFar - ODD; float len = length(way); way /= len;
  vec2 d = q - ODD; float s = dot(d, way);
  float line = abs(dot(d, vec2(-way.y, way.x)) + 0.05 * sin(sat(s / len) * 3.14159));
  float reach = gLine * len;
  float body = smoothstep(0.022, 0.030, s) * smoothstep(reach + 0.002, reach - 0.012, s);
  float mote = exp(-pow2((s / len - fract(1.0 - gT * 0.25)) * 14.0));
  c += AMBER * body * (stroke(line, 0.0013) * (0.55 + 0.9 * mote) + 0.05 * exp(-line * 110.0));
  c += lamp(d, 0.0098, AMBER * 1.2, gOdd * (0.55 + 0.45 * gFlare));
  float ring = length(d - gV * 0.004) - (0.030 + 0.034 * fract(gT * 0.5));
  c += AMBER * 0.32 * stroke(ring, 0.0012) * (1.0 - fract(gT * 0.5)) * gFlare;
  c += lamp(q - gFar, 0.0070, AMBER * 1.1, smoothstep(0.93, 1.0, gLine) * gOdd);
  return c;
}

vec3 scene(vec2 p) {
  bool tall = uAspect < 1.0;
  float a = tall ? 0.0 : 0.05, s = tall ? 0.60 : min(1.0, uAspect / 1.6);
  gFar = tall ? vec2(${FAR_TALL[0].toFixed(3)}, ${FAR_TALL[1].toFixed(3)}) : vec2(${FAR[0].toFixed(3)}, ${FAR[1].toFixed(3)});
  gT = mod(uTime, ${PERIOD.toFixed(1)});
  float leave = 1.0 - ease(14.0, 15.6, gT);
  gOdd = ease(2.0, 3.2, gT) * leave * uK;
  gFlare = ease(3.4, 4.4, gT) * leave * uK;
  gLine = ease(4.6, 6.8, gT) * leave * uK;
  light(uSun, uSunColor, a);
  gKey *= 2.6; gAmb *= 2.0;
  vec2 q = place(p, tall ? vec2(-0.03, 0.07) : vec2(-0.12, 0.02), a, s);
  vec4 c = vec4(0.0);
  int n = 1;
  for (int i = first(); i < n; i++) {
    float edge = 0.0;
    c += shadeAt(q + jitter(i) * gPx, edge);
    if (edge > 0.5 && uQuality > 0.5) n = 4;
  }
  c /= float(n);
  return srgb(mix(c.rgb, lights(c.rgb, q), c.a));
}
`.replace(/pow2\(/g, "sq(").replace("vec2 gFar;", "vec2 gFar;\nfloat sq(float x) { return x * x; }");

const frame = (aspect: number): Placing =>
  aspect < 1 ? { o: [-0.03, 0.07], a: 0, s: 0.6 } : { o: [-0.12, 0.02], a: 0.05, s: Math.min(1, aspect / 1.6) };

export function labels(t: number, k: number, aspect: number): Label[] {
  const now = wrap(t, PERIOD);
  const m = frame(aspect);
  const built = ease(0.6, 0.95, k);
  const leave = 1 - ease(13.6, 14.6, now);
  const hour = toLabel(toFrame([ODD[0], ODD[1] + 0.09], 0, m), aspect);
  const why = toLabel(toFrame([ODD[0] + 0.07, ODD[1] - 0.12], 0, m), aspect);
  return [
    { key: "oddHour", x: hour[0], y: hour[1], show: ease(2.8, 3.8, now) * leave * built },
    { key: "oddWhy", x: why[0], y: why[1], show: ease(5.6, 6.8, now) * leave * built },
  ];
}
