// The Door Swap — story: shots, cameras, cast, door, grade. Pure functions of frame f (30 fps).
export { CAPS } from './caps.js';
export const N = 1080;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lv = (A, B, t) => A.map((v, i) => lerp(v, B[i], t));

export const SHOTS = [
  { id: 'hook', f0: 0, f1: 112 }, { id: 'notice', f0: 112, f1: 150 }, { id: 'y1998', f0: 150, f1: 333 }, { id: 'door', f0: 333, f1: 450 }, { id: 'swap', f0: 450, f1: 572 },
  { id: 'diff', f0: 572, f1: 660 }, { id: 'passed', f0: 660, f1: 790 }, { id: 'brain', f0: 790, f1: 922 }, { id: 'end', f0: 922, f1: 1080 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];

// stage marks (x, z): pedestrian, asker spot; door travels along x at z=0, carriers walk behind it at z=-0.3
// story coords u: the door travels +u; world x = -u (door moves screen-left to right in the hook camera)
export const PED = [-0.35, 0.62], ASK = [0, -0.8], CZ = -0.3;
// door x for each frame
export function doorX(f) { const id = shotAt(f).id;
  if (id === 'hook') return 0.12 + f * 0.0085;            // slow-motion swap (frame 0 = mid swap)
  if (id === 'door') return lerp(-2.7, -0.3, ss(333, 448, f) * 0.3 + (f - 333) / 115 * 0.7);
  if (id === 'swap') return lerp(-0.55, 1.35, (f - 450) / 122);
  if (id === 'diff') return 1.55 + (f - 572) * 0.03;
  if (id === 'end') return f < 1061 ? 99 : 0.12 - 0.0085 * (1080 - f); // behind the lens-wipe the hook's swap is already running: frame 1079 flows into frame 0
  return 99; }

// ---------- cameras: [frame, pos, tgt, fov]
const HOOK0 = [[3.6, 3.0, -2.6], [0.15, 1.3, -0.05], 54];
const BOBF = [[-1.5, 1.55, 1.4], [0.0, 1.5, -0.8], 46];
// camera segments: within a segment the camera never stops (Catmull-Rom through the keys, constant time); cuts only between segments
const SEG = [
  [0, 112, [[0, ...HOOK0], [56, [3.0, 2.75, -3.1], [0.15, 1.3, -0.08], 53], [112, [2.3, 2.5, -3.5], [0.15, 1.3, -0.1], 52]]],
  [112, 150, [[112, [2.4, 1.5, -3.9], [0.1, 1.45, 0.1], 48], [150, [1.6, 1.55, -3.0], [0.1, 1.5, 0.2], 44]]],
  [150, 333, [[150, [14.0, 7.0, 1.5], [-1.0, 0.8, -1.5], 56], [215, [6.5, 2.4, 1.7], [-0.4, 1.0, -0.6], 55], [275, [3.2, 1.45, 4.0], [0.0, 1.3, -0.3], 54], [333, [3.4, 1.55, 2.9], [0.05, 1.35, -0.2], 52]]],
  [333, 450, [[333, [5.2, 1.7, 2.3], [2.4, 1.3, 0.0], 50], [390, [4.2, 1.6, 2.1], [1.4, 1.35, -0.1], 52], [450, [2.6, 1.6, 2.4], [0.3, 1.35, -0.2], 54]]],
  [450, 572, [[450, [4.2, 2.6, -1.9], [0.1, 1.3, -0.25], 50], [510, [3.5, 2.5, -2.6], [0.12, 1.3, -0.28], 49], [572, [2.6, 2.3, -3.2], [0.15, 1.3, -0.3], 48]]],
  [572, 660, [[572, ...BOBF], [610, [-1.7, 1.6, 1.9], [0.0, 1.45, -0.8], 47], [660, [-0.9, 1.5, 3.6], [0.15, 1.35, -0.1], 54]]],
  [660, 790, [[660, [2.4, 1.5, -3.9], [0.12, 1.4, -0.05], 46], [725, [1.5, 1.6, -3.6], [0.1, 1.45, 0.0], 46], [790, [0.8, 1.7, -3.3], [0.15, 1.45, 0.05], 45]]],
  [790, 922, [[790, [0.55, 1.5, -2.7], [0.38, 1.7, 0.6], 48], [856, [0.75, 1.7, -2.35], [0.38, 1.8, 0.6], 47], [922, [0.4, 1.9, -2.15], [0.38, 1.85, 0.6], 47]]],
  [922, 1007, [[922, [3.6, 1.2, 3.0], [0.1, 1.35, -0.2], 54], [965, [3.0, 1.35, 2.5], [0.1, 1.35, -0.2], 52], [1007, [2.6, 1.45, 2.2], [0.1, 1.35, -0.2], 50]]],
  [1007, 1080, [[1007, ...BOBF], [1035, [-1.6, 1.6, 1.25], [0.0, 1.5, -0.8], 45], [1061, [-1.5, 1.6, 1.1], [0.0, 1.5, -0.8], 45]]],
];
const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
function along(K, f) { let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1] || a; const t = b[0] === a[0] ? 0 : cl((f - a[0]) / (b[0] - a[0]));
  const A = K[i - 1] || a, B = K[i + 2] || b; // end keys are mirrored so the move eases neither in nor out (continuous drift)
  const pick = (j) => [0, 1, 2, 3].map((q) => cr(...[A, a, b, B].map((k) => (j < 2 ? k[j + 1][q] : k[3])), t));
  const P = [0, 1, 2].map((q) => cr(A[1][q], a[1][q], b[1][q], B[1][q], t)), T = [0, 1, 2].map((q) => cr(A[2][q], a[2][q], b[2][q], B[2][q], t));
  return { pos: P, tgt: T, fov: cr(A[3], a[3], b[3], B[3], t) }; }
