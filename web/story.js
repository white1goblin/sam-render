// The Smoke Room — story: shots, cameras, cast poses, smoke time, world state, grade. Pure functions of frame f (30 fps).
export { CAPS } from './caps.js';
export const N = 1196;
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t, lv = (A, B, t) => A.map((v, i) => lerp(v, B[i], t));
const ZC = -1.52; // seated card plane (just in front of the seat edge, so the seat never cuts through the body)
const BX = -1.05, GX = 0.0, SX = 1.0, VX = -0.5, VY = 1.9;

export const SHOTS = [
  { id: 'hook', f0: 0, f1: 180 }, { id: '1968', f0: 180, f1: 347 }, { id: 'vent', f0: 347, f1: 425 }, { id: 'alone', f0: 425, f1: 572 },
  { id: 'actors', f0: 572, f1: 732 }, { id: 'copy', f0: 732, f1: 867 }, { id: 'booth', f0: 867, f1: 948 }, { id: 'brain', f0: 948, f1: 1062 }, { id: 'end', f0: 1062, f1: 1196 },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];

// frame-0 composition (also the loop target at the very end): low, wide, coffee table edge in the foreground
const K0 = { pos: [-0.3, 0.62, 0.6], tgt: [-1.0, 1.05, -1.62], fov: 58 };
const DIAG = [[1.8, 0.62, 0.65], [0.3, 1.0, -1.75], 56];
const VENT = [[-0.5, 0.75, -0.75], [-0.5, 1.8, -2.4], 60];
const CAMS = {
  hook: [[0, K0.pos, K0.tgt, 58], [128, [-0.42, 0.62, 0.22], [-1.02, 1.05, -1.62], 56], [150, ...DIAG], [180, [1.75, 0.62, 0.55], [0.25, 1.0, -1.75], 56]],
  '1968': [[180, [0.62, 1.28, -1.15], [0.55, 1.6, -2.4], 50], [212, [0.64, 1.26, -1.1], [0.55, 1.58, -2.4], 52], [250, [0.55, 0.6, 0.75], [-0.35, 1.1, -1.3], 60], [318, [0.25, 0.6, 0.55], [-0.5, 1.1, -1.3], 58], [347, [-0.5, 0.62, 0.3], [-1.05, 1.05, -1.62], 56]],
  vent: [[347, [-0.5, 0.62, 0.3], [-1.05, 1.05, -1.62], 56], [372, ...VENT], [425, [-0.5, 0.76, -0.8], [-0.5, 1.82, -2.4], 58]],
  alone: [[425, [-1.3, 0.58, 0.4], [-0.45, 1.25, -1.9], 60], [478, [-1.2, 0.58, 0.3], [-0.45, 1.25, -1.9], 58], [500, [0.0, 0.6, 1.0], [0.6, 1.0, -1.8], 60], [530, [0.2, 0.62, 0.3], [1.5, 1.05, -2.3], 60], [572, [0.25, 0.62, 0.25], [1.55, 1.05, -2.35], 58]],
  actors: [[572, ...DIAG], [640, [1.7, 0.62, 0.5], [0.3, 1.0, -1.75], 55], [700, [0.2, 0.62, 1.1], [-0.1, 1.0, -1.72], 62], [732, [0.15, 0.62, 1.05], [-0.15, 1.0, -1.72], 62]],
  copy: [[732, [-0.45, 0.62, 0.35], [-1.05, 1.05, -1.65], 56], [815, [-0.55, 0.62, 0.1], [-1.05, 1.05, -1.65], 54], [828, [-0.4, 0.62, 0.6], [-1.85, 1.35, -0.95], 60], [867, [-0.45, 0.62, 0.5], [-1.88, 1.38, -0.95], 58]],
  booth: [[867, [1.35, 1.2, 3.6], [0.05, 1.1, 0.3], 62], [895, [1.3, 1.2, 3.55], [0.0, 1.1, 0.3], 62], [918, [0.15, 1.05, 3.55], [-1.05, 1.35, 2.75], 46], [948, [0.1, 1.05, 3.5], [-1.05, 1.35, 2.75], 46]],
  brain: [[948, [0.05, 0.6, 0.75], [-0.75, 1.1, -1.5], 60], [1062, [-0.05, 0.6, 0.55], [-0.8, 1.1, -1.5], 58]],
  end: [[1062, [0.0, 0.5, 1.25], [0.0, 1.2, -1.75], 64], [1118, [0.0, 0.52, 1.05], [0.0, 1.2, -1.75], 62], [1130, ...VENT], [1150, [-0.5, 0.76, -0.8], [-0.5, 1.82, -2.4], 58], [1164, ...DIAG], [1178, [1.75, 0.62, 0.6], [0.3, 1.0, -1.75], 56], [1196, K0.pos, K0.tgt, 58]],
};
export function camAt(f) {
  const sh = shotAt(f), K = CAMS[sh.id]; let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++;
  const a = K[i], b = K[i + 1] || a, t = b[0] === a[0] ? 0 : ss(a[0], b[0], f);
  const pos = lv(a[1], b[1], t), tgt = lv(a[2], b[2], t);
  pos[0] += Math.sin(f / 47) * 0.012; pos[1] += Math.sin(f / 61 + 1) * 0.008; // never fully static
  return { pos, tgt, fov: lerp(a[3], b[3], t), roll: sh.id === 'copy' && f > 815 && f < 832 ? Math.sin((f - 815) / 17 * Math.PI) * 0.05 : 0 };
}

