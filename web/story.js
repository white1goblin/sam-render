// Story timing for "The Lawn Sign Trap" v4 (Qwen B voice, 1776 frames @30). Action logic is authored in v3 (Kokoro) frames
// and evaluated through a time warp OLD(newFrame) anchored on word starts (work/qwen/warp.json); walk paths, captions and
// a few shots (nf) are authored directly in new frames.
import { HX, doorN, doorS } from './set.js';
export const N = 1776;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const back = (t) => { const c = 1.9; t = cl(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const WARP = [[0, 0], [51.6, 74.4], [85.62, 138.0], [136.8, 184.2], [212.34, 262.2], [251.79, 310.8], [270.33, 336.3], [297.09, 374.1], [321.93, 399.6], [342.18, 423.0], [362.4, 448.2], [419.88, 514.8], [488.19, 608.4], [538.74, 679.2], [582.72, 766.8], [613.5, 812.4], [657.36, 882.6], [697.62, 937.2], [733.35, 973.8], [767.28, 1012.8], [814.11, 1065.6], [846.48, 1137.6], [899.19, 1206.6], [942.81, 1282.2], [992.19, 1377.6], [1053.99, 1459.8], [1155.54, 1572.6], [1197.24, 1629.0], [1270.2, 1718.4], [1329, 1775]];
const pw = (x, A, B) => { if (x <= A[0]) return x; for (let i = 0; i < A.length - 1; i++) if (x <= A[i + 1]) return B[i] + (x - A[i]) * (B[i + 1] - B[i]) / (A[i + 1] - A[i]); return B[B.length - 1] + (x - A[A.length - 1]); };
const WO = WARP.map((p) => p[0]), WN = WARP.map((p) => p[1]);
export const OLD = (fn) => pw(fn, WN, WO), NEW = (fo) => pw(fo, WO, WN);
let FN = 0; // current new-frame number (walk paths, idle motion)
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };

// ================= walking: waypoints [frame, x, z]; phase integrates distance so planted feet never slide
const HALF = 0.19, SF = 0.6;
function mkPath(pts0, opt = {}) { const pts = opt.nf ? pts0 : pts0.map(([f, x, z]) => [Math.round(NEW(f)), x, z]); const f0 = pts[0][0], f1 = pts[pts.length - 1][0]; const X = [], Z = [], PH = [], V = [];
  const pos = opt.poly ? polyPos(pts, opt.poly) : (f) => { if (f <= pts[0][0]) return [pts[0][1], pts[0][2]]; for (let i = 0; i < pts.length - 1; i++) { const [fa, xa, za] = pts[i], [fb, xb, zb] = pts[i + 1]; if (f <= fb) { const u = s5(cl((f - fa) / (fb - fa))); return [lerp(xa, xb, u), lerp(za, zb, u)]; } } const L = pts[pts.length - 1]; return [L[1], L[2]]; };
  let ph = 0, px = pos(f0 - 1);
  for (let f = f0 - 1; f <= f1 + 1; f++) { const p = pos(f); const d = Math.hypot(p[0] - px[0], p[1] - px[1]); const v = d * 30; const hm = HALF * cl(v / 0.7, 0.35, 1); ph += d / (2 * hm / SF); X.push(p[0]); Z.push(p[1]); PH.push(ph); V.push(v); px = p; }
  const fn = (f) => { const k = cl(Math.round(f) - (f0 - 1), 0, X.length - 1), k2 = cl(k + 3, 0, X.length - 1), k0 = cl(k - 3, 0, X.length - 1);
    return { x: X[k], z: Z[k], ph: PH[k] % 1, v: V[k], dir: [X[k2] - X[k0], Z[k2] - Z[k0]] }; };
  fn.smooth = (f) => { let x = 0, z = 0; for (let d = -8; d <= 8; d++) { const k = cl(Math.round(f + d) - (f0 - 1), 0, X.length - 1); x += X[k]; z += Z[k]; } return [x / 17, z / 17]; };
  return fn; }
// polyline walk: one eased move over waypoints pts[0..k] (k = poly), arc-length parametrised so it does not stop at corners; then normal holds
function polyPos(pts, k) { const P = pts.slice(0, k + 1), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]));
  const rest = pts.slice(k);
  return (f) => { if (f <= P[0][0]) return [P[0][1], P[0][2]];
    if (f <= P[k][0]) { const u = (f - P[0][0]) / (P[k][0] - P[0][0]); const ac = 0.16, vm = 1 / (1 - ac); const e = u < ac ? 0.5 * vm * u * u / ac : u > 1 - ac ? 1 - 0.5 * vm * (1 - u) * (1 - u) / ac : 0.5 * vm * ac + vm * (u - ac); const d = e * L[L.length - 1];
      let i = 1; while (i < L.length - 1 && L[i] < d) i++; const t = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [lerp(P[i - 1][1], P[i][1], t), lerp(P[i - 1][2], P[i][2], t)]; }
    for (let i = 0; i < rest.length - 1; i++) { const [fa, xa, za] = rest[i], [fb, xb, zb] = rest[i + 1]; if (f <= fb) { const u = s5(cl((f - fa) / (fb - fa))); return [lerp(xa, xb, u), lerp(za, zb, u)]; } }
    const Lp = rest[rest.length - 1]; return [Lp[1], Lp[2]]; }; }
