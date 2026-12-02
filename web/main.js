// The Waitress Who Always Turned Back — renderer: warm trattoria set, flat Rick-style character cards, practical lights, post chain, captions.
import * as THREE from './lib/three.module.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { RGBELoader } from './lib/ex/loaders/RGBELoader.js';
import { person } from './people.js';
import { shadeCard } from './cardshade.js';
import { buildSet, TABLES, JAR } from './set.js';
import { camAt, castAt, worldAt, gradeAt, CAPS, FLASH, N } from './story.js';
const Q = new URLSearchParams(location.search), OFF = (Q.get('off') || '').split(','), SC = +(Q.get('s') || 1);
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const out = document.getElementById('out'); out.width = 1080; out.height = 1920; const og = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, stencil: false, depth: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.03, 80); S.background = new THREE.Color('#1a120e'); S.fog = new THREE.Fog('#2a1a12', 12, 34);
const ff = new FontFace('MB', 'url(fonts/Montserrat-Black.ttf)'); await ff.load(); document.fonts.add(ff);
const cvt = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const SET = await buildSet(S);
const hdr = await new RGBELoader().loadAsync('assets/small_empty_room_1_1k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
const pmrem = new THREE.PMREMGenerator(R); S.environment = pmrem.fromEquirectangular(hdr).texture; S.environmentIntensity = 0.32;

// ================= lights: warm overhead key (shadow caster), cool window fill from the left, warm/dark hemisphere, practicals (pendants + candles), a story spotlight
const key = new THREE.DirectionalLight('#ffd6a0', 2.6); S.add(key, key.target); key.castShadow = true; key.shadow.mapSize.set(4096, 4096);
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 30 }); key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025; key.shadow.radius = 3;
const hemi = new THREE.HemisphereLight('#ffc890', '#3a2014', 0.55); S.add(hemi);
const win = new THREE.DirectionalLight('#7f9cff', 0.75); win.position.set(-12, 3, 0.5); S.add(win);
const rim = new THREE.DirectionalLight('#ffb070', 0.6); rim.position.set(2, 3, -10); S.add(rim);
const PL = []; for (let i = 0; i < 6; i++) { const p = new THREE.PointLight('#ffc27a', 2.2, 4.2, 1.6); S.add(p); PL.push(p); }
const CL = []; for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff9a40', 0.7, 1.8, 1.8); S.add(p); CL.push(p); }
const spot = new THREE.SpotLight('#ffcf8a', 0, 9, 0.42, 0.55, 1.2); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); S.add(spot, spot.target);
// ================= post
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(S, cam));
let ao = null; if (!OFF.includes('ao')) { ao = new N8AOPostPass(S, cam, W, H); Object.assign(ao.configuration, { aoRadius: 0.6, distanceFalloff: 0.5, intensity: 2.4, aoSamples: 16, denoiseSamples: 8, halfRes: true, color: new THREE.Color(0x24100a) }); ao.setQualityMode('Medium'); composer.addPass(ao); }
let dof = null; if (!OFF.includes('dof')) { dof = new DepthOfFieldEffect(cam, { focusDistance: 0, focalLength: 0.05, bokehScale: 4.0 * SC, height: Math.round(960 * SC) }); composer.addPass(new EffectPass(cam, dof)); }
const bloom = new BloomEffect({ intensity: 1.25, luminanceThreshold: 0.93, luminanceSmoothing: 0.22, mipmapBlur: true, radius: 0.78 });
const hs = new HueSaturationEffect({ saturation: 0.16 }), bc = new BrightnessContrastEffect({ brightness: 0.03, contrast: 0.14 });
composer.addPass(new EffectPass(cam, bloom, hs, bc, new VignetteEffect({ offset: 0.34, darkness: 0.48 })));
composer.addPass(new EffectPass(cam, new SMAAEffect()));