export function camAt(f) {
  const sh = shotAt(f), seg = SEG.find((s) => f >= s[0] && f < s[1]) || SEG[SEG.length - 1];
  let { pos, tgt, fov } = along(seg[2], f);
  if (f >= 1061) { const k = cl((f - 1061) / 18) * (2 - cl((f - 1061) / 18)); pos = HOOK0[0].slice(); tgt = HOOK0[1].slice(); fov = HOOK0[2]; const back = (1 - k) * 0.35; pos = [pos[0] - back * 0.6, pos[1] - back * 0.4, pos[2] + back * 0.8]; }
  const live = f > 2 && f < 1076 ? 1 : 0; pos[0] += Math.sin(f / 47) * 0.012 * live; pos[1] += Math.sin(f / 61 + 1) * 0.008 * live;
  return { pos, tgt, fov, roll: sh.id === 'notice' ? 0.04 * (1 - sm(112, 140, f)) : 0 };
}
export function worldAt(f) { const id = shotAt(f).id; const dx = doorX(f); return { door: dx > 50 ? 99 : -dx, wipe: f >= 1052 && f < 1072 ? lerp(-1.25, 1.25, ss(1052, 1071, f)) : null, tag: id === 'brain' ? ss(838, 852, f) : 0, tagPop: id === 'brain' ? Math.max(0, 1 - Math.abs(f - 850) / 6) * 0.12 : 0 }; }
export function gradeAt(f) { const id = shotAt(f).id;
  if (id === 'y1998') return { filter: 'sepia(0.16) saturate(1.05)', vig: 0.4 };
  if (id === 'brain') return { filter: 'saturate(1.05)', tint: 'rgba(40,30,90,0.06)' };
  return {}; }
export const FLASH = (f) => { for (const [a, n] of [[150, 6], [572, 4], [790, 4]]) if (f >= a && f < a + n) return (1 - (f - a) / n) * 0.9; return 0; };

