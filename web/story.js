// Story timing for "The Waitress Who Always Turned Back" (1989 frames @30). Word frames from work/words_asr.json.
import { TABLES, JAR } from './set.js';
export const N = 1992;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const s5 = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const back = (t) => { const c = 1.9; t = cl(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };

// ================= camera: one shot = one continuous Catmull-Rom move through keys [frame, pos, tgt, fov, range?]
// (keys are eased in time between neighbours by default so every move starts and lands softly; 'lin' keeps constant speed)
const SH = [
  { f0: -99, keys: [ // S1 hook: she walks AWAY toward us, stops, turns back to table six with one more chocolate
    [0, [-2.05, 1.02, 5.35], [-3.15, 1.12, 2.55], 40], [40, [-1.95, 1.0, 5.75], [-2.85, 1.1, 3.0], 41], [64, [-1.98, 1.02, 5.85], [-2.78, 1.12, 3.1], 41],
    [96, [-2.25, 1.12, 5.2], [-3.3, 1.1, 2.4], 40], [124, [-2.95, 1.26, 3.55], [-4.05, 1.12, 1.0], 38], [146, [-3.05, 1.3, 3.25], [-4.15, 1.12, 0.75], 37]] },
  { f0: 147, keys: [ // S2 crane up and back into a high wide of the busy room, then swoop down onto the two empty tip jars
    [147, [-3.05, 1.3, 3.25], [-4.15, 1.12, 0.75], 37], [190, [-2.0, 2.6, 5.2], [-1.2, 0.9, -0.5], 46], [232, [0.2, 3.35, 5.6], [0.6, 0.6, -2.0], 50],
    [262, [2.2, 2.6, 0.2], [3.0, 1.0, -5.5], 44], [292, [3.0, 1.45, -4.3], [3.15, 1.18, -6.3], 36], [317, [3.08, 1.38, -4.55], [3.15, 1.2, -6.3], 34]] },
  { f0: 318, cut: true, keys: [ // S3 whip right to him: he walks to his table, drops two chocolates each, "Two!"
    [318, [3.6, 1.35, -3.6], [4.7, 1.2, -1.2], 40], [340, [3.5, 1.2, 4.2], [4.9, 1.1, 0.6], 40], [372, [3.8, 1.12, 4.0], [5.2, 1.05, 1.0], 38],
    [410, [4.25, 1.08, 3.45], [5.5, 0.98, 1.05], 36], [440, [4.4, 1.24, 3.0], [5.0, 1.38, 1.85], 34], [456, [4.45, 1.26, 2.92], [5.02, 1.4, 1.86], 33]] },
  { f0: 457, cut: true, keys: [ // S4 whip back left: she gives one. Insert: just one.
    [457, [-1.0, 1.3, -0.5], [-2.3, 1.15, -2.9], 38], [478, [-1.3, 1.22, -0.9], [-2.5, 1.1, -3.1], 37], [490, [-2.25, 0.98, -2.6], [-2.8, 0.8, -3.55], 32], [512, [-2.38, 0.95, -2.75], [-2.82, 0.8, -3.6], 30]] },
  { f0: 513, cut: true, keys: [ // S5 at the counter: he laughs, she doubts
    [513, [3.15, 1.5, -2.9], [3.0, 1.3, -5.9], 42], [560, [3.1, 1.45, -3.3], [3.0, 1.32, -5.9], 40], [606, [3.0, 1.42, -3.7], [2.8, 1.35, -5.9], 38]] },
  { f0: 607, cut: true, keys: [ // S6 a week of nights: calendar flips, his jar fills, second jar, hers "on a diet"
    [607, [3.0, 1.62, -4.25], [3.0, 1.55, -6.6], 42], [700, [2.85, 1.5, -4.45], [2.75, 1.4, -6.5], 40], [722, [3.45, 1.3, -5.2], [3.72, 1.25, -6.35], 34], [762, [3.62, 1.24, -5.5], [3.75, 1.22, -6.35], 30]] },
  { f0: 766, cut: true, keys: [ // S7 the move: one chocolate, walks toward the kitchen, stops halfway, turns, comes back, gives another
    [766, [-2.2, 1.28, 4.3], [-3.9, 1.15, 1.35], 40], [812, [-2.55, 1.24, 3.75], [-4.0, 1.12, 1.25], 39], [846, [-1.85, 1.15, 3.1], [-3.4, 1.1, 0.7], 41],
    [880, [-0.55, 1.05, 1.2], [-2.35, 1.1, -1.0], 42], [912, [-0.45, 1.05, 0.3], [-2.25, 1.12, -1.75], 40], [940, [-0.5, 1.08, 0.5], [-2.3, 1.12, -1.55], 40],
    [966, [-1.75, 1.2, 3.2], [-3.55, 1.12, 1.05], 40], [1008, [-3.05, 1.32, 3.1], [-4.2, 1.15, 0.7], 37]] },
  { f0: 1012, cut: true, keys: [ // S8 same chocolates, same food, same tables: slide between her table and his
    [1012, [-2.65, 2.05, -1.9], [-2.6, 0.8, -3.4], 40], [1050, [2.35, 2.05, -1.4], [2.4, 0.8, -2.9], 40], [1058, [2.15, 0.98, -2.2], [2.4, 0.82, -3.0], 34],
    [1080, [-2.4, 0.98, -2.7], [-2.6, 0.82, -3.5], 34], [1110, [0.0, 3.4, -0.4], [0.0, 0.5, -3.1], 52]] },
  { f0: 1111, cut: true, keys: [ // S9 Friday: calendar, then her jar overflowing; end of the month: pull back to both of them
    [1111, [3.2, 2.15, -5.4], [3.15, 2.2, -6.9], 36], [1138, [3.55, 1.45, -5.1], [3.72, 1.25, -6.35], 36], [1172, [3.5, 1.42, -4.85], [3.7, 1.25, -6.35], 38],
    [1215, [3.1, 1.6, -3.3], [3.0, 1.45, -6.2], 44], [1257, [3.0, 1.62, -2.9], [3.0, 1.5, -6.2], 46]] },
  { f0: 1258, cut: true, keys: [ // S10 more chocolate, three each, fancy ones, nothing works
    [1258, [2.3, 1.3, -0.25], [2.4, 1.0, -2.9], 40], [1300, [2.1, 1.12, -1.05], [2.4, 0.9, -3.0], 36], [1322, [2.6, 1.2, -0.9], [2.4, 1.0, -3.0], 38],
    [1346, [3.1, 1.35, -0.6], [2.2, 1.2, -2.6], 40], [1372, [3.25, 1.38, -0.4], [2.1, 1.25, -2.5], 38]] },
  { f0: 1373, cut: true, keys: [ // S11 "You see": high slow move over rows of identical two-chocolate tables, then down into table six
    [1373, [3.8, 3.3, 3.8], [3.4, 0.6, -0.6], 46], [1440, [5.2, 3.0, -0.4], [4.0, 0.6, -2.8], 46], [1505, [-1.0, 3.2, 3.6], [-3.4, 0.6, 0.8], 46],
    [1560, [-2.5, 1.55, 3.6], [-3.9, 1.1, 1.0], 40], [1625, [-3.25, 1.3, 2.85], [-4.2, 1.15, 0.8], 36]] },
  { f0: 1626, cut: true, keys: [ // S12 owing a favor; the tip line
    [1626, [-3.6, 1.28, 2.6], [-4.45, 1.18, 0.65], 34], [1668, [-3.7, 1.26, 2.45], [-4.45, 1.16, 0.65], 33], [1676, [-4.12, 1.45, 1.66], [-4.14, 0.79, 1.47], 32], [1738, [-4.13, 1.32, 1.6], [-4.14, 0.79, 1.47], 28]] },
  { f0: 1740, cut: true, keys: [ // S13 scientists: over the observer's shoulder to her move, then her jar wins
    [1740, [-7.6, 1.45, 5.2], [-5.0, 1.1, 1.6], 40], [1800, [-7.0, 1.55, 5.4], [-4.3, 1.1, 1.4], 42], [1826, [3.4, 1.45, -5.0], [3.75, 1.3, -6.35], 34], [1866, [3.58, 1.36, -5.4], [3.75, 1.32, -6.35], 30]] },
  { f0: 1868, cut: true, keys: [ // S14 his last night: mirror of the hook
    [1868, [3.95, 1.02, 5.35], [2.85, 1.12, 2.55], 40], [1915, [4.05, 1.0, 5.75], [3.15, 1.1, 3.0], 41], [1945, [4.02, 1.02, 5.85], [3.22, 1.12, 3.1], 41], [1992, [3.9, 1.08, 5.45], [2.9, 1.12, 2.6], 40]] },
];
SH.forEach((s, i) => { s.i = i; s.f1 = i < SH.length - 1 ? SH[i + 1].f0 : 99999; });
export const SHOTS = SH;
export function camAt(f) {
  const s = SH.findLast((q) => f >= q.f0) || SH[0], K = s.keys;
  let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], A = K[Math.max(0, i - 1)], B = K[Math.min(K.length - 1, i + 2)];
  let t = b[0] === a[0] ? 0 : cl((f - a[0]) / (b[0] - a[0])); t = s5(t) * 0.6 + t * 0.4; // soft but never fully stopping
  const P = [0, 1, 2].map((q) => cr(A[1][q], a[1][q], b[1][q], B[1][q], t)), G = [0, 1, 2].map((q) => cr(A[2][q], a[2][q], b[2][q], B[2][q], t));
  P[0] += Math.sin(f / 37) * 0.008; P[1] += Math.sin(f / 51 + 1) * 0.006; G[0] += Math.sin(f / 43 + 2) * 0.006;
  const fov = lerp(a[3], b[3], t);
  return { pos: P, tgt: G, fov, roll: Math.sin(f / 70) * 0.008 + (s.roll ? s.roll(f) : 0), cut: s.i, range: a[4] };
}

