// Realistic hand props, painted on the character cards: foil chocolates, wicker basket, leather check presenter,
// clipboard, pencil, pen, gift box. Thin dark outline so they sit in the cartoon world without looking pasted on.
const OLP = '#2a1c18';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const ln = (g, pts, w, c) => { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.lineWidth = w; g.strokeStyle = c; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const mk = (seed) => { let s = seed | 0 || 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
const softShadow = (g, x, y, w, h, a = 0.35) => { g.save(); const gr = g.createRadialGradient(x, y, 0, x, y, w); gr.addColorStop(0, `rgba(20,10,6,${a})`); gr.addColorStop(1, 'rgba(20,10,6,0)'); g.fillStyle = gr; g.translate(x, y); g.scale(1, h / w); g.translate(-x, -y); g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.restore(); };

// gold-foil wrapped chocolate with a printed paper band
export function chocolate(g, x, y, rot = 0, sc = 1, band = '#6a2a1a', seed = 3) {
  const R = mk(seed); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  softShadow(g, 2, 13, 22, 5, 0.3);
  // folded end flaps
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 15, -11); g.lineTo(s * 21, -7); g.lineTo(s * 21, 7); g.lineTo(s * 15, 11); g.closePath();
    const fg = g.createLinearGradient(0, -11, 0, 11); fg.addColorStop(0, '#f6dc7a'); fg.addColorStop(0.5, '#a8781e'); fg.addColorStop(1, '#5e3e0c'); g.fillStyle = fg; g.fill(); g.lineWidth = 1.6; g.strokeStyle = OLP; g.stroke();
    ln(g, [[s * 17, -6], [s * 20, 0], [s * 17, 6]], 1, 'rgba(255,240,190,0.6)'); }
  rr(g, -16, -12, 32, 24, 4);
  const mg = g.createLinearGradient(-10, -12, 6, 12); [[0, '#fff6c4'], [0.18, '#e8c04a'], [0.36, '#9a6a12'], [0.55, '#f2d470'], [0.72, '#b8862a'], [1, '#6e480e']].forEach(([o, c]) => mg.addColorStop(o, c)); g.fillStyle = mg; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 9; i++) { const a = -16 + R() * 32, b = -12 + R() * 24; ln(g, [[a, b], [a + (R() - 0.5) * 14, b + (R() - 0.5) * 10]], 0.9, R() > 0.5 ? 'rgba(255,250,215,0.55)' : 'rgba(70,40,5,0.35)'); }
  const sp = g.createRadialGradient(-8, -6, 0, -8, -6, 9); sp.addColorStop(0, 'rgba(255,255,255,0.95)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.fillRect(-16, -12, 32, 24);
  // paper band with tiny print
  g.fillStyle = band; g.fillRect(-7, -13, 14, 26); const bg = g.createLinearGradient(-7, 0, 7, 0); bg.addColorStop(0, 'rgba(0,0,0,0.25)'); bg.addColorStop(0.4, 'rgba(255,255,255,0.18)'); bg.addColorStop(1, 'rgba(0,0,0,0.3)'); g.fillStyle = bg; g.fillRect(-7, -13, 14, 26);
  ln(g, [[-7, -9], [7, -9]], 1, '#e8c86a'); ln(g, [[-7, 9], [7, 9]], 1, '#e8c86a');
  g.beginPath(); g.arc(0, 0, 3.6, 0, 7); g.fillStyle = '#f2d27a'; g.fill(); ln(g, [[-3.5, 5.5], [3.5, 5.5]], 0.8, 'rgba(255,235,190,0.8)'); ln(g, [[-3, -5.5], [3, -5.5]], 0.8, 'rgba(255,235,190,0.8)');
  g.restore();
  rr(g, -16, -12, 32, 24, 4); g.lineWidth = 2; g.strokeStyle = OLP; g.stroke();
  g.restore();
}

