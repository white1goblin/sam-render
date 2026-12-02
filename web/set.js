// The Door Swap v2 — autumn campus walkway with real PBR textures (Poly Haven, CC0), leaf-card trees, 3D foreground detail.
// Sidewalk runs along x (z -1.3..1.3). Brick hall behind (z -8.2), stone hall in front (z +10.5).
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/ex/geometries/RoundedBoxGeometry.js';
import { tex, noiseLayer, prand, pseed } from './paint.js';

const TL = new THREE.TextureLoader();
const load = (p, srgb) => TL.loadAsync(p).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
async function pbrSet(id) { const [map, normalMap, roughnessMap] = await Promise.all([load(`tex/${id}_diff.jpg`, true), load(`tex/${id}_nor.jpg`), load(`tex/${id}_rough.jpg`)]); return { map, normalMap, roughnessMap }; }

export async function buildSet(S) {
  pseed(9191);
  const T = {}; for (const id of ['red_brick_03', 'concrete_pavement', 'aerial_grass_rock', 'castle_brick_07', 'forest_leaves_02', 'bark_brown_02', 'brown_planks_03', 'gravel_concrete_03']) T[id] = await pbrSet(id);
  // a material from a texture set with its own repeat (textures are cloned so each surface keeps its own tiling)
  const pbr = (id, rx, ry, o = {}) => { const s = T[id], m = {}; for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = s[k].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; m[k] = t; }
    return new THREE.MeshStandardMaterial({ ...m, normalScale: new THREE.Vector2(1.2, 1.2), roughness: 1, metalness: 0, ...o }); };
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
  const add = (m, x, y, z, par = S) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par = S) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, par);
  const rbox = (w, h, d, r, mat, x, y, z, par = S) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat), x, y, z, par);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 16, par = S) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), x, y, z, par);
  const plane = (w, h, mat, x, y, z, ry = 0, par = S) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(x, y, z); p.rotation.y = ry; p.receiveShadow = true; par.add(p); return p; };
  const rock = (r, mat, det = 1) => { const g = new THREE.IcosahedronGeometry(r, det); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.75 + prand() * 0.5; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.7, p.getZ(i) * k); } g.computeVertexNormals(); return g; };
  const R = {};

  // ---------- sky dome (painted gradient + soft clouds), far enough that the ground meets it under fog
  const skyT = tex(1024, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#2c78de'); s.addColorStop(0.4, '#6eb0f4'); s.addColorStop(0.6, '#cfe6fb'); s.addColorStop(1, '#e8f2fb'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 0; i++) { const x = prand() * w, y = 70 + prand() * 170, sc = 0.6 + prand() * 0.9; for (let k = 0; k < 6; k++) { const gr = g.createRadialGradient(x + k * 26 * sc, y - (k % 2) * 12 * sc, 2, x + k * 26 * sc, y - (k % 2) * 12 * sc, 46 * sc); gr.addColorStop(0, 'rgba(255,250,240,0.95)'); gr.addColorStop(0.7, 'rgba(255,236,214,0.7)'); gr.addColorStop(1, 'rgba(255,230,210,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x + k * 26 * sc, y - (k % 2) * 12 * sc, 46 * sc, 30 * sc, 0, 0, 7); g.fill(); } }
    noiseLayer(g, w, h, 40, 0.06); });
  skyT.wrapS = THREE.RepeatWrapping; skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(140, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, color: new THREE.Color(1.1, 1.06, 1.02) })); sky.position.y = -6; S.add(sky);
  // ---------- ground: lawn, sidewalk slabs, curbs, leaf litter patches
  const lawnM = pbr('aerial_grass_rock', 84, 84, { color: new THREE.Color('#9edc58') });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), lawnM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  const walkM = pbr('concrete_pavement', 22, 1.1, { color: new THREE.Color('#f4e6d2') });
  const walk = new THREE.Mesh(new THREE.BoxGeometry(52, 0.05, 2.6), walkM); walk.position.y = 0.02; walk.receiveShadow = true; S.add(walk);
  const curbM = pbr('gravel_concrete_03', 40, 0.2, { color: new THREE.Color('#efe3d0') });
  for (const z of [-1.36, 1.36]) { const c = box(52, 0.1, 0.14, curbM, 0, 0.05, z); }
  const cross = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 31.1), pbr('concrete_pavement', 1, 13.8, { color: new THREE.Color('#f4e6d2') })); cross.position.set(-3.6, 0.018, -16.85); cross.receiveShadow = true; S.add(cross);
  // leaf-litter decals under the trees (forest_leaves texture with a soft round alpha)
  const blobA = tex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 30, 128, 128, 128); gr.addColorStop(0, '#fff'); gr.addColorStop(0.6, '#bbb'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); noiseLayer(g, 256, 256, 16, 0.5); });
  blobA.colorSpace = THREE.NoColorSpace;
  const litterM = pbr('forest_leaves_02', 2, 2, { color: new THREE.Color('#b8d888'), opacity: 0.6, alphaMap: blobA, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  litterM.alphaMap.repeat.set(1, 1);

  // ---------- fallen leaves: realistic painted maple/oak leaves, instanced, slightly cupped
  const leafAtlas = tex(512, 512, (g) => { g.clearRect(0, 0, 512, 512);
    const cols = [['#e0661c', '#ffb042', '#8a2a0c'], ['#f2b21e', '#ffe27a', '#a86a10'], ['#c0301a', '#f06a3a', '#5a1208'], ['#a85a1c', '#e09a4a', '#4a2008']];
    const maple = (g2, s) => { g2.beginPath(); const pts = [[0, -1], [0.18, -0.55], [0.55, -0.72], [0.42, -0.32], [0.95, -0.22], [0.6, 0.08], [0.72, 0.42], [0.25, 0.3], [0.08, 0.75], [0, 0.6], [-0.08, 0.75], [-0.25, 0.3], [-0.72, 0.42], [-0.6, 0.08], [-0.95, -0.22], [-0.42, -0.32], [-0.55, -0.72], [-0.18, -0.55]];
      pts.forEach(([x, y], i) => i ? g2.lineTo(x * s, y * s) : g2.moveTo(x * s, y * s)); g2.closePath(); };
    for (let i = 0; i < 4; i++) { const cx = 128 + (i % 2) * 256, cy = 128 + Math.floor(i / 2) * 256, [a, b, d] = cols[i]; g.save(); g.translate(cx, cy);
      const gr = g.createRadialGradient(-20, -20, 10, 0, 0, 120); gr.addColorStop(0, b); gr.addColorStop(0.6, a); gr.addColorStop(1, d); g.fillStyle = gr; maple(g, 112); g.fill();
      g.save(); maple(g, 112); g.clip(); for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(${prand() < 0.5 ? '60,20,5' : '255,230,160'},${0.08 + prand() * 0.12})`; g.beginPath(); g.arc((prand() - 0.5) * 220, (prand() - 0.5) * 220, 2 + prand() * 8, 0, 7); g.fill(); } g.restore();
      g.strokeStyle = 'rgba(70,25,5,0.6)'; g.lineWidth = 3; for (const [x, y] of [[0, -100], [0.5, -0.36], [0.85, -0.2], [0.6, 0.38], [-0.6, 0.38], [-0.85, -0.2], [-0.5, -0.36]].map(([x, y], j) => j ? [x * 112, y * 112] : [x, y])) { g.beginPath(); g.moveTo(0, 60); g.lineTo(x, y); g.stroke(); }
      g.lineWidth = 5; g.beginPath(); g.moveTo(0, 60); g.lineTo(0, 105); g.stroke(); g.restore(); } });
  const leafGeo = new THREE.PlaneGeometry(0.16, 0.16, 2, 2); { const p = leafGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (p.getX(i) ** 2 + p.getY(i) ** 2) * 2.5); leafGeo.computeVertexNormals(); }
  const mkLeafSet = (q) => { const g = leafGeo.clone(); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5 + (q % 2) * 0.5, uv.getY(i) * 0.5 + (1 - Math.floor(q / 2)) * 0.5); return g; };
  const leafMat = new THREE.MeshStandardMaterial({ map: leafAtlas, alphaTest: 0.5, roughness: 0.75, side: THREE.DoubleSide });
  const dm = new THREE.Object3D();
  for (let q = 0; q < 4; q++) { const NL = 110, L = new THREE.InstancedMesh(mkLeafSet(q), leafMat, NL);
    for (let i = 0; i < NL; i++) { let x = (prand() - 0.5) * 22, z = (prand() - 0.5) * 12; if (Math.abs(z) < 1.3 && prand() < 0.55) z = (z < 0 ? -1 : 1) * (1.3 + prand() * 1.2);
      dm.position.set(x, Math.abs(z) < 1.3 ? 0.05 : 0.012, z); dm.rotation.set(-Math.PI / 2 + (prand() - 0.5) * 0.5, (prand() - 0.5) * 0.4, prand() * 6.28); dm.scale.setScalar(0.7 + prand() * 0.8); dm.updateMatrix(); L.setMatrixAt(i, dm.matrix); }
    L.castShadow = true; L.receiveShadow = true; S.add(L); }
  // pebbles along the curbs and lawn edge (Rick-style chunky stones)
  const pebM = [pbr('gravel_concrete_03', 0.3, 0.3, { color: new THREE.Color('#d8c8b0') }), pbr('castle_brick_07', 0.15, 0.15, { color: new THREE.Color('#e0b8a0') })];
  const pebG = [rock(0.05), rock(0.035), rock(0.07)];
  for (let k = 0; k < 6; k++) { const NP = 160, P = new THREE.InstancedMesh(pebG[k % 3], pebM[k % 2], NP);
    for (let i = 0; i < NP; i++) { const side = prand() < 0.5 ? -1 : 1; dm.position.set((prand() - 0.5) * 24, 0.02, side * (1.45 + prand() * prand() * 1.6)); dm.rotation.set(prand() * 3, prand() * 3, prand() * 3); dm.scale.setScalar(0.6 + prand() * 0.9); dm.updateMatrix(); P.setMatrixAt(i, dm.matrix); }
    P.castShadow = P.receiveShadow = true; S.add(P); }
  // grass tufts: alpha blade cards along the lawn edges (foreground detail for low cameras)
  const bladeT = tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const x = 20 + prand() * 216, h = 120 + prand() * 130, bend = (prand() - 0.5) * 70, w = 4 + prand() * 6;
      const gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, '#2a5a14'); gr.addColorStop(0.6, prand() < 0.15 ? '#a8b040' : '#58a02a'); gr.addColorStop(1, prand() < 0.2 ? '#d0d870' : '#9ad04a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x + bend * 0.4, 256 - h * 0.6, x + bend, 256 - h); g.quadraticCurveTo(x + bend * 0.4 + w * 0.3, 256 - h * 0.6, x + w, 256); g.closePath(); g.fill(); } });
  const bladeM = new THREE.MeshStandardMaterial({ map: bladeT, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: new THREE.Color('#d8ff90') });
  R.wind = { value: 0 };
  bladeM.onBeforeCompile = (sh) => { sh.uniforms.uWind = R.wind; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45; float k = max(position.y, 0.0) / 0.3; transformed.x += (sin(uWind * 2.2 + ph) * 0.05 + sin(uWind * 5.1 + ph * 2.3) * 0.015) * k * k;'); };
  const tuftG = new THREE.PlaneGeometry(0.34, 0.3); tuftG.translate(0, 0.15, 0);
  const NT = 11000, tufts = new THREE.InstancedMesh(tuftG, bladeM, NT);
  for (let i = 0; i < NT; i++) { const side = prand() < 0.5 ? -1 : 1; dm.position.set((prand() - 0.5) * 34, 0, side * (1.5 + Math.pow(prand(), 1.4) * 9)); if (side < 0 && Math.abs(dm.position.x + 3.6) < 1.25) dm.position.x += (dm.position.x < -3.6 ? -1.3 : 1.3); dm.rotation.set(0, prand() * 3.14, 0); dm.scale.set(0.7 + prand() * 0.8, 0.6 + prand() * 0.9, 1); dm.updateMatrix(); tufts.setMatrixAt(i, dm.matrix); }
  tufts.castShadow = true; tufts.receiveShadow = true; S.add(tufts);

  // ---------- brick hall (behind): real brick, stone trims, deep window reveals, slate roof
  const stoneM = pbr('concrete_pavement', 1, 1, { color: new THREE.Color('#fff2dc') });
  const stoneTrim = (w, h, d, x, y, z, par) => { const m = pbr('concrete_pavement', Math.max(1, w / 1.2), Math.max(0.3, h / 1.2), { color: new THREE.Color('#fff0d8') }); return box(w, h, d, m, x, y, z, par); };
  const glassM = new THREE.MeshStandardMaterial({ color: '#3a5a80', metalness: 0.9, roughness: 0.08, envMapIntensity: 1.6 });
  const frameM = M({ color: '#f1e6d2', roughness: 0.5 });
  const hall = (z, ry, len, hgt, brickId, rx, ry2, nWin, tint) => { const G = new THREE.Group(); G.position.set(0, 0, z); G.rotation.y = ry; S.add(G);
    const brick = pbr(brickId, rx, ry2, { color: new THREE.Color(tint) });
    box(len, hgt, 1.2, brick, 0, hgt / 2, 0, G); stoneTrim(len + 0.3, 0.55, 1.4, 0, 0.27, 0.05, G); stoneTrim(len + 0.5, 0.4, 1.55, 0, hgt + 0.1, 0.06, G); stoneTrim(len + 0.2, 0.2, 1.35, 0, hgt * 0.52, 0.04, G);
    const roof = box(len + 0.6, 0.25, 3.4, M({ color: '#4a5068', roughness: 0.55, metalness: 0.2 }), 0, hgt + 1.05, -0.6, G); roof.rotation.x = 0.55;
    for (let i = 0; i < nWin; i++) { const x = -len / 2 + (i + 0.5) * len / nWin; for (const [y0, hh] of [[1.15, 2.4], [hgt * 0.52 + 0.55, 2.5]]) {
        box(1.0, hh, 0.05, glassM, x, y0 + hh / 2, 0.52, G); // glass set back in the reveal
        for (const dx of [-0.25, 0.25]) box(0.05, hh, 0.06, frameM, x + dx, y0 + hh / 2, 0.55, G); for (let yy = y0 + 0.6; yy < y0 + hh; yy += 0.6) box(1.0, 0.05, 0.06, frameM, x, yy, 0.55, G);
        stoneTrim(1.4, 0.16, 0.32, x, y0 - 0.05, 0.68, G); stoneTrim(1.3, 0.28, 0.2, x, y0 + hh + 0.12, 0.66, G); }
      if (i < nWin - 1) box(0.42, hgt, 0.24, brick, x + len / nWin / 2, hgt / 2, 0.7, G); }
    return G; };
  hall(-34, 0, 34, 7.5, 'red_brick_03', 9, 2.6, 9, '#ffe2d0');
  for (let i = 0; i < 4; i++) stoneTrim(3.4 - i * 0.2, 0.17, 0.5, -3.6, 0.085 + i * 0.17, -32.45 - i * 0.36);
  for (const x of [-4.9, -2.3]) { const c = cyl(0.22, 0.25, 4.2, pbr('concrete_pavement', 1, 3, { color: new THREE.Color('#fff2dc') }), x, 2.7, -33.15, 24); stoneTrim(0.6, 0.25, 0.6, x, 0.72, -33.15); stoneTrim(0.6, 0.2, 0.6, x, 4.9, -33.15); }
  stoneTrim(3.4, 0.6, 0.9, -3.6, 5.2, -33.15);
  box(1.6, 2.6, 0.08, pbr('brown_planks_03', 1, 1.6, { color: new THREE.Color('#9a5a30') }), -3.6, 1.95, -33.38);
  const plT = tex(1024, 160, (g) => { g.fillStyle = '#efe2c4'; g.fillRect(0, 0, 1024, 160); noiseLayer(g, 1024, 160, 20, 0.12); g.fillStyle = '#3a2a1a'; g.font = '900 92px MB, Arial'; g.textAlign = 'center'; g.fillText('HALL OF SCIENCE', 512, 118); });
  plane(3.2, 0.5, M({ map: plT, roughness: 0.6 }), -3.6, 5.2, -32.69);
  hall(40, Math.PI, 34, 7, 'castle_brick_07', 9, 2.4, 8, '#ffd8c8');
  // clock tower landmark
  const tw = new THREE.Group(); tw.position.set(11, 0, -44); tw.scale.setScalar(1.3); S.add(tw); box(2.6, 16, 2.6, pbr('castle_brick_07', 1.2, 7, { color: new THREE.Color('#ffd8c8') }), 0, 8, 0, tw); box(3.0, 0.5, 3.0, stoneM, 0, 16.2, 0, tw);
  const clT = tex(256, 256, (g) => { g.fillStyle = '#f6ecd2'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2a2a'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.lineWidth = 8; g.beginPath(); g.moveTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); } g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(180, 150); g.stroke(); });
  plane(1.8, 1.8, new THREE.MeshStandardMaterial({ map: clT, transparent: true, roughness: 0.4 }), 0, 13.5, 1.31, 0, tw);
  const spire = add(new THREE.Mesh(new THREE.ConeGeometry(1.9, 4.5, 4), M({ color: '#3f5a6a', roughness: 0.45, metalness: 0.3 })), 0, 18.6, 0, tw); spire.rotation.y = Math.PI / 4;

  // ---------- trees: textured trunks + branches, canopies of leaf-cluster cards (alpha), autumn palette
  const barkM = pbr('bark_brown_02', 1, 3, { color: new THREE.Color('#e8d0c0') });
  const clusterT = (pal) => tex(512, 512, (g) => { g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const a = prand() * 6.28, r = Math.sqrt(prand()) * 200, x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r * 0.85, s = 22 + prand() * 20, c = pal[Math.floor(prand() * pal.length)];
      g.save(); g.translate(x, y); g.rotate(prand() * 6.28); const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s); g.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s); g.fill(); g.strokeStyle = 'rgba(60,25,5,0.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -s * 0.8); g.lineTo(0, s * 0.9); g.stroke(); g.restore(); } });
  const PAL = [[['#2f6a1c', '#7cc23a'], ['#3d7a20', '#9ad448'], ['#24561a', '#5ea030']], [['#4a8020', '#a8d850'], ['#5a8a1c', '#c4e060'], ['#2f6a1c', '#7cc23a']], [['#2a5e1a', '#6ab836'], ['#386e1e', '#8cca42'], ['#6a8a1a', '#d0d860']], [['#3a7020', '#90cc44'], ['#24501a', '#58982c'], ['#4a8a22', '#b0dc58']]];
  const cardMats = PAL.map((p) => { const t = clusterT(p); return new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }); });
  const cardDepth = cardMats.map((m) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.5 }));
  const cardG = new THREE.PlaneGeometry(0.9, 0.9);
  const innerM = PAL.map((p) => M({ color: new THREE.Color(p[0][0]).multiplyScalar(0.55), roughness: 0.9 }));
  const tree = (x, z, s = 1, kind = 0) => { const T0 = cyl(0.12 * s, 0.22 * s, 3.4 * s, barkM, x, 1.7 * s, z, 12); T0.rotation.z = (prand() - 0.5) * 0.05;
    for (let b = 0; b < 4; b++) { const a = b / 4 * 6.28 + prand(), br = cyl(0.04 * s, 0.08 * s, 1.5 * s, barkM, x + Math.cos(a) * 0.4 * s, 3.2 * s, z + Math.sin(a) * 0.4 * s, 8); br.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); }
    const IN = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 * s, 2), innerM[kind]); IN.position.set(x, 4.1 * s, z); IN.scale.set(1.15, 0.9, 1.15); IN.castShadow = true; S.add(IN);
    const n = 260, I = new THREE.InstancedMesh(cardG, cardMats[kind], n);
    for (let i = 0; i < n; i++) { const u = prand() * 2 - 1, th = prand() * 6.28, rr = Math.sqrt(1 - u * u), k = 0.85 + prand() * 0.35;
      dm.position.set(x + rr * Math.cos(th) * 1.35 * s * k, 4.1 * s + u * 1.05 * s * k, z + rr * Math.sin(th) * 1.35 * s * k); dm.rotation.set(prand() * 6.28, prand() * 6.28, prand() * 6.28); dm.scale.setScalar(s * (0.8 + prand() * 0.6)); dm.updateMatrix(); I.setMatrixAt(i, dm.matrix); }
    I.castShadow = true; I.receiveShadow = true; I.customDepthMaterial = cardDepth[kind]; S.add(I);
    const lit = new THREE.Mesh(new THREE.CircleGeometry(2.1 * s, 32), litterM); lit.rotation.x = -Math.PI / 2; lit.position.set(x, 0.006, z); lit.receiveShadow = true; S.add(lit); };
  const TREES = [[-6.8, -3.2, 1.25, 0], [-1.4, -4.6, 1.1, 1], [3.6, -3.4, 1.3, 2], [8.4, -4.4, 1.2, 0], [12, -3.0, 1.15, 1], [-11, -4.0, 1.3, 2], [-4.6, 3.6, 1.25, 1], [1.8, 4.6, 1.3, 0], [6.6, 3.4, 1.2, 2], [-9.5, 4.2, 1.2, 0], [11, 4.4, 1.25, 1], [-14, 3.2, 1.1, 2]];
  for (const [x, z, s, k] of TREES) tree(x, z, s, k);
  // mid ring of trees (depth between the walk and the far halls)
  for (const [x, z, s, k] of [[-12, 10, 1.4, 3], [-5, 11.5, 1.5, 0], [3, 12.5, 1.45, 1], [10, 10.5, 1.5, 3], [17, 12, 1.4, 2], [-17, -9.5, 1.45, 0], [-8.5, -11, 1.5, 3], [0.5, -10.5, 1.55, 1], [7.5, -12, 1.45, 0], [15.5, -10, 1.5, 3], [-21, 3, 1.4, 1], [21, -3, 1.4, 0]]) tree(x, z, s, k);
  // far tree line around the campus: gives every wide shot a soft green horizon
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283 + prand() * 0.12, r = 46 + prand() * 14; tree(Math.cos(a) * r, Math.sin(a) * r, 2.2 + prand() * 0.9, i % 4); }
  // rolling hills on the horizon
  const hillM = M({ color: '#5a9040', roughness: 1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + prand() * 0.3, r = 95 + prand() * 15; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM); h.position.set(Math.cos(a) * r, -3, Math.sin(a) * r); h.scale.set(34 + prand() * 18, 6 + prand() * 5, 22 + prand() * 10); h.rotation.y = -a; S.add(h); }
  // puffy 3D cumulus clouds (lit by the sun, flat-ish bottoms)
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#b8cce8', emissiveIntensity: 0.18, roughness: 1, fog: false });
  const puff = new THREE.IcosahedronGeometry(1, 3);
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + prand() * 0.2, r = 80 + prand() * 40, G = new THREE.Group(); G.position.set(Math.cos(a) * r, 16 + prand() * 20, Math.sin(a) * r); const sc = 2.2 + prand() * 2.4; G.scale.set(sc, sc * 0.75, sc); S.add(G);
    for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(puff, cloudM); const rr = 1.6 + prand() * 1.8; p.position.set((prand() - 0.5) * 7, (prand() * 0.5) * rr * 0.6, (prand() - 0.5) * 3.5); p.scale.set(rr, rr * 0.8, rr); G.add(p); }
    const base = new THREE.Mesh(puff, cloudM); base.scale.set(4.6, 1.0, 2.2); base.position.y = -0.4; G.add(base); }
  // hedges: leafy cards over a dark core
  const hedgeT = clusterT([['#2a5a1a', '#6aa83a'], ['#3a6a20', '#8ac04a'], ['#2a4a1a', '#5a8a2a']]); const hedgeM = new THREE.MeshStandardMaterial({ map: hedgeT, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 });
  for (const zz of [-32.6, 38.9]) { box(28.5, 0.75, 0.8, M({ color: '#1f3a14', roughness: 1 }), 0, 0.37, zz); const H = new THREE.InstancedMesh(cardG, hedgeM, 520);
    for (let i = 0; i < 520; i++) { let x = (prand() - 0.5) * 28.5; if (zz < 0 && Math.abs(x + 3.6) < 1.9) x = x < -3.6 ? -5.6 : -1.6; dm.position.set(x, 0.2 + prand() * 0.75, zz + (prand() - 0.5) * 0.9); dm.rotation.set(prand() * 6.28, prand() * 6.28, prand() * 6.28); dm.scale.setScalar(0.55 + prand() * 0.3); dm.updateMatrix(); H.setMatrixAt(i, dm.matrix); }
    H.castShadow = true; H.receiveShadow = true; S.add(H); }

  // ---------- street furniture
  const ironM = M({ color: '#23262e', roughness: 0.35, metalness: 0.7 });
  const lamp = (x, z) => { cyl(0.07, 0.11, 0.35, ironM, x, 0.17, z, 16); cyl(0.04, 0.05, 3.3, ironM, x, 1.8, z, 12); box(0.3, 0.06, 0.3, ironM, x, 3.45, z);
    add(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.1, 0.42, 6), M({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.4, roughness: 0.2 })), x, 3.7, z); add(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 6), ironM), x, 4.0, z); };
  for (const x of [-12, -6, 12]) lamp(x, -1.75); for (const x of [-9, 9]) lamp(x, 1.75);
  const slatM = pbr('brown_planks_03', 1.5, 0.2, { color: new THREE.Color('#d08850') });
  const bench = (x, z, ry) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; S.add(G);
    for (let i = 0; i < 4; i++) rbox(1.6, 0.04, 0.09, 0.012, slatM, 0, 0.45, -0.15 + i * 0.1, G); for (let i = 0; i < 3; i++) { const b = rbox(1.6, 0.09, 0.03, 0.01, slatM, 0, 0.6 + i * 0.12, -0.24, G); b.rotation.x = -0.12; }
    for (const s of [-0.7, 0.7]) { box(0.05, 0.45, 0.4, ironM, s, 0.22, 0, G); box(0.05, 0.42, 0.05, ironM, s, 0.66, -0.26, G); } return G; };
  bench(-5.8, -1.9, 0); bench(4.4, 1.95, Math.PI); bench(-8.4, 1.95, Math.PI);
  cyl(0.24, 0.21, 0.8, M({ color: '#2f5a3a', roughness: 0.4, metalness: 0.4 }), -3.0, 0.4, -1.85, 20); cyl(0.26, 0.26, 0.06, ironM, -3.0, 0.82, -1.85, 20);
  const sp = new THREE.Group(); sp.position.set(4.6, 0, -1.9); S.add(sp); cyl(0.04, 0.05, 2.5, ironM, 0, 1.25, 0, 8, sp);
  const arrow = (txt, y, dir, col) => { const t = tex(512, 112, (g) => { g.fillStyle = col; g.beginPath(); if (dir > 0) { g.moveTo(0, 8); g.lineTo(440, 8); g.lineTo(508, 56); g.lineTo(440, 104); g.lineTo(0, 104); } else { g.moveTo(512, 8); g.lineTo(72, 8); g.lineTo(4, 56); g.lineTo(72, 104); g.lineTo(512, 104); } g.closePath(); g.fill(); g.strokeStyle = '#f6eedc'; g.lineWidth = 6; g.stroke(); g.fillStyle = '#f6eedc'; g.font = '900 54px MB, Arial'; g.textAlign = 'center'; g.fillText(txt, 256 + dir * -14, 76); noiseLayer(g, 512, 112, 16, 0.1); });
    const m = M({ map: t, side: THREE.DoubleSide, roughness: 0.5 }); const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.2, 0.02), [ironM, ironM, ironM, ironM, m, m]); p.position.set(dir * 0.38, y, 0); p.castShadow = true; sp.add(p); };
  arrow('LIBRARY', 2.25, 1, '#2a4a7a'); arrow('LAB', 1.98, -1, '#7a2a2a'); arrow('QUAD', 1.71, 1, '#2a6a4a');
  const rackX = -5.4; for (let i = 0; i < 4; i++) { const r = add(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 20, Math.PI), ironM), rackX + i * 0.35, 0.03, -1.8); r.rotation.y = Math.PI / 2; }
  const bike = (x, z, col) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = Math.PI / 2; S.add(G); const fm = M({ color: col, metalness: 0.5, roughness: 0.3 });
    for (const s of [-0.48, 0.48]) { add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 28), M({ color: '#1a1a1a', roughness: 0.7 })), s, 0.32, 0, G); }
    box(0.7, 0.04, 0.04, fm, 0, 0.62, 0, G); const t2 = box(0.6, 0.04, 0.04, fm, -0.2, 0.47, 0, G); t2.rotation.z = 0.7; const t3 = box(0.55, 0.04, 0.04, fm, 0.24, 0.47, 0, G); t3.rotation.z = -0.9;
    box(0.2, 0.05, 0.08, M({ color: '#2a2020' }), -0.3, 0.75, 0, G); box(0.04, 0.04, 0.4, ironM, 0.4, 0.82, 0, G); return G; };
  bike(rackX + 0.35, -1.9, '#c83a2a'); bike(rackX + 1.05, -1.9, '#2a7ac8');

  // ---------- the carried door: real wood, raised panels, brass knob + hinges (pivot at bottom centre; broad face faces ±z)
  const doorWood = pbr('brown_planks_03', 0.6, 1.4, { color: new THREE.Color('#ffb070').multiplyScalar(1.25) }), panelWood = pbr('brown_planks_03', 0.4, 0.6, { color: new THREE.Color('#ff9a50').multiplyScalar(1.1) }), edgeM = M({ color: '#7a4220', roughness: 0.6 });
  R.door = new THREE.Group(); S.add(R.door);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.92, 2.04, 0.05), [edgeM, edgeM, edgeM, edgeM, doorWood, doorWood]); slab.position.y = 1.02; slab.castShadow = slab.receiveShadow = true; R.door.add(slab);
  for (const s of [-1, 1]) for (const [y, h] of [[1.5, 0.78], [0.55, 0.78]]) { const p = new THREE.Mesh(new RoundedBoxGeometry(0.66, h, 0.03, 2, 0.012), panelWood); p.position.set(0, y, s * 0.027); p.castShadow = p.receiveShadow = true; R.door.add(p); }
  const brass = M({ color: '#e8c050', metalness: 0.95, roughness: 0.22 });
  for (const s of [-1, 1]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), brass); kn.position.set(0.36, 0.98, s * 0.06); kn.castShadow = true; R.door.add(kn); box(0.05, 0.16, 0.012, brass, 0.36, 0.98, s * 0.03, R.door); }
  for (const y of [0.4, 1.7]) box(0.02, 0.14, 0.055, M({ color: '#b0a890', metalness: 0.8, roughness: 0.3 }), -0.46, y, 0, R.door);
  return R;
}