// ================= character cards
const PX = 530, CWp = 1000, CHp = 1000, GY = 900;
const cardGeo = new THREE.PlaneGeometry(CWp / PX, CHp / PX); cardGeo.translate(0, (GY - CHp / 2) / PX, 0);
const blobT = cvt(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(14,8,6,0.6)'); gr.addColorStop(1, 'rgba(14,8,6,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
class Card { constructor(res) { this.RES = res; this.c = document.createElement('canvas'); this.c.width = CWp * res; this.c.height = CHp * res; this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8;
    this.mesh = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: this.t, color: '#fbf6f0', toneMapped: false, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, fog: false }));
    this.mesh.renderOrder = 2; S.add(this.mesh);
    this.shad = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })); this.shad.castShadow = true;
    this.shad.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 }); S.add(this.shad);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; S.add(this.blob); this.key = ''; }
  draw(o, sh) { const k = JSON.stringify(o) + sh; if (k === this.key) return; this.key = k; const g = this.g, RES = this.RES; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(RES, 0, 0, RES, 0, 0);
    person(g, 500, GY, o); g.setTransform(1, 0, 0, 1, 0, 0); shadeCard(this.c, { vx: sh, vy: -0.5, rim: [255, 196, 120], rimI: 0.75, coreI: 0.38, rimPx: 26 }); this.t.needsUpdate = true; } }
const CARDS = {}; const cardFor = (id, hero) => CARDS[id] || (CARDS[id] = new Card(hero ? 2 : 1.4));

