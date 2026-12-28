import { ease, toLabel, volumes, type Vec2 } from "./kit";
import type { Label } from "../../scenes";

/** «الظل»: a white block at noon; the sun moves, three glass canopies give the path its shade. */
export const PERIOD = 48;
export const POSTER = 7;

// [cx, cy, hx, hy, h], grouped by neighbours
const BLOCK: number[][][] = [
  [[-0.83, 0.235, 0.11, 0.085, 0.095], [-0.59, 0.255, 0.085, 0.105, 0.165], [-0.385, 0.225, 0.08, 0.075, 0.075],
    [-0.68, 0.595, 0.155, 0.08, 0.11]],
  [[-0.1, 0.255, 0.14, 0.105, 0.12], [-0.02, 0.285, 0.044, 0.044, 0.205], [-0.345, 0.61, 0.105, 0.095, 0.185],
    [-0.08, 0.58, 0.095, 0.065, 0.07]],
  [[0.365, 0.245, 0.105, 0.095, 0.145], [0.665, 0.235, 0.135, 0.085, 0.09], [0.42, 0.605, 0.13, 0.09, 0.1],
    [0.69, 0.585, 0.085, 0.07, 0.19]],
  [[-0.6, -0.255, 0.15, 0.085, 0.085], [-0.31, -0.27, 0.08, 0.1, 0.14], [0.42, -0.255, 0.15, 0.085, 0.1],
    [0.7, -0.215, 0.0165, 0.0165, 0.3]],
];