// ================= walking: waypoints [frame, x, z]; phase integrates distance so planted feet never slide
const HALF = 0.19, SF = 0.6;
function mkPath(pts) { const f0 = pts[0][0], f1 = pts[pts.length - 1][0]; const X = [], Z = [], PH = [], V = [];
  const pos = (f) => { if (f <= pts[0][0]) return [pts[0][1], pts[0][2]]; for (let i = 0; i < pts.length - 1; i++) { const [fa, xa, za] = pts[i], [fb, xb, zb] = pts[i + 1]; if (f <= fb) { const u = s5(cl((f - fa) / (fb - fa))); return [lerp(xa, xb, u), lerp(za, zb, u)]; } } const L = pts[pts.length - 1]; return [L[1], L[2]]; };
  let ph = 0, px = pos(f0 - 1);
  for (let f = f0 - 1; f <= f1 + 1; f++) { const p = pos(f); const d = Math.hypot(p[0] - px[0], p[1] - px[1]); const v = d * 30; const hm = HALF * cl(v / 0.7, 0.35, 1); ph += d / (2 * hm / SF); X.push(p[0]); Z.push(p[1]); PH.push(ph); V.push(v); px = p; }
  return (f) => { const k = cl(Math.round(f) - (f0 - 1), 0, X.length - 1), k2 = cl(k + 3, 0, X.length - 1), k0 = cl(k - 3, 0, X.length - 1);
    return { x: X[k], z: Z[k], ph: PH[k] % 1, v: V[k], dir: [X[k2] - X[k0], Z[k2] - Z[k0]] }; }; }
