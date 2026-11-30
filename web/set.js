// The Smoke Room v2 — dense, painterly 1968 waiting room. Room: x -2.1..2.1, back wall z=-2.4, front (one-way glass) z=1.7, h 2.8; booth z 1.7..3.7.
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/ex/geometries/RoundedBoxGeometry.js';
import { painted, tex, bumpOf, noiseLayer, dabs, grime, hueDrift, shade, prand, pseed } from './paint.js';

export function buildSet(S) {
  pseed(4242);
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
  const add = (m, x, y, z, par = S) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par = S) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, par);
  const rbox = (w, h, d, r, mat, x, y, z, par = S) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat), x, y, z, par);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 20, par = S) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), x, y, z, par);
  const plane = (w, h, mat, x, y, z, ry = 0, par = S) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; par.add(p); return p; };
  const facet = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, det = 1) => { const g = new THREE.IcosahedronGeometry(r, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.85 + prand() * 0.3; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); const m = add(new THREE.Mesh(g, mat), x, y, z); m.scale.set(sx, sy, sz); return m; };
  const RW = 4.2, RH = 2.8, ZB = -2.4, ZF = 1.7, ZBo = 3.7, RL = ZF - ZB, RZ = (ZF + ZB) / 2;
  const R = {};

  // ---------- materials (painterly)
  const wallT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#3d8a86'; g.fillRect(0, 0, w, h); hueDrift(g, w, h, ['#ffd08a', '#5f7fe0'], 160, 0.14); noiseLayer(g, w, h, 90, 0.12); noiseLayer(g, w, h, 12, 0.07);
    for (let y = 0; y < h; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < w; x += 64) { g.fillStyle = 'rgba(240,226,190,0.16)'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.fill(); } // 60s wallpaper diamonds
    for (let x = 0; x < w; x += 128) { g.fillStyle = 'rgba(20,60,60,0.12)'; g.fillRect(x, 0, 3, h); }
    dabs(g, w, h, 700, 4, 16, ['#4fa09a', '#2f706e', '#58a8a0'], 0.18); grime(g, w, h, 0.14); });
  const wallM = M({ map: wallT, bumpMap: bumpOf(wallT), bumpScale: 1.5 });
  const wainT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#8c4a22'; g.fillRect(0, 0, w, h); hueDrift(g, w, h, ['#c76a2a', '#6a2c14', '#a85a2a'], 60, 0.5);
    for (let x = 0; x < w; x += 4) { g.fillStyle = `rgba(${40 + prand() * 40},${18 + prand() * 14},8,${0.08 + prand() * 0.1})`; g.fillRect(x, 0, 2 + prand() * 3, h); } // grain
    noiseLayer(g, w, h, 30, 0.25); for (let i = 0; i < 8; i++) { const x = i * w / 8; g.fillStyle = 'rgba(30,10,4,0.75)'; g.fillRect(x, 0, 7, h); g.fillStyle = 'rgba(255,200,140,0.35)'; g.fillRect(x + 7, 0, 4, h); } // board seams + bevel light
    g.fillStyle = 'rgba(255,214,160,0.35)'; g.fillRect(0, 0, w, 10); grime(g, w, h, 0.35); dabs(g, w, h, 300, 3, 10, ['#b0602c', '#6e3317'], 0.25); }, 4, 1);
  const wainM = M({ map: wainT, bumpMap: bumpOf(wainT), bumpScale: 2, roughness: 0.55 });
  const trimM = M({ color: '#f0dcb4', roughness: 0.5 });
  const floorT = tex(1024, 1024, (g, w, h) => { const n = 4, cs = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const base = (i + j) % 2 ? '#a9543a' : '#ecd9b0'; g.fillStyle = shade(base, 0.92 + prand() * 0.16); g.fillRect(i * cs, j * cs, cs, cs); }
    hueDrift(g, w, h, ['#ffb070', '#7f6fd0', '#ffd8a0'], 90, 0.3); noiseLayer(g, w, h, 34, 0.3); noiseLayer(g, w, h, 8, 0.15); dabs(g, w, h, 1500, 3, 12, ['#fff0cc', '#8a3a20', '#b86a40'], 0.18);
    g.strokeStyle = 'rgba(60,30,15,0.55)'; g.lineWidth = 4; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * cs, 0); g.lineTo(i * cs, h); g.stroke(); g.beginPath(); g.moveTo(0, i * cs); g.lineTo(w, i * cs); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(70,35,15,${0.08 + prand() * 0.12})`; g.lineWidth = 1 + prand() * 2; g.beginPath(); const x = prand() * w, y = prand() * h; g.moveTo(x, y); g.lineTo(x + (prand() - 0.5) * 120, y + (prand() - 0.5) * 40); g.stroke(); } }, RW / 1.2, (ZBo - ZB) / 1.2);
  const floorM = M({ map: floorT, bumpMap: bumpOf(floorT), bumpScale: 0.8, roughness: 0.55 });
  const ceilT = tex(512, 512, (g, w, h) => { g.fillStyle = '#efe2c6'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 20, 0.2); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(120,100,70,${0.2 + prand() * 0.3})`; g.fillRect(prand() * w, prand() * h, 2, 2); }
    g.strokeStyle = '#b9a47e'; g.lineWidth = 8; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * w / 2, 0); g.lineTo(i * w / 2, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 2); g.lineTo(w, i * h / 2); g.stroke(); } }, RW / 1.2, (ZBo - ZB) / 1.2);
  const metal = M({ color: '#c9c3b8', metalness: 0.75, roughness: 0.3 }), dark = M({ color: '#3a2a22', roughness: 0.6 });
  const woodT = painted('#9a5a2c', { w: 512, h: 256, cell: 30, dab: 300, grimeA: 0, extra: (g, w, h) => { for (let y = 0; y < h; y += 3) { g.fillStyle = `rgba(60,25,8,${0.05 + prand() * 0.12})`; g.fillRect(0, y, w, 1 + prand() * 2); } } });
  const woodM = M({ map: woodT, bumpMap: bumpOf(woodT), bumpScale: 1, roughness: 0.45 });

  // ---------- shell: floor, ceiling, walls
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(RW, ZBo - ZB), floorM); fl.rotation.x = -Math.PI / 2; fl.position.z = (ZBo + ZB) / 2; fl.receiveShadow = true; S.add(fl);
  const ce = new THREE.Mesh(new THREE.PlaneGeometry(RW, ZBo - ZB), M({ map: ceilT, roughness: 0.95 })); ce.rotation.x = Math.PI / 2; ce.position.set(0, RH, (ZBo + ZB) / 2); S.add(ce);
  const wallBand = (len, x, z, ry, y0 = 0, y1 = RH) => { const m = wallM.clone(); m.map = wallT.clone(); m.map.repeat.set(len / 2.2, (y1 - y0) / 1.1); m.map.needsUpdate = true; m.bumpMap = bumpOf(m.map); const p = plane(len, y1 - y0, m, x, (y0 + y1) / 2, z, ry); return p; };
  const wainBand = (len, x, z, ry) => { const m = wainM.clone(); m.map = wainT.clone(); m.map.repeat.set(len / 1.4, 1); m.map.needsUpdate = true; m.bumpMap = bumpOf(m.map); const p = plane(len, 0.95, m, x, 0.475, z, ry); const tr = box(ry === 0 || Math.abs(ry) === Math.PI ? len : 0.05, 0.06, ry === 0 || Math.abs(ry) === Math.PI ? 0.05 : len, trimM, x, 0.97, z); const bs = box(ry === 0 || Math.abs(ry) === Math.PI ? len : 0.04, 0.1, ry === 0 || Math.abs(ry) === Math.PI ? 0.04 : len, dark, x, 0.05, z); return p; };
  // back wall z=ZB with door opening x 1.15..1.95, y 0..2.05
  wallBand(3.25, -0.475, ZB, 0); wallBand(0.15, 2.025, ZB, 0); wallBand(0.8, 1.55, ZB, 0, 2.05, RH);
  wainBand(3.25, -0.475, ZB + 0.01, 0);
  box(4.2, 0.12, 0.1, trimM, 0, RH - 0.06, ZB + 0.05); // crown
  const frM = M({ color: '#f3e3c0', roughness: 0.45 });
  box(0.07, 2.1, 0.14, frM, 1.13, 1.05, ZB); box(0.07, 2.1, 0.14, frM, 1.97, 1.05, ZB); box(0.92, 0.08, 0.14, frM, 1.55, 2.08, ZB);
  R.doorG = new THREE.Group(); R.doorG.position.set(1.94, 0, ZB + 0.02); S.add(R.doorG);
  const doorT = painted('#7a3c1c', { w: 256, h: 512, cell: 24, dab: 200, grimeA: 0.3 }); const doorM = M({ map: doorT, bumpMap: bumpOf(doorT), bumpScale: 1.2, roughness: 0.5 });
  box(0.78, 2.02, 0.05, doorM, -0.39, 1.01, 0, R.doorG);
  for (const [y, h] of [[1.45, 0.7], [0.55, 0.7]]) box(0.6, h, 0.02, M({ color: '#5e2a12', roughness: 0.5 }), -0.39, y, 0.03, R.doorG);
  const doorWin = plane(0.4, 0.28, M({ color: '#ffe9b8', emissive: '#ffcf80', emissiveIntensity: 0.6, roughness: 0.2 }), -0.39, 1.72, 0.045, 0, R.doorG); // frosted glass, "WAITING ROOM"
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M({ color: '#e0b04a', metalness: 0.9, roughness: 0.25 })); knob.position.set(-0.7, 1.0, 0.06); R.doorG.add(knob);
  R.hallLight = plane(0.8, 2.05, new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff0d0').multiplyScalar(2.2) }), 1.55, 1.02, ZB - 0.75);
  const exitT = tex(300, 96, (g) => { g.fillStyle = '#c81e14'; g.fillRect(0, 0, 300, 96); g.fillStyle = '#fff2e8'; g.font = '900 64px MB, Arial'; g.textAlign = 'center'; g.fillText('EXIT', 150, 74); });
  R.exit = plane(0.42, 0.14, new THREE.MeshBasicMaterial({ map: exitT, color: new THREE.Color(1.6, 1.6, 1.6) }), 1.55, 2.3, ZB + 0.06);
  box(0.46, 0.17, 0.06, dark, 1.55, 2.3, ZB + 0.02);
  // right wall x=2.1
  wallBand(RL, 2.1, RZ, -Math.PI / 2); wainBand(RL, 2.09, RZ, -Math.PI / 2); box(0.1, 0.12, RL, trimM, 2.05, RH - 0.06, RZ);
  // left wall x=-2.1 with window z -1.55..-0.15, y 1.0..2.3
  const LX = -2.1, wz0 = -1.55, wz1 = -0.15, wy0 = 1.0, wy1 = 2.3; Object.assign(R, { LX, wz0, wz1, wy0, wy1 });
  wallBand(RL, LX, RZ, Math.PI / 2, 0, wy0); wallBand(RL, LX, RZ, Math.PI / 2, wy1, RH); wallBand(wz0 - ZB, LX, (ZB + wz0) / 2, Math.PI / 2, wy0, wy1); wallBand(ZF - wz1, LX, (ZF + wz1) / 2, Math.PI / 2, wy0, wy1);
  wainBand(RL, LX + 0.01, RZ, Math.PI / 2); box(0.1, 0.12, RL, trimM, LX + 0.05, RH - 0.06, RZ);
  // window frame (thick, chunky), sill, blinds
  box(0.24, 0.07, wz1 - wz0 + 0.24, frM, LX + 0.06, wy0 - 0.03, (wz0 + wz1) / 2); box(0.2, 0.09, wz1 - wz0 + 0.2, frM, LX + 0.03, wy1 + 0.03, (wz0 + wz1) / 2);
  for (const z of [wz0 - 0.05, wz1 + 0.05]) box(0.18, wy1 - wy0, 0.1, frM, LX + 0.02, (wy0 + wy1) / 2, z);
  R.sash = new THREE.Group(); S.add(R.sash);
  box(0.05, 0.05, wz1 - wz0, frM, 0, 0.62, 0, R.sash); box(0.05, 0.05, wz1 - wz0, frM, 0, 0, 0, R.sash); box(0.05, 0.62, 0.04, frM, 0, 0.31, (wz0 - wz1) / 2 + 0.02, R.sash); box(0.05, 0.62, 0.04, frM, 0, 0.31, (wz1 - wz0) / 2 - 0.02, R.sash);
  const glassM = new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, depthWrite: false });
  const sg = plane(wz1 - wz0, 0.6, glassM, 0, 0.31, 0, Math.PI / 2, R.sash); sg.castShadow = false;
  box(0.05, 0.05, wz1 - wz0, frM, LX + 0.04, wy1 - 0.66, (wz0 + wz1) / 2);
  // venetian blinds over the upper 55% of the window: slats tilted, they cut the sun into stripes
  const slatM = M({ color: '#f2e2bf', roughness: 0.5, side: THREE.DoubleSide });
  for (let y = wy1 - 0.06; y > wy1 - 0.62; y -= 0.045) { const s = box(0.06, 0.006, wz1 - wz0 - 0.02, slatM, LX + 0.12, y, (wz0 + wz1) / 2); s.rotation.z = 0.55; }
  box(0.08, 0.05, wz1 - wz0, slatM, LX + 0.12, wy1 - 0.03, (wz0 + wz1) / 2); box(0.07, 0.02, wz1 - wz0 - 0.02, slatM, LX + 0.12, wy1 - 0.64, (wz0 + wz1) / 2);
  for (const z of [wz0 + 0.3, wz1 - 0.3]) box(0.004, 0.62, 0.004, M({ color: '#d8c8a0' }), LX + 0.12, wy1 - 0.33, z); // cords
  // outside: painted 1968 New York street (brick fronts, water tower, warm late sun)
  const cityT = tex(1024, 768, (g, w, h) => { const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#5fa8ff'); sky.addColorStop(0.55, '#a8d4ff'); sky.addColorStop(1, '#ffe2b0'); g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(255,255,255,0.75)'; const x = prand() * w, y = 40 + prand() * 160; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 30, y + (k % 2) * 10, 50, 22, 0, 0, 7); g.fill(); } }
    const bcol = ['#b3482c', '#c8663a', '#8f3a28', '#d48a4a', '#a8543a']; let x = -20; while (x < w) { const bw = 140 + prand() * 120, bh = 260 + prand() * 380, c = bcol[Math.floor(prand() * bcol.length)]; g.fillStyle = c; g.fillRect(x, h - bh, bw, bh);
      g.fillStyle = shade(c, 0.7); g.fillRect(x + bw - 14, h - bh, 14, bh); g.fillStyle = shade(c, 1.2); g.fillRect(x, h - bh, bw, 10);
      for (let yy = h - bh + 30; yy < h - 40; yy += 52) for (let xx = x + 16; xx < x + bw - 36; xx += 40) { g.fillStyle = prand() < 0.3 ? '#ffd27a' : '#3e4a64'; g.fillRect(xx, yy, 22, 32); g.fillStyle = 'rgba(255,240,210,0.6)'; g.fillRect(xx, yy + 32, 24, 4); }
      if (prand() < 0.35) { g.fillStyle = '#6a4a32'; g.fillRect(x + bw * 0.4, h - bh - 60, 50, 46); g.beginPath(); g.moveTo(x + bw * 0.4 - 6, h - bh - 60); g.lineTo(x + bw * 0.4 + 25, h - bh - 92); g.lineTo(x + bw * 0.4 + 56, h - bh - 60); g.fill(); g.fillRect(x + bw * 0.4 + 6, h - bh - 14, 4, 14); g.fillRect(x + bw * 0.4 + 40, h - bh - 14, 4, 14); }
      x += bw + 6; }
    noiseLayer(g, w, h, 24, 0.18); dabs(g, w, h, 600, 3, 9, ['#ffd0a0', '#7090d0'], 0.15); });
  R.sky = plane(7, 5, new THREE.MeshBasicMaterial({ map: cityT, color: new THREE.Color(1.25, 1.2, 1.15) }), -4.2, 1.9, -0.8, Math.PI / 2);
  // front wall z=ZF with one-way window x -1..1, y 0.95..2.05
  const gx0 = -1.0, gx1 = 1.0, gy0 = 0.95, gy1 = 2.05;
  wallBand(RW, 0, ZF, Math.PI, 0, gy0); wallBand(RW, 0, ZF, Math.PI, gy1, RH); wallBand(gx0 + 2.1, (-2.1 + gx0) / 2, ZF, Math.PI, gy0, gy1); wallBand(2.1 - gx1, (gx1 + 2.1) / 2, ZF, Math.PI, gy0, gy1);
  wainBand(RW, 0, ZF - 0.01, Math.PI);
  const owM = new THREE.MeshStandardMaterial({ color: '#9fb2b8', transparent: true, opacity: 0.3, roughness: 0.08, metalness: 0.6, depthWrite: false, side: THREE.DoubleSide });
  plane(gx1 - gx0, gy1 - gy0, owM, 0, (gy0 + gy1) / 2, ZF, 0).castShadow = false;
  for (const [x, y, w, h] of [[0, gy0, gx1 - gx0 + 0.1, 0.07], [0, gy1, gx1 - gx0 + 0.1, 0.07], [gx0, (gy0 + gy1) / 2, 0.07, gy1 - gy0], [gx1, (gy0 + gy1) / 2, 0.07, gy1 - gy0]]) box(w, h, 0.18, frM, x, y, ZF);
  const signT = tex(1000, 330, (g) => { g.fillStyle = '#f6e7c4'; g.fillRect(0, 0, 1000, 330); noiseLayer(g, 1000, 330, 30, 0.15); g.strokeStyle = '#21406a'; g.lineWidth = 14; g.strokeRect(10, 10, 980, 310); g.fillStyle = '#21406a'; g.textAlign = 'center'; g.font = '900 78px MB, Arial'; g.fillText('PLEASE COMPLETE', 500, 135); g.fillText('YOUR QUESTIONNAIRE', 500, 240); g.font = '700 34px Arial'; g.fillStyle = '#c6462f'; g.fillText('THANK YOU', 500, 296); grime(g, 1000, 330, 0.15); });
  plane(1.1, 0.36, M({ map: signT, roughness: 0.7 }), 0, gy1 - 0.2, ZF - 0.075, Math.PI);
  const cardT = tex(512, 168, (g, w, h) => { g.fillStyle = '#9a7048'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 20, 0.3); g.fillStyle = 'rgba(240,230,190,0.75)'; for (const [x, y, r] of [[30, 20, 0.3], [w - 60, 18, -0.3], [40, h - 30, -0.4], [w - 70, h - 28, 0.4]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillRect(-30, -9, 60, 18); g.restore(); } g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); });
  plane(1.1, 0.36, M({ map: cardT }), 0, gy1 - 0.2, ZF - 0.07 + 0.002, 0);
  // ---------- booth (observers): dark blue, desk, lamp, chalkboard, reel-to-reel
  const bwT = painted('#243650', { w: 512, h: 256, cell: 30, dab: 300, warm: ['#ff9d5c'], cool: ['#4f6fd0'], grimeA: 0.2 }); const bwM = M({ map: bwT, roughness: 0.9 });
  plane(RW, RH, bwM, 0, RH / 2, ZBo, Math.PI); plane(ZBo - ZF, RH, bwM, -2.1, RH / 2, (ZF + ZBo) / 2, Math.PI / 2); plane(ZBo - ZF, RH, bwM, 2.1, RH / 2, (ZF + ZBo) / 2, -Math.PI / 2);
  { const hole = [[RW, gy0, 0, gy0 / 2], [RW, RH - gy1, 0, (RH + gy1) / 2], [gx0 + 2.1, gy1 - gy0, (-2.1 + gx0) / 2, (gy0 + gy1) / 2], [2.1 - gx1, gy1 - gy0, (gx1 + 2.1) / 2, (gy0 + gy1) / 2]]; for (const [w, h, x, y] of hole) box(w, h, 0.04, bwM, x, y, ZF + 0.1); }
  const bf = plane(RW, ZBo - ZF, M({ color: '#4a3226' }), 0, 0.003, (ZF + ZBo) / 2); bf.rotation.x = -Math.PI / 2;
  const boardT = tex(900, 700, (g) => { g.fillStyle = '#1f3a2e'; g.fillRect(0, 0, 900, 700); noiseLayer(g, 900, 700, 40, 0.25); dabs(g, 900, 700, 300, 8, 30, ['#2c4a3c', '#3a5a4a', '#cfd8cc'], 0.08); g.strokeStyle = '#8a5a2c'; g.lineWidth = 30; g.strokeRect(0, 0, 900, 700); g.fillStyle = '#eef2ea'; g.textAlign = 'center';
    g.font = '900 60px MB, Arial'; g.fillText('SMOKE STUDY', 450, 110); g.font = '700 46px Arial'; g.fillStyle = '#c9d3c6'; g.fillText('REPORTED THE SMOKE', 450, 180);
    g.textAlign = 'left'; g.font = '900 54px MB, Arial'; g.fillStyle = '#eef2ea'; g.fillText('ALONE', 70, 300); g.fillText('18 of 24', 520, 300); g.fillText('+2 ACTORS', 70, 430); g.fillStyle = '#ffd25a'; g.fillText('1 of 10', 520, 430);
    g.strokeStyle = '#eef2ea'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 350); g.lineTo(840, 350); g.stroke(); g.fillStyle = '#c9d3c6'; g.font = '700 34px Arial'; g.fillText('Latane & Darley, 1968', 70, 600); });
  const board = new THREE.Group(); board.position.set(-1.05, 0, 2.75); S.add(board);
  plane(1.2, 0.93, M({ map: boardT, roughness: 0.9 }), 0, 1.35, 0, 0, board); for (const s of [-1, 1]) { const l = box(0.045, 1.85, 0.045, woodM, s * 0.55, 0.92, -0.08, board); l.rotation.x = 0.12; }
  box(1.1, 0.05, 0.55, woodM, -1.45, 0.74, 3.3); for (const [x, z] of [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]]) box(0.04, 0.74, 0.04, dark, -1.45 + x, 0.37, 3.3 + z);
  const blamp = add(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.13, 20, 1, true), M({ color: '#2f6b55', side: THREE.DoubleSide, metalness: 0.4, roughness: 0.4 })), -1.2, 1.08, 3.25);
  box(0.015, 0.32, 0.015, dark, -1.2, 0.92, 3.25); add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.2, 2) })), -1.2, 1.03, 3.25);
  for (const x of [-1.75, -1.55]) { const r = cyl(0.08, 0.08, 0.02, M({ color: '#222', metalness: 0.4 }), x, 0.86, 3.4); r.rotation.x = Math.PI / 2; } box(0.45, 0.1, 0.2, M({ color: '#7a6a5a' }), -1.65, 0.8, 3.42);
  R.boothLamp = new THREE.PointLight('#ffbf70', 6, 4, 2); R.boothLamp.position.set(-1.2, 1.0, 3.2); S.add(R.boothLamp);
  const bl2 = new THREE.PointLight('#7fa0ff', 8, 6, 2); bl2.position.set(1.2, 2.2, 3.2); S.add(bl2);

  // ---------- back-wall props: vent, clock, calendar, frames, pipe
  const VX = -0.5, VY = 1.9; Object.assign(R, { VX, VY });
  const vent = new THREE.Group(); vent.position.set(VX, VY, ZB + 0.03); S.add(vent);
  box(0.66, 0.38, 0.05, M({ color: '#d8d4c8', metalness: 0.6, roughness: 0.4 }), 0, 0, 0, vent); box(0.56, 0.28, 0.02, M({ color: '#1a1410' }), 0, 0, 0.02, vent);
  for (let i = 0; i < 6; i++) { const s = box(0.56, 0.03, 0.05, M({ color: '#9aa0a2', metalness: 0.6, roughness: 0.4 }), 0, -0.12 + i * 0.048, 0.035, vent); s.rotation.x = -0.5; }
  for (const [x, y] of [[-0.29, 0.15], [0.29, 0.15], [-0.29, -0.15], [0.29, -0.15]]) add(new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), metal), x, y, 0.035, vent);
  const clockFace = tex(256, 256, (g) => { g.fillStyle = '#fbf2dc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2a2a2a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = 9; g.beginPath(); g.moveTo(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.lineTo(128 + Math.sin(a) * 112, 128 - Math.cos(a) * 112); g.stroke(); } g.fillStyle = '#c6462f'; g.font = '900 22px MB'; g.textAlign = 'center'; g.fillText('ACME', 128, 175); });
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 48), [M({ color: '#c8462a', metalness: 0.3, roughness: 0.4 }), M({ map: clockFace }), M({ color: '#c8462a' })]); clock.rotation.set(Math.PI / 2, 0, 0); clock.position.set(-1.55, 2.1, ZB + 0.04); clock.castShadow = true; S.add(clock);
  R.hands = [0.11, 0.15].map((l, i) => { const h = new THREE.Mesh(new THREE.BoxGeometry(0.016 + i * 0.002, l, 0.008), M({ color: '#1a1410' })); h.geometry.translate(0, l / 2, 0); h.position.set(-1.55, 2.1, ZB + 0.08); S.add(h); return h; });
  const calT = tex(300, 400, (g) => { g.fillStyle = '#fbf3e0'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#d0402a'; g.fillRect(0, 0, 300, 110); g.fillStyle = '#fff'; g.font = '900 78px MB, Arial'; g.textAlign = 'center'; g.fillText('1968', 150, 86); g.fillStyle = '#333'; g.font = '700 30px Arial'; g.fillText('NOVEMBER', 150, 150);
    g.font = '600 22px Arial'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const d = r * 7 + c - 4; if (d > 0 && d <= 30) g.fillText(String(d), 30 + c * 40, 200 + r * 42); } grime(g, 300, 400, 0.12); });
  const cal = plane(0.36, 0.48, M({ map: calT }), 0.55, 1.62, ZB + 0.015); cal.rotation.z = 0.03;
  const frame = (w, h, x, y, z, ry, draw) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; S.add(g); box(w + 0.07, h + 0.07, 0.035, M({ color: '#b07a2a', metalness: 0.5, roughness: 0.35 }), 0, 0, 0, g); plane(w, h, M({ map: tex(256, Math.round(256 * h / w), draw) }), 0, 0, 0.02, 0, g); g.rotation.z = (prand() - 0.5) * 0.04; return g; };
  const landscape = (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#ffb36b'); s.addColorStop(1, '#ffe7b0'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#6a8a5a'; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * 0.3, h * 0.4, w * 0.6, h * 0.65); g.quadraticCurveTo(w * 0.85, h * 0.5, w, h * 0.6); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.fillStyle = '#ff7a3a'; g.beginPath(); g.arc(w * 0.7, h * 0.35, w * 0.08, 0, 7); g.fill(); dabs(g, w, h, 120, 2, 6, ['#fff0c0', '#3a5a3a'], 0.3); };
  const ship = (g, w, h) => { g.fillStyle = '#3f7fb8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f4f80'; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = '#f2e6c8'; g.beginPath(); g.moveTo(w * 0.5, h * 0.15); g.lineTo(w * 0.5, h * 0.58); g.lineTo(w * 0.78, h * 0.58); g.fill(); g.fillStyle = '#7a3a1a'; g.fillRect(w * 0.25, h * 0.58, w * 0.55, h * 0.08); dabs(g, w, h, 100, 2, 6, ['#ffffff', '#103050'], 0.3); };
  frame(0.32, 0.24, 0.0, 1.95, ZB + 0.02, 0, landscape); frame(0.24, 0.3, 1.0, 1.75, ZB + 0.02, 0, ship);
  frame(0.5, 0.36, 2.07, 1.7, 0.75, -Math.PI / 2, landscape);
  // ceiling pipe + conduit along the back wall
  const pipeM = M({ color: '#b8b0a0', metalness: 0.6, roughness: 0.35 }); { const p = cyl(0.045, 0.045, RW, pipeM, 0, RH - 0.22, ZB + 0.12, 14); p.rotation.z = Math.PI / 2; for (const x of [-1.6, -0.3, 0.9]) box(0.04, 0.2, 0.06, dark, x, RH - 0.12, ZB + 0.12); }
  { const p = cyl(0.03, 0.03, RL, pipeM, 1.9, RH - 0.15, RZ, 12); p.rotation.x = Math.PI / 2; }

  // ---------- right wall props: bulletin board, poster, coat rack, water cooler, trash
  const bbT = tex(512, 384, (g, w, h) => { g.fillStyle = '#b8864a'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 6, 0.4); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(90,50,20,${prand() * 0.4})`; g.fillRect(prand() * w, prand() * h, 2, 2); }
    const notes = [['#fff6d0', 'LOST CAT'], ['#ffd0d0', 'BAKE SALE'], ['#d8f0ff', 'ROOM 4B'], ['#fffbe8', 'NO SMOKING'], ['#e8ffd0', 'TYPIST WANTED'], ['#ffffff', 'MEMO']];
    notes.forEach(([c, t], i) => { const x = 30 + (i % 3) * 160, y = 30 + Math.floor(i / 3) * 170; g.save(); g.translate(x + 60, y + 70); g.rotate((prand() - 0.5) * 0.25); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(-56, -64, 124, 144); g.fillStyle = c; g.fillRect(-62, -70, 124, 144); g.fillStyle = '#2a2a3a'; g.font = '900 18px MB, Arial'; g.textAlign = 'center'; g.fillText(t, 0, -36); g.fillStyle = 'rgba(40,40,60,0.5)'; for (let k = 0; k < 4; k++) g.fillRect(-46, -16 + k * 18, 70 + prand() * 22, 5); g.fillStyle = ['#d0302a', '#2a60d0', '#e0b020'][i % 3]; g.beginPath(); g.arc(0, -62, 7, 0, 7); g.fill(); g.restore(); });
    g.strokeStyle = '#6a3a1a'; g.lineWidth = 26; g.strokeRect(0, 0, w, h); });
  plane(0.9, 0.66, M({ map: bbT, roughness: 0.9 }), 2.085, 1.55, -0.7, -Math.PI / 2);
  const postT = tex(300, 400, (g) => { g.fillStyle = '#f2e0b8'; g.fillRect(0, 0, 300, 400); g.fillStyle = '#e0502a'; g.beginPath(); g.arc(150, 120, 80, 0, 7); g.fill(); g.fillStyle = '#21406a'; g.font = '900 46px MB, Arial'; g.textAlign = 'center'; g.fillText('PLEASE', 150, 270); g.fillText('WAIT', 150, 320); g.font = '700 24px Arial'; g.fillText('YOU WILL BE CALLED', 150, 362); g.fillStyle = '#fff'; g.font = '900 60px MB'; g.fillText('!', 150, 142); grime(g, 300, 400, 0.15); });
  const pst = plane(0.4, 0.54, M({ map: postT }), 2.085, 1.6, 0.35, -Math.PI / 2); pst.rotation.z = -0.02;
  // coat rack with hats and coats
  const rack = new THREE.Group(); rack.position.set(1.8, 0, -1.25); S.add(rack);
  cyl(0.025, 0.03, 1.8, woodM, 0, 0.9, 0, 10, rack); cyl(0.2, 0.22, 0.04, woodM, 0, 0.02, 0, 16, rack);
  for (let i = 0; i < 4; i++) { const a = i * 1.57; const h = box(0.18, 0.025, 0.025, woodM, Math.cos(a) * 0.09, 1.72, Math.sin(a) * 0.09, rack); h.rotation.y = -a; h.rotation.z = 0.5; }
  const hat = (c, x, y, z) => { cyl(0.13, 0.13, 0.012, M({ color: c }), x, y, z, 20, rack); cyl(0.07, 0.08, 0.09, M({ color: c }), x, y + 0.05, z, 16, rack); cyl(0.082, 0.082, 0.02, M({ color: '#2a1a10' }), x, y + 0.02, z, 16, rack); };
  hat('#6a5a40', 0.06, 1.8, 0.02); hat('#2f3a4a', -0.08, 1.74, -0.06);
  const coat = (c, a) => { const m = facet(0.16, M({ color: c, flatShading: true, roughness: 0.9 }), Math.cos(a) * 0.12, 1.32, Math.sin(a) * 0.12, 0.9, 2.3, 0.55, 1); m.position.add(rack.position); };
  coat('#a8382a', 0.4); coat('#c8a05a', 2.2); coat('#3a5a7a', 3.9);
  // water cooler
  const wc = new THREE.Group(); wc.position.set(1.82, 0, 0.55); S.add(wc); rbox(0.32, 0.95, 0.32, 0.03, M({ color: '#ece4d0', roughness: 0.5 }), 0, 0.475, 0, wc);
  const jug = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.36, 24), new THREE.MeshStandardMaterial({ color: '#7fc8ff', transparent: true, opacity: 0.55, roughness: 0.1, metalness: 0.1 })), 0, 1.15, 0, wc); jug.castShadow = false;
  box(0.05, 0.05, 0.04, M({ color: '#3a7ad0' }), -0.06, 0.78, 0.17, wc); box(0.05, 0.05, 0.04, M({ color: '#d03a2a' }), 0.06, 0.78, 0.17, wc);
  for (let i = 0; i < 4; i++) cyl(0.035, 0.025, 0.08, M({ color: '#fff' }), 0.17, 0.62 + i * 0.012, 0, 10, wc);
  cyl(0.15, 0.12, 0.38, M({ color: '#5a6a5a', metalness: 0.4, roughness: 0.5 }), 1.85, 0.19, -0.35, 16); // trash can
  for (let i = 0; i < 3; i++) facet(0.05, M({ color: '#f4ecd8', flatShading: true }), 1.85 + (prand() - 0.5) * 0.12, 0.39, -0.35 + (prand() - 0.5) * 0.12, 1, 0.8, 1, 0);

  // ---------- left wall props: radiator under the window, big rubber plant, umbrella stand
  const rad = new THREE.Group(); rad.position.set(-2.0, 0, (wz0 + wz1) / 2); S.add(rad);
  const radM = M({ color: '#d6cbb4', metalness: 0.35, roughness: 0.45 }); for (let i = 0; i < 14; i++) rbox(0.12, 0.62, 0.05, 0.02, radM, 0, 0.42, -0.42 + i * 0.065, rad);
  for (const y of [0.12, 0.72]) { const p = cyl(0.02, 0.02, 0.9, radM, 0, y, 0, 8, rad); p.rotation.x = Math.PI / 2; }
  const pot = cyl(0.2, 0.15, 0.36, M({ color: '#c8552c', roughness: 0.6 }), -1.75, 0.18, 0.95, 20); cyl(0.205, 0.205, 0.05, M({ color: '#a84424' }), -1.75, 0.35, 0.95, 20);
  const leafM = [M({ color: '#2f7a3a', roughness: 0.5, side: THREE.DoubleSide }), M({ color: '#4a9a4a', roughness: 0.5, side: THREE.DoubleSide }), M({ color: '#1f5a2c', roughness: 0.5, side: THREE.DoubleSide })];
  for (let i = 0; i < 16; i++) { const a = i * 2.4, h = 0.55 + (i / 16) * 1.0; const st = cyl(0.008, 0.01, h - 0.3, M({ color: '#3a5a2a' }), -1.75 + Math.cos(a) * 0.04, 0.35 + (h - 0.3) / 2, 0.95 + Math.sin(a) * 0.04, 6);
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), leafM[i % 3]); lf.material.flatShading = true; lf.scale.set(0.55, 0.12, 1.25); lf.position.set(-1.75 + Math.cos(a) * 0.2, h, 0.95 + Math.sin(a) * 0.2); lf.rotation.set(0.5 * Math.sin(a), -a, 0.6); lf.castShadow = lf.receiveShadow = true; S.add(lf); }
  cyl(0.11, 0.1, 0.5, M({ color: '#2a4a6a', metalness: 0.4, roughness: 0.4 }), -1.85, 0.25, 1.4, 16); for (const [c, dx] of [['#c83a2a', 0.03], ['#2a2a2a', -0.04]]) { const u = cyl(0.015, 0.015, 0.85, M({ color: c }), -1.85 + dx, 0.6, 1.4 + dx, 8); u.rotation.z = dx * 3; }

  // ---------- chairs: 1960s molded shells on chrome legs, side tables with lamps between them
  const SEAT = 0.45, CZ = -1.78; R.SEATS = { benny: -1.05, glasses: 0.0, stache: 1.0 };
  const shellCols = { benny: '#e8692a', glasses: '#e8b02a', stache: '#2f9a8f' };
  R.chairs = {}; for (const [k, x] of Object.entries(R.SEATS)) { const c = new THREE.Group(); c.position.set(x, 0, CZ); S.add(c); R.chairs[k] = c; const sm = M({ color: shellCols[k], roughness: 0.35 });
    rbox(0.48, 0.06, 0.44, 0.025, sm, 0, SEAT - 0.02, 0, c); const bk = rbox(0.48, 0.46, 0.05, 0.025, sm, 0, SEAT + 0.27, -0.21, c); bk.rotation.x = -0.12;
    for (const [a, b] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) cyl(0.012, 0.012, SEAT, metal, a, SEAT / 2, b, 8, c); }
  // spare empty chairs at the ends of the row
  for (const x of [-1.72]) { const c = new THREE.Group(); c.position.set(x, 0, CZ + 0.05); c.rotation.y = 0.15; S.add(c); const sm = M({ color: '#2f9a8f', roughness: 0.35 }); rbox(0.48, 0.06, 0.44, 0.025, sm, 0, SEAT - 0.02, 0, c); const bk = rbox(0.48, 0.46, 0.05, 0.025, sm, 0, SEAT + 0.27, -0.21, c); bk.rotation.x = -0.12; for (const [a, b] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) cyl(0.012, 0.012, SEAT, metal, a, SEAT / 2, b, 8, c);
    for (const [cc, r, dy] of [['#d0463a', 0.2, 0], ['#3c6fb0', -0.3, 0.012]]) { const m = box(0.22, 0.012, 0.29, M({ color: cc }), 0, SEAT + 0.02 + dy, 0, c); m.rotation.y = r; } }
  R.lamps = [];
  const sideTable = (x, z, lampCol) => { box(0.3, 0.035, 0.32, woodM, x, 0.5, z); for (const [a, b] of [[-0.12, -0.13], [0.12, -0.13], [-0.12, 0.13], [0.12, 0.13]]) cyl(0.012, 0.012, 0.5, dark, x + a, 0.25, z + b, 6);
    cyl(0.06, 0.08, 0.16, M({ color: lampCol, roughness: 0.3 }), x, 0.6, z - 0.04, 16); cyl(0.008, 0.008, 0.18, metal, x, 0.75, z - 0.04, 6);
    const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.13, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffb050', emissiveIntensity: 1.4, side: THREE.DoubleSide, roughness: 0.8 })), x, 0.86, z - 0.04); sh.castShadow = false;
    const L = new THREE.PointLight('#ffa050', 2.2, 2.6, 2); L.position.set(x, 0.86, z - 0.04); S.add(L); R.lamps.push(L);
    const cup = cyl(0.03, 0.025, 0.06, M({ color: '#f4f0e8' }), x + 0.08, 0.55, z + 0.08, 12); };
  sideTable(-0.52, -1.9, '#2f9a8f'); sideTable(0.5, -1.9, '#e8692a');
  // ---------- foreground coffee table + rug (low shots look over it)
  const rugT = tex(512, 512, (g, w, h) => { g.fillStyle = '#25406e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0b050'; g.lineWidth = 18; g.strokeRect(26, 26, w - 52, h - 52); g.strokeStyle = '#3a2a5a'; g.lineWidth = 10; g.strokeRect(60, 60, w - 120, h - 120);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.fillStyle = (i + j) % 2 ? '#f0a040' : '#6fa0d8'; g.save(); g.translate(100 + i * 62, 100 + j * 62); g.rotate(0.785); g.fillRect(-14, -14, 28, 28); g.restore(); }
    noiseLayer(g, w, h, 4, 0.35); noiseLayer(g, w, h, 40, 0.2); dabs(g, w, h, 300, 2, 6, ['#ffd090', '#601a10'], 0.25); });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.5), M({ map: rugT, bumpMap: bumpOf(rugT), bumpScale: 2, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.05, 0.006, -0.75); rug.receiveShadow = true; S.add(rug);
  const ct = new THREE.Group(); ct.position.set(-0.15, 0, -0.62); S.add(ct);
  rbox(1.1, 0.05, 0.5, 0.015, woodM, 0, 0.36, 0, ct); for (const [a, b] of [[-0.48, -0.2], [0.48, -0.2], [-0.48, 0.2], [0.48, 0.2]]) { const l = cyl(0.02, 0.012, 0.36, dark, a, 0.18, b, 8, ct); l.rotation.z = a > 0 ? -0.12 : 0.12; }
  for (const [c, x, z, r, dy] of [['#e0402a', -0.3, 0.02, 0.3, 0], ['#2a70c0', -0.26, -0.04, -0.2, 0.012], ['#f0c030', -0.33, 0.06, 0.7, 0.024], ['#f6f0e2', 0.25, 0.05, -0.1, 0]]) { const m = box(0.24, 0.01, 0.31, M({ color: c, roughness: 0.6 }), x, 0.39 + dy, z, ct); m.rotation.y = r; }
  const ash = cyl(0.08, 0.07, 0.035, M({ color: '#7ab8c8', transparent: true, opacity: 0.85, roughness: 0.1, metalness: 0.2 }), 0.05, 0.405, -0.08, 10, ct);
  const mug = cyl(0.04, 0.036, 0.09, M({ color: '#d84a2a', roughness: 0.4 }), 0.42, 0.43, 0.1, 14, ct); const tor = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.007, 6, 12), M({ color: '#d84a2a' })); tor.position.set(0.465, 0.43, 0.1); ct.add(tor);
  // candy dish with wrapped sweets (faceted)
  cyl(0.09, 0.05, 0.05, M({ color: '#ffe0a0', transparent: true, opacity: 0.8, roughness: 0.1 }), 0.25, 0.41, -0.12, 14, ct); for (let i = 0; i < 6; i++) { const c = facet(0.02, M({ color: ['#e03a3a', '#30a050', '#f0c020'][i % 3], flatShading: true }), 0.25 + (prand() - 0.5) * 0.08, 0.44, -0.12 + (prand() - 0.5) * 0.08, 1.4, 0.8, 1, 0); c.position.sub(ct.position); S.remove(c); ct.add(c); }
  // pendant lamps
  const pend = (x, z) => { const p = add(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.3, 0.24, 28, 1, true), M({ color: '#e8692a', side: THREE.DoubleSide, roughness: 0.4, metalness: 0.2 })), x, RH - 0.5, z); p.castShadow = false; box(0.008, 0.38, 0.008, dark, x, RH - 0.19, z);
    add(new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.2, 3) })), x, RH - 0.58, z).castShadow = false; };
  pend(0.0, -0.7); pend(0.0, 1.0);
  R.bulbPos = new THREE.Vector3(0, RH - 0.62, -0.7);
  Object.assign(R, { RW, RH, ZB, ZF, ZBo, SEAT, CZ, box, M, plane, tex, metal });
  return R;
}
