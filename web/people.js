// Original cast for "The Smoke Room". Rick-family proportions (big white round head, small egg body, black stick limbs),
// own identity per character. person(g, cx, gy, o) draws on a 2D canvas with the soles at gy.
const OL = '#241726', INK = '#241726';
const P = (g) => g.beginPath();
function ell(g, x, y, rx, ry, fill, lw = 0, stroke = OL, rot = 0) { P(g); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); } }
function path(g, pts, w, col) { P(g); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; if (p.length === 4) g.quadraticCurveTo(p[0], p[1], p[2], p[3]); else g.lineTo(p[0], p[1]); } g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
function noise(g, x, y, w, h, a, seed = 1) { if (CLEAN) return; let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; g.save(); g.globalAlpha = a; for (let i = 0; i < w * h / 90; i++) { g.fillStyle = r() > 0.5 ? '#000' : '#fff'; g.fillRect(x + r() * w, y + r() * h, 2, 2); } g.restore(); }


let CLEAN = false;
function mix(hex, t) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const T = t > 0 ? 255 : 0, k = Math.abs(t); r = Math.round(r + (T - r) * k); gg = Math.round(gg + (T - gg) * k); b = Math.round(b + (T - b) * k); return `rgb(${r},${gg},${b})`; }
const stitch = (g, pts, col = 'rgba(20,10,20,0.38)', w = 2.2) => { if (CLEAN) return; g.save(); g.setLineDash([7, 6]); path(g, pts, w, col); g.restore(); };
const rr = (g, x, y, w, h, r) => { P(g); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const btn = (g, x, y, r = 6, col = '#e8d6a8') => { ell(g, x, y, r, r, col, 3, OL); ell(g, x - 1.5, y - 1, 1.2, 1.2, OL); ell(g, x + 1.5, y + 1, 1.2, 1.2, OL); };
const weave = (g, x0, y0, w, h, a0 = 0.07, step = 7) => { if (CLEAN) return; const a = a0 * 0.4; g.save(); g.globalAlpha = a; g.strokeStyle = '#000'; g.lineWidth = 1; for (let x = x0; x < x0 + w; x += step) { P(g); g.moveTo(x, y0); g.lineTo(x + h * 0.2, y0 + h); g.stroke(); } g.globalAlpha = a * 0.7; g.strokeStyle = '#fff'; for (let y = y0; y < y0 + h; y += step) { P(g); g.moveTo(x0, y); g.lineTo(x0 + w, y + 3); g.stroke(); } g.restore(); };
function clothes(g, C, bx, by, hipY, bodyW, f) {
  const W2 = 120, ox = f * 8;
  // pants: pockets, fly seam, crease
  if (C.top !== 'coat') { weave(g, bx - W2, hipY - 40, 2 * W2, 80, 0.08, 6); stitch(g, [[bx + ox, hipY - 34], [bx + ox, hipY + 6]]);
    for (const sg of [-1, 1]) path(g, [[bx + sg * 70, hipY - 36], [bx + sg * 48, hipY - 30, bx + sg * 44, hipY - 6]], 3, 'rgba(0,0,0,0.45)');
    // belt + buckle
    g.fillStyle = C.belt || '#5a3218'; g.fillRect(bx - W2, hipY - 50, 2 * W2, 14); path(g, [[bx - W2, hipY - 50], [bx + W2, hipY - 50]], 3, OL); path(g, [[bx - W2, hipY - 36], [bx + W2, hipY - 36]], 3, OL);
    stitch(g, [[bx - W2, hipY - 43], [bx + W2, hipY - 43]], 'rgba(255,220,160,0.5)', 1.6); rr(g, bx - 14 + ox, hipY - 53, 28, 20, 4); g.fillStyle = '#e6b84a'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#a87a22'; g.fillRect(bx - 6 + ox, hipY - 47, 12, 8);
    for (const lx of [-56, 52]) { g.fillStyle = C.belt || '#5a3218'; g.fillRect(bx + lx, hipY - 54, 7, 22); g.lineWidth = 2; g.strokeStyle = OL; g.strokeRect(bx + lx, hipY - 54, 7, 22); } }
  if (C.top === 'stripes') { // Benny: suspenders, chest pocket with pencils, rolled cuffs line, neckerchief
    weave(g, bx - W2, by - 20, 2 * W2, hipY - by - 30, 0.05, 8);
    for (const sg of [-1, 1]) { const x0 = bx + sg * 40 + ox, x1 = bx + sg * 30 + ox; P(g); g.moveTo(x0 - 8, by - 10); g.lineTo(x0 + 8, by - 10); g.lineTo(x1 + 8, hipY - 50); g.lineTo(x1 - 8, hipY - 50); g.closePath(); g.fillStyle = C.susp || '#8a2a24'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
      stitch(g, [[x0 - 3, by - 6], [x1 - 3, hipY - 54]], 'rgba(255,220,180,0.55)', 1.5); stitch(g, [[x0 + 3, by - 6], [x1 + 3, hipY - 54]], 'rgba(255,220,180,0.55)', 1.5);
      rr(g, x1 - 10, hipY - 72, 20, 16, 3); g.fillStyle = '#d9b04a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke(); ell(g, x1, hipY - 64, 3, 3, '#7a5a1a'); }
    // chest pocket (left), with pencil + ruler peeking out
    const px = bx - 52 + ox, py = by + 62; path(g, [[px + 6, py + 2], [px + 4, py - 40]], 7, OL); path(g, [[px + 6, py + 2], [px + 4, py - 38]], 4, '#f2b632'); ell(g, px + 4, py - 40, 3.5, 3.5, '#f08aa0', 2, OL);
    path(g, [[px + 18, py + 2], [px + 20, py - 30]], 7, OL); path(g, [[px + 18, py + 2], [px + 20, py - 28]], 4, '#4aa0e0');
    rr(g, px - 6, py, 36, 34, 4); g.fillStyle = '#efe6d2'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); stitch(g, [[px - 2, py + 6], [px + 26, py + 6]], 'rgba(30,30,60,0.45)', 1.6);
    for (let y = py + 12; y < py + 32; y += 10) path(g, [[px - 4, y], [px + 28, y]], 4, C.c1);
    // neckerchief knot
    if (!C.noKerchief) { const ny = by + 22; P(g); g.moveTo(bx - 34 + ox, ny); g.quadraticCurveTo(bx + ox, ny + 30, bx + 34 + ox, ny); g.lineTo(bx + 18 + ox, ny + 44); g.lineTo(bx + ox, ny + 30); g.lineTo(bx - 18 + ox, ny + 44); g.closePath(); g.fillStyle = '#d8402c'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke();
    ell(g, bx + ox, ny + 20, 9, 7, '#b8301e', 3, OL); for (const [x, y] of [[-20, 8], [18, 8], [-10, 30], [12, 32], [0, 40]]) ell(g, bx + x + ox, ny + y, 2.6, 2.6, '#fff2e0'); } }
  if (C.top === 'plain') { // glasses: ribbed turtleneck under a corduroy blazer
    g.save(); g.globalAlpha = 0.16; for (let x = bx - 30; x < bx + 30; x += 7) path(g, [[x, by], [x, hipY - 50]], 2, '#000'); g.restore();
    for (const sg of [-1, 1]) { P(g); g.moveTo(bx + sg * 22 + ox, by - 8); g.lineTo(bx + sg * 34 + ox, hipY - 50); g.lineTo(bx + sg * W2, hipY - 50); g.lineTo(bx + sg * W2, by - 20); g.closePath(); g.fillStyle = C.jacket || '#7b4a2a'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke();
      g.save(); g.clip(); g.globalAlpha = 0.22; for (let x = bx - W2; x < bx + W2; x += 6) path(g, [[x, by - 20], [x, hipY]], 2.2, '#2a140a'); g.globalAlpha = 0.12; for (let x = bx - W2 + 3; x < bx + W2; x += 6) path(g, [[x, by - 20], [x, hipY]], 1.2, '#ffd8a8'); g.restore();
      // lapel
      P(g); g.moveTo(bx + sg * 22 + ox, by - 8); g.lineTo(bx + sg * 60 + ox, by + 4); g.lineTo(bx + sg * 44 + ox, by + 26); g.lineTo(bx + sg * 52 + ox, by + 40); g.lineTo(bx + sg * 30 + ox, by + 92); g.closePath(); g.fillStyle = C.lapel || '#5e3519'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); stitch(g, [[bx + sg * 28 + ox, by + 4], [bx + sg * 32 + ox, by + 80]], 'rgba(255,210,160,0.4)', 1.4);
      // flap pocket
      rr(g, bx + sg * 50 - 18 + ox, hipY - 96, 36, 10, 2); g.fillStyle = C.lapel || '#5e3519'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke(); }
    for (let i = 0; i < 2; i++) btn(g, bx + 40 + ox, by + 100 + i * 34, 6, '#3a2010');
    // pocket square
    { const q = by + 30; P(g); g.moveTo(bx - 76 + ox, q + 58); g.lineTo(bx - 66 + ox, q + 44); g.lineTo(bx - 58 + ox, q + 56); g.lineTo(bx - 50 + ox, q + 46); g.lineTo(bx - 46 + ox, q + 60); g.closePath(); g.fillStyle = '#e04a3a'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke(); path(g, [[bx - 82 + ox, q + 60], [bx - 42 + ox, q + 62]], 3, OL); } }
  if (C.top === 'cardigan') { // stache: cable-knit cardigan, plaid shirt, bow tie, pockets
    // plaid shirt in the V
    g.save(); P(g); g.moveTo(bx - 30 + ox, by - 10); g.lineTo(bx + ox, by + 90); g.lineTo(bx + 30 + ox, by - 10); g.closePath(); g.clip(); g.fillStyle = '#f0e2c0'; g.fillRect(bx - 40, by - 20, 80, 120); g.globalAlpha = 0.55; for (let x = bx - 40; x < bx + 40; x += 14) { g.fillStyle = '#c0402a'; g.fillRect(x, by - 20, 5, 120); } for (let y = by - 20; y < by + 100; y += 14) { g.fillStyle = '#2a5a8a'; g.fillRect(bx - 40, y, 80, 4); } g.restore();
    path(g, [[bx - 30 + ox, by - 10], [bx + ox, by + 90], [bx + 30 + ox, by - 10]], 3.5, OL);
    // cable-knit ropes
    g.save(); g.globalAlpha = 0.28; for (const cx of [-62, -38, 38, 62]) for (let y = by + 10; y < hipY - 56; y += 16) { P(g); g.ellipse(bx + cx + ox, y, 7, 9, cx > 0 ? 0.5 : -0.5, 0, Math.PI * 2); g.lineWidth = 2.2; g.strokeStyle = '#1f3a14'; g.stroke(); } g.restore();
    weave(g, bx - W2, by - 20, 2 * W2, hipY - by - 30, 0.06, 5);
    // placket + buttons
    path(g, [[bx + 6 + ox, by + 90], [bx + 6 + ox, hipY - 52]], 3, OL); for (let i = 0; i < 2; i++) btn(g, bx + 16 + ox, by + 100 + i * 24, 5.5, '#e9d6a0');
    { const ty = by + 38; for (const sg of [-1, 1]) { P(g); g.moveTo(bx + ox, ty); g.lineTo(bx + sg * 26 + ox, ty - 12); g.lineTo(bx + sg * 26 + ox, ty + 12); g.closePath(); g.fillStyle = '#c8302a'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); ell(g, bx + sg * 16 + ox, ty - 2, 2.4, 2.4, '#fff2e0'); ell(g, bx + sg * 20 + ox, ty + 6, 2.4, 2.4, '#fff2e0'); } ell(g, bx + ox, ty, 7, 8, '#a82020', 3, OL); }
    for (const sg of [-1, 1]) { rr(g, bx + sg * 54 - 20 + ox, hipY - 98, 40, 34, 5); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); stitch(g, [[bx + sg * 54 - 16 + ox, hipY - 92], [bx + sg * 54 + 16 + ox, hipY - 92]], 'rgba(255,240,200,0.5)', 1.5); }
    // ribbed hem
    g.save(); g.globalAlpha = 0.3; for (let x = bx - W2; x < bx + W2; x += 6) path(g, [[x, hipY - 64], [x, hipY - 52]], 2, '#132a0c'); g.restore(); path(g, [[bx - W2, hipY - 64], [bx + W2, hipY - 64]], 2.5, 'rgba(0,0,0,0.45)'); }
  if (C.top === 'coat') { // doc: tie, breast pocket with pens, name badge, buttons, seams
    P(g); g.moveTo(bx - 9 + ox, by + 24); g.lineTo(bx + 9 + ox, by + 24); g.lineTo(bx + 13 + ox, by + 84); g.lineTo(bx + ox, by + 98); g.lineTo(bx - 13 + ox, by + 84); g.closePath(); g.fillStyle = '#2f5e9e'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
    ell(g, bx + ox, by + 26, 11, 8, '#2f5e9e', 3, OL); for (let y = by + 38; y < by + 88; y += 12) path(g, [[bx - 9 + ox, y], [bx + 9 + ox, y + 6]], 2.5, 'rgba(255,220,120,0.7)');
    const px = bx + 34 + ox, py = by + 92; for (const [dx, col] of [[6, '#3a6fd0'], [16, '#d03a2a'], [26, '#2a2a2a']]) { path(g, [[px + dx, py + 4], [px + dx, py - 22]], 6, OL); path(g, [[px + dx, py + 4], [px + dx, py - 20]], 3, col); }
    rr(g, px - 2, py, 38, 32, 3); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); stitch(g, [[px + 2, py + 6], [px + 32, py + 6]], 'rgba(60,80,120,0.4)', 1.5);
    { const q = by + 22; rr(g, bx - 82 + ox, q + 70, 44, 26, 3); g.fillStyle = '#f6f0d8'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#c0302a'; g.fillRect(bx - 80 + ox, q + 72, 40, 7); g.fillStyle = 'rgba(40,40,70,0.6)'; g.fillRect(bx - 76 + ox, q + 84, 30, 3); g.fillRect(bx - 76 + ox, q + 89, 22, 3); }
    for (let i = 0; i < 3; i++) btn(g, bx + 12 + ox, by + 112 + i * 32, 5.5, '#f4f4f0');
    stitch(g, [[bx - 70, by + 20], [bx - 78, hipY]], 'rgba(80,90,120,0.3)', 1.6); stitch(g, [[bx + 70, by + 20], [bx + 78, hipY]], 'rgba(80,90,120,0.3)', 1.6); }
  if (C.top === 'server') { // crisp white shirt, open-front vest with buttons, bow tie or open collar, waist apron
    const vx = (sg) => bx + sg * 30 + ox;
    for (const sg of [-1, 1]) { P(g); g.moveTo(vx(sg) - sg * 6, by - 10); g.lineTo(bx + sg * W2, by - 20); g.lineTo(bx + sg * W2, hipY - 34); g.lineTo(bx + sg * 10 + ox, hipY - 34); g.lineTo(bx + sg * 12 + ox, by + 96); g.closePath();
      g.fillStyle = C.vest; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke();
      g.save(); g.clip(); const vg = g.createLinearGradient(bx - W2, 0, bx + W2, 0); vg.addColorStop(0, 'rgba(255,255,255,0.10)'); vg.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = vg; g.fillRect(bx - W2, by - 20, 2 * W2, hipY - by + 20); g.restore();
      rr(g, bx + sg * 52 - 16 + ox, by + 120, 32, 6, 2); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fill(); }
    for (let i = 0; i < 3; i++) btn(g, bx + 16 + ox, by + 112 + i * 28, 5, '#d8c890');
    if (C.bow) { const ty = by + 14; for (const sg of [-1, 1]) { P(g); g.moveTo(bx + ox, ty); g.lineTo(bx + sg * 30 + ox, ty - 13); g.lineTo(bx + sg * 30 + ox, ty + 13); g.closePath(); g.fillStyle = C.bow; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); } ell(g, bx + ox, ty, 7, 8, C.bow, 3, OL); }
    if (C.pen !== false) { path(g, [[bx - 54 + ox, by + 74], [bx - 54 + ox, by + 46]], 7, OL); path(g, [[bx - 54 + ox, by + 72], [bx - 54 + ox, by + 48]], 4, '#3a6fd0'); } }
  // two-tone cel shadow on the far (right) side + soft hem darkening
  g.save(); P(g); g.rect(bx - 200, by - 40, 400, 500); g.ellipse(bx - 22 + ox, (by + hipY) / 2 - 10, bodyW * 0.98, (hipY - by) * 0.62, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(40,20,60,0.22)'; g.fill('evenodd'); g.restore();
  const hem = g.createLinearGradient(0, hipY - 30, 0, hipY + 10); hem.addColorStop(0, 'rgba(0,0,0,0)'); hem.addColorStop(1, 'rgba(20,10,20,0.28)'); g.fillStyle = hem; g.fillRect(bx - 200, hipY - 30, 400, 40);
}