const blink = (f, s) => ((f + s * 29 + 31) % (83 + s * 7)) < 3;

// ---- key places
const D3 = doorN(3);                  // hero house door (x -0.9, z -5.45)
const S2 = doorS(2), S1d = doorS(1), S0d = doorS(0);
const STOOP = 0.36, FLOOR = 0.42;
const OWN0 = [2.0, -1.9];             // owner beside the giant sign in the hook / finale
// ---- walk paths
const nWalk = mkPath([[80, -12.5, 2.35], [150, -7.0, 2.45], [168, -6.6, 2.75], [210, -6.6, 2.75]]);
const bS3 = mkPath([[205, S2[0] + 0.15, 17.2], [240, S2[0] + 0.2, 19.3], [252, S2[0] - 0.7, 20.2], [330, S2[0] - 0.7, 20.2]]);
const nS3 = mkPath([[205, S2[0] + 0.6, 16.0], [250, S2[0] + 0.4, 18.6], [330, S2[0] + 0.4, 18.6]]);
const nS5 = mkPath([[416, D3[0] + 0.05, -0.6], [458, D3[0] + 0.1, -4.4], [472, D3[0] + 0.75, -5.0], [610, D3[0] + 0.75, -5.0]]);
const nS5out = mkPath([[586, D3[0] + 0.75, -5.0], [612, D3[0] + 0.3, -3.0]]);
// v4: the boss now ARRIVES during "two weeks later" (walks in along the sidewalk, turns up the path) instead of an empty house; new frames
const bS8 = mkPath([[1040, 4.0, 2.3], [1100, -0.5, 2.2], [1112, D3[0], 1.4], [1168, D3[0] + 0.1, -4.4], [1184, D3[0] + 0.75, -5.0], [1400, D3[0] + 0.75, -5.0]], { nf: true, poly: 3 });

function walker(id, who, path, f, opts = {}) { const p = path(FN); const moving = p.v > 0.12;
  const o = { who, expr: blink(f, opts.seed || 1) ? 'blink' : (opts.expr || 'neutral'), ...(opts.o || {}) };
  let face = opts.face; if (moving && !opts.keepFace) { const L = Math.hypot(...p.dir) || 1; face = [p.x + p.dir[0] / L, p.z + p.dir[1] / L]; }
  if (moving) { const hm = HALF * cl(p.v / 0.7, 0.35, 1); Object.assign(o, { legs: 'walk2', ph: p.ph, halfM: hm, liftPx: 30, lean: 6, bob: Math.round(Math.cos(p.ph * Math.PI * 4 - 0.9) * -3.5), tilt: (o.tilt || 0) + Math.sin(p.ph * Math.PI * 2) * 0.03 });
    if (!o.L && !o.R) { o.Af = 'swing'; o.Ab = 'swing'; } o.armA = Math.sin(p.ph * Math.PI * 2 + 0.35) * 0.9 * cl(p.v / 0.7, 0.3, 1); if (o.L || o.R) { o.L = o.L || 'swing'; o.R = o.R || 'swing'; } }
  else { o.legs = 'stand'; const br = Math.sin(f / 22 + (opts.seed || 1)); o.bob = (o.bob || 0) + Math.round(br * 1.5); }
  return { id, x: p.x, z: p.z, y: opts.y ?? 0, k: 1, face: face || [p.x, p.z + 1], o, hero: true, turn: opts.turn, sh: opts.sh, bias: opts.bias }; }
