// "Sam teaser" shots (vertical 1080x1920). Phrase indices -> work/phrases.json / timing.js. Every shot has an explicit start frame `at`.
// Story facts follow /workspace/reachmora-videos/sam-3d/script.txt (Day 1 jar $43 + $2,400 notice, the promise, Day 2 trash day, pull #11,
// $120 sale, Day 29 rent paid, Day 36 eleven mowers on the trailer, Day 37 2 a.m. trailer gone, 63 days left). Ending (Day 100) is NOT shown.
// Framing rules (vertical): faces between y 350 and 1150, caption band y 1230-1350 free of faces, props may sit below it (to y 1630).
import { shot, smooth, eo, bk, clamp, lerp, lerp3, q, pulse, walkP, TOTAL } from './story_core.js';
const H = (x, y, z) => [x, y, z], K = (x, y, z) => [100 + x, y, z], G = (x, y, z) => [200 + x, y, z], Mn = (x, y, z) => [300 + x, y, z];
const jarAt = (p, fill, lid, ex = {}) => ({ jar: { pos: p, fill, lid, ...ex } });

// ---------- FRAME 0: Day 1, that night. The jar ($43) next to the $2,400 notice; Sam at the table, Ray behind him. ----------
// Camera is a pure function of the global frame so the loop tail (f 980-1004) continues the same push and lands exactly before frame 0.
const C0a = K(0.12, 2.36, 1.92), C0b = K(0.08, 2.16, 1.32), L0a = K(0.06, 0.63, -0.4), L0b = K(0.06, 0.58, -0.5);
const U0 = (f) => (f + 30) / 150;                     // f in [-60, 90] -> 0..1 (linear: constant speed through the loop seam)
export const cam0 = (f) => ({ pos: lerp3(C0a, C0b, U0(f)), look: lerp3(L0a, L0b, U0(f)), fov: 46 });
const W0 = () => ({ kit: { coins: 1, ...jarAt([-0.16, 0.768, -0.1], 0.035, 'FOR SAM') }, paper: { pos: K(0.12, 0.781, -0.055), rot: [-Math.PI / 2, 0, -0.05], kind: 'evictBig', s: 1.75 } });
const A0 = (k, A) => { const late = k.f >= 46 && k.f < 84; A('sam', K(0.08, 0, -0.62), { sit: 1, expr: late ? 'sadR' : 'worried', L: 'cheek', R: 'cheek', headTilt: late ? -4 : 0 }); };
const FX0 = (k, FX, pop, T) => { for (let i = 0; i < 3; i++) FX('bill' + i, (p) => T.fxCash(p, 1.4 + i * 0.35), K(-0.36 + i * 0.07, 0.776, 0.04 + i * 0.04), 0.055, { fixedYaw: 0, roll: 0, flat: 1 }); };
shot(0, { at: 0, noFix: true, noPush: true, set: 'kit', light: 'kitN', note: 'FRAME 0: kitchen table at night: pickle jar FOR SAM with a few bills ($43) beside the big notice $2,400 / 30 DAYS; Sam head in hands, Ray behind',
  cam: (k) => cam0(k.f), w: W0, act: A0, focus: K(0.05, 0.95, -0.2), fx: FX0 });