// woven wicker basket with braided rim and handle, chocolates inside
export function basket(g, x, y, nC = 6, band, seed = 5) {
  const R = mk(seed), bw = 100, bh = 54; g.save(); g.translate(x, y);
  softShadow(g, 0, bh + 4, 54, 8, 0.35);
  const braid = (pts, w) => { ln(g, pts, w + 3, OLP); ln(g, pts, w, '#b07a36'); for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]]; const n = Math.max(1, Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6)); for (let k = 0; k < n; k++) { const u = k / n, px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; ln(g, [[px - 2.5, py - w * 0.45], [px + 2.5, py + w * 0.45]], 2.2, k % 2 ? '#e8b868' : '#7a4c1a'); } } };
  // handle (behind)
  const hp = []; for (let i = 0; i <= 24; i++) { const t = i / 24; hp.push([-bw / 2 + 10 + (bw - 20) * t, -Math.sin(Math.PI * t) * 34]); } braid(hp, 7);
  // inside back wall shadow + chocolates
  g.beginPath(); g.ellipse(0, 0, bw / 2 - 2, 9, 0, Math.PI, 0); g.fillStyle = '#4a2a0e'; g.fill();
  for (let i = 0; i < nC; i++) chocolate(g, -30 + (i % 4) * 20, -5 - Math.floor(i / 4) * 9, ((i * 37) % 10 - 5) * 0.08, 0.68, band, seed + i);
  // body: curved trapezoid
  const body = () => { g.beginPath(); g.moveTo(-bw / 2, 0); g.lineTo(bw / 2, 0); g.quadraticCurveTo(bw / 2 - 4, bh * 0.6, bw / 2 - 13, bh); g.quadraticCurveTo(0, bh + 7, -bw / 2 + 13, bh); g.quadraticCurveTo(-bw / 2 + 4, bh * 0.6, -bw / 2, 0); g.closePath(); };
  body(); g.fillStyle = '#7a4a1a'; g.fill(); g.save(); g.clip();
  // over-under weave: rows of rounded strands between vertical stakes
  const row = 8, col = 13; for (let r = 0, yy = 2; yy < bh + 8; r++, yy += row) for (let c = 0, xx = -bw / 2 - 6; xx < bw / 2 + 6; c++, xx += col) {
    const over = (r + c) % 2 === 0, x0 = xx + (over ? 0 : 1), w = col - 1.5; rr(g, x0, yy, w, row - 1.4, 3.5);
    const sg = g.createLinearGradient(0, yy, 0, yy + row); sg.addColorStop(0, over ? '#f2c47a' : '#c8924a'); sg.addColorStop(0.5, over ? '#d49a4e' : '#a06c2e'); sg.addColorStop(1, over ? '#8a5620' : '#6a3e14'); g.fillStyle = sg; g.fill();
    if (over && R() > 0.4) ln(g, [[x0 + 2, yy + 1.6], [x0 + w - 3, yy + 1.6]], 1, 'rgba(255,235,190,0.55)'); }
  for (let xx = -bw / 2 - 6 + col; xx < bw / 2 + 6; xx += col) ln(g, [[xx - 0.5, 0], [xx - 2 * Math.sign(xx), bh + 6]], 1.4, 'rgba(60,30,8,0.55)');
  const sh = g.createLinearGradient(-bw / 2, 0, bw / 2, 0); sh.addColorStop(0, 'rgba(255,230,180,0.18)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(30,12,0,0.38)'); g.fillStyle = sh; g.fillRect(-bw, -10, 2 * bw, bh + 20);
  const tp = g.createLinearGradient(0, 0, 0, 12); tp.addColorStop(0, 'rgba(30,12,0,0.45)'); tp.addColorStop(1, 'rgba(30,12,0,0)'); g.fillStyle = tp; g.fillRect(-bw, 0, 2 * bw, 12);
  g.restore(); body(); g.lineWidth = 2.6; g.strokeStyle = OLP; g.stroke();
  // braided rim (front)
  const rp = []; for (let i = 0; i <= 20; i++) { const t = i / 20; rp.push([-bw / 2 - 1 + (bw + 2) * t, Math.sin(Math.PI * t) * 3]); } braid(rp, 6.5);
  g.restore();
}