const stand = (id, who, x, z, face, o = {}, ex = {}) => ({ id, x, z, y: ex.y || 0, k: 1, face, hero: true, bias: ex.bias, res: ex.res, o: { who, legs: 'stand', bob: Math.round(Math.sin((ex.f || 0) / 22 + id.length) * 1.5), ...o } });

// ================= camera: one shot = one continuous Catmull-Rom move through keys [frame, pos, tgt, fov]
const K0 = [[3.6, 0.85, 6.2], [-0.4, 2.35, -3.6], 50];
const SH = [
  { f0: -99, span: 12, keys: [[0, ...K0], [46, [3.4, 0.9, 5.2], [-0.2, 2.2, -3.6], 48], [78, [3.3, 1.0, 4.3], [0.3, 1.9, -3.2], 44], [92, [2.6, 1.05, 4.2], [-3.0, 1.6, 0.6], 44]] },
  { f0: 92, follow: nWalk, span: 10, keys: [[92, [-0.6, 1.0, -3.0], [0.9, 1.25, 0.6], 44], [140, [-0.4, 1.05, -2.9], [1.0, 1.25, 0.8], 44], [168, [-1.2, 1.3, -4.4], [0.9, 1.35, 1.3], 42], [208, [-1.3, 1.32, -4.6], [0.95, 1.35, 1.35], 42]] },
  { f0: 210, span: 9, keys: [[210, [-3.2, 1.2, 15.4], [-7.1, 1.3, 19.4], 48], [252, [-3.6, 1.25, 16.0], [-7.2, 1.35, 19.8], 46], [296, [-3.9, 1.3, 16.5], [-7.3, 1.4, 20.0], 44], [320, [-4.0, 1.3, 16.7], [-7.3, 1.4, 20.0], 43]] },
  { f0: 321, span: 8, keys: [[321, [S1d[0] + 3.4, 1.3, 16.6], [S1d[0] - 0.3, 1.4, 20.4], 44], [340, [S1d[0] + 3.1, 1.32, 16.9], [S1d[0] - 0.3, 1.4, 20.4], 42]] },
  { f0: 341, span: 8, keys: [[341, [S0d[0] - 3.4, 1.2, 16.7], [S0d[0] + 0.3, 1.4, 20.4], 44], [360, [S0d[0] - 3.1, 1.25, 17.0], [S0d[0] + 0.3, 1.4, 20.4], 42]] },
  { f0: 361, span: 28, keys: [[361, [33, 8.0, 8.5], [16.5, 0.6, 19.0], 48], [416, [32, 9.5, 7.5], [15.5, 0.5, 19.0], 50]] },
  { f0: 417, follow: nS5, span: 9, keys: [[417, [-2.0, 1.2, 2.8], [0.6, 1.1, -1.4], 44], [470, [-1.9, 1.3, 2.9], [0.5, 1.25, -1.0], 42], [486, [-2.0, 1.35, 2.4], [-0.5, 1.3, -1.0], 42]] },
  { f0: 487, span: 6, keys: [[487, [-2.6, 1.45, -1.3], [-0.25, 1.4, -5.5], 40], [534, [-2.35, 1.48, -1.7], [-0.2, 1.42, -5.5], 38]] },
  { f0: 536, span: 8, keys: [[536, [1.92, 1.56, -5.38], [1.88, 1.54, -6.05], 30], [560, [1.98, 1.57, -5.2], [1.86, 1.53, -6.05], 32], [584, [2.4, 1.55, -4.2], [1.3, 1.45, -6.0], 40], [610, [2.9, 1.5, -0.9], [-0.4, 1.45, -5.4], 48]] },
  { f0: 611, span: 9, keys: [[611, [-5.5, 0.6, -2.5], [-5.6, 1.5, 3.0], 42], [660, [-5.9, 0.62, -2.7], [-5.6, 1.5, 3.0], 42], [700, [-6.6, 0.64, -2.6], [-5.6, 1.5, 3.0], 41], [728, [-7.2, 0.66, -2.4], [-5.6, 1.5, 3.0], 40]] },
  { f0: 729, span: 8, keys: [[729, [13.4, 1.4, -1.4], [10.0, 1.25, -5.3], 42], [765, [13.0, 1.42, -1.7], [10.0, 1.28, -5.3], 40]] },
  { f0: 766, span: 8, keys: [[766, [doorN(2)[0] + 3.1, 1.4, -1.2], [doorN(2)[0] - 0.4, 1.25, -5.3], 42], [787, [doorN(2)[0] + 2.8, 1.42, -1.5], [doorN(2)[0] - 0.4, 1.28, -5.3], 40]] },
  { f0: 788, span: 8, keys: [[788, [doorN(5)[0] - 3.3, 1.3, -1.0], [doorN(5)[0] + 0.1, 1.3, -5.3], 42], [810, [doorN(5)[0] - 3.0, 1.35, -1.3], [doorN(5)[0] + 0.1, 1.32, -5.3], 40]] },
  { f0: 811, nf: true, track: [bS8, 1062, 1150, 1185], span: 11, keys: [[1062, [-3.8, 1.25, -1.3], [2.4, 1.3, 2.0], 46], [1100, [-4.05, 1.3, -1.5], [-0.7, 1.35, 1.0], 50], [1135, [-3.9, 1.35, -1.3], [-0.6, 1.4, -2.6], 50], [1180, [-2.6, 1.4, -0.7], [-0.4, 1.4, -5.4], 45], [1270, [-2.8, 1.45, -1.0], [-0.55, 1.4, -5.5], 47]] },
  { f0: 936, span: 7, keys: [[936, [-2.8, 1.45, -1.0], [-0.55, 1.4, -5.5], 47], [966, [-2.7, 1.45, -1.3], [-0.55, 1.42, -5.5], 46], [990, [-2.65, 1.45, -1.4], [-0.55, 1.42, -5.5], 46]] },
  { f0: 991, span: 7, keys: [[991, [2.0, 1.52, -5.5], [1.9, 1.5, -6.05], 30], [1030, [2.7, 1.45, -4.2], [1.8, 1.45, -6.0], 38], [1070, [3.3, 0.8, -1.2], [1.35, 1.3, -5.0], 42], [1150, [3.5, 0.75, -0.8], [1.4, 1.3, -4.9], 41], [1192, [3.6, 0.8, -0.6], [1.4, 1.3, -4.9], 40]] },
  { f0: 1193, span: 24, keys: [[1193, [22, 8.5, 9.5], [-4, 0.5, -3.5], 48], [1250, [12, 5.5, 7.0], [-2, 1.2, -3.6], 50], [1296, [5.0, 1.6, 6.0], [-0.4, 2.3, -3.6], 50], [1329, ...K0], [1340, ...K0]] },
];
SH.forEach((s, i) => { s.i = i; s.f1 = i < SH.length - 1 ? SH[i + 1].f0 : 99999; });
export const SHOTS = SH;
// foreground wipes (a tree trunk crossing the lens) that hide cuts: [start, end]
export const WIPES = [[84, 100], [203, 217], [410, 424], [604, 618], [1185, 1199]];
const SLAMS = [297, 326, 346];
export function camAt(fn) { const f = OLD(fn);
  const s = SH.findLast((q) => f >= q.f0) || SH[0], K = s.keys, fk = s.nf ? fn : f;
  let i = 0; while (i < K.length - 2 && fk >= K[i + 1][0]) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], A = K[Math.max(0, i - 1)], B = K[Math.min(K.length - 1, i + 2)];
  let t = b[0] === a[0] ? 0 : cl((fk - a[0]) / (b[0] - a[0])); t = s5(t) * 0.6 + t * 0.4;
  const P = [0, 1, 2].map((q) => cr(A[1][q], a[1][q], b[1][q], B[1][q], t)), G = [0, 1, 2].map((q) => cr(A[2][q], a[2][q], b[2][q], B[2][q], t));
  if (s.track) { const [pth, , b0, b1] = s.track; const [x, z] = pth.smooth(fn), w = ss(b0, b1, fn); G[0] = lerp(x, G[0], w); G[1] = lerp(1.05, G[1], w); G[2] = lerp(z, G[2], w); }
  if (s.follow) { const [x, z] = s.follow.smooth(fn); P[0] += x; P[2] += z; G[0] += x; G[2] += z; }
  const hb = f < 1329 && f > 0 ? 1 : 0; // keep loop frames identical
  P[0] += hb * Math.sin(f / 37) * 0.008; P[1] += hb * Math.sin(f / 51 + 1) * 0.006; G[0] += hb * Math.sin(f / 43 + 2) * 0.006;
  for (const sf of SLAMS) { const d = f - sf; if (d >= 0 && d < 10) { const k = (1 - d / 10) * 0.035; G[0] += Math.sin(d * 2.7) * k; G[1] += Math.cos(d * 3.3) * k; } }
  let wipe = null; for (const [w0, w1] of WIPES) { const c = NEW((w0 + w1) / 2), h = (w1 - w0) / 2; if (fn >= c - h && fn <= c + h) wipe = (fn - c + h) / (2 * h); }
  return { pos: P, tgt: G, fov: lerp(a[3], b[3], t), roll: hb * Math.sin(f / 70) * 0.008, cut: s.i, span: s.span, wipe };
}

