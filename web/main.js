import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt, overlayAt } from './story.js';
import { LIB, B_ } from './sets.js';
import { GLTFLoader } from './lib/jsm/GLTFLoader.js';
import { RGBELoader } from './lib/jsm/RGBELoader.js';
import { shadeCard } from './cardshade.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 3200);
const rx = (a) => a * Math.PI / 180;
const GLL = new GLTFLoader(), TXL = new THREE.TextureLoader();
const PH = {}, QA = {};
const QN = ['CommonTree_1', 'CommonTree_2', 'CommonTree_3', 'CommonTree_4', 'CommonTree_5', 'Bush_Common', 'Bush_Common_Flowers', 'Pine_2'];
const phTex = async (n, srgb = true) => { const t = await TXL.loadAsync('assets/ph/' + n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; return t; };
await Promise.all([
  ...[['MB', 'Montserrat-Black.ttf'], ['MXB', 'Montserrat-ExtraBold.ttf']].map(async ([n, f]) => { const ff = new FontFace(n, `url(fonts/${f})`); await ff.load(); document.fonts.add(ff); }),
  (async () => { PH.hdr = await new RGBELoader().loadAsync('assets/ph/hdri_kloofendal_overcast_1k.hdr'); })(),
  ...QN.map(async (n) => { QA[n] = await GLL.loadAsync('assets/q/' + n + '.gltf'); }),
  (async () => { const t = await TXL.loadAsync('assets/ph3/sky_8k.jpg'); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; PH.sky = t; })(),
  ...[['grassN', 'leafy_grass_nor_1k.jpg', 0], ['bark', 'bark_brown_02_diff_1k.jpg', 1], ['barkN', 'bark_brown_02_nor_1k.jpg', 0], ['planks', 'weathered_brown_planks_diff_1k.jpg', 1], ['planksN', 'weathered_brown_planks_nor_1k.jpg', 0], ['fabN', 'denim_fabric_nor_1k.jpg', 0]]
    .map(async ([k, f, srgb]) => { PH[k] = await phTex(f, !!srgb); }),
  new Promise((res) => { const im = new Image(); im.onload = () => { window.FABRIC_IMG = im; res(); }; im.onerror = res; im.src = 'assets/ph/detail_fabric.jpg'; }),
]);

// ---------- materials ----------
const STD = [];
const toon = (o) => { const m = new THREE.MeshPhysicalMaterial({ roughness: 0.82, metalness: 0, specularIntensity: 0.35, ...o }); STD.push(m); return m; };
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const ctex = (c, rx_ = 1, ry_ = 1) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx_, ry_); t.anisotropy = 8; return t; };
const texM = (c, rx_ = 1, ry_ = 1, o = {}) => toon({ map: ctex(c, rx_, ry_), ...o });
const rp = (t, x, y) => { const c = t.clone(); c.repeat.set(x, y); c.needsUpdate = true; return c; };

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide });
const cardNd = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`, side: THREE.DoubleSide });
const ndInst = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`, side: THREE.DoubleSide });
const ndInstA = (map) => new THREE.ShaderMaterial({ uniforms: { map: { value: map } },
  vertexShader: `varying vec3 vN; varying float vD; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(normalMatrix*mat3(instanceMatrix)*normal); vec4 mv = modelViewMatrix*instanceMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec3 vN; varying float vD; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < .5) discard; vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, -vD); }`, side: THREE.DoubleSide });

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = opts.recv ?? true; parent.add(m); return m; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const tbox = (w, h, d, t = 2) => { const g = box(w, h, d), uv = g.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); } return g; };
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color(), _tc = new THREE.Color();
const mtx = (x = 0, y = 0, z = 0, rx_ = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx_, ry, rz)), new THREE.Vector3(sx, sy, sz));
const merge = (parts) => { const arrs = { position: [], normal: [], uv: [] };
  for (const [g0, m] of parts) { const g = (g0.index ? g0.toNonIndexed() : g0.clone()); if (m) g.applyMatrix4(m); for (const k in arrs) { const A = g.attributes[k]; if (A) arrs[k].push(A.array); else arrs[k].push(new Float32Array(g.attributes.position.count * (k === 'uv' ? 2 : 3))); } }
  const out = new THREE.BufferGeometry(); for (const k in arrs) { const n = arrs[k].reduce((a, b) => a + b.length, 0), arr = new Float32Array(n); let o = 0; for (const a of arrs[k]) { arr.set(a, o); o += a.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, k === 'uv' ? 2 : 3)); } return out; };
const world = new THREE.Group(); scene.add(world);
const inst = (geo, mat, list, opts = {}) => { const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = opts.cast ?? true; im.receiveShadow = true;
  list.forEach((o, i) => { _p.set(o.x, o.y, o.z); _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e); const s = o.s || [1, 1, 1]; _s.set(s[0], s[1], s[2]); _m4.compose(_p, _q, _s); im.setMatrixAt(i, _m4); if (o.col) { _c.set(o.col); im.setColorAt(i, _c); } });
  im.userData.nd = ndInst; world.add(im); return im; };
const sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------- sky (Poly Haven panorama, tinted per light: day / night with stars + moon) ----------
const SKY_SUN_U = 0.5953;
const skyU = { pano: { value: PH.sky }, yaw: { value: 0 }, expo: { value: 1 }, tint: { value: new THREE.Color(1, 1, 1) }, haze: { value: new THREE.Color() }, skySat: { value: 1.1 }, hazeH: { value: 0.05 },
  stars: { value: 0 }, moonDir: { value: new THREE.Vector3(0, 1, 0) }, moon: { value: 0 }, night: { value: 0 }, top: { value: new THREE.Color('#0b1740') }, hor: { value: new THREE.Color('#3a5a9a') } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 48, 24), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D pano; uniform vec3 tint, haze, moonDir, top, hor; uniform float yaw, expo, skySat, hazeH, stars, moon, night; varying vec3 vP;
    float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ vec3 d = normalize(vP);
      float u = fract(atan(d.z, d.x) / 6.2831853 + .5 + yaw); float e = asin(clamp(d.y, -1., 1.)); float v = 1. - (1.5707963 - e) / (3.1415926 * 102. / 180.);
      vec3 c = texture2D(pano, vec2(u, clamp(v, .002, .998))).rgb * expo * tint; float L = dot(c, vec3(.2126,.7152,.0722)); c = mix(vec3(L), c, skySat);
      vec3 ng = mix(hor, top, pow(clamp(d.y*1.3+.05, 0., 1.), .6)) + c*.18; c = mix(c, ng, night);
      if (stars > 0.) { vec3 q = floor(d*420.); float s = step(.9975, h3(q)) * smoothstep(.0, .25, d.y); c += vec3(s*stars*(.6+.4*h3(q+3.))); }
      if (moon > 0.) { float md = dot(d, normalize(moonDir)); c += vec3(1.,.97,.9)*smoothstep(.99955,.9997,md)*moon + vec3(.35,.45,.7)*pow(max(md,0.),300.)*moon*.6; }
      float hz = 1. - smoothstep(-.004, hazeH, d.y); c = mix(c, haze, hz * .92); if (d.y < -.004) c = haze;
      gl_FragColor = vec4(c, 1.); }` }));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.0;
scene.add(sun); scene.add(sun.target);
const lantern = new THREE.PointLight('#ffb35a', 0, 9, 1.6); scene.add(lantern);
const spot = new THREE.PointLight('#ffe0b0', 0, 14, 1.2); scene.add(spot);
{ const pm = new THREE.PMREMGenerator(renderer); PH.hdr.mapping = THREE.EquirectangularReflectionMapping; PH.env = pm.fromEquirectangular(PH.hdr).texture; pm.dispose(); }
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(18,12,26,0.9)'); gr.addColorStop(0.3, 'rgba(18,12,26,0.7)'); gr.addColorStop(0.7, 'rgba(18,12,26,0.22)'); gr.addColorStop(1, 'rgba(18,12,26,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
class Card {
  constructor(res = 1) {
    this.res = res; this.W = Math.round(CW * res); this.H = Math.round(CH * res);
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = this.W; c.height = this.H; return [c, c.getContext('2d', { willReadFrequently: true })]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn, sh) { const k2 = key + (sh ? '|' + sh.key : ''); if (k2 === this.key) return; this.key = k2;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.W, this.H); g.setTransform(this.W / 600, 0, 0, this.H / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); if (sh) shadeCard(this.c, sh); this.t.needsUpdate = true; }
}
const cards = [], POOLS = {}; const getCard = (i, res = 1) => { const P_ = POOLS[res] || (POOLS[res] = []); if (!P_[i]) { P_[i] = new Card(res); cards.push(P_[i]); } return P_[i]; };

// ---------- Quaternius trees ----------
const QMAT = {}, TREEMESH = [];
const qgeo = (gltf, snowy = false) => { gltf.scene.updateMatrixWorld(true); const parts = []; const bb = new THREE.Box3();
  gltf.scene.traverse((o) => { if (!o.isMesh) return; const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); g.computeBoundingBox(); bb.union(g.boundingBox); parts.push([g, o.material]); });
  const h = bb.max.y - bb.min.y, out = [];
  for (const [g, m0] of parts) { g.translate(0, -bb.min.y, 0); g.scale(1 / h, 1 / h, 1 / h);
    if (g.attributes.color && g.attributes.color.itemSize === 4) { const c = g.attributes.color, a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { a[i * 3] = c.getX(i); a[i * 3 + 1] = c.getY(i); a[i * 3 + 2] = c.getZ(i); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const leaf = /Leaves|Leaf/.test(m0.name);
    if (leaf) { g.computeBoundingBox(); const cb = g.boundingBox, cy = (cb.min.y + cb.max.y) / 2, ry_ = (cb.max.y - cb.min.y) / 2, pa = g.attributes.position, na = g.attributes.normal, v = new THREE.Vector3(), nn = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) { v.set(pa.getX(i), (pa.getY(i) - cy) / Math.max(ry_, 1e-3) * 0.9 + 0.35, pa.getZ(i)).normalize(); nn.set(na.getX(i), na.getY(i), na.getZ(i)); if (nn.dot(v) < 0) nn.negate(); nn.lerp(v, 0.78).normalize(); na.setXYZ(i, nn.x, nn.y, nn.z); } }
    const key = m0.name + (snowy ? '_s' : ''); let m = QMAT[key];
    if (!m) { if (m0.map) { m0.map.colorSpace = THREE.SRGBColorSpace; m0.map.anisotropy = 4; }
      m = leaf ? new THREE.MeshLambertMaterial({ map: m0.map, alphaTest: 0.5, side: THREE.DoubleSide, vertexColors: !!g.attributes.color, color: '#ffffff' }) : new THREE.MeshLambertMaterial({ map: m0.map, normalMap: m0.normalMap, vertexColors: !!g.attributes.color, color: '#ffffff' });
      if (m0.name === 'Leaves_Pine') { m.color.setRGB(1.45, 1.55, 1.3); m.emissive.set('#0f1c0c'); } if (m0.name === 'Leaves_NormalTree') { m.color.setRGB(1.5, 1.62, 1.2); m.emissive.set('#1a2410'); }
      if (leaf) m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWN = normalize(mat3(modelMatrix*instanceMatrix)*normal);');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWN;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
          .replace('#include <map_fragment>', '#include <map_fragment>\n' + (snowy ? 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.66,.74), smoothstep(-.1,.45,vWN.y)*.85);' : '')); };
      QMAT[key] = m; }
    g.computeBoundingSphere(); out.push({ geo: g, mat: m, alpha: leaf ? m0.map : null }); }
  return out; };
const qinst = (V, list, cell = 60) => { const ch = {}; for (const o of list) { const k = Math.floor(o.x / cell) + ',' + Math.floor(o.z / cell); (ch[k] = ch[k] || []).push(o); }
  for (const L of Object.values(ch)) for (const P_ of V) { const im = inst(P_.geo, P_.mat, L); if (P_.alpha) { im.userData.nd = ndInstA(P_.alpha); im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: P_.alpha, alphaTest: 0.5 }); }
    im.computeBoundingSphere(); im.userData.tree = true; TREEMESH.push(im); } };

// ================= world: "Sam — Day 0 to Day 100" (3D sets, real scale, no logos) =================
const R = P.rng(17);
const txt = (g, s, x, y, size, col, font = 'Arial Black, Arial', w = 900, align = 'center') => { g.font = `${w} ${size}px ${font}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); };
const noise = (g, w, h, a = 0.1, n = 3000, c1 = '#000', c2 = '#fff', sz = 2) => { g.save(); g.globalAlpha = a; for (let i = 0; i < n; i++) { g.fillStyle = R() < 0.5 ? c1 : c2; g.fillRect(R() * w, R() * h, sz, sz); } g.restore(); };
const blobs = (g, w, h, cols, n, r0, r1, a = 0.45) => { g.save(); for (let i = 0; i < n; i++) { g.globalAlpha = a; g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(R() * w, R() * h, r0 + R() * (r1 - r0), (r0 + R() * (r1 - r0)) * 0.6, R() * 3, 0, 6.28); g.fill(); } g.restore(); };
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const hand = (g, s, x, y, size, col, rot = 0, font = 'Comic Sans MS, Chalkboard, Arial Black') => { g.save(); g.translate(x, y); g.rotate(rot); txt(g, s, 0, 0, size, col, font, 900); g.restore(); };