const blink = (f, s) => ((f + s * 29 + 31) % (83 + s * 7)) < 3;
function walker(id, who, path, f, opts = {}) { const p = path(f); const moving = p.v > 0.12;
  const o = { who, expr: blink(f, opts.seed || 1) ? 'blink' : (opts.expr || 'neutral'), ...(opts.o || {}) };
  let face = opts.face; if (moving && !opts.keepFace) { const L = Math.hypot(...p.dir) || 1; face = [p.x + p.dir[0] / L, p.z + p.dir[1] / L]; }
  if (moving) { const hm = HALF * cl(p.v / 0.7, 0.35, 1); Object.assign(o, { legs: 'walk2', ph: p.ph, halfM: hm, liftPx: 30, lean: 6, bob: Math.round(Math.cos(p.ph * Math.PI * 4 - 0.9) * -3.5), tilt: (o.tilt || 0) + Math.sin(p.ph * Math.PI * 2) * 0.03 });
    if (!o.L && !o.R) { o.Af = 'swing'; o.Ab = 'swing'; } o.armA = Math.sin(p.ph * Math.PI * 2 + 0.35) * 0.9 * cl(p.v / 0.7, 0.3, 1); if (o.L || o.R) { o.L = o.L || 'swing'; o.R = o.R || 'swing'; } }
  else { o.legs = 'stand'; const br = Math.sin(f / 22 + (opts.seed || 1)); o.bob = (o.bob || 0) + Math.round(br * 1.5); }
  return { id, x: p.x, z: p.z, k: 1, face: face || [p.x, p.z + 1], o, hero: true, turn: opts.turn, sh: opts.sh }; }
