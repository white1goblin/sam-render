// "The 'Because' Trap" — shots. Phrase indices = work/phrases.json / timing.js comments. Frames absolute (30 fps, TOTAL 1204).
import { shot, smooth, eo, ei, bk, clamp, lerp, lerp3, q, pulse, LOOP, TOTAL } from './story_core.js';
import { B_ } from './sets.js';

// ---------- helpers ----------
const sstep = (a, b, x) => smooth(clamp((x - a) / (b - a)));
const pop = (f, f0, len = 7) => (f < f0 ? 0 : bk(clamp((f - f0) / len), 2.0));
/** C1 camera through timed keys [f, pos, look, fov, roll, 'stop']; zero velocity at the ends and at 'stop' keys. */
const hcam = (K) => (k) => { const f = k.f, V = K.map((x) => [...x[1], ...x[2], x[3] ?? 40, x[4] ?? 0]);
  const n = K.length; if (f <= K[0][0]) return out(V[0]); if (f >= K[n - 1][0]) return out(V[n - 1]);
  let i = 0; while (f > K[i + 1][0]) i++; const t0 = K[i][0], t1 = K[i + 1][0], h = t1 - t0, u = (f - t0) / h;
  const tan = (j) => { if (j === 0 || j === n - 1 || K[j][5] === 'stop') return V[j].map(() => 0); return V[j].map((_, c) => (V[j + 1][c] - V[j - 1][c]) / (K[j + 1][0] - K[j - 1][0])); };
  const m0 = tan(i), m1 = tan(i + 1), h00 = 2 * u ** 3 - 3 * u ** 2 + 1, h10 = u ** 3 - 2 * u ** 2 + u, h01 = -2 * u ** 3 + 3 * u ** 2, h11 = u ** 3 - u ** 2;
  return out(V[i].map((a, c) => h00 * a + h10 * h * m0[c] + h01 * V[i + 1][c] + h11 * h * m1[c])); };
const out = (v) => ({ pos: v.slice(0, 3), look: v.slice(3, 6), fov: v[6], roll: v[7] });
const S0 = B_.subj0, CUT0 = B_.cut0, Q = B_.q;
const SPOT = [-0.18, 0, -2.72];          // in front of the copier (the cutter's prize)
const ASIDE = [-1.3, 0, -2.5];        // where the woman steps aside to
const STR = [-0.1, 0, -2.4];           // the stranger beside her (study scenes)
const C0 = [[0.45, 1.52, 1.75], [-0.12, 1.18, -2.45], 46];    // FRAME 0 == LAST FRAME (loop)
const C2S = [[-0.08, 1.45, 1.0], [-0.42, 1.22, -2.5], 46];  // two-shot at the copier
const CBD = [[-2.62, 1.45, -0.2], [-2.75, 1.4, -4.16], 46]; // the SAID YES board
const BUB = () => [-0.36, 2.14, -2.42];    // speech bubble centre above a head at x
const CUTO = { expr: 'smug', R: 'hold', L: 'hip', prop: 'sheets', pages: 5, facing: -0.55 };
const W0 = [-1.0, 0, -2.72];            // the woman at the copier in the hook / loop framing    // the cutter's frame-0 pose
const SUBO = { expr: 'smile', R: 'offer', L: 'hold', facing: 0.55 };                  // the woman's frame-0 pose ("go ahead")
const QO = [{ expr: 'smile', L: 'belly', R: 'belly', prop: 'books', propAt: [0, 150], facing: -0.4 }, { expr: 'grin', R: 'offer', facing: -0.45 }, { expr: 'happy', R: 'thumb', facing: -0.5 }];