const _r = new THREE.Vector3(), _fw = new THREE.Vector3(), tint = new THREE.Color();
const PEND = SET.pendants;
function scene(f) {
  const t = f / 30, w = worldAt(f), gd = gradeAt(f);
  const c = camAt(f); cam.position.set(...c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(...c.tgt); if (c.roll) cam.rotateZ(c.roll);
  cam.updateMatrixWorld(); _r.setFromMatrixColumn(cam.matrixWorld, 0); _fw.setFromMatrixColumn(cam.matrixWorld, 2).negate();
  // key light hovers above/in front of what we look at, so shadows fall back and slightly left like from the pendants
  key.target.position.set(c.tgt[0], 0, c.tgt[2]); key.position.set(c.tgt[0] + 2.2, 7.5, c.tgt[2] + 3.2); key.shadow.camera.updateProjectionMatrix();
  const lk = gd.light ?? 1; key.intensity = 2.6 * lk; hemi.intensity = 0.55 * lk; win.intensity = 0.75 * (gd.winK ?? 1); rim.intensity = 0.6 * lk;
  // practicals: nearest pendants to the look-at point; candles flicker
  const byD = PEND.map((p) => [Math.hypot(p[0] - c.tgt[0], p[2] - c.tgt[2]), p]).sort((a, b) => a[0] - b[0]);
  PL.forEach((L, i) => { const p = byD[i][1]; L.position.set(p[0], p[1] - 0.1, p[2]); L.intensity = 2.2 * (gd.prac ?? 1); });
  const fl = SET.flames.map((q) => [Math.hypot(q.x - c.tgt[0], q.z - c.tgt[2]), q]).sort((a, b) => a[0] - b[0]);
  SET.flames.forEach((q, i) => { const k = 1 + 0.12 * Math.sin(t * 13 + i * 1.7) + 0.07 * Math.sin(t * 29 + i * 3.1); q.flame.scale.set(1, 2.2 * k, 1); q.flame.position.x = 0.003 * Math.sin(t * 17 + i); q.halo.scale.setScalar(k); q.halo.quaternion.copy(cam.quaternion); });
  CL.forEach((L, i) => { const q = fl[i][1]; L.position.set(q.x, 1.25, q.z); L.intensity = 0.7 * (1 + 0.15 * Math.sin(t * 13 + i * 1.7)) * (gd.prac ?? 1); });
  if (w.spot) { spot.intensity = w.spot.i; spot.position.set(w.spot.x + 0.4, 3.5, w.spot.z + 1.2); spot.target.position.set(w.spot.x, 0.8, w.spot.z); } else spot.intensity = 0;
  // set dressing driven by the story
  for (const k of Object.keys(TABLES)) SET.setChoc(k, (w.choc && w.choc[k]) || 0);
  for (const k of Object.keys(SET.checks)) SET.checks[k].visible = !!(w.checks && w.checks[k]);
  SET.fancy.forEach((b, i) => { const v = w.fancy || 0; b.visible = v > 0; b.scale.setScalar(Math.max(0.001, v)); });
  for (const k of ['his', 'his2', 'hers']) { const j = SET.jars[k], v = w.jars[k] ?? 0; j.set(v); const sc = w.jarScale?.[k] ?? 1; j.G.scale.set(w.jarThin?.[k] ?? 1, 1, w.jarThin?.[k] ?? 1); j.G.scale.multiplyScalar(sc); j.G.visible = sc > 0.01;
    j.G.rotation.z = w.jarWob?.[k] ?? 0; }
  SET.spill.forEach((b, i) => { const n = w.spill || 0; b.visible = i < n; if (!b.visible) return; const u = Math.min(1, n - i); const [x, y, z] = b.userData.rest; b.position.set(JAR.hers[0] + (x - JAR.hers[0]) * u, y + Math.sin(Math.PI * u) * 0.35 + (1 - u) * 0.45, JAR.hers[1] + (z - JAR.hers[1]) * u); });
  if (SET._day !== w.day) { SET.setDay(w.day, w.month || 'MARCH', !!w.ring); SET._day = w.day; }
  { const DY = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']; const n = +w.day; const prev = n ? String(n - 1) : DY[(DY.indexOf(w.day) + 6) % 7] || w.day; if (w.flip > 0 && w.flip < 1 && SET._pday !== prev) { SET.setPageDay(prev, w.month || 'MARCH'); SET._pday = prev; } }
  SET.calPage.visible = w.flip > 0 && w.flip < 1; if (SET.calPage.visible) { SET.calPage.rotation.set(-Math.PI * w.flip * 0.9, 0, 0); SET.calPage.position.set(3.15, 2.64 - Math.cos(Math.PI * w.flip * 0.9) * 0.39, -6.975 + Math.sin(Math.PI * w.flip * 0.9) * 0.39); }
  const hr = 19 + (w.clock ?? t / 60); SET.hands[0].rotation.z = -hr / 12 * Math.PI * 2; SET.hands[1].rotation.z = -(hr % 1) * Math.PI * 2;
  SET.doors.forEach((d) => { d.piv.rotation.y = d.s * (w.door || 0) * 1.1; });
  SET.slip.visible = (w.slip ?? -1) >= 0; if (SET.slip.visible && SET._slip !== w.slip) { SET.setSlip(w.slip); SET._slip = w.slip; }
  // cards
  tint.set(gd.cardTint || '#fff1e2');
  const cast = castAt(f), seen = new Set();
  for (const [id, a] of Object.entries(cast)) { const card = cardFor(id, a.hero); seen.add(id); card.mesh.visible = card.shad.visible = true; card.blob.visible = !a.o.sit;
    const o = { clean: true, rk: true, ...a.o };
    if (a.face) { const dx = a.face[0] - a.x, dz = a.face[1] - a.z, L = Math.hypot(dx, dz) || 1; const sr = (dx * _r.x + dz * _r.z) / L; const sg = sr >= 0 ? 1 : -1;
      o.facing = sg * Math.max(0.55, Math.min(1, Math.abs(sr) * 1.3)); if (a.turn != null) o.facing *= Math.cos(Math.PI * a.turn);
      if (o.Af) { const sg2 = o.facing >= 0 ? 1 : -1; o.R = sg2 > 0 ? o.Af : o.Ab; o.L = sg2 > 0 ? o.Ab : o.Af; } if (o.look === undefined) o.look = sg * 0.8; else o.look *= sg;
      if (o.halfM) { const pr = Math.abs(sr); o.half = Math.round(o.halfM * (PX / 1.3 / (a.k || 1)) * Math.max(0.25, pr)); } }
    delete o.halfM; if (o.Af === 'swing') { o.L = o.L || 'swing'; o.R = o.R || 'swing'; } delete o.Af; delete o.Ab;
    o.facing = Math.round((o.facing || 0) * 20) / 20;
    card.draw(o, Math.round((a.sh ?? 0.7) * 10) / 10);
    card.mesh.material.color.copy(tint).multiplyScalar(a.lit ?? 1);
    card.mesh.position.set(a.x, a.y || 0, a.z); card.mesh.scale.setScalar((a.k || 1) * 1.3 * 0.82);
    const yaw = Math.atan2(cam.position.x - a.x, cam.position.z - a.z); card.mesh.rotation.set(0, yaw, 0);
    card.shad.position.copy(card.mesh.position); card.shad.scale.copy(card.mesh.scale); card.shad.rotation.set(0, Math.atan2(key.position.x - key.target.position.x, key.position.z - key.target.position.z), 0);
    card.blob.position.set(a.x + 0.02, 0.006, a.z + 0.02); card.blob.scale.set(0.55, 0.32, 1); }
  for (const [id, card] of Object.entries(CARDS)) if (!seen.has(id)) card.mesh.visible = card.shad.visible = card.blob.visible = false;
  if (dof) { const d = Math.hypot(c.tgt[0] - c.pos[0], c.tgt[1] - c.pos[1], c.tgt[2] - c.pos[2]); dof.cocMaterial.worldFocusDistance = c.focus || d; dof.cocMaterial.worldFocusRange = c.range || Math.max(0.8, d * 0.5); }
  composer.render();
}
function camBlur(f) { const a = camAt(f - 0.25), b = camAt(f + 0.25); if (a.cut !== b.cut) return 0; const dp = Math.hypot(...a.pos.map((v, i) => v - b.pos[i]));
  const da = (p) => { const d = p.tgt.map((v, i) => v - p.pos[i]); const L = Math.hypot(...d); return d.map((v) => v / L); }; const A = da(a), B = da(b); const ang = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const dist = Math.hypot(...a.tgt.map((v, i) => v - a.pos[i])); return (ang + dp / dist) * 2 / (a.fov * Math.PI / 180); }
window.renderFrame = (f) => {
  const mb = OFF.includes('mb') ? 0 : camBlur(f), K = mb > 0.02 ? (mb > 0.05 ? 7 : 5) : 1;
  og.setTransform(1, 0, 0, 1, 0, 0); const gd = gradeAt(f); og.filter = gd.filter || 'none';
  if (K === 1) { scene(f); og.globalAlpha = 1; og.drawImage(glc, 0, 0, 1080, 1920); }
  else { for (let i = 0; i < K; i++) { scene(f + (i / (K - 1) - 0.5) * 0.5); og.globalAlpha = 1 / (i + 1); og.drawImage(glc, 0, 0, 1080, 1920); } og.globalAlpha = 1; }
  og.filter = 'none';
  if (gd.tint) { og.fillStyle = gd.tint; og.fillRect(0, 0, 1080, 1920); }
  const cap = CAPS.find((cc) => f >= cc.f0 && f < cc.f1);
  if (cap && !OFF.includes('cap')) { const word = cap.text; const age = f - cap.f0, pop = age < 4 ? 0.85 + 0.15 * Math.sin(age / 4 * Math.PI / 2) + (age < 3 ? 0.06 : 0) : 1;
    og.save(); og.translate(540, cap.y || 1380); og.scale(pop, pop); og.font = `${cap.size || 64}px MB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
    og.shadowColor = 'rgba(0,0,0,0.5)'; og.shadowBlur = 12; og.shadowOffsetY = 4; og.lineWidth = 11; og.strokeStyle = '#140c08'; og.strokeText(word, 0, 0); og.shadowColor = 'transparent'; og.fillStyle = cap.col || '#ffffff'; og.fillText(word, 0, 0); og.restore(); }
  const fl = FLASH(f); if (fl > 0) { og.fillStyle = `rgba(255,248,236,${fl})`; og.fillRect(0, 0, 1080, 1920); }
  return true;
};
window.N = N; window.ready = true;