// black leather check presenter with the bill peeking out
export function checkFolder(g, x, y, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  softShadow(g, 3, 42, 26, 6, 0.3);
  // receipt peeking
  g.save(); g.translate(-1, -44); rr(g, -17, -4, 34, 16, 1.5); g.fillStyle = '#fbf8ee'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = OLP; g.stroke(); for (let i = 0; i < 3; i++) ln(g, [[-12, 1 + i * 3.4], [i === 2 ? 2 : 10, 1 + i * 3.4]], 1, 'rgba(60,60,70,0.55)'); g.restore();
  rr(g, -25, -41, 50, 82, 6); const lg = g.createLinearGradient(-25, -41, 25, 41); lg.addColorStop(0, '#4a3c44'); lg.addColorStop(0.35, '#1e171c'); lg.addColorStop(0.7, '#2c2228'); lg.addColorStop(1, '#0e0a0c'); g.fillStyle = lg; g.fill();
  g.save(); g.clip(); const R = mk(11); for (let i = 0; i < 160; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.12)'; g.fillRect(-25 + R() * 50, -41 + R() * 82, 1.4, 1.4); }
  const sp = g.createLinearGradient(-25, -41, 10, 0); sp.addColorStop(0, 'rgba(255,255,255,0.28)'); sp.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.fillRect(-25, -41, 50, 82); g.restore();
  g.setLineDash([3, 2.5]); rr(g, -21, -37, 42, 74, 4); g.lineWidth = 1; g.strokeStyle = 'rgba(210,190,170,0.55)'; g.stroke(); g.setLineDash([]);
  rr(g, -9, -6, 18, 5, 1); g.fillStyle = 'rgba(200,160,80,0.7)'; g.fill();
  rr(g, -25, -41, 50, 82, 6); g.lineWidth = 2.4; g.strokeStyle = OLP; g.stroke();
  g.restore();
}

// hardboard clipboard, chrome clip, two sheets with handwriting
export function clipboard(g, x, y, rot, seed = 9) {
  const R = mk(seed); g.save(); g.translate(x, y); g.rotate(rot);
  softShadow(g, 4, 66, 50, 8, 0.3);
  rr(g, -47, -62, 94, 128, 6); const bg = g.createLinearGradient(-47, -62, 47, 66); bg.addColorStop(0, '#b07a44'); bg.addColorStop(0.5, '#8e5a2c'); bg.addColorStop(1, '#6a3e1c'); g.fillStyle = bg; g.fill();
  g.save(); g.clip(); for (let i = 0; i < 40; i++) { const yy = -62 + R() * 128; ln(g, [[-47, yy], [47, yy + (R() - 0.5) * 6]], 0.8, R() > 0.5 ? 'rgba(60,30,10,0.25)' : 'rgba(230,180,120,0.18)'); } g.restore();
  rr(g, -47, -62, 94, 128, 6); g.lineWidth = 2.6; g.strokeStyle = OLP; g.stroke();
  // sheets
  g.save(); g.rotate(0.03); g.fillStyle = '#e8e4d8'; g.fillRect(-38, -46, 76, 104); g.restore();
  g.fillStyle = '#fbfaf3'; g.fillRect(-39, -48, 76, 104); g.lineWidth = 1; g.strokeStyle = 'rgba(40,30,30,0.35)'; g.strokeRect(-39, -48, 76, 104);
  for (let i = 0; i < 7; i++) ln(g, [[-34, -26 + i * 12], [32, -26 + i * 12]], 0.8, 'rgba(120,150,200,0.45)');
  for (let i = 0; i < 6; i++) { const yy = -29 + i * 12, len = 30 + R() * 30; g.beginPath(); g.moveTo(-31, yy); for (let xx = -31; xx < -31 + len; xx += 3) g.lineTo(xx, yy + Math.sin(xx * 1.3 + i) * 1.6 + (R() - 0.5) * 1.2); g.lineWidth = 1.2; g.strokeStyle = 'rgba(30,40,90,0.8)'; g.stroke(); }
  const pg = g.createLinearGradient(-39, -48, 37, 56); pg.addColorStop(0, 'rgba(255,255,255,0)'); pg.addColorStop(1, 'rgba(60,40,20,0.12)'); g.fillStyle = pg; g.fillRect(-39, -48, 76, 104);
  // clip
  softShadow(g, 0, -46, 24, 5, 0.45);
  rr(g, -22, -70, 44, 20, 5); const cg = g.createLinearGradient(0, -70, 0, -50); [[0, '#f4f6f8'], [0.35, '#9aa2aa'], [0.55, '#e6eaee'], [1, '#5a626a']].forEach(([o, c]) => cg.addColorStop(o, c)); g.fillStyle = cg; g.fill(); g.lineWidth = 2; g.strokeStyle = OLP; g.stroke();
  rr(g, -12, -76, 24, 10, 4); g.fillStyle = cg; g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 15, -60, 2.4, 0, 7); g.fillStyle = '#c8ced4'; g.fill(); g.lineWidth = 1; g.stroke(); }
  g.restore();
}