// ---------- 2D cards (speech bubble, thought bubble, clock) ----------
const INK = '#1e1820';
const fit = (g, s, max, w0) => { let fs = w0; g.font = `900 ${fs}px MB, Arial Black, Arial`; while (g.measureText(s).width > max && fs > 20) { fs -= 2; g.font = `900 ${fs}px MB, Arial Black, Arial`; } return fs; };
/** o: lines[], hi (word to mark), pop 0..1, drop 0..1 (other words fall), big 0..1 (hi word grows), sag 0..1 (deflates), tail -1..1, badge {t,c}, fs */
const bubbleDraw = (p, o) => { const g = p.g, L = o.lines, n = L.length; g.save();
  let fs = o.fs || 66; g.font = `900 ${fs}px MB, Arial Black, Arial`; for (const s of L) fs = Math.min(fs, fit(g, s, 470, fs)); g.font = `900 ${fs}px MB, Arial Black, Arial`;
  const lh = fs * 1.14, tw = Math.max(...L.map((s) => g.measureText(s).width)), bw = Math.max(260, tw + 90), bh = n * lh + 66, cx = 300, cy = 470;
  const ps = o.pop ?? 1, sag = o.sag || 0; g.translate(cx, cy + bh / 2 + 60); g.scale(Math.max(0.01, bk(Math.min(1, ps), 1.8)), Math.max(0.01, bk(Math.min(1, ps), 1.8)) * (1 - 0.18 * sag)); g.rotate(0.22 * sag * (o.tail || 1)); g.translate(-cx, -(cy + bh / 2 + 60) + 40 * sag);
  const tx = cx + (o.tail ?? -0.6) * 250, ty = cy + bh / 2 + 120;
  g.lineJoin = 'round'; g.beginPath(); g.roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 46); g.moveTo(cx - 34 + (o.tail ?? -0.6) * 40, cy + bh / 2 - 4); g.lineTo(tx, ty); g.lineTo(cx + 30 + (o.tail ?? -0.6) * 40, cy + bh / 2 - 4);
  g.fillStyle = sag > 0 ? `rgb(${255 - 40 * sag},${253 - 40 * sag},${246 - 30 * sag})` : '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 11; g.stroke(); g.fill();
  g.beginPath(); g.roundRect(cx - bw / 2 + 12, cy - bh / 2 + 10, bw - 24, 16, 8); g.fillStyle = '#ffffff'; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
  g.textBaseline = 'middle'; g.textAlign = 'left'; let wi = 0;
  L.forEach((s, li) => { const words = s.split(' '); g.font = `900 ${fs}px MB, Arial Black, Arial`; const sw = g.measureText(' ').width; let x = cx - g.measureText(s).width / 2; const y = cy - (n - 1) * lh / 2 + li * lh + 3;
    for (const w of words) { const ww = g.measureText(w).width, isHi = o.hi && w.replace(/[^A-Z']/g, '') === o.hi; g.save();
      if (isHi) { const B = 1 + 0.85 * (o.big || 0), bg_ = o.big || 0; g.translate((x + ww / 2) * (1 - bg_) + cx * bg_, y * (1 - bg_) + cy * bg_); g.scale(B, B); g.translate(-(x + ww / 2), -y);
        g.fillStyle = '#ffd23a'; g.globalAlpha = 0.95; g.beginPath(); g.roundRect(x - 8, y - fs * 0.5, ww + 16, fs * 1.0, 10); g.fill(); g.globalAlpha = 1;
        if (o.big) { g.shadowColor = '#ffb020'; g.shadowBlur = 40 * o.big; } }
      else if (o.drop) { const d = clamp(o.drop * 1.6 - (wi % 5) * 0.12); g.translate(x + ww / 2, y + d * d * 520); g.rotate(d * (wi % 2 ? 0.9 : -0.7)); g.translate(-(x + ww / 2), -y); g.globalAlpha = 1 - d; }
      g.fillStyle = INK; g.fillText(w, x, y); g.restore(); x += ww + sw; wi++; } });
  if (o.badge && o.drop == null) { const b = o.badge; g.save(); g.font = `900 34px MB, Arial Black, Arial`; g.translate(cx - bw / 2 + (g.measureText(b.t).width + 36) / 2 + 4, cy - bh / 2 - 6); g.rotate(-0.08); g.font = `900 34px MB, Arial Black, Arial`; const w = g.measureText(b.t).width + 36;
    g.fillStyle = b.c; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(-w / 2, -28, w, 56, 14); g.stroke(); g.fill(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText(b.t, 0, 2); g.restore(); }
  g.restore(); };
const bubbleFX = (FX, P, o, s = 0.62, key = 'b') => FX(key + JSON.stringify(o), (p) => bubbleDraw(p, o), P, s, { order: 6 });
/** thought bubble with a brain on autopilot: tin (BECAUSE token 0..1), yes (stamp 0..1), slip (reason slip 0..1), bin (0..1 falls in), zz (0..1) */
const thinkDraw = (p, o) => { const g = p.g; g.save(); const ps = bk(Math.min(1, o.pop ?? 1), 1.6); g.translate(300, 520); g.scale(ps, ps); g.translate(-300, -520); g.lineJoin = 'round';
  const cloud = () => { g.beginPath(); const C = [[160, 330, 110], [300, 290, 130], [440, 330, 110], [490, 470, 100], [430, 620, 110], [300, 660, 120], [170, 620, 110], [110, 470, 100], [300, 470, 200]]; for (const [x, y, r] of C) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.29); } };
  g.fillStyle = INK; for (const [x, y, r] of [[120, 790, 26], [80, 870, 16]]) { g.beginPath(); g.arc(x, y, r + 7, 0, 6.29); g.fill(); } g.fillStyle = '#fffdf6'; for (const [x, y, r] of [[120, 790, 26], [80, 870, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 6.29); g.fill(); }
  g.save(); g.strokeStyle = INK; g.lineWidth = 22; cloud(); g.stroke(); g.fillStyle = '#fffdf6'; cloud(); g.fill(); g.restore();
  // brain (left) with a face
  const bx = 220, by = 450; g.fillStyle = '#f5a3b8'; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.ellipse(bx, by, 112, 86, 0, 0, 6.29); g.fill(); g.stroke();
  g.strokeStyle = '#d4708a'; g.lineWidth = 8; g.lineCap = 'round'; for (const [a, b, c, d] of [[140, 410, 190, 380], [200, 395, 250, 420], [260, 380, 300, 410], [150, 470, 190, 500], [250, 480, 300, 460], [200, 520, 240, 530]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, b - 30, c, d); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; const happy = (o.yes || 0) > 0.2; for (const sx of [-34, 34]) { g.beginPath(); if (happy) g.arc(bx + sx, by + 8, 14, Math.PI * 1.1, Math.PI * 1.9); else { g.fillStyle = INK; g.arc(bx + sx, by + 8, 8, 0, 6.29); g.fill(); } g.stroke(); }
  g.beginPath(); g.arc(bx, by + 34, 22, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  // BECAUSE token sliding into the brain
  const t = o.tin || 0; if (t > 0 && t < 1.05) { const x = lerp(150, bx, eo(Math.min(1, t))), y = lerp(250, 400, eo(Math.min(1, t))); g.save(); g.globalAlpha = t > 0.92 ? Math.max(0, (1.05 - t) / 0.13) : Math.min(1, t * 5); const sc_ = t > 0.7 ? 1 - (t - 0.7) * 1.4 : 1; g.translate(x, y); g.scale(sc_, sc_); g.translate(-x, -y); g.font = '900 52px MB, Arial Black, Arial'; const w = g.measureText('BECAUSE').width + 30;
    g.fillStyle = '#ffd23a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.roundRect(x - w / 2, y - 36, w, 72, 16); g.stroke(); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BECAUSE', x, y + 2); g.restore(); }
  // YES stamp
  if ((o.yes || 0) > 0) { const s = bk(Math.min(1, o.yes * 1.4), 2.2) * (1.6 - 0.6 * Math.min(1, o.yes * 1.4)); g.save(); g.translate(420, 370); g.rotate(-0.18); g.scale(s, s); g.lineWidth = 12; g.strokeStyle = '#2e9a4e'; g.beginPath(); g.roundRect(-110, -62, 220, 124, 18); g.stroke();
    g.font = '900 104px MB, Arial Black, Arial'; g.fillStyle = '#2e9a4e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YES', 0, 6); g.restore(); }
  // the reason check (a sleepy magnifier) + the reason slip that goes straight into the bin
  const mx = 455, my = 520; g.save(); g.translate(mx, my); g.rotate(0.5); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = '#6a4428'; g.beginPath(); g.roundRect(-10, 44, 20, 70, 6); g.fill(); g.stroke(); g.fillStyle = '#cfe6f2'; g.beginPath(); g.arc(0, 0, 50, 0, 6.29); g.fill(); g.stroke(); g.restore();
  g.lineWidth = 6; g.strokeStyle = INK; for (const sx of [-16, 16]) { g.beginPath(); g.moveTo(mx + sx - 9, my - 2); g.lineTo(mx + sx + 9, my - 2); g.stroke(); } g.font = '900 30px MB, Arial Black, Arial'; g.fillStyle = INK; g.textAlign = 'center'; g.fillText('CHECK', mx + 34, my + 92);
  if ((o.zz || 0) > 0) { g.save(); g.globalAlpha = Math.min(1, o.zz * 3); g.font = '900 44px MB, Arial Black, Arial'; g.fillStyle = '#4a6ad8'; for (let i = 0; i < 3; i++) { const u = (o.zz * 1.5 + i / 3) % 1; g.globalAlpha = Math.min(1, o.zz * 3) * (1 - u); g.fillText('Z', mx + 40 + u * 60, my - 60 - u * 90 - i * 4); } g.restore(); }
  const bnx = 250, bny = 640; g.fillStyle = '#6a7a3a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(bnx - 44, bny - 40); g.lineTo(bnx + 44, bny - 40); g.lineTo(bnx + 34, bny + 44); g.lineTo(bnx - 34, bny + 44); g.closePath(); g.fill(); g.stroke();
  const sl = o.slip || 0; if (sl > 0 && sl < 1) { const u = eo(Math.min(1, sl / 0.55)), v = clamp((sl - 0.55) / 0.45); let x = lerp(470, 400, u), y = lerp(250, 420, u); if (v > 0) { x = lerp(400, bnx, v); y = lerp(420, bny - 30, v * v); }
    g.save(); g.translate(x, y); g.rotate(-0.08 + v * 1.2); g.scale(1.25 - 0.8 * v, 1.25 - 0.8 * v); g.fillStyle = '#fbf8f0'; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.roundRect(-120, -42, 240, 84, 8); g.fill(); g.stroke();
    g.fillStyle = '#c8322e'; g.font = '900 26px MB, Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE REASON:', 0, -16); g.fillStyle = INK; g.font = '900 22px MB, Arial Black, Arial'; g.fillText('"I HAVE TO MAKE COPIES"', 0, 16); g.restore(); }
  g.restore(); };
