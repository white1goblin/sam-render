// The Lawn Sign Trap — sunny suburban street. Two rows of clapboard houses facing a road along x.
// North row: facades at z = -6 (doors face +z). South row: facades at z = +21 (doors face -z).
// Lawn north z -6..1.6, sidewalk 1.6..3.2, tree strip 3.2..4.2, road 4.2..11, tree strip 11..12, sidewalk 12..13.4, lawn 13.4..21.
import * as THREE from './lib/three.module.js';
import { RoundedBoxGeometry } from './lib/ex/geometries/RoundedBoxGeometry.js';
import { tex, noiseLayer, prand, pseed } from './paint.js';

const TL = new THREE.TextureLoader();
const load = (p, srgb) => TL.loadAsync(p).then((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; });
async function pbrSet(id) { const [map, normalMap, roughnessMap] = await Promise.all([load(`tex/${id}_diff.jpg`, true), load(`tex/${id}_nor.jpg`), load(`tex/${id}_rough.jpg`)]); return { map, normalMap, roughnessMap }; }

export const HX = [-27, -18, -9, 0, 9, 18, 27];
export const NZ = -6, SZ = 21;
// door positions (x, z of the threshold outside the door, facing dir)
export const doorN = (i) => [HX[i] + DOOR_DX[i], NZ + 0.55];
export const doorS = (i) => [HX[i] - DOOR_DX[i], SZ - 0.55];
const DOOR_DX = [-1.6, 1.4, -1.2, -0.9, 1.5, -1.4, 1.2];

