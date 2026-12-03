// The Lawn Sign Trap — renderer: sunny suburban street, flat Rick-style character cards (camera-parallel, depth-biased
// so heads never sink behind nearby geometry), strong low sun with silhouette shadows, post chain, one-word captions.
import * as THREE from './lib/three.module.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect, SMAAEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { RGBELoader } from './lib/ex/loaders/RGBELoader.js';
import { person } from './people.js';
import { shadeCard } from './cardshade.js';
import { buildSet } from './set.js';
import { camAt, castAt, worldAt, gradeAt, CAPS, FLASH, N } from './story.js';
const TL = new THREE.TextureLoader();
const Q = new URLSearchParams(location.search), OFF = (Q.get('off') || '').split(','), SC = +(Q.get('s') || 1);
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const out = document.getElementById('out'); out.width = 1080; out.height = 1920; const og = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, stencil: false, depth: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 340); S.background = new THREE.Color('#a8d0f4'); S.fog = new THREE.Fog('#d6e8f8', 34, 170);
const ff = new FontFace('MB', 'url(fonts/Montserrat-Black.ttf)'); await ff.load(); document.fonts.add(ff);
const cvt = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const SET = await buildSet(S);
const hdr = await new RGBELoader().loadAsync('tex/sky_1k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
const pmrem = new THREE.PMREMGenerator(R); S.environment = pmrem.fromEquirectangular(hdr).texture; S.environmentIntensity = 0.55;

// ================= lights (Rick look): strong warm sun from the front-left (facades lit, shadows fall back/right), blue sky fill, warm bounce, cool rim
const sun = new THREE.DirectionalLight('#ffe6c4', 5.0); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 50 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 1.6;
const hemi = new THREE.HemisphereLight('#a4c8ff', '#7a9a48', 0.9); S.add(hemi);
const bounce = new THREE.DirectionalLight('#ffd8a0', 0.45); S.add(bounce, bounce.target);
const rimL = new THREE.DirectionalLight('#9ab8ff', 1.0); S.add(rimL, rimL.target);
const SUNV = new THREE.Vector3(-7.5, 9.5, 8.5);
// ================= post
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(S, cam));
let ao = null; if (!OFF.includes('ao')) { ao = new N8AOPostPass(S, cam, W, H); Object.assign(ao.configuration, { aoRadius: 0.8, distanceFalloff: 0.6, intensity: 2.4, aoSamples: 16, denoiseSamples: 8, halfRes: true, color: new THREE.Color(0x2a1850) }); ao.setQualityMode('Medium'); composer.addPass(ao); }
let dof = null; if (!OFF.includes('dof')) { dof = new DepthOfFieldEffect(cam, { focusDistance: 0, focalLength: 0.05, bokehScale: 3.4 * SC, height: Math.round(960 * SC) }); composer.addPass(new EffectPass(cam, dof)); }
const bloom = new BloomEffect({ intensity: 0.85, luminanceThreshold: 0.92, luminanceSmoothing: 0.2, mipmapBlur: true, radius: 0.72 });
const hs = new HueSaturationEffect({ saturation: 0.2 }), bc = new BrightnessContrastEffect({ brightness: 0.02, contrast: 0.12 });
composer.addPass(new EffectPass(cam, bloom, hs, bc, new VignetteEffect({ offset: 0.38, darkness: 0.34 })));
composer.addPass(new EffectPass(cam, new SMAAEffect()));

// ================= character cards
const PX = 530, CWp = 1000, CHp = 1000, GY = 900;
const cardGeo = new THREE.PlaneGeometry(CWp / PX, CHp / PX); cardGeo.translate(0, (GY - CHp / 2) / PX, 0);
const blobT = cvt(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,12,24,0.55)'); gr.addColorStop(1, 'rgba(20,12,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
// depth bias: push the card's depth toward the camera along each view ray (screen position unchanged)
const biasMat = (map) => { const m = new THREE.MeshBasicMaterial({ map, color: '#fbf6f0', toneMapped: false, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, fog: false }); m.userData.bias = { value: 0.3 };
  m.onBeforeCompile = (sh) => { sh.uniforms.uBias = m.userData.bias; sh.vertexShader = 'uniform float uBias;\n' + sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = vec4( transformed, 1.0 );\nmvPosition = modelViewMatrix * mvPosition;\nmvPosition.xyz += normalize(-mvPosition.xyz) * uBias;\ngl_Position = projectionMatrix * mvPosition;'); };
  return m; };
class Card { constructor(res) { this.RES = res; this.c = document.createElement('canvas'); this.c.width = CWp * res; this.c.height = CHp * res; this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8;
    this.mesh = new THREE.Mesh(cardGeo, biasMat(this.t)); this.mesh.renderOrder = 2; S.add(this.mesh);
    this.shad = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true, opacity: 0 })); this.shad.castShadow = true;
    this.shad.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 }); S.add(this.shad);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; S.add(this.blob); this.key = ''; }
  draw(o, sh) { const k = JSON.stringify(o) + sh; if (k === this.key) return; this.key = k; const g = this.g, RES = this.RES; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(RES, 0, 0, RES, 0, 0);
    person(g, 500, GY, o); g.setTransform(1, 0, 0, 1, 0, 0); shadeCard(this.c, { vx: sh, vy: -0.4, rim: [255, 220, 160], rimI: 0.72, coreI: 0.32, rimPx: 26 }); this.t.needsUpdate = true; } }