// hexagonal yellow pencil from tip (a) to eraser (b)
export function pencil(g, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ang = Math.atan2(dy, dx); g.save(); g.translate(a[0], a[1]); g.rotate(ang);
  const W = 7, tip = 11, fer = 7, er = 6;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(tip, -W / 2); g.lineTo(tip, W / 2); g.closePath(); g.fillStyle = '#e8c49a'; g.fill(); g.beginPath(); g.moveTo(0, 0); g.lineTo(3.5, -1.2); g.lineTo(3.5, 1.2); g.closePath(); g.fillStyle = '#3a3a40'; g.fill();
  g.beginPath(); g.moveTo(0, 0); g.lineTo(tip, -W / 2); g.lineTo(tip, W / 2); g.closePath(); g.lineWidth = 1.4; g.strokeStyle = OLP; g.stroke();
  const bl = L - tip - fer - er; const yg = g.createLinearGradient(0, -W / 2, 0, W / 2); [[0, '#ffe680'], [0.33, '#f4c21c'], [0.34, '#e0a812'], [0.66, '#c88a0a'], [0.67, '#a86e06'], [1, '#8a5604']].forEach(([o, c]) => yg.addColorStop(o, c));
  g.fillStyle = yg; g.fillRect(tip, -W / 2, bl, W);
  const fx = tip + bl; const mg = g.createLinearGradient(0, -W / 2, 0, W / 2); mg.addColorStop(0, '#f2f2ee'); mg.addColorStop(0.5, '#9a9a92'); mg.addColorStop(1, '#5a5a54'); g.fillStyle = mg; g.fillRect(fx, -W / 2 - 0.4, fer, W + 0.8);
  for (let i = 1; i < 4; i++) ln(g, [[fx + i * 1.8, -W / 2], [fx + i * 1.8, W / 2]], 0.7, 'rgba(60,60,50,0.6)');
  rr(g, fx + fer, -W / 2, er, W, 2.4); const eg = g.createLinearGradient(0, -W / 2, 0, W / 2); eg.addColorStop(0, '#f4a4a4'); eg.addColorStop(1, '#b8585c'); g.fillStyle = eg; g.fill();
  g.lineWidth = 1.4; g.strokeStyle = OLP; g.strokeRect(tip, -W / 2, bl + fer, W); rr(g, fx + fer, -W / 2, er, W, 2.4); g.stroke();
  g.restore();
}

// ballpoint pen from tip (a) to cap end (b)
export function pen(g, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); g.save(); g.translate(a[0], a[1]); g.rotate(Math.atan2(dy, dx));
  const W = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(8, -W / 2); g.lineTo(8, W / 2); g.closePath(); const cg = g.createLinearGradient(0, -W / 2, 0, W / 2); cg.addColorStop(0, '#f4f4f0'); cg.addColorStop(0.5, '#a8aaa6'); cg.addColorStop(1, '#5a5c58'); g.fillStyle = cg; g.fill(); g.lineWidth = 1.2; g.strokeStyle = OLP; g.stroke();
  rr(g, 8, -W / 2, L - 8, W, 2.6); const bg = g.createLinearGradient(0, -W / 2, 0, W / 2); bg.addColorStop(0, '#5a6a9a'); bg.addColorStop(0.3, '#1e2a5a'); bg.addColorStop(1, '#0c1230'); g.fillStyle = bg; g.fill(); g.stroke();
  ln(g, [[L * 0.55, -W / 2 - 1.5], [L - 3, -W / 2 - 1.5]], 1.8, '#d8dcdc'); ln(g, [[10, -1.4], [L - 4, -1.4]], 0.9, 'rgba(255,255,255,0.45)');
  g.restore();
}