// smoke time T (seconds since the vent started, in story time)
export function smokeTAt(f) {
  const id = shotAt(f).id, t = f / 30;
  if (id === 'hook') return 285 + t;
  if (id === '1968') return -1;
  if (id === 'vent') return f < 357 ? -1 : (f - 357) / 30 * 1.6;
  if (id === 'alone') return 45 + (f - 425) / 30 * 2;
  if (id === 'actors') return 120 + (f - 572) / 30 * 2;
  if (id === 'copy') return 190 + (f - 732) / 30 * 2;
  if (id === 'booth') return 240 + (f - 867) / 30;
  return 270 + (f - 948) / 30;
}
export function worldAt(f) {
  const id = shotAt(f).id;
  const w = { door: 0, sash: 0, wind: 0, hide: [] };
  if (id === 'alone') { w.door = ss(522, 540, f); }
  if (id === 'copy') { w.sash = ss(834, 852, f); w.wind = sm(840, 866, f); if (f >= 826) w.beam = 0.45; }
  if (['brain', 'end', 'hook', 'booth'].includes(id)) { w.sash = 1; w.wind = 0.4; }
  return w;
}
export function gradeAt(f) {
  const id = shotAt(f).id;
  if (id === '1968' || id === 'vent') return { filter: 'sepia(0.28) saturate(1.05) contrast(1.02)', vig: 0.45 };
  if (id === 'alone') return { filter: 'sepia(0.18) saturate(0.95)', vig: 0.42 };
  if (id === 'booth') return { filter: 'saturate(0.9) brightness(0.97)', tint: 'rgba(20,40,80,0.10)', vig: 0.55 };
  return { vig: 0.36 };
}
export const FLASH = (f) => { for (const [a, n] of [[180, 7], [425, 5], [572, 4], [867, 5], [948, 4]]) if (f >= a && f < a + n) return (1 - (f - a) / n) * 0.95; return 0; };

// ---------- cast
const blink = (f, s) => ((f + s * 37 + 50) % 103) < 3;
const writing = (f, s) => ({ wj: Math.sin(f * 1.9 + s) * 7 + Math.sin(f * 0.37 + s) * 4 });
const seated = (who, f, s, o = {}) => { const e = o.expr || 'bored';
  const base = { who, sit: true, lap: true, L: 'lapL', R: 'lapW', pencil: true, expr: e, bob: Math.round(Math.sin(f / 19 + s) * 2), lines: 2 + Math.floor((f / 90 + s) % 3), ...writing(f, s) };
  return { ...base, ...o, expr: o.expr || e }; };