// homeowners of the north row (the new guy's street) and the south row (the boss's street)
const NOWN = ['d1', 'd4', 'walt', 'own', 'd2', 'd5', 'glasses'];
const doorOpen = (f, a, b) => cl((f - a) / Math.max(1, b - a));

export function castAt(fn) { FN = fn; const f = OLD(fn);
  const C = {}; const add = (a) => { C[a.id] = a; };
  // ---------- S1 hook: the owner proud beside the giant sign (also the final frames for the loop)
  if (f < 92 || f >= 1193) {
    const fin = f >= 1193;
    add(stand('own', 'own', OWN0[0], OWN0[1], [OWN0[0] - 3, OWN0[1] - 0.6], { expr: blink(f, 2) && f > 6 && f < 1320 ? 'blink' : (f > 50 && f < 82 ? 'happy' : 'smug'), R: 'thumb', L: 'hip', look: -0.4, tilt: f > 52 && f < 80 ? Math.sin((f - 52) / 28 * Math.PI) * 0.06 : 0 }, { f: fin ? 0 : 0 }));
    if (fin) { [0, 2, 4, 6].forEach((i, j) => { const sx = HX[i] + [-1.6, 1.4, -1.2, -0.9, 1.5, -1.4, 1.2][i] + 3.2; add(stand('o' + i, NOWN[i], sx, -1.9, [sx - 3, -2.3], { expr: blink(f, i) ? 'blink' : 'smug', R: 'thumb', L: 'hip' }, { f })); }); }
    return C; }
  // ---------- S2 the new guy walks to the truck; boss leans on it
  if (f < 210) {
    add(walker('newguy', 'newguy', nWalk, f, { seed: 2, expr: f < 150 ? 'neutral' : 'curious', face: [-4.4, 4.2], o: { L: 'clip', clipboard: true, R: f > 150 ? 'hang' : undefined, stackR: true } }));
    add(stand('boss', 'boss', -5.1, 3.65, f < 160 ? [-3.5, 4.6] : [-6.6, 2.75], { expr: blink(f, 4) ? 'blink' : (f > 160 ? 'smug' : 'neutral'), R: f > 156 && f < 200 ? 'point' : 'hip', L: 'hip', look: 0.6 }, { f }));
    return C; }
  // ---------- S3 boss shows him how: knock, sign, SLAM
  if (f < 321) { const op = doorOpen(f, 256, 266), sl = f >= 296;
    const b = walker('boss', 'boss', bS3, f, { seed: 4, y: f > 236 ? STOOP : 0, expr: f < 270 ? 'determined' : f < 296 ? 'smug' : (blink(f, 4) ? 'blink' : 'unsure'), face: [S2[0], 21.5], keepFace: f > 246,
      o: f < 250 ? { L: 'posL', R: 'posR', poster: true, posterY: 30 } : f < 268 ? { L: 'knock', R: 'hang', wj: Math.round(Math.abs(Math.sin((f - 250) / 2.2)) * -18) } : f < 300 ? { L: 'posL', R: 'posR', poster: true, posterY: -46 } : { L: 'posL', R: 'posR', poster: true, posterY: 20, tilt: -0.08 } });
    b.y = STOOP * ss(238, 248, f); add(b);
    add(walker('newguy', 'newguy', nS3, f, { seed: 2, expr: f > 298 ? 'unsure' : 'curious', face: [S2[0], 21], o: { L: 'clip', clipboard: true, stackR: true } }));
    if (f > 258 && !sl) add(stand('d3', 'd3', S2[0] - 0.05, 21.25, [S2[0], 17], { expr: f < 280 ? 'curious' : 'bored', look: 0 }, { y: FLOOR, bias: 0.05, f }));
    return C; }
  // ---------- S4 two more slams
  if (f < 361) { const first = f < 341, d = first ? S1d : S0d, who = first ? 'd6' : 'd5', sf = first ? 326 : 346;
    add(stand('boss', 'boss', d[0] + (first ? -0.7 : 0.7), 20.2, [d[0], 21.5], { expr: f > sf ? 'sad' : 'smug', L: 'posL', R: 'posR', poster: true, posterY: f > sf ? 10 : -40, tilt: f > sf ? -0.06 : 0 }, { y: STOOP, f }));
    if (f < sf + 3) add(stand('h' + who, who, d[0], 21.25, [d[0], 17], { expr: 'bored' }, { y: FLOOR, bias: 0.05, f }));
    return C; }
  // ---------- S4c aerial: one house in six (owner beside the one sign)
  if (f < 417) { const d = doorS(5); add(stand('s5o', 'd1', d[0] - 3.0, 18.6, [d[0], 18.2], { expr: 'happy', R: 'thumb' }, { f })); return C; }
  // ---------- S5 the new guy asks for something tiny
  if (f < 611) { const op = doorOpen(f, 462, 474);
    if (f < 586) add(walker('newguy', 'newguy', nS5, f, { seed: 2, y: f > 452 ? STOOP * ss(452, 462, f) : 0, expr: f > 488 ? 'happy' : 'determined', face: [D3[0] - 0.2, -6.2], keepFace: f > 466,
      o: f < 488 ? { L: 'clip', clipboard: true, stackR: true } : { L: 'clip', clipboard: true, R: 'tiny', tinyR: true }, res: 3 }));
    else add(walker('newguy', 'newguy', nS5out, f, { seed: 2, y: STOOP * (1 - ss(586, 596, f)), expr: 'happy', o: { L: 'clip', clipboard: true, stackR: true } }));
    if (f > 466 && f < 586) add(stand('own', 'own', D3[0] - 0.05, -6.15, [D3[0] + 1, -3], { expr: f < 500 ? 'curious' : 'happy', look: 0.4 }, { y: FLOOR, bias: 0.05, f }));
    if (f >= 586) add(stand('own', 'own', D3[0] + 0.55, -5.15, [D3[0] + 3, -2], { expr: blink(f, 2) ? 'blink' : 'happy', R: 'thumb', L: 'hang' }, { y: STOOP, f }));
    if (C.newguy && f >= 487 && f < 536) C.newguy.res = 3;
    return C; }
  // ---------- S6 the boss laughs
  if (f < 729) { const laugh = f < 655;
    add(stand('boss', 'boss', -5.0, 3.0, [-6.2, 2.6], { expr: laugh ? 'laugh' : f < 695 ? 'smug' : 'determined', R: laugh ? 'belly' : f < 695 ? 'point' : 'tap', L: 'hip', tilt: laugh ? Math.sin(FN / 3) * 0.07 : 0.04, bob: laugh ? Math.round(Math.abs(Math.sin(FN / 3)) * -6) : 0, look: 1 }, { f }));
    add(stand('newguy', 'newguy', -6.2, 2.6, [-5.0, 3.0], { expr: blink(f, 2) ? 'blink' : 'unsure', L: 'clip', clipboard: true, R: 'hang', stackR: f > 690, look: 1 }, { f }));
    if (f > 690) { C.newguy.o.R = 'tiny'; C.newguy.o.tinyR = true; delete C.newguy.o.stackR; }
    return C; }
  // ---------- S7 people take it
  if (f < 766) { const d = doorN(4);
    add(stand('newguy', 'newguy', d[0] - 0.55, -4.95, [d[0], -7], { expr: 'happy', L: 'clip', clipboard: true, R: f < 745 ? 'tiny' : 'hang', tinyR: f < 745 }, { y: STOOP, f }));
    add(stand('o4', 'd2', d[0] + 0.15, -5.25, [d[0] - 2, -4], { expr: f > 745 ? 'delight' : 'happy', R: f > 745 ? 'show' : 'hang', tinyR: f > 745 }, { y: STOOP, f }));
    return C; }
  if (f < 811) { const i = f < 788 ? 2 : 5, d = doorN(i), t0 = f < 788 ? 766 : 788, took = f > t0 + 7;
    const nx = i === 5 ? d[0] + 0.75 : d[0] - 0.55, ox = i === 5 ? d[0] - 0.1 : d[0] + 0.15;
    add(stand('newguy', 'newguy', nx, -4.95, [d[0], -7], { expr: 'happy', L: 'clip', clipboard: true, R: took ? 'hang' : 'tiny', tinyR: !took }, { y: STOOP, f }));
    add(stand('o' + i, NOWN[i], ox, -5.25, [d[0] - 2, -4], { expr: blink(f, i) ? 'blink' : (took ? 'delight' : 'happy'), R: took ? 'show' : 'hang', tinyR: took }, { y: STOOP, f, bias: i === 5 ? 0.1 : 0.3 }));
    return C; }
  // ---------- S8 two weeks later: the boss at the new guy's doors
  if (f < 936) { const op = doorOpen(f, 890, 900);
    add(walker('boss', 'boss', bS8, f, { seed: 4, y: f > 872 ? STOOP * ss(872, 882, f) : 0, expr: f < 900 ? 'determined' : 'smug', face: [D3[0] - 0.2, -6.2], keepFace: f > 880,
      o: f < 876 ? { L: 'posL', R: 'posR', poster: true, posterY: 30 } : f < 896 ? { L: 'knock', R: 'hang', wj: Math.round(Math.abs(Math.sin((f - 876) / 2.2)) * -18) } : { L: 'posL', R: 'posR', poster: true, posterY: -46 } }));
    if (f > 892) add(stand('own', 'own', D3[0] - 0.05, -6.15, [D3[0] + 1, -3], { expr: f < 915 ? 'curious' : 'neutral', look: 0.4 }, { y: FLOOR, bias: 0.05, f }));
    return C; }
  // ---------- S9 three out of four say yes
  if (f < 991) {
    add(stand('boss', 'boss', D3[0] + 0.75, -5.0, [D3[0] - 0.2, -6.2], { expr: f > 958 ? 'scared' : 'smug', L: 'posL', R: 'posR', poster: true, posterY: f > 958 ? -10 : -46 }, { y: STOOP, f }));
    add(stand('own', 'own', D3[0] - 0.05, -6.15, [D3[0] + 1, -3], { expr: blink(f, 2) ? 'blink' : 'delight', R: f > 946 ? 'thumb' : 'hang', look: 0.4 }, { y: FLOOR, bias: 0.05, f }));
    return C; }
  // ---------- S10 you see: he is the kind of guy who does this sort of thing
  { const proud = f > 1060;
    add(stand('own', 'own', 0.95, -4.55, proud ? [4, -1] : [1.9, -6.2], { expr: blink(f, 2) ? 'blink' : f < 1060 ? 'happy' : f < 1150 ? 'smug' : 'determined', L: proud ? 'hip' : 'hang', R: f > 1158 ? 'thumb' : proud ? 'hip' : 'hang', look: proud ? 0.2 : -0.6, tilt: proud ? -0.05 : 0.03, bob: proud ? -4 : 0 }, { f }));
    return C; }
}