// Rick-quality outfit: one saturated garment colour with soft volume shading, a few bold details only (patch, collar, apron/bow), no busy stitching.
function rkOutfit(g, C, bx, by, hipY, bodyW, f) {
  const ox = f * 8, col = C.rk || C.c1;
  g.fillStyle = col; g.fillRect(bx - 140, by - 30, 280, hipY - by + 120);
  const H0 = by - 30, HH = hipY - by + 120, W0 = bodyW;
  g.save(); g.filter = 'blur(7px)';
  g.fillStyle = mix(col, 0.25); g.fillRect(bx - W0 * 1.3, H0, W0 * 0.68, HH); // light band, left
  g.fillStyle = mix(col, 0.42); g.fillRect(bx - W0 * 1.3, H0, W0 * 0.46, HH);
  g.fillStyle = mix(col, -0.28); g.fillRect(bx + W0 * 0.36, H0, W0, HH); // dark band, right
  g.fillStyle = mix(col, -0.48); g.fillRect(bx + W0 * 0.72, H0, W0, HH);
  g.filter = 'blur(10px)'; g.fillStyle = 'rgba(20,10,40,0.42)'; P(g); g.ellipse(bx + 10, by + 10, W0 * 0.8, 40, 0, 0, 7); g.fill(); // head cast shadow
  g.filter = 'blur(6px)'; g.fillStyle = 'rgba(255,255,255,0.33)'; P(g); g.ellipse(bx - W0 * 0.52, by + 150, 13, 70, 0.04, 0, 7); g.fill();
  g.restore();
  g.save(); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 0; i++) { const x = bx - 130 + rnd() * 260, y = by + rnd() * (hipY - by + 30), L = 10 + rnd() * 16; g.globalAlpha = 0.03 + rnd() * 0.04; path(g, [[x, y], [x + L, y + L * 0.5]], 3, rnd() > 0.5 ? '#000' : '#fff'); } g.restore();
  // collar V
  
  if (C.bow) { const ty = by + 12; for (const sg of [-1, 1]) { P(g); g.moveTo(bx + ox, ty); g.lineTo(bx + sg * 32 + ox, ty - 15); g.lineTo(bx + sg * 32 + ox, ty + 15); g.closePath(); g.fillStyle = C.bow; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke(); } ell(g, bx + ox, ty, 9, 10, C.bow, 5, OL); }
  // zip / placket and a name patch
  path(g, [[bx + 4 + ox, by + 30], [bx + 6 + ox, hipY - 20]], 2.5, 'rgba(0,0,0,0.3)');
  if (C.top === 'server') {
  rr(g, bx - 70 + ox, by + 70, 46, 24, 5); g.fillStyle = C.rkPatch || '#f6eedc'; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke(); g.fillStyle = 'rgba(40,30,50,0.55)'; g.fillRect(bx - 64 + ox, by + 78, 32, 4); g.fillRect(bx - 64 + ox, by + 85, 22, 4);
  ell(g, bx + 52 + ox, by + 84, 13, 13, C.rkBadge || '#f2c84a', 4, OL); ell(g, bx + 52 + ox, by + 84, 5, 5, 'rgba(0,0,0,0.3)'); }
  for (let i = 0; i < 3; i++) { ell(g, bx + 18 + ox, by + 60 + i * 38, 6.5, 6.5, C.rkBtn || 'rgba(255,255,255,0.85)', 3, OL); }
}

export const CAST = {
  gina: { hband: '#2a6a46', rk: '#2f8a5a', rkBadge: '#f2c84a', hs: [0.035, 2.0, 0.03, 1.1], hat: 'none', hair: 'bun', hairCol: '#4a2414', hairHi: '#7a3e22', top: 'server', vest: '#2f6b4a', apron: '#f4efe6', bow: null, c1: '#ffffff', c2: '#fbf8f2', pants: '#26222a', shoe: '#2a2226', lashes: true, earring: '#f2c84a' },
  tony: { rk: '#26232e', rkCollar: '#ffffff', rkBadge: '#c42a2a', hs: [0.05, 0.9, 0.04, 2.4], hat: 'none', hair: 'slick', hairCol: '#16121a', hairHi: '#4a4660', top: 'server', vest: '#1e1a24', apron: null, bow: '#c42a2a', c1: '#ffffff', c2: '#fbf8f2', pants: '#1e1a24', shoe: '#141014', stache: true, stacheCol: '#16121a', thin: true, towel: true },
  d1: { rk: '#3a6ac8', hs: [0.04, 1.4, 0.04, 2.2], hat: 'none', hair: 'curlytop', hairCol: '#c8742a', hairHi: '#e8a050', top: 'plain', c1: '#5a7ac8', c2: '#5a7ac8', jacket: '#d8b070', lapel: '#b08848', pants: '#3e4a5e', shoe: '#2a2226', collar: 'turtle' },
  d2: { rk: '#e04a6a', hs: [0.03, 0.4, 0.05, 1.9], hat: 'none', hair: 'bob', hairCol: '#2a1a14', hairHi: '#5a3a28', top: 'stripes', c1: '#e04a6a', c2: '#fff0f0', susp: '#e04a6a', pants: '#3e3a4e', shoe: '#2a2226', lashes: true, noKerchief: true },
  d3: { rk: '#c8742a', hs: [0.06, 1.2, 0.03, 0.2], hat: 'none', hair: 'bald', hairCol: '#9a9690', hairHi: '#c8c4bc', top: 'cardigan', c1: '#a8642a', c2: '#f4efe4', pants: '#5a4634', shoe: '#2b2b2b', glasses: true },
  d4: { rk: '#8a3a8a', hs: [0.045, 3.6, 0.04, 2.6], hat: 'none', hair: 'bun', hairCol: '#b8b4ae', hairHi: '#e4e0da', top: 'plain', c1: '#8a3a6a', c2: '#8a3a6a', jacket: '#6a2a4a', lapel: '#4a1a34', pants: '#3d3f46', shoe: '#2b2b2b', lashes: true, glasses: true, collar: 'turtle' },
  d5: { rk: '#3a8a8a', hs: [0.05, 2.2, 0.04, 0.9], hat: 'flatcap', hatCol: '#5a6a3a', hair: 'curly', hairCol: '#3a2418', hairHi: '#5a3a24', top: 'cardigan', c1: '#2a5a7a', c2: '#f1ead8', pants: '#5b5a52', shoe: '#3a2a22', stache: true, stacheCol: '#3a2418' },
  d6: { rk: '#e0b02a', hs: [0.04, 0.6, 0.03, 1.2], hat: 'none', hair: 'curlytop', hairCol: '#1a1414', hairHi: '#3a3036', top: 'stripes', c1: '#2a8a6a', c2: '#f3ecdc', susp: '#8a5a2a', pants: '#3e4a5e', shoe: '#2a2226', noKerchief: true },
  benny: { hs: [0.05, 2.6, 0.035, 0.4], hat: 'cap', hatCol: '#9a3430', hatStripe: '#f2e6cc', band: '#3a2626', hairCol: '#5e341b', hairHi: '#7a4826', top: 'stripes', c1: '#24315e', c2: '#f1e9d8', pants: '#3b302c', shoe: '#2a2226' },
  glasses: { hs: [0.03, 0.4, 0.05, 1.9], hat: 'trilby', hatCol: '#3b3d4a', hatHi: '#5d6072', band: '#8a2a2a', hair: 'side', hairCol: '#1f1a1c', hairHi: '#3a3236', top: 'plain', c1: '#d9a33a', c2: '#d9a33a', pants: '#4a4f5c', shoe: '#2a2226', glasses: true, collar: 'turtle' },
  stache: { hs: [0.06, 1.2, 0.03, 0.2], hat: 'flatcap', hatCol: '#6e5a44', hair: 'curly', hairCol: '#a3471f', hairHi: '#c8622f', top: 'cardigan', c1: '#5f7f3e', c2: '#f4efe4', pants: '#5a4634', shoe: '#2b2b2b', stache: true },
  walt: { hs: [0.05, 2.2, 0.04, 0.9], hat: 'flatcap', hatCol: '#7a5236', hair: 'curly', hairCol: '#a9a59e', hairHi: '#d6d2ca', top: 'cardigan', c1: '#8a2f3a', c2: '#f1ead8', pants: '#5b5a52', shoe: '#3a2a22', stache: true, stacheCol: '#bdb8ae' },
  alan: { hs: [0.04, 1.4, 0.04, 2.2], hat: 'cap', hatCol: '#2c4f86', hatStripe: '#e8eef6', band: '#1f2a40', hairCol: '#2a1a12', hairHi: '#4a3020', top: 'stripes', c1: '#c8402a', c2: '#f3ecdc', susp: '#3a5a2a', pants: '#3e4a5e', shoe: '#2a2226' },
  bob: { hs: [0.03, 0.4, 0.05, 1.9], hat: 'hardhat', hatCol: '#f2c21c', hairCol: '#3a2418', hairHi: '#5a3a24', top: 'vest', c1: '#ff7a1c', c2: '#5f8fc8', pants: '#4a3c30', shoe: '#5a3a1e', glasses: true },
  carl: { hs: [0.06, 1.2, 0.03, 0.2], hat: 'hardhat', hatCol: '#f4f0e6', hairCol: '#1f1a1c', hairHi: '#3a3236', top: 'vest', c1: '#c8e82a', c2: '#a8483a', pants: '#3b3f4a', shoe: '#2b2b2b', stache: true },
  doc: { hs: [0.045, 3.6, 0.04, 2.6], hat: 'bowler', hatCol: '#2a2730', band: '#4a2a34', hairCol: '#8d8a86', hairHi: '#b9b6b0', top: 'coat', c1: '#f6f6f2', c2: '#9fc3e0', pants: '#3d3f46', shoe: '#2b2b2b', glasses: true },
};