// ---------- cast
// actor spec: { x, z, k (scale), face:[x,z] world point the body turns to, o: person opts with Af/Ab = arm on the facing side / back side }
const walkO = (f, sp = 14) => ({ legs: 'walk', ph: (f / sp) % 1, bob: Math.round(Math.abs(Math.sin(f / sp * Math.PI)) * 6) });
const talk = (f, s) => ((f + s * 7) % 16) < 8 ? 'curious' : 'neutral';
// the swap, as a function of door position d (used by the hook flash-forward and by the swap shot)
function swapCast(d, f, C) {
  C.carl = { x: d + 0.8, z: -0.06, k: 1.04, face: [d + 5, CZ], o: { who: 'carl', expr: 'neutral', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } };
  // Alan (the asker)
  if (d < -0.35) C.alan = { x: ASK[0], z: ASK[1], face: PED, o: { who: 'alan', expr: talk(f, 1), Af: 'mapR', Ab: 'mapL', map: true } };
  else if (d < 0.0) { const t = ss(-0.35, -0.02, d); C.alan = { x: 0, z: lerp(ASK[1], CZ - 0.02, t), face: [-3, CZ], o: { who: 'alan', expr: 'smug', Af: d < -0.08 ? 'reach' : 'carry', Ab: d < -0.08 ? 'hang' : 'carry', map: false, mapGive: d < -0.08, ...(t < 1 ? walkO(f, 11) : {}) } }; }
  else C.alan = { x: d - 0.3 * sm(0.6, 1.2, d), z: CZ - 0.02, face: [d + 5, CZ], o: { who: 'alan', expr: 'smug', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } };
  // Bob (the worker who takes his place)
  if (d < -0.35) C.bob = { x: d - 0.36, z: CZ, k: 0.95, face: [d + 5, CZ], o: { who: 'bob', expr: 'neutral', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } };
  else if (d < 0.0) { const t = ss(-0.35, 0.0, d); C.bob = { x: lerp(-0.71, -0.52, t), z: CZ, k: 0.95, face: [3, CZ], o: { who: 'bob', expr: d < -0.08 ? 'curious' : 'smug', Af: d < -0.08 ? 'reach' : 'mapR', Ab: d < -0.08 ? 'hang' : 'mapL', map: d >= -0.08 } }; }
  else if (d < 0.62) { const t = ss(0.0, 0.62, d); C.bob = { x: lerp(-0.52, ASK[0], t), z: lerp(CZ, ASK[1], t), k: 0.95, face: [lerp(3, PED[0], t), lerp(CZ, PED[1], t)], o: { who: 'bob', expr: 'smug', Af: 'mapR', Ab: 'mapL', map: true, ...walkO(f, 11) } }; }
  else C.bob = { x: ASK[0], z: ASK[1], k: 0.95, face: PED, o: { who: 'bob', expr: talk(f, 2), Af: 'mapR', Ab: 'mapL', map: true } };
  return C;
}
const ped = (o = {}) => ({ x: PED[0], z: PED[1], k: 0.97, face: ASK, o: { who: 'walt', expr: 'happy', Af: 'point', Ab: 'hang', ...o } });
export function castAt(f) {
  const id = shotAt(f).id, C = {}, d = doorX(f);
  if (id === 'hook') { swapCast(d, f, C); C.walt = ped({ expr: f % 30 < 16 ? 'happy' : 'neutral', Af: 'point' }); }
  else if (id === 'notice') { C.walt = ped({ expr: 'happy', Af: 'point' }); C.bob = { x: ASK[0], z: ASK[1], k: 0.95, face: PED, o: { who: 'bob', expr: 'smug', Af: 'mapR', Ab: 'mapL', map: true } }; }
  else if (id === 'y1998') { // both walk in along the sidewalk; Alan unfolds the map and asks, Walt points the way
    const wt = ss(150, 205, f), at = ss(150, 212, f);
    C.walt = wt < 1 ? { x: lerp(-1.5, PED[0], wt), z: PED[1], k: 0.97, face: [5, PED[1]], o: { who: 'walt', expr: 'neutral', ...walkO(f) } } : ped({ expr: f < 284 ? 'curious' : 'happy', Af: f < 284 ? 'hang' : 'point', look: 0 });
    C.alan = at < 1 ? { x: lerp(1.5, ASK[0], at), z: ASK[1], face: [-5, ASK[1]], o: { who: 'alan', expr: 'neutral', Af: 'mapR', Ab: 'mapL', map: f > 205, ...walkO(f, 13) } } : { x: ASK[0], z: ASK[1], face: PED, o: { who: 'alan', expr: talk(f, 1), Af: 'mapR', Ab: 'mapL', map: true } }; }
  else if (id === 'door') { C.walt = ped({ expr: f < 400 ? 'happy' : 'curious', Af: f < 410 ? 'point' : 'hang' }); C.alan = { x: ASK[0], z: ASK[1], face: PED, o: { who: 'alan', expr: f < 420 ? talk(f, 1) : 'curious', Af: 'mapR', Ab: 'mapL', map: true } };
    if (d > -2.65) { C.carl = { x: d + 0.8, z: -0.06, k: 1.04, face: [d + 5, CZ], o: { who: 'carl', expr: 'bored', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } }; C.bob = { x: d - 0.36, z: CZ, k: 0.95, face: [d + 5, CZ], o: { who: 'bob', expr: 'bored', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } }; } }
  else if (id === 'swap') { swapCast(d, f, C); C.walt = ped({ expr: d < 0.6 ? 'unsure' : 'curious', Af: 'hang', Ab: 'hip' }); }
  else if (id === 'diff') { C.bob = { x: ASK[0], z: ASK[1], k: 0.95, face: PED, o: { who: 'bob', expr: f < 605 ? 'smug' : f < 634 ? 'happy' : 'neutral', Af: 'mapR', Ab: 'mapL', map: true } };
    C.walt = ped({ expr: 'neutral', Af: 'hang' });
    C.carl = { x: d + 0.8, z: -0.06, k: 1.04, face: [d + 5, CZ], o: { who: 'carl', expr: 'bored', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } }; C.alan = { x: d - 0.3, z: CZ - 0.02, face: [d + 5, CZ], o: { who: 'alan', expr: 'smug', Af: 'carry', Ab: 'carry', ...walkO(f, 13) } }; }
  else if (id === 'passed') { C.walt = ped({ expr: f < 700 ? 'neutral' : f % 40 < 24 ? 'happy' : 'curious', Af: f < 730 ? 'point' : (f % 60 < 30 ? 'point' : 'wave2'), wj: Math.sin(f * 0.5) * 12 }); C.bob = { x: ASK[0], z: ASK[1], k: 0.95, face: PED, o: { who: 'bob', expr: f % 50 < 25 ? 'smug' : 'neutral', Af: 'mapR', Ab: 'mapL', map: true, bob: f % 24 < 12 ? 3 : 0 } }; }
  else if (id === 'brain') { C.walt = ped({ expr: f < 838 ? 'happy' : 'neutral', Af: f < 838 ? 'point' : 'hang' }); }
  else if (f >= 1061) { swapCast(d, f, C); C.walt = ped({ expr: f % 30 < 16 ? 'happy' : 'neutral', Af: 'point' }); } // = hook state (loop)
  else { // end: Walt keeps happily explaining; Bob turns to camera on "look up from the map"
    C.walt = ped({ expr: f % 40 < 24 ? 'happy' : 'curious', Af: f % 70 < 40 ? 'point' : 'wave2', wj: Math.sin(f * 0.5) * 12 });
    C.bob = { x: ASK[0], z: ASK[1], k: 0.95, face: f >= 1012 ? [1.4, 1.15] : PED, o: { who: 'bob', expr: f >= 1012 ? 'smug' : 'neutral', Af: f >= 1012 ? 'tap' : 'mapR', Ab: 'mapL', map: true, look: f >= 1012 ? 0.3 : 0 } }; }
  for (const a of Object.values(C)) { a.x = -a.x; if (a.face) a.face = [-a.face[0], a.face[1]]; }
  return liven(C, f);
}
const SEED = { walt: 0, alan: 2, bob: 5, carl: 9 };
const CALM = ['bored', 'neutral', 'curious', 'smug', 'unsure', 'happy', undefined];
const blinkAt = (f, s) => { const p = 97 + (s * 13) % 41; return ((f + s * 29 + 31) % p) < 3; };
function liven(C, f) {
  for (const [k, a] of Object.entries(C)) { const o = a.o; const s = SEED[k] ?? 3;
    if (CALM.includes(o.expr) && o.expr !== 'happy' && blinkAt(f, s) && f > 2 && f < 1076) o.blinkNow = true;
    if (o.tilt === undefined) o.tilt = Math.sin(f / 23 + s) * 0.025 + Math.sin(f / 9.7 + s * 2) * 0.006;
    if (o.hdx === undefined) o.hdx = Math.round(Math.sin(f / 31 + s) * 2); }
  return C;
}
