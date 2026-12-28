import { ease, mix, toFrame, toLabel, volumes, wrap, type Placing, type Vec2 } from "./kit";
import type { Label } from "../../scenes";

/** «البوابة»: orders travel a path; the caller's pass under the glass, someone else's is set aside. */
export const PERIOD = 18;
export const POSTER = 12.45;

/** What the reader can ask for: the refused order just before the glass, or the caller's own, one after another. */
export const CUES = {
  denied: { at: 10.1, still: 14.5, only: "denied" },
  allowed: { at: 1.7, still: 4.5, until: 7.7, only: "allowed" }
};

const GAP = 0.42; // between orders
const STOP = 0.145; // where the refused one meets the glass
const BAY: Vec2 = [0.34, 0.43];

const STATIC: number[][][] = [
  // the gate's piers and the low wall that leaves no other way
  [[0, 0.265, 0.062, 0.05, 0.19], [0, -0.265, 0.062, 0.05, 0.19], [0, 1.01, 0.013, 0.694, 0.045], [0, -1.01, 0.013, 0.694, 0.045]],
  // the tools
  [[-0.70, 0.26, 0.085, 0.075, 0.1], [-0.94, 0.0, 0.07, 0.095, 0.16], [-0.72, -0.25, 0.1, 0.07, 0.075]],
];