// red gift box with gold satin ribbon
export function giftBox(g, x, y) {
  g.save(); g.translate(x, y); softShadow(g, 0, 24, 48, 7, 0.32);
  rr(g, -46, -30, 92, 52, 6); const bg = g.createLinearGradient(-46, -30, 46, 22); bg.addColorStop(0, '#f05a6a'); bg.addColorStop(0.45, '#c8243a'); bg.addColorStop(1, '#6e0c1c'); g.fillStyle = bg; g.fill();
  g.save(); g.clip(); const R = mk(21); for (let i = 0; i < 120; i++) { g.fillStyle = R() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'; g.fillRect(-46 + R() * 92, -30 + R() * 52, 1.5, 1.5); }
  const lid = g.createLinearGradient(0, -30, 0, -20); lid.addColorStop(0, 'rgba(255,255,255,0.22)'); lid.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = lid; g.fillRect(-46, -30, 92, 10);
  const rib = (x0, y0, w, h, vert) => { const rg = vert ? g.createLinearGradient(x0, 0, x0 + w, 0) : g.createLinearGradient(0, y0, 0, y0 + h); [[0, '#a87a14'], [0.3, '#ffe9a0'], [0.55, '#e8b830'], [1, '#8a5a0a']].forEach(([o, c]) => rg.addColorStop(o, c)); g.fillStyle = rg; g.fillRect(x0, y0, w, h); };
  rib(-6, -30, 12, 52, true); rib(-46, -8, 92, 10, false); g.restore();
  rr(g, -46, -30, 92, 52, 6); g.lineWidth = 2.4; g.strokeStyle = OLP; g.stroke(); ln(g, [[-46, -20], [46, -20]], 1.4, 'rgba(40,0,8,0.6)');
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(s * 14, -58, s * 38, -50, s * 10, -32); g.closePath(); const lg = g.createLinearGradient(0, -56, 0, -30); lg.addColorStop(0, '#fff0b0'); lg.addColorStop(0.5, '#e8b830'); lg.addColorStop(1, '#9a6a10'); g.fillStyle = lg; g.fill(); g.lineWidth = 1.8; g.strokeStyle = OLP; g.stroke(); }
  g.beginPath(); g.ellipse(0, -31, 6, 5, 0, 0, 7); g.fillStyle = '#d8a428'; g.fill(); g.stroke();
  g.restore();
}

// thin 3-inch paper sign: "BE A SAFE DRIVER", amateur block letters, slightly curled, one tape strip
export function tinySign(g, x, y, rot = 0, sc = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  softShadow(g, 3, 28, 26, 5, 0.25);
  g.beginPath(); g.moveTo(-25, -25); g.quadraticCurveTo(0, -27, 25, -24); g.lineTo(26, 24); g.quadraticCurveTo(0, 26.5, -25, 25); g.closePath();
  const pg = g.createLinearGradient(-25, -25, 25, 25); pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.6, '#f6f2e6'); pg.addColorStop(1, '#ddd6c4'); g.fillStyle = pg; g.fill();
  g.save(); g.clip(); const R = mk(41); for (let i = 0; i < 60; i++) { g.fillStyle = R() > 0.5 ? 'rgba(120,100,70,0.06)' : 'rgba(255,255,255,0.3)'; g.fillRect(-25 + R() * 50, -25 + R() * 50, 1.5, 1.5); }
  g.fillStyle = '#1a1418'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 11.5px MB, Arial Black, sans-serif';
  const word = (t, yy, r) => { g.save(); g.translate(0, yy); g.rotate(r); g.fillText(t, 0, 0); g.restore(); };
  word('BE A', -12, -0.03); word('SAFE', 0, 0.02); g.font = '900 10px MB, Arial Black, sans-serif'; word('DRIVER', 12, -0.02);
  const sh = g.createLinearGradient(-25, 0, 25, 0); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(60,40,20,0.12)'); g.fillStyle = sh; g.fillRect(-26, -26, 52, 52); g.restore();
  g.beginPath(); g.moveTo(-25, -25); g.quadraticCurveTo(0, -27, 25, -24); g.lineTo(26, 24); g.quadraticCurveTo(0, 26.5, -25, 25); g.closePath(); g.lineWidth = 1.8; g.strokeStyle = OLP; g.stroke();
  g.save(); g.translate(-14, -25); g.rotate(-0.25); g.fillStyle = 'rgba(235,232,210,0.75)'; g.fillRect(-9, -3.5, 18, 7); g.restore();
  g.restore();
}

// stack of tiny paper signs held loosely (fanned)
export function tinyStack(g, x, y, n = 4) { for (let i = 0; i < n; i++) tinySign(g, x + (i - n / 2) * 3, y - i * 2.5, (i - n / 2) * 0.06, 0.92); }