// ---------- painted textures ----------
const sidingT = (base, line) => cv(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const gr = g.createLinearGradient(0, i * 32, 0, i * 32 + 32); gr.addColorStop(0, base); gr.addColorStop(0.85, base); gr.addColorStop(1, line); g.fillStyle = gr; g.fillRect(0, i * 32, w, 32); g.fillStyle = line; g.fillRect(0, i * 32 + 30, w, 2); } noise(g, w, h, 0.05, 2500); blobs(g, w, h, ['#00000010'], 8, 20, 60, 0.4); });
const brickT = (c0 = '#9a4a36') => cv(512, 512, (g, w, h) => { g.fillStyle = '#b8ab98'; g.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = 0; c < 9; c++) { const x = c * 60 + (r % 2) * 30 - 30, y = r * 32; g.fillStyle = `hsl(${12 + R() * 8},${38 + R() * 14}%,${30 + R() * 12}%)`; g.fillRect(x + 2, y + 2, 56, 28); } noise(g, w, h, 0.1, 6000); });
const asphaltT = cv(512, 512, (g, w, h) => { g.fillStyle = '#4a4a50'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.35, 30000, '#2e2e34', '#6a6a72', 2); blobs(g, w, h, ['#3a3a40', '#56565c'], 30, 30, 90, 0.25);
  g.strokeStyle = '#2a2a2e'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 60; y += (R() - 0.5) * 60; g.lineTo(x, y); } g.stroke(); } });
const concreteT = (b = '#bdb8ae') => cv(512, 512, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); noise(g, w, h, 0.25, 16000, '#9a958c', '#d8d4cc', 2); blobs(g, w, h, ['#a8a398', '#cfcac0'], 24, 30, 80, 0.3); g.fillStyle = '#8a857c'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); });
const gravelT = cv(512, 512, (g, w, h) => { g.fillStyle = '#9a9286'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { g.fillStyle = `hsl(${30 + R() * 20},${8 + R() * 10}%,${40 + R() * 35}%)`; g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 4, 1.5 + R() * 3, R() * 3, 0, 6.28); g.fill(); } noise(g, w, h, 0.2, 4000, '#3a362e', '#ffffff'); });
const lawnT = cv(512, 512, (g, w, h) => { g.fillStyle = '#5d8a3a'; g.fillRect(0, 0, w, h); blobs(g, w, h, ['#6a9a42', '#4e7a30', '#7aa64a'], 60, 30, 90, 0.35);
  for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h; g.strokeStyle = `hsl(${85 + R() * 25},${40 + R() * 20}%,${28 + R() * 26}%)`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + R() * 3 - 1.5, y - 4 - R() * 6); g.stroke(); } });
const shingleT = (hue = 0, L = 30) => cv(256, 256, (g, w, h) => { g.fillStyle = `hsl(${hue},10%,${L - 8}%)`; g.fillRect(0, 0, w, h); for (let row = 0; row < 8; row++) for (let i = 0; i < 7; i++) { const x = i * 40 + (row % 2) * 20 - 10, y = row * 32; g.fillStyle = `hsl(${hue + R() * 10},${8 + R() * 8}%,${L - 4 + R() * 10}%)`; g.fillRect(x + 1, y + 1, 38, 29); } g.fillStyle = 'rgba(0,0,0,.35)'; for (let row = 0; row < 8; row++) g.fillRect(0, row * 32 + 28, w, 4); });
const woodFloorT = (c0 = '#b07a4a') => cv(512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) { let x = -R() * 200; while (x < w) { const L = 120 + R() * 200; g.fillStyle = `hsl(${26 + R() * 8},${40 + R() * 12}%,${36 + R() * 14}%)`; g.fillRect(x, r * 64, L, 64); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(70,40,20,.25)'; g.lineWidth = 1; g.beginPath(); const y = r * 64 + 8 + R() * 48; g.moveTo(x, y); g.lineTo(x + L, y + (R() - 0.5) * 6); g.stroke(); } g.fillStyle = 'rgba(40,24,12,.7)'; g.fillRect(x, r * 64, 2, 64); x += L; } g.fillStyle = 'rgba(40,24,12,.8)'; g.fillRect(0, r * 64, w, 2); } });
const lino = cv(512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#e8e0cc' : '#c84a3a'; g.fillRect(c * 64, r * 64, 64, 64); } noise(g, w, h, 0.08, 6000); g.strokeStyle = 'rgba(0,0,0,.15)'; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } });
const kitFloorT = cv(512, 512, (g, w, h) => { for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { g.fillStyle = (r + c) % 2 ? '#e6dcc6' : '#cfc2a6'; g.fillRect(c * 64, r * 64, 64, 64); } noise(g, w, h, 0.1, 8000); blobs(g, w, h, ['#00000012'], 10, 30, 80, 1); });
const wallpaperT = (bg, fg) => cv(256, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; for (let x = 0; x < w; x += 32) { g.fillRect(x, 0, 6, h); } for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 19 + (y % 128 ? 32 : 0), y + 32, 5, 0, 6.28); g.fill(); } noise(g, w, h, 0.05, 2000); });
const plasterT = (base) => cv(256, 256, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); blobs(g, w, h, ['#00000010', '#ffffff14'], 20, 20, 70, 1); noise(g, w, h, 0.05, 3000); });
const pegT = cv(512, 512, (g, w, h) => { g.fillStyle = '#b88c5a'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.12, 6000, '#8a6038', '#d8b080'); g.fillStyle = '#4a3420'; for (let y = 8; y < h; y += 21) for (let x = 8; x < w; x += 21) { g.beginPath(); g.arc(x, y, 3.2, 0, 6.28); g.fill(); } });
const cardboardT = cv(256, 256, (g, w, h) => { g.fillStyle = '#c8945a'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 6) { g.fillStyle = 'rgba(120,80,40,.12)'; g.fillRect(x, 0, 2, h); } noise(g, w, h, 0.12, 3000); });
const metalT = (b = '#8a9098') => cv(256, 256, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = R() < 0.5 ? '#ffffff14' : '#00000014'; g.fillRect(0, R() * h, w, 1); } blobs(g, w, h, ['#7a4a2a40'], 6, 6, 24, 0.5); });
const counterT = cv(256, 256, (g, w, h) => { g.fillStyle = '#e8e2d2'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.25, 6000, '#c8c0aa', '#ffffff'); blobs(g, w, h, ['#d0c8b4'], 14, 10, 30, 0.4); });
const fabricT = (c0, c1) => cv(128, 128, (g, w, h) => { g.fillStyle = c0; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { g.fillStyle = c1; g.globalAlpha = 0.25; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 1); } g.globalAlpha = 1; noise(g, w, h, 0.1, 1500); });
const cloudT = cv(512, 256, (g, w, h) => { for (let i = 0; i < 26; i++) { const x = 60 + R() * 390, y = 110 + (R() - 0.5) * 60 * (1 - Math.abs(x - 256) / 256), r = 30 + R() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.28); g.fill(); } });

