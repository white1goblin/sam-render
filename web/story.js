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
const HOOK0 = [[2.2, 3.1, -3.3], [0.15, 1.0, -0.05], 52];
const PEDF = [[2.3, 1.25, -3.9], [0.12, 1.12, -0.05], 46];
const BOBF = [[-1.5, 1.25, 1.3], [0.0, 1.2, -0.8], 46];
const CAMS = {
  hook: [[0, ...HOOK0], [112, [2.1, 2.95, -3.15], [0.15, 1.0, -0.1], 51]],
  notice: [[112, ...PEDF], [150, [1.9, 1.25, -3.45], [0.15, 1.14, 0.0], 45]],
  y1998: [[150, [1.2, 1.0, 4.8], [0.0, 1.2, -0.3], 60], [236, [2.6, 1.0, 3.4], [0.0, 1.15, -0.3], 54], [300, [3.0, 1.05, 2.6], [0.05, 1.15, -0.2], 50], [333, [3.2, 1.25, 2.8], [0.05, 1.12, -0.2], 52]],
  door: [[333, [3.2, 1.25, 2.8], [0.05, 1.12, -0.2], 52], [450, [3.3, 1.35, 2.8], [0.05, 1.1, -0.2], 54]],
  swap: [[450, [4.0, 2.35, -2.2], [0.1, 1.05, -0.25], 50], [572, [2.9, 2.2, -2.8], [0.15, 1.05, -0.3], 48]],
  diff: [[572, ...BOBF], [605, [-1.4, 1.25, 1.15], [0.0, 1.2, -0.8], 45], [634, [-1.0, 1.2, 3.4], [0.15, 1.1, -0.1], 54], [660, [-0.95, 1.2, 3.3], [0.15, 1.1, -0.1], 54]],
  passed: [[660, ...PEDF], [790, [1.85, 1.25, -3.35], [0.15, 1.14, 0.0], 45]],
  brain: [[790, [0.55, 1.25, -2.6], [0.38, 1.3, 0.6], 48], [922, [0.5, 1.27, -2.4], [0.38, 1.32, 0.6], 47]],
  end: [[922, [3.4, 1.0, 2.8], [0.1, 1.1, -0.2], 54], [1006, [3.2, 1.0, 2.6], [0.1, 1.1, -0.2], 52], [1007, ...BOBF], [1050, [-1.4, 1.25, 1.15], [0.0, 1.2, -0.8], 45], [1061, [-1.4, 1.25, 1.15], [0.0, 1.2, -0.8], 45], [1080, ...HOOK0]],
};
export function camAt(f) {
  const sh = shotAt(f), K = CAMS[sh.id]; let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1] || a, t = b[0] === a[0] ? 0 : ss(a[0], b[0], f);
  let pos = lv(a[1], b[1], t), tgt = lv(a[2], b[2], t), fov = lerp(a[3], b[3], t);
  if (sh.id === 'end' && f >= 1061) { const k = cl((f - 1061) / 18) * (2 - cl((f - 1061) / 18)); pos = lv(HOOK0[0], HOOK0[0], 0); tgt = HOOK0[1].slice(); fov = HOOK0[2]; const back = (1 - k) * 0.35; pos = [pos[0] - back * 0.6, pos[1] - back * 0.4, pos[2] + back * 0.8]; }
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