const clockDraw = (p, t) => { const g = p.g; g.save(); g.translate(300, 500); const s = bk(Math.min(1, t * 3), 2); g.scale(s, s); g.rotate(0.15 * Math.sin(t * 40)); g.lineWidth = 16; g.strokeStyle = INK; g.fillStyle = '#e8463a';
  for (const sx of [-1, 1]) { g.beginPath(); g.arc(sx * 110, -150, 50, 0, 6.29); g.fill(); g.stroke(); } g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(0, 0, 170, 0, 6.29); g.fill(); g.stroke(); g.lineCap = 'round'; g.lineWidth = 18;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -110); g.stroke(); const a = t * 25; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * 130, -Math.cos(a) * 130); g.stroke(); g.restore(); };
const shockLines = (p, t, col = '#ffd23a', n = 14) => { const g = p.g; g.save(); g.globalAlpha = Math.min(1, (1 - t) * 2.5); g.lineCap = 'round';
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (i % 2) * 0.12, e = eo(Math.min(1, t * 1.6)), r0 = 150 + 70 * e, r1 = r0 + (i % 2 ? 60 : 110) * (1 - 0.5 * t);
    g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(300 + Math.cos(a) * r0, 500 + Math.sin(a) * r0); g.lineTo(300 + Math.cos(a) * r1, 500 + Math.sin(a) * r1); g.stroke();
    g.strokeStyle = col; g.lineWidth = 14; g.stroke(); } g.restore(); };