// ---------- "Eighteen years of saving," : Day 0 memory, young Ray drops the first dollar into the empty jar ----------
shot(1, { at: 84, noFix: true, noPush: true, set: 'kit', light: 'kitN', flash: 0.55, tag: 'DAY 0', tagLen: 40, lmod: { sat: 0.7, gain: '#ffe2bc', vig: 0.5 }, note: 'Memory: young Ray drops one dollar into the empty jar; FOR SAM appears on the lid',
  cam: [[K(0.45, 1.75, 2.22), K(0.32, 0.98, -0.4), 46], [K(0.42, 1.72, 2.02), K(0.32, 0.98, -0.4), 45]],
  w: (k) => ({ kit: { ...jarAt([0.22, 0.768, -0.25], k.lf > 16 ? 0.04 : 0, 'FOR SAM'.slice(0, Math.floor(clamp((k.lf - 14) / 14) * 7))) } }),
  act: (k, A) => A('rayYoung', K(0.45, 0, -0.72), { expr: 'smile', R: k.lf > 14 ? 'hold' : 'reach', prop: k.lf > 14 ? 'marker' : 'dollar', lift: 0.2 }, { s: 0.98 }),
  fx: (k, FX, pop, T) => { if (k.lf < 18) FX('dl' + q(k.lf / 18, 2), (p) => T.fxCash(p, k.lf * 0.2), K(0.22, 1.3 - 0.42 * eo(k.lf / 18), -0.25), 0.07); pop('spk', T.fxSparkle, K(0.25, 1.05, -0.2), 0.12, 18, 14); } });

// ---------- "in one pickle jar." : present, the jar hero, Sam behind it staring at it ----------
shot(2, { at: 118, noFix: true, noPush: true, set: 'kit', light: 'kitN', note: 'Present day: the jar (a few bills inside) big in the lower frame, Sam behind it staring at it',
  cam: [[K(-0.1, 1.66, 1.62), K(-0.15, 0.8, -0.3), 42], [K(-0.12, 1.62, 1.44), K(-0.15, 0.8, -0.3), 41]], focus: K(-0.2, 0.9, -0.02), cinf: 2,
  w: () => ({ kit: { coins: 1, ...jarAt([-0.2, 0.768, -0.02], 0.035, 'FOR SAM') } }),
  act: (k, A) => A('sam', K(-0.1, 0, -0.62), { sit: 1, expr: 'sadR', L: 'hold', R: 'hold' }) });

// ---------- "Rent owed: two thousand four hundred. In thirty days." : Day 1 morning, the notice on the front door ----------
shot(3, { at: 158, noFix: true, set: 'house', light: 'day', flash: 0.2, tag: 'DAY 1', tagLen: 60, note: 'Front door: Sam beside the notice taped to the door; push in to $2,400 (word), tilt down to 30 DAYS, ease back to his worried face',
  kicks: [[34, 0.3], [76, 0.3]], cam: (k) => { const a = smooth(k.r(12, 42)), b = smooth(k.r(72, 88)), c = 0;
    let pos = lerp3(H(-3.82, 1.8, 3.0), H(-4.16, 1.87, 0.88), a), look = lerp3(H(-3.86, 1.75, 0.3), H(-4.2, 1.87, 0.13), a);
    pos = lerp3(lerp3(pos, H(-4.165, 1.87, 0.82), smooth(k.r(42, 72))), H(-4.18, 1.86, 0.62), b); look = lerp3(look, H(-4.2, 1.85, 0.13), b);
    pos = lerp3(pos, H(-3.85, 1.78, 2.5), c); look = lerp3(look, H(-3.88, 1.7, 0.4), c);
    return { pos, look, fov: lerp(44, 38, a) - 2 * b }; },
  w: () => ({ doorLetter: 1 }), act: (k, A) => A('sam', H(-3.52, 0.45, 0.7), { expr: k.lf > 12 ? 'sweat' : 'worried', R: k.lf < 14 ? 'reach' : 'hang', lift: 0.5, L: 'hang', facing: -0.6 }) });