// seated diner behind a table, facing the room
const DINERS = { t6: ['d2', 'd3'], h2: ['walt', 'd4'], h3: ['d1', 'd6'], h4: ['d5', 'glasses'], m1: ['stache', 'benny'], r1: ['benny', 'glasses'], r2: ['walt', 'd1'], r3: ['alan', 'd4'], r4: ['d5', 'd2'], r5: ['stache', 'd3'], r6: ['d6', 'alan'] };
function diners(f, C, ov = {}) { for (const [tk, list] of Object.entries(DINERS)) { const [x, z] = TABLES[tk]; list.forEach((who, j) => { const id = tk + j, seed = tk.charCodeAt(0) + j * 5 + tk.charCodeAt(1);
    const o0 = ov[tk]?.[j] || ov[tk]?.all || {}; if (o0.hide) return;
    const talk = Math.sin(f / 9 + seed) > 0.6 && !o0.expr; const look = Math.sin(f / 61 + seed * 0.7) * 0.9;
    const o = { who, sit: true, legsVisible: false, seat: 236, expr: blink(f, seed % 9 + 1) ? 'blink' : (o0.expr || (talk ? 'happy' : 'neutral')), look: o0.look ?? look, tilt: (o0.tilt || 0) + Math.sin(f / 33 + seed) * 0.025, bob: Math.round(Math.sin(f / 17 + seed) * 1.2), ...(o0.o || {}) };
    C[id] = { x: x + (j ? 0.25 : -0.25), z: z - 0.6, k: 0.96, face: [x + (j ? 0.25 : -0.25) + (o0.faceX ?? 0), z + 1], o, sh: 0.6 }; }); } }

// ================= paths
const T6 = TABLES.t6, R4 = TABLES.r4, H3 = TABLES.h3, R1 = TABLES.r1, R3 = TABLES.r3;
const gHook = mkPath([[-30, -3.75, 1.65], [0, -3.35, 2.25], [56, -2.55, 3.35], [86, -2.55, 3.35], [100, -2.65, 3.2], [128, -3.62, 1.92], [400, -3.62, 1.92]]);
const gRace = mkPath([[147, -3.62, 1.92], [175, -3.3, 1.5], [215, -2.4, -1.2], [262, -2.1, -2.6], [310, -2.1, -2.7]]);
const tRace = mkPath([[147, 1.0, -2.0], [190, 1.3, -0.4], [240, 3.6, 0.3], [300, 4.4, -0.6], [330, 4.45, -0.55]]);
const tSys = mkPath([[318, 4.35, -1.2], [366, 4.95, 1.78], [460, 4.95, 1.78]]);
const gOne = mkPath([[440, -1.6, -2.5], [470, -2.02, -2.75], [520, -2.02, -2.75]]);
const g7 = mkPath([[766, -3.62, 1.92], [848, -3.62, 1.92], [868, -3.3, 1.2], [906, -2.55, -1.1], [935, -2.55, -1.1], [964, -3.55, 1.85], [1010, -3.6, 1.9]]);
const gYou = mkPath([[1505, -3.62, 1.92], [1518, -3.62, 1.92], [1532, -3.1, 2.9], [1540, -3.1, 2.9], [1556, -3.62, 1.92], [1630, -3.62, 1.92]]);
const gSci = mkPath([[1740, -3.62, 1.92], [1765, -3.2, 2.85], [1778, -3.2, 2.85], [1796, -3.62, 1.92], [1830, -3.62, 1.92]]);
const tHook = mkPath([[1840, 2.35, 1.45], [1868, 2.75, 2.25], [1925, 3.45, 3.35], [1958, 3.45, 3.35], [1972, 3.38, 3.18], [1999, 3.2, 2.85]]);