const nopeX = (p, t) => { const g = p.g; g.save(); g.translate(300, 500); const s = bk(Math.min(1, t * 2.5), 2.2); g.scale(s, s); g.rotate(-0.1); g.lineCap = 'round';
  for (const [w, c] of [[70, INK], [46, '#e8463a']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); } g.restore(); };

// ---------- the board over time (all shots read the same function) ----------
const flipTo = (f, f0, len, v) => (f < f0 ? null : v * smooth(clamp((f - f0) / len)));
const hiAt = (f, f0, len = 40) => (f < f0 ? 0 : f < f0 + len ? Math.min(1, (f - f0) / 6) : Math.max(0, 1 - (f - f0 - len) / 12));
const boardAt = (f) => { const V = [[flipTo(f, 497, 15, 60), flipTo(f, 1017, 13, 24)], [flipTo(f, 612, 15, 94), flipTo(f, 1038, 12, 42)], [flipTo(f, 768, 15, 93), flipTo(f, 984, 12, 24)]];
  const same = sstep(1024, 1034, f), H = [[hiAt(f, 497), Math.max(hiAt(f, 1017, 20), same)], [hiAt(f, 612), hiAt(f, 1038, 14) * 0.6], [hiAt(f, 768), Math.max(hiAt(f, 984), same)]];
  const R_ = '#e0463a'; return { v: V.map((r) => r.map((x) => (x == null ? null : q(x, 2)))), hi: H.map((r) => r.map((x) => q(x, 2))), hc: [['#f2c23a', R_], ['#3aa05a', '#3aa05a'], ['#f2c23a', R_]], colA: [1, q(0.35 + 0.65 * sstep(906, 916, f), 2)], same: q(same, 2) }; };
// copier state
const copAt = (f) => { let scan = null, glow = 0, out = 2, press = 0, count = 2, ready = 1;
  if (f < 300) { press = pulse(f, 132, 8); const s = (f - 134) / 18; if (s >= 0 && s <= 1) { scan = -1 + 2 * s; glow = 1.8 * Math.sin(Math.PI * s); ready = (f >> 2) % 2; } out = 2 + (f >= 142) + (f >= 147) + (f >= 152); count = out; }
  return { lid: 0, scan, glow: q(glow, 2), out, press: q(press, 2), count, ready }; };

// =============================== 0. HOOK: HE CUTS THE LINE WITH A DUMB EXCUSE (0-162) ===============================
shot(0, { at: 0, set: 'lib', light: 'lib', note: 'Frame 0: the line-cutter leans in at the front of the copier line with 5 pages up and a bubble "...BECAUSE I HAVE TO MAKE COPIES!" — the woman at the copier and the queue happily wave him through. He takes the copier; "And it worked": scan flash, copies drop into the tray, thumbs up.',
  cam: hcam([[0, ...C0], [70, [0.3, 1.52, 1.45], [-0.3, 1.2, -2.5], 46], [120, [-0.05, 1.5, 0.9], [-0.66, 1.2, -2.7], 46], [162, [-0.1, 1.52, 0.75], [-0.66, 1.25, -2.7], 46]]), noFix: true,
  focus: (k) => k.f < 60 ? [-0.3, 1.4, -2.0] : [-0.6, 1.3, -2.7], kicks: [[139, 0.35]],
  w: (k) => ({ cop: copAt(k.f), board: boardAt(0) }),
  act: (k, A) => { const f = k.f, u = sstep(14, 58, f); let c;
    if (f < 120) c = { ...CUTO, expr: f < 75 ? 'smug' : 'wink', facing: lerp(-0.55, -0.2, u) }; else if (f < 134) c = { expr: 'smug', R: 'reach', lift: 0.1, prop: 'sheets', pages: 5, propHand: 'L', facing: -0.6 }; else c = { expr: 'cheer', R: 'up', L: 'hold', prop: 'sheets', pages: 5, propHand: 'L', facing: 0.2 };
    if (f < 3) c.blink = 0; A('cutter', lerp3(CUT0, SPOT, u), c, { dy: 0.09 * pulse(f, 137, 12) });
    const w = sstep(10, 50, f); const s = f < 3 ? { ...SUBO, blink: 0 } : f < 120 ? { ...SUBO, facing: lerp(0.55, 0.6, w) } : { expr: 'smile', L: 'hip', R: 'hold', prop: 'sheets', pages: 30, label: false, facing: 0.5 };
    A('subj', lerp3(W0, ASIDE, w), s, { dy: 0 });
    Q.forEach((p, i) => { const o = { ...QO[i] }; if (f < 3) o.blink = 0; if (f > 60 && f < 90 && i === 1) o.headTilt = 6 * Math.sin((f - 60) / 30 * Math.PI); A(['q1', 'q2', 'q3'][i], p, o); }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f, cp = lerp3(CUT0, SPOT, sstep(14, 58, f));
    bubbleFX(FX, [cp[0], 2.14, cp[2] + 0.02], { lines: ['BECAUSE I HAVE', 'TO MAKE COPIES!'], hi: 'BECAUSE', pop: f < 120 ? 1 : 1 - clamp((f - 120) / 8), big: q(0.25 * pulse(f, 85, 16), 2), tail: -0.3 }, 0.7);
    pp('ok', T.fxSparkle, [-0.62, 1.12, -3.2], 0.16, 138, 18); pp('ok2', T.fxSparkle, [-0.35, 1.3, -3.1], 0.12, 146, 16);
    for (let i = 0; i < 4; i++) { const f0 = 139 + i * 4, u = (f - f0) / 22; if (u >= 0 && u <= 1) { const P = [-0.78 + i * 0.12 + 0.3 * u * (i % 2 ? 1 : -1), 1.0 + 0.85 * Math.sin(Math.PI * Math.min(1, u * 0.85)) + 0.1 * u, -3.0 + 0.35 * u]; FX('cp' + i + q(u, 2), (p) => copySheet(p, u, i), P, 0.21, { order: 6 }); } } } });
// a fresh copy flying out of the copier (fluttering sheet)
const copySheet = (p, u, i) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate((i % 2 ? 1 : -1) * (0.3 + 1.6 * u)); g.scale(1, 0.75 + 0.25 * Math.cos(u * 12 + i)); g.lineJoin = 'round';
  g.fillStyle = '#fffdf6'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-150, -200, 300, 400, 10); g.fill(); g.stroke(); g.fillStyle = '#8a96a8'; for (let k = 0; k < 6; k++) g.fillRect(-100, -130 + k * 48, k % 2 ? 140 : 200, 14); g.restore(); };