// ---------- "But he promised his mom: in one hundred days, no more double shifts." : kitchen at dawn ----------
const DAWN = { az: 80, el: 14, sun: '#ffd0a0' }, WK = () => ({ kit: { ...jarAt([-0.2, 0.768, 0.06], 0.035, 'FOR SAM'), hall: 0.6 } });
shot(6, { at: 266, noFix: true, set: 'kit', light: 'kitD', lmod: DAWN, note: 'Dawn two-shot: Mom in her apron with her keys at the hall door, leaving for a double; Sam stops her',
  cam: [[K(1.5, 1.6, 4.3), K(1.5, 1.3, 0.6), 44], [K(1.5, 1.58, 3.95), K(1.5, 1.32, 0.6), 42]], focus: K(1.5, 1.4, 0.6), w: WK,
  act: (k, A) => { A('linda', K(1.95, 0, 0.45), { expr: 'tired', L: 'hang', R: 'hold', prop: 'keys', facing: -0.6 }); A('sam', K(1.05, 0, 0.85), { expr: 'determined', L: 'hang', R: k.lf > 24 ? 'reach' : 'hang', lift: 0.3, facing: 0.6 }); } });
shot(7, { at: 308, noFix: true, set: 'kit', light: 'kitD', lmod: DAWN, note: 'Sam (waist-up) makes the promise, finger raised on "one hundred days"',
  cam: [[K(1.3, 1.55, 3.5), K(1.02, 1.28, 0.85), 43], [K(1.27, 1.52, 3.25), K(1.02, 1.3, 0.85), 41]], focus: K(1.05, 1.4, 0.85), w: WK,
  act: (k, A) => { A('sam', K(1.05, 0, 0.85), { expr: 'determined', R: k.lf > 6 ? 'point' : 'hang', L: 'hang', facing: 0.6 }); } });
shot(8, { at: 344, noFix: true, set: 'kit', light: 'kitD', lmod: DAWN, note: 'Mom\u2019s reaction: eyes fill up, hand to her cheek',
  cam: [[K(1.55, 1.55, 3.05), K(1.95, 1.3, 0.45), 40], [K(1.6, 1.52, 2.8), K(1.95, 1.32, 0.45), 38]], focus: K(1.95, 1.4, 0.45), w: WK,
  act: (k, A) => A('linda', K(1.95, 0, 0.45), { expr: 'teary', L: 'cheek', R: 'hold', prop: 'keys', facing: -0.5 }) });

// ---------- "On trash day, he found three broken mowers." : Day 2 ----------
shot(9, { at: 384, noFix: true, set: 'house', light: 'day', flash: 0.2, tag: 'DAY 2', tagLen: 50, note: 'Trash day: Sam walks down the sidewalk toward us past the bins; a broken mower waits at the curb',
  cam: [[H(-29.6, 1.45, 12.1), H(-22.5, 1.0, 11.45), 44], [H(-29.0, 1.4, 12.05), H(-23.0, 1.0, 11.45), 42]], w: () => ({ mowers: { curb3: 3 } }),
  act: (k, A) => { const W_ = walkP(k, H(-20.6, 0, 11.45), H(-23.0, 0, 11.45), 0, k.n, 0.8); A('sam', W_.pos, { expr: 'puzzled', step: W_.step, look: -0.4 }); } });
shot(10, { at: 418, noFix: true, set: 'house', light: 'day', note: 'Low at the curb: the broken mower beside the garbage cans in the foreground; Sam walks up behind it and lights up', w: () => ({ mowers: { curb3: 3 } }),
  cam: [[H(-24.0, 0.75, 14.6), H(-25.6, 0.85, 11.6), 52], [H(-24.3, 0.85, 14.2), H(-25.7, 0.95, 11.6), 48]], focus: H(-25.4, 0.5, 12.25),
  act: (k, A) => { const W_ = walkP(k, H(-23.6, 0, 11.45), H(-25.9, 0, 11.45), 0, 26, 0.8); A('sam', W_.pos, { expr: k.lf > 26 ? 'grin' : 'puzzled', step: W_.step, L: k.lf > 30 ? 'hip' : 'hang', R: k.lf > 30 ? 'thumb' : 'hang' }); },
  fx: (k, FX, pop, T) => pop('sp', T.fxSparkle, H(-25.3, 0.9, 12.3), 0.3, 30, 16) });