export async function buildSet(S) {
  pseed(4242);
  const T = {}; for (const id of ['red_brick_03', 'concrete_pavement', 'aerial_grass_rock', 'forest_leaves_02', 'bark_brown_02', 'brown_planks_03', 'gravel_concrete_03']) T[id] = await pbrSet(id);
  const pbr = (id, rx, ry, o = {}) => { const s = T[id], m = {}; for (const k of ['map', 'normalMap', 'roughnessMap']) { const t = s[k].clone(); t.repeat.set(rx, ry); t.needsUpdate = true; m[k] = t; }
    return new THREE.MeshStandardMaterial({ ...m, normalScale: new THREE.Vector2(1.1, 1.1), roughness: 1, metalness: 0, ...o }); };
  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
  const add = (m, x, y, z, par = S) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m; };
  const box = (w, h, d, mat, x, y, z, par = S) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat), x, y, z, par);
  const rbox = (w, h, d, r, mat, x, y, z, par = S) => add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), mat), x, y, z, par);
  const cyl = (rt, rb, h, mat, x, y, z, seg = 16, par = S) => add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat), x, y, z, par);
  const R = { doors: {}, bigSigns: {}, winSigns: {}, wind: { value: 0 } };
  const dm = new THREE.Object3D();

  // ---------- sky dome + clouds + hills (bright Rick blue)
  const skyT = tex(1024, 512, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#1f6fe0'); s.addColorStop(0.38, '#5aa6f2'); s.addColorStop(0.58, '#bfe0fb'); s.addColorStop(1, '#eef6fc'); g.fillStyle = s; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 40, 0.05); });
  skyT.wrapS = THREE.RepeatWrapping; skyT.repeat.set(2, 1);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, color: new THREE.Color(1.08, 1.05, 1.02) })); sky.position.y = -8; S.add(sky);
  const cloudM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#b8cce8', emissiveIntensity: 0.2, roughness: 1, fog: false });
  const puff = new THREE.IcosahedronGeometry(1, 3);
  for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283 + prand() * 0.2, r = 85 + prand() * 40, G = new THREE.Group(); G.position.set(Math.cos(a) * r, 18 + prand() * 22, Math.sin(a) * r); const sc = 2.2 + prand() * 2.6; G.scale.set(sc, sc * 0.72, sc); S.add(G);
    for (let k = 0; k < 9; k++) { const p = new THREE.Mesh(puff, cloudM); const rr = 1.6 + prand() * 1.8; p.position.set((prand() - 0.5) * 7, prand() * 0.5 * rr * 0.6, (prand() - 0.5) * 3.5); p.scale.set(rr, rr * 0.8, rr); G.add(p); }
    const base = new THREE.Mesh(puff, cloudM); base.scale.set(4.6, 1.0, 2.2); base.position.y = -0.4; G.add(base); }
  const hillM = M({ color: '#5f9a44', roughness: 1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + prand() * 0.3, r = 100 + prand() * 15; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), hillM); h.position.set(Math.cos(a) * r, -3, Math.sin(a) * r); h.scale.set(34 + prand() * 18, 7 + prand() * 6, 22 + prand() * 10); h.rotation.y = -a; S.add(h); }

  // ---------- ground: lawns, road, sidewalks, curbs
  const lawnM = pbr('aerial_grass_rock', 90, 90, { color: new THREE.Color('#a6e25a') });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), lawnM); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; S.add(ground);
  // asphalt: painted canvas (fine aggregate, patches, cracks) + centre dashes
  const asphT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#5a5c64'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 6, 0.45); noiseLayer(g, w, h, 60, 0.25);
    for (let i = 0; i < 9000; i++) { g.fillStyle = prand() < 0.5 ? 'rgba(20,20,26,0.35)' : 'rgba(200,200,205,0.25)'; g.fillRect(prand() * w, prand() * h, 1.5 + prand() * 2, 1.5 + prand() * 2); }
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(30,30,36,0.35)'; g.fillRect(prand() * w, prand() * h, 80 + prand() * 160, 40 + prand() * 70); }
    g.strokeStyle = 'rgba(25,25,30,0.6)'; g.lineWidth = 2; for (let i = 0; i < 7; i++) { let x = prand() * w, y = prand() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 8; k++) { x += (prand() - 0.3) * 30; y += (prand() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); } }, 14, 1.4);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 6.8), M({ map: asphT, roughness: 0.92 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.012, 7.6); road.receiveShadow = true; S.add(road);
  const dashM = M({ color: '#f2c430', roughness: 0.6 });
  for (let x = -66; x < 66; x += 4) { const d = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.14), dashM); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.016, 7.6); d.receiveShadow = true; S.add(d); }
  const walkM = pbr('concrete_pavement', 46, 0.9, { color: new THREE.Color('#f6eadb') });
  for (const z of [2.4, 12.7]) { const w = new THREE.Mesh(new THREE.BoxGeometry(140, 0.06, 1.6), walkM); w.position.set(0, 0.03, z); w.receiveShadow = true; S.add(w);
    for (let x = -70; x < 70; x += 1.6) { const j = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 1.6), M({ color: '#8a8070' })); j.rotation.x = -Math.PI / 2; j.position.set(x, 0.062, z); S.add(j); } }
  const curbM = pbr('gravel_concrete_03', 70, 0.2, { color: new THREE.Color('#f0e4d2') });
  for (const z of [4.15, 11.05]) box(140, 0.16, 0.18, curbM, 0, 0.08, z);
  // grass tufts: alpha blade cards on lawns (wind-blown)
  const bladeT = tex(256, 256, (g) => { g.clearRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { const x = 20 + prand() * 216, h = 120 + prand() * 130, bend = (prand() - 0.5) * 70, w = 4 + prand() * 6;
      const gr = g.createLinearGradient(0, 256, 0, 256 - h); gr.addColorStop(0, '#2a5a14'); gr.addColorStop(0.6, prand() < 0.15 ? '#a8b040' : '#58a02a'); gr.addColorStop(1, prand() < 0.2 ? '#d0d870' : '#9ad04a'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(x - w, 256); g.quadraticCurveTo(x + bend * 0.4, 256 - h * 0.6, x + bend, 256 - h); g.quadraticCurveTo(x + bend * 0.4 + w * 0.3, 256 - h * 0.6, x + w, 256); g.closePath(); g.fill(); } });
  const bladeM = new THREE.MeshStandardMaterial({ map: bladeT, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, color: new THREE.Color('#d8ff90') });
  bladeM.onBeforeCompile = (sh) => { sh.uniforms.uWind = R.wind; sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.45; float k = max(position.y, 0.0) / 0.22; transformed.x += (sin(uWind * 2.2 + ph) * 0.04 + sin(uWind * 5.1 + ph * 2.3) * 0.012) * k * k;'); };
  const tuftG = new THREE.PlaneGeometry(0.3, 0.22); tuftG.translate(0, 0.11, 0);
  const onPath = (x, z) => { for (let i = 0; i < HX.length; i++) { if (z < 2 && Math.abs(x - (HX[i] + DOOR_DX[i])) < 0.75 && z > NZ) return true; if (z > 13 && Math.abs(x - (HX[i] - DOOR_DX[i])) < 0.75) return true; if (z < 2 && Math.abs(x - (HX[i] + 3.2 * (DOOR_DX[i] > 0 ? -1 : 1))) < 1.5 && z > NZ + 0.2) return true; } return false; };
  const NT = 22000, tufts = new THREE.InstancedMesh(tuftG, bladeM, NT); let nt = 0;
  for (let i = 0; i < NT * 3 && nt < NT; i++) { const north = prand() < 0.62; const x = (prand() - 0.5) * 64; const z = north ? NZ + 0.3 + prand() * (1.55 - NZ - 0.3) : 13.5 + prand() * (SZ - 0.3 - 13.5);
    if (onPath(x, z)) continue; dm.position.set(x, 0, z); dm.rotation.set(0, prand() * 3.14, 0); dm.scale.set(0.7 + prand() * 0.8, 0.6 + prand() * 0.9, 1); dm.updateMatrix(); tufts.setMatrixAt(nt++, dm.matrix); }
  tufts.count = nt; tufts.castShadow = true; tufts.receiveShadow = true; S.add(tufts);
  // tree-strip tufts
  const T2 = new THREE.InstancedMesh(tuftG, bladeM, 5000); for (let i = 0; i < 5000; i++) { const z = prand() < 0.5 ? 3.25 + prand() * 0.85 : 11.15 + prand() * 0.8; dm.position.set((prand() - 0.5) * 70, 0, z); dm.rotation.set(0, prand() * 3.14, 0); dm.scale.set(0.7 + prand() * 0.6, 0.6 + prand() * 0.7, 1); dm.updateMatrix(); T2.setMatrixAt(i, dm.matrix); }
  T2.castShadow = T2.receiveShadow = true; S.add(T2);

  // ---------- leafy cluster cards (trees, bushes, hedges)
  const clusterT = (pal) => tex(512, 512, (g) => { g.clearRect(0, 0, 512, 512);
    for (let i = 0; i < 70; i++) { const a = prand() * 6.28, r = Math.sqrt(prand()) * 200, x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r * 0.85, s = 22 + prand() * 20, c = pal[Math.floor(prand() * pal.length)];
      g.save(); g.translate(x, y); g.rotate(prand() * 6.28); const gr = g.createLinearGradient(0, -s, 0, s); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s); g.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s); g.fill(); g.strokeStyle = 'rgba(30,50,10,0.4)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -s * 0.8); g.lineTo(0, s * 0.9); g.stroke(); g.restore(); } });
  const PAL = [[['#2f6a1c', '#7cc23a'], ['#3d7a20', '#9ad448'], ['#24561a', '#5ea030']], [['#4a8020', '#a8d850'], ['#5a8a1c', '#c4e060'], ['#2f6a1c', '#7cc23a']], [['#2a5e1a', '#6ab836'], ['#386e1e', '#8cca42'], ['#6a8a1a', '#d0d860']], [['#3a7020', '#90cc44'], ['#24501a', '#58982c'], ['#4a8a22', '#b0dc58']]];
  const cardMats = PAL.map((p) => new THREE.MeshStandardMaterial({ map: clusterT(p), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 }));
  const cardDepth = cardMats.map((m) => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.5 }));
  const cardG = new THREE.PlaneGeometry(0.9, 0.9);
  const innerM = PAL.map((p) => M({ color: new THREE.Color(p[0][0]).multiplyScalar(0.55), roughness: 0.9 }));
  const barkM = pbr('bark_brown_02', 1, 3, { color: new THREE.Color('#e8d0c0') });
  const tree = (x, z, s = 1, kind = 0, n = 260) => { const T0 = cyl(0.12 * s, 0.22 * s, 3.4 * s, barkM, x, 1.7 * s, z, 12); T0.rotation.z = (prand() - 0.5) * 0.05;
    for (let b = 0; b < 4; b++) { const a = b / 4 * 6.28 + prand(), br = cyl(0.04 * s, 0.08 * s, 1.5 * s, barkM, x + Math.cos(a) * 0.4 * s, 3.2 * s, z + Math.sin(a) * 0.4 * s, 8); br.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); }
    const IN = new THREE.Mesh(new THREE.IcosahedronGeometry(1.05 * s, 2), innerM[kind]); IN.position.set(x, 4.1 * s, z); IN.scale.set(1.15, 0.9, 1.15); IN.castShadow = true; S.add(IN);
    const I = new THREE.InstancedMesh(cardG, cardMats[kind], n);
    for (let i = 0; i < n; i++) { const u = prand() * 2 - 1, th = prand() * 6.28, rr = Math.sqrt(1 - u * u), k = 0.85 + prand() * 0.35;
      dm.position.set(x + rr * Math.cos(th) * 1.35 * s * k, 4.1 * s + u * 1.05 * s * k, z + rr * Math.sin(th) * 1.35 * s * k); dm.rotation.set(prand() * 6.28, prand() * 6.28, prand() * 6.28); dm.scale.setScalar(s * (0.8 + prand() * 0.6)); dm.updateMatrix(); I.setMatrixAt(i, dm.matrix); }
    I.castShadow = true; I.receiveShadow = true; I.customDepthMaterial = cardDepth[kind]; S.add(I); };
  const bush = (x, z, s = 1, kind = 1, n = 40) => { const IN = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * s, 2), innerM[kind]); IN.position.set(x, 0.34 * s, z); IN.scale.set(1.2, 0.85, 1); IN.castShadow = IN.receiveShadow = true; S.add(IN);
    const I = new THREE.InstancedMesh(cardG, cardMats[kind], n); for (let i = 0; i < n; i++) { const u = prand(), th = prand() * 6.28, rr = Math.sqrt(1 - u * u); dm.position.set(x + rr * Math.cos(th) * 0.5 * s, 0.3 * s + u * 0.42 * s, z + rr * Math.sin(th) * 0.42 * s); dm.rotation.set(prand() * 6.28, prand() * 6.28, prand() * 6.28); dm.scale.setScalar(s * (0.45 + prand() * 0.3)); dm.updateMatrix(); I.setMatrixAt(i, dm.matrix); }
    I.castShadow = I.receiveShadow = true; I.customDepthMaterial = cardDepth[kind]; S.add(I); };
  // flowers (small instanced dots on bushes / beds)
  const flowerG = new THREE.SphereGeometry(0.035, 6, 4); const FC = ['#ff5a7a', '#ffd23a', '#ffffff', '#c05aff', '#ff8a3a'];
  const flowers = FC.map((c) => { const I = new THREE.InstancedMesh(flowerG, M({ color: c, roughness: 0.6 }), 400); I.count = 0; I.castShadow = true; S.add(I); return I; });
  const flower = (x, y, z) => { const I = flowers[Math.floor(prand() * flowers.length)]; if (I.count >= 400) return; dm.position.set(x, y, z); dm.rotation.set(0, 0, 0); dm.scale.setScalar(0.8 + prand() * 0.6); dm.updateMatrix(); I.setMatrixAt(I.count++, dm.matrix); };

  // ---------- house materials: painted clapboard siding, asphalt shingles, white trim, windows
  const sidingT = (col) => tex(512, 512, (g, w, h) => { const n = 16, bh = h / n; for (let i = 0; i < n; i++) { const y = i * bh; const gr = g.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, col); gr.addColorStop(0.82, col); gr.addColorStop(0.83, 'rgba(0,0,0,0.0)'); g.fillStyle = gr; g.fillRect(0, y, w, bh);
      const sh = g.createLinearGradient(0, y + bh * 0.78, 0, y + bh); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(30,20,40,0.38)'); g.fillStyle = sh; g.fillRect(0, y + bh * 0.7, w, bh * 0.3);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(0, y, w, 2); }
    noiseLayer(g, w, h, 24, 0.12); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${prand() < 0.5 ? '255,255,255' : '40,30,30'},0.05)`; g.fillRect(prand() * w, prand() * h, 20 + prand() * 60, 1); } });
  const sidingBump = tex(64, 512, (g, w, h) => { const n = 16, bh = h / n; for (let i = 0; i < n; i++) { const gr = g.createLinearGradient(0, i * bh, 0, (i + 1) * bh); gr.addColorStop(0, '#fff'); gr.addColorStop(0.85, '#555'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, i * bh, w, bh); } }); sidingBump.colorSpace = THREE.NoColorSpace;
  const shingleT = (col) => tex(512, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); const rows = 16, rh = h / rows, tw = 34; for (let r = 0; r < rows; r++) { const off = (r % 2) * tw / 2; for (let x = -tw; x < w + tw; x += tw) { const k = 0.82 + prand() * 0.3; const c = new THREE.Color(col).multiplyScalar(k); g.fillStyle = `#${c.getHexString()}`; g.fillRect(x + off + 1, r * rh + 1, tw - 2, rh - 2); }
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, (r + 1) * rh - 3, w, 3); } noiseLayer(g, w, h, 5, 0.25); });
  const trimM = M({ color: '#fbf7ee', roughness: 0.55 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#2a3c58', metalness: 0.85, roughness: 0.06, envMapIntensity: 1.7 });
  const curtainT = tex(256, 256, (g, w, h) => { g.fillStyle = '#1c2230'; g.fillRect(0, 0, w, h); for (const s of [0, 1]) { const x0 = s ? w * 0.72 : 0; const gr = g.createLinearGradient(x0, 0, x0 + w * 0.28, 0); for (let k = 0; k <= 6; k++) gr.addColorStop(k / 6, k % 2 ? '#d8c8a8' : '#a89474'); g.fillStyle = gr; g.fillRect(x0, 0, w * 0.28, h); } g.fillStyle = 'rgba(255,230,180,0.12)'; g.fillRect(w * 0.28, 0, w * 0.44, h); });
  const curtainM = new THREE.MeshStandardMaterial({ map: curtainT, roughness: 0.9 });
  const brickM = pbr('red_brick_03', 3, 0.5, { color: new THREE.Color('#ffd8c8') });
  const stepM = pbr('concrete_pavement', 1, 0.3, { color: new THREE.Color('#efe4d4') });
  const STY = [
    { wall: '#9fd8c8', roof: '#5a4a52', door: '#c83a2a', two: false, garage: true }, { wall: '#e8e2d2', roof: '#6a4a3a', door: '#2a5a9a', two: true, garage: false },
    { wall: '#a8c8ee', roof: '#3e4656', door: '#f2c21c', two: false, garage: true }, { wall: '#f2cf72', roof: '#3a4a5e', door: '#2f7a4a', two: true, garage: true },
    { wall: '#f4b0a0', roof: '#5a4040', door: '#2a4a7a', two: false, garage: false }, { wall: '#c8b8e8', roof: '#44404e', door: '#c8402a', two: true, garage: false },
    { wall: '#b8e09a', roof: '#4a4a40', door: '#8a2a4a', two: false, garage: true }];
  const sidM = STY.map((s) => { const t = sidingT(s.wall); return (w, h) => { const tt = t.clone(); tt.repeat.set(w / 2.6, h / 2.6); tt.needsUpdate = true; const b = sidingBump.clone(); b.repeat.set(w / 2.6, h / 2.6); b.needsUpdate = true; return M({ map: tt, bumpMap: b, bumpScale: 2.2, roughness: 0.75 }); }; });
  const shM = STY.map((s) => { const t = shingleT(s.roof); return (w, h) => { const tt = t.clone(); tt.repeat.set(w / 2.2, h / 2.2); tt.needsUpdate = true; return M({ map: tt, roughness: 0.9 }); }; });
  const doorPanelT = (col) => tex(256, 512, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 16, 0.12);
    for (const [x, y, ww, hh] of [[30, 40, 84, 150], [142, 40, 84, 150], [30, 260, 84, 200], [142, 260, 84, 200]]) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 6, y + 6, ww - 12, hh - 12); g.fillStyle = col; g.fillRect(x + 10, y + 10, ww - 20, hh - 20); g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x + 10, y + 10, 6, hh - 20); } });

  const house = (i, south) => {
    const si = (i + (south ? 3 : 0)) % STY.length, s = STY[si]; const G = new THREE.Group(); const z0 = south ? SZ : NZ; G.position.set(HX[i], 0, z0); if (south) G.rotation.y = Math.PI; S.add(G);
    const W = 7.6, D = 7, Hh = s.two ? 5.4 : 3.1, ddx = DOOR_DX[i];
    // main body (front face at local z=0, extends to -D)
    const HID = new THREE.MeshBasicMaterial({ visible: false });
    const WINS = []; { const wx = ddx > 0 ? -1.5 : 1.5; WINS.push([wx, 1.8, 1.4, 1.35]); const wx2 = ddx > 0 ? ddx - 2.3 : ddx + 2.3; if (Math.abs(wx2 - wx) > 1.8 && Math.abs(wx2) < W / 2 - 0.5) WINS.push([wx2, 1.8, 0.9, 1.2]); if (s.two) WINS.push([-2.2, 4.2, 1.2, 1.2], [0.2, 4.2, 1.2, 1.2], [2.5, 4.2, 1.0, 1.2]); }
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, Hh, D), [sidM[si](D, Hh), sidM[si](D, Hh), trimM, trimM, HID, sidM[si](W, Hh)]); body.position.set(0, Hh / 2 + 0.35, -D / 2); body.castShadow = body.receiveShadow = true; G.add(body);
    { const fw = new THREE.Shape(); fw.moveTo(-W / 2, 0.35); fw.lineTo(W / 2, 0.35); fw.lineTo(W / 2, Hh + 0.35); fw.lineTo(-W / 2, Hh + 0.35); fw.closePath();
      const hole = new THREE.Path(); const hx0 = ddx - 0.49, hx1 = ddx + 0.49; hole.moveTo(hx0, 0.42); hole.lineTo(hx0, 2.5); hole.lineTo(hx1, 2.5); hole.lineTo(hx1, 0.42); hole.closePath(); fw.holes.push(hole);
      for (const [x, y, w, h] of WINS) { const hp = new THREE.Path(); hp.moveTo(x - w / 2, y - h / 2); hp.lineTo(x - w / 2, y + h / 2); hp.lineTo(x + w / 2, y + h / 2); hp.lineTo(x + w / 2, y - h / 2); hp.closePath(); fw.holes.push(hp); }
      const front = new THREE.Mesh(new THREE.ShapeGeometry(fw), sidM[si](1, 1)); front.castShadow = front.receiveShadow = true; G.add(front);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, Hh, 0.04), M({ color: '#3a2a20' })); inner.position.set(0, Hh / 2 + 0.35, -0.62); G.add(inner); }
    box(W + 0.1, 0.36, D + 0.1, brickM, 0, 0.18, -D / 2, G); // brick foundation
    for (const sx of [-1, 1]) box(0.16, Hh, 0.16, trimM, sx * W / 2, Hh / 2 + 0.35, 0.02, G); // corner boards
    box(W + 0.2, 0.18, 0.2, trimM, 0, Hh + 0.3, 0.02, G); // frieze
    // gable roof along x (ridge parallel to street) with overhang, plus fascia
    const rh = 1.9, ov = 0.5, half = D / 2 + ov, sl = Math.hypot(half, rh), ang = Math.atan2(rh, half);
    for (const sz of [-1, 1]) { const p = box(W + 1.0, 0.14, sl, shM[si](W + 1, sl), 0, Hh + 0.35 + rh / 2, -D / 2 + sz * half / 2, G); p.rotation.x = sz * ang; }
    const gab = new THREE.Shape(); gab.moveTo(-D / 2, 0); gab.lineTo(D / 2, 0); gab.lineTo(0, rh); gab.closePath(); const gG = new THREE.ShapeGeometry(gab);
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(gG, sidM[si](D, rh)); m.rotation.y = sx * Math.PI / 2; m.position.set(sx * W / 2 * 0.999, Hh + 0.35, -D / 2); m.receiveShadow = true; G.add(m); }
    const fas = box(W + 1.04, 0.2, 0.08, trimM, 0, Hh + 0.3 - 0.06, ov, G);
    box(0.7, 1.6, 0.7, brickM, W * 0.3, Hh + 0.35 + rh * 0.6, -D * 0.62, G); // chimney
    // door: frame, interior void, hinged slab (pivot at hinge side)
    const dW = 0.98, dH = 2.08, dy = 0.42;
    box(0.12, dH + 0.14, 0.14, trimM, ddx - dW / 2 - 0.06, dy + dH / 2, 0.04, G); box(0.12, dH + 0.14, 0.14, trimM, ddx + dW / 2 + 0.06, dy + dH / 2, 0.04, G); box(dW + 0.36, 0.16, 0.16, trimM, ddx, dy + dH + 0.08, 0.05, G);
    const voidM = M({ color: '#2a1e18', roughness: 1 }); box(dW, dH, 0.05, voidM, ddx, dy + dH / 2, -0.6, G);
    const hall = M({ color: '#f2d8a8', emissive: '#5a3a1a', emissiveIntensity: 0.3 }); box(dW, 0.02, 0.6, hall, ddx, dy + 0.01, -0.3, G);
    for (const sx of [-1, 1]) box(0.02, dH, 0.6, M({ color: '#e8c8a0' }), ddx + sx * dW / 2, dy + dH / 2, -0.3, G);
    const piv = new THREE.Group(); piv.position.set(ddx - dW / 2, dy, 0); G.add(piv);
    const dpt = doorPanelT(s.door), dM = M({ map: dpt, roughness: 0.45 }), dE = M({ color: new THREE.Color(s.door).multiplyScalar(0.6) });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(dW, dH, 0.06), [dE, dE, dE, dE, dM, dM]); slab.position.set(dW / 2, dH / 2, -0.03); slab.castShadow = slab.receiveShadow = true; piv.add(slab);
    const brass = M({ color: '#e8c050', metalness: 0.95, roughness: 0.22 }); const kn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), brass); kn.position.set(dW - 0.12, 1.0, 0.04); kn.castShadow = true; piv.add(kn);
    const kk = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 16), brass); kk.position.set(dW / 2, 1.5, 0.02); piv.add(kk);
    R.doors[(south ? 's' : 'n') + i] = piv;
    // stoop + 2 steps + porch light + house number
    box(1.8, 0.36, 1.1, stepM, ddx, 0.18, 0.55, G); box(1.8, 0.18, 0.4, stepM, ddx, 0.09, 1.3, G);
    const lampM = M({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.5 }); box(0.12, 0.22, 0.1, lampM, ddx + dW / 2 + 0.32, 2.0, 0.08, G);
    // porch roof (small) on two posts for single-storey houses
    if (!s.two) { const pr = box(2.2, 0.1, 1.4, shM[si](2.2, 1.4), ddx, dy + dH + 0.45, 0.65, G); pr.rotation.x = 0.18; }
    // windows: frame, glass, curtains, muntins, shutters, sill; flower box
    const win = (x, y, w = 1.3, h = 1.4, key) => { box(w, h, 0.04, curtainM, x, y, -0.06, G); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ color: '#9ab8d8', metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.2, envMapIntensity: 1.6 })); gl.position.set(x, y, 0.0); G.add(gl);
      box(w + 0.16, 0.1, 0.12, trimM, x, y + h / 2 + 0.05, 0.03, G); box(w + 0.3, 0.1, 0.2, trimM, x, y - h / 2 - 0.05, 0.08, G); for (const sx of [-1, 1]) box(0.08, h, 0.12, trimM, x + sx * (w / 2 + 0.04), y, 0.03, G);
      box(0.05, h, 0.05, trimM, x, y, 0.02, G); box(w, 0.05, 0.05, trimM, x, y, 0.02, G);
      const shut = M({ color: new THREE.Color(STY[(i + 2) % 7].door).multiplyScalar(0.85), roughness: 0.6 }); for (const sx of [-1, 1]) { const sh = box(0.42, h + 0.1, 0.05, shut, x + sx * (w / 2 + 0.32), y, 0.05, G); for (let k = 0; k < 7; k++) box(0.38, 0.02, 0.03, M({ color: new THREE.Color(STY[(i + 2) % 7].door).multiplyScalar(0.6) }), x + sx * (w / 2 + 0.32), y - h / 2 + 0.12 + k * h / 7, 0.08, G); }
      if (key) { const ws = new THREE.Group(); ws.position.set(x + w * 0.27, y - h * 0.2, -0.032); G.add(ws); R.winSigns[key] = ws; ws.visible = false; } };
    const wx = ddx > 0 ? -1.5 : 1.5; win(wx, 1.8, 1.4, 1.35, (south ? 's' : 'n') + i);
    const wx2 = ddx > 0 ? ddx - 2.3 : ddx + 2.3; if (Math.abs(wx2 - wx) > 1.8 && Math.abs(wx2) < W / 2 - 0.5) win(wx2, 1.8, 0.9, 1.2);
    if (s.two) { win(-2.2, 4.2, 1.2, 1.2); win(0.2, 4.2, 1.2, 1.2); win(2.5, 4.2, 1.0, 1.2); }
    const fb = box(1.5, 0.22, 0.26, pbr('brown_planks_03', 1.2, 0.25, { color: new THREE.Color('#e0a070') }), wx, 1.0, 0.18, G);
    { const lg = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M({ color: '#3a7a2a', roughness: 0.8 })); const fc = [M({ color: '#ff4a6a', roughness: 0.5 }), M({ color: '#ffd23a', roughness: 0.5 }), M({ color: '#ffffff', roughness: 0.5 }), M({ color: '#b05aff', roughness: 0.5 })];
      for (let k = 0; k < 10; k++) { const l = lg.clone(); l.position.set(wx - 0.65 + k * 0.145, 1.14 + prand() * 0.04, 0.18 + (prand() - 0.5) * 0.12); l.scale.set(1.2, 0.8, 1); l.castShadow = true; G.add(l); }
      for (let k = 0; k < 16; k++) { const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), fc[k % 4]); fl.position.set(wx - 0.68 + prand() * 1.36, 1.19 + prand() * 0.06, 0.18 + (prand() - 0.5) * 0.16); fl.castShadow = true; G.add(fl); } }
    // garage
    if (s.garage) { const gx = ddx > 0 ? -W / 2 - 1.7 : W / 2 + 1.7; const gb = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.7, 6), [sidM[si](6, 2.7), sidM[si](6, 2.7), trimM, trimM, sidM[si](3.4, 2.7), sidM[si](3.4, 2.7)]); gb.position.set(gx, 1.35 + 0.1, -3.6); gb.castShadow = gb.receiveShadow = true; G.add(gb);
      const gdT = tex(256, 256, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, k * 64 + 60, w, 4); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(0, k * 64 + 64, w, 2); } noiseLayer(g, w, h, 12, 0.1); });
      box(2.7, 2.1, 0.05, M({ map: gdT, roughness: 0.6 }), gx, 1.15, -0.58, G); const gr = box(3.6, 0.14, 6.4, shM[si](3.6, 6.4), gx, 2.85, -3.6, G); }
    return G; };
  for (let i = 0; i < HX.length; i++) { house(i, false); house(i, true); }
  // lots: walkway to door, driveway, flower beds, bushes, mailbox, hedges between lots
  const pathM = pbr('concrete_pavement', 0.6, 4, { color: new THREE.Color('#f2e6d6') });
  const drvM = pbr('concrete_pavement', 1.6, 4, { color: new THREE.Color('#e8dccb') });
  const mbM = M({ color: '#2a2e3a', roughness: 0.35, metalness: 0.5 }), postM = pbr('brown_planks_03', 0.2, 1, { color: new THREE.Color('#d8a070') });
  const mailbox = (x, z, ry, col) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; S.add(G); box(0.1, 1.05, 0.1, postM, 0, 0.52, 0, G); const b = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 4, 12), M({ color: col, roughness: 0.4, metalness: 0.3 })), 0, 1.15, 0, G); b.rotation.x = Math.PI / 2; const fl = box(0.02, 0.18, 0.05, M({ color: '#e02a2a' }), 0.16, 1.25, -0.05, G); };
  for (let i = 0; i < HX.length; i++) for (const south of [false, true]) {
    const sg = south ? -1 : 1, z0 = south ? SZ : NZ, ddx = DOOR_DX[i] * sg, x0 = HX[i];
    const zA = z0 + sg * 1.4, zB = south ? 13.4 : 1.6, len = Math.abs(zB - zA), zc = (zA + zB) / 2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, len), pathM); p.position.set(x0 + ddx, 0.02, zc); p.receiveShadow = true; S.add(p);
    const s = STY[(i + (south ? 3 : 0)) % 7]; if (s.garage) { const gx = x0 + (DOOR_DX[i] > 0 ? -1 : 1) * sg * (7.6 / 2 + 1.7); const L2 = Math.abs(zB - (z0 + sg * 0.6)); const d = new THREE.Mesh(new THREE.BoxGeometry(3, 0.04, L2), drvM); d.position.set(gx, 0.021, (zB + z0 + sg * 0.6) / 2); d.receiveShadow = true; S.add(d); }
    // foundation shrubs + flowers
    for (let k = 0; k < 4; k++) { const bx = x0 + (-3.2 + k * 2.1) * sg; if (Math.abs(bx - (x0 + ddx)) < 1.1) continue; bush(bx, z0 + sg * 0.55, 0.9 + prand() * 0.3, k % 4); for (let q = 0; q < 10; q++) flower(bx + (prand() - 0.5) * 0.9, 0.3 + prand() * 0.4, z0 + sg * (0.4 + prand() * 0.4)); }
    if (south || i < 4) mailbox(x0 + ddx + 0.9 * sg * (!south && i === 3 ? -1 : 1), south ? 13.3 : 1.7, south ? Math.PI : 0, ['#2a2e3a', '#b8402a', '#2a5a8a', '#f2f0e8'][i % 4]);
    // low hedge between lots
    if (i < HX.length - 1) { const hx = x0 + 4.5; box(0.5, 0.6, 5.5, M({ color: '#1f3a14', roughness: 1 }), hx, 0.3, z0 + sg * 3.6); const H = new THREE.InstancedMesh(cardG, cardMats[i % 4], 90); for (let q = 0; q < 90; q++) { dm.position.set(hx + (prand() - 0.5) * 0.6, 0.15 + prand() * 0.55, z0 + sg * (0.9 + prand() * 5.4)); dm.rotation.set(prand() * 6.28, prand() * 6.28, prand() * 6.28); dm.scale.setScalar(0.5 + prand() * 0.3); dm.updateMatrix(); H.setMatrixAt(q, dm.matrix); } H.castShadow = H.receiveShadow = true; H.customDepthMaterial = cardDepth[i % 4]; S.add(H); }
  }
  // street trees in the strips + yard trees + far tree ring
  for (let x = -31; x <= 31; x += 9) if (Math.abs(x + 4.5 - 9.5) > 1) tree(x + 4.5, 3.7, 1.15, 0);
  for (const [x, z, s, k] of [[-22, -2.5, 1.3, 1], [13.5, -2.2, 1.25, 3], [-31, -1, 1.3, 2]]) tree(x, z, s, k);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283 + prand() * 0.12, r = 48 + prand() * 16; tree(Math.cos(a) * r, Math.sin(a) * r * 0.9 + 7, 2.2 + prand() * 0.9, i % 4, 200); }
  // distant house rooftops along the street ends (depth)
  for (const xs of [-1, 1]) for (let k = 0; k < 4; k++) for (const z of [NZ - 2, SZ + 2]) { const x = xs * (38 + k * 8.5); const b = box(7, 3.4, 6, M({ color: ['#f4e0c0', '#c8d8e8', '#e8c8b8', '#d8e8c8'][k], roughness: 0.8 }), x, 1.7, z); const r = box(7.6, 0.2, 4.4, M({ color: '#4a4a56' }), x, 3.9, z + 1.2); r.rotation.x = 0.45; const r2 = box(7.6, 0.2, 4.4, M({ color: '#4a4a56' }), x, 3.9, z - 1.2); r2.rotation.x = -0.45; }
  // street lamps, hydrant, bins
  const ironM = M({ color: '#23262e', roughness: 0.35, metalness: 0.7 });
  const lamp = (x, z) => { cyl(0.07, 0.11, 0.35, ironM, x, 0.17, z, 16); cyl(0.045, 0.055, 4.2, ironM, x, 2.3, z, 12); const arm = box(0.9, 0.06, 0.08, ironM, x, 4.35, z + (z < 7 ? 0.35 : -0.35)); arm.rotation.y = Math.PI / 2; add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 0.16, 12), M({ color: '#fff2c8', emissive: '#ffd890', emissiveIntensity: 0.3 })), x, 4.25, z + (z < 7 ? 0.75 : -0.75)); };
  for (let x = -27; x <= 27; x += 18) { if (x !== 9) lamp(x - 4.5, 4.0); lamp(x + 4.5, 11.2); }
  const hyd = (x, z) => { const m = M({ color: '#e0302a', roughness: 0.4, metalness: 0.2 }); cyl(0.13, 0.15, 0.55, m, x, 0.28, z, 14); cyl(0.16, 0.16, 0.08, m, x, 0.58, z, 14); add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 8, 0, 6.3, 0, 1.6), m), x, 0.6, z); for (const s of [-1, 1]) { const n = cyl(0.05, 0.05, 0.16, m, x + s * 0.17, 0.38, z, 10); n.rotation.z = Math.PI / 2; } };
  hyd(-11.6, 3.6); hyd(14.6, 11.5);
  const bin = (x, z, col) => { rbox(0.6, 0.95, 0.65, 0.05, M({ color: col, roughness: 0.6 }), x, 0.48, z); rbox(0.66, 0.08, 0.72, 0.03, M({ color: new THREE.Color(col).multiplyScalar(0.7), roughness: 0.6 }), x, 0.98, z); };
  bin(-11.2, 1.0, '#2f6a3a'); bin(-10.5, 1.0, '#2a4a8a'); bin(20.5, 13.9, '#2f6a3a');

  // ---------- cars: rounded body, cabin, glass, wheels, lights
  const car = (x, z, ry, col, pickup) => { const G = new THREE.Group(); G.position.set(x, 0, z); G.rotation.y = ry; S.add(G); const pm = new THREE.MeshPhysicalMaterial({ color: col, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.1 });
    const tyre = M({ color: '#1a1a1c', roughness: 0.8 }), rim = M({ color: '#d8dcdc', metalness: 0.9, roughness: 0.25 }); const L = pickup ? 5.2 : 4.4;
    rbox(L, 0.75, 1.9, 0.18, pm, 0, 0.72, 0, G);
    const cab = rbox(pickup ? 1.9 : 2.4, 0.72, 1.76, 0.22, pm, pickup ? 0.6 : -0.1, 1.38, 0, G);
    const gl = new THREE.MeshStandardMaterial({ color: '#203048', metalness: 0.9, roughness: 0.08, envMapIntensity: 1.8 });
    box(pickup ? 1.6 : 2.1, 0.5, 1.78, gl, pickup ? 0.6 : -0.1, 1.42, 0, G);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.38, 0.38, 0.26, tyre, sx * (L / 2 - 0.85), 0.38, sz * 0.86, 22, G); w.rotation.x = Math.PI / 2; const r = cyl(0.22, 0.22, 0.28, rim, sx * (L / 2 - 0.85), 0.38, sz * 0.87, 14, G); r.rotation.x = Math.PI / 2; }
    for (const sz of [-1, 1]) { box(0.06, 0.16, 0.36, M({ color: '#fff8e0', emissive: '#fff0c0', emissiveIntensity: 0.4 }), L / 2, 0.85, sz * 0.62, G); box(0.06, 0.14, 0.3, M({ color: '#d02020', emissive: '#a01010', emissiveIntensity: 0.3 }), -L / 2, 0.85, sz * 0.66, G); }
    box(0.1, 0.16, 1.9, M({ color: '#c8ccd0', metalness: 0.9, roughness: 0.3 }), L / 2 + 0.03, 0.5, 0, G); box(0.1, 0.16, 1.9, M({ color: '#c8ccd0', metalness: 0.9, roughness: 0.3 }), -L / 2 - 0.03, 0.5, 0, G);
    if (pickup) { for (const sz of [-1, 1]) box(2.3, 0.45, 0.08, pm, -1.25, 1.3, sz * 0.9, G); box(0.08, 0.45, 1.86, pm, -2.4, 1.3, 0, G); }
    return G; };
  R.truck = car(-3.0, 5.3, 0, '#e8e4da', true);
  car(16.5, 5.2, 0, '#c8302a'); car(-20, 10.0, Math.PI, '#3a6ab8'); car(40, 10.1, Math.PI, '#f2c84a');

  // ---------- the giant ugly sign (plywood, crude paint) — one mesh group per lot, plus a stack in the truck bed
  const signT = (seed) => tex(1024, 512, (g, w, h) => { pseed(seed); const base = g.createLinearGradient(0, 0, w, h); base.addColorStop(0, '#e4dac4'); base.addColorStop(1, '#d2c6ac'); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { const y = prand() * h; g.strokeStyle = `rgba(150,110,60,${0.05 + prand() * 0.08})`; g.lineWidth = 2 + prand() * 6; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 64) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(prand() * w, prand() * h, 40 + prand() * 140, 6 + prand() * 10); } // brush streaks
    noiseLayer(g, w, h, 18, 0.12);
    const letters = (txt, x0, y0, sz, col, tilt) => { let x = x0; for (const ch of txt) { const s = sz * (0.88 + prand() * 0.24); g.save(); g.translate(x, y0 + (prand() - 0.5) * sz * 0.16); g.rotate(tilt + (prand() - 0.5) * 0.16); g.font = `900 ${s}px MB, Arial Black, sans-serif`; g.fillStyle = col; g.textBaseline = 'alphabetic'; g.fillText(ch, 0, 0);
        if (prand() < 0.55) { const dx = s * (0.15 + prand() * 0.4); g.fillRect(dx, -2, 4 + prand() * 3, 10 + prand() * 40); g.beginPath(); g.arc(dx + 3, 10 + prand() * 40, 4, 0, 7); g.fill(); } // drips
        x += g.measureText(ch).width * (0.98 + prand() * 0.12); g.restore(); } return x; };
    letters('DRIVE', 70, 228, 200, '#120e14', -0.05); letters('CAREFULLY', 22, 450, 158, '#b01e10', 0.035);
    g.strokeStyle = 'rgba(70,45,20,0.5)'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
  const ply = pbr('brown_planks_03', 1, 0.3, { color: new THREE.Color('#c89a68') }); const post = pbr('brown_planks_03', 0.2, 1.2, { color: new THREE.Color('#b08050') });
  const SIGNM = [signT(11), signT(23), signT(37)].map((t) => M({ map: t, roughness: 0.85 }));
  const bigSign = (k) => { const G = new THREE.Group(); const B = new THREE.Group(); G.add(B); const W = 4.6, H = 2.3, y0 = 0.75;
    for (const sx of [-1, 1]) box(0.16, y0 + H + 0.1, 0.16, post, sx * (W / 2 - 0.5), (y0 + H + 0.1) / 2, -0.1, B);
    const board = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.05), [ply, ply, ply, ply, SIGNM[k % 3], ply]); board.position.set(0, y0 + H / 2, 0); board.rotation.z = (k % 2 ? 1 : -1) * 0.012; board.castShadow = board.receiveShadow = true; B.add(board);
    box(W - 0.6, 0.1, 0.08, post, 0, y0 + 0.3, -0.08, B); // cross brace
    for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.28, 16), new THREE.MeshBasicMaterial({ color: '#3a2a14', transparent: true, opacity: 0.4, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(sx * (W / 2 - 0.5), 0.015, -0.1); G.add(m); }
    S.add(G); return G; };
  // north lots: sign sits ~2.4 m in front of the door; south lots mirrored
  for (let i = 0; i < HX.length; i++) for (const south of [false, true]) { const sg = south ? -1 : 1, key = (south ? 's' : 'n') + i, G = bigSign(i + (south ? 3 : 0));
    const [dx, dz] = south ? doorS(i) : doorN(i); G.position.set(dx + 0.25 * sg, 0, (south ? SZ : NZ) + sg * 2.45); if (south) G.rotation.y = Math.PI; G.userData.base = G.position.clone(); G.visible = false; R.bigSigns[key] = G; }
  // truck bed stack
  { const st = new THREE.Group(); st.position.set(-1.25, 1.05, 0); R.truck.add(st); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.05, 1.7), [ply, ply, SIGNM[k], ply, ply, ply]); b.position.set(0, 0.1 + k * 0.06, 0); b.rotation.y = (k - 1) * 0.04; b.castShadow = b.receiveShadow = true; st.add(b); }
    const up = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.05), [ply, ply, ply, ply, SIGNM[2], ply]); up.position.set(0.1, 0.62, -0.6); up.rotation.set(0.2, Math.PI, 0); up.castShadow = true; st.add(up); R.truckSigns = st; }

  // little paper window sign (3 inch, thin paper, amateur letters), taped inside the front window
  const winSignT = tex(1024, 1024, (g, w, h) => { g.fillStyle = '#fbf8ee'; g.fillRect(0, 0, w, h); noiseLayer(g, w, h, 16, 0.07); for (let i = 0; i < 3000; i++) { g.fillStyle = prand() < 0.5 ? 'rgba(120,100,70,0.05)' : 'rgba(255,255,255,0.3)'; g.fillRect(prand() * w, prand() * h, 3, 3); }
    g.fillStyle = '#1a1418'; g.textAlign = 'center'; const L = (t, y, sz, r) => { g.save(); g.translate(w / 2 + (prand() - 0.5) * 20, y); g.rotate(r); g.font = `900 ${sz}px MB, Arial Black`; g.fillText(t, 0, 0); g.restore(); }; L('BE A', 330, 210, -0.03); L('SAFE', 590, 220, 0.02); L('DRIVER', 830, 178, -0.015);
    g.strokeStyle = 'rgba(60,50,40,0.35)'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = 'rgba(232,230,205,0.8)'; for (const [x, r] of [[120, -0.6], [w - 120, 0.6]]) { g.save(); g.translate(x, 60); g.rotate(r); g.fillRect(-110, -34, 220, 68); g.restore(); } });
  const wsM = new THREE.MeshStandardMaterial({ map: winSignT, roughness: 0.9, color: '#f0ece4' });
  for (const [k, ws] of Object.entries(R.winSigns)) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), wsM); p.rotation.z = 0.04; ws.add(p); }
  return R;
}