// =============================== 1. RE-HOOK: "IT WASN'T LUCK. IT WAS ONE WORD." (163-229) ===============================
const RB = [SPOT[0], 2.14, SPOT[2] + 0.02];
shot(3, { at: 163, set: 'lib', light: 'lib', note: 'Freeze-feel: scene desaturates, camera rises to the bubble; on "luck" the other words fall out; on "one word" BECAUSE grows and glows. White flash out to 1978.',
  lmod: { sat: 0.35, vig: 0.42 }, cam: hcam([[163, [-0.1, 1.52, 0.75], [-0.66, 1.25, -2.7], 46], [180, [-0.15, 1.98, 0.7], [-0.2, 1.98, -2.7], 42], [229, [-0.18, 2.0, 0.45], [-0.2, 2.02, -2.7], 41]]), noFix: true,
  focus: RB, kicks: [[37, 0.3]],
  w: (k) => ({ cop: copAt(160), board: boardAt(0) }),
  act: (k, A) => { const f = k.f; A('cutter', SPOT, { expr: f < 195 ? 'cheer' : 'wow', R: f < 195 ? 'up' : 'hip', L: 'hold', prop: 'sheets', pages: 5, propHand: 'L', facing: 0.2 }); A('subj', ASIDE, { expr: 'smile', L: 'hip', R: 'hold', prop: 'sheets', pages: 30, label: false, facing: 0.5 }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; bubbleFX(FX, RB, { lines: ['BECAUSE I HAVE', 'TO MAKE COPIES!'], hi: 'BECAUSE', pop: 1, drop: q(clamp((f - 174) / 22), 2), big: q(sstep(197, 208, f), 2), tail: -0.5 }, 0.6);
    pp('w1', T.fxSparkle, [RB[0] - 0.25, RB[1] + 0.12, RB[2] + 0.05], 0.1, 205, 16); pp('w2', T.fxSparkle, [RB[0] + 0.3, RB[1] - 0.05, RB[2] + 0.05], 0.09, 209, 16); } });

// =============================== 2. 1978: PSYCHOLOGISTS SEND A STRANGER TO THE COPIER (230-388) ===============================
const PA = [2.05, 0, -0.5], PB = [2.5, 0, -0.32], STR0 = [1.55, 0, -0.85];
shot(5, { at: 230, set: 'lib', light: 'lib78', flash: 0.95, note: 'Time jump (flash) to 1978: two fictional psychologists peek from behind a book stack with a clipboard; one nudges the stranger (same guy) toward the library copier where a woman is copying.',
  cam: hcam([[230, [2.4, 1.5, 3.1], [1.95, 1.25, -1.0], 46], [305, [2.3, 1.5, 2.9], [1.85, 1.25, -1.0], 46], [340, [1.85, 1.5, 2.55], [0.85, 1.22, -1.75], 46], [388, ...C2S]]), noFix: true,
  focus: (k) => k.f < 320 ? [2.25, 1.35, -0.45] : [lerp(STR0[0], STR[0], sstep(315, 372, k.f)), 1.35, lerp(STR0[2], STR[2], sstep(315, 372, k.f))],
  w: (k) => ({ cop: copAt(400), board: boardAt(0) }),
  ov: (k) => { const f = k.f; const o = {}; if (f >= 232 && f < 286) { o.year = '1978'; o.ya = clamp((f - 232) / 8) * (1 - sstep(278, 285, f)); } if (f >= 240 && f < 388) { o.fact = 'Langer, Blank & Chanowitz, 1978'; o.fa = clamp((f - 240) / 8) * (1 - sstep(378, 387, f)); } return o.year || o.fact ? o : null; },
  act: (k, A) => { const f = k.f; let a, b;
    a = f < 300 ? { expr: 'focus', R: 'hold', prop: 'clipboard', facing: -0.6 } : { expr: 'smug', R: 'hold', prop: 'clipboard', facing: -0.6 };
    b = f < 285 ? { expr: 'smug', L: 'hip', facing: -0.5 } : f < 330 ? { expr: 'proud', R: 'point', facing: -0.7 } : { expr: 'smug', R: 'thumb', facing: -0.4 };
    A('psyA', PA, a); A('psyB', PB, b);
    const u = sstep(312, 372, f); const c = f < 312 ? { expr: 'hopeful', R: 'hold', prop: 'sheets', pages: 5, facing: -0.3 } : { expr: 'smug', R: 'hold', prop: 'sheets', pages: 5, facing: -0.7, step: 0 };
    A('cutter', lerp3(STR0, STR, u), c);
    A('subj', S0, { expr: 'focus', R: 'hold', prop: 'sheets', pages: 30, label: false, facing: -0.5 }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); pp('cm', T.fxSparkle, [-0.55, 1.05, -3.1], 0.14, 353, 18); pp('cb', T.fxSparkle, [2.2, 1.3, -0.4], 0.1, 300, 14); } });

// =============================== 3. "FIVE PAGES ... ASKED TO GO FIRST ... NO REASON: 60%" (389-541) ===============================
const DSP = (f, ex = {}) => ({ cop: copAt(400), board: boardAt(f), ...ex });
const subjStudy = (expr, extra = {}) => ({ expr, R: 'hold', prop: 'sheets', pages: 30, label: false, facing: 0.5, ...extra });
shot(8, { at: 389, set: 'lib', light: 'lib78', note: 'Two-shot at the copier: he shows his 5 pages, asks to go first (bubble, NO REASON chip); whip to the board: 5 PAGES / NO REASON flips to 60%.',
  cam: hcam([[389, ...C2S], [480, [-0.12, 1.46, 0.9], [-0.42, 1.22, -2.5], 46], [490, [-0.25, 1.46, 0.85], [-0.7, 1.25, -2.6], 46, 0, 'stop'], [499, [-2.62, 1.45, 0.0], [-2.75, 1.4, -4.16], 46, -2, 'stop'], [541, [-2.62, 1.45, -0.25], [-2.75, 1.4, -4.16], 46, 0]]), noFix: true,
  focus: (k) => k.f < 492 ? [-0.3, 1.35, -2.45] : B_.board, kicks: [[123, 0.25]],
  w: (k) => DSP(k.f),
  act: (k, A) => { const f = k.f; const c = f < 426 ? { expr: 'hopeful', R: 'up', prop: 'sheets', pages: 5, fan: q(sstep(392, 404, f), 2), facing: -0.6 } : { expr: 'hopeful', R: 'point', L: 'hold', prop: 'sheets', pages: 5, propHand: 'L', facing: -0.6 };
    A('cutter', STR, c); A('subj', S0, subjStudy(f < 464 ? 'focus' : f < 494 ? 'puzzled' : 'meh', { facing: 0.5 })); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; pp('p5', T.fxSparkle, [STR[0] + 0.2, 1.75, STR[2] + 0.05], 0.1, 396, 14);
    if (f >= 426 && f < 492) bubbleFX(FX, BUB(), { lines: ['EXCUSE ME,', 'MAY I GO FIRST?'], pop: q(clamp((f - 426) / 7), 2), tail: 0.95, badge: f >= 466 ? { t: 'NO REASON', c: '#5a6688' } : null }, 0.6);
    pp('b60', (p, t) => shockLines(p, t, '#f2c23a', 12), [B_.board[0] - 0.33, B_.board[1] + 0.34, B_.board[2] + 0.06], 0.32, 512, 14); } });

// =============================== 4. REAL REASON: "BECAUSE I'M IN A RUSH" → 94% (542-650) ===============================
shot(12, { at: 542, set: 'lib', light: 'lib78', note: 'Whip back to the two-shot: he checks the time, sweating; bubble "BECAUSE I\'M IN A RUSH!" (REAL chip); she softens and steps aside; whip to the board: 94%.',
  cam: hcam([[542, [-0.6, 1.46, 0.8], [-0.7, 1.25, -2.6], 46, 2], [552, ...C2S], [598, [-0.12, 1.46, 0.9], [-0.42, 1.22, -2.5], 46, 0, 'stop'], [608, [-2.62, 1.45, 0.0], [-2.75, 1.4, -4.16], 46, -2, 'stop'], [650, [-2.62, 1.45, -0.25], [-2.75, 1.4, -4.16], 46]]), noFix: true,
  focus: (k) => k.f < 602 ? [-0.3, 1.35, -2.45] : B_.board, kicks: [[70, 0.2]],
  w: (k) => DSP(k.f),
  act: (k, A) => { const f = k.f; A('cutter', STR, { expr: f < 572 ? 'worried' : 'sweat', R: f < 572 ? 'hold' : 'up', L: 'hold', prop: 'sheets', pages: 5, propHand: 'L', facing: -0.6 }, { dy: 0.02 * Math.abs(Math.sin(f * 0.5)) * (f > 548 && f < 600 ? 1 : 0) });
    A('subj', f < 590 ? S0 : lerp3(S0, [-1.05, 0, -2.52], sstep(590, 604, f)), f < 586 ? subjStudy('focus') : { expr: 'soft', R: 'offer', L: 'hold', prop: 'sheets', pages: 30, label: false, propHand: 'L', facing: 0.55 }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; pp('clk', clockDraw, [STR[0] + 0.3, 1.55, STR[2] + 0.12], 0.16, 547, 30);
    if (f >= 572 && f < 604) bubbleFX(FX, BUB(), { lines: ['BECAUSE', "I'M IN A RUSH!"], hi: 'BECAUSE', pop: q(clamp((f - 572) / 7), 2), tail: 0.95, badge: { t: 'REAL', c: '#3aa05a' } }, 0.6);
    pp('b94', (p, t) => shockLines(p, t, '#3aa05a', 12), [B_.board[0] - 0.33, B_.board[1] + 0.06, B_.board[2] + 0.06], 0.32, 627, 14); } });

// =============================== 5. FAKE REASON: "BECAUSE I HAVE TO MAKE COPIES" — "WELL... OBVIOUSLY." → 93% (651-807) ===============================
shot(15, { at: 651, set: 'lib', light: 'lib78', note: 'Whip back: smug, he gives the fake reason (FAKE chip). She deadpans to camera holding her own copies ("Well... obviously."), then cheerfully lets him go anyway; whip to the board: 93% with shock lines.',
  cam: hcam([[651, [-0.6, 1.46, 0.8], [-0.7, 1.25, -2.6], 46, 2], [661, ...C2S], [726, [-0.12, 1.46, 0.9], [-0.42, 1.22, -2.5], 46, 0, 'stop'], [738, [-0.72, 1.42, 0.45], [-0.85, 1.25, -2.66], 46], [762, [-0.74, 1.42, 0.3], [-0.85, 1.26, -2.66], 46, 0, 'stop'],
    [771, [-2.62, 1.45, 0.0], [-2.75, 1.4, -4.16], 46, 2, 'stop'], [807, [-2.62, 1.45, -0.25], [-2.75, 1.4, -4.16], 46]]), noFix: true,
  focus: (k) => k.f < 728 ? [-0.3, 1.35, -2.45] : k.f < 766 ? [S0[0], 1.3, S0[2]] : B_.board, kicks: [[117, 0.35]],
  w: (k) => DSP(k.f),
  act: (k, A) => { const f = k.f; A('cutter', STR, { expr: f < 683 ? 'wink' : 'smug', R: f < 683 ? 'thumb' : 'up', L: 'hold', prop: 'sheets', pages: 5, propHand: 'L', facing: -0.6 });
    let s = f < 730 ? subjStudy('focus') : f < 762 ? { expr: 'meh', R: 'up', prop: 'sheets', pages: 30, label: false, facing: 0 } : { expr: 'happy', R: 'offer', L: 'hold', prop: 'sheets', pages: 30, label: false, propHand: 'L', facing: 0.55 };
    A('subj', S0, s, { dy: 0.04 * pulse(f, 762, 10) }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; if (f >= 683 && f < 730) bubbleFX(FX, BUB(), { lines: ['BECAUSE I HAVE', 'TO MAKE COPIES.'], hi: 'BECAUSE', pop: q(clamp((f - 683) / 7), 2), tail: 0.95, badge: { t: 'FAKE', c: '#e0463a' } }, 0.6);
    pp('b93', (p, t) => shockLines(p, t, '#f2c23a', 14), [B_.board[0] - 0.33, B_.board[1] - 0.22, B_.board[2] + 0.06], 0.36, 783, 16); pp('cf', (p, t) => T.fxConfetti(p, t, 3), [B_.board[0], B_.board[1] + 0.3, B_.board[2] + 0.2], 0.7, 783, 24); } });

// =============================== 6. "YOUR BRAIN HEARS 'BECAUSE'... AND STOPS CHECKING THE REASON." (808-905) ===============================
const TB = [-0.42, 2.1, -2.55];
shot(19, { at: 808, set: 'lib', light: 'lib78', note: 'Medium on the woman, dazed autopilot smile; a thought bubble: BECAUSE slides into her brain -> big green YES stamp; the reason slip floats past a sleeping CHECK magnifier straight into the bin.',
  cam: hcam([[808, [-0.35, 1.62, 0.45], [-0.62, 1.6, -2.6], 44], [905, [-0.38, 1.62, 0.15], [-0.62, 1.6, -2.6], 44]]), noFix: true,
  focus: [-0.62, 1.6, -2.6], kicks: [[25, 0.3]],
  w: (k) => DSP(k.f),
  act: (k, A) => { const f = k.f; A('subj', S0, { expr: f < 830 ? 'smile' : f < 862 ? 'happy' : 'dazed', R: 'hold', prop: 'sheets', pages: 30, label: false, facing: 0.4 }); },
  fx: (k, FX) => { const f = k.f; const o = { pop: q(clamp((f - 808) / 8), 2), tin: q(clamp((f - 815) / 16), 2), yes: q(clamp((f - 830) / 10), 2), slip: q(clamp((f - 852) / 34), 2), zz: q(clamp((f - 862) / 40), 2) };
    FX('think' + JSON.stringify(o), (p) => thinkDraw(p, o), TB, 0.62, { order: 6 }); } });

// =============================== 7. TWENTY PAGES: THE FAKE REASON FLOPS → 24% = NO REASON (906-1063) ===============================
shot(21, { at: 906, set: 'lib', light: 'lib78', wipe: 'books', wd: 0.55, note: 'Book-cart wipe; he comes back with a fat 20-page stack: same fake reason, she crosses her arms (NOPE, the bubble sags). Whip to the board: 20 PAGES / FAKE 24% then NO REASON 24% (SAME), REAL 42% shown quietly.',
  cam: hcam([[906, [0.05, 1.46, 1.15], [-0.42, 1.2, -2.5], 46], [970, [-0.1, 1.46, 0.9], [-0.42, 1.22, -2.5], 46, 0, 'stop'], [980, [-2.62, 1.45, 0.0], [-2.75, 1.4, -4.16], 46, -2, 'stop'], [1063, [-2.62, 1.45, -0.35], [-2.75, 1.4, -4.16], 46]]), noFix: true,
  focus: (k) => k.f < 974 ? [-0.3, 1.35, -2.45] : B_.board, kicks: [[7, 0.2], [53, 0.3]],
  w: (k) => DSP(k.f),
  act: (k, A) => { const f = k.f; A('cutter', STR, { expr: f < 944 ? 'hopeful' : f < 958 ? 'smug' : 'sadR', R: 'up', prop: 'sheets', pages: 20, fan: q(sstep(908, 920, f), 2), facing: -0.6 }, { dy: 0.04 * pulse(f, 910, 10) });
    A('subj', S0, f < 952 ? subjStudy('skeptic') : { expr: 'stubborn', L: 'cross', R: 'cross', facing: 0.45 }, { dy: 0.03 * pulse(f, 952, 8) }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; if (f >= 944 && f < 977) bubbleFX(FX, BUB(), { lines: ['BECAUSE I HAVE', 'TO MAKE COPIES.'], hi: 'BECAUSE', pop: q(clamp((f - 944) / 6), 2), sag: q(sstep(958, 972, f), 2), tail: 0.95, badge: { t: 'FAKE', c: '#e0463a' } }, 0.6);
    pp('nx', nopeX, [S0[0] + 0.02, 1.92, S0[2] + 0.12], 0.22, 954, 24); pp('p20', T.fxSparkle, [STR[0] + 0.2, 1.8, STR[2] + 0.05], 0.1, 912, 14);
    pp('b24', (p, t) => shockLines(p, t, '#e0463a', 12), [B_.board[0] + 0.33, B_.board[1] - 0.22, B_.board[2] + 0.06], 0.3, 996, 14); pp('b24b', (p, t) => shockLines(p, t, '#e0463a', 12), [B_.board[0] + 0.33, B_.board[1] + 0.34, B_.board[2] + 0.06], 0.3, 1030, 14); } });

// =============================== 8. "SO NEXT TIME YOU HEAR 'BECAUSE'... CHECK THE REASON." → LOOP (1064-1203 == frame 0) ===============================
shot(25, { at: 1064, set: 'lib', light: 'lib', wipe: 'books', wd: 0.55, wdir: -1, note: 'Book-cart wipe back to today: he tries again ("BECAUSE..."), she checks the reason with a magnifier. Wipe at 1147: the copier line again; he walks in past the queue into the exact frame-0 pose (seamless loop).',
  cam: hcam([[1064, [0.05, 1.46, 1.15], [-0.42, 1.22, -2.5], 46], [1140, [-0.1, 1.48, 0.85], [-0.42, 1.26, -2.5], 46]]), noFix: true,
  focus: [-0.3, 1.4, -2.45],
  w: (k) => ({ cop: copAt(400), board: boardAt(0) }),
  act: (k, A) => { const f = k.f; A('cutter', [STR[0] + 0.05, 0, -2.85], { expr: f < 1110 ? 'smug' : 'gulp', R: 'up', prop: 'sheets', pages: 5, facing: -0.6 });
    A('subj', S0, f < 1096 ? subjStudy('skeptic') : { expr: 'squint', R: 'reach', lift: 0.35, prop: 'magnifier', magA: -0.9, facing: 0.6 }); },
  fx: (k, FX, pp0, T) => { const pp = (a, b, c, d, f0, l) => pp0(a, b, c, d, f0 - k.S.a, l); const f = k.f; if (f >= 1086) bubbleFX(FX, BUB(), { lines: f < 1118 ? ['BECAUSE...'] : ['BECAUSE...', '...WHY?'], hi: 'BECAUSE', pop: q(clamp((f - 1086) / 7), 2), tail: 0.95 }, 0.6); } });
shot(27, { at: 1147, set: 'lib', light: 'lib', wipe: 'books', wd: 0.5, note: 'Loop: the copier line as in frame 0; the cutter steps in from the right past the queue and freezes into the frame-0 pose as his bubble pops; camera lands exactly on the frame-0 framing.',
  cam: hcam([[1147, [1.1, 1.58, 2.5], [0.35, 1.2, -2.2], 46], [1203, ...C0]]), noFix: true,
  focus: (k) => [lerp(0.6, -0.3, sstep(1150, 1192, k.f)), 1.4, -2.0],
  w: (k) => ({ cop: copAt(0), board: boardAt(0) }),
  act: (k, A) => { const f = k.f, u = sstep(1149, 1190, f); const p = lerp3([0.75, 0, -1.6], CUT0, u);
    const c = f < 1188 ? { expr: 'smug', R: 'hold', prop: 'sheets', pages: 5, facing: -0.55 } : { ...CUTO }; if (f > TOTAL - 4) c.blink = 0; A('cutter', p, c);
    const s = f < 1180 ? { expr: 'smile', R: 'hold', L: 'hold', facing: 0.55 } : { ...SUBO }; if (f > TOTAL - 4) s.blink = 0; A('subj', W0, s);
    Q.forEach((qp, i) => { const o = { ...QO[i] }; if (f > TOTAL - 4) o.blink = 0; A(['q1', 'q2', 'q3'][i], qp, o); }); },
  fx: (k, FX) => { const f = k.f; if (f >= 1188) bubbleFX(FX, [CUT0[0], 2.14, CUT0[2] + 0.02], { lines: ['BECAUSE I HAVE', 'TO MAKE COPIES!'], hi: 'BECAUSE', pop: q(clamp((f - 1188) / 12), 2), big: 0, tail: -0.3 }, 0.7); } });