// ---------- materials ----------
const M = {
  sidingA: texM(sidingT('#d6e2e8', '#8a9aa4'), 3, 2, { roughness: 0.8 }), sidingB: texM(sidingT('#efe4c8', '#a89a78'), 3, 2), sidingC: texM(sidingT('#c8d8c0', '#7a8a72'), 3, 2), sidingD: texM(sidingT('#e8c8b8', '#a88878'), 3, 2), sidingE: texM(sidingT('#c8ccd8', '#7a7e8a'), 3, 2),
  roofA: texM(shingleT(10, 26), 4, 3, { roughness: 0.95 }), roofB: texM(shingleT(200, 32), 4, 3, { roughness: 0.95 }), roofC: texM(shingleT(20, 40), 4, 3, { roughness: 0.95 }),
  brick: texM(brickT(), 2, 2, { roughness: 0.9 }), asphalt: texM(asphaltT, 1, 1, { roughness: 0.95 }), concrete: texM(concreteT(), 1, 1, { roughness: 0.9 }), concreteD: texM(concreteT('#a8a296'), 1, 1, { roughness: 0.9 }),
  gravel: texM(gravelT, 1, 1, { roughness: 1 }), lawn: texM(lawnT, 1, 1, { roughness: 1, normalMap: PH.grassN, normalScale: new THREE.Vector2(0.6, 0.6) }),
  trim: toon({ color: '#f4f2ec', roughness: 0.6 }), trimD: toon({ color: '#3a3a42', roughness: 0.6 }), white: toon({ color: '#f6f3ea' }), cream: toon({ color: '#efe6d2' }),
  wood: texM(P.planks(3), 1, 1, { roughness: 0.75 }), woodFloor: texM(woodFloorT(), 3, 3, { roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.4 }), kitFloor: texM(kitFloorT, 4, 4, { roughness: 0.5 }),
  lino: texM(lino, 6, 6, { roughness: 0.35, clearcoat: 0.4 }), oak: texM(P.planks(5), 1, 1, { roughness: 0.6 }), peg: texM(pegT, 3, 1, { roughness: 0.85 }), cardboard: texM(cardboardT, 1, 1, { roughness: 0.95 }),
  steel: toon({ color: '#b8bec6', metalness: 0.75, roughness: 0.35 }), steelD: toon({ color: '#5a6068', metalness: 0.6, roughness: 0.4 }), chrome: toon({ color: '#dfe3e8', metalness: 0.9, roughness: 0.15 }),
  rubber: toon({ color: '#1e1e22', roughness: 0.8 }), black: toon({ color: '#18181c', roughness: 0.5 }), dark: toon({ color: '#2e2e34' }), rust: texM(metalT('#8a5a3a'), 1, 1, { roughness: 0.8, metalness: 0.3 }),
  metal: texM(metalT(), 1, 1, { metalness: 0.5, roughness: 0.45 }), counter: texM(counterT, 2, 1, { roughness: 0.4, clearcoat: 0.3 }), glass: toon({ color: '#cfe6f2', roughness: 0.05, specularIntensity: 1.2, transparent: true, opacity: 0.22, depthWrite: false }),
  paper: toon({ color: '#fbf8f0' }), red: toon({ color: '#c8322e', roughness: 0.45 }), green: toon({ color: '#3a7a4a', roughness: 0.5 }), yellow: toon({ color: '#e8b830', roughness: 0.5 }), orange: toon({ color: '#e0742a', roughness: 0.5 }),
  blue: toon({ color: '#2f5aa8', roughness: 0.5 }), teal: toon({ color: '#2a9a92', roughness: 0.5 }), brown: toon({ color: '#6a4428', roughness: 0.6 }), brass: toon({ color: '#d8a845', metalness: 0.75, roughness: 0.3 }),
  plasterW: texM(plasterT('#efe6d4'), 2, 2, { roughness: 0.95 }), plasterG: texM(plasterT('#d8dcd2'), 2, 2, { roughness: 0.95 }), plasterB: texM(plasterT('#cfd8e0'), 2, 2, { roughness: 0.95 }),
  wallpaper: texM(wallpaperT('#e8d8b0', '#d8c490'), 3, 2, { roughness: 0.9 }), tileW: texM(cv(256, 256, (g, w, h) => { g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8c4ba'; for (let i = 0; i <= 8; i++) { g.fillRect(i * 32, 0, 2, h); g.fillRect(0, i * 32, w, 2); } }), 4, 2, { roughness: 0.3, clearcoat: 0.4 }),
  vinylR: toon({ color: '#b8282c', roughness: 0.35, clearcoat: 0.5 }), cushion: texM(fabricT('#6a7a9a', '#3a4a6a'), 2, 2, { roughness: 1 }), bedding: texM(fabricT('#e8eef4', '#a8b8c8'), 2, 2, { roughness: 1 }),
  cabinet: toon({ color: '#c8b48a', roughness: 0.6 }), cabinetB: toon({ color: '#6f8f9f', roughness: 0.6 }), fridge: toon({ color: '#eef0ec', roughness: 0.3, clearcoat: 0.6 }), oil: toon({ color: '#d8a020', roughness: 0.4 }),
  pane: toon({ color: '#3a4e62', roughness: 0.08, specularIntensity: 1.2, clearcoat: 1, emissive: '#000000' }), paneShop: toon({ color: '#3a4e62', roughness: 0.08, specularIntensity: 1.2, clearcoat: 1, emissive: '#000000' }),
  leafHedge: toon({ color: '#3e6a2e', roughness: 1 }), mulch: toon({ color: '#5a3a26', roughness: 1 }), dirt: texM(P.dirt(7), 2, 2, { roughness: 1 }),
};
const emisC = (c, rx_ = 1, ry_ = 1) => new THREE.MeshBasicMaterial({ map: ctex(c, rx_, ry_), fog: false });
const glowM = (col) => new THREE.MeshBasicMaterial({ color: col, fog: false });
const signM = (c, o = {}) => { const m = new THREE.MeshPhysicalMaterial({ map: ctex(c), roughness: 0.9, ...o }); STD.push(m); return m; };
const dynTex = (w, h, emissive = false) => { const c = cv(w, h, () => {}), t = ctex(c); const m = emissive ? new THREE.MeshBasicMaterial({ map: t, fog: false, toneMapped: false }) : new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }); if (!emissive) STD.push(m); return { c, t, m, key: null }; };
const dynDraw = (D, key, fn) => { if (D.key === key) return; D.key = key; const g = D.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, D.c.width, D.c.height); fn(g, D.c.width, D.c.height); D.t.needsUpdate = true; };
const instP = (geo, mat, list, parent, opts = {}) => { const im = inst(geo, mat, list, opts); world.remove(im); parent.add(im); return im; };
const nocast = { cast: false };
const grp = (parent, x = 0, y = 0, z = 0, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const cyl = (rt, rb, h, n = 16) => new THREE.CylinderGeometry(rt, rb, h, n);
const lamp = (parent, x, y, z, r = 0.12, col = '#fff1cc') => { add(new THREE.SphereGeometry(r, 16, 12), glowM(col), x, y, z, parent, nocast); };
const signTex = (s, w, h, bg, fg, sz, font = 'Arial Black, Arial') => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); txt(g, s, w / 2, h / 2 + 4, sz, fg, font, 900); });
const GLOWS = []; // night-only emissive surfaces (window panes, lamp heads): {m, on, off}
const nightGlow = (col, offCol = '#3a4e62') => { const m = toon({ color: offCol, roughness: 0.1, clearcoat: 1, emissive: '#000000' }); GLOWS.push({ m, on: col }); return m; };


// =====================================================================================
// "The 'Because' Trap" — a generic 1970s university LIBRARY COPY CORNER: 10 x 8 x 3.2 m (x -5..5, z -4.2..3.8).
// Walnut-panelled back wall with a boxy cream copier (no brand, plain "COPIER" + "10¢" coin box), a "SAID YES" flip board,
// card catalog, wall clock, "PLEASE WAIT YOUR TURN" sign; orange 70s carpet; bookshelves on both side walls; a freestanding
// book stack (psychologists hide behind it) and a reading table with green lamps. No logos / brands anywhere.
// =====================================================================================
const FNT = 'MB, Arial Black, Arial', FNT2 = 'MXB, Arial Black, Arial';
const mixHex = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = [16, 8, 0].map((s) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t)); return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join(''); };
const BS = {}; // library handles

// ---------- painted textures ----------
const carpetT = cv(512, 512, (g, w, h) => { g.fillStyle = '#b8642a'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.35, 26000, '#8a4418', '#d88a46', 2);
  g.strokeStyle = '#8e4a1c'; g.lineWidth = 9; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { g.beginPath(); g.arc(x + 64, y + 64, 40, 0, 6.28); g.stroke(); g.beginPath(); g.arc(x + 64, y + 64, 16, 0, 6.28); g.stroke(); }
  g.strokeStyle = '#d8964e'; g.lineWidth = 4; for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { g.beginPath(); g.arc(x + 64, y + 64, 28, 0, 6.28); g.stroke(); } blobs(g, w, h, ['#00000012', '#ffffff0c'], 20, 30, 90, 1); });