// ---------- "On the eleventh pull... it roared." : Day 3 garage ----------
shot(11, { at: 463, noFix: true, set: 'gar', light: 'garD', flash: 0.2, note: 'Pull after pull (counter), then pull #11 ROARS: shake, smoke blast, Sam leaps', ov: (k) => ({ count: 'PULL #' + Math.min(11, 1 + Math.floor(k.lf / 4.2)), col: '#ffffff' }),
  cam: [[G(1.45, 1.25, 1.0), G(-0.25, 1.0, -1.7), 54], [G(1.35, 1.2, 0.75), G(-0.25, 1.05, -1.75), 50]], kicks: [[46, 0.8], [54, 0.4]],
  w: (k) => ({ gar: { open: 1, shake: k.lf > 46 ? 1 : 0 }, mowers: { garIn: 2 } }),
  act: (k, A) => { const on = k.lf > 46, y = on ? 0 : pulse(k.lf % 8.4, 1, 6); A('sam', G(-0.55, on ? 0.08 * Math.abs(Math.sin(k.lf * 0.5)) : 0, -1.9), { expr: on ? 'yay' : (k.lf > 24 ? 'strain' : 'grimace'), R: on ? 'up' : (y > 0.3 ? 'up' : 'reach'), L: on ? 'up' : 'hang', prop: on ? null : 'cord', cordX: 30 * y, cordY: 60 - 40 * y, sweat: k.lf > 24 && !on, tilt: -6 * y }); },
  fx: (k, FX, pop, T) => { if (k.lf > 46) { const t = ((k.lf - 46) / 20) % 1; FX('smk' + q(t, 2), (p) => T.fxSmoke(p, t, '#d8d4cc'), G(0.5 + t * 0.3, 0.5 + t * 0.5, -1.2), 0.3); pop('bng', T.fxBang, G(0.25, 0.7, -1.2), 0.3, 46, 12); pop('nt', T.fxNotes, G(-0.4, 1.9, -1.8), 0.25, 50, 20); } } });

// ---------- "Sold for a hundred and twenty." : Day 5 driveway sale ----------
shot(13, { at: 530, noFix: true, set: 'house', light: 'day', note: 'Customer hands Sam the cash and rolls the mower away; bills flutter',
  cam: [[H(8.9, 1.5, 9.4), H(6.0, 1.05, 4.8), 48], [H(8.4, 1.45, 8.6), H(6.0, 1.08, 4.8), 44]],
  w: (k) => ({ garOpen: 1, mowers: { man1: 1 }, mpos: { man1: lerp3([6.3, 0, 5.0], [8.1, 0, 4.5], smooth(k.r(28, k.n))) }, mrot: { man1: 0.6 } }),
  act: (k, A) => { const paid = k.lf > 14; A('sam', H(5.3, 0, 4.6), { expr: paid ? 'yay' : 'smile', R: paid ? 'hold' : 'offer', prop: paid ? 'tips' : null }); A('custB', lerp3(H(6.9, 0, 5.4), H(8.7, 0, 4.9), smooth(k.r(28, k.n))), { expr: 'happy', R: paid ? 'hang' : 'offer', prop: paid ? null : 'tips' }); },
  fx: (k, FX, pop, T) => { for (let i = 0; i < 3; i++) pop('c' + i, (p, t) => T.fxCash(p, t * 3 + i), H(5.7 + i * 0.15, 1.6 + i * 0.1, 4.9), 0.08, 14 + i * 4, 24); } });

