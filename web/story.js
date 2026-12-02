// Walk + camera demo (5 s, 150 frames @30): Rick-style planted-foot walk, one continuous tracking move that ends in a crane-up reveal.
export { CAPS } from './caps.js';
export const N = 150;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const SHOTS = [{ id: 'walk', f0: 0, f1: 150 }];
export const shotAt = () => SHOTS[0];
const T = 28; // frames per full stride cycle (2 steps)
export const WALK = { v: 1.32, x0: -3.1, z: 0.25, T };
const wx = (f) => WALK.x0 + WALK.v * f / 30;
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
// [frame, pos, tgt, fov]; Catmull-Rom with constant time, so the camera never stops
const K = [
  [-40, [-2.4, 0.40, -3.7], [-3.8, 0.95, 0.25], 44],
  [0, [-1.05, 0.45, -3.55], [-2.6, 1.0, 0.25], 44],
  [55, [0.55, 0.82, -3.2], [-0.5, 0.98, 0.25], 45],
  [100, [2.4, 0.98, -2.75], [1.35, 1.08, 0.3], 46],
  [150, [2.7, 2.5, -4.9], [3.4, 0.9, 0.5], 52],
  [190, [2.8, 3.2, -6.0], [3.8, 0.8, 0.6], 54],
];
export function camAt(f) { let i = 0; while (i < K.length - 3 && f >= K[i + 2][0]) i++; const A = K[i], a = K[i + 1], b = K[i + 2], B = K[i + 3]; const t = cl((f - a[0]) / (b[0] - a[0]));
  const P = [0, 1, 2].map((q) => cr(A[1][q], a[1][q], b[1][q], B[1][q], t)), G = [0, 1, 2].map((q) => cr(A[2][q], a[2][q], b[2][q], B[2][q], t));
  // handheld-free but alive: tiny slow drift
  P[0] += Math.sin(f / 41) * 0.01; P[1] += Math.sin(f / 53 + 1) * 0.006;
  return { pos: P, tgt: G, fov: cr(A[3], a[3], b[3], B[3], t), roll: Math.sin(f / 60) * 0.006, range: 3.2 }; }
export const worldAt = () => ({ door: 99, wipe: null, tag: 0, tagPop: 0 });
export const gradeAt = () => ({});
export const FLASH = () => 0;
const blink = (f, s) => ((f + s * 29 + 31) % (83 + s * 7)) < 3;
// gait: phase, swing arm amount, head lag; halfM = half stride in metres = v * stanceFrac * cycleTime / 2
const gait = (f, v, Tc, s = 0) => { const ph = ((f + s) / Tc) % 1; const halfM = v * 0.6 * (Tc / 30) / 2;
  return { legs: 'walk2', ph, halfM, armA: Math.sin(ph * Math.PI * 2 + 0.35) * 0.9, liftPx: 30, lean: 5,
    bob: Math.round(Math.cos(ph * Math.PI * 4 - 0.9) * -3), tilt: Math.sin(ph * Math.PI * 2) * 0.03, Af: 'swing', Ab: 'swing', clean: true }; };
export function castAt(f) {
  const C = {};
  const x = wx(f);
  C.alan = { x, z: WALK.z, k: 1.0, face: [x + 5, WALK.z], o: { who: 'alan', expr: blink(f, 2) ? 'blink' : (f > 70 && f < 112 ? 'curious' : 'neutral'), look: 0.6, ...gait(f, WALK.v, T) } };
  // a second walker going the other way in the background, for life
  const x2 = 4.2 - 0.95 * f / 30;
  C.carl = { x: x2, z: 1.15, k: 0.97, face: [x2 - 5, 1.15], o: { who: 'carl', expr: blink(f, 9) ? 'blink' : 'bored', ...gait(f, 0.95, 32, 11) } };
  return C;
}
