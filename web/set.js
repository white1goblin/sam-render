// The Door Swap — painterly autumn campus walkway (1998). Sidewalk runs along x (z -1.3..1.3). Brick hall behind (z -8), stone hall in front (z +9).
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/ex/geometries/RoundedBoxGeometry.js';
import { painted, tex, bumpOf, noiseLayer, dabs, grime, hueDrift, shade, prand, pseed } from './paint.js';

export function buildSet(S) {
  pseed(9191);
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o });
  const add = (m, x, y, z, par = S) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par = S) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, par);
  const rbox = (w, h, d, r, mat, x, y, z, par = S) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat), x, y, z, par);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 16, par = S) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), x, y, z, par);
  const plane = (w, h, mat, x, y, z, ry = 0, par = S) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; par.add(p); return p; };
  const facet = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, det = 1, par = S) => { const g = new THREE.IcosahedronGeometry(r, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.9 + prand() * 0.2; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); const m = add(new THREE.Mesh(g, mat), x, y, z, par); m.scale.set(sx, sy, sz); return m; };
  const R = {};

  // ---------- sky dome (painted gradient + soft clouds)
  const skyT = tex(1024, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#3f86e8'); s.addColorStop(0.45, '#8cc4ff'); s.addColorStop(0.62, '#ffe0b4'); s.addColorStop(1, '#ffd29a'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 14; i++) { const x = prand() * w, y = 70 + prand() * 170, sc = 0.6 + prand() * 0.9; for (let k = 0; k < 6; k++) { const gr = g.createRadialGradient(x + k * 26 * sc, y - (k % 2) * 12 * sc, 2, x + k * 26 * sc, y - (k % 2) * 12 * sc, 46 * sc); gr.addColorStop(0, 'rgba(255,250,240,0.95)'); gr.addColorStop(0.7, 'rgba(255,236,214,0.7)'); gr.addColorStop(1, 'rgba(255,230,210,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + k * 26 * sc, y - (k % 2) * 12 * sc, 46 * sc, 30 * sc, 0, 0, 7); g.fill(); } }
    noiseLayer(g, w, h, 40, 0.06); });
  skyT.wrapS = THREE.RepeatWrapping; skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(48, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, color: new THREE.Color(1.1, 1.06, 1.02) })); sky.position.y = -6; S.add(sky);

  // ---------- ground: lawn + sidewalk + curbs + leaves
  const grassT = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#5f9a3a'; g.fillRect(0, 0, w, h); hueDrift(g, w, h, ['#8fbf3a', '#3f7a3a', '#c0b040', '#4f8a5a'], 70, 0.55); noiseLayer(g, w, h, 40, 0.3); noiseLayer(g, w, h, 6, 0.22);
    for (let i = 0; i < 9000; i++) { const x = prand() * w, y = prand() * h; g.strokeStyle = prand() < 0.5 ? 'rgba(170,210,90,0.35)' : 'rgba(30,70,30,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (prand() - 0.5) * 4, y - 5 - prand() * 6); g.stroke(); }
    dabs(g, w, h, 700, 3, 10, ['#e8a030', '#d85a20', '#f0c040'], 0.35); }, 14, 14);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), M({ map: grassT, bumpMap: bumpOf(grassT), bumpScale: 1.5, roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  const walkT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#cfc2ac'; g.fillRect(0, 0, w, h); hueDrift(g, w, h, ['#ffd8a8', '#a8b0d0', '#e8d0b0'], 60, 0.4); noiseLayer(g, w, h, 30, 0.22); noiseLayer(g, w, h, 4, 0.18);
    dabs(g, w, h, 900, 2, 8, ['#e9dcc4', '#a89a84', '#b8ac98'], 0.3);
    g.strokeStyle = 'rgba(80,62,48,0.6)'; g.lineWidth = 5; for (let x = 0; x <= w; x += w / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.strokeStyle = 'rgba(255,248,230,0.4)'; g.lineWidth = 2; for (let x = 3; x <= w; x += w / 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let i = 0; i < 14; i++) { g.strokeStyle = `rgba(70,55,40,${0.15 + prand() * 0.2})`; g.lineWidth = 1 + prand() * 1.5; g.beginPath(); let x = prand() * w, y = prand() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (prand() - 0.5) * 60; y += (prand() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
    grime(g, w, h, 0.12, true); grime(g, w, h, 0.1, false); }, 20, 1);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(52, 2.6), M({ map: walkT, bumpMap: bumpOf(walkT), bumpScale: 1, roughness: 0.8 })); walk.rotation.x = -Math.PI / 2; walk.position.y = 0.012; walk.receiveShadow = true; S.add(walk);
  const curbM = M({ color: '#bdb3a2', roughness: 0.7 });
  for (const z of [-1.34, 1.34]) box(52, 0.07, 0.1, curbM, 0, 0.03, z);
  // cross path toward the brick hall steps
  const cross = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 5.2), M({ map: (() => { const t = walkT.clone(); t.repeat.set(1, 2.4); t.needsUpdate = true; return t; })(), roughness: 0.8 })); cross.rotation.x = -Math.PI / 2; cross.position.set(-3.6, 0.011, -3.9); cross.receiveShadow = true; S.add(cross);
  // fallen leaves: many small painted quads (instanced)
  const leafT = tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); const cols = ['#e8762a', '#f2b632', '#c8401e', '#a8541c']; for (let i = 0; i < 4; i++) { const x = 32 + (i % 2) * 64, y = 32 + Math.floor(i / 2) * 64; g.save(); g.translate(x, y); g.rotate(i * 1.3); g.fillStyle = cols[i]; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(22, -6, 0, 26); g.quadraticCurveTo(-22, -6, 0, -26); g.fill(); g.strokeStyle = 'rgba(60,20,8,0.7)'; g.lineWidth = 3; g.stroke(); g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 22); g.stroke(); g.restore(); } });
  const leafM = new THREE.MeshStandardMaterial({ map: leafT, transparent: true, alphaTest: 0.4, roughness: 0.9, side: THREE.DoubleSide });
  const NL = 2600, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.11), leafM, NL); const dm = new THREE.Object3D();
  const uvs = new Float32Array(NL * 2);
  for (let i = 0; i < NL; i++) { let x = (prand() - 0.5) * 30, z = (prand() - 0.5) * 18; if (Math.abs(z) < 1.3 && prand() < 0.75) z = (z < 0 ? -1 : 1) * (1.3 + prand() * 1.5); dm.position.set(x, 0.02 + prand() * 0.01, z); dm.rotation.set(-Math.PI / 2 + (prand() - 0.5) * 0.3, 0, prand() * 6.28); dm.scale.setScalar(0.7 + prand() * 0.7); dm.updateMatrix(); leaves.setMatrixAt(i, dm.matrix); }
  leaves.receiveShadow = true; S.add(leaves);
  // leaf atlas: shift uv per instance quadrant via geometry groups is overkill: the 4 leaves fill the tile, each quad shows all four (reads as a small leaf cluster)

  // ---------- brick hall (behind, z -8): facade with arched windows, stone trim, entrance steps
  const brickT = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#7a3a26'; g.fillRect(0, 0, w, h); const bh = 24, bw = 64; for (let r = 0; r < h / bh; r++) for (let c = -1; c < w / bw + 1; c++) { const x = c * bw + (r % 2 ? bw / 2 : 0), y = r * bh; g.fillStyle = shade(['#a84a2c', '#b8583a', '#93402a', '#c06a44', '#8a3a26'][Math.floor(prand() * 5)], 0.9 + prand() * 0.2); g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
    hueDrift(g, w, h, ['#ffb070', '#6a5ab0', '#ff8050'], 80, 0.3); noiseLayer(g, w, h, 30, 0.2); noiseLayer(g, w, h, 4, 0.15); dabs(g, w, h, 600, 2, 8, ['#d07a50', '#5a2414'], 0.2); grime(g, w, h, 0.25); }, 1, 1);
  const stoneT = painted('#e3cfa6', { w: 512, h: 512, cell: 40, dab: 400, grimeA: 0.2, extra: (g, w, h) => { g.strokeStyle = 'rgba(90,70,50,0.45)'; g.lineWidth = 3; for (let y = 0; y < h; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 128) % 2 ? 0 : 128; x < w; x += 256) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } } } });
  const stoneM = M({ map: stoneT, bumpMap: bumpOf(stoneT), bumpScale: 1, roughness: 0.8 });
  const brickM = (rx, ry) => { const t = brickT.clone(); t.repeat.set(rx, ry); t.needsUpdate = true; return M({ map: t, bumpMap: bumpOf(t), bumpScale: 2, roughness: 0.9 }); };
  const winT = tex(256, 512, (g, w, h) => { g.fillStyle = '#e9dcc0'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#9fd0ff'); gr.addColorStop(0.5, '#3a5a8a'); gr.addColorStop(1, '#1f2f4a'); g.fillStyle = gr; g.beginPath(); g.moveTo(16, h - 14); g.lineTo(16, 128); g.arc(w / 2, 128, w / 2 - 16, Math.PI, 0); g.lineTo(w - 16, h - 14); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.moveTo(30, 200); g.lineTo(90, 140); g.lineTo(110, 140); g.lineTo(30, 240); g.fill();
    g.strokeStyle = '#efe4cc'; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w / 2, h); g.stroke(); for (let y = 180; y < h; y += 92) { g.beginPath(); g.moveTo(10, y); g.lineTo(w - 10, y); g.stroke(); }
    g.strokeStyle = '#3a2418'; g.lineWidth = 5; g.beginPath(); g.moveTo(16, h - 14); g.lineTo(16, 128); g.arc(w / 2, 128, w / 2 - 16, Math.PI, 0); g.lineTo(w - 16, h - 14); g.stroke(); noiseLayer(g, w, h, 20, 0.12); });
  const winM = M({ map: winT, roughness: 0.25, metalness: 0.2 });
  const hall = (z, ry, len, hgt, brick, nWin) => { const G = new THREE.Group(); G.position.set(0, 0, z); G.rotation.y = ry; S.add(G);
    box(len, hgt, 1.2, brick, 0, hgt / 2, 0, G); box(len + 0.3, 0.5, 1.4, stoneM, 0, 0.25, 0.05, G); box(len + 0.4, 0.35, 1.5, stoneM, 0, hgt + 0.1, 0.05, G); box(len + 0.2, 0.18, 1.35, stoneM, 0, hgt * 0.52, 0.04, G);
    // gable roof slab with slate
    const roof = box(len + 0.6, 0.25, 3.2, M({ color: '#4a4f66', roughness: 0.7 }), 0, hgt + 1.0, -0.6, G); roof.rotation.x = 0.55;
    for (let i = 0; i < nWin; i++) { const x = -len / 2 + (i + 0.5) * len / nWin; for (const [y0, hh] of [[1.2, 2.4], [hgt * 0.52 + 0.6, 2.6]]) { plane(1.1, hh, winM, x, y0 + hh / 2, 0.61, 0, G); box(1.35, 0.14, 0.3, stoneM, x, y0 - 0.02, 0.68, G); box(0.16, hh + 0.1, 0.12, stoneM, x - 0.62, y0 + hh / 2, 0.62, G); box(0.16, hh + 0.1, 0.12, stoneM, x + 0.62, y0 + hh / 2, 0.62, G); }
      if (i < nWin - 1) box(0.4, hgt, 0.25, brick, x + len / nWin / 2, hgt / 2, 0.68, G); }
    return G; };
  R.hallB = hall(-8.2, 0, 26, 7.5, brickM(14, 4), 9);
  // entrance: stone portico + steps at x -3.6
  for (let i = 0; i < 4; i++) box(3.4 - i * 0.2, 0.16, 0.5, stoneM, -3.6, 0.08 + i * 0.16, -6.7 - i * 0.35);
  for (const x of [-4.9, -2.3]) { cyl(0.22, 0.25, 4.2, stoneM, x, 2.1 + 0.6, -7.4, 20); box(0.6, 0.25, 0.6, stoneM, x, 0.7, -7.4); box(0.6, 0.2, 0.6, stoneM, x, 4.9, -7.4); }
  box(3.4, 0.6, 0.9, stoneM, -3.6, 5.2, -7.4);
  const dT = painted('#5a2a16', { w: 256, h: 512, cell: 20, dab: 200 }); plane(1.6, 2.6, M({ map: dT, roughness: 0.5 }), -3.6, 1.95, -7.58);
  // hall name plaque (generic, no real logo)
  const plT = tex(1024, 160, (g) => { g.fillStyle = '#e8d6ac'; g.fillRect(0, 0, 1024, 160); noiseLayer(g, 1024, 160, 20, 0.15); g.fillStyle = '#3a2a1a'; g.font = '900 92px MB, Arial'; g.textAlign = 'center'; g.fillText('HALL OF SCIENCE', 512, 118); grime(g, 1024, 160, 0.2); });
  plane(3.2, 0.5, M({ map: plT }), -3.6, 5.2, -6.94);
  // ---------- stone hall (in front, z +10, faces -z)
  hall(10.5, Math.PI, 26, 7, M({ map: (() => { const t = stoneT.clone(); t.repeat.set(10, 3); t.needsUpdate = true; return t; })(), roughness: 0.85 }), 8);
  // distant clock tower over the brick hall (silhouette landmark)
  const tw = new THREE.Group(); tw.position.set(6.5, 0, -15); S.add(tw); box(2.6, 16, 2.6, brickM(2, 8), 0, 8, 0, tw); box(3.0, 0.5, 3.0, stoneM, 0, 16.2, 0, tw);
  const clT = tex(256, 256, (g) => { g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2a2a'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 150); g.stroke(); });
  plane(1.8, 1.8, new THREE.MeshBasicMaterial({ map: clT, transparent: true }), 0, 13.5, 1.31, 0, tw);
  const spire = add(new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.5, 4), M({ color: '#3f5a6a', roughness: 0.6 })), 0, 18.6, 0, tw); spire.rotation.y = Math.PI / 4;

  // ---------- trees: faceted autumn canopies
  const barkT = painted('#5a3a24', { w: 256, h: 512, cell: 20, dab: 300, grimeA: 0.2, extra: (g, w, h) => { for (let x = 0; x < w; x += 9) { g.fillStyle = `rgba(30,15,6,${0.2 + prand() * 0.3})`; g.fillRect(x + prand() * 4, 0, 2 + prand() * 3, h); } } });
  const barkM = M({ map: barkT, bumpMap: bumpOf(barkT), bumpScale: 2 });
  const leafCols = [['#e8762a', '#f29a3a'], ['#f2b632', '#ffd25a'], ['#c8401e', '#e05a2a'], ['#7aa83a', '#a8c84a']];
  const foliM = leafCols.map(([a, b]) => { const t = painted(a, { w: 256, h: 256, cell: 18, dab: 500, grimeA: 0, warm: [b, '#fff0b0'], cool: ['#a0502a', '#5a3a6a'] }); return M({ map: t, roughness: 0.8 }); });
  const tree = (x, z, s = 1, kind = 0) => { const T = cyl(0.13 * s, 0.2 * s, 3.2 * s, barkM, x, 1.6 * s, z, 9); T.rotation.z = (prand() - 0.5) * 0.06;
    for (const [bx, by, bz, ry] of [[0.5, 2.4, 0.2, 0.7], [-0.4, 2.6, -0.3, -0.8]]) { const b = cyl(0.04 * s, 0.07 * s, 1.1 * s, barkM, x + bx * s * 0.5, by * s, z + bz * s * 0.5, 6); b.rotation.z = ry; }
    for (let i = 0; i < 7; i++) { const a = prand() * 6.28, r = (0.3 + prand() * 0.8) * s; facet((0.85 + prand() * 0.45) * s, foliM[(kind + (prand() < 0.3 ? 1 : 0)) % 4], x + Math.cos(a) * r, (3.4 + prand() * 1.2) * s, z + Math.sin(a) * r, 1, 0.85, 1, 2); } };
  const TREES = [[-6.8, -3.2, 1.25, 0], [-1.4, -4.6, 1.1, 1], [3.6, -3.4, 1.3, 2], [8.4, -4.4, 1.2, 0], [12, -3.0, 1.15, 1], [-11, -4.0, 1.3, 2], [-4.6, 3.6, 1.25, 1], [1.8, 4.6, 1.3, 0], [6.6, 3.4, 1.2, 2], [-9.5, 4.2, 1.2, 0], [11, 4.4, 1.25, 1], [-14, 3.2, 1.1, 2]];
  for (const [x, z, s, k] of TREES) tree(x, z, s, k);
  // hedges along the halls
  const hedgeM = M({ map: painted('#3f7a3a', { w: 256, h: 256, cell: 16, dab: 600, grimeA: 0, warm: ['#9fc84a'], cool: ['#2a5a4a'] }), flatShading: true });
  for (let x = -12; x <= 12; x += 1.1) { if (Math.abs(x + 3.6) < 2) continue; facet(0.55, hedgeM, x, 0.42, -7.3, 1.1, 0.8, 0.8); facet(0.55, hedgeM, x + 0.4, 0.42, 9.6, 1.1, 0.8, 0.8); }

  // ---------- street furniture: iron lamp posts, benches, bin, signpost, bike rack
  const ironM = M({ color: '#1f2228', roughness: 0.45, metalness: 0.6 });
  const lamp = (x, z) => { cyl(0.07, 0.11, 0.35, ironM, x, 0.17, z, 12); cyl(0.04, 0.05, 3.3, ironM, x, 1.8, z, 10); box(0.3, 0.06, 0.3, ironM, x, 3.45, z);
    const gl = add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.42, 6), M({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.5, roughness: 0.3 })), x, 3.7, z); add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), ironM), x, 4.0, z); };
  for (const x of [-12, -6, 6, 12]) lamp(x, -1.7); for (const x of [-9, 3, 9]) lamp(x, 1.7);
  const slatT = painted('#a8642c', { w: 256, h: 64, cell: 12, dab: 120, grimeA: 0.1 }); const slatM = M({ map: slatT, roughness: 0.6 });
  const bench = (x, z, ry) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; S.add(G);
    for (let i = 0; i < 4; i++) box(1.6, 0.04, 0.09, slatM, 0, 0.45, -0.15 + i * 0.1, G); for (let i = 0; i < 3; i++) { const b = box(1.6, 0.09, 0.03, slatM, 0, 0.6 + i * 0.12, -0.24, G); b.rotation.x = -0.12; }
    for (const s of [-0.7, 0.7]) { box(0.05, 0.45, 0.4, ironM, s, 0.22, 0, G); box(0.05, 0.42, 0.05, ironM, s, 0.66, -0.26, G); } return G; };
  bench(-2.6, -1.85, 0); bench(4.4, 1.9, Math.PI); bench(-8.4, 1.9, Math.PI);
  cyl(0.24, 0.21, 0.8, M({ color: '#2f5a3a', roughness: 0.5, metalness: 0.3 }), -3.0, 0.4, -1.8, 18); cyl(0.26, 0.26, 0.06, ironM, -3.0, 0.82, -1.8, 18);
  // signpost with directional arrows (diegetic, reads correctly from the -z side)
  const sp = new THREE.Group(); sp.position.set(4.6, 0, -1.9); S.add(sp); cyl(0.04, 0.05, 2.5, ironM, 0, 1.25, 0, 8, sp);
  const arrow = (txt, y, dir, col) => { const t = tex(512, 112, (g) => { g.fillStyle = col; g.beginPath(); if (dir > 0) { g.moveTo(0, 8); g.lineTo(440, 8); g.lineTo(508, 56); g.lineTo(440, 104); g.lineTo(0, 104); } else { g.moveTo(512, 8); g.lineTo(72, 8); g.lineTo(4, 56); g.lineTo(72, 104); g.lineTo(512, 104); } g.closePath(); g.fill(); g.strokeStyle = '#f6eedc'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#f6eedc'; g.font = '900 54px MB, Arial'; g.textAlign = 'center'; g.fillText(txt, 256 + dir * -14, 76); noiseLayer(g, 512, 112, 16, 0.12); });
    const m = M({ map: t, side: THREE.DoubleSide, roughness: 0.6 }); const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.02), [ironM, ironM, ironM, ironM, m, m]); p.position.set(dir * 0.38, y, 0); p.castShadow = true; sp.add(p); };
  arrow('LIBRARY', 2.25, 1, '#2a4a7a'); arrow('LAB', 1.98, -1, '#7a2a2a'); arrow('QUAD', 1.71, 1, '#2a6a4a');
  // bike rack + two bikes (simple, generic)
  const rackX = -5.4; for (let i = 0; i < 4; i++) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 6, 16, Math.PI), ironM), rackX + i * 0.35, 0.03, -1.75); r.rotation.y = Math.PI / 2; }
  const bike = (x, z, col) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = Math.PI / 2; S.add(G); const fm = M({ color: col, metalness: 0.4, roughness: 0.4 });
    for (const s of [-0.48, 0.48]) { const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 24), ironM), s, 0.32, 0, G); }
    const t1 = box(0.7, 0.04, 0.04, fm, 0, 0.62, 0, G); const t2 = box(0.6, 0.04, 0.04, fm, -0.2, 0.47, 0, G); t2.rotation.z = 0.7; const t3 = box(0.55, 0.04, 0.04, fm, 0.24, 0.47, 0, G); t3.rotation.z = -0.9;
    box(0.2, 0.05, 0.08, M({ color: '#2a2020' }), -0.3, 0.75, 0, G); box(0.04, 0.04, 0.4, ironM, 0.4, 0.82, 0, G); return G; };
  bike(rackX + 0.35, -1.85, '#c83a2a'); bike(rackX + 1.05, -1.85, '#2a7ac8');

  // ---------- the door the workers carry (pivot at its bottom centre; broad face faces ±z)
  const doorT = tex(256, 512, (g, w, h) => { g.fillStyle = '#c8763a'; g.fillRect(0, 0, w, h); hueDrift(g, w, h, ['#e89a4a', '#9a4a1c', '#f0b060'], 30, 0.4);
    for (let x = 0; x < w; x += 3) { g.fillStyle = `rgba(${70 + prand() * 40},${30 + prand() * 20},8,${0.06 + prand() * 0.1})`; g.fillRect(x, 0, 1 + prand() * 2, h); } noiseLayer(g, w, h, 18, 0.2);
    for (const [y0, y1] of [[40, 230], [280, 470]]) { g.strokeStyle = 'rgba(70,30,10,0.75)'; g.lineWidth = 6; g.strokeRect(36, y0, w - 72, y1 - y0); g.strokeStyle = 'rgba(255,220,160,0.5)'; g.lineWidth = 3; g.strokeRect(42, y0 + 6, w - 84, y1 - y0 - 12); }
    grime(g, w, h, 0.18); });
  const doorM = M({ map: doorT, bumpMap: bumpOf(doorT), bumpScale: 1.5, roughness: 0.55 }), edgeM = M({ color: '#8a4a20', roughness: 0.6 });
  R.door = new THREE.Group(); S.add(R.door);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.04, 0.05), [edgeM, edgeM, edgeM, edgeM, doorM, doorM]); slab.position.y = 1.02; slab.castShadow = slab.receiveShadow = true; R.door.add(slab);
  for (const s of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), M({ color: '#e8c050', metalness: 0.9, roughness: 0.25 })); kn.position.set(0.36, 0.98, s * 0.05); kn.castShadow = true; R.door.add(kn); box(0.05, 0.16, 0.012, M({ color: '#d0a840', metalness: 0.8, roughness: 0.3 }), 0.36, 0.98, s * 0.03, R.door); }
  for (const y of [0.4, 1.7]) box(0.02, 0.14, 0.055, M({ color: '#b0a890', metalness: 0.7, roughness: 0.3 }), -0.46, y, 0, R.door); // hinges
  // the map (3D prop not needed: drawn on cards)
  R.sunTarget = new THREE.Vector3(0, 0.8, 0);
  return R;
}