const at = (x, o, sh = 0.8) => ({ x, z: ZC, seatZ: -1.7, o, sh });

export function castAt(f) {
  const id = shotAt(f).id, C = {};
  const strangers = (o1 = {}, o2 = {}) => { C.glasses = at(GX, seated('glasses', f, 2, o1)); C.stache = at(SX, seated('stache', f, 5, o2)); };
  if (id === 'hook') { // calm writing in a smoke-filled room; waves the smoke once, glances at the strangers on "copying two strangers"
    const wave = f >= 46 && f < 66, glance = f >= 124 && f < 168;
    C.benny = at(BX, seated('benny', f, 0, { expr: glance ? 'neutral' : 'bored', look: glance ? 1 : 0, ...(wave ? { R: 'wave', wj: Math.sin(f * 0.8) * 30 } : {}) })); strangers(); }
  else if (id === '1968') { strangers({ expr: 'neutral' }, { expr: 'neutral' });
    const DX = -0.05, DZ = -1.12, SXb = -0.78, SZb = -1.2;
    if (f < 340) C.doc = { x: f < 322 ? DX : lerp(DX, 1.4, ss(322, 345, f)), z: f < 322 ? DZ : lerp(DZ, -2.1, ss(322, 345, f)), sh: 0.7, o: { who: 'doc', expr: blink(f, 9) ? 'blink' : f < 300 ? 'neutral' : 'happy', facing: f < 322 ? -0.6 : 0.7, look: -1,
      legs: f >= 322 ? 'walk' : 'stand', ph: (f / 14) % 1, L: f < 300 ? 'point' : f < 314 ? 'reach' : 'hang', R: 'hang', clipboard: f < 314, bob: f >= 322 ? Math.round(Math.abs(Math.sin(f / 14 * Math.PI)) * 5) : 0 } };
    if (f < 252) C.benny = at(BX, seated('benny', f, 0, { expr: 'neutral' }));
    else if (f < 322) { const walk = f < 296, x = walk ? lerp(1.3, SXb, ss(252, 296, f)) : SXb, z = walk ? lerp(-1.5, SZb, ss(252, 296, f)) : SZb;
      C.benny = { x, z, sh: 0.8, o: { who: 'benny', expr: f < 300 ? 'curious' : f < 314 ? 'neutral' : 'happy', facing: walk ? -0.7 : 0.4, look: walk ? -0.6 : 0.8, legs: walk ? 'walk' : 'stand', ph: (f / 14) % 1, R: f >= 300 && f < 314 ? 'reach' : 'hang', L: f >= 314 ? 'clip' : 'hang', clipboard: f >= 314, bob: walk ? Math.round(Math.abs(Math.sin(f / 14 * Math.PI)) * 6) : 0 } }; }
    else if (f < 341) { const t = ss(322, 340, f); C.benny = { x: lerp(SXb, BX, t), z: lerp(SZb, ZC + 0.02, t), sh: 0.8, o: { who: 'benny', expr: 'neutral', facing: -0.7, legs: 'walk', ph: (f / 14) % 1, L: 'clip', clipboard: true, bob: Math.round(Math.abs(Math.sin(f / 14 * Math.PI)) * 6) } }; }
    else C.benny = at(BX, seated('benny', f, 0, { expr: 'neutral' })); }
  else if (id === 'vent') { const up = f >= 392; C.benny = at(BX, seated('benny', f, 0, { expr: up ? 'curious' : 'neutral', look: up ? 0.6 : 0, lookY: up ? -1 : 0, ...(up ? { wj: 0 } : {}) })); strangers({ expr: 'neutral' }, { expr: 'neutral' }); }
  else if (id === 'alone') { // alone: investigates the vent, walks out to report it
    if (f < 480) C.benny = { x: VX, z: -1.3, sh: 0.8, o: { who: 'benny', expr: f % 40 < 20 ? 'sniff' : 'curious', lookY: -1, look: -0.5, R: 'wave', wj: Math.sin(f * 0.5) * 26, facing: -0.3, bob: Math.round(Math.sin(f / 6) * 3) } };
    else { const x = lerp(VX, 1.5, ss(486, 524, f)), z = f < 520 ? lerp(-1.3, -1.25, ss(480, 496, f)) : lerp(-1.25, -2.15, ss(520, 534, f)), walk = f < 534;
      C.benny = { x, z: f > 534 ? lerp(-2.15, -2.42, sm(536, 566, f)) : z, sh: 0.8, o: { who: 'benny', expr: f < 532 ? 'neutral' : 'curious', facing: walk ? 0.7 : 0.2, legs: walk ? 'walk' : 'stand', ph: (f / 14) % 1, R: f >= 522 && f < 536 ? 'door' : 'hang', bob: walk ? Math.round(Math.abs(Math.sin(f / 14 * Math.PI)) * 6) : 0 } }; } }
  else if (id === 'actors') {
    const cam = f >= 604 && f < 630, gl = f >= 631 && f < 672, shrug = f >= 674 && f < 702;
    const st = (s) => cam ? { expr: 'smug', look: s < 3 ? 0.6 : -0.4, lookY: 0.3, wj: 0 } : gl ? { expr: 'bored', look: -0.9, lookY: -1, wj: 0 } : shrug ? { expr: 'bored', L: 'shrug', R: 'shrug', bob: -6, wj: 0 } : {};
    strangers(st(2), st(5)); C.benny = at(BX, seated('benny', f, 0, { expr: f > 640 ? 'unsure' : 'neutral', look: f > 640 ? 1 : 0, sweat: f > 650 })); }
  else if (id === 'copy') {
    if (f < 826) { const shrug = f >= 744 && f < 770, cough = f >= 770 && f < 792, rub = f >= 793 && f < 822;
      const o = shrug ? { expr: 'unsure', look: 1, L: 'shrug', R: 'shrug', bob: -6, wj: 0 } : cough ? { expr: 'cough', L: 'mouth', bob: f % 8 < 4 ? -5 : 2, tilt: f % 8 < 4 ? 0.06 : -0.02 } : rub ? { expr: 'squeeze', L: 'eyes', R: 'eyes', hdx: Math.round(Math.sin(f * 1.3) * 3) } : { expr: 'bored', look: f < 744 ? 1 : 0 };
      C.benny = at(BX, seated('benny', f, 0, o)); }
    else C.benny = { x: -1.78, z: -1.22, sh: 0.6, o: { who: 'benny', expr: f < 852 ? 'squeeze' : 'bored', facing: -0.85, L: 'lift', R: 'lift', legs: 'tiptoe', reach: Math.round(ss(834, 852, f) * 60) } };
    strangers(); }
  else if (id === 'booth') { C.doc = { x: 0.92, z: 2.15, sh: -0.6, o: { who: 'doc', expr: blink(f, 9) ? 'blink' : 'neutral', facing: -0.6, look: -1, L: 'clip', R: 'writeF', clipboard: true, pencil: true, wj: Math.sin(f * 1.6) * 5 } };
    C.benny = at(BX, seated('benny', f, 0)); strangers(); }
  else if (id === 'brain') { // stands up, stretches, totally calm in the smoke, then plops back down
    strangers({}, f >= 1000 && f < 1040 ? { expr: 'smug', look: -0.8, wj: 0 } : {});
    if (f >= 958 && f < 1046) { const up = ss(958, 970, f), dn = ss(1036, 1046, f), stretch = f >= 972 && f < 1004;
      C.benny = { x: BX + 0.22 * up * (1 - dn), z: lerp(ZC + 0.02, ZC + 0.3, up * (1 - dn)), sh: 0.8, o: { who: 'benny', expr: stretch ? 'happy' : f >= 1009 ? 'smug' : 'bored', facing: 0.2, look: f >= 1009 ? 0.8 : 0, legs: 'stand', dip: Math.round((1 - up + dn) * 40),
        L: stretch ? 'up' : 'hip', R: stretch ? 'up' : 'hip', bob: stretch ? -8 : 0, tilt: stretch ? Math.sin((f - 972) / 32 * Math.PI) * 0.08 : 0 } }; }
    else C.benny = at(BX, seated('benny', f, 0, { expr: f >= 1046 ? 'smug' : 'bored' })); }
  else { const turn = f >= 1155 && f < 1190; C.benny = at(BX, seated('benny', f, 0, { expr: f >= 1188 ? 'bored' : 'bored' })); strangers(turn ? { expr: 'smug', look: 0.5, lookY: 0.3, wj: 0 } : {}, turn ? { expr: 'smug', look: -0.5, lookY: 0.3, wj: 0 } : {}); }
  return liven(C, f);
}