// ---------- "Day twenty-nine: rent paid." ----------
shot(14, { at: 580, noFix: true, set: 'main', light: 'office', flash: 0.2, tag: 'DAY 29', tagLen: 44, note: 'Landlord office: the stacks of cash on the desk; PAID stamp slams down',
  cam: [[Mn(-4.7, 1.7, 3.95), Mn(-4.65, 1.15, 1.0), 50], [Mn(-4.68, 1.66, 3.75), Mn(-4.65, 1.17, 1.0), 48]], kicks: [[36, 0.4]],
  w: () => ({ main: { deskCash: 1 } }),
  act: (k, A) => { A('landlord', Mn(-5.0, 0, 0.55), { expr: k.lf > 20 ? 'wow' : 'stern', L: 'hang', R: 'hang' }); A('sam', Mn(-4.25, 0, 1.3), { expr: 'proud', R: 'offer', L: 'hang', facing: -0.5 }); },
  fx: (k, FX, pop, T) => { if (k.lf >= 34) FX('pd' + q(Math.min(1, (k.lf - 34) / 8), 2), (p) => T.fxStampMark(p, Math.min(1, (k.lf - 34) / 8), 'PAID'), Mn(-4.62, 1.05, 1.9), 0.5); } });
shot(15, { at: 624, noFix: true, set: 'main', light: 'day', note: 'Parking lot: Mom breaks down crying and hugs Sam; Mia films it from behind',
  cam: [[Mn(4.6, 1.6, 4.0), Mn(3.3, 1.25, -0.6), 46], [Mn(4.5, 1.58, 3.6), Mn(3.3, 1.27, -0.6), 43]],
  act: (k, A) => { A('linda', Mn(3.3, 0, -0.4), { expr: 'cry', tears: (k.lf * 0.05) % 1, L: 'reach', R: 'reach', lift: 0.1 }); A('sam', Mn(3.95, 0, -0.3), { expr: 'teary', L: 'reach', R: 'hang' }); A('mia', Mn(2.2, 0, -1.3), { expr: 'teary', R: 'tele', prop: 'phoneUp', facing: 0.5 }, { s: 0.97 }); } });

// ---------- "Day thirty-six: eleven mowers. Every dollar they had left." ----------
shot(16, { at: 648, noFix: true, set: 'house', light: 'golden', flash: 0.2, tag: 'DAY 36', tagLen: 60, note: 'Golden dusk: dolly along the trailer, eleven repaired mowers strapped down',
  cam: [[H(10.0, 1.45, 3.4), H(6.4, 0.95, 5.6), 52], [H(9.6, 1.55, 9.8), H(6.8, 1.0, 6.0), 50]],
  w: () => ({ trailer: 1, mowers: { trailer: 11 } }) });
// MATCH FRAME A (golden): the loaded trailer with Sam proud beside it. Shot 21 repeats this exact camera at night with the trailer gone.
const MCAM = [[H(10.1, 1.7, 12.0), H(6.5, 0.95, 5.8), 48], [H(9.9, 1.66, 11.6), H(6.5, 0.97, 5.8), 47]];
shot(18, { at: 714, noFix: true, set: 'house', light: 'golden', note: 'The loaded trailer and Sam beside it, thumbs up: every dollar they have left', cam: MCAM,
  w: () => ({ trailer: 1, mowers: { trailer: 11 } }), act: (k, A) => { A('sam', H(7.35, 0, 7.5), { expr: 'proud', R: 'thumb', L: 'hip' }); } });

// ---------- "Day thirty-seven: Two a.m." : night, socks, tire marks ----------
shot(19, { at: 757, noFix: true, set: 'house', light: 'night', flash: 0.85, flashCol: '#000000', tag: 'DAY 37  \u2022  2:00 A.M.', tagLen: 70, tagAt: 2, note: 'Night: low over the gravel and the tire marks to Sam\u2019s socks, crane up to his face',
  cam: (k) => { const t = smooth(k.r(18, 66)); return { pos: lerp3(H(6.3, 0.62, 7.95), H(6.75, 1.6, 9.2), t), look: lerp3(H(6.02, 0.02, 6.3), H(6.0, 1.45, 6.2), t), fov: lerp(50, 44, t) }; },
  w: () => ({ tire: 1 }), focus: H(6, 1.0, 6.2), act: (k, A) => A('samSocks', H(6.0, 0, 6.2), { expr: k.lf > 40 ? 'shocked' : 'sadR', L: 'hang', R: 'hang' }),
  fx: (k, FX, pop, T) => { for (let i = 0; i < 2; i++) pop('br' + i, T.fxSmoke, H(6.12 + i * 0.03, 1.55, 6.3), 0.12, 44 + i * 18, 26); } });
