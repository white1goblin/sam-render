// "The Waitress Who Always Turned Back" — a warm, busy Italian trattoria at night.
// Room x -9..9, z -7..6, ceiling 3.8. Back wall (z=-7) brick with kitchen doors at x=-2 and the service counter (x 1..6) holding the two tip jars.
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/ex/geometries/RoundedBoxGeometry.js';
import { tex, noiseLayer, prand, pseed } from './paint.js';

const TL = new THREE.TextureLoader();
const load = (p, srgb) => TL.loadAsync(p).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
async function pbrSet(id) { const [map, normalMap, roughnessMap] = await Promise.all([load(`tex/${id}_diff.jpg`, true), load(`tex/${id}_nor.jpg`), load(`tex/${id}_rough.jpg`)]); return { map, normalMap, roughnessMap }; }

export const TABLES = {
  t6: [-4.2, 1.2], h2: [-6.3, -3.2], h3: [-2.6, -3.4], h4: [-6.8, 3.6], m1: [-1.2, 3.9],
  r1: [2.4, -2.9], r2: [5.7, -2.7], r3: [1.9, 0.9], r4: [5.6, 1.2], r5: [1.0, 4.4], r6: [6.6, 4.2],
};
export const JAR = { his: [2.85, -6.3], his2: [2.35, -6.3], hers: [3.45, -6.3], top: 1.08 };

