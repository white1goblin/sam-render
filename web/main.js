// The Door Swap — renderer: painterly campus set, cards, post chain (AO, DOF, bloom, grade), Rick-style captions.
import * as THREE from './lib/three.module.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { RGBELoader } from './lib/ex/loaders/RGBELoader.js';
import { person } from './people.js';
import { shadeCard } from './cardshade.js';
import { buildSet } from './set.js';
import { SHOTS, shotAt, camAt, castAt, worldAt, gradeAt, CAPS, FLASH } from './story.js';
const Q = new URLSearchParams(location.search), OFF = (Q.get('off') || '').split(','), SC = +(Q.get('s') || 1);
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const out = document.getElementById('out'); out.width = 1080; out.height = 1920; const og = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, stencil: false, depth: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 320); S.background = new THREE.Color('#a8d0f4'); S.fog = new THREE.Fog('#d4e6f6', 28, 150);
const ff = new FontFace('MB', 'url(fonts/Montserrat-Black.ttf)'); await ff.load(); document.fonts.add(ff);
const cvt = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const SET = await buildSet(S);
const hdr = await new RGBELoader().loadAsync('tex/sky_1k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
const pmrem = new THREE.PMREMGenerator(R); S.environment = pmrem.fromEquirectangular(hdr).texture; S.environmentIntensity = 0.55;

const DOOR = SET.door; DOOR.scale.setScalar(1.12); const WIPE = DOOR.clone(); S.add(WIPE);
// ================= lights (Rick look): strong warm low sun, cool blue-violet sky fill so shadows read coloured, warm ground bounce, cool rim
const sun = new THREE.DirectionalLight('#ffecc8', 7.2); sun.position.set(-7, 6.5, 6); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
const hemi = new THREE.HemisphereLight('#a4c8ff', '#7a9a48', 0.85); S.add(hemi);
const bounce = new THREE.DirectionalLight('#ffd8a0', 0.45); bounce.position.set(5, 1, -6); S.add(bounce);
const rimL = new THREE.DirectionalLight('#9ab8ff', 1.1); rimL.position.set(6, 4, -7); S.add(rimL);
// ================= post
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(S, cam));
let ao = null; if (!OFF.includes('ao')) { ao = new N8AOPostPass(S, cam, W, H); Object.assign(ao.configuration, { aoRadius: 0.8, distanceFalloff: 0.6, intensity: 2.6, aoSamples: 16, denoiseSamples: 8, halfRes: true, color: new THREE.Color(0x2a1850) }); ao.setQualityMode('Medium'); composer.addPass(ao); }
let dof = null; if (!OFF.includes('dof')) { dof = new DepthOfFieldEffect(cam, { focusDistance: 0, focalLength: 0.05, bokehScale: 3.5 * SC, height: Math.round(960 * SC) }); composer.addPass(new EffectPass(cam, dof)); }
const bloom = new BloomEffect({ intensity: 0.9, luminanceThreshold: 0.92, luminanceSmoothing: 0.2, mipmapBlur: true, radius: 0.72 });
const hs = new HueSaturationEffect({ saturation: 0.2 }), bc = new BrightnessContrastEffect({ brightness: 0.02, contrast: 0.12 });
composer.addPass(new EffectPass(cam, bloom, hs, bc, new VignetteEffect({ offset: 0.38, darkness: 0.35 })));
composer.addPass(new EffectPass(cam, new SMAAEffect()));

const PX = 530, CWp = 1000, CHp = 1000, GY = 900, RES = 2;
const cardGeo = new THREE.PlaneGeometry(CWp / PX, CHp / PX); cardGeo.translate(0, (GY - CHp / 2) / PX, 0);
const blobT = cvt(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,12,20,0.55)'); gr.addColorStop(1, 'rgba(20,12,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
class Card { constructor() { this.c = document.createElement('canvas'); this.c.width = CWp * RES; this.c.height = CHp * RES; this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8;
    this.mesh = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: this.t, color: '#fbf6f0', toneMapped: false, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }));
    this.mesh.castShadow = false; S.add(this.mesh);
    // invisible twin that always faces the sun, so every character casts a full silhouette shadow
    this.shad = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })); this.shad.castShadow = true;
    this.shad.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 }); S.add(this.shad);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; S.add(this.blob); this.key = ''; }
  draw(o, sh) { const k = JSON.stringify(o) + sh; if (k === this.key) return; this.key = k; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(RES, 0, 0, RES, 0, 0);
    person(g, 500, GY, o); g.setTransform(1, 0, 0, 1, 0, 0); shadeCard(this.c, { vx: sh, vy: -0.35, rim: [255, 214, 150], rimI: 0.7, coreI: 0.32, rimPx: 26 }); this.t.needsUpdate = true; } }