// ---------- face life (Rick-style: the face changes on almost every line, eyes blink, heads never fully still)
const SEED = { benny: 0, glasses: 2, stache: 5, doc: 9 };
const CALM = ['bored', 'neutral', 'sniff', 'curious', 'smug', 'unsure', undefined];
// [from, to, who, expr, extra] reaction beats keyed to the narration; only replace calm faces, never an action face
const BEATS = [
  [25, 45, 'benny', 'sniff', { lookY: -0.6 }], [91, 104, 'benny', 'unsure', { sweat: true }], [104, 123, 'benny', 'smug', {}],
  [139, 168, 'glasses', 'smug', { look: -0.6 }], [148, 172, 'stache', 'bored', { look: -1 }],
  [232, 250, 'glasses', 'curious', {}], [265, 290, 'stache', 'sniff', {}],
  [399, 425, 'benny', 'unsure', { lookY: -1, look: 0.5 }], [368, 399, 'glasses', 'bored', {}], [379, 410, 'stache', 'smug', {}],
  [572, 600, 'benny', 'curious', { look: 1 }], [600, 631, 'benny', 'neutral', { look: 1 }], [631, 660, 'benny', 'unsure', { look: 1, lookY: -0.6 }], [660, 678, 'benny', 'sniff', { lookY: -1 }],
  [678, 700, 'benny', 'unsure', { look: 1, sweat: true }], [700, 732, 'benny', 'bored', {}],
  [576, 600, 'glasses', 'neutral', {}], [588, 610, 'stache', 'smug', { look: -0.8 }], [608, 630, 'glasses', 'smug', { look: -0.8 }],
  [736, 750, 'benny', 'unsure', { look: 1 }], [750, 768, 'benny', 'bored', {}],
  [953, 958, 'benny', 'unsure', {}], [1010, 1030, 'glasses', 'smug', {}], [1066, 1080, 'benny', 'smug', {}], [1080, 1101, 'benny', 'bored', { look: 0.8 }],
  [1101, 1126, 'stache', 'smug', {}], [1126, 1150, 'benny', 'curious', { lookY: -1, look: -0.4 }], [1150, 1170, 'glasses', 'unsure', {}],
];
const blinkAt = (f, s) => { const p = 97 + (s * 13) % 41; return ((f + s * 29 + 31) % p) < 3; };
function liven(C, f) {
  for (const [k, a] of Object.entries(C)) { const o = a.o; if (!o) continue; const s = SEED[k] ?? 3;
    for (const [b0, b1, who, ex, ext] of BEATS) if (who === k && f >= b0 && f < b1 && CALM.includes(o.expr) && f < 1180) { Object.assign(o, ext); o.expr = ex; }
    if (o.expr === 'blink') o.expr = o.prevExpr || 'neutral';
    if (CALM.includes(o.expr) && blinkAt(f, s) && f > 2 && f < 1190) o.blinkNow = true;
    if (o.tilt === undefined) o.tilt = Math.sin(f / 23 + s) * 0.025 + Math.sin(f / 9.7 + s * 2) * 0.006;
    if (o.hdx === undefined) o.hdx = Math.round(Math.sin(f / 31 + s) * 2); }
  return C;
}