const walnutT = cv(512, 512, (g, w, h) => { for (let i = 0; i < 8; i++) { const x = i * 64; g.fillStyle = `hsl(${22 + R() * 6},${38 + R() * 10}%,${24 + R() * 8}%)`; g.fillRect(x, 0, 64, h);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(30,14,6,${0.15 + R() * 0.2})`; g.lineWidth = 1 + R() * 1.5; g.beginPath(); const xx = x + 4 + R() * 56; g.moveTo(xx, 0); g.bezierCurveTo(xx + (R() - 0.5) * 14, h * 0.3, xx + (R() - 0.5) * 14, h * 0.7, xx + (R() - 0.5) * 8, h); g.stroke(); }
    g.fillStyle = 'rgba(16,8,4,.75)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,220,180,.08)'; g.fillRect(x + 3, 0, 3, h); } noise(g, w, h, 0.06, 5000); });
const wallpaperT2 = cv(256, 256, (g, w, h) => { g.fillStyle = '#ead8a8'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = '#d8b878'; g.fillRect(x + 8, 0, 10, h); g.fillStyle = '#c89a58'; g.fillRect(x + 22, 0, 4, h); g.fillStyle = '#e0c890'; g.fillRect(x + 30, 0, 6, h); } noise(g, w, h, 0.05, 2500); });
const tileCeilT = cv(256, 256, (g, w, h) => { g.fillStyle = '#efeae0'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.3, 9000, '#c8c2b4', '#ffffff', 1.5); g.fillStyle = '#c8c0b0'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); });
const creamT = cv(256, 256, (g, w, h) => { g.fillStyle = '#ece0c4'; g.fillRect(0, 0, w, h); noise(g, w, h, 0.08, 3000, '#c8b898', '#ffffff'); blobs(g, w, h, ['#00000008'], 8, 20, 60, 1); });
const BM = {
  carpet: texM(carpetT, 5, 4, { roughness: 1 }), walnut: texM(walnutT, 4, 1.6, { roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.5 }), paper: texM(wallpaperT2, 5, 2, { roughness: 0.95 }),
  ceil: texM(tileCeilT, 10, 8, { roughness: 1 }), cream: texM(creamT, 1, 1, { roughness: 0.45, clearcoat: 0.3 }), creamD: toon({ color: '#d8c8a4', roughness: 0.5 }), brownC: toon({ color: '#6a4228', roughness: 0.5, clearcoat: 0.2 }),
  oak: texM(P.planks(9), 1, 1, { roughness: 0.55, clearcoat: 0.25 }), oakD: texM(P.planks(4), 1, 1, { roughness: 0.6 }), glass: toon({ color: '#1e2c36', roughness: 0.05, clearcoat: 1, metalness: 0.2 }),
  orange: toon({ color: '#e8742a', roughness: 0.4, clearcoat: 0.4 }), green: toon({ color: '#3aa05a', roughness: 0.4 }), olive: toon({ color: '#6a7a3a', roughness: 0.6 }), brass: toon({ color: '#d8a845', metalness: 0.75, roughness: 0.3 }),
  lampG: toon({ color: '#1f7a4a', roughness: 0.2, clearcoat: 0.8 }), chrome: toon({ color: '#dfe3e8', metalness: 0.9, roughness: 0.18 }), sheet: toon({ color: '#fbf8f0', roughness: 0.8 }), plant: toon({ color: '#4e8a46', roughness: 0.9 }),
  pot: toon({ color: '#c8642a', roughness: 0.6 }), chair: toon({ color: '#c86a2a', roughness: 0.5, clearcoat: 0.3 }), steel: toon({ color: '#9aa0a8', metalness: 0.7, roughness: 0.35 }),
};
const cutPlane = (parent, w, h, cw, ch, x = 0, y = 0, z = 0) => { const D = dynTex(cw, ch, true); const me = add(new THREE.PlaneGeometry(w, h), D.m, x, y, z, parent, nocast); me.userData.flatNd = true; me.userData.D = D; return me; };
// bookshelf unit: width w, height h, depth d, along local x, books facing +z
const bookshelf = (parent, x, z, ry, w = 2.0, h = 2.2, d = 0.34, seed = 1, both = false) => { const sg = grp(parent, x, 0, z, ry);
  // open carcass: back (or centre divider), sides, top, plinth, shelves; books stand on the shelves facing out
  add(tbox(w, h, 0.03, 0.6), BM.oakD, 0, h / 2, both ? 0 : -d / 2 + 0.015, sg); for (const sx of [-1, 1]) add(tbox(0.035, h, d, 0.6), BM.oakD, sx * (w / 2 - 0.0175), h / 2, 0, sg); add(tbox(w, 0.04, d, 0.6), BM.oakD, 0, h - 0.02, 0, sg); add(tbox(w, 0.08, d, 0.6), BM.oakD, 0, 0.04, 0, sg);
  const L = []; const rn = P.rng(seed); const nS = Math.floor((h - 0.1) / 0.38); const bd = both ? d / 2 - 0.04 : d - 0.06;
  for (const side of (both ? [1, -1] : [1])) for (let s = 0; s < nS; s++) { let xx = -w / 2 + 0.05; while (xx < w / 2 - 0.06) { const bw = 0.025 + rn() * 0.04, bh = 0.2 + rn() * 0.11, lean = rn() < 0.06 ? 0.18 : 0, dd = bd * (0.8 + rn() * 0.2);
      L.push({ x: xx + bw / 2, y: 0.1 + s * 0.38 + bh / 2, z: both ? side * (0.015 + dd / 2) : -d / 2 + 0.03 + dd / 2, rz: lean, s: [bw, bh, dd], col: ['#8a2a2a', '#2a4a7a', '#3a6a4a', '#d8b860', '#5a3a6a', '#e8e0d0', '#7a4a22', '#c8642a', '#2a2a30', '#6a7a3a'][Math.floor(rn() * 10)] }); xx += bw + 0.003 + (rn() < 0.04 ? 0.08 : 0); } }
  instP(new THREE.BoxGeometry(1, 1, 1), toon({ color: '#ffffff', roughness: 0.7 }), L, sg);
  for (let s = 1; s < nS + 1; s++) add(tbox(w - 0.07, 0.025, d, 0.3), BM.oak, 0, 0.0875 + s * 0.38 - 0.0125 - 0.38 + 0.38, 0, sg, nocast); return sg; };
const plantPot = (parent, x, z, h = 1.2) => { const g = grp(parent, x, 0, z); add(cyl(0.2, 0.15, 0.4, 18), BM.pot, 0, 0.2, 0, g); add(cyl(0.18, 0.18, 0.02, 18), toon({ color: '#4a3424' }), 0, 0.39, 0, g, nocast);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.1 + (i % 3) * 0.06; const lf = add(new THREE.SphereGeometry(0.14, 10, 8), BM.plant, Math.cos(a) * r, 0.5 + (i / 11) * (h - 0.5), Math.sin(a) * r, g); lf.scale.set(1.25, 0.45, 0.6); lf.rotation.set(0.3 * Math.sin(i), a, 0.5 * Math.cos(i)); } return g; };
const signTexL = (lines, w, h, bg, fg, sizes, border = '#4a2a18') => cv(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = Math.max(6, w * 0.02); g.strokeRect(g.lineWidth / 2 + 4, g.lineWidth / 2 + 4, w - g.lineWidth - 8, h - g.lineWidth - 8);
  const n = lines.length; lines.forEach((s, i) => txt(g, s, w / 2, h * (i + 0.5) / n + 3, sizes[i] || sizes[0], fg, FNT, 900)); noise(g, w, h, 0.05, 1500); });

// =====================================================================================
{ const O = LIB, g = grp(world, O[0], 0, O[2]); BS.g = g; const RW = 10, z0 = -4.2, z1 = 3.8, RD = z1 - z0, zc = (z0 + z1) / 2, RH = 3.2;
  add(new THREE.PlaneGeometry(RW, RD).rotateX(-Math.PI / 2), BM.carpet, 0, 0, zc, g, nocast); add(new THREE.PlaneGeometry(RW, RD).rotateX(Math.PI / 2), BM.ceil, 0, RH, zc, g, nocast);
  // back wall: walnut panelling full height + cream chair rail; side + front walls: wallpaper over a walnut wainscot
  { const wg = grp(g, 0, 0, z0, 0); add(new THREE.PlaneGeometry(RW, RH), BM.walnut, 0, RH / 2, 0, wg, nocast); add(tbox(RW, 0.12, 0.03, 0.5), BM.oakD, 0, 0.06, 0.015, wg, nocast); add(tbox(RW, 0.1, 0.05, 0.5), BM.oakD, 0, RH - 0.05, 0.025, wg, nocast); }
  for (const [x, z, w, ry] of [[-5, zc, RD, Math.PI / 2], [5, zc, RD, -Math.PI / 2], [0, z1, RW, Math.PI]]) { const wg = grp(g, x, 0, z, ry); add(new THREE.PlaneGeometry(w, RH - 1.0), BM.paper, 0, 1.0 + (RH - 1.0) / 2, 0, wg, nocast);
    add(new THREE.PlaneGeometry(w, 1.0), BM.walnut, 0, 0.5, 0.004, wg, nocast); add(tbox(w, 0.06, 0.05, 0.5), BM.oakD, 0, 1.0, 0.025, wg, nocast); add(tbox(w, 0.1, 0.03, 0.5), BM.oakD, 0, 0.05, 0.016, wg, nocast); }
  // fluorescent ceiling panels
  for (const x of [-2.6, 0, 2.6]) for (const z of [-2.8, -0.2, 2.4]) { add(box(1.24, 0.03, 0.62), toon({ color: '#d8d4c8' }), x, RH - 0.016, z, g, nocast); add(new THREE.PlaneGeometry(1.16, 0.54).rotateX(Math.PI / 2), glowM('#fbf8ec'), x, RH - 0.034, z, g, nocast); }

  // ---------------- the COPIER (generic 1970s console copier) ----------------
  { const C = B_.cop, cg = grp(g, C[0], 0, C[2]); BS.cop = cg; const W = 1.25, D = 0.74;
    add(tbox(W, 0.62, D, 0.5), BM.cream, 0, 0.31 + 0.04, 0, cg); add(tbox(W - 0.06, 0.04, D - 0.06, 0.5), BM.brownC, 0, 0.02, 0, cg); // cabinet + plinth
    add(tbox(W + 0.02, 0.06, D + 0.02, 0.5), BM.brownC, 0, 0.69, 0, cg); // brown band
    add(tbox(W, 0.2, D, 0.5), BM.cream, 0, 0.82, 0, cg); // upper housing (platen top at .92)
    add(box(0.86, 0.006, 0.5), BM.glass, -0.12, 0.923, -0.02, cg, nocast); // platen glass
    // paper drawer fronts + handles
    for (const [y, hh] of [[0.48, 0.2], [0.22, 0.2]]) { add(tbox(W - 0.1, hh - 0.02, 0.012, 0.4), BM.creamD, 0, y, D / 2 + 0.006, cg, nocast); add(box(0.3, 0.025, 0.03), BM.chrome, 0, y + 0.03, D / 2 + 0.02, cg, nocast); }
    const lab = add(new THREE.PlaneGeometry(0.34, 0.07), signM(signTex('COPIER', 340, 70, '#6a4228', '#f4e6c0', 46, FNT)), -0.38, 0.69, D / 2 + 0.012, cg, nocast);
    // control panel (front-right, slanted) with buttons + READY lamp
    { const pg = grp(cg, 0.44, 0.93, 0.12); pg.rotation.x = -0.35; add(tbox(0.32, 0.03, 0.42, 0.3), BM.brownC, 0, 0.0, 0, pg); for (let i = 0; i < 4; i++) add(cyl(0.022, 0.022, 0.022, 12), [BM.orange, BM.orange, BM.creamD, BM.creamD][i], -0.09 + (i % 2) * 0.09, 0.02, -0.08 + Math.floor(i / 2) * 0.09, pg, nocast);
      BS.goBtn = add(cyl(0.04, 0.04, 0.03, 16), BM.green, 0.06, 0.025, 0.12, pg, nocast); BS.readyM = new THREE.MeshBasicMaterial({ color: '#3a6a3a', fog: false }); add(new THREE.SphereGeometry(0.017, 10, 8), BS.readyM, 0.1, 0.025, -0.13, pg, nocast);
      const ct = cutPlane(pg, 0.12, 0.05, 240, 100, -0.05, 0.017, 0.16); ct.rotation.x = -Math.PI / 2; BS.counterD = ct.userData.D; }
    // coin box on the right side
    { const kg = grp(cg, W / 2 + 0.09, 0.72, 0.1); add(tbox(0.16, 0.3, 0.2, 0.2), BM.steel, 0, 0, 0, kg); add(box(0.06, 0.008, 0.02), M.black, 0, 0.08, 0.1, kg, nocast);
      add(new THREE.PlaneGeometry(0.13, 0.08), signM(signTex('10\u00a2', 160, 100, '#f2c23a', '#2a1a10', 70, FNT)), 0, -0.04, 0.102, kg, nocast); }
    // hinged lid (pivot at the back edge), output tray on the left with a sheet stack
    { const lg = grp(cg, -0.12, 0.93, -D / 2 + 0.03); BS.lid = lg; add(tbox(0.96, 0.035, 0.6, 0.4), BM.brownC, 0, 0.018, 0.31, lg); add(box(0.2, 0.02, 0.03), BM.chrome, 0, 0.03, 0.6, lg, nocast); }
    BS.scan = add(new THREE.PlaneGeometry(0.06, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#d8ffe8', fog: false, transparent: true, opacity: 0, toneMapped: false }), -0.12, 0.928, -0.02, cg, nocast); BS.scan.userData.ndSkip = true;
    { const tg = grp(cg, -W / 2 - 0.2, 0.62, 0.0); add(tbox(0.4, 0.015, 0.36, 0.3), BM.creamD, 0, 0, 0, tg); for (const s of [-1, 1]) add(box(0.4, 0.05, 0.012), BM.creamD, 0, 0.025, s * 0.18, tg, nocast); add(box(0.012, 0.06, 0.36), BM.creamD, -0.2, 0.03, 0, tg, nocast);
      BS.outS = []; for (let i = 0; i < 12; i++) { const s = add(box(0.21, 0.004, 0.28), BM.sheet, 0.02 + (i % 3) * 0.005, 0.012 + i * 0.006, (i % 2) * 0.006, tg, nocast); s.rotation.y = (i % 3 - 1) * 0.04; s.visible = false; BS.outS.push(s); } }
    // a paper ream box + waste basket beside it
    add(tbox(0.32, 0.22, 0.24, 0.3), M.cardboard, -1.2, 0.11, 0.05, cg); add(tbox(0.3, 0.2, 0.22, 0.3), M.cardboard, -1.18, 0.33, 0.06, cg).rotation.y = 0.2;
    add(new THREE.CylinderGeometry(0.15, 0.12, 0.34, 18, 1, true), toon({ color: '#6a7a3a', roughness: 0.6, side: THREE.DoubleSide }), 0.95, 0.17, 0.22, cg); }
  // signs over / next to the copier
  add(new THREE.PlaneGeometry(0.9, 0.36), signM(signTexL(['COPIES 10\u00a2'], 600, 240, '#f4e6c0', '#4a2a18', [104])), B_.cop[0], 1.72, -4.17, g, nocast);
  add(new THREE.PlaneGeometry(0.6, 0.36), signM(signTexL(['PLEASE WAIT', 'YOUR TURN'], 500, 300, '#fbf6e6', '#a8322e', [64, 64])), 0.5, 2.02, -4.17, g, nocast);
  { const ck = grp(g, -0.05, 2.45, -4.16); add(cyl(0.2, 0.2, 0.04, 32).rotateX(Math.PI / 2), BM.brownC, 0, 0, 0, ck, nocast); add(new THREE.CircleGeometry(0.17, 32), signM(cv(256, 256, (q, w, h) => { q.fillStyle = '#fbf6e6'; q.fillRect(0, 0, w, h); q.fillStyle = '#2a1a10'; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.fillRect(128 + Math.cos(a) * 104 - 5, 128 + Math.sin(a) * 104 - 5, 10, 10); } })), 0, 0, 0.022, ck, nocast);
    BS.hands = [0.11, 0.15].map((L, i) => { const hg = grp(ck, 0, 0, 0.03 + i * 0.004); add(box(0.012, L, 0.004), M.black, 0, L / 2 - 0.01, 0, hg, nocast); return hg; }); }
  // ---------------- SAID YES board (back wall, left of the copier) ----------------
  { const B = B_.board, bg = grp(g, B[0], B[1], B[2]); add(tbox(1.42, 2.02, 0.06, 0.4), BM.oakD, 0, 0, 0, bg); const bd = cutPlane(bg, 1.3, 1.9, 720, 1052, 0, 0, 0.032); BS.boardD = bd.userData.D;
    for (const s of [-1, 1]) add(cyl(0.03, 0.03, 0.06, 10).rotateX(Math.PI / 2), BM.brass, s * 0.62, 0.93, 0.04, bg, nocast); }
  // ---------------- card catalog ----------------
  { const C = B_.catalog, cg = grp(g, C[0], 0, C[2]); add(tbox(0.9, 1.15, 0.48, 0.4), BM.oak, 0, 0.575 + 0.1, 0, cg); for (const s of [-1, 1]) add(box(0.06, 0.1, 0.44), BM.oakD, s * 0.4, 0.05, 0, cg);
    const L = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) L.push({ x: -0.32 + c * 0.213, y: 0.24 + r * 0.17, z: 0.245, s: [0.19, 0.14, 0.02] }); instP(new THREE.BoxGeometry(1, 1, 1), BM.oak, L, cg, nocast);
    instP(new THREE.BoxGeometry(1, 1, 1), BM.brass, L.map((o) => ({ ...o, y: o.y - 0.025, z: 0.258, s: [0.06, 0.02, 0.015] })), cg, nocast);
    instP(new THREE.BoxGeometry(1, 1, 1), M.paper, L.map((o) => ({ ...o, y: o.y + 0.035, z: 0.257, s: [0.07, 0.03, 0.005] })), cg, nocast);
    plantPot(g, C[0] + 0.85, C[2] + 0.15, 1.35); }
  // ---------------- bookshelves (side walls + behind) + freestanding stack ----------------
  for (let i = 0; i < 4; i++) bookshelf(g, -4.82, -3.1 + i * 2.05, Math.PI / 2, 2.0, 2.3, 0.34, 10 + i);
  for (let i = 0; i < 4; i++) bookshelf(g, 4.82, -3.1 + i * 2.05, -Math.PI / 2, 2.0, 2.3, 0.34, 20 + i);
  bookshelf(g, 3.55, -4.02, 0, 2.2, 2.3, 0.34, 30); bookshelf(g, -4.22, -4.02, 0, 1.15, 2.3, 0.34, 31);
  { const S = B_.stack; bookshelf(g, S[0], S[2], Math.PI / 2, 1.8, 2.0, 0.5, 40, true); add(tbox(0.04, 2.0, 0.54, 0.4), BM.oak, S[0], 1.0, S[2] + 0.92, g); add(new THREE.PlaneGeometry(0.3, 0.12), signM(signTex('150-199', 300, 120, '#fbf6e6', '#2a1a10', 60, FNT)), S[0], 1.75, S[2] + 0.945, g, nocast); }
  // ---------------- reading table + green lamps + chairs ----------------
  { const T0 = B_.table, tg = grp(g, T0[0], 0, T0[2]); add(tbox(1.8, 0.05, 0.9, 0.5), BM.oak, 0, 0.74, 0, tg); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(tbox(0.06, 0.72, 0.06, 0.3), BM.oakD, sx * 0.82, 0.36, sz * 0.38, tg);
    for (const sx of [-0.45, 0.45]) { const lg = grp(tg, sx, 0.765, 0); add(cyl(0.06, 0.07, 0.02, 14), BM.brass, 0, 0, 0, lg); add(cyl(0.008, 0.008, 0.3, 6), BM.brass, 0, 0.15, 0, lg, nocast);
      const sh = add(new THREE.CylinderGeometry(0.05, 0.12, 0.12, 18, 1, true, 0, Math.PI), BM.lampG, 0, 0.32, 0, lg, nocast); sh.rotation.z = Math.PI / 2; sh.rotation.y = Math.PI / 2; sh.material.side = THREE.DoubleSide; lamp(lg, 0, 0.29, 0, 0.03, '#fff1cc'); }
    for (const [x, z, ry] of [[-0.5, 0.7, Math.PI], [0.5, 0.7, Math.PI], [-0.5, -0.7, 0], [0.5, -0.7, 0]]) { const cg = grp(tg, x, 0, z, ry); add(tbox(0.42, 0.05, 0.42, 0.3), BM.chair, 0, 0.45, 0, cg); add(tbox(0.42, 0.4, 0.04, 0.3), BM.chair, 0, 0.72, -0.2, cg); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(cyl(0.012, 0.012, 0.45, 6), BM.chrome, a * 0.18, 0.225, b * 0.18, cg, nocast); }
    for (let k = 0; k < 3; k++) add(box(0.24, 0.04, 0.17), toon({ color: ['#8a2a2a', '#2a4a7a', '#3a6a4a'][k] }), -0.1 + k * 0.03, 0.785 + k * 0.04, 0.1, tg).rotation.y = k * 0.3; }
  plantPot(g, -4.4, 3.2, 1.5); plantPot(g, 4.4, 3.2, 1.5);
  BS.copL = new THREE.PointLight('#c8ffe0', 0, 4.5, 1.6); BS.copL.position.set(B_.cop[0], 1.25, B_.cop[2] + 0.6); g.add(BS.copL);
}

// ---------- dynamic painters ----------
const flipDigit = (q, x, y, w, h, cur, nxt, t, dim = false) => { const mid = y + h / 2; const half = (ch, top, sy = 1) => { q.save(); q.beginPath(); q.rect(x, top ? y : mid, w, h / 2); q.clip();
    q.translate(0, mid); q.scale(1, sy); q.translate(0, -mid); q.fillStyle = top ? '#2c3650' : '#252e46'; q.beginPath(); q.roundRect(x, y, w, h, 12); q.fill(); q.fillStyle = dim ? '#5a6688' : '#fbf6e6'; q.font = `900 ${h * 0.78}px ${FNT}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(ch, x + w / 2, mid + h * 0.04); q.restore(); };
  if (!(t > 0) || cur === nxt) { half(cur, true); half(cur, false); }
  else { half(nxt, true); half(cur, false); if (t < 0.5) half(cur, true, 1 - 2 * t); else half(nxt, false, 2 * t - 1); }
  q.fillStyle = '#0c1020'; q.fillRect(x, mid - 2, w, 4); };
// SAID YES board: v[r][c] (r: 0 no reason, 1 real, 2 fake; c: 0 = 5 pages, 1 = 20 pages), null = blank "--"; hi[r][c] 0..1 highlight; hc[r][c] colour
const ROWS = [['NO REASON', '"MAY I GO FIRST?"', null], ['REAL REASON', '"I\'M IN A RUSH"', '#3aa05a'], ['FAKE REASON', '"I HAVE TO MAKE COPIES"', '#e0463a']];
const boardDraw = (D, st) => dynDraw(D, JSON.stringify(st), (q, w, h) => { q.fillStyle = '#18203a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#3a4870'; q.lineWidth = 10; q.strokeRect(5, 5, w - 10, h - 10);
  q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = `900 92px ${FNT}`; q.lineJoin = 'round'; q.lineWidth = 12; q.strokeStyle = '#0c1020'; q.strokeText('SAID YES', w / 2, 82); q.fillStyle = '#f2c23a'; q.fillText('SAID YES', w / 2, 82);
  const CX = [200, 520]; q.font = `900 40px ${FNT}`; q.fillStyle = '#cfd8f0'; ['5 PAGES', '20 PAGES'].forEach((s, c) => { const a = st.colA ? st.colA[c] : 1; q.globalAlpha = 0.35 + 0.65 * a; q.fillText(s, CX[c], 168); }); q.globalAlpha = 1;
  ROWS.forEach(([lab, quote, col], r) => { const y0 = 205 + r * 280; q.fillStyle = '#222c4a'; q.fillRect(26, y0, w - 52, 74);
    q.font = `900 36px ${FNT}`; q.fillStyle = col || '#cfd8f0'; q.textAlign = 'left'; q.fillText(lab, 44, y0 + 26); q.font = `800 26px ${FNT2}`; q.fillStyle = '#9fb0d8'; q.fillText(quote, 44, y0 + 56); q.textAlign = 'center';
    for (let c = 0; c < 2; c++) { const v = st.v[r][c], hk = (st.hi && st.hi[r][c]) || 0, x0 = CX[c] - 140, cy = y0 + 92;
      if (hk > 0) { q.save(); q.shadowColor = st.hc ? st.hc[r][c] : '#f2c23a'; q.shadowBlur = 40 * hk; q.strokeStyle = st.hc ? st.hc[r][c] : '#f2c23a'; q.lineWidth = 8 + 6 * hk; q.beginPath(); q.roundRect(x0 - 8, cy - 8, 296, 166, 18); q.stroke(); q.restore(); }
      if (v == null) { flipDigit(q, x0, cy, 96, 150, '-', '-', 0, true); flipDigit(q, x0 + 102, cy, 96, 150, '-', '-', 0, true); q.font = `900 76px ${FNT}`; q.fillStyle = '#5a6688'; q.fillText('%', x0 + 244, cy + 80); continue; }
      const n = Math.floor(v + 1e-6), t = v - n, a = String(Math.min(99, n)).padStart(2, '0'), b = String(Math.min(99, n + 1)).padStart(2, '0');
      for (let i = 0; i < 2; i++) flipDigit(q, x0 + i * 102, cy, 96, 150, a[i], b[i], t > 0.001 ? t : 0); q.font = `900 76px ${FNT}`; q.fillStyle = '#fbf6e6'; q.fillText('%', x0 + 244, cy + 80); } });
  if (st.same > 0) { q.save(); q.globalAlpha = Math.min(1, st.same * 2); const x = 520, y1 = 205 + 92 + 75, y2 = 205 + 560 + 92 + 75; q.strokeStyle = '#e0463a'; q.lineWidth = 10; q.lineCap = 'round';
    q.beginPath(); q.moveTo(x + 150, y1); q.lineTo(x + 170, y1); q.lineTo(x + 170, y2); q.lineTo(x + 150, y2); q.stroke(); q.fillStyle = '#e0463a'; q.strokeStyle = '#0c1020'; q.lineWidth = 6; q.beginPath(); q.roundRect(x - 105, 205 + 280 + 6, 210, 62, 14); q.fill(); q.stroke();
    q.font = `900 46px ${FNT}`; q.fillStyle = '#ffffff'; q.fillText('= SAME', x, 205 + 280 + 39); q.restore(); }
  q.font = `800 22px ${FNT2}`; q.fillStyle = '#6a78a0'; q.fillText('LANGER, BLANK & CHANOWITZ  1978', w / 2, h - 28); });
const counterDraw = (D, n) => dynDraw(D, 'c' + n, (q, w, h) => { q.fillStyle = '#1a1210'; q.fillRect(0, 0, w, h); q.font = `900 80px ${FNT}`; q.fillStyle = '#ff6a3a'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(n).padStart(3, '0'), w / 2, h / 2 + 4); });