// ================= world state: doors, giant signs (0..1 grow), window signs
const NS = ['n0', 'n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
export function worldAt(fn) { const f = OLD(fn);
  const w = { doors: {}, signs: {}, win: {} };
  const hook = f < 92 || f >= 1193;
  if (hook) { w.signs.n3 = 1; w.win.n3 = true; }
  if (f >= 1193) { for (const k of ['n0', 'n2', 'n4', 'n6']) w.win[k] = true; w.win.n1 = w.win.n5 = true;
    const pop = { n2: 1206, n4: 1214, n0: 1224, n6: 1232 }; for (const [k, t0] of Object.entries(pop)) w.signs[k] = back((f - t0) / 12) * (f >= t0 ? 1 : 0); w.signs.n3 = 1; }
  if (f >= 210 && f < 321) { const o = doorOpen(f, 256, 266), c = f >= 296 ? 1 - cl((f - 296) / 4) : 1; w.doors.s2 = o * c * 0.9; }
  if (f >= 321 && f < 361) { const first = f < 341, sf = first ? 326 : 346, k = first ? 's1' : 's0'; w.doors[k] = f < sf ? 0.9 : 0.9 * (1 - cl((f - sf) / 4)); }
  if (f >= 361 && f < 417) { w.signs.s5 = back((f - 382) / 12) * (f >= 382 ? 1 : 0); }
  if (f >= 417 && f < 611) { w.doors.n3 = doorOpen(f, 462, 474) * (f < 586 ? 0.9 : 0.9 * (1 - cl((f - 586) / 8))); w.win.n3 = f >= 536; }
  if (f >= 729 && f < 766) { w.doors.n4 = 0.9; w.win.n4 = f > 750; }
  if (f >= 766 && f < 811) { for (const k of ['n0', 'n1', 'n3', 'n4', 'n6']) w.win[k] = true; w.win.n2 = f > 778; w.win.n5 = f > 800; w.doors.n2 = 0.9; w.doors.n5 = 0.9; }
  if (f >= 811 && f < 991) { for (const k of NS) w.win[k] = true; w.doors.n3 = f < 936 ? doorOpen(f, 890, 900) * 0.9 : 0.9; }
  if (f >= 991 && f < 1193) { for (const k of NS) w.win[k] = true; }
  return w;
}

// ================= grade
export function gradeAt(fn) { const f = OLD(fn);
  if (f >= 1054 && f < 1192) { const k = ss(1054, 1090, f) * (1 - ss(1170, 1192, f)); return { cardTint: '#fff4e2', light: 1 + 0.08 * k, filter: `saturate(${1 + 0.08 * k}) sepia(${0.08 * k})` }; }
  return { cardTint: '#fff6ea' };
}
const FL = [NEW(811)];
export const FLASH = (f) => { let v = 0; for (const c of FL) { const d = f - c; if (d >= -2 && d < 6) v = Math.max(v, d < 0 ? 0.5 : 0.8 * (1 - d / 6)); } return v; };
const W = (f0, f1, text, o = {}) => ({ f0, f1, text, ...o });
export const CAPS = [W(0, 69, 'hidden'), W(96, 135, 'yes'), W(153, 178, 'one job'), W(183, 260, 'giant signs'), W(262, 308, 'his boss'), W(311, 333, 'knock'), W(336, 370, 'the sign'), W(374, 398, 'slam'), W(399, 421, 'slam'), W(422, 446, 'slam'), W(448, 507, '1 in 6'), W(561, 606, 'tiny'), W(627, 675, '3 inches'), W(720, 765, 'safe driver'), W(768, 808, 'window'), W(812, 852, 'a sticker?'), W(888, 933, 'billboards'), W(937, 970, 'stamps'), W(974, 1010, 'easy yes'), W(1013, 1062, 'safe driving'), W(1068, 1134, 'two weeks later'), W(1167, 1204, 'his doors'), W(1215, 1278, 'same sign'), W(1286, 1350, '3 out of 4'), W(1398, 1458, 'little sign'), W(1482, 1509, 'himself'), W(1510, 1569, 'that kind of guy'), W(1590, 1626, 'yes'), W(1634, 1695, 'whole street'), W(1737, 1768, 'proud')];