export const FRAGMENT = `
vec4 gTx, gTy, gTh; // the order nearest the pixel, the refused one
${volumes(STATIC, [{ data: "gTx, gTy, vec4(0.050), vec4(0.036), gTh", id: 90 }])}
const vec4 BAR = vec4(0.0, 0.0, 0.054, 0.215);
const float Z0 = 0.062;
const float Z1 = 0.150;
const vec2 BAY = vec2(${BAY[0].toFixed(3)}, ${BAY[1].toFixed(3)});
float gT, gNo, gBarNo, gPass;

// Orders come every GAP; one in six is not the caller's. x: place, y: how present
vec2 order(float x) {
  float s = gT / ${PERIOD.toFixed(1)} * 6.0;                    // steps travelled
  float i = floor((1.66 - x) / ${GAP} - s + 0.5);
  float at = 1.66 - (i + s) * ${GAP};
  float own = step(0.5, mod(i + 60.0, 6.0));          // slot 0 belongs to the refused one
  return vec2(at, own * smoothstep(-0.60, -0.50, at) * uK);
}
vec3 refused() {
  float x = 1.66 - gT / ${PERIOD.toFixed(1)} * 6.0 * ${GAP};
  float stop = 1.0 - ease(0.0, 1.0, (gT - 12.3) / 1.5);
  vec2 p = vec2(max(x, ${STOP}) , 0.0);
  p = mix(BAY, p, stop);
  return vec3(p, smoothstep(18.0, 17.3, gT) * smoothstep(0.0, 0.5, gT) * uK);
}

vec3 shadeAt(vec2 q, inout float edge) {
  vec3 g = glassHit(q, BAR, Z0, Z1);
  vec2 q0 = q;
  if (g.x > 0.0) {
    // the piers are taller than the bar: where one stands in front, there is no glass to see
    vec3 n1 = glassHit(q, vec4(0.0, 0.265, 0.062, 0.05), 0.0, 0.19), s1 = glassHit(q, vec4(0.0, -0.265, 0.062, 0.05), 0.0, 0.19);
    if (max(n1.z * step(1e-5, n1.x), s1.z * step(1e-5, s1.x)) > g.z) g.x = 0.0;
  }
  if (g.x > 0.0) q += gV * 0.030 * sat(g.x / 0.05) - vec2((q.x - gV.x * g.z) * 0.16, 0.0);
  vec2 near = order(q.x), at0;
  vec3 no = refused();
  gTx = vec4(near.x, no.x, 90.0, 90.0); gTy = vec4(0.0, no.y, 90.0, 90.0);
  gTh = vec4(0.015 * near.y, 0.015 * no.z, 0.0, 0.0);
  if (gTh.x < 0.001) gTx.x = 90.0;
  if (gTh.y < 0.001) gTx.y = 90.0;
  Hit hit = seen(q, edge);
  float z = hit.z; vec2 at = q - gV * z;
  vec2 rc = reaching(at, z, hit.id);
  vec2 gs = z < Z0 ? glassShade(at + gL * z * gCot, BAR, Z0, Z1) : vec2(0.0);
  // two palms stand by the wall
  float side = at.y > 0.0 ? 1.0 : -1.0;
  float sun = rc.x * (1.0 - 0.34 * gs.x);
  vec3 c;
  if (hit.id < 0.0) {
    vec2 pd = at - vec2(-0.30, 0.47);
    float ps = palmShade(pd, 0.13, 0.046, 0.7);
    pd = at - vec2(-0.42, -0.50);
    ps = max(ps, palmShade(pd, 0.11, 0.040, 2.1));
    sun *= 1.0 - 0.85 * ps;
    c = plain(at);
    // the path, and the three ways to the tools
    float far = smoothstep(1.75, 1.15, abs(at.x));
    float pw = max(abs(at.y) - 0.062, -0.84 - at.x);
    float ways = max(abs(at.x + 0.71) - 0.026, abs(at.y) - 0.20);
    pw = min(pw, ways);
    float slab = max(stroke(abs(fract(at.x * 9.0) - 0.5) / 9.0 - 0.0555, 0.0012), 0.0);
    c = mix(c, mix(c, vec3(lum(c)) * 1.12, 0.5) * (1.0 - 0.10 * slab), fill(pw) * far);
    c *= 1.0 - 0.18 * stroke(pw, 0.0018) * far;
    // the bay: a shallow tray pressed into the sand
    float bd = sdBox(at - BAY, vec2(0.105, 0.075)) - 0.012;
    float dip = smoothstep(0.0, -0.030, sdBox(at + gL * 0.020 - BAY, vec2(0.105, 0.075)) - 0.012);
    c = mix(c, c * mix(gShade * 1.2, vec3(0.93), dip), fill(bd));
    c *= 1.0 - 0.15 * stroke(bd, 0.002);
    c *= mix(gShade, vec3(1.0), sun) * (1.0 - 0.42 * rc.y);
    c += gGround * vec3(1.0, 0.95, 0.84) * 0.62 * gs.y * rc.x;
    // the refused order warms the sand around it
    vec2 d = at - no.xy;
    c = mix(c, VERMILION * 1.1, 0.30 * gNo * no.z * exp(-dot(d, d) * 130.0));
  } else {
    vec2 n = hit.face < 0.5 ? vec2(0.0) : hit.face < 1.5 ? vec2(-sign(gV.x), 0.0) : vec2(0.0, -sign(gV.y));
    float occ = 1.0 - 0.45 * rc.y; if (hit.face > 0.5) occ *= 0.72 + 0.28 * smoothstep(0.0, 0.05, z);
    vec2 l = at - hit.b.xy;
    bool tile = hit.id > 89.0;
    c = white(n, sun, occ, z, tile ? 0.99 : 0.93 + 0.08 * hash(vec2(hit.id, 2.0)));
    if (tile) {
      bool bad = hit.id > 90.5;
      if (bad) c = mix(c, c * mix(vec3(1.0), vec3(0.98, 0.36, 0.27), 0.80), gNo);
      if (hit.face < 0.5) {
        // the mark: the caller's is a round light, the other a bar
        float d = bad ? sdBox(l, vec2(0.024, 0.0055)) : length(l) - 0.0095;
        vec3 ink = bad ? mix(AMBER, VERMILION * 1.15, gNo) : vec3(0.075, 0.26, 0.86);
        c = mix(c, ink, 0.32 * exp(-max(d, 0.0) * 110.0));
        c = mix(c, bad ? mix(ink, vec3(1.0, 0.86, 0.78), gNo * 0.85) : ink * 1.15, fill(d));
      }
    } else if (hit.face < 0.5 && min(hit.b.z, hit.b.w) > 0.06) {
      float in1 = smoothstep(-gPx, gPx, -sdBox(l, hit.b.zw) - 0.0085);
      float pr = smoothstep(gPx, -gPx, sdBox(l + gL * min(0.010 * gCot, 0.026), hit.b.zw - 0.0085));
      c = mix(c, white(n, sun * pr, occ * 0.9, z, 0.95), in1);
      // the tool answers when an order reaches it
      c += vec3(0.0, 0.02, 0.06) * in1 * gPass;
    } else if (hit.face > 0.5 && hit.h > 0.07) {
      float fl = (hit.h - z) / 0.032;
      c *= 1.0 - 0.075 * stroke((fract(fl + 0.5) - 0.5) * 0.032 * length(gV), 0.0010) * step(0.6, fl);
    }
  }
  if (g.x > 0.0 && z < Z1) {
    if (g.x < gPx * 2.0 || abs(g.z - Z1) * length(gV) < gPx) edge = 1.0;
    vec3 k = glassLook(c, q0, BAR, Z1, g, mix(vec3(1.0), vec3(1.0, 0.42, 0.32), gBarNo * 0.8));
    // the bar itself answers: a cool breath for a passing order, a warm one for a refusal
    k = mix(k, k * vec3(0.86, 0.97, 1.12), 0.6 * gPass);
    k = mix(k, k * vec3(1.05, 0.62, 0.52), 0.55 * gBarNo * smoothstep(0.17, 0.03, abs(q0.y - gV.y * g.z)));
    c = k;
  }
  c = palm(c, q0 - vec2(-0.30, 0.47), 0.13, 0.046, 0.7, 1.0);
  return palm(c, q0 - vec2(-0.42, -0.50), 0.11, 0.040, 2.1, 1.0);
}

vec3 scene(vec2 p) {
  bool tall = uAspect < 1.0;
  float a = tall ? -1.42 : 0.15, s = tall ? 0.74 : min(1.0, uAspect / 1.6);
  gT = mod(uTime, ${PERIOD.toFixed(1)});
  gNo = ease(11.0, 11.7, gT) * (1.0 - ease(17.0, 18.0, gT)) * uK;
  gBarNo = gNo * (1.0 - ease(12.8, 13.9, gT));
  light(uSun, uSunColor, a);
  vec2 q = place(p, tall ? vec2(0.03, 0.16) : vec2(0.0, 0.10), a, s);
  vec2 o = order(0.0); gPass = o.y * exp(-o.x * o.x * 160.0);
  vec3 c = vec3(0.0);
  int n = 1;
  for (int i = first(); i < n; i++) {
    float edge = 0.0;
    c += shadeAt(q + jitter(i) * gPx, edge);
    if (edge > 0.5 && uQuality > 0.5) n = 4;
  }
  return srgb(c / float(n));
}
`;