// foam-core presentation board: a photo of a nice house hidden behind the huge DRIVE CAREFULLY sign
export function posterBoard(g, x, y, rot = 0, w = 230, h = 160) {
  const R = mk(77); g.save(); g.translate(x, y); g.rotate(rot);
  softShadow(g, 4, h / 2 + 6, w * 0.55, 9, 0.3);
  // board edge (thickness) + white border
  rr(g, -w / 2 + 3, -h / 2 + 4, w, h, 4); g.fillStyle = '#b8b0a0'; g.fill();
  rr(g, -w / 2, -h / 2, w, h, 4); const bg = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#e6e0d2'); g.fillStyle = bg; g.fill();
  // photo
  const px = -w / 2 + 9, py = -h / 2 + 9, pw = w - 18, ph = h - 30; g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  const sk = g.createLinearGradient(0, py, 0, py + ph); sk.addColorStop(0, '#5aa0ea'); sk.addColorStop(0.55, '#cfe6f8'); sk.addColorStop(0.56, '#7cc04a'); sk.addColorStop(1, '#4a8a2a'); g.fillStyle = sk; g.fillRect(px, py, pw, ph);
  // house
  g.fillStyle = '#f6dc8a'; g.fillRect(px + pw * 0.18, py + ph * 0.3, pw * 0.64, ph * 0.3); g.fillStyle = '#5a4a52'; g.beginPath(); g.moveTo(px + pw * 0.12, py + ph * 0.31); g.lineTo(px + pw * 0.5, py + ph * 0.1); g.lineTo(px + pw * 0.88, py + ph * 0.31); g.closePath(); g.fill();
  g.fillStyle = '#2a3c58'; g.fillRect(px + pw * 0.24, py + ph * 0.36, pw * 0.1, ph * 0.12); g.fillRect(px + pw * 0.66, py + ph * 0.36, pw * 0.1, ph * 0.12);
  for (let i = 0; i < 18; i++) { g.fillStyle = `rgba(40,90,30,${0.5 + R() * 0.4})`; g.beginPath(); g.arc(px + R() * pw, py + ph * (0.58 + R() * 0.05), 4 + R() * 6, 0, 7); g.fill(); }
  // the huge crude sign in front
  const sx = px + pw * 0.16, sy = py + ph * 0.34, sw = pw * 0.68, sh = ph * 0.42; g.fillStyle = '#7a5a34'; g.fillRect(sx + sw * 0.15, sy + sh, 4, ph * 0.2); g.fillRect(sx + sw * 0.82, sy + sh, 4, ph * 0.2);
  g.fillStyle = '#f2ece0'; g.fillRect(sx, sy, sw, sh); g.lineWidth = 1.5; g.strokeStyle = '#6a4a2a'; g.strokeRect(sx, sy, sw, sh);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; let xx = sx + 6; for (const ch of 'DRIVE') { g.save(); g.translate(xx, sy + sh * 0.47 + (R() - 0.5) * 3); g.rotate((R() - 0.5) * 0.2); g.font = '900 17px MB, Arial Black'; g.fillStyle = '#16121a'; g.fillText(ch, 0, 0); xx += g.measureText(ch).width * 1.02; g.restore(); }
  xx = sx + 4; for (const ch of 'CAREFULLY') { g.save(); g.translate(xx, sy + sh * 0.9 + (R() - 0.5) * 3); g.rotate((R() - 0.5) * 0.2); g.font = '900 12.5px MB, Arial Black'; g.fillStyle = '#c42a1a'; g.fillText(ch, 0, 0); xx += g.measureText(ch).width * 1.0; g.restore(); }
  // photo gloss + print grain
  const gl = g.createLinearGradient(px, py, px + pw, py + ph); gl.addColorStop(0, 'rgba(255,255,255,0.25)'); gl.addColorStop(0.35, 'rgba(255,255,255,0)'); gl.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = gl; g.fillRect(px, py, pw, ph);
  g.restore(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(40,30,30,0.5)'; g.strokeRect(px, py, pw, ph);
  // caption strip handwritten
  g.fillStyle = 'rgba(30,40,90,0.85)'; g.font = 'italic 700 13px Arial'; g.textAlign = 'center'; g.fillText('Citizens for Safe Driving', 0, h / 2 - 7);
  rr(g, -w / 2, -h / 2, w, h, 4); g.lineWidth = 2.6; g.strokeStyle = OLP; g.stroke();
  g.restore();
}