const CARDS = {}; const cardFor = (id, hero, res) => CARDS[id] || (CARDS[id] = new Card(res || (hero ? 2 : 1.4)));

// foreground wipe: a big textured tree trunk that crosses the lens to hide cuts
const barkMap = await TL.loadAsync('tex/bark_brown_02_diff.jpg'); barkMap.colorSpace = THREE.SRGBColorSpace; barkMap.wrapS = barkMap.wrapT = THREE.RepeatWrapping; barkMap.repeat.set(2, 3);
const barkNor = await TL.loadAsync('tex/bark_brown_02_nor.jpg'); barkNor.wrapS = barkNor.wrapT = THREE.RepeatWrapping; barkNor.repeat.set(2, 3);
const WIPE = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 4, 24), new THREE.MeshStandardMaterial({ map: barkMap, normalMap: barkNor, roughness: 1, color: '#d8c0b0' })); WIPE.visible = false; S.add(WIPE);
const _r = new THREE.Vector3(), _fw = new THREE.Vector3(), tint = new THREE.Color();
function scene(f, fc = f) { // v4: cast + world are sampled at the frame centre so camera motion blur never ghosts a pose switch
  const t = fc / 30, w = worldAt(fc), gd = gradeAt(fc);
  const c = camAt(f); cam.position.set(...c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(...c.tgt); if (c.roll) cam.rotateZ(c.roll);
  cam.updateMatrixWorld(); _r.setFromMatrixColumn(cam.matrixWorld, 0); _fw.setFromMatrixColumn(cam.matrixWorld, 2).negate();
  // sun follows what we look at so its shadow frustum stays tight (crisp shadows); wide shots get a bigger frustum
  const span = c.span || 11; const tx = c.tgt[0] + _fw.x * 2, tz = c.tgt[2] + _fw.z * 2;
  sun.target.position.set(tx, 0, tz); sun.position.set(tx + SUNV.x, SUNV.y, tz + SUNV.z); Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span }); sun.shadow.camera.updateProjectionMatrix();
  bounce.target.position.set(tx, 0, tz); bounce.position.set(tx + 5, 1, tz - 6); rimL.target.position.set(tx, 0, tz); rimL.position.set(tx + 6, 4, tz - 8);
  const lk = gd.light ?? 1; sun.intensity = 5.0 * lk; hemi.intensity = 0.8 * (gd.hemi ?? 1);
  SET.wind.value = t;
  for (const [k, d] of Object.entries(SET.doors)) d.rotation.y = (w.doors[k] || 0) * 1.45;
  for (const [k, G] of Object.entries(SET.bigSigns)) { const v = w.signs[k] || 0; G.visible = v > 0.001; if (G.visible) { const u = Math.min(1, v); G.scale.set(1, Math.max(0.001, u), 1); G.children[0].rotation.z = (1 - u) * 0.1 * Math.sin(k.length + u * 9); } }
  for (const [k, ws] of Object.entries(SET.winSigns)) ws.visible = !!w.win[k];
  if (w.truck) SET.truck.position.x = w.truck;
  // cards
  tint.set(gd.cardTint || '#fff6ea');
  const cast = castAt(fc), seen = new Set();
  const yaw = Math.atan2(-_fw.x, -_fw.z);
  for (const [id, a] of Object.entries(cast)) { const card = cardFor(a.res ? id + '@' + a.res : id, a.hero, a.res); seen.add(a.res ? id + '@' + a.res : id); card.mesh.visible = card.shad.visible = true; card.blob.visible = !a.o.sit;
    const o = { clean: true, rk: true, ...a.o };
    if (a.face) { const dx = a.face[0] - a.x, dz = a.face[1] - a.z, L = Math.hypot(dx, dz) || 1; const sr = (dx * _r.x + dz * _r.z) / L; const sg = sr >= 0 ? 1 : -1;
      o.facing = sg * Math.max(0.55, Math.min(1, Math.abs(sr) * 1.3)); if (a.turn != null) o.facing *= Math.cos(Math.PI * a.turn);
      if (o.Af) { const sg2 = o.facing >= 0 ? 1 : -1; o.R = sg2 > 0 ? o.Af : o.Ab; o.L = sg2 > 0 ? o.Ab : o.Af; } if (o.look === undefined) o.look = sg * 0.8; else o.look *= sg;
      if (o.halfM) { const pr = Math.abs(sr); o.half = Math.round(o.halfM * (PX / 1.3 / (a.k || 1)) * Math.max(0.25, pr)); } }
    delete o.halfM; if (o.Af === 'swing') { o.L = o.L || 'swing'; o.R = o.R || 'swing'; } delete o.Af; delete o.Ab;
    o.facing = Math.round((o.facing || 0) * 20) / 20;
    card.draw(o, Math.round((a.sh ?? 0.7) * 10) / 10);
    card.mesh.material.color.copy(tint).multiplyScalar(a.lit ?? 1); card.mesh.material.userData.bias.value = a.bias ?? 0.3;
    card.mesh.position.set(a.x, a.y || 0, a.z); card.mesh.scale.setScalar((a.k || 1) * 1.3 * 0.82);
    card.mesh.rotation.set(0, yaw, 0);
    card.shad.position.copy(card.mesh.position); card.shad.scale.copy(card.mesh.scale); card.shad.rotation.set(0, Math.atan2(SUNV.x, SUNV.z), 0);
    card.blob.position.set(a.x + 0.02, (a.y || 0) + 0.008, a.z + 0.02); card.blob.scale.set(0.5, 0.3, 1); }
  for (const [id, card] of Object.entries(CARDS)) if (!seen.has(id)) card.mesh.visible = card.shad.visible = card.blob.visible = false;
  WIPE.visible = c.wipe != null; if (WIPE.visible) { const u = c.wipe, up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1); const dist = 0.55, half = Math.tan(cam.fov * Math.PI / 360) * dist * (W / H) + 0.3;
    WIPE.position.copy(cam.position).addScaledVector(_fw, dist).addScaledVector(_r, lerpN(half, -half, u)).addScaledVector(up, 0); WIPE.quaternion.copy(cam.quaternion); }
  if (dof) { const d = Math.hypot(c.tgt[0] - c.pos[0], c.tgt[1] - c.pos[1], c.tgt[2] - c.pos[2]); dof.cocMaterial.worldFocusDistance = c.focus || d; dof.cocMaterial.worldFocusRange = c.range || Math.max(1.2, d * 0.6); }
  composer.render();
}
function lerpN(a, b, t) { return a + (b - a) * t; }
function camBlur(f) { const a = camAt(f - 0.25), b = camAt(f + 0.25); if (a.cut !== b.cut) return 0; const dp = Math.hypot(...a.pos.map((v, i) => v - b.pos[i]));
  const da = (p) => { const d = p.tgt.map((v, i) => v - p.pos[i]); const L = Math.hypot(...d); return d.map((v) => v / L); }; const A = da(a), B = da(b); const ang = Math.acos(Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const dist = Math.hypot(...a.tgt.map((v, i) => v - a.pos[i])); return (ang + dp / dist) * 2 / (a.fov * Math.PI / 180); }
window.renderFrame = (f) => {
  const mb = OFF.includes('mb') ? 0 : camBlur(f), K = mb > 0.02 ? (mb > 0.05 ? 7 : 5) : 1;
  og.setTransform(1, 0, 0, 1, 0, 0); const gd = gradeAt(f); og.filter = gd.filter || 'none';
  if (K === 1) { scene(f); og.globalAlpha = 1; og.drawImage(glc, 0, 0, 1080, 1920); }
  else { for (let i = 0; i < K; i++) { scene(f + (i / (K - 1) - 0.5) * 0.5, f); og.globalAlpha = 1 / (i + 1); og.drawImage(glc, 0, 0, 1080, 1920); } og.globalAlpha = 1; }
  og.filter = 'none';
  if (gd.tint) { og.fillStyle = gd.tint; og.fillRect(0, 0, 1080, 1920); }
  const cap = CAPS.find((cc) => f >= cc.f0 && f < cc.f1);
  if (cap && !OFF.includes('cap')) { const word = cap.text; const age = f - cap.f0, pop = age < 4 ? 0.85 + 0.15 * Math.sin(age / 4 * Math.PI / 2) + (age < 3 ? 0.06 : 0) : 1;
    og.save(); og.translate(540, cap.y || 1380); og.scale(pop, pop); og.font = `${cap.size || 64}px MB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
    const mw = og.measureText(word).width; if (mw > 900) { const k = 900 / mw; og.scale(k, k); }
    og.shadowColor = 'rgba(0,0,0,0.5)'; og.shadowBlur = 12; og.shadowOffsetY = 4; og.lineWidth = 11; og.strokeStyle = '#140c08'; og.strokeText(word, 0, 0); og.shadowColor = 'transparent'; og.fillStyle = cap.col || '#ffffff'; og.fillText(word, 0, 0); og.restore(); }
  const fl = FLASH(f); if (fl > 0) { og.fillStyle = `rgba(255,250,240,${fl})`; og.fillRect(0, 0, 1080, 1920); }
  return true;
};
window.N = N; window.ready = true;