const frame = (aspect: number): Placing =>
  aspect < 1 ? { o: [0.03, 0.16], a: -1.42, s: 0.74 } : { o: [0, 0.1], a: 0.15, s: Math.min(1, aspect / 1.6) };

export function labels(t: number, k: number, aspect: number): Label[] {
  const now = wrap(t, PERIOD);
  const m = frame(aspect);
  const built = ease(0.6, 0.95, k);
  const steps = (now / PERIOD) * 6;
  // follow one order at a time, from just before the glass to well past it
  const i = Math.round((1.66 + 0.24) / GAP - steps);
  const x = 1.66 - (i + steps) * GAP;
  const own = (((i % 6) + 6) % 6) !== 0;
  const pass = toLabel(toFrame([x, -0.1], 0.02, m), aspect);
  const out = 1 - ease(0, 1, (now - 12.3) / 1.5);
  const at: Vec2 = [mix(BAY[0], Math.max(1.66 - steps * GAP, STOP), out), mix(BAY[1], 0, out) + 0.1];
  if (aspect < 1) {
    at[0] += 0.13;
    at[1] = mix(BAY[1], 0, out) - 0.08;
  }
  const no = toLabel(toFrame(at, 0.02, m), aspect);
  return [
    { key: "allowed", x: pass[0], y: pass[1], show: own ? built * (1 - ease(0.13, 0.2, Math.abs(x + 0.24))) : 0 },
    { key: "denied", x: no[0], y: no[1], show: built * ease(11.1, 11.7, now) * (1 - ease(16.6, 17.4, now)) },
  ];
}