const CARDS = { walt: new Card(), alan: new Card(), bob: new Card(), carl: new Card() };
const tagT = cvt(640, 200, (g) => { g.fillStyle = '#fff6dc'; g.strokeStyle = '#241726'; g.lineWidth = 10; g.beginPath(); g.moveTo(90, 20); g.lineTo(610, 20); g.lineTo(610, 180); g.lineTo(90, 180); g.lineTo(20, 100); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#241726'; g.beginPath(); g.arc(80, 100, 16, 0, 7); g.fill(); g.font = '54px MB'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('guy with a map', 345, 104); });
const TAG = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: tagT, transparent: true, toneMapped: false, color: new THREE.Color(1.05, 1.03, 1) })); TAG.visible = false; S.add(TAG);

const _v = new THREE.Vector3(), _r = new THREE.Vector3(), _fw = new THREE.Vector3();
function scene(f) {
  const t = f / 30, sh = shotAt(f), w = worldAt(f);
  const c = camAt(f); cam.position.set(...c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(...c.tgt); if (c.roll) cam.rotateZ(c.roll);
  cam.updateMatrixWorld(); _r.setFromMatrixColumn(cam.matrixWorld, 0); _fw.setFromMatrixColumn(cam.matrixWorld, 2).negate();
  sun.target.position.set(c.tgt[0], 0, c.tgt[2]); sun.position.set(c.tgt[0] - 11, 8, c.tgt[2] + 2.5); sun.shadow.camera.updateProjectionMatrix(); if (SET.wind) SET.wind.value = t;
  // carried door: bobs with the carriers' steps
  if (w.door < 50) { DOOR.visible = true; DOOR.position.set(w.door, 0.36 + Math.abs(Math.sin(f / 13 * Math.PI)) * 0.025, 0); DOOR.rotation.set(0, 0, Math.sin(f / 13 * Math.PI) * 0.012); } else DOOR.visible = false;
  if (w.wipe !== null) { WIPE.visible = true; const p = cam.position.clone().addScaledVector(_fw, 0.62).addScaledVector(_r, w.wipe); WIPE.position.set(p.x, p.y - 1.1, p.z); WIPE.rotation.set(0, Math.atan2(_fw.x, _fw.z), 0); } else WIPE.visible = false;
  const cast = castAt(f);
  for (const [k, card] of Object.entries(CARDS)) { const a = cast[k]; card.mesh.visible = card.blob.visible = card.shad.visible = !!a; if (!a) continue;
    const o = { ...a.o };
    if (a.face) { const dx = a.face[0] - a.x, dz = a.face[1] - a.z, L = Math.hypot(dx, dz) || 1; const sr = (dx * _r.x + dz * _r.z) / L; const sg = sr >= 0 ? 1 : -1;
      o.facing = sg * Math.max(0.55, Math.min(1, Math.abs(sr) * 1.3)); if (o.Af) { o.R = sg > 0 ? o.Af : o.Ab; o.L = sg > 0 ? o.Ab : o.Af; } if (o.look === undefined) o.look = sg * 0.8; else o.look *= sg; }
    if (o.halfM) { const dx = a.face[0] - a.x, dz = a.face[1] - a.z, L = Math.hypot(dx, dz) || 1; const pr = Math.abs((dx * _r.x + dz * _r.z) / L); o.half = Math.round(o.halfM * (PX / 1.3 / (a.k || 1)) * Math.max(0.3, pr)); delete o.halfM; if (o.Af === 'swing') { o.L = o.R = 'swing'; } }
    delete o.Af; delete o.Ab;
    card.draw(o, Math.round((a.sh ?? 0.8) * 10) / 10);
    const gy0 = Math.abs(a.z) < 1.36 ? 0.045 : 0.0; card.mesh.position.set(a.x, (a.y || 0) + gy0, a.z); card.mesh.scale.setScalar((a.k || 1) * 1.3);
    let yaw = Math.atan2(cam.position.x - card.mesh.position.x, cam.position.z - card.mesh.position.z);
    // near the carried door a fully camera-facing card would slice through the slab: keep it within 25 degrees of the door's plane
    if (DOOR.visible && Math.abs(a.x - DOOR.position.x) < 1.4 && Math.abs(a.z) < 1.0) { const base = Math.abs(yaw) < Math.PI / 2 ? 0 : Math.PI; let dv = yaw - base; dv = Math.atan2(Math.sin(dv), Math.cos(dv)); yaw = base + Math.max(-0.44, Math.min(0.44, dv)); }
    card.mesh.rotation.set(0, yaw, 0);
    card.shad.position.copy(card.mesh.position); card.shad.scale.copy(card.mesh.scale); card.shad.rotation.set(0, Math.atan2(sun.position.x - sun.target.position.x, sun.position.z - sun.target.position.z), 0);
    card.blob.position.set(a.x + 0.02, gy0 + 0.006, a.z + 0.02); card.blob.scale.set(0.5, 0.3, 1); }
  if (w.tag > 0 && cast.walt) { TAG.visible = true; const s2 = w.tag * (1 + w.tagPop); TAG.scale.set(s2, s2, 1); TAG.position.set(cast.walt.x + 0.05, 2.5, cast.walt.z); TAG.rotation.set(0, Math.atan2(cam.position.x - TAG.position.x, cam.position.z - TAG.position.z), 0.06 * Math.sin(f / 9)); } else TAG.visible = false;
  if (dof) { const d = Math.hypot(c.tgt[0] - c.pos[0], c.tgt[1] - c.pos[1], c.tgt[2] - c.pos[2]); dof.cocMaterial.worldFocusDistance = d; dof.cocMaterial.worldFocusRange = c.range || Math.max(0.9, d * 0.55); }
  composer.render();
}
// camera motion blur: when the camera sweeps fast, average sub-frames across a half-frame shutter (never across a cut)
function camBlur(f) { const a = camAt(f - 0.25), b = camAt(f + 0.25); const dp = Math.hypot(...a.pos.map((v, i) => v - b.pos[i])); if (dp > 0.4) return 0;
  const da = (p) => { const d = p.tgt.map((v, i) => v - p.pos[i]); const L = Math.hypot(...d); return d.map((v) => v / L); }; const A = da(a), B = da(b); const ang = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const dist = Math.hypot(...a.tgt.map((v, i) => v - a.pos[i])); return (ang + dp / dist) * 2 / (a.fov * Math.PI / 180); }
window.renderFrame = (f) => {
  const mb = OFF.includes('mb') ? 0 : camBlur(f), K = mb > 0.018 ? (mb > 0.03 ? 7 : 5) : 1;
  og.setTransform(1, 0, 0, 1, 0, 0); const gd = gradeAt(f); og.filter = gd.filter || 'none';
  if (K === 1) { scene(f); og.globalAlpha = 1; og.drawImage(glc, 0, 0, 1080, 1920); }
  else { for (let i = 0; i < K; i++) { scene(f + (i / (K - 1) - 0.5) * 0.5); og.globalAlpha = 1 / (i + 1); og.drawImage(glc, 0, 0, 1080, 1920); } og.globalAlpha = 1; }
  og.filter = 'none';
  if (gd.tint) { og.fillStyle = gd.tint; og.fillRect(0, 0, 1080, 1920); }
  const cap = CAPS.find((cc) => f >= cc.f0 && f < cc.f1);
  if (cap && !OFF.includes('cap')) { const word = cap.text || cap.w.toLowerCase(); og.save(); og.translate(540, cap.y || 1420); og.font = `${cap.size || 74}px MB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
    og.shadowColor = 'rgba(0,0,0,0.45)'; og.shadowBlur = 10; og.shadowOffsetY = 4; og.lineWidth = 11; og.strokeStyle = '#140c08'; og.strokeText(word, 0, 0); og.shadowColor = 'transparent'; og.fillStyle = '#ffffff'; og.fillText(word, 0, 0); og.restore(); }
  const fl = FLASH(f); if (fl > 0) { og.fillStyle = `rgba(255,255,255,${fl})`; og.fillRect(0, 0, 1080, 1920); }
  return true;
};
window.ready = true;