export function castAt(f) {
  const C = {};
  const add = (a) => { C[a.id] = a; };
  // ---------- S1 hook
  if (f < 147) { diners(f, C, { t6: { all: f > 112 ? { expr: f > 120 ? 'delight' : 'curious', look: 0.6 } : { look: 0.5 } } });
    const tn = f < 82 ? 0 : f < 95 ? s5((f - 82) / 13) : 1;
    const g = walker('gina', 'gina', gHook, f, { seed: 3, expr: f < 60 ? 'neutral' : f < 82 ? 'curious' : 'determined', face: tn < 0.5 ? [-1.5, 5] : T6, keepFace: f > 82 && f < 100, turn: f >= 82 && f < 95 ? tn : null,
      o: { L: 'basket', basketL: true, R: f >= 105 ? (f < 112 ? 'offer' : 'raise') : f > 62 && f < 82 ? 'hang' : undefined, chocR: f >= 100 ? 1 : 0, tilt: f > 60 && f < 80 ? -0.08 : 0 } });
    if (f >= 82 && f < 100) { g.face = [-3.6, 1.9]; g.turn = 1 - tn; if (tn >= 1) g.turn = null; }
    add(g);
    add({ id: 'tony', x: 2.05, z: -0.1, k: 1, face: [-3.6, 2.0], hero: true, o: { who: 'tony', expr: blink(f, 4) ? 'blink' : 'smug', L: 'hip', R: 'hang', bob: Math.round(Math.sin(f / 20) * 1.5) } });
    return C; }
  // ---------- S2 race (both servers zip around)
  if (f < 318) { diners(f, C);
    const g = walker('gina', 'gina', gRace, f, { seed: 3, expr: 'determined', o: { L: 'basket', basketL: true } }); add(g);
    const t = walker('tony', 'tony', tRace, f, { seed: 4, expr: 'smug', o: { R: 'offer', checkR: true } }); add(t);
    return C; }
  // ---------- S3 his system
  if (f < 457) { diners(f, C, { r4: { all: { expr: f > 400 ? 'neutral' : undefined, look: -0.4 } } });
    const t = walker('tony', 'tony', tSys, f, { seed: 4, expr: f > 440 ? 'smug' : 'determined', face: [R4[0], R4[1] - 0.5],
      o: f < 370 ? { R: 'offer', checkR: true } : f < 400 ? { R: 'drop', checkR: f < 388, L: 'offer', chocL: 2 } : f < 438 ? { R: 'drop', chocR: 2, L: 'hip' } : { R: 'two', L: 'hip', tilt: 0.06 } });
    if (f >= 440) t.face = [4.3, 3.2];
    add(t); return C; }
  // ---------- S4 she gives one
  if (f < 513) { diners(f, C, { h3: { all: { expr: f > 476 ? 'happy' : 'curious', look: 0.4 } } });
    add(walker('gina', 'gina', gOne, f, { seed: 3, expr: 'happy', face: [H3[0], H3[1] - 0.4], o: { L: 'basket', basketL: true, R: f > 466 && f < 490 ? 'offer' : 'hang', chocR: f > 466 && f < 482 ? 1 : 0 } }));
    return C; }
  // ---------- S5 counter: he laughs
  if (f < 607) { const laugh = f < 556; add({ id: 'tony', x: 2.25, z: -5.55, k: 1, face: [3.8, -5.4], hero: true, o: { who: 'tony', expr: laugh ? 'laugh' : 'smug', R: laugh ? 'belly' : 'point', L: laugh ? 'hip' : 'hip', tilt: laugh ? Math.sin(f / 3) * 0.07 : 0.04, bob: laugh ? Math.round(Math.abs(Math.sin(f / 3)) * -6) : 0, look: 1 } });
    add({ id: 'gina', x: 3.85, z: -5.45, k: 1, face: [2.2, -5.6], hero: true, o: { who: 'gina', expr: blink(f, 3) ? 'blink' : 'unsure', L: 'basket', basketL: true, look: 1, bob: Math.round(Math.sin(f / 20) * 1.5) } });
    return C; }
  // ---------- S6 week montage: the two of them zip past in time-lapse
  if (f < 766) { const q = (f - 607) % 40; if (f < 715) { const u = q / 40; add({ id: 'gina', x: lerp(5.6, 0.6, u), z: -5.0, k: 1, face: [0, -5.0], hero: true, o: { who: 'gina', expr: 'determined', legs: 'walk2', ph: (u * 6) % 1, halfM: 0.2, Af: 'swing', Ab: 'swing', armA: Math.sin(u * 12 * Math.PI) * 0.9, liftPx: 30 } }); }
    return C; }
  // ---------- S7 the move
  if (f < 1012) { const happy = f > 975; diners(f, C, { t6: { all: { expr: happy ? 'delight' : f > 820 ? 'happy' : 'neutral', look: f > 848 && f < 960 ? 0.7 : 0.4 } } });
    const tn = f < 920 ? 0 : f < 935 ? s5((f - 920) / 15) : 1;
    const g = walker('gina', 'gina', g7, f, { seed: 3, expr: f < 812 ? (f > 785 ? 'determined' : 'neutral') : f < 900 ? 'neutral' : f < 960 ? 'determined' : 'happy', face: f < 900 ? T6 : T6,
      o: { L: 'basket', basketL: true, R: (f > 814 && f < 846) || f > 965 ? 'offer' : f > 940 && f < 966 ? 'raise' : undefined, chocR: (f > 814 && f < 832) || f > 940 && f < 985 ? 1 : 0 } });
    if (f >= 920 && f < 935) { g.face = [-3.6, 1.9]; g.turn = 1 - tn; }
    add(g);
    add({ id: 'tony', x: 1.4, z: -0.6, k: 1, face: [-3, 0], hero: true, o: { who: 'tony', expr: f > 960 ? 'unsure' : 'smug', L: 'hip', R: 'hang', look: 1 } });
    return C; }
  // ---------- S8 same chocolates / food / tables
  if (f < 1111) { diners(f, C, { h3: { all: { expr: 'happy' } }, r1: { all: { expr: 'neutral' } } }); return C; }
  // ---------- S9 Friday + end of month
  if (f < 1258) { const late = f > 1175;
    add({ id: 'gina', x: 4.45, z: -5.5, k: 1, face: [3.7, -6.3], hero: true, o: { who: 'gina', expr: blink(f, 3) ? 'blink' : (late ? 'happy' : 'delight'), L: 'basket', basketL: true, R: late ? 'hip' : 'up', look: -0.6, bob: Math.round(Math.sin(f / 6) * 2) } });
    add({ id: 'tony', x: 1.7, z: -5.45, k: 1, face: [2.5, -6.3], hero: true, o: { who: 'tony', expr: blink(f, 4) ? 'blink' : 'sad', L: 'hang', R: 'hang', tilt: -0.08, look: 0.5 } });
    return C; }
  // ---------- S10 more chocolate
  if (f < 1373) { const bored = f > 1300; diners(f, C, { r1: { all: { expr: f > 1345 ? 'bored' : bored ? 'unsure' : 'neutral', look: 0.6 } } });
    add({ id: 'tony', x: 3.0, z: -2.35, k: 1, face: [R1[0], R1[1] - 0.5], hero: true, o: { who: 'tony', expr: f > 1345 ? 'sad' : 'determined', R: f > 1294 && f < 1318 ? 'drop' : f > 1318 && f < 1345 ? 'offer' : 'hang', chocR: f > 1294 && f < 1310 ? 3 : 0, fancyR: f > 1318 && f < 1345, L: f > 1345 ? 'hang' : 'hip', tilt: f > 1345 ? -0.1 : 0, bob: f > 1345 ? 6 : 0 } });
    return C; }
  // ---------- S11 You see
  if (f < 1626) { const heart = f > 1561; diners(f, C, { t6: { all: { expr: heart ? 'delight' : f > 1545 ? 'happy' : 'neutral', o: heart ? { R: 'heart' } : {} } }, r1: { all: { expr: 'bored' } }, r2: { all: { expr: 'bored' } }, r3: { all: { expr: 'bored' } }, r4: { all: { expr: 'bored' } }, r5: { all: { expr: 'bored' } }, r6: { all: { expr: 'bored' } } });
    const g = walker('gina', 'gina', gYou, f, { seed: 3, expr: 'happy', face: T6, o: { L: 'basket', basketL: true, R: f > 1556 ? 'offer' : undefined, chocR: f > 1546 && f < 1575 ? 1 : 0 } }); add(g);
    return C; }
  // ---------- S12 the favor / tip line
  if (f < 1740) { diners(f, C, { t6: { 0: { expr: f < 1668 ? 'unsure' : 'determined', look: 0.3, o: { R: 'pen', wj: Math.round(Math.sin(f) * 6) } }, 1: { expr: 'happy', look: -0.8 } } }); return C; }
  // ---------- S13 scientists
  if (f < 1868) { diners(f, C, { t6: { all: { expr: f > 1790 ? 'delight' : 'happy' } } });
    add({ id: 'doc', x: -7.2, z: 3.95, k: 1, face: [-4, 1.5], hero: true, o: { who: 'doc', sit: true, legsVisible: false, seat: 236, expr: blink(f, 6) ? 'blink' : 'curious', L: 'clip', R: 'writeF', clipboard: true, pencil: true, wj: Math.round(Math.sin(f / 2) * 8), look: 1 } });
    if (f < 1820) add(walker('gina', 'gina', gSci, f, { seed: 3, expr: 'happy', face: T6, o: { L: 'basket', basketL: true, R: f > 1792 ? 'offer' : undefined, chocR: f > 1785 && f < 1805 ? 1 : 0 } }));
    else add({ id: 'gina', x: 4.45, z: -5.6, k: 1, face: [3.7, -6.3], hero: true, o: { who: 'gina', expr: blink(f, 3) ? 'blink' : 'delight', L: 'basket', basketL: true, R: 'hip', look: -0.7 } });
    return C; }
  // ---------- S14 his last night (mirror of the hook)
  diners(f, C, { r3: { all: f > 1966 ? { expr: 'curious', look: -0.4 } : { look: -0.3 } } });
  { const tn = f < 1962 ? 0 : f < 1976 ? s5((f - 1962) / 14) : 1;
    const t = walker('tony', 'tony', tHook, f, { seed: 4, expr: f < 1938 ? 'neutral' : f < 1962 ? 'curious' : 'determined', face: tn < 0.5 ? [5, 6] : R3, keepFace: f > 1962,
      o: { R: f > 1966 ? 'raise' : undefined, chocR: f > 1966 ? 1 : 0, L: f > 1940 ? 'hip' : undefined } });
    if (f >= 1962 && f < 1976) { t.face = [R3[0], R3[1]]; t.turn = 1 - tn; }
    add(t); }
  return C;
}