export async function buildSet(S) {
  pseed(4242);
  const T = {}; for (const id of ['red_brick_03', 'brown_planks_03', 'castle_brick_07', 'concrete_pavement']) T[id] = await pbrSet(id);
  const [plasterD, woodD, tableD] = await Promise.all([load('assets/painted_plaster_wall_diff_1k.jpg', true), load('assets/wood_floor_diff_1k.jpg', true), load('assets/wood_table_001_diff_1k.jpg', true)]);
  const pbr = (id, rx, ry, o = {}) => { const s = T[id], m = {}; for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = s[k].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; m[k] = t; }
    return new THREE.MeshStandardMaterial({ ...m, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 1, metalness: 0, ...o }); };
  const rep = (t, rx, ry) => { const c = t.clone(); c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
  const add = (m, x, y, z, par = S) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par = S) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, par);
  const rbox = (w, h, d, r, mat, x, y, z, par = S) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat), x, y, z, par);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 20, par = S) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), x, y, z, par);
  const plane = (w, h, mat, x, y, z, ry = 0, par = S) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; par.add(p); return p; };
  const lathe = (pts, mat, x, y, z, par = S, seg = 28) => add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), mat), x, y, z, par);
  const R = { flames: [], candles: [], tables: {}, choc: {}, doors: [] };

  // ---------- shell
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 13), M({ map: rep(woodD, 5, 3.6), color: '#e8b890', roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.5); floor.receiveShadow = true; S.add(floor);
  // a runner rug down the aisle
  const rugT = tex(256, 1024, (g, w, h) => { g.fillStyle = '#8a2a24'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8a84a'; g.fillRect(14, 0, 10, h); g.fillRect(w - 24, 0, 10, h); g.fillStyle = '#5a1a18'; for (let y = 40; y < h; y += 90) { g.beginPath(); g.moveTo(w / 2, y); g.lineTo(w / 2 + 50, y + 45); g.lineTo(w / 2, y + 90); g.lineTo(w / 2 - 50, y + 45); g.closePath(); g.fill(); } noiseLayer(g, w, h, 8, 0.25); });
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 9), M({ map: rugT, roughness: 0.95 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.3, 0.004, 0.3); rug.receiveShadow = true; S.add(rug);
  const brick = pbr('red_brick_03', 6, 1.6, { color: new THREE.Color('#ffd8c0') });
  const plaster = M({ map: rep(plasterD, 3, 1), color: '#f6dcb0', roughness: 0.9 });
  const wain = pbr('brown_planks_03', 6, 0.4, { color: new THREE.Color('#c87a48') });
  box(18, 3.8, 0.3, brick, 0, 1.9, -7.15);                       // back wall
  const LW = box(0.3, 3.8, 13, plaster, -9.15, 1.9, -0.5); const RW = box(0.3, 3.8, 13, plaster, 9.15, 1.9, -0.5);
  box(18, 3.8, 0.3, plaster, 0, 1.9, 6.15);                      // front wall
  for (const [x, z, w, d] of [[-8.98, -0.5, 0.06, 13], [8.98, -0.5, 0.06, 13], [0, 5.98, 18, 0.06]]) box(w, 1.0, d, wain, x, 0.5, z); // wainscot
  for (const [x, z, w, d] of [[-8.94, -0.5, 0.12, 13], [8.94, -0.5, 0.12, 13], [0, 5.94, 18, 0.12]]) box(w, 0.06, d, M({ color: '#6a3a1e', roughness: 0.5 }), x, 1.02, z);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 13), M({ color: '#3a2418', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.8, -0.5); S.add(ceil);
  const beamM = pbr('brown_planks_03', 4, 0.3, { color: new THREE.Color('#8a5430') });
  for (let x = -8; x <= 8; x += 2.3) box(0.26, 0.3, 13, beamM, x, 3.64, -0.5);
  // ---------- kitchen doors (double swing doors with porthole windows; warm kitchen light behind)
  const kitchenGlow = plane(2.2, 2.6, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.5, 0.95), toneMapped: false }), -2, 1.3, -7.0 + 0.02);
  const doorM = M({ map: rep(tableD, 1, 1.5), color: '#c87a40', roughness: 0.5 });
  box(2.3, 0.25, 0.4, M({ color: '#4a2a16' }), -2, 2.55, -6.95); for (const s of [-1, 1]) box(0.12, 2.6, 0.4, M({ color: '#4a2a16' }), -2 + s * 1.12, 1.3, -6.95);
  const pT = tex(128, 128, (g) => { g.clearRect(0, 0, 128, 128); g.fillStyle = '#000'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); });
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(-2 + s * 1.05, 0, -6.8); S.add(piv);
    const d = new THREE.Group(); d.position.set(-s * 0.525, 0, 0); piv.add(d);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.3, 0.06), doorM); slab.position.y = 1.18; slab.castShadow = slab.receiveShadow = true; d.add(slab);
    const kick = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.3, 0.07), M({ color: '#c8c0b0', metalness: 0.8, roughness: 0.3 })); kick.position.y = 0.17; d.add(kick);
    const port = new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.7, 1.0), toneMapped: false })); port.position.set(0, 1.62, 0.035); d.add(port);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.025, 8, 32), M({ color: '#d0c8b8', metalness: 0.9, roughness: 0.25 })); ring.position.set(0, 1.62, 0.04); d.add(ring);
    R.doors.push({ piv, s }); }
  // ---------- service counter + jars + calendar + clock
  const cWood = M({ map: rep(tableD, 3, 1), color: '#b86a38', roughness: 0.45 });
  box(5.4, 1.0, 0.75, pbr('castle_brick_07', 3, 0.6, { color: new THREE.Color('#e8b8a0') }), 3.5, 0.5, -6.45);
  rbox(5.6, 0.08, 0.9, 0.02, M({ map: rep(tableD, 3, 0.5), color: '#8a4a26', roughness: 0.35 }), 3.5, 1.04, -6.42); // polished wood top
  R.counterTop = 1.08;
  const glassM = new THREE.MeshStandardMaterial({ color: '#9ab8c4', transparent: true, opacity: 0.2, roughness: 0.08, metalness: 0.0, envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const rimM = new THREE.MeshStandardMaterial({ color: '#b8d0d8', transparent: true, opacity: 0.55, roughness: 0.1, envMapIntensity: 1.0 });
  const billT = tex(256, 128, (g, w, h) => { g.fillStyle = '#8fbf7a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a6a30'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#3a6a30'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7); g.fill(); g.fillStyle = '#cfe8bc'; g.font = '900 56px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 3); g.fillStyle = '#3a6a30'; g.font = '900 30px Arial'; g.fillText('5', 30, 32); g.fillText('5', w - 30, h - 30); noiseLayer(g, w, h, 6, 0.18); });
  const stackT = tex(128, 256, (g, w, h) => { for (let y = 0; y < h; y += 6) { g.fillStyle = ['#7fb06a', '#9cc888', '#6a9a58', '#b8d8a0'][Math.floor(prand() * 4)]; g.fillRect(0, y, w, 6); g.fillStyle = 'rgba(30,60,20,0.35)'; g.fillRect(0, y + 5, w, 1); } }, 3, 1);
  const billM = new THREE.MeshStandardMaterial({ map: billT, roughness: 0.8, side: THREE.DoubleSide });
  const stackM = new THREE.MeshStandardMaterial({ map: stackT, roughness: 0.85 });
  const coinM = M({ color: '#d8b040', metalness: 0.9, roughness: 0.3 });
  const ribbonCol = { his: '#c42a2a', his2: '#c42a2a', hers: '#2f8a5a' };
  const mkJar = (key, x, z) => { const G = new THREE.Group(); G.position.set(x, R.counterTop, z); S.add(G);
    const jar = lathe([[0, 0], [0.16, 0], [0.17, 0.02], [0.17, 0.34], [0.15, 0.38], [0.13, 0.42], [0.135, 0.45]], glassM, 0, 0, 0, G); jar.castShadow = false; jar.renderOrder = 5;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.012, 8, 32), rimM); rim.rotation.x = Math.PI / 2; rim.position.y = 0.45; G.add(rim);
    const rib = cyl(0.172, 0.172, 0.05, M({ color: ribbonCol[key], roughness: 0.6 }), 0, 0.3, 0, 32, G);
    const bow = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), M({ color: ribbonCol[key] })); bow.position.set(0, 0.3, 0.17); G.add(bow);
    for (const s of [-1, 1]) { const tl = box(0.03, 0.09, 0.01, M({ color: ribbonCol[key] }), s * 0.03, 0.25, 0.175, G); tl.rotation.z = s * 0.4; }
    const fill = cyl(0.155, 0.155, 1, stackM, 0, 0.5, 0, 28, G); fill.castShadow = false; // scaled in y by setFill
    const top = new THREE.Group(); G.add(top); // crumpled bills on top of the stack
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08, 3, 1), billM); const p = b.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 30 + i) * 0.012); b.geometry.computeVertexNormals();
      b.position.set((prand() - 0.5) * 0.14, 0.01 + i * 0.006, (prand() - 0.5) * 0.14); b.rotation.set(-Math.PI / 2 + (prand() - 0.5) * 0.8, prand() * 6, (prand() - 0.5) * 0.5); top.add(b); }
    const coin = cyl(0.03, 0.03, 0.006, coinM, 0.05, 0.004, 0.03, 20, G); coin.rotation.z = 0.12;
    const o = { G, fill, top, coin, set(v) { // v: 0..1 of jar height; >1 overflows
        const h = Math.max(0.001, Math.min(v, 1.02) * 0.4); fill.visible = v > 0.01; fill.scale.y = h; fill.position.y = h / 2 + 0.01; top.visible = v > 0.04; top.position.y = h + 0.012; coin.visible = v <= 0.04; } };
    o.set(0); return o; };
  R.jars = { his: mkJar('his', ...JAR.his), his2: mkJar('his2', ...JAR.his2), hers: mkJar('hers', ...JAR.hers) };
  // overflow bills (scattered around her jar, revealed progressively) + a falling-bill layer
  const NB = 40; R.spill = [];
  for (let i = 0; i < NB; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), billM); const a = prand() * 6.28, r = 0.2 + prand() * 0.34;
    b.userData.rest = [JAR.hers[0] + Math.cos(a) * r, R.counterTop + 0.006 + i * 0.0015, JAR.hers[1] + 0.12 + Math.abs(Math.sin(a)) * r * 0.6]; b.rotation.set(-Math.PI / 2, 0, prand() * 6.28); b.position.set(...b.userData.rest); b.castShadow = true; b.visible = false; S.add(b); R.spill.push(b); }
  // calendar (page redrawn on day change)
  const calC = document.createElement('canvas'); calC.width = 512; calC.height = 640; const calT = new THREE.CanvasTexture(calC); calT.colorSpace = THREE.SRGBColorSpace; calT.anisotropy = 8;
  const calP = document.createElement('canvas'); calP.width = 512; calP.height = 640; const calPT = new THREE.CanvasTexture(calP); calPT.colorSpace = THREE.SRGBColorSpace; calPT.anisotropy = 8;
  let _cv = calC, _ct = calT;
  R.setPageDay = (day, month = 'MARCH') => { _cv = calP; _ct = calPT; R.setDay(day, month, false); _cv = calC; _ct = calT; };
  R.setDay = (day, month = 'MARCH', ring = false) => { const g = _cv.getContext('2d'); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 640); g.fillStyle = '#c42a2a'; g.fillRect(0, 0, 512, 150); g.fillStyle = '#fff'; g.font = '900 86px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(month, 256, 80);
    g.fillStyle = '#241726'; g.font = '900 210px MB'; g.fillText(day, 256, 400); for (let x = 60; x < 512; x += 90) { g.fillStyle = '#6a5a50'; g.beginPath(); g.arc(x, 20, 12, 0, 7); g.fill(); }
    if (ring) { g.strokeStyle = '#2f8a5a'; g.lineWidth = 16; g.beginPath(); g.ellipse(256, 400, 220, 130, -0.05, 0, 7); g.stroke(); } _ct.needsUpdate = true; };
  R.setDay('MON');
  const cal = plane(0.62, 0.78, M({ map: calT, roughness: 0.9, color: '#b8b0a6' }), 3.15, 2.25, -6.98); cal.castShadow = false;
  R.calPage = plane(0.62, 0.78, M({ map: calPT, roughness: 0.9, color: '#b8b0a6' }), 3.15, 2.25, -6.975); R.calPage.visible = false; plane(0.62, 0.78, M({ roughness: 0.95, color: '#d8d0c2' }), 0, 0, -0.001, Math.PI, R.calPage);
  box(0.04, 0.04, 0.04, M({ color: '#2a2a2a' }), 3.15, 2.66, -6.98);
  // clock
  const clT = tex(256, 256, (g) => { g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#3a2418'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); } });
  plane(0.5, 0.5, new THREE.MeshStandardMaterial({ map: clT, transparent: true, roughness: 0.4 }), 5.3, 2.4, -6.98);
  R.hands = []; for (const [L, w] of [[0.15, 0.025], [0.2, 0.016]]) { const h = new THREE.Mesh(new THREE.PlaneGeometry(w, L), M({ color: '#241726' })); h.geometry.translate(0, L / 2, 0); h.position.set(5.3, 2.4, -6.97); S.add(h); R.hands.push(h); }
  // chalkboard menu
  const mT = tex(512, 640, (g, w, h) => { g.fillStyle = '#26302a'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 10, 0.25); g.fillStyle = '#f4ecd8'; g.textAlign = 'center'; g.font = '900 62px MB'; g.fillText('MENU', w / 2, 90);
    g.font = '900 34px MB'; g.textAlign = 'left'; [['SPAGHETTI', '12'], ['LASAGNA', '14'], ['RAVIOLI', '13'], ['TIRAMISU', '7']].forEach(([a, b], i) => { g.fillText(a, 50, 200 + i * 95); g.textAlign = 'right'; g.fillText(b, w - 50, 200 + i * 95); g.textAlign = 'left'; });
    g.strokeStyle = '#f4ecd8'; g.lineWidth = 4; g.setLineDash([12, 10]); g.strokeRect(24, 24, w - 48, h - 48); });
  const mb = box(1.0, 1.25, 0.05, M({ color: '#5a3018' }), -5.6, 2.15, -6.97); plane(0.9, 1.15, M({ map: mT, roughness: 0.95 }), -5.6, 2.15, -6.94);
  // shelf of wine bottles behind the counter
  box(5.0, 0.05, 0.3, M({ color: '#5a3018', roughness: 0.5 }), 3.5, 1.65, -6.85);
  const btlM = [M({ color: '#1f4a2a', roughness: 0.15, metalness: 0.2 }), M({ color: '#4a1420', roughness: 0.15, metalness: 0.2 }), M({ color: '#2a3a1a', roughness: 0.15 })];
  const bottle = (x, y, z, k, par = S) => { const b = lathe([[0, 0], [0.045, 0], [0.047, 0.02], [0.047, 0.2], [0.035, 0.24], [0.016, 0.27], [0.016, 0.33], [0.019, 0.335], [0, 0.34]], btlM[k % 3], x, y, z, par, 16); return b; };
  for (let i = 0; i < 9; i++) { if (i === 4) continue; bottle(1.3 + i * 0.5 + (prand() - 0.5) * 0.1, 1.675, -6.85, i); }

  // ---------- windows on the left wall: night street outside (painted, emissive)
  const nightT = tex(1024, 768, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#0e1430'); s.addColorStop(0.55, '#24305e'); s.addColorStop(1, '#3a3050'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) { const bx = i * 150 - 20 + prand() * 30, bw = 120 + prand() * 50, bh = 280 + prand() * 260; g.fillStyle = ['#1a1a34', '#22203c', '#1c2440'][i % 3]; g.fillRect(bx, h - bh - 120, bw, bh + 120);
      for (let y = h - bh - 90; y < h - 160; y += 46) for (let x = bx + 14; x < bx + bw - 20; x += 34) if (prand() < 0.45) { g.fillStyle = prand() < 0.7 ? '#ffcf7a' : '#8ad0ff'; g.globalAlpha = 0.7 + prand() * 0.3; g.fillRect(x, y, 18, 26); g.globalAlpha = 1; } }
    g.fillStyle = '#2a2430'; g.fillRect(0, h - 120, w, 120); for (const x of [180, 620]) { g.fillStyle = '#121018'; g.fillRect(x, h - 420, 10, 300); const gl = g.createRadialGradient(x + 5, h - 425, 2, x + 5, h - 425, 110); gl.addColorStop(0, 'rgba(255,220,150,1)'); gl.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gl; g.fillRect(x - 110, h - 535, 230, 230); }
    for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(prand() * w, prand() * h * 0.35, 2, 2); } });
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(14, 6), new THREE.MeshBasicMaterial({ map: nightT, color: new THREE.Color(1.15, 1.15, 1.25), toneMapped: false })); outside.position.set(-10.6, 2.0, -0.5); outside.rotation.y = Math.PI / 2; S.add(outside);
  // cut window holes by building the left wall from pieces instead (hide LW)
  LW.visible = false; const wz = [-4.6, -0.6, 3.4], ww = 1.9, wy0 = 1.05, wy1 = 3.0;
  const segs = [[-7, wz[0] - ww / 2]]; for (let i = 0; i < wz.length - 1; i++) segs.push([wz[i] + ww / 2, wz[i + 1] - ww / 2]); segs.push([wz[wz.length - 1] + ww / 2, 6]);
  for (const [a, b] of segs) box(0.3, 3.8, b - a, plaster, -9.15, 1.9, (a + b) / 2);
  const frM = M({ color: '#3a2616', roughness: 0.5 });
  for (const z of wz) { box(0.3, wy0, ww, plaster, -9.15, wy0 / 2, z); box(0.3, 3.8 - wy1, ww, plaster, -9.15, (wy1 + 3.8) / 2, z);
    for (const dz of [-ww / 2, 0, ww / 2]) box(0.12, wy1 - wy0, 0.07, frM, -9.0, (wy0 + wy1) / 2, z + dz); for (const y of [wy0, (wy0 + wy1) / 2 + 0.2, wy1]) box(0.12, 0.07, ww, frM, -9.0, y, z);
    box(0.32, 0.06, ww + 0.2, M({ color: '#5a3a22', roughness: 0.5 }), -8.9, wy0 - 0.02, z);
    // half cafe curtain
    const cT = tex(256, 128, (g, w, h) => { g.fillStyle = '#f2e6d0'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,60,50,0.85)'; for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) if (((x + y) / 32) % 2 === 0) g.fillRect(x, y, 32, 32); noiseLayer(g, w, h, 8, 0.1); }, 3, 1);
    const cur = new THREE.Mesh(new THREE.PlaneGeometry(ww, 0.62, 24, 1), M({ map: cT, side: THREE.DoubleSide, roughness: 0.9 })); const p = cur.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 18) * 0.025); cur.geometry.computeVertexNormals();
    cur.position.set(-8.92, wy0 + 0.33, z); cur.rotation.y = Math.PI / 2; cur.castShadow = true; S.add(cur); box(0.02, 0.02, ww, M({ color: '#c8a050', metalness: 0.8, roughness: 0.3 }), -8.9, wy0 + 0.65, z); }
  // ---------- right wall: wine rack + framed paintings + plant
  const frame = (x, y, z, w, h, ry, draw) => { const t = tex(512, Math.round(512 * h / w), draw); const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = ry; S.add(G);
    box(w + 0.1, h + 0.1, 0.05, M({ color: '#c8963a', metalness: 0.6, roughness: 0.35 }), 0, 0, 0, G); plane(w, h, M({ map: t, roughness: 0.85 }), 0, 0, 0.03, 0, G); return G; };
  const land = (sky, hill, sea) => (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, sky[0]); s.addColorStop(1, sky[1]); g.fillStyle = s; g.fillRect(0, 0, w, h); if (sea) { g.fillStyle = sea; g.fillRect(0, h * 0.62, w, h); }
    g.fillStyle = hill; g.beginPath(); g.moveTo(0, h * 0.7); for (let x = 0; x <= w; x += 32) g.lineTo(x, h * (0.55 + 0.1 * Math.sin(x / 70) + (sea ? 0.08 : 0))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
    for (let i = 0; i < 6; i++) { const x = 40 + prand() * (w - 80), y = h * 0.5 + prand() * 30; g.fillStyle = '#2a4a1a'; g.beginPath(); g.ellipse(x, y - 40, 10, 44, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { const x = 60 + i * 90, y = h * 0.62; g.fillStyle = ['#f2d8a8', '#e8b080', '#f6e4c0'][i % 3]; g.fillRect(x, y - 40, 50, 44); g.fillStyle = '#b8502a'; g.beginPath(); g.moveTo(x - 6, y - 40); g.lineTo(x + 25, y - 64); g.lineTo(x + 56, y - 40); g.fill(); }
    noiseLayer(g, w, h, 12, 0.2); };
  frame(8.98, 2.25, -4.2, 1.2, 0.9, -Math.PI / 2, land(['#f2b870', '#fce2b0'], '#7a9a48'));
  frame(8.98, 2.2, 3.0, 1.0, 1.25, -Math.PI / 2, land(['#7ab0e0', '#d8ecf8'], '#5a8a3a', '#3a7ab0'));
  frame(-6.2, 2.35, 5.98, 1.1, 0.8, Math.PI, land(['#e88a5a', '#f8d09a'], '#6a7a3a'));
  // wine rack on the right wall
  const rack = new THREE.Group(); rack.position.set(8.75, 0, -0.6); rack.rotation.y = -Math.PI / 2; S.add(rack);
  const rW = M({ color: '#5a3018', roughness: 0.6 }); for (let i = 0; i <= 5; i++) box(0.04, 2.2, 0.36, rW, -0.9 + i * 0.36, 1.1, 0, rack); for (let j = 0; j <= 6; j++) box(1.84, 0.03, 0.36, rW, 0, 0.1 + j * 0.34, 0, rack);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if (prand() < 0.8) { const b = bottle(0, 0, 0, i + j, rack); b.rotation.x = Math.PI / 2; b.position.set(-0.72 + i * 0.36, 0.28 + j * 0.34, 0.16); }
  const plant = (x, z, s = 1) => { cyl(0.22 * s, 0.17 * s, 0.4 * s, M({ color: '#b8603a', roughness: 0.7 }), x, 0.2 * s, z); const lm = M({ color: '#3a7a2a', roughness: 0.6, side: THREE.DoubleSide });
    for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.2 * s, 10, 8), lm); l.scale.set(0.35, 1.3, 0.12); const a = i / 14 * 6.28; l.position.set(x + Math.cos(a) * 0.14 * s, 0.6 * s + prand() * 0.3 * s, z + Math.sin(a) * 0.14 * s); l.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); l.castShadow = true; S.add(l); } };
  plant(8.4, -6.3, 1.3); plant(-8.4, -6.4, 1.2); plant(8.3, 5.5, 1.2); plant(0.6, -6.5, 1.0);
  // coat stand + front door hints
  box(1.3, 2.4, 0.08, doorM, 2.0, 1.2, 6.0); box(0.06, 0.2, 0.06, M({ color: '#d8b040', metalness: 0.9, roughness: 0.25 }), 1.5, 1.1, 5.94);

  // ---------- string lights along the beams + pendant lamps
  const bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.4, 1.3), toneMapped: false });
  const bulbG = new THREE.SphereGeometry(0.035, 10, 8);
  for (let x = -8; x <= 8; x += 2.3) { const N = 22; const I = new THREE.InstancedMesh(bulbG, bulbM, N); const dm = new THREE.Object3D();
    for (let i = 0; i < N; i++) { const z = -6.8 + i * 12.4 / (N - 1); dm.position.set(x + 0.18, 3.44 - Math.sin(((i % 5) / 5) * Math.PI) * 0.12, z); dm.updateMatrix(); I.setMatrixAt(i, dm.matrix); } S.add(I); }
  const shadeM = M({ color: '#1f3a2a', roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide });
  R.pendants = [];
  const pendant = (x, z) => { cyl(0.006, 0.006, 1.4, M({ color: '#111' }), x, 3.1, z, 6); const sh = lathe([[0.02, 0.3], [0.06, 0.28], [0.12, 0.18], [0.26, 0.02], [0.27, 0]], shadeM, x, 2.12, z); sh.castShadow = false;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), bulbM); b.position.set(x, 2.15, z); S.add(b); R.pendants.push([x, 2.1, z]); };
  // ---------- tables, chairs, place settings
  const clothT = tex(512, 512, (g, w, h) => { g.fillStyle = '#fbf4e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(196,42,42,0.88)'; const c = 64; for (let x = 0; x < w; x += c) g.fillRect(x, 0, c / 2, h); g.globalAlpha = 0.6; for (let y = 0; y < h; y += c) g.fillRect(0, y, w, c / 2); g.globalAlpha = 1; noiseLayer(g, w, h, 6, 0.12); }, 2, 2);
  const clothM = M({ map: clothT, roughness: 0.92, side: THREE.DoubleSide });
  const plateM = M({ color: '#fbfbf6', roughness: 0.25 }), pastaM = M({ color: '#f2c86a', roughness: 0.7 }), sauceM = M({ color: '#c8341e', roughness: 0.45 }), glassW = new THREE.MeshStandardMaterial({ color: '#f0f8ff', transparent: true, opacity: 0.35, roughness: 0.05, envMapIntensity: 2 }), wineM = M({ color: '#6a0e1e', roughness: 0.2 });
  const chairM = M({ map: rep(tableD, 0.5, 0.5), color: '#8a4a24', roughness: 0.5 });
  const pastaG = (() => { const g = new THREE.TorusKnotGeometry(0.055, 0.012, 64, 6, 3, 7); g.scale(1, 0.45, 1); return g; })();
  const chocG = new RoundedBoxGeometry(0.06, 0.018, 0.035, 2, 0.006); const goldM = M({ color: '#f2c040', metalness: 0.95, roughness: 0.28 }), bandM = M({ color: '#6a2a1a', roughness: 0.6 });
  const chair = (x, z, ry) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; S.add(G); rbox(0.44, 0.05, 0.42, 0.01, chairM, 0, 0.46, 0, G);
    for (const [a, b] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) box(0.04, 0.46, 0.04, chairM, a, 0.23, b, G); for (const a of [-0.19, 0.19]) box(0.04, 0.5, 0.04, chairM, a, 0.72, -0.19, G); box(0.42, 0.12, 0.03, chairM, 0, 0.88, -0.19, G); box(0.42, 0.05, 0.03, chairM, 0, 0.66, -0.19, G); return G; };
  const candleBottle = (x, z) => { const G = new THREE.Group(); G.position.set(x, 0.78, z); S.add(G);
    lathe([[0, 0], [0.06, 0.0], [0.07, 0.04], [0.065, 0.12], [0.03, 0.2], [0.018, 0.25], [0.02, 0.27], [0, 0.27]], M({ color: '#2a5a2a', roughness: 0.15, metalness: 0.2 }), 0, 0, 0, G, 16);
    const strawT = tex(64, 64, (g) => { g.fillStyle = '#d8b060'; g.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 4) { g.fillStyle = 'rgba(120,80,20,0.5)'; g.fillRect(i, 0, 1.5, 64); } }, 4, 1); cyl(0.074, 0.066, 0.12, M({ map: strawT, roughness: 0.9 }), 0, 0.06, 0, 16, G);
    const wax = cyl(0.016, 0.018, 0.13, M({ color: '#fbf2e0', roughness: 0.6, emissive: '#ff9a40', emissiveIntensity: 0.15 }), 0, 0.33, 0, 12, G);
    const drip = cyl(0.028, 0.02, 0.03, M({ color: '#f2e2c8' }), 0, 0.27, 0, 12, G);
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.6, 0.9), toneMapped: false })); flame.scale.set(1, 2.2, 1); flame.position.set(0, 0.425, 0); G.add(flame);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), new THREE.MeshBasicMaterial({ map: tex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,200,110,0.9)'); r.addColorStop(0.3, 'rgba(255,160,60,0.35)'); r.addColorStop(1, 'rgba(255,140,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); halo.position.set(0, 0.43, 0); G.add(halo);
    R.flames.push({ flame, halo, x, z }); };
  const table = (key, x, z) => { const G = new THREE.Group(); G.position.set(x, 0, z); S.add(G);
    rbox(1.0, 0.05, 1.0, 0.01, M({ map: rep(tableD, 1, 1), color: '#9a5a30' }), 0, 0.74, 0, G); box(0.08, 0.72, 0.08, M({ color: '#2a1a12' }), 0, 0.36, 0, G); box(0.5, 0.04, 0.5, M({ color: '#2a1a12' }), 0, 0.02, 0, G);
    // cloth: top + four draped sides with a gentle wave
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.16), clothM); top.rotation.x = -Math.PI / 2; top.position.y = 0.775; top.receiveShadow = true; G.add(top);
    for (let k = 0; k < 4; k++) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 0.3, 24, 4), clothM); const p = sk.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i); p.setZ(i, Math.sin(p.getX(i) * 16 + k) * 0.018 * (0.15 - yy) / 0.3 + (0.15 - yy) * 0.08); } sk.geometry.computeVertexNormals();
      const a = k * Math.PI / 2; sk.position.set(Math.sin(a) * 0.58, 0.625, Math.cos(a) * 0.58); sk.rotation.y = a; sk.castShadow = sk.receiveShadow = true; G.add(sk); }
    candleBottle(x, z); pendant(x, z);
    // seats: two behind (facing camera, +z), one each side
    const seats = [[-0.24, -0.62, 0], [0.24, -0.62, 0], [-0.68, 0.05, Math.PI / 2], [0.68, 0.05, -Math.PI / 2]];
    for (const [sx, sz, ry] of seats.slice(0, 2)) chair(x + sx, z + sz - 0.05, ry);
    const settings = [[-0.24, -0.22], [0.24, -0.22]], chocs = [];
    settings.forEach(([px, pz], i) => { const P = new THREE.Group(); P.position.set(px, 0.78, pz); G.add(P);
      lathe([[0, 0], [0.1, 0], [0.115, 0.012], [0.13, 0.018], [0, 0.012]], plateM, 0, 0, 0, P, 28);
      if (true) { const pa = new THREE.Mesh(pastaG, pastaM); pa.position.y = 0.035; pa.rotation.y = i; pa.castShadow = true; P.add(pa); const sa = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), sauceM); sa.scale.y = 0.5; sa.position.y = 0.05; P.add(sa); }
      const gl = lathe([[0, 0], [0.028, 0], [0.004, 0.01], [0.004, 0.07], [0.03, 0.09], [0.035, 0.14], [0.034, 0.15]], glassW, 0.12 * (px > 0 ? 1 : -1), 0, -0.1, P, 16); gl.castShadow = false;
      const wn = lathe([[0, 0.08], [0.028, 0.09], [0.031, 0.115], [0, 0.115]], wineM, 0.12 * (px > 0 ? 1 : -1), 0, -0.1, P, 16);
      for (let c = 0; c < 4; c++) { const cg = new THREE.Group(); const m1 = new THREE.Mesh(chocG, goldM); const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.019, 0.036), bandM); cg.add(m1, m2); m1.castShadow = true; cg.position.set(-0.07 + c * 0.048, 0.012, 0.1 + (c % 2) * 0.02); cg.rotation.y = (c - 1.5) * 0.35; cg.visible = false; P.add(cg); chocs.push({ seat: i, n: c, g: cg }); } });
    R.choc[key] = chocs; R.tables[key] = G; };
  for (const [k, [x, z]] of Object.entries(TABLES)) table(k, x, z);
  // set number of chocolates shown per seat at a table
  R.setChoc = (key, perSeat, seatsN = 2) => { for (const c of R.choc[key] || []) c.g.visible = c.seat < seatsN && c.n < perSeat; };
  // fancy gift boxes (used when he goes fancy)
  R.fancy = []; for (const k of ['r1', 'r3']) { const [x, z] = TABLES[k]; for (const dx of [-0.24, 0.24]) { const b = new THREE.Group(); b.position.set(x + dx, 0.79, z - 0.05); S.add(b); const bb = rbox(0.14, 0.07, 0.1, 0.01, M({ color: '#c42a3a', roughness: 0.4 }), 0, 0.035, 0, b); const rb = box(0.025, 0.075, 0.105, M({ color: '#f2c84a', metalness: 0.7, roughness: 0.3 }), 0, 0.036, 0, b); const rb2 = box(0.145, 0.075, 0.025, M({ color: '#f2c84a', metalness: 0.7, roughness: 0.3 }), 0, 0.036, 0, b); b.visible = false; R.fancy.push(b); } }
  // check folders on tables
  R.checks = {}; for (const k of Object.keys(TABLES)) { const [x, z] = TABLES[k]; const c = box(0.12, 0.012, 0.2, M({ color: '#1e1a20', roughness: 0.5 }), x + 0.05, 0.79, z + 0.3); c.rotation.y = 0.3; c.visible = false; R.checks[k] = c; }
  // the tip-line slip (hero insert): a receipt on a little tray, with a hand-written number drawn progressively
  const slipC = document.createElement('canvas'); slipC.width = 512; slipC.height = 768; const slipT = new THREE.CanvasTexture(slipC); slipT.colorSpace = THREE.SRGBColorSpace; slipT.anisotropy = 8;
  R.setSlip = (p) => { const g = slipC.getContext('2d'); g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, 512, 768); g.fillStyle = '#3a3640'; g.font = '900 44px MB'; g.textAlign = 'center'; g.fillText('TRATTORIA', 256, 80); g.font = '700 30px monospace'; g.textAlign = 'left';
    [['SPAGHETTI', '12.00'], ['LASAGNA', '14.00'], ['TIRAMISU', '7.00']].forEach(([a, b], i) => { g.fillText(a, 50, 180 + i * 56); g.textAlign = 'right'; g.fillText(b, 462, 180 + i * 56); g.textAlign = 'left'; });
    g.fillRect(50, 360, 412, 3); g.font = '900 34px monospace'; g.fillText('TOTAL', 50, 420); g.textAlign = 'right'; g.fillText('33.00', 462, 420); g.textAlign = 'left'; g.fillText('TIP', 50, 540); g.fillRect(170, 548, 292, 4);
    if (p > 0) { g.save(); g.beginPath(); g.rect(170, 460, 292 * Math.min(1, p * 1.2), 110); g.clip(); g.fillStyle = '#1e3aa0'; g.font = 'italic 900 86px MB'; g.fillText('$8', 220, 540); g.restore(); }
    if (p > 0.85) { g.strokeStyle = '#1e3aa0'; g.lineWidth = 7; g.beginPath(); g.ellipse(270, 512, 110, 60, -0.1, 0, Math.PI * 2 * Math.min(1, (p - 0.85) / 0.15)); g.stroke(); }
    slipT.needsUpdate = true; };
  R.setSlip(0);
  R.slip = new THREE.Group(); S.add(R.slip); box(0.26, 0.012, 0.36, M({ color: '#1e1a20', roughness: 0.5 }), 0, 0, 0, R.slip); const sl = plane(0.2, 0.3, M({ map: slipT, roughness: 0.95, color: '#aaa296' }), 0, 0.008, 0, 0, R.slip); sl.rotation.x = -Math.PI / 2;
  R.slip.position.set(-4.2 + 0.05, 0.79, 1.2 + 0.28); R.slip.rotation.y = 0.12; R.slip.visible = false;
  // a lab notebook observer's corner table (scientists line)
  return R;
}