// ---------- wipe occluders (an object crossing just in front of the lens = hidden cut) ----------
const spineT = (col, r) => cv(64, 512, (q, w, h) => { q.fillStyle = col; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(0,0,0,.25)'; q.fillRect(0, 0, 6, h); q.fillRect(w - 6, 0, 6, h);
  q.fillStyle = '#e8c45a'; for (const y of [40, 56, h - 60, h - 44]) q.fillRect(4, y, w - 8, 6); q.fillStyle = 'rgba(0,0,0,.35)'; q.fillRect(12, 150 + r * 60, w - 24, 160); q.fillStyle = '#e8c45a'; for (let k = 0; k < 4; k++) q.fillRect(20, 170 + r * 60 + k * 34, w - 40, 10); noise(q, w, h, 0.08, 800); });
const WIPE = {}; const wipeG = new THREE.Group(); scene.add(wipeG);
{ const mk = (k, g) => { wipeG.add(g); g.visible = false; g.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.userData.wipe = true; o.renderOrder = 10; } }); WIPE[k] = g; };
  // a tall row of book spines (a book cart passing the lens)
  const bg = new THREE.Group(); const rn = P.rng(99); let x = -0.6; while (x < 0.6) { const bw = 0.06 + rn() * 0.07; const col = ['#8a2a2a', '#2a4a7a', '#3a6a4a', '#d8b860', '#c8642a', '#5a3a6a'][Math.floor(rn() * 6)]; const m = add(box(bw, 1.6, 0.2), toon({ color: '#ffffff', map: ctex(spineT(col, rn())), roughness: 0.7 }), x + bw / 2, 0, 0, bg, nocast); x += bw + 0.004; }
  mk('books', bg); }