// ================= world state
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
export function worldAt(f) {
  const w = { choc: {}, checks: {}, jars: { his: 0, his2: 0, hers: 0.02 }, jarScale: { his2: 0 }, jarThin: {}, jarWob: {}, day: 'MON', flip: 0, spill: 0, fancy: 0, door: 0, slip: -1 };
  // place settings: hers get one (and a second after the comeback), his get two
  const base = (hersN) => { for (const k of ['t6', 'h2', 'h3', 'h4', 'm1']) w.choc[k] = hersN; for (const k of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6']) w.choc[k] = 2; };
  if (f < 147) { base(1); w.choc.t6 = f > 118 ? 2 : 1; w.choc.r4 = 2; w.jars = { his: 0.3, his2: 0, hers: 0.25 }; return w; }
  if (f < 318) { base(0); w.choc.r4 = 0; w.choc.h3 = 0; w.jars = { his: 0.02, his2: 0, hers: 0.02 }; w.door = Math.max(0, Math.sin((f - 200) / 18)) * (f > 200 && f < 260 ? 1 : 0); return w; }
  if (f < 457) { base(0); w.choc.r4 = f > 405 ? 2 : f > 398 ? 1 : 0; w.checks.r4 = f > 386; w.choc.h3 = 0; return w; }
  if (f < 513) { base(0); w.choc.h3 = f > 470 ? 1 : 0; return w; }
  if (f < 607) { w.jars = { his: 0.12, his2: 0, hers: 0.06 }; return w; }
  if (f < 766) { const d = cl(Math.floor((f - 612) / 13), 0, 6); w.day = DAYS[d]; w.flip = f < 700 ? ((f - 612) % 13) / 13 : 0; if (f >= 700) w.day = 'SUN';
    w.jars.his = cl(ss(612, 688, f), 0, 1) * 1.0; w.jarScale.his2 = back((f - 690) / 12) * (f >= 690 ? 1 : 0); w.jars.his2 = ss(700, 745, f) * 0.55;
    w.jars.hers = 0.02; w.jarThin.hers = f < 740 ? 1 : lerp(1, 0.52, back((f - 740) / 10)); w.jarWob.hers = f > 740 ? Math.sin((f - 740) / 2.2) * 0.05 * Math.exp(-(f - 740) / 12) : 0; w.clock = (f - 607) / 20; return w; }
  if (f < 1012) { base(1); w.choc.t6 = f > 818 ? (f > 975 ? 2 : 1) : 0; w.door = f > 900 && f < 930 ? 0.25 * Math.sin((f - 900) / 30 * Math.PI) : 0; return w; }
  if (f < 1111) { base(2); w.choc.h3 = 2; w.choc.r1 = 2; return w; }
  if (f < 1258) { const monthDay = f < 1175 ? null : 5 + Math.floor((f - 1175) / 3.2); w.day = monthDay ? String(Math.min(31, monthDay)) : 'FRI'; w.ring = f < 1175 && f > 1124; w.flip = monthDay && monthDay < 31 ? ((f - 1175) % 3.2) / 3.2 : 0;
    w.jars = { his: 0.45, his2: 0.15, hers: Math.min(1.02, 0.3 + ss(1128, 1150, f)) }; w.jarScale.his2 = 1; w.spill = f < 1140 ? 0 : Math.min(40, (f - 1140) * 0.9); return w; }
  if (f < 1373) { base(2); w.choc.r1 = f > 1300 ? 3 : 2; w.fancy = f > 1320 ? back((f - 1320) / 8) : 0; return w; }
  if (f < 1626) { base(2); w.choc.t6 = f > 1548 ? 2 : 1; w.spot = f > 1505 ? { x: TABLES.t6[0], z: TABLES.t6[1], i: 26 * ss(1505, 1560, f) } : null; return w; }
  if (f < 1740) { base(2); w.choc.t6 = 2; w.slip = f < 1676 ? -1 : ss(1688, 1730, f); w.checks.t6 = f < 1676; return w; }
  if (f < 1868) { base(2); w.choc.t6 = f > 1790 ? 2 : 1; w.jars = { his: 0.4, his2: 0.15, hers: 1.02 }; w.jarScale.his2 = 1; w.spill = 40; return w; }
  base(1); w.choc.r3 = f > 1972 ? 3 : 2; return w;
}

// ================= grade: warm night interior; the explanation dims the room and lifts a warm spot on table six
export function gradeAt(f) {
  if (f >= 1373 && f < 1626) { const dim = ss(1373, 1400, f) * (1 - ss(1600, 1626, f)); return { light: 1 - 0.55 * dim, prac: 1 - 0.4 * dim, winK: 1 + dim, cardTint: dim > 0.5 && !(f > 1540) ? '#d8dcf0' : '#fff1e2', filter: `saturate(${1 - 0.15 * dim})` }; }
  if (f >= 607 && f < 766) return { cardTint: '#fff1e2', filter: 'saturate(1.05)' };
  return { cardTint: '#fff1e2' };
}
// time jumps get a soft white flash
const FL = [607, 766, 1111, 1373, 1868];
export const FLASH = (f) => { let v = 0; for (const c of FL) { const d = f - c; if (d >= -2 && d < 6) v = Math.max(v, d < 0 ? 0.5 : 0.8 * (1 - d / 6)); } return v; };
// small one-word captions (Rick-style)
const W = (f0, f1, text, o = {}) => ({ f0, f1, text, ...o });
export const CAPS = [W(0, 56, 'table six'), W(58, 80, 'stops'), W(82, 106, 'turns back'), W(107, 145, 'one more'), W(281, 316, 'tip jar'), W(318, 368, 'system'), W(441, 456, 'two!'), W(461, 490, 'one'), W(493, 511, 'just one'),
  W(517, 557, 'one chocolate?'), W(610, 642, 'a week'), W(699, 720, 'second jar'), W(743, 762, 'diet'), W(768, 812, 'strange'), W(896, 922, 'stops'), W(923, 940, 'turns'), W(941, 962, 'comes back'), W(980, 1008, 'another one'),
  W(1016, 1054, 'same'), W(1058, 1079, 'same food'), W(1082, 1108, 'same tables'), W(1122, 1172, 'friday'), W(1193, 1254, 'every night'), W(1298, 1318, 'three'), W(1322, 1342, 'fancy'), W(1347, 1370, 'nothing'),
  W(1450, 1468, 'the rule'), W(1599, 1622, 'just for them'), W(1645, 1668, 'owing'), W(1680, 1702, 'pay it back'), W(1715, 1738, 'tip line'), W(1753, 1800, 'scientists'), W(1832, 1866, 'won'), W(1938, 1960, 'stops'), W(1962, 1992, 'turns back')];