export const FRAGMENT = `
${volumes(BLOCK)}
const float C0 = -0.50, CS = 0.665;    // canopies: first one, spacing
const vec2 CH = vec2(0.135, 0.072);
const float CZ = 0.088;
const float PALM = 0.105;

vec2 gLs; // toward the sun, frame axes
// which way out of the plate, by its nearest edge
vec2 b2(vec2 l) { vec2 d = CH - abs(l); return d.x < d.y ? vec2(sign(l.x), 0.0) : vec2(0.0, sign(l.y)); }
float dayNow() { return uDay > 0.0 ? uDay : 0.5 - 0.5 * cos(uTime * TAU / 48.0); }
vec3 sunOf(float d) {
  float el = d < 0.5 ? mix(20.0, 68.0, sin(d * 3.14159)) : mix(68.0, 30.0, 1.0 - sin(d * 3.14159));
  float az = -3.14159 * d; el *= 0.0174533;
  return vec3(cos(el) * cos(az), cos(el) * sin(az), sin(el));
}
// the canopy nearest to x: its index (0..2) and its centre
vec2 canopy(float x) { float i = clamp(floor((x - C0) / CS + 0.5), 0.0, 2.0); return vec2(i, C0 + CS * i); }
float rise(float i) { return ease(0.14 * i + 0.08, 0.14 * i + 0.62, uK); }
// the palm nearest to q: xy its place relative to q, z its turn, w whether it stands
vec4 palmNear(vec2 q) {
  float i = clamp(floor((q.x + 0.8325) / CS + 0.5), 0.0, 3.0), s = q.y < 0.0 ? -1.0 : 1.0;
  float x = -0.8325 + CS * i + s * 0.052 + (i > 2.5 ? -0.12 : 0.0);
  return vec4(q - vec2(x, s * 0.088), i * 1.7 + s, i > 0.5 && i < 1.5 && s < 0.0 ? 0.0 : 1.0);
}

vec3 shadeAt(vec2 q, inout float edge) {
  bool near = abs(q.x) < 1.75 && abs(q.y) < 1.35, mid = abs(q.y) < 0.30 && abs(q.x) < 1.7;
  // through a canopy, everything under it moves a little
  vec2 cv = canopy(q.x - gV.x * CZ);
  float r = rise(cv.x), glass = 0.0;
  vec2 gq = q - gV * CZ * r - vec2(cv.y, 0.0), q0 = q;
  if (mid && r > 0.01 && sdBox(gq, CH) < 0.0) { glass = r; q += (gV * 0.024 - gq * 0.05) * r; }

  Hit hit = Hit(0.0, 0.0, -1.0, vec4(0.0), 0.0, 0.0);
  vec2 rc = vec2(1.0, 0.0);
  if (near) hit = seen(q, edge);
  float z = hit.z, id = hit.id; vec2 at = q - gV * z;
  if (near) rc = reaching(at, z, id);
  float lit = rc.x, ao = rc.y, cs = 0.0, ps = 0.0, rs = 0.0;
  vec2 sq = vec2(9.0);
  if (mid || abs(at.y) < 0.4) {
    vec2 s = at + gL * max(CZ - z, 0.0) * gCot;
    vec2 cn = canopy(s.x); rs = rise(cn.x);
    if (rs > 0.01) { sq = s - vec2(cn.y, 0.0); cs = rs * plateShade(at, z, vec4(cn.y, 0.0, CH), CZ); }
    if (id < 0.0) {
      // trunk and crown fall in different cells when the sun is low
      vec4 a = palmNear(at + gL * PALM * gCot), b = palmNear(at);
      ps = max(crownShade(a.xy, PALM, 0.036, a.z) * a.w, trunkShade(b.xy, PALM) * b.w);
    }
  }
  float rib = 0.5 + 0.5 * cos(sq.x * TAU * 26.0);
  float sun = lit * (1.0 - (0.60 - 0.10 * rib) * cs) * (1.0 - 0.85 * ps);
  vec3 c;
  if (id < 0.0) {
    c = plain(at);
    // two streets, pressed into the sand; the walking path, paved
    float st = min(max(abs(at.y - 0.425) - 0.034, abs(at.x) - 1.12), max(abs(at.x - 0.165) - 0.036, abs(at.y - 0.16) - 0.72));
    float fade = smoothstep(1.12, 0.8, abs(at.x)) * smoothstep(0.72, 0.45, abs(at.y - 0.16));
    c *= 1.0 - (0.09 * smoothstep(0.004, -0.004, st) + 0.10 * stroke(st, 0.0016)) * fade;
    float pw = abs(at.y) - 0.058, far = smoothstep(1.62, 1.0, abs(at.x));
    float slab = max(stroke(abs(fract(at.x * 13.0) - 0.5) / 13.0 - 0.0385, 0.0011), stroke(at.y, 0.0011));
    c = mix(c, mix(c, vec3(lum(c)) * 1.10, 0.55) * (1.0 - 0.10 * slab), fill(pw) * far);
    c *= 1.0 - 0.16 * stroke(pw, 0.0018) * far;
    c *= mix(gShade, vec3(1.0), sun) * (1.0 - 0.42 * ao * ao);
    // the light the glass gathers, inside its own shade
    float d = sdBox(sq, CH);
    if (abs(d) < 0.03) c += gGround * vec3(1.0, 0.97, 0.88) * 0.55 * rs * lit * smoothstep(0.0055, 0.0, abs(d + 0.011)) * smoothstep(0.35, 1.0, dot(b2(sq), -gL));
  } else {
    vec4 b = hit.b; vec2 l = at - b.xy;
    vec2 n = hit.face < 0.5 ? vec2(0.0) : hit.face < 1.5 ? vec2(-sign(gV.x), 0.0) : vec2(0.0, -sign(gV.y));
    float tone = 0.92 + 0.10 * hash(vec2(id, 3.7));
    float occ = 1.0 - 0.45 * ao * ao;
    if (hit.face > 0.5) {
      occ *= 0.70 + 0.30 * smoothstep(0.0, 0.05, z);
      // floors scored into the board
      float fl = (hit.h - z) / 0.032;
      tone *= 1.0 - 0.075 * stroke((fract(fl + 0.5) - 0.5) * 0.032 * length(gV), 0.0010) * step(0.6, fl);
      tone *= 1.0 + 0.08 * smoothstep(0.006, 0.0, hit.h - z);
    }
    c = white(n, sun, occ, z, tone);
    if (hit.face < 0.5 && b.z > 0.05) {
      // a low parapet: a bright rim, and its own thin shadow on the roof
      float in1 = smoothstep(-gPx, gPx, -sdBox(l, b.zw) - 0.0085);
      float pr = smoothstep(gPx, -gPx, sdBox(l + gL * min(0.010 * gCot, 0.026), b.zw - 0.0085));
      c = mix(c, white(n, sun * pr, occ * 0.9, z, tone * 0.965), in1);
    }
  }
  if (mid) {
    if (r > 0.01) {
      // posts and their shadows: four corners, one evaluation each
      vec2 k = CH - 0.012, l = q0 - vec2(cv.y, 0.0), v = gV * CZ * r;
      if (id < 0.0) {
        vec2 lw = -gL * CZ * gCot * r, j = sign(l - lw * 0.5) * k;
        c *= 1.0 - 0.30 * smoothstep(gPx, -gPx, sdSeg(l, j, j + lw) - 0.0026) * lit * r;
      }
      vec2 j = sign(l - v * 0.5) * k;
      c = mix(c, gKey * 0.75 + gAmb * 0.5, smoothstep(gPx, -gPx, sdSeg(l, j, j + v) - 0.0028) * r);
    }
    if (id < 0.0 && abs(q.y) < 0.10) {
      // figures on the path, two lanes, one candidate each
      float show = ease(0.35, 0.85, uK) * smoothstep(1.5, 1.2, abs(q.x));
      for (int i = 0; i < 2; i++) {
        float dir = i == 0 ? 1.0 : -1.0, u = q.x / 0.17 - dir * uTime * 12.0 / 48.0 + dir * 3.0;
        float cell = floor(u), h = hash(vec2(mod(cell, 12.0), 5.0 + dir));
        float x = q.x + (cell + 0.3 + 0.4 * h - u) * 0.17;
        vec2 cn = canopy(x);
        float g = bell((x - cn.y) / 0.15) * rise(cn.x);
        float y = mix(dir * (0.020 + 0.018 * fract(h * 7.0)), clamp(-gL.y * CZ * gCot, -0.034, 0.034) + dir * 0.010, g * 0.75);
        c = peg(c, q, vec2(x, y), 0.021, sun, show * step(h, 0.74));
      }
    }
  }
  if (glass > 0.0) {
    float d = sdBox(gq, CH), side = dot(b2(gq), gL);
    vec3 g = c * vec3(0.885, 0.945, 0.955) + gAmb * 0.055;
    g = mix(g, g * 0.90 + gKey * 0.06, stroke(abs(fract(gq.x * 26.0) - 0.5) / 26.0 - 0.0192, 0.0009));
    g += gKey * 0.05 * smoothstep(0.02, 0.0, abs(gq.x * 0.6 - gq.y - 0.03));
    g = mix(g, gKey * 1.12, smoothstep(0.0045 + gPx, 0.0025, abs(d + 0.002)) * (0.22 + 0.78 * smoothstep(0.1, 0.9, side)));
    c = mix(c, g, glass);
  } else if (mid && r > 0.05) {
    // the plate's cut edge, the glass's own green-blue
    c = mix(c, gAmb * vec3(0.55, 0.95, 0.95) + gKey * 0.12, fill(sdBox(gq + gV * 0.011, CH)) * 0.85 * r);
  }
  if (mid) {
    vec4 t = palmNear(q - gV * PALM * 0.7);
    if (t.w > 0.5) c = palm(c, t.xy + gV * PALM * 0.7, PALM, 0.036, t.z, lit);
  }
  return c;
}

// The sundial beside the block: a pole, its shadow, the sun's arc drawn on the plain.
vec3 dial(vec3 c, vec2 d, float day, float s) {
  if (dot(d, d) > 0.16 * s) return c;
  d /= s; float px = gPx; gPx /= s;
  float l = length(d), a = atan(d.y, d.x);
  float arc = stroke(l - 0.20, 0.0014) * smoothstep(0.012, 0.0, d.y);
  float az = -3.14159 * day;
  for (int i = 0; i < upTo(3); i++) {
    float t = -1.570796 * float(i); vec2 u = vec2(cos(t), sin(t));
    arc = max(arc, stroke(sdSeg(d, u * 0.188, u * 0.212), 0.0018));
  }
  c *= 1.0 - 0.20 * arc;
  float sh = sdSeg(d, vec2(0.0), -gLs * min(0.085 * gCot, 0.24)) - 0.004;
  c = mix(c, c * gShade * 1.15, smoothstep(gPx, -gPx, sh));
  vec2 lean = vec2(0.12, 0.42) * 0.085;
  c = mix(c, gKey * 0.95 + gAmb * 0.2, smoothstep(gPx, -gPx, sdSeg(d, vec2(0.0), lean) - 0.0045));
  vec2 b = vec2(cos(az), sin(az)) * 0.20;
  float g = length(d - b);
  
  c = mix(c, vec3(0.95, 0.60, 0.20), 0.85 * smoothstep(gPx, -gPx, g - 0.0075));
  gPx = px;
  return c;
}

vec3 scene(vec2 p) {
  bool tall = uAspect < 1.0;
  float day = dayNow();
  vec3 sun = sunOf(day);
  float warm = 1.0 - smoothstep(0.30, 0.75, sun.z);
  float s = tall ? 0.70 : min(1.0, uAspect / 1.6);
  float a = tall ? 1.42 : -0.17;
  vec2 o = tall ? vec2(0.0, 0.24) : vec2(-0.02, 0.10);
  light(sun, mix(uSunColor, uSunColor * vec3(1.0, 0.90, 0.72), warm), a);
  gLs = normalize(sun.xy + 1e-5);
  gGround *= mix(vec3(0.90), vec3(0.80, 0.735, 0.64), warm);
  vec2 q = place(p, o, a, s);
  vec3 c = vec3(0.0);
  int n = 1;
  for (int i = first(); i < n; i++) {
    float edge = 0.0;
    c += shadeAt(q + jitter(i) * gPx, edge);
    if (edge > 0.5 && uQuality > 0.5) n = 4;
  }
  c /= float(n);
  c = dial(c, p - (tall ? vec2(0.24, -0.46) : vec2(uAspect - 0.29, 0.40)), day, tall ? 0.72 : 0.86);
  return srgb(c);
}
`;

/** The sun-path arc's centre and scale, p space. */
function dial(aspect: number): { at: Vec2; s: number } {
  return aspect < 1 ? { at: [0.24, -0.46], s: 0.72 } : { at: [aspect - 0.29, 0.4], s: 0.86 };
}

export function dayAt(t: number, day = 0): number {
  return day > 0 ? day : 0.5 - 0.5 * Math.cos((t * Math.PI * 2) / PERIOD);
}

export function labels(t: number, _k: number, aspect: number, day = 0): Label[] {
  const now = dayAt(t, day);
  const d = dial(aspect);
  return ["morning", "noon", "evening"].map((key, i) => {
    const az = (-Math.PI / 2) * i;
    const at = toLabel([d.at[0] + Math.cos(az) * 0.27 * d.s, d.at[1] + Math.sin(az) * 0.27 * d.s], aspect);
    const off = Math.abs(now - i * 0.5);
    return { key, x: at[0], y: at[1], show: 1 - ease(0.21, 0.27, off) };
  });
}