// ---------- per-frame world state ----------
const SETS = { lib: [BS.g] };
let _lastSet = '';
function worldState(S, f) {
  extraL.intensity = 0; scrL.intensity = 0; bulbL.intensity = 0;
  if (S.set !== _lastSet) { _lastSet = S.set; for (const k in SETS) for (const g of SETS[k]) g.visible = (k === S.set); }
  const C = S.cop || {}; BS.lid.rotation.x = -(C.lid || 0) * 1.1; const sc = C.scan; BS.scan.material.opacity = sc == null ? 0 : Math.min(1, 1.2 * Math.sin(Math.PI * Math.min(1, Math.max(0, (sc + 1) / 2))) + 0.2);
  BS.scan.position.x = -0.12 + (sc || 0) * 0.42; BS.copL.intensity = (C.glow || 0) * 6; BS.readyM.color.set((C.ready ?? 1) > 0.5 ? '#6aff7a' : '#3a6a3a');
  BS.outS.forEach((s, i) => { s.visible = i < (C.out || 0); }); counterDraw(BS.counterD, C.count || 0); BS.goBtn.position.y = 0.025 - (C.press || 0) * 0.012;
  BS.hands[0].rotation.z = -f * 0.0006 - 1.1; BS.hands[1].rotation.z = -f * 0.0072 - 0.4;
  const B = S.board || { v: [[null, null], [null, null], [null, null]] }; boardDraw(BS.boardD, B);
  // ---- wipes ----
  for (const k in WIPE) WIPE[k].visible = false;
  const wp = S.wipe; if (wp && WIPE[wp.kind]) { const g = WIPE[wp.kind]; g.visible = true; camera.getWorldDirection(_fwd); _rt.set(1, 0, 0).applyQuaternion(camera.quaternion); _up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const d = wp.d ?? 0.6; g.position.copy(camera.position).addScaledVector(_fwd, d).addScaledVector(_rt, wp.x * d * 2.2).addScaledVector(_up, (wp.y || 0) * d); g.quaternion.copy(camera.quaternion); if (wp.spin) g.rotateZ(wp.spin); }
}
// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const rtAO = new THREE.WebGLRenderTarget(W, H, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, ao: { value: rtAO.texture }, aoK: { value: 0.75 }, expo: { value: 1.12 }, warm: { value: new THREE.Color('#fff1dc') }, cool: { value: new THREE.Color('#e8ecfa') }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, flashCol: { value: new THREE.Color(1, 1, 1) } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd, ao; uniform vec2 res; uniform float px, sat, vig, flash, aoK, expo; uniform vec3 fogCol, lift, gain, warm, cool, flashCol; varying vec2 vUv;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14), 0., 1.); }
  float aoAt(vec2 uv, float d0){ float s = 0., w = 0.; for (int j=0;j<4;j++) for (int i=0;i<4;i++){ vec2 o = (vec2(float(i),float(j))-1.5)*1.6/res; float dd = abs(texture2D(nd, uv+o).a); float wt = (dd > 0. && abs(dd-d0)/d0 < .08) ? 1. : .0; s += texture2D(ao, uv+o).r*wt; w += wt; } return w > 0. ? s/w : 1.; }
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01 || c.g > 1.5) return 0.; bool lf = c.a < 0.; float d = abs(c.a); vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = abs(s.a); bool slf = s.a < 0.; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue; if (s.g > 1.5) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      if (lf && slf) e = max(e, smoothstep(.05, .11, (ds - d)/d) * .8);
      else e = max(e, smoothstep(.006 + d * .0009, .02 + d * .0012, (ds - d)/d));
      if (!card && !lf && !slf && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    vec4 ndc = texture2D(nd, vUv); ndc.a = abs(ndc.a); bool isCard = dot(ndc.rgb, ndc.rgb) < .01 && ndc.a > 0.;
    if (!isCard) { float a = (ndc.a > 0.) ? aoAt(vUv, ndc.a) : 1.; c *= mix(1., a, aoK * (1. - smoothstep(22., 60., ndc.a)));
      vec3 tm = aces(c*expo*1.12); tm = pow(tm, vec3(1./1.06)); float L0 = dot(tm, vec3(.299,.587,.114));
      tm *= mix(cool, warm, smoothstep(.15, .75, L0)); tm = max(mix(vec3(L0), tm, 1.07), 0.); c = ndc.a > 0. ? tm : c; }
    else { c *= 1.03; }
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, flashCol, max(flash, 0.));
    gl_FragColor = vec4(c,1.); }` }));
const aoU = { nd: { value: rtNd.texture }, tanY: { value: 0.36 }, aspect: { value: W / H }, radius: { value: 1.0 }, res: { value: new THREE.Vector2(W, H) } };
const aoScene = fs(new THREE.ShaderMaterial({ uniforms: aoU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D nd; uniform float tanY, aspect, radius; uniform vec2 res; varying vec2 vUv;
  vec3 vpos(vec2 uv, float d){ vec2 n = uv*2.-1.; return vec3(n.x*tanY*aspect*d, n.y*tanY*d, -d); }
  void main(){ vec4 c = texture2D(nd, vUv); float d = abs(c.a);
    if (d <= 0. || dot(c.rgb,c.rgb) < .01) { gl_FragColor = vec4(1.); return; }
    vec3 n = normalize(c.rgb*2.-1.); vec3 P = vpos(vUv, d) + n*.02*d*.01;
    vec2 ip = mod(floor(gl_FragCoord.xy), 4.); float rot = (ip.x*4. + mod(ip.y*3., 4.)*1.)*.3927 + ip.y*1.57;
    vec3 t = normalize(cross(n, abs(n.y) < .95 ? vec3(0.,1.,0.) : vec3(1.,0.,0.))), b = cross(n, t);
    float R = radius * clamp(d/6., .6, 3.), occ = 0.;
    for (int i=0;i<12;i++){ float fi = float(i), h = (fi+.5)/12.; float a = fi*2.39996 + rot;
      vec3 dir = (t*cos(a) + b*sin(a))*sqrt(1.-h*h*.6) + n*(.25+.75*fract(fi*.618));
      vec3 S = P + normalize(dir)*R*mix(.12, 1., h*h);
      vec2 su = vec2(S.x/(-S.z)/(tanY*aspect), S.y/(-S.z)/tanY)*.5+.5;
      if (su.x < 0. || su.x > 1. || su.y < 0. || su.y > 1.) continue;
      float sd = abs(texture2D(nd, su).a); if (sd <= 0.) continue;
      float diff = -S.z - sd; occ += step(.03*R, diff) * smoothstep(0., 1., R*1.6/max(abs(d - sd), 1e-3)); }
    float ao = clamp(1. - occ/12.*1.5, 0., 1.); gl_FragColor = vec4(vec3(ao), 1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = abs(texture2D(nd, uv).a); if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
dofScene.children[0].material.toneMapped = false;


// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
const bulbL = lantern, scrL = spot; // reuse the two point lights: hanging bulb / CRT glow
const extraL = new THREE.PointLight('#ffd08a', 0, 12, 1.4); scene.add(extraL);
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); sun.color.set(L.sun); sun.intensity = L.sunI * (L.sunK ?? 1.4); hemi.intensity = L.hemi * (L.hemiK ?? 0.3);
  for (const m of STD) { m.envMap = PH.env; m.envMapIntensity = L.envI ?? 0.3; }
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  skyU.tint.value.set(L.skyTint || '#ffffff'); skyU.expo.value = L.skyExpo ?? 1.15; skyU.skySat.value = L.skySat ?? 1.1; skyU.haze.value.set(L.haze || L.fog); skyU.night.value = L.night || 0; skyU.stars.value = L.stars || 0; skyU.moon.value = L.moon || 0;
  skyU.top.value.set(L.skyTop || '#0b1740'); skyU.hor.value.set(L.skyHor || '#3a5a9a'); skyU.hazeH.value = L.hazeH ?? 0.05;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.yaw.value = SKY_SUN_U - 0.5 - az / (2 * Math.PI); skyU.moonDir.value.set(Math.cos(rx(L.moonEl ?? 30)) * Math.cos(rx(L.moonAz ?? 200)), Math.sin(rx(L.moonEl ?? 30)), Math.cos(rx(L.moonEl ?? 30)) * Math.sin(rx(L.moonAz ?? 200)));
  sun.position.copy(focus).addScaledVector(tmpV, 120); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
}
const _fwd = new THREE.Vector3(), _rt = new THREE.Vector3(), _up = new THREE.Vector3();

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  const used = {}; const th = Math.tan(rx(cam.fov / 2));
  list.forEach((a, i) => { const d = Math.max(0.05, Math.hypot(cam.position.x - a.x, cam.position.y - a.y - 1.1 * (a.s || 1), cam.position.z - a.z)), px = (a.s || 1) * 2.25 / (2 * d * th) * H;
    const res = a.res ?? (px > 1500 ? 1 : px > 750 ? 0.6 : 0.4); used[res] = (used[res] ?? -1) + 1; const c = getCard(used[res], res);
    c.draw(a.key, a.draw, a._fx || a.flat ? null : (a.flip ? CARDSH.flip : CARDSH.n));
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z); const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, (a.fixedYaw ?? Math.atan2(cam.position.x - a.x, cam.position.z - a.z)) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.transparent = true; c.mat.depthTest = a.noDepth ? false : true; c.mesh.castShadow = a.shadow !== false; c.mesh.renderOrder = a.order || 2;
    const gr = a.ground ?? a.y; if (a.blob !== false && a.y < gr + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, gr + 0.02, a.z); c.blob.scale.set(1.05 * s * (a.blobW || 1), 0.62 * s * (a.blobW || 1), 1); } });
}
const CARDSH = { n: null, flip: null };
const setCardShade = (L) => { const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), sx = tmpV.dot(right), side = Math.abs(sx) < 0.08 ? 1 : Math.sign(sx);
  const rim = new THREE.Color(L.rimCol || '#ffa85c'), base = { rim: [rim.r * 255, rim.g * 255, rim.b * 255], rimI: L.rimI ?? 1.0, coreI: L.coreI ?? 0.55 };
  const mk = (sgn) => ({ ...base, vx: 0.91 * sgn, vy: -0.41, key: (sgn > 0 ? 'R' : 'L') + (L.rimCol || '') + base.rimI + base.coreI }); CARDSH.n = mk(side); CARDSH.flip = mk(-side); };
const flatNd = new THREE.ShaderMaterial({ vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`, fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,.5,1.,vD); }` });
const swapForNd = (on) => { scene.traverse((o) => { if (!o.isMesh && !o.isPoints) return;
  if (on) { o.userData.mat0 = o.material; if (o.userData.ndSkip || o.isPoints) { o.userData.vis0 = o.visible; o.visible = false; return; } if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || (o.userData.flatNd ? flatNd : ndMat); }
  else { o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } }); };
// screen-space overlay (camcorder viewfinder etc.)
const OVC = document.createElement('canvas'); OVC.width = W; OVC.height = H; const ovTex = new THREE.CanvasTexture(OVC); ovTex.colorSpace = THREE.SRGBColorSpace;
const ovScene = fs(new THREE.MeshBasicMaterial({ map: ovTex, transparent: true, depthTest: false, depthWrite: false })); let ovKey = '';

const PT = (k) => { if (!window.PROF) return; renderer.getContext().finish(); const n = performance.now(); window.PROF[k] = (window.PROF[k] || 0) + n - (window._pt || n); window._pt = n; };
window.renderFrame = (f) => { PT('idle');
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const Wd = worldAt(f); worldState(Wd, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  PT('state'); setCardShade(L); drawActors([...depen(actorsAt(f, T), f), ...fxAt(f, T).map((a) => ({ ...a, _fx: 1 }))], camera); PT('cards');
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera); PT('color');
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false); PT('nd');
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { renderer.setRenderTarget(null); renderer.render(fs(new THREE.MeshBasicMaterial({ map: rtNd.texture })), fsCam); return true; }
  aoU.tanY.value = Math.tan(rx(camera.fov / 2)); renderer.setRenderTarget(rtAO); renderer.render(aoScene, fsCam); PT('ao');
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.aoK.value = L.aoK ?? 0.95; inkU.expo.value = L.expo ?? 1.0; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.flashCol.value.set(C.flashCol || '#ffffff'); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam); PT('ink');
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam); PT('dof');
  const ov = overlayAt(f); if (ov) { if (ov.key !== ovKey) { ovKey = ov.key; const g = OVC.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); ov.draw(g, W, H); ovTex.needsUpdate = true; }
    const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(ovScene, fsCam); renderer.autoClear = ac; }
  PT('ov'); return true;
};
window.TOTAL = TOTAL; window.DBG = { proj: (k) => { const c = cards.find((c) => c.key.startsWith(k)); c.mesh.updateMatrixWorld(); const v = c.mesh.localToWorld(new THREE.Vector3(0, 0.4, 0)).project(camera); return [v.x.toFixed(2), v.y.toFixed(2), v.z.toFixed(3), c.mesh.renderOrder, c.mat.depthTest, c.mat.opacity, c.mat.transparent, scene.children.includes(c.mesh)].join(","); }, canv: (k) => { const c = cards.find((c) => c.key.startsWith(k)); const d = c.g.getImageData(0, 0, c.W, c.H).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) n++; return n + "/" + (d.length / 4) + " vis " + c.mesh.visible + " rot " + c.mesh.rotation.toArray().slice(0,3).map(v=>(+v).toFixed(2)); }, cards: () => cards.filter((c) => c.mesh.visible).map((c) => ({ key: c.key.slice(0, 30), res: c.res, p: c.mesh.position.toArray().map((v) => +v.toFixed(2)), s: c.mesh.scale.x })) };
// decals: small planes sitting on walls/props get a depth bias toward the camera (kills z-fighting shimmer); materials shared with solid meshes are left alone
{ scene.updateMatrixWorld(true); const good = new Set(), bad = new Set(); let n = 0;
  scene.traverse((o) => { if (!o.isMesh || !o.material || Array.isArray(o.material) || o === sky || o.userData.sky || o.userData.cloud) return; if (cards.some((c) => c.mesh === o || c.blob === o)) return;
    let ok = false; if (o.geometry && o.geometry.type === 'PlaneGeometry') { const b = new THREE.Box3().setFromObject(o), z = b.getSize(new THREE.Vector3()); const vert = Math.min(z.x, z.z) < 0.002 && z.y > 0.002, horiz = z.y < 0.002;
      ok = (vert && z.y * Math.max(z.x, z.z) < 30) || (horiz && z.x * z.z < 2.5); }
    (ok ? good : bad).add(o.material); });
  for (const m of good) if (!bad.has(m)) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; m.needsUpdate = true; n++; }
  window.DECALS = n; }
window.ready = true;
// ---- collision audit (debug only) ----
const _bx = new THREE.Box3(), _pv = new THREE.Vector3();
const _visible = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
let _boxCache = { set: null, boxes: [] };
const _setBoxes = (setName) => { if (_boxCache.set === setName) return _boxCache.boxes; const boxes = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => { if (!o.isMesh || o === sky || o.userData.sky || o.userData.cloud) return; if (cards.some((c) => c.mesh === o || c.blob === o)) return; if (!_visible(o)) return;
    if (o.material && (o.material.transparent && o.material.depthWrite === false)) return;
    _bx.setFromObject(o); const sz = _bx.getSize(_pv); if (sz.y < 0.06) return; if (sz.x > 40 || sz.z > 40) return;
    boxes.push({ b: _bx.clone(), o, sz: [sz.x, sz.y, sz.z].map((v) => +v.toFixed(2)) }); });
  _boxCache = { set: setName, boxes }; return boxes; };
window.DEP = (f) => { const S = shotAt(f), C = camAt(f); camera.position.set(...C.pos); worldState(worldAt(f), f); _dpKey = null; const L = actorsAt(f, T); const D = depen(L, f); return { n: _dpBoxes.length, a: L.map((a, i) => [a.key.split('{')[0], a.x, a.z, D[i].x, D[i].z, a.y]) }; };
window.COLL = (f) => { const S = shotAt(f), C = camAt(f); camera.position.set(...C.pos); const Wd = worldAt(f); worldState(Wd, f);
  _boxCache.set = null; const boxes = _setBoxes(S.set + '|' + f); const out = [];
  for (const a of depen(actorsAt(f, T), f)) { if (a.y > 3 || a.flat) continue; const s = a.s || 1; const yaw = Math.atan2(C.pos[0] - a.x, C.pos[2] - a.z); const rx_ = Math.cos(yaw), rz_ = -Math.sin(yaw);
    const hits = new Map();
    for (const u of [-0.24, -0.12, 0, 0.12, 0.24]) for (const h of [0.15, 0.5, 0.9, 1.3, 1.65]) { const p = new THREE.Vector3(a.x + rx_ * u * s, a.y + h * s, a.z + rz_ * u * s);
      for (const B of boxes) { const b = B.b; const m = 0.03; if (p.x > b.min.x + m && p.x < b.max.x - m && p.y > b.min.y + m && p.y < b.max.y - m && p.z > b.min.z + m && p.z < b.max.z - m) { const k = B.sz.join('x') + '@' + [b.min.x, b.min.y, b.min.z].map((v) => v.toFixed(1)).join(','); hits.set(k, (hits.get(k) || 0) + 1); } } }
    if (hits.size) out.push({ who: a.key.split('{')[0], pos: [a.x, a.y, a.z].map((v) => +v.toFixed(2)), hits: [...hits].map(([k, n]) => k + ' n' + n) }); }
  return { shot: SHOTS.indexOf(S), set: S.set, out }; };

// ---- depenetration: keep characters out of furniture, props, doors and walls ----
let _dpKey = null, _dpBoxes = [];
const depen = (list, f) => { const S = shotAt(f); if (S.noPush === true) return list; const key = SHOTS.indexOf(S) + ':' + Math.floor(f / 12);
  if (key !== _dpKey) { _dpKey = key; scene.updateMatrixWorld(true); _dpBoxes = [];
    scene.traverse((o) => { if (!o.isMesh || o === sky || o.userData.sky || o.userData.cloud) return; if (cards.some((c) => c.mesh === o || c.blob === o)) return; if (!_visible(o)) return;
      if (o.material && o.material.transparent && o.material.depthWrite === false) return;
      const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()); if (sz.y < 0.3 || (sz.x > 6 && sz.z > 6) || Math.max(sz.x, sz.z) > 25) return;
      const thin = Math.min(sz.x, sz.z), wide = Math.max(sz.x, sz.z); if (thin < 0.2 && wide < 1.3 && sz.y > 1.8) return; // door frames / open doorways
      _dpBoxes.push(b); }); }
  const skip = S.noPushKeys || [];
  const C = camAt(f);
  return list.map((a) => { if (a.flat || a.noPush || a.y > 0.6 || skip.some((k) => a.key.startsWith(k))) return a; const s = a.s || 1, r = 0.27 * s;
    const rel = _dpBoxes.filter((b) => !(b.max.y < a.y + 0.3 || b.min.y > a.y + 1.2 * s));
    const hit = (x, z) => { for (const b of rel) if (x > b.min.x - r && x < b.max.x + r && z > b.min.z - r && z < b.max.z + r) return true; return false; };
    if (!hit(a.x, a.z)) return a;
    const cx = C.pos[0] - a.x, cz = C.pos[2] - a.z, cl = Math.hypot(cx, cz) || 1; let best = null, bc = 1e9;
    for (let ring = 1; ring <= 30 && !best; ring++) { const R = ring * 0.04; for (let k = 0; k < 24; k++) { const th = k / 24 * Math.PI * 2, dx = Math.cos(th) * R, dz = Math.sin(th) * R;
        if (hit(a.x + dx, a.z + dz)) continue; const cost = R - 0.25 * R * (dx * cx + dz * cz) / (R * cl); if (cost < bc) { bc = cost; best = [a.x + dx, a.z + dz]; } } }
    return best ? { ...a, x: best[0], z: best[1] } : a; }); };
// ---- z-fight finder (diagnostic): coplanar same-side faces of overlapping world AABBs ----
window.ZF = (f) => { const S = shotAt(f); worldState(worldAt(f), f); scene.updateMatrixWorld(true); const B = [];
  scene.traverse((o) => { if (!o.isMesh || o === sky || o.userData.sky || o.userData.cloud) return; if (cards.some((c) => c.mesh === o || c.blob === o)) return; if (!_visible(o)) return;
    const e = o.matrixWorld.elements; const ax = Math.abs(e[1]) + Math.abs(e[2]) + Math.abs(e[4]) + Math.abs(e[6]) + Math.abs(e[8]) + Math.abs(e[9]); const rot = ax > 0.02 && !(Math.abs(e[0]) < 0.02 && Math.abs(e[10]) < 0.02);
    const b = new THREE.Box3().setFromObject(o); if (b.isEmpty()) return; B.push({ b, o, rot, m: (o.material && o.material.uuid) || '', c: o.material && o.material.color ? o.material.color.getHexString() : '' }); });
  const R = [], ks = ['x', 'y', 'z'];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const A = B[i], C = B[j]; if (A.m === C.m) continue; if (A.rot && C.rot) continue;
    const a = A.b, c = C.b; let ok = true; for (const k of ks) if (a.max[k] < c.min[k] - 0.003 || c.max[k] < a.min[k] - 0.003) ok = false; if (!ok) continue;
    for (let d = 0; d < 3; d++) { const k = ks[d], o1 = ks[(d + 1) % 3], o2 = ks[(d + 2) % 3];
      const ov = Math.max(0, Math.min(a.max[o1], c.max[o1]) - Math.max(a.min[o1], c.min[o1])) * Math.max(0, Math.min(a.max[o2], c.max[o2]) - Math.max(a.min[o2], c.min[o2])); if (ov < 0.02) continue;
      for (const sd of ['min', 'max']) if (Math.abs(a[sd][k] - c[sd][k]) < 0.0025) { const thinA = a.max[k] - a.min[k] < 0.001, thinC = c.max[k] - c.min[k] < 0.001;
        R.push({ shot: S.id, set: S.set, ax: k + sd, at: +a[sd][k].toFixed(3), ov: +ov.toFixed(2), A: [A.c, a.min.toArray().map((v) => +v.toFixed(2)), a.max.toArray().map((v) => +v.toFixed(2))], C: [C.c, c.min.toArray().map((v) => +v.toFixed(2)), c.max.toArray().map((v) => +v.toFixed(2))], thin: thinA || thinC }); } } }
  return R; };