export function person(g, cx, gy, o = {}) {
  const C = { ...CAST[o.who || 'benny'], ...(o.style || {}) };
  const ex = o.expr || 'neutral', f = o.facing || 0, sit = !!o.sit, look = o.look || 0, lookY = o.lookY || 0;
  const HK = o.headK ?? (o.rk ? 1.06 : 1.0);
  CLEAN = !!o.clean; const RK = !!o.rk; const LIMB = RK ? 8 : CLEAN ? 8.5 : 13, HAND = RK ? 12.5 : CLEAN ? 10 : 13;
  const R = 120, LW = RK ? 7.5 : CLEAN ? 6 : 9, bodyH = RK ? 290 : 240, bodyW = RK ? (C.thin ? 76 : 82) : C.thin ? 82 : 92, HX = RK ? 1.07 : 1.0, HY = RK ? 0.97 : 1.0;
  const LEG = o.legLen ?? (RK ? 250 : 290), LK = LEG / 150; // long thin Rick-style legs
  const legL = sit ? 0 : LEG, hipY0 = gy - legL - 8; let hipY = sit ? gy - (o.seat || 252) : hipY0 + (o.dip || 0);
  if (!sit && o.legs === 'walk2') { const half = o.half || 120, SF = 0.6; let best = 0; for (const off of [0, 0.5]) { const q = (((o.ph || 0) + off) % 1 + 1) % 1; if (q < SF) { const xo = half * (1 - 2 * q / SF); const drop = LEG - Math.sqrt(Math.max(0, LEG * LEG - xo * xo)); best = Math.max(best, -drop); } }
    hipY = hipY0 + 0.5 * -best + (o.dip || 0); }
  const by = hipY - bodyH + 18;
  const bx = cx + f * 6;
  const hx = cx + f * 4 + (o.hdx || 0) + (o.lean || 0), hy = by - R * 0.8 + 18 + (o.bob || 0);
  const HS = C.hs || [0.04, 0.6, 0.03, 1.2]; // lopsided head: [a1, phase1, a2, phase2]
  const headP = (nb) => { if (!nb) P(g); for (let i = 0; i <= 72; i++) { const t = i / 72 * Math.PI * 2, k = 1 + HS[0] * Math.cos(t - HS[1] - f * 0.6) + HS[2] * Math.cos(2 * t - HS[3]) - (Math.sin(t) > 0 ? 0.015 * Math.sin(t) ** 4 : 0);
    let x = hx + Math.cos(t) * R * HX * k, y = hy + Math.sin(t) * R * HY * k; if (RK && Math.sin(t) > 0) { const sn = Math.sin(t); y -= R * 0.07 * sn ** 3; x += R * 0.07 * sn ** 2 * (Math.cos(t) > 0 ? 1 : 0.3); } i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); };
  // shoes
  const shoe = (x, y, d) => { if (CLEAN) { g.save(); g.translate(x, y); g.scale(0.62, 0.62); g.translate(-x, -y); } P(g); g.moveTo(x - 20 * d, y - 22); g.quadraticCurveTo(x + 2 * d, y - 30, x + 14 * d, y - 18); g.quadraticCurveTo(x + 40 * d, y - 14, x + 40 * d, y - 2); g.lineTo(x + 38 * d, y + 3); g.lineTo(x - 22 * d, y + 3); g.closePath(); g.fillStyle = C.shoe; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke();
    path(g, [[x - 21 * d, y - 2], [x + 39 * d, y - 2]], 4, '#4a3a40'); path(g, [[x + 22 * d, y - 16], [x + 26 * d, y - 4]], 2.5, 'rgba(0,0,0,0.4)'); ell(g, x + 32 * d, y - 9, 5, 3, 'rgba(255,255,255,0.35)'); if (CLEAN) g.restore(); };
  if (!sit) { const L = o.legs || 'stand', ph = o.ph || 0;
    const lg = (s) => { const hx2 = bx + s * (L === 'walk2' ? 9 : RK ? 18 : 26); let fx, kx, lift = 0;
      if (L === 'walk2') { const q = ((ph + (s > 0 ? 0 : 0.5)) % 1 + 1) % 1, d = f >= 0 ? 1 : -1, half = o.half || 120, SF = 0.6;
        let xo, li = 0; if (q < SF) xo = half * (1 - 2 * q / SF); else { const u = (q - SF) / (1 - SF), e = u * u * u * (u * (u * 6 - 15) + 10); xo = -half + 2 * half * e; li = Math.sin(Math.PI * u) * (o.liftPx || 34) * Math.pow(Math.sin(Math.PI * u), 0.3); }
        fx = hx2 + d * xo; const fy = gy - 8 - li; const Lt = (gy - 8 - hipY0) * 0.5 * 1.012, Dx = fx - hx2, Dy = fy - hipY, D = Math.min(Math.hypot(Dx, Dy), 2 * Lt - 0.01);
        const hh = Math.sqrt(Math.max(0, Lt * Lt - D * D / 4)), nx = Dx / Math.hypot(Dx, Dy), ny = Dy / Math.hypot(Dx, Dy); let px = -ny, py = nx; if (px * d < 0) { px = -px; py = -py; }
        const kx2 = hx2 + nx * D / 2 + px * hh, ky2 = hipY + ny * D / 2 + py * hh; const ex = hx2 + nx * D, ey2 = hipY + ny * D;
        path(g, [[hx2, hipY], [kx2, ky2], [ex, ey2]], LIMB, INK); const tilt = li > 1 ? -d * Math.min(0.35, li / 90) : 0; g.save(); g.translate(ex, gy - 2 - li); g.rotate(tilt); shoe(0, 0, d); g.restore(); return; }
      if (L === 'walk') { const a = Math.sin((ph + (s > 0 ? 0 : 0.5)) * Math.PI * 2); fx = hx2 + a * 46 * LK * (f >= 0 ? 1 : -1) + s * 6; lift = Math.max(0, Math.cos((ph + (s > 0 ? 0 : 0.5)) * Math.PI * 2)) * 18 * LK; kx = (hx2 + fx) / 2 + 22 * (f >= 0 ? 1 : -1); }
      else if (L === 'tiptoe') { fx = hx2 + s * 8; kx = hx2 + s * 4; lift = 10; }
      else { fx = hx2 + s * 12; kx = hx2 + s * 6; }
      path(g, [[hx2, hipY], [kx, hipY + (gy - hipY) * 0.5 - lift * 0.4], [fx, gy - 8 - lift]], LIMB, INK); shoe(fx, gy - 2 - lift, f ? (f > 0 ? 1 : -1) : s); };
    lg(-1); lg(1); }
  else if (o.legsVisible !== false) { const d = f > 0.3 ? 1 : f < -0.3 ? -1 : 0;
    for (const s of [-1, 1]) { const hx2 = bx + s * 22; if (d) { const kx = hx2 + 165 * d; path(g, [[hx2, hipY], [kx, hipY + 4], [kx + 6 * d, gy - 8]], 13, INK); shoe(kx + 6 * d, gy - 2, d); }
      else { const kx = hx2 + s * 12, ky = hipY + 26; ell(g, kx, ky, 26, 20, C.pants, LW, OL); ell(g, kx - 6, ky - 6, 10, 6, 'rgba(255,255,255,0.12)'); path(g, [[kx + s * 2, ky + 16], [kx + s * 6, gy - 8]], 13, INK); shoe(kx + s * 6, gy - 2, s); } } }
  // arms
  const FRONT = new Set(['offer', 'raise', 'heart', 'basket', 'two', 'drop', 'pen', 'belly', 'mouth', 'eyes', 'wave', 'clip', 'writeF', 'lapL', 'lapW', 'mapL', 'mapR', 'tap']);
  const sx0 = (s) => bx + s * (bodyW * 0.8 - 6), sy = by + 46, wj = o.wj || 0;
  const armPts = (s, kind) => { const sx = sx0(s);
    switch (kind) {
      case 'swing': { const a = (o.armA || 0) * (s < 0 ? 1 : -1), d = f >= 0 ? 1 : -1; return [[sx, sy], [sx + s * 12 + d * a * 38, sy + 64 - Math.abs(a) * 4], [sx + s * 8 + d * a * 92, sy + 124 - Math.abs(a) * 22]]; }
      case 'hip': return [[sx, sy], [sx + s * 58, sy + 46], [sx + s * 8, sy + 92]];
      case 'up': return [[sx, sy], [sx + s * 74, sy - 40], [sx + s * 96, sy - 120]];
      case 'lift': return [[sx, sy], [sx + s * 40, sy - 70 - (o.reach || 0) * 0.5], [sx + s * 30, sy - 170 - (o.reach || 0)]];
      case 'head': return [[sx, sy], [sx + s * 70, sy - 40], [sx + s * 46, sy - 150]];
      case 'point': return [[sx, sy], [sx + s * 70, sy - 6], [sx + s * 140, sy - 34]];
      case 'reach': return [[sx, sy], [sx + s * 60, sy - 20], [sx + s * 128, sy - 70]];
      case 'write': return [[sx, sy], [sx + (s > 0 ? 40 : 10), sy + 62], [sx + (s > 0 ? 120 : 150) + wj, sy + 70 + wj * 0.3]];
      case 'writeF': return [[sx, sy], [sx + s * 26, sy + 64], [bx + s * 30 + (s > 0 ? wj : 0), sy + 112 - (s > 0 ? Math.abs(wj) * 0.5 : 0)]];
      case 'shrug': return [[sx, sy], [sx + s * 54, sy + 30], [sx + s * 92, sy - 26]];
      case 'mouth': return [[sx, sy], [sx + s * 40, sy + 20], [hx + f * R * 0.3 + s * 6, hy + R * 0.62]];
      case 'eyes': return [[sx, sy], [sx + s * 46, sy - 10], [hx + f * R * 0.3 + s * R * 0.3, hy + R * 0.14]];
      case 'wave': return [[sx, sy], [sx + s * 80, sy - 40], [hx + s * R * 1.35 + wj, hy - R * 0.25]];
      case 'clip': return [[sx, sy], [sx + s * 30, sy + 50], [bx + s * 22, sy + 70]];
      case 'lapL': return [[sx, sy], [sx + s * 26, sy + 80], [bx - 50, hipY - 14]];
      case 'lapW': return [[sx, sy], [sx + s * 34, sy + 76], [bx + 14 + wj, hipY - 34 + Math.abs(wj) * 0.3]];
      case 'mapL': return [[sx, sy], [sx - 40, sy + 56], [bx - 64 + f * 10, sy + 60]];
      case 'mapR': return [[sx, sy], [sx + 40, sy + 56], [bx + 64 + f * 10, sy + 60]];
      case 'carry': return [[sx, sy], [sx + s * 54, sy - 6], [sx + s * 70, sy - 84]];
      case 'tap': return [[sx, sy], [sx + s * 40, sy + 40], [bx + s * 10 + f * 10, sy + 64]];
      case 'wave2': return [[sx, sy], [sx + s * 66, sy - 30], [sx + s * 74 + wj, sy - 120]];
      case 'offer': return [[sx, sy], [sx + s * 44, sy + 62], [sx + s * 112, sy + 48]];
      case 'raise': return [[sx, sy], [sx + s * 74, sy - 20], [sx + s * 104, sy - 150]];
      case 'two': return [[sx, sy], [sx + s * 80, sy - 6], [sx + s * 150, sy - 72]];
      case 'basket': return [[sx, sy], [sx + s * 26, sy + 70], [sx + s * 52, sy + 118]];
      case 'heart': return [[sx, sy], [sx + s * 34, sy + 70], [bx + s * 18, sy + 44]];
      case 'drop': return [[sx, sy], [sx + s * 54, sy + 54], [sx + s * 104, sy + 112]];
      case 'belly': return [[sx, sy], [sx + s * 52, sy + 64], [bx + s * 28, sy + 118]];
      case 'pen': return [[sx, sy], [sx + s * 30, sy + 70], [bx + s * 6, sy + 96 + wj * 0.2]];
      case 'door': return [[sx, sy], [sx + s * 60, sy + 10], [sx + s * 126, sy + 4]];
      default: return [[sx, sy], [sx + s * 30, sy + 64], [sx + s * 32, sy + 138]];
    } };
  const hands = {};
  const drawArm = (s, kind) => { const pts = armPts(s, kind); path(g, pts, LIMB, INK); const h = pts[pts.length - 1]; ell(g, h[0], h[1], HAND, HAND, INK); hands[s < 0 ? 'L' : 'R'] = h; };
  const kinds = { [-1]: o.L || 'hang', [1]: o.R || 'hang' };
  for (const s of [-1, 1]) if (!FRONT.has(kinds[s])) drawArm(s, kinds[s]);
  // body
  const WT = bodyW * 0.8, WB = bodyW * 0.88; const egg = RK ? () => { const wt = bodyW * 0.9, wm = bodyW, bot = hipY + 20, top = by - 10; P(g); g.moveTo(bx, top); g.bezierCurveTo(bx + wt * 0.9, top, bx + wt, top + 30, bx + wt, top + 80); g.bezierCurveTo(bx + wm * 1.04, by + 170, bx + wm, bot - 60, bx + wm * 0.96, bot - 44); g.bezierCurveTo(bx + wm * 0.9, bot + 2, bx + wm * 0.4, bot + 2, bx, bot); g.bezierCurveTo(bx - wm * 0.4, bot + 2, bx - wm * 0.9, bot + 2, bx - wm * 0.96, bot - 44); g.bezierCurveTo(bx - wm, bot - 60, bx - wm * 1.04, by + 170, bx - wt, top + 80); g.bezierCurveTo(bx - wt, top + 30, bx - wt * 0.9, top, bx, top); g.closePath(); } : () => { P(g); g.moveTo(bx, by - 8); g.bezierCurveTo(bx + WT * 0.85, by - 8, bx + WT, by + 14, bx + WT, by + 64); g.lineTo(bx + WB, hipY - 60); g.bezierCurveTo(bx + WB, hipY + 4, bx + WB * 0.55, hipY + 10, bx, hipY + 10); g.bezierCurveTo(bx - WB * 0.55, hipY + 10, bx - WB, hipY + 4, bx - WB, hipY - 60); g.lineTo(bx - WT, by + 64); g.bezierCurveTo(bx - WT, by + 14, bx - WT * 0.85, by - 8, bx, by - 8); g.closePath(); };
  if (C.top === 'coat' && !RK) { // lab coat flares past the hips
    P(g); g.moveTo(bx - bodyW * 0.8, by + 40); g.lineTo(bx - bodyW * 1.05, hipY + 70); g.lineTo(bx + bodyW * 1.05, hipY + 70); g.lineTo(bx + bodyW * 0.8, by + 40); g.closePath(); g.fillStyle = C.c1; g.fill(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke();
    path(g, [[bx, hipY], [bx, hipY + 68]], 3.5, OL); for (const sg of [-1, 1]) { rr(g, bx + sg * 56 - 22, hipY + 6, 44, 34, 4); g.fillStyle = '#ecece6'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); stitch(g, [[bx + sg * 56 - 18, hipY + 12], [bx + sg * 56 + 18, hipY + 12]], 'rgba(80,90,120,0.4)', 1.5); } g.save(); g.globalAlpha = 0.18; g.fillStyle = '#4a4a70'; P(g); g.moveTo(bx + bodyW * 0.4, by + 40); g.lineTo(bx + bodyW * 1.05, hipY + 70); g.lineTo(bx + bodyW * 0.55, hipY + 70); g.closePath(); g.fill(); g.restore(); }
  g.save(); egg(); g.fillStyle = C.c2; g.fill(); g.clip();
  if (C.top === 'stripes') { for (let y = by + 30; y < hipY - 50; y += 30) { g.fillStyle = C.c1; g.fillRect(bx - 120, y, 240, 9); } }
  else if (C.top === 'plain') { g.fillStyle = C.c1; g.fillRect(bx - 120, by - 20, 240, 400); for (let y = by + 10; y < hipY - 46; y += 16) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.fillRect(bx - 120, y, 240, 5); } }
  else if (C.top === 'cardigan') { g.fillStyle = C.c1; g.fillRect(bx - 120, by - 20, 240, 400); P(g); g.moveTo(bx - 30, by - 10); g.lineTo(bx, by + 90); g.lineTo(bx + 30, by - 10); g.closePath(); g.fillStyle = C.c2; g.fill(); path(g, [[bx, by + 90], [bx, hipY - 40]], 3, 'rgba(0,0,0,0.35)'); for (let i = 0; i < 3; i++) ell(g, bx + 8, by + 110 + i * 26, 5, 5, '#e9dcc0', 2, OL); }
  else if (C.top === 'vest') { g.fillStyle = C.c2; g.fillRect(bx - 120, by - 20, 240, 400); for (let y = by + 6; y < hipY; y += 22) { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(bx - 120, y, 240, 3); }
    for (const sg of [-1, 1]) { P(g); g.moveTo(bx + sg * 26 + f * 6, by - 12); g.lineTo(bx + sg * 120, by - 12); g.lineTo(bx + sg * 120, hipY + 20); g.lineTo(bx + sg * 12 + f * 6, hipY + 20); g.lineTo(bx + sg * 16 + f * 6, by + 70); g.closePath(); g.fillStyle = C.c1; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke();
      g.save(); g.clip(); for (const yy of [by + 86, hipY - 70]) { g.fillStyle = '#d8dce4'; g.fillRect(bx - 130, yy, 260, 15); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(bx - 130, yy + 2, 260, 4); g.strokeStyle = OL; g.lineWidth = 2.5; g.strokeRect(bx - 130, yy, 260, 15); }
      g.globalAlpha = 0.12; for (let x = bx - 120; x < bx + 120; x += 5) { g.fillStyle = '#000'; g.fillRect(x, by - 12, 1.5, hipY - by + 40); } g.restore(); }
    rr(g, bx + 40 + f * 6, hipY - 60, 34, 28, 4); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); path(g, [[bx - 64 + f * 6, by + 40], [bx - 64 + f * 6, by + 70]], 5, '#3a3a3a'); ell(g, bx - 64 + f * 6, by + 38, 5, 5, '#c8c8c8', 2, OL); }
  else if (C.top === 'server') { g.fillStyle = C.c1; g.fillRect(bx - 120, by - 20, 240, 400); for (let y = by + 10; y < hipY; y += 26) { g.fillStyle = 'rgba(120,130,170,0.07)'; g.fillRect(bx - 120, y, 240, 8); } }
  else if (C.top === 'coat') { g.fillStyle = C.c1; g.fillRect(bx - 120, by - 20, 240, 400); P(g); g.moveTo(bx - 24, by - 8); g.lineTo(bx, by + 70); g.lineTo(bx + 24, by - 8); g.closePath(); g.fillStyle = C.c2; g.fill(); path(g, [[bx - 26, by - 8], [bx - 6, by + 80]], 3, OL); path(g, [[bx + 26, by - 8], [bx + 6, by + 80]], 3, OL); g.fillStyle = '#3a6fb0'; g.fillRect(bx + 34, by + 60, 7, 26); }
  if (C.top !== 'coat' && !RK) { g.fillStyle = C.pants; g.fillRect(bx - 120, hipY - 40, 240, 80); path(g, [[bx - 120, hipY - 44], [bx + 120, hipY - 44]], 9, C.top === 'stripes' ? '#d9cdb4' : 'rgba(0,0,0,0.25)'); }
  if (RK) rkOutfit(g, C, bx, by, hipY, bodyW, f); else clothes(g, C, bx, by, hipY, bodyW, f);
  const sh = g.createLinearGradient(bx - bodyW, 0, bx + bodyW, 0); sh.addColorStop(0, 'rgba(255,248,230,0.18)'); sh.addColorStop(0.55, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(20,10,30,0.30)'); if (!RK) { g.fillStyle = sh; g.fillRect(bx - 140, by - 20, 280, 260); }
  noise(g, bx - bodyW, by, bodyW * 2, bodyH, 0.025, 7);
  g.restore(); if (RK) { g.save(); egg(); g.clip(); g.translate(-7, 6); egg(); g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.16)'; g.stroke(); g.restore(); } egg(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke();
  if (C.apron && !sit && !RK) { const at = hipY - 40, ab = hipY + 96, aw = bodyW * 0.92; P(g); g.moveTo(bx - aw, at); g.lineTo(bx + aw, at); g.quadraticCurveTo(bx + aw + 8, ab - 30, bx + aw + 4, ab); g.lineTo(bx - aw - 4, ab); g.quadraticCurveTo(bx - aw - 8, ab - 30, bx - aw, at); g.closePath(); g.fillStyle = C.apron; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
    g.save(); g.clip(); g.fillStyle = 'rgba(40,30,70,0.12)'; g.fillRect(bx + aw * 0.2, at, aw, ab - at); for (const xx of [-0.45, 0.1, 0.6]) path(g, [[bx + xx * aw, at + 10], [bx + xx * aw + 4, ab]], 2.5, 'rgba(40,30,60,0.18)'); g.restore();
    rr(g, bx - 40, at + 30, 80, 34, 4); g.fillStyle = 'rgba(0,0,0,0.06)'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.fillStyle = C.vest; g.fillRect(bx - aw, at - 6, 2 * aw, 12); g.lineWidth = 3; g.strokeRect(bx - aw, at - 6, 2 * aw, 12); }
  if (C.collar === 'turtle') { P(g); g.ellipse(bx, by + 2, 44, 16, 0, 0, Math.PI * 2); g.fillStyle = C.c1; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke(); path(g, [[bx - 30, by + 4], [bx + 30, by + 4]], 2.5, 'rgba(0,0,0,0.3)'); }
  else if (C.top !== 'coat' && !RK) for (const s of [-1, 1]) { if (C.top === 'server' && C.bow) continue; P(g); g.moveTo(bx + s * 4 + f * 8, by + 2); g.lineTo(bx + s * 34 + f * 8, by - 4); g.lineTo(bx + s * 26 + f * 8, by + 26); g.closePath(); g.fillStyle = '#fbf7ee'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke(); }
  if (o.lap) { g.save(); g.translate(bx + 6, hipY - 22); g.rotate(-0.1); g.scale(1, 0.62); g.fillStyle = '#9b6a3c'; g.fillRect(-62, -46, 124, 92); g.lineWidth = 5; g.strokeStyle = OL; g.strokeRect(-62, -46, 124, 92);
    g.fillStyle = '#fbfaf2'; g.fillRect(-53, -38, 106, 76); g.fillStyle = '#9a9a96'; g.fillRect(-18, -52, 36, 12); for (let i = 0; i < 5; i++) { g.fillStyle = i < (o.lines ?? 3) ? '#4a4a6a' : '#c4c4c0'; g.fillRect(-42, -26 + i * 13, 62 - (i * 17 % 26), 4); } g.restore(); }
  // head
  g.save(); g.translate(hx, hy + R * 0.9); g.rotate(o.tilt || 0); g.scale(HK, HK); g.translate(-hx, -hy - R * 0.9);
  const sc = ex === 'scared', cough = ex === 'cough';
  g.save(); headP(); g.fillStyle = RK ? '#b4b0c6' : '#fbfbfd'; g.fill(); headP(); g.clip();
  if (RK) { g.save(); g.filter = 'blur(7px)'; g.translate(hx - R * 0.13, hy - R * 0.15); g.scale(0.95, 0.95); g.translate(-hx, -hy); headP(); g.fillStyle = '#fbfbfd'; g.fill(); g.restore(); }
  const hs = g.createRadialGradient(hx - R * 0.2, hy - R * 0.45, R * 0.2, hx, hy - R * 0.1, R * 1.2); hs.addColorStop(0, 'rgba(255,255,255,0)'); hs.addColorStop(0.6, 'rgba(0,0,0,0)'); hs.addColorStop(1, 'rgba(110,100,150,0.34)'); if (!RK) { g.fillStyle = hs; g.fillRect(hx - R, hy - R, 2 * R, 2 * R); }
  if (sc) { const bg = g.createLinearGradient(0, hy - R, 0, hy + 10); bg.addColorStop(0, 'rgba(70,120,230,0.55)'); bg.addColorStop(1, 'rgba(70,120,230,0)'); g.fillStyle = bg; g.fillRect(hx - R, hy - R, 2 * R, R + 10); }
  // side hair patches (Rick style: flat crescents under the hat, bigger on the back of the head)
  const patch = (sd) => { const inn = sd * R * ((RK ? 0.72 : 0.66) - sd * f * 0.24), out = sd * R * 1.25; P(g);
    g.moveTo(hx + out, hy - R * 0.5); g.lineTo(hx + inn, hy - R * 0.5); g.bezierCurveTo(hx + inn - sd * R * 0.04, hy - R * 0.2, hx + inn + sd * R * 0.06, hy - R * 0.02, hx + inn + sd * R * 0.2, hy + R * 0.14);
    g.quadraticCurveTo(hx + inn + sd * R * 0.26, hy + R * 0.06, hx + inn + sd * R * 0.3, hy + R * 0.18); g.lineTo(hx + out, hy + R * 0.2); g.closePath(); };
  if (RK && (C.hat !== 'none' || C.hair === 'bald')) for (const sd of [-1, 1]) { const hc = C.hairCol, top = C.hair === 'bald' ? -0.42 : -0.62, inn = 0.74 - sd * f * 0.18; P(g);
    g.moveTo(hx + sd * R * 1.3, hy + R * top); g.lineTo(hx + sd * R * inn, hy + R * top); for (let i = 1; i <= 8; i++) { const v = i / 8; g.lineTo(hx + sd * R * (inn + 0.1 * v + 0.035 * Math.sin(v * Math.PI * 4)), hy + R * (top + (0.24 - top) * v)); }
    g.lineTo(hx + sd * R * 1.3, hy + R * 0.3); g.closePath(); const pg = g.createLinearGradient(0, hy + R * top, 0, hy + R * 0.25); pg.addColorStop(0, mix(hc, 0.15)); pg.addColorStop(1, mix(hc, -0.2)); g.fillStyle = pg; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
    g.save(); g.clip(); g.globalAlpha = 0.3; for (let i = 0; i < 4; i++) path(g, [[hx + sd * R * (inn + 0.12 + i * 0.07), hy + R * (top + 0.08)], [hx + sd * R * (inn + 0.2 + i * 0.07), hy + R * 0.18]], 3, mix(C.hairHi || hc, 0.4)); g.restore(); }
  if (!RK) for (const sd of [-1, 1]) { patch(sd); const pg = g.createLinearGradient(0, hy - R * 0.5, 0, hy + R * 0.2); pg.addColorStop(0, C.hairHi || C.hairCol); pg.addColorStop(1, C.hairCol); g.fillStyle = pg; g.fill(); g.lineWidth = RK ? 2.5 : 5; g.strokeStyle = OL; g.stroke(); }
  g.restore(); headP(); g.lineWidth = LW; g.lineJoin = 'round'; g.strokeStyle = OL; g.stroke();
  if (C.hat === 'none') { const hc2 = C.hairCol, hh2 = C.hairHi || hc2, sx2 = f * R * 0.12;
    let capA = null; const LONG = RK && (C.hair === 'bun' || C.hair === 'bob' || C.hair === 'long'); const TUFT = !LONG && (C.hair === 'curlytop' || C.hair === 'side' || C.hair === 'curly' || C.hair === 'tuft' || !C.hair);
    const hairPts = () => { // outer edge (on/just outside the head) then hairline back, inside the head outline
      const pts = [], N = 64, a0 = Math.PI * (LONG ? 0.8 : TUFT ? 0.96 : 0.98), a1 = Math.PI * (LONG ? 2.2 : TUFT ? 2.04 : 2.02);
      let sd = 7 + (C.hairCol.charCodeAt(3) || 0); const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const ph = rnd() * 0.5;
      for (let i = 0; i <= N; i++) { const u = i / N, t = a0 + (a1 - a0) * u; const kk = 1 + HS[0] * Math.cos(t - HS[1] - f * 0.6) + HS[2] * Math.cos(2 * t - HS[3]);
        let out = 0.012; if (TUFT && u > 0.12 && u < 0.88) { const w = ((u - 0.12) / 0.76 * 4 + ph) % 1; out = 0.02 + 0.075 * Math.pow(1 - Math.abs(w - 0.5) * 2, 1.4) * Math.sin(Math.PI * (u - 0.12) / 0.76) ** 0.4; }
        if (LONG) { const e = Math.max(0, (Math.abs(u - 0.5) - 0.28) / 0.22); out = 0.015 + (C.hair === 'bob' ? 0.13 : 0.08) * e * e; }
        pts.push([hx + Math.cos(t) * R * kk * (1 + out), hy + Math.sin(t) * R * kk * (1 + out)]); }
      if (LONG) { // locks down to the jaw, scalloped fringe across the forehead
        const L = [], yF = hy - R * 0.4; const lock = (sd) => [[hx + sd * R * 0.72, hy + R * 0.66], [hx + sd * R * 0.66, hy + R * 0.42], [hx + sd * R * 0.7, hy + R * 0.12], [hx + sd * R * 0.68, hy - R * 0.14], [hx + sd * R * 0.6, hy - R * 0.32]];
        L.push(...lock(1)); const M = 36; for (let i = 0; i <= M; i++) { const v = i / M, x = hx + R * 0.58 * (1 - 2 * v); L.push([x + sx2 * 0.6, yF - R * 0.05 * Math.sin(Math.PI * v) + R * 0.07 * Math.abs(Math.sin(v * Math.PI * 4 + ph))]); }
        L.push(...lock(-1).reverse()); return pts.concat(L); }
      // hairline: from right side back to left; tufts dip low at the temples and zig-zag across the forehead
      const yTop = hy - R * (TUFT ? 0.5 : 0.34), ySide = hy + R * (TUFT ? 0.12 : -0.02), M = 40;
      for (let i = 0; i <= M; i++) { const u = i / M, x = hx + R * 0.98 * (1 - 2 * u) * (1 - 0.06 * Math.sin(Math.PI * u)); const e = Math.pow(Math.abs(1 - 2 * u), TUFT ? 3.2 : 4);
        let y = yTop + (ySide - yTop) * e + sx2 * 0; if (TUFT && e < 0.6) y += R * 0.045 * Math.sin(u * Math.PI * 11 + ph * 6) * (1 - e); pts.push([x + sx2 * (1 - e), y]); }
      return pts; };
    const capRK = () => { const pts = hairPts(); P(g); g.moveTo(...pts[0]); for (const q of pts.slice(1)) g.lineTo(...q); g.closePath(); };
    const cap = (k, dip) => { capA = [k, dip]; if (RK) return capRK(); P(g); for (let i = 0; i <= 40; i++) { const t = Math.PI + i / 40 * Math.PI; const kk = 1 + HS[0] * Math.cos(t - HS[1] - f * 0.6) + HS[2] * Math.cos(2 * t - HS[3]); const rr0 = RK ? 1.0 : 1.04; g.lineTo(hx + Math.cos(t) * R * rr0 * kk, hy + Math.sin(t) * R * rr0 * kk); }
      g.lineTo(hx + R * 0.98, hy - R * 0.2); g.bezierCurveTo(hx + R * 0.6, hy - R * dip, hx + sx2 + R * 0.25, hy - R * (dip + 0.12), hx + sx2, hy - R * (dip + 0.1)); g.bezierCurveTo(hx + sx2 - R * 0.35, hy - R * (dip + 0.1), hx - R * 0.65, hy - R * dip, hx - R * 0.98, hy - R * 0.2); g.closePath(); };
    const fillHair = () => { if (RK) { const base = hc2.length === 7 ? hc2 : '#5a3a24', hi = hh2.length === 7 ? hh2 : mix(base, 0.3);
      g.save(); headP(); g.clip(); g.filter = 'blur(5px)'; g.translate(0, 8); capRK(); g.fillStyle = 'rgba(30,15,40,0.18)'; g.fill(); g.restore();
      capRK(); g.fillStyle = base; g.fill(); g.save(); capRK(); g.clip();
      let sd = 21; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      if (TUFT) { // painted tufts: light streaks fanning up from the hairline, darker roots
        g.filter = 'blur(1.5px)'; for (let i = 0; i < 26; i++) { const x = hx - R * 0.95 + rnd() * R * 1.9, y = hy - R * (0.42 + rnd() * 0.12), L = R * (0.25 + rnd() * 0.3), dx = (x - hx) * 0.35;
          g.globalAlpha = 0.18 + rnd() * 0.25; path(g, [[x, y], [x + dx * 0.4 + R * 0.12, y - L * 0.6, x + dx + R * 0.25, y - L]], 3 + rnd() * 5, mix(hi, 0.35)); }
        g.globalAlpha = 1; g.filter = 'blur(8px)'; const gr = g.createLinearGradient(0, hy - R * 0.3, 0, hy - R * 0.62); gr.addColorStop(0, mix(base, -0.35)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(hx - R * 1.2, hy - R * 0.7, R * 2.4, R * 0.9); }
      else { if (LONG) { g.globalAlpha = 0.22; for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1, xx = hx + sd * R * (0.55 + rnd() * 0.5); path(g, [[xx, hy - R * (0.6 + rnd() * 0.3)], [xx + sd * R * 0.12, hy + R * 0.1, xx - sd * R * 0.02, hy + R * 0.7]], 2.5 + rnd() * 3, mix(hi, 0.4)); } g.globalAlpha = 1; } // smooth glossy cap: side-lit gradient, one long highlight arc
        const gr = g.createLinearGradient(hx - R, 0, hx + R, 0); gr.addColorStop(0, mix(base, 0.18)); gr.addColorStop(0.55, base); gr.addColorStop(1, mix(base, -0.35)); g.fillStyle = gr; g.fillRect(hx - R * 1.4, hy - R * 1.4, R * 2.8, R * 2.4);
        g.globalAlpha = 0.8; path(g, [[hx - R * 0.6, hy - R * 0.8], [hx - R * 0.1, hy - R * 1.0, hx + R * 0.45, hy - R * 0.86]], 5, mix(hi, 0.55)); g.globalAlpha = 0.35; path(g, [[hx + R * 0.55, hy - R * 0.7], [hx + R * 0.8, hy - R * 0.5, hx + R * 0.86, hy - R * 0.3]], 3, mix(hi, 0.4)); g.globalAlpha = 1; }
      g.restore();
      // thin hairline, thick outer contour only where hair leaves the head
      capRK(); g.save(); headP(); g.clip(); capRK(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.restore();
      g.save(); P(g); g.rect(hx - R * 3, hy - R * 3, R * 6, R * 6); headP(true); g.clip('evenodd'); capRK(); g.lineWidth = LW; g.lineJoin = 'round'; g.strokeStyle = OL; g.stroke(); g.restore();
      if (C.hair === 'bun' && C.hband) { // headband along the hairline, like Rick's waitress-type hair
        const pts = []; for (let i = 0; i <= 30; i++) { const v = i / 30, x = hx - R * 1.05 + R * 2.1 * v; pts.push([x, hy - R * 0.44 - R * 0.1 * Math.pow((x - hx) / R, 2) + R * 0.04]); } g.save(); headP(); g.clip(); P(g); g.moveTo(...pts[0]); for (const q of pts) g.lineTo(q[0], q[1]); for (const q of pts.slice().reverse()) g.lineTo(q[0], q[1] - R * 0.13); g.closePath(); g.fillStyle = C.hband || C.band || mix(base, -0.15); g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.globalAlpha = 0.35; P(g); for (const [k, q] of pts.entries()) k ? g.lineTo(q[0], q[1] - R * 0.1) : g.moveTo(q[0], q[1] - R * 0.1); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); g.restore(); }
      return; }
    const gr = g.createLinearGradient(0, hy - R, 0, hy - R * 0.2); gr.addColorStop(0, hh2); gr.addColorStop(1, hc2); g.fillStyle = gr; g.fill(); if (RK) { g.save(); g.clip(); let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 40; i++) { const a = Math.PI * (1.05 + rnd() * 0.9), r0 = R * (0.3 + rnd() * 0.5); const x0 = hx + Math.cos(a) * r0 * 0.4, y0 = hy - R * 1.05; const x1 = hx + Math.cos(a) * R * 1.05, y1 = hy + Math.sin(a) * R * (0.25 + rnd() * 0.3); g.globalAlpha = 0.12 + rnd() * 0.14; path(g, [[x0, y0], [(x0 + x1) / 2 + (rnd() - 0.5) * 20, (y0 + y1) / 2, x1, y1]], 1.6 + rnd() * 1.6, rnd() > 0.35 ? '#000' : hh2); } g.globalAlpha = 1; const sp = g.createRadialGradient(hx - R * 0.35, hy - R * 0.85, 4, hx - R * 0.35, hy - R * 0.85, R * 0.45); sp.addColorStop(0, 'rgba(255,255,255,0.35)'); sp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sp; g.fillRect(hx - R * 1.2, hy - R * 1.3, R * 2.4, R); g.restore(); cap(...capA); } g.lineWidth = RK ? 3 : LW; g.strokeStyle = OL; g.stroke(); if (RK) { headP(); g.lineWidth = LW; g.stroke(); } };
    if (C.hair === 'bun') { ell(g, hx - f * R * 0.35, hy - R * 1.02, R * 0.36, R * 0.3, hc2, LW, OL); ell(g, hx - f * R * 0.35 - R * 0.1, hy - R * 1.1, R * 0.12, R * 0.07, 'rgba(255,255,255,0.25)'); cap(1, 0.5); fillHair(); if (!RK) { path(g, [[hx - R * 0.5, hy - R * 0.75], [hx - R * 0.1, hy - R * 0.62]], 3, 'rgba(255,255,255,0.3)'); path(g, [[hx + R * 0.2, hy - R * 0.85], [hx + R * 0.6, hy - R * 0.55]], 3, 'rgba(0,0,0,0.25)'); } }
    if (C.hair === 'slick') { cap(1, 0.46); fillHair(); if (!RK) { P(g); g.ellipse(hx - R * 0.3, hy - R * 0.78, R * 0.34, R * 0.07, -0.25, 0, 7); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill(); path(g, [[hx + sx2 - R * 0.28, hy - R * 0.98], [hx + sx2 - R * 0.22, hy - R * 0.58]], 4, OL); for (const k of [0.1, 0.3, 0.5]) path(g, [[hx + sx2 - R * 0.1 + k * R, hy - R * 0.95], [hx + sx2 + k * R * 1.2, hy - R * 0.6]], 2.5, 'rgba(255,255,255,0.22)'); } }
    if (C.hair === 'curlytop') { for (let i = 0; i < (RK ? 0 : 9); i++) { const t = Math.PI * (1.08 + i * 0.105); ell(g, hx + Math.cos(t) * R * 0.92, hy + Math.sin(t) * R * 0.92, R * 0.24, R * 0.22, hc2, 5, OL); } cap(1, 0.52); fillHair(); if (!RK) for (let i = 0; i < 7; i++) ell(g, hx - R * 0.6 + i * R * 0.2, hy - R * 0.7 - (i % 2) * R * 0.12, R * 0.07, R * 0.05, 'rgba(255,255,255,0.22)'); }
    if (C.hair === 'bob' && RK) { cap(1, 0.5); fillHair(); }
    if (C.hair === 'bob' && !RK) { for (const sd of [-1, 1]) { P(g); g.moveTo(hx + sd * R * 0.98, hy - R * 0.3); g.quadraticCurveTo(hx + sd * R * 1.18, hy + R * 0.3, hx + sd * R * 1.02, hy + R * 0.62); g.lineTo(hx + sd * R * 0.74, hy + R * 0.5); g.quadraticCurveTo(hx + sd * R * 0.82, hy, hx + sd * R * 0.7, hy - R * 0.3); g.closePath(); g.fillStyle = hc2; g.fill(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke(); } cap(1, 0.42); fillHair(); }
    if (C.hair === 'bald') { P(g); g.ellipse(hx - R * 0.3, hy - R * 0.72, R * 0.22, R * 0.08, -0.4, 0, 7); g.fillStyle = 'rgba(255,255,255,0.8)'; g.fill(); }
  }
  // hats: sit low, cover the crown, toon-shaded with a specular streak
  const T = hy - R * 0.36, W = R * 1.05, hc = C.hatCol, hcx = hx + f * 6;
  const shade = (x0, y0, x1, y1, a = 0.42) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(255,255,255,0.30)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, `rgba(15,8,30,${a})`); return gr; };
  g.save(); g.translate(hcx, T); g.rotate((o.tilt || 0) * 0.3 + f * 0.04);
  if (C.hat === 'cap') { // puffy striped work cap with button, band and visor
    const crown = () => { P(g); g.moveTo(-W * 1.0, 0); g.bezierCurveTo(-W * 1.3, -R * 0.5, -W * 0.7, -R * 0.94, 0, -R * 0.92); g.bezierCurveTo(W * 0.7, -R * 0.94, W * 1.3, -R * 0.5, W * 1.0, 0); g.closePath(); };
    crown(); g.fillStyle = hc; g.fill(); g.save(); crown(); g.clip();
    for (let i = -6; i <= 6; i += 2) { const x0 = i / 6 * W * 1.05; P(g); g.moveTo(x0 - 9, 4); g.quadraticCurveTo(x0 * 1.2 - 8, -R * 0.6, -3 + f * 4, -R * 0.92); g.lineTo(3 + f * 4, -R * 0.92); g.quadraticCurveTo(x0 * 1.2 + 8, -R * 0.6, x0 + 9, 4); g.closePath(); g.fillStyle = C.hatStripe; g.fill(); }
    for (let i = -7; i <= 7; i += 2) { const x0 = i / 6 * W * 1.05; path(g, [[x0, 2], [x0 * 1.2, -R * 0.6, f * 4, -R * 0.92]], 2, 'rgba(0,0,0,0.25)'); }
    g.fillStyle = shade(-W, -R * 0.8, W, 0); g.fillRect(-W * 1.3, -R * 0.9, W * 2.6, R);
    path(g, [[-W * 0.62, -R * 0.56], [-W * 0.3, -R * 0.8]], 8, 'rgba(255,255,255,0.45)'); g.restore();
    crown(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke();
    rr(g, -W * 1.0, -R * 0.15, W * 2.0, R * 0.17, 8); g.fillStyle = C.band; g.fill(); g.lineWidth = 5; g.stroke(); path(g, [[-W * 0.9, -R * 0.1], [W * 0.9, -R * 0.1]], 2, 'rgba(255,255,255,0.18)');
    P(g); g.moveTo(-W * 0.62 + f * W * 0.3, R * 0.0); g.quadraticCurveTo(f * W * 0.3, R * 0.2, W * 0.62 + f * W * 0.3, 0); g.closePath(); g.fillStyle = C.band; g.fill(); g.lineWidth = 5; g.stroke();
    ell(g, f * 4, -R * 0.93, 9, 7, C.band, 4, OL); }
  if (C.hat === 'bowler') { const dome = () => { P(g); g.moveTo(-W * 0.86, -R * 0.04); g.bezierCurveTo(-W * 0.92, -R * 0.62, -W * 0.5, -R * 0.86, 0, -R * 0.86); g.bezierCurveTo(W * 0.5, -R * 0.86, W * 0.92, -R * 0.62, W * 0.86, -R * 0.04); g.closePath(); };
    P(g); g.moveTo(-W * 1.22, -R * 0.12); g.quadraticCurveTo(-W * 1.1, R * 0.12, 0, R * 0.1); g.quadraticCurveTo(W * 1.1, R * 0.12, W * 1.22, -R * 0.12); g.quadraticCurveTo(W * 1.0, -R * 0.02, 0, -R * 0.04); g.quadraticCurveTo(-W * 1.0, -R * 0.02, -W * 1.22, -R * 0.12); g.closePath(); g.fillStyle = hc; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
    dome(); g.fillStyle = hc; g.fill(); g.save(); dome(); g.clip(); g.fillStyle = shade(-W, -R * 0.9, W * 0.8, 0, 0.5); g.fillRect(-W, -R, W * 2, R * 1.1);
    rr(g, -W, -R * 0.2, W * 2, R * 0.16, 0); g.fillStyle = C.band; g.fill();
    P(g); g.ellipse(-W * 0.38, -R * 0.56, W * 0.18, R * 0.08, -0.6, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill(); g.restore();
    dome(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke(); path(g, [[-W * 0.88, -R * 0.2], [W * 0.88, -R * 0.2]], 3, OL); }
  if (C.hat === 'hardhat') { const dome = () => { P(g); g.moveTo(-W * 0.92, -R * 0.02); g.bezierCurveTo(-W * 0.98, -R * 0.74, -W * 0.46, -R * 0.98, 0, -R * 0.98); g.bezierCurveTo(W * 0.46, -R * 0.98, W * 0.98, -R * 0.74, W * 0.92, -R * 0.02); g.closePath(); };
    P(g); g.moveTo(-W * 1.18, -R * 0.02); g.quadraticCurveTo(-W * 1.2, R * 0.12, 0, R * 0.12); g.quadraticCurveTo(W * 1.4, R * 0.14, W * 1.42, -R * 0.0); g.quadraticCurveTo(W, -R * 0.08, 0, -R * 0.08); g.quadraticCurveTo(-W, -R * 0.08, -W * 1.18, -R * 0.02); g.closePath(); g.fillStyle = hc; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
    dome(); g.fillStyle = hc; g.fill(); g.save(); dome(); g.clip(); g.fillStyle = shade(-W, -R * 0.9, W * 0.8, 0, 0.45); g.fillRect(-W, -R, W * 2, R * 1.1);
    P(g); g.moveTo(-W * 0.16, -R * 0.02); g.lineTo(-W * 0.14, -R * 0.99); g.lineTo(W * 0.14, -R * 0.99); g.lineTo(W * 0.16, -R * 0.02); g.closePath(); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fill(); path(g, [[-W * 0.15, -R * 0.03], [-W * 0.13, -R * 0.96]], 3, OL); path(g, [[W * 0.15, -R * 0.03], [W * 0.13, -R * 0.96]], 3, OL);
    P(g); g.ellipse(-W * 0.48, -R * 0.6, W * 0.16, R * 0.07, -0.7, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill(); g.restore();
    dome(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke(); }
  if (C.hat === 'trilby') { P(g); g.moveTo(-W * 1.3, -R * 0.06); g.quadraticCurveTo(-W * 1.2, R * 0.16, 0, R * 0.14); g.quadraticCurveTo(W * 1.2, R * 0.16, W * 1.3, -R * 0.14); g.quadraticCurveTo(W, R * 0.0, 0, -R * 0.02); g.quadraticCurveTo(-W, R * 0.0, -W * 1.3, -R * 0.06); g.closePath(); g.fillStyle = hc; g.fill(); g.lineWidth = 5; g.strokeStyle = OL; g.stroke();
    const cr = () => { P(g); g.moveTo(-W * 0.8, 0); g.bezierCurveTo(-W * 0.86, -R * 0.5, -W * 0.6, -R * 0.8, -W * 0.16, -R * 0.74); g.quadraticCurveTo(0, -R * 0.6, W * 0.16, -R * 0.76); g.bezierCurveTo(W * 0.6, -R * 0.82, W * 0.86, -R * 0.5, W * 0.8, 0); g.closePath(); };
    cr(); g.fillStyle = hc; g.fill(); g.save(); cr(); g.clip(); g.fillStyle = shade(-W, -R * 0.8, W, 0); g.fillRect(-W, -R, W * 2, R * 1.1); rr(g, -W, -R * 0.24, W * 2, R * 0.2, 0); g.fillStyle = C.band; g.fill(); path(g, [[-W * 0.9, -R * 0.24], [W * 0.9, -R * 0.24]], 3, OL); path(g, [[-W * 0.9, -R * 0.04], [W * 0.9, -R * 0.04]], 3, OL);
    path(g, [[-W * 0.5, -R * 0.5], [-W * 0.3, -R * 0.62]], 6, 'rgba(255,255,255,0.35)'); path(g, [[0, -R * 0.62], [0, -R * 0.36]], 3, 'rgba(0,0,0,0.3)'); g.restore();
    P(g); g.moveTo(W * 0.42, -R * 0.24); g.lineTo(W * 0.52, -R * 0.46); g.lineTo(W * 0.6, -R * 0.22); g.closePath(); g.fillStyle = '#c8a040'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke();
    cr(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke(); }
  if (C.hat === 'flatcap') { const cp = () => { P(g); g.moveTo(-W * 1.0, R * 0.02); g.bezierCurveTo(-W * 1.08, -R * 0.56, W * 0.2, -R * 0.74, W * 0.82, -R * 0.2); g.quadraticCurveTo(W * 1.34, -R * 0.02, W * 1.26, R * 0.12); g.quadraticCurveTo(W * 0.6, R * 0.16, -W * 1.0, R * 0.02); g.closePath(); };
    cp(); g.fillStyle = hc; g.fill(); g.save(); cp(); g.clip(); g.globalAlpha = 0.28; for (let x = -W * 1.2; x < W * 1.4; x += 10) path(g, [[x, -R * 0.8], [x + 6, -R * 0.6], [x, -R * 0.4], [x + 6, -R * 0.2], [x, 0], [x + 6, R * 0.2]], 2.2, x % 20 < 10 ? '#2a1a0c' : '#ead6ac'); g.globalAlpha = 1;
    g.fillStyle = shade(-W, -R * 0.7, W, R * 0.1); g.fillRect(-W * 1.3, -R, W * 2.8, R * 1.3); path(g, [[-W * 0.6, -R * 0.44], [-W * 0.2, -R * 0.58]], 7, 'rgba(255,240,210,0.35)'); g.restore();
    cp(); g.lineWidth = LW; g.strokeStyle = OL; g.stroke(); path(g, [[W * 0.46, -R * 0.08], [W * 1.24, R * 0.1]], 4, OL); stitch(g, [[-W * 0.9, -R * 0.04], [W * 0.4, -R * 0.12]], 'rgba(255,240,200,0.5)', 1.8); ell(g, -W * 0.1, -R * 0.52, 7, 6, hc, 3.5, OL); }
  g.restore();
  // face
  const fx = hx + f * R * 0.3, ey = hy + R * (RK ? 0.08 : 0.12), ed = R * (RK ? 0.28 : 0.34) * (f ? 0.8 : 1);
  const lx = look * 7, ly = lookY * 6;
  const brow = (s, tilt, dy = 0) => RK ? path(g, [[fx + s * ed - 21, ey - 26 + dy + s * tilt * 1.5], [fx + s * ed, ey - 33 + dy, fx + s * ed + 21, ey - 26 + dy - s * tilt * 1.5]], 7, INK) : path(g, [[fx + s * ed - 19, ey - 20 + dy + s * tilt], [fx + s * ed + 19, ey - 20 + dy - s * tilt]], 7, INK);
  const BL = !!o.blinkNow;
  const dot = (x, y, r = 9) => { if (BL) { path(g, [[x - 12, y + 2], [x, y + 6, x + 12, y + 2]], 5.5, INK); return; } const k = r / 9; if (RK) { const cx = x + lx * 1.2 + f * 3, cy = y + 2 + ly; if (!['neutral', 'determined', 'smug', 'bored', 'sly'].includes(ex)) { ell(g, cx, cy, 9 * k, 12.5 * k, INK); return; } g.save(); P(g); g.rect(cx - 20, cy - 6, 40, 34); g.clip(); ell(g, cx, cy + 1, 10.5 * k, 13 * k, INK); g.restore(); path(g, [[cx - 19 * k, cy - 6], [cx + 19 * k, cy - 7]], 5.5, INK); return; } ell(g, x + lx * 1.4 + f * 3, y + ly * 1.4, 11.5 * k, 9 * k, INK); };
  const mouth = (k) => { const mx = fx + f * 6, my = ey + 44;
    if (k === 'flat') { P(g); g.moveTo(mx - 13, my); g.quadraticCurveTo(mx, my - 7, mx + 13, my); g.quadraticCurveTo(mx, my + 6, mx - 13, my); g.fillStyle = INK; g.fill(); }
    if (k === 'smirk') path(g, [[mx - 13, my + 2], [mx + 4, my + 3, mx + 19, my - 8]], 6.5, INK);
    if (k === 'o') ell(g, mx, my, 8, 10, INK);
    if (k === 'O') ell(g, mx, my + 2, 13, 16, INK);
    if (k === 'frown') path(g, [[mx - 13, my + 4], [mx, my - 6, mx + 13, my + 4]], 6.5, INK);
    if (k === 'grin') { P(g); g.moveTo(mx - 32, my - 8); g.quadraticCurveTo(mx, my + 36, mx + 32, my - 8); g.closePath(); g.fillStyle = INK; g.fill(); P(g); g.moveTo(mx - 26, my - 4); g.quadraticCurveTo(mx, my + 2, mx + 26, my - 4); g.lineTo(mx + 22, my + 5); g.quadraticCurveTo(mx, my + 10, mx - 22, my + 5); g.closePath(); g.fillStyle = '#fff'; g.fill(); }
    if (k === 'wave') { P(g); g.moveTo(mx - 20, my); for (let i = 0; i < 4; i++) g.quadraticCurveTo(mx - 15 + i * 10, my + (i % 2 ? 7 : -7), mx - 10 + i * 10, my); g.lineWidth = 4.5; g.strokeStyle = INK; g.stroke(); } };
  const lids = (k) => { for (const s of [-1, 1]) { const x = fx + s * ed + lx * 1.4 + f * 3; if (BL) { path(g, [[x - 12, ey + 2], [x, ey + 6, x + 12, ey + 2]], 5.5, INK); continue; } g.save(); P(g); g.rect(x - 16, ey - 1, 32, 14); g.clip(); ell(g, x, ey, 11.5, 9, INK); g.restore(); path(g, [[x - 14, ey - 1], [x + 14, ey - 1]], 6, INK); } };
  const closed = (k) => { for (const s of [-1, 1]) { const x = fx + s * ed; if (k === 'squeeze') { path(g, [[x - 13, ey - 9], [x + 11, ey], [x - 13, ey + 9]].map(([a, b], i) => [s > 0 ? 2 * x - a : a, b]), 5.5, INK); } else path(g, [[x - 12, ey + 2], [x, ey + 7, x + 12, ey + 2]], 5.5, INK); } };
  switch (ex) {
    case 'neutral': dot(fx - ed, ey); dot(fx + ed, ey); brow(-1, 0); brow(1, 0); mouth('flat'); break;
    case 'curious': dot(fx - ed, ey); dot(fx + ed, ey, 10); brow(-1, 2, 2); brow(1, -3, -10); mouth('o'); break;
    case 'sniff': dot(fx - ed, ey); dot(fx + ed, ey); brow(-1, -2, -6); brow(1, -2, -6); mouth('o'); break;
    case 'bored': lids(); brow(-1, 0, 6); brow(1, 0, 6); mouth('flat'); break;
    case 'smug': lids(); brow(-1, -2, 8); brow(1, 4, -2); mouth('smirk'); break;
    case 'unsure': dot(fx - ed, ey); dot(fx + ed, ey); brow(-1, -5, -6); brow(1, -5, -6); mouth('frown'); break;
    case 'blink': closed(); brow(-1, 0); brow(1, 0); mouth('flat'); break;
    case 'happy': for (const s of [-1, 1]) path(g, [[fx + s * ed - 12, ey + 4], [fx + s * ed, ey - 12, fx + s * ed + 12, ey + 4]], 6, INK); brow(-1, 0, -6); brow(1, 0, -6); mouth('grin');
      g.save(); g.globalAlpha = RK ? 0 : 0.4; ell(g, fx - ed - 26, ey + 30, 17, 9, '#ff8fa0'); ell(g, fx + ed + 26, ey + 30, 17, 9, '#ff8fa0'); g.restore(); break;
    case 'cough': g.save(); g.globalAlpha = RK ? 0 : 0.45; ell(g, fx - ed - 22, ey + 32, 20, 11, '#ff7f8f'); ell(g, fx + ed + 22, ey + 32, 20, 11, '#ff7f8f'); g.restore(); closed('squeeze'); brow(-1, 6, 4); brow(1, 6, 4); mouth('O'); break;
    case 'squeeze': closed('squeeze'); brow(-1, 6, 4); brow(1, 6, 4); mouth('wave'); break;
    case 'laugh': for (const s of [-1, 1]) path(g, [[fx + s * ed - 13, ey + 2], [fx + s * ed, ey - 10, fx + s * ed + 13, ey + 2]], 6.5, INK); brow(-1, 3, -10); brow(1, 3, -10); mouth('grin'); break;
    case 'delight': dot(fx - ed, ey - 2, 11); dot(fx + ed, ey - 2, 11); brow(-1, -3, -14); brow(1, -3, -14); mouth('grin'); g.save(); g.globalAlpha = RK ? 0 : 0.45; ell(g, fx - ed - 26, ey + 30, 17, 9, '#ff8fa0'); ell(g, fx + ed + 26, ey + 30, 17, 9, '#ff8fa0'); g.restore(); break;
    case 'sad': dot(fx - ed, ey + 4); dot(fx + ed, ey + 4); brow(-1, -7, -2); brow(1, -7, -2); mouth('frown'); break;
    case 'determined': dot(fx - ed, ey); dot(fx + ed, ey); brow(-1, 6, -2); brow(1, 6, -2); mouth('smirk'); break;
    case 'scared': for (const s of [-1, 1]) { ell(g, fx + s * (ed + 3), ey - 2, 21, 24, '#fff', 4.5, INK); ell(g, fx + s * (ed + 3) + f * 5 + lx, ey + 1 + ly, 5, 5, INK); } brow(-1, -6, -8); brow(1, -6, -8); mouth('wave'); break;
  }
  if (C.lashes && !BL && !['happy', 'blink', 'squeeze', 'cough', 'laugh'].includes(ex)) for (const s of [-1, 1]) { const x = fx + s * ed + lx * 1.4 + f * 3; path(g, [[x + s * 9, ey - 6], [x + s * 19, ey - 13]], 4, INK); path(g, [[x + s * 11, ey - 1], [x + s * 21, ey - 4]], 4, INK); }
  if (C.earring && !(RK && C.hat === 'none')) { const ex2 = hx - f * R * 0.2 + (f >= 0 ? -1 : 1) * R * 0.86; ell(g, ex2, hy + R * 0.42, 7, 7, C.earring, 3, OL); }
  if (C.glasses) for (const s of [-1, 1]) { ell(g, fx + s * ed, ey, 19, 18, 'rgba(220,235,255,0.16)', 5.5, OL); if (s < 0) path(g, [[fx - ed + 19, ey - 3], [fx + ed - 19, ey - 3]], 5, OL); path(g, [[fx + s * ed + s * 19, ey - 4], [fx + s * ed + s * 32, ey - 9]], 5, OL); path(g, [[fx + s * ed - 14, ey - 14], [fx + s * ed - 5, ey - 19]], 3, 'rgba(255,255,255,0.9)'); }
  if (C.stache) { const mx = fx + f * 6, my = ey + 36; g.save(); g.translate(mx, my); g.scale(RK ? 0.8 : 1.25, RK ? 0.8 : 1.25); g.translate(-mx, -my); P(g); g.moveTo(mx, my - 6); g.bezierCurveTo(mx + 20, my - 16, mx + 44, my - 8, mx + 50, my + 8); g.bezierCurveTo(mx + 36, my + 4, mx + 18, my + 10, mx, my + 6); g.bezierCurveTo(mx - 18, my + 10, mx - 36, my + 4, mx - 50, my + 8); g.bezierCurveTo(mx - 44, my - 8, mx - 20, my - 16, mx, my - 6); g.fillStyle = C.stacheCol || C.hairCol; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke(); path(g, [[mx - 30, my - 4], [mx - 10, my - 8]], 3, 'rgba(255,255,255,0.35)'); g.restore(); }
  if (sc || o.sweat) { P(g); g.moveTo(hx + R * 0.78, hy - R * 0.48); g.quadraticCurveTo(hx + R * 0.95, hy - R * 0.18, hx + R * 0.78, hy - R * 0.1); g.quadraticCurveTo(hx + R * 0.61, hy - R * 0.18, hx + R * 0.78, hy - R * 0.48); g.fillStyle = '#9fd2f6'; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke(); }
  g.restore();
  for (const s of [-1, 1]) if (FRONT.has(kinds[s])) drawArm(s, kinds[s]);
  if (o.map) { const mw = 250, mh = 170, mx = bx + f * 10, my = sy + 66 + (o.mapY || 0); g.save(); g.translate(mx, my); g.rotate((o.mapRot || 0) - 0.04);
    for (let i = 0; i < 3; i++) { P(g); g.moveTo(-mw / 2 + i * mw / 3, -mh / 2 + (i % 2) * 6); g.lineTo(-mw / 2 + (i + 1) * mw / 3, -mh / 2 + ((i + 1) % 2) * 6); g.lineTo(-mw / 2 + (i + 1) * mw / 3, mh / 2 + ((i + 1) % 2) * 6); g.lineTo(-mw / 2 + i * mw / 3, mh / 2 + (i % 2) * 6); g.closePath(); g.fillStyle = i % 2 ? '#efe6c8' : '#f8f1d8'; g.fill(); }
    g.save(); P(g); g.rect(-mw / 2, -mh / 2, mw, mh + 6); g.clip(); g.fillStyle = '#a8d08a'; g.fillRect(-60, -50, 70, 48); g.fillRect(40, 20, 60, 40); g.fillStyle = '#8ac0e8'; P(g); g.ellipse(-80, 40, 34, 18, 0.3, 0, 7); g.fill();
    g.strokeStyle = '#f2b060'; g.lineWidth = 9; P(g); g.moveTo(-mw / 2, 0); g.lineTo(mw / 2, -20); g.stroke(); P(g); g.moveTo(10, -mh / 2); g.lineTo(30, mh / 2); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; P(g); g.moveTo(-mw / 2, -60); g.lineTo(mw / 2, 60); g.stroke();
    g.fillStyle = '#c8302a'; P(g); g.arc(64, -36, 9, 0, 7); g.fill(); g.restore();
    for (let i = 1; i < 3; i++) path(g, [[-mw / 2 + i * mw / 3, -mh / 2 + (i % 2) * 6], [-mw / 2 + i * mw / 3, mh / 2 + (i % 2) * 6]], 2.5, 'rgba(60,40,20,0.45)');
    P(g); g.moveTo(-mw / 2, -mh / 2); g.lineTo(-mw / 6, -mh / 2 + 6); g.lineTo(mw / 6, -mh / 2); g.lineTo(mw / 2, -mh / 2 + 6); g.lineTo(mw / 2, mh / 2 + 6); g.lineTo(mw / 6, mh / 2); g.lineTo(-mw / 6, mh / 2 + 6); g.lineTo(-mw / 2, mh / 2); g.closePath(); g.lineWidth = 4.5; g.strokeStyle = OL; g.stroke(); g.restore();
    for (const s of [-1, 1]) if (kinds[s] === 'mapL' || kinds[s] === 'mapR') { const h = hands[s < 0 ? 'L' : 'R']; ell(g, h[0], h[1], 13, 13, INK); } }
  if (o.pencil && hands.R) { const h = hands.R; path(g, [[h[0] - 6, h[1] + 4], [h[0] + 30, h[1] - 34]], 9, OL); path(g, [[h[0] - 4, h[1] + 2], [h[0] + 28, h[1] - 32]], 5, '#f2b632'); }
  if (o.clipboard && hands.L) { const h = hands.L; g.save(); g.translate(h[0] + 30, h[1] - 40); g.rotate(-0.12); g.fillStyle = '#9b6a3c'; g.fillRect(-46, -60, 92, 124); g.lineWidth = 4; g.strokeStyle = OL; g.strokeRect(-46, -60, 92, 124); g.fillStyle = '#fbfaf2'; g.fillRect(-38, -46, 76, 104); g.fillStyle = '#888'; g.fillRect(-16, -66, 32, 12); for (let i = 0; i < 6; i++) { g.fillStyle = '#9aa'; g.fillRect(-30, -34 + i * 14, 50 - (i * 13 % 24), 4); } g.restore(); }
  const choc = (x, y, rot = 0, sc = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); rr(g, -19, -12, 38, 24, 6); const gg = g.createLinearGradient(0, -12, 0, 12); gg.addColorStop(0, '#fff2a8'); gg.addColorStop(0.45, '#e8b830'); gg.addColorStop(1, '#a8741a'); g.fillStyle = gg; g.fill(); g.lineWidth = 3.5; g.strokeStyle = OL; g.stroke();
    g.fillStyle = C.chocBand || '#6a2a1a'; g.fillRect(-8, -11, 16, 22); g.strokeStyle = OL; g.lineWidth = 2; g.strokeRect(-8, -11, 16, 22); path(g, [[-14, -6], [-4, -8]], 3, 'rgba(255,255,255,0.8)'); g.restore(); };
  for (const sd of ['L', 'R']) { const h = hands[sd]; if (!h) continue; const n = o['choc' + sd] || 0, up = (kinds[sd === 'L' ? -1 : 1] === 'raise' || kinds[sd === 'L' ? -1 : 1] === 'two') ? -1 : 1;
    for (let i = 0; i < n; i++) choc(h[0] + (i - (n - 1) / 2) * 26, h[1] - 16 * up - (i % 2) * 6, (i - (n - 1) / 2) * 0.25, o.chocK || 1);
    if (n) ell(g, h[0], h[1], HAND, HAND, INK);
    if (o['fancy' + sd]) { g.save(); g.translate(h[0], h[1] - 30); rr(g, -46, -30, 92, 52, 8); const bg = g.createLinearGradient(0, -30, 0, 22); bg.addColorStop(0, '#d8344a'); bg.addColorStop(1, '#8a1426'); g.fillStyle = bg; g.fill(); g.lineWidth = 4; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#f2c84a'; g.fillRect(-6, -30, 12, 52); g.fillRect(-46, -8, 92, 10); g.strokeRect(-6, -30, 12, 52);
      for (const sg of [-1, 1]) { P(g); g.moveTo(0, -30); g.quadraticCurveTo(sg * 30, -62, sg * 8, -36); g.closePath(); g.fillStyle = '#f2c84a'; g.fill(); g.lineWidth = 3; g.stroke(); } g.restore(); ell(g, h[0], h[1], HAND, HAND, INK); }
    if (o['basket' + sd]) { const bw = 96, bh = 52, x = h[0], y = h[1] + 30; g.save(); g.translate(x, y);
      P(g); g.moveTo(-bw / 2 + 8, 0); g.quadraticCurveTo(0, -bh * 1.6, bw / 2 - 8, 0); g.lineWidth = 7; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3.5; g.strokeStyle = '#d8a050'; g.stroke();
      const nC = o.basketN ?? 6; for (let i = 0; i < nC; i++) choc(-30 + (i % 4) * 20, -6 - Math.floor(i / 4) * 10, ((i * 37) % 10 - 5) * 0.08, 0.7);
      P(g); g.moveTo(-bw / 2, 0); g.lineTo(bw / 2, 0); g.lineTo(bw / 2 - 12, bh); g.lineTo(-bw / 2 + 12, bh); g.closePath(); g.fillStyle = '#c88a3a'; g.fill(); g.save(); g.clip(); for (let yy = 6; yy < bh; yy += 10) path(g, [[-bw / 2, yy], [bw / 2, yy]], 3, 'rgba(90,50,10,0.5)'); for (let xx = -bw / 2; xx < bw / 2; xx += 12) path(g, [[xx, 0], [xx + 3, bh]], 2.5, 'rgba(255,220,150,0.35)'); g.restore();
      g.lineWidth = 4.5; g.strokeStyle = OL; g.stroke(); g.restore(); ell(g, h[0], h[1], HAND, HAND, INK); }
    if (o['check' + sd]) { g.save(); g.translate(h[0] + (sd === 'R' ? 10 : -10), h[1] + 20); g.rotate(sd === 'R' ? 0.18 : -0.18); rr(g, -24, -40, 48, 80, 5); g.fillStyle = '#1e1a20'; g.fill(); g.lineWidth = 3; g.strokeStyle = OL; g.stroke(); g.fillStyle = '#fbf6e8'; g.fillRect(-18, -46, 36, 12); g.restore(); ell(g, h[0], h[1], HAND, HAND, INK); }
    if (kinds[sd === 'L' ? -1 : 1] === 'two') { const [x, y] = h; for (const dx of [-11, 11]) { path(g, [[x + dx * 0.3, y - 6], [x + dx * 1.5, y - 46]], 10, INK); ell(g, x + dx * 1.5, y - 46, 6, 6, INK); } ell(g, x, y, HAND + 3, HAND + 2, INK); }
    if (kinds[sd === 'L' ? -1 : 1] === 'pen') { path(g, [[h[0] - 4, h[1] + 4], [h[0] + 26, h[1] - 30]], 8, OL); path(g, [[h[0] - 2, h[1] + 2], [h[0] + 24, h[1] - 28]], 4, '#2a2a2a'); } }
  return hands;
}