// ---------- "The trailer is gone." : MATCH FRAME B (night) — same camera as shot 18, trailer gone ----------
shot(21, { at: 828, noFix: true, set: 'house', light: 'night', flash: 0.7, flashCol: '#000000', note: 'Same framing as the golden trailer shot: trailer gone, tire marks, Sam alone in his socks where he stood', cam: MCAM, kicks: [[18, 0.35]],
  w: () => ({ tire: 1 }), act: (k, A) => A('samSocks', H(7.35, 0, 7.5), { expr: 'sadR', L: 'hang', R: 'hang' }) });

// ---------- "Sixty-three days left to keep his promise." ----------
shot(22, { at: 866, noFix: true, set: 'house', light: 'night', note: 'Mom in the doorway light on the porch, arms crossed; 63 DAYS LEFT', ov: (k) => k.lf > 4 ? { count: '63 DAYS LEFT', col: '#ffffff' } : null,
  cam: [[H(-3.1, 1.75, 4.5), H(-4.15, 1.5, 1.0), 44], [H(-3.25, 1.72, 4.15), H(-4.15, 1.52, 1.0), 42]], focus: H(-4.2, 1.9, 1.2),
  w: () => ({ tire: 1, houseDoor: 1 }), act: (k, A) => { A('lindaHome', H(-4.2, 0.45, 1.2), { expr: 'sad', L: 'cross', R: 'cross' }); } });
shot(23, { at: 904, noFix: true, set: 'house', light: 'night', note: 'Sam waist-up in the empty driveway, jaw set \u2014 he is not done', ov: (k) => ({ count: '63 DAYS LEFT', col: '#ffffff' }),
  cam: [[H(5.9, 1.55, 11.6), H(6.6, 1.25, 8.3), 42], [H(6.0, 1.52, 11.2), H(6.6, 1.27, 8.3), 40]], focus: H(6.6, 1.4, 8.3), w: () => ({ tire: 1, houseDoor: 1 }),
  act: (k, A) => A('samSocks', H(6.6, 0, 8.3), { expr: k.lf > 26 ? 'determined' : 'serious', L: k.lf > 40 ? 'fist' : 'hang', R: 'hang' }) });

shot(25, { at: 946, noFix: true, set: 'house', light: 'night', note: 'Low angle under the night sky: Sam in his socks, fist clenched, slow push up — what does he do now?', ov: (k) => ({ count: '63 DAYS LEFT', col: '#ffffff' }),
  cam: [[H(7.6, 3.9, 12.2), H(6.6, 0.8, 7.9), 46], [H(7.7, 4.4, 12.7), H(6.6, 0.75, 7.85), 46]], focus: H(6.6, 1.0, 8.3), w: () => ({ tire: 1, houseDoor: 1 }),
  act: (k, A) => A('samSocks', H(6.6, 0, 8.3), { expr: 'determined', L: 'fist', R: 'fist' }) });

// ---------- "The full story is linked below." -> rewind into frame 0 (loop) ----------
shot(24, { at: 980, noFix: true, noPush: true, set: 'kit', light: 'kitN', flash: 0.6, note: 'REWIND tail: the frame-0 kitchen, camera on the frame-0 push path (cam0 at f-1005), \u25C0\u25C0 + scanlines fading out so frame 1004 hands to frame 0',
  cam: (k) => cam0(k.f - TOTAL), w: W0, act: A0, focus: K(0.05, 0.95, -0.2), ov: (k) => (k.f < TOTAL - 7 ? { rewind: 1 } : null), fx: FX0 });
