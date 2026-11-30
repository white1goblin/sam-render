// The Smoke Room v2 — renderer with painterly set, post chain (AO, DOF, bloom, grade), Rick-style captions.
import * as THREE from './lib/three.module.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, DepthOfFieldEffect, HueSaturationEffect, BrightnessContrastEffect, VignetteEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { person } from './people.js';
import { shadeCard } from './cardshade.js';
import { buildSet } from './set.js';
import { SHOTS, shotAt, camAt, castAt, smokeTAt, worldAt, gradeAt, CAPS, FLASH } from './story.js';
const Q = new URLSearchParams(location.search), OFF = (Q.get('off') || '').split(','), SC = +(Q.get('s') || 1);
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const out = document.getElementById('out'); out.width = 1080; out.height = 1920; const og = out.getContext('2d');
const R = new THREE.WebGLRenderer({ canvas: glc, antialias: false, stencil: false, depth: true, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setSize(W, H, false);
R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, W / H, 0.05, 60); S.background = new THREE.Color('#2a1a14');
const ff = new FontFace('MB', 'url(fonts/Montserrat-Black.ttf)'); await ff.load(); document.fonts.add(ff);
const cvt = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const SET = buildSet(S);
const { doorG, hallLight, sash, hands, chairs, LX, wz0, wz1, wy0, VX, VY, RH, ZB } = SET; export const SEATS = SET.SEATS;
const beams = [];
// ================= lights: warm low sun through the blinds (key), cool sky bounce, warm practicals
const sun = new THREE.DirectionalLight('#ffa64d', 7.5); sun.position.set(-6.5, 3.6, 2.6); sun.target.position.set(0.2, 0.6, -1.6); S.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 16 }); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.015;
const hemi = new THREE.HemisphereLight('#7fa6ff', '#5a3424', 1.05); S.add(hemi);
const pl = new THREE.PointLight('#ffb060', 9, 7, 2); pl.position.copy(SET.bulbPos); pl.castShadow = true; pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.002; S.add(pl);
const pl2 = new THREE.PointLight('#ffb060', 5, 6, 2); pl2.position.set(0, RH - 0.62, 1.0); S.add(pl2);
const rim = new THREE.PointLight('#6f9bff', 4, 6, 2); rim.position.set(1.6, 2.2, 1.2); S.add(rim);
// ================= post
const composer = new EffectComposer(R, { frameBufferType: THREE.HalfFloatType });
composer.addPass(new RenderPass(S, cam));
let ao = null; if (!OFF.includes('ao')) { ao = new N8AOPostPass(S, cam, W, H); Object.assign(ao.configuration, { aoRadius: 0.6, distanceFalloff: 0.5, intensity: 2.6, aoSamples: 16, denoiseSamples: 8, halfRes: true, color: new THREE.Color(0x2a1408) }); ao.setQualityMode('Medium'); composer.addPass(ao); }
let dof = null; if (!OFF.includes('dof')) { dof = new DepthOfFieldEffect(cam, { focusDistance: 0, focalLength: 0.05, bokehScale: 5 * SC, height: Math.round(960 * SC) }); composer.addPass(new EffectPass(cam, dof)); }
const bloom = new BloomEffect({ intensity: 0.9, luminanceThreshold: 0.92, luminanceSmoothing: 0.2, mipmapBlur: true, radius: 0.72 });
const hs = new HueSaturationEffect({ saturation: 0.12 }), bc = new BrightnessContrastEffect({ contrast: 0.1 });
composer.addPass(new EffectPass(cam, bloom, hs, bc, new VignetteEffect({ offset: 0.32, darkness: 0.5 })));
composer.addPass(new EffectPass(cam, new SMAAEffect()));

const PX = 530, CWp = 1000, CHp = 1000, GY = 900, RES = 1.5;
const cardGeo = new THREE.PlaneGeometry(CWp / PX, CHp / PX); cardGeo.translate(0, (GY - CHp / 2) / PX, 0);
const blobT = cvt(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(20,12,20,0.55)'); gr.addColorStop(1, 'rgba(20,12,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
class Card { constructor() { this.c = document.createElement('canvas'); this.c.width = CWp * RES; this.c.height = CHp * RES; this.g = this.c.getContext('2d', { willReadFrequently: true });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 8;
    this.mesh = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: this.t, color: '#fbf6f0', toneMapped: false, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }));
    this.mesh.castShadow = true; this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 }); S.add(this.mesh);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false })); this.blob.rotation.x = -Math.PI / 2; S.add(this.blob); this.key = ''; }
  draw(o, sh) { const k = JSON.stringify(o) + sh; if (k === this.key) return; this.key = k; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.c.width, this.c.height); g.setTransform(RES, 0, 0, RES, 0, 0);
    person(g, 500, GY, o); g.setTransform(1, 0, 0, 1, 0, 0); shadeCard(this.c, { vx: sh, vy: -0.35, rim: [255, 214, 150], rimI: 0.7, coreI: 0.32, rimPx: 26 }); this.t.needsUpdate = true; } }
const CARDS = { benny: new Card(), glasses: new Card(), stache: new Card(), doc: new Card() };

// ================= smoke: deterministic puffs as a function of smoke time T (s since the vent started)
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const puffs = [0, 1, 2, 3].map(() => cvt(256, 256, (g) => { g.filter = 'blur(3px)'; const cs = []; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + rnd(); const r = 30 + rnd() * 26; cs.push([128 + Math.cos(a) * 52 * (0.6 + rnd() * 0.4), 132 + Math.sin(a) * 40 * (0.6 + rnd() * 0.4), r]); } cs.push([128, 128, 62]);
  for (const [x, y, r] of cs) { const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#d9dde2'); gr.addColorStop(1, '#aeb4bd'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }));
const NP = 230, P = [], WX = [-1.75, -0.52, 0.5, 1.55];
for (let i = 0; i < NP; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffs[i % 4], transparent: true, depthWrite: false, fog: true })); sp.visible = false; S.add(sp);
  P.push({ sp, b: i * 1.25 + rnd() * 0.8, ang: rnd() * 6.283, rad: rnd(), dz: rnd(), dy: rnd(), s: 0.45 + rnd() * 0.6, ph: rnd() * 6.28, rot: (rnd() - 0.5) * 0.8, l: 0.72 + rnd() * 0.14 }); }
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function smokeUpdate(T, t, wind) { // wind: 0..1 pulls puffs toward the open window
  const depth = Math.min(1.45, 0.25 + T / 120); // smoke layer thickness under the ceiling (m)
  for (const p of P) { const a = T - p.b; if (T <= 0 || a < 0) { p.sp.visible = false; continue; } p.sp.visible = true;
    const k = Math.min(1, a / 3.2);  // stream phase: out of the vent and up
    let x = VX + Math.sin(p.ang) * 0.15 * k, y = VY + 0.05 + k * 0.7, z = ZB + 0.12 + k * 0.45, s = 0.14 + k * 0.4;
    if (a > 3.2) { const sp = Math.min(1, (a - 3.2) / 40); // spread through the room, sink with the layer
      s = Math.min(0.8, 0.35 + p.s * (0.5 + sp * 0.4));
      x = VX + Math.cos(p.ang) * (0.3 + p.rad * 2.0) * Math.min(1, 0.25 + sp * 1.2); z = ZB + 0.3 + p.dz * 2.4 * Math.min(1, 0.15 + sp); y = RH - 0.1 - p.dy * depth * Math.min(1, 0.3 + sp);
      if (z > -1.85) { if (p.rad < 0.14) { x = WX[Math.floor(p.ang * 10) % 4] + Math.sin(p.ph) * 0.12; z = -1.75 + p.dz * 0.7; s = 0.3 + p.s * 0.2; y = Math.max(0.95 + p.dy * 0.6, RH - 0.1 - depth * 1.1 + p.dy * 0.4); } else { s = Math.min(s, 0.75); y = Math.max(y, 1.5 + s * 0.42 + p.dy * 0.5); } }  // in front of the cast: above their heads, or in the gaps between them
      x = Math.max(-2.0, Math.min(2.0, x)); }
    x += Math.sin(t * 0.6 + p.ph) * 0.05; y += Math.sin(t * 0.45 + p.ph * 1.3) * 0.03;
    if (wind > 0) { const w = wind * Math.max(0, 1 - Math.hypot(x - LX, z - (wz0 + wz1) / 2) / 2.4); x -= w * 0.8; }
    p.sp.position.set(x, y, z); p.sp.scale.set(s, s * 0.82, 1); p.sp.material.rotation = p.rot + t * 0.05;
    p.sp.material.opacity = (a < 3.2 ? 0.8 - k * 0.25 : 0.3 + p.dy * 0.22) * Math.min(1, a / 0.5); p.sp.material.color.setHSL(0.08, 0.25, p.l * 0.95); }
}

// ================= frame
const NS = 26, STR = [];
for (let j = 0; j < NS; j++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffs[j % 4], transparent: true, depthWrite: false, fog: true })); sp.visible = false; S.add(sp); STR.push({ sp, o: j / NS, w: rnd() - 0.5, v: rnd(), r: (rnd() - 0.5) * 0.8 }); }
function streamUpdate(T, t) { for (const q of STR) { if (T <= 0) { q.sp.visible = false; continue; } const life = 2.6, ph = ((T / life) + q.o) % 1, age = ph * life; if (age > T) { q.sp.visible = false; continue; } q.sp.visible = true;
    const x = VX + q.w * 0.25 * (0.2 + ph) + Math.sin(t * 2 + q.o * 9) * 0.03 * ph, y = VY + 0.02 + ph * 0.55 + q.v * 0.1 * ph, z = ZB + 0.1 + ph * 0.7, s = 0.12 + ph * 0.55;
    q.sp.position.set(x, y, z); q.sp.scale.set(s, s * 0.85, 1); q.sp.material.rotation = q.r + ph; q.sp.material.opacity = Math.min(1, ph * 8) * (1 - ph) * 0.95 * Math.min(1, T / 0.6); q.sp.material.color.setHSL(0.6, 0.04, 0.8); } }
const fogC = new THREE.Color('#d9b894');
const _v = new THREE.Vector3();
window.renderFrame = (f) => {
  const t = f / 30, sh = shotAt(f), w = worldAt(f);
  const c = camAt(f); cam.position.set(...c.pos); cam.fov = c.fov; cam.updateProjectionMatrix(); cam.lookAt(...c.tgt); if (c.roll) cam.rotateZ(c.roll);
  const T = smokeTAt(f); smokeUpdate(T, t, w.wind || 0); streamUpdate(T, t);
  for (const q of [...P.map((p) => p.sp), ...STR.map((x) => x.sp)]) if (q.visible) { const d = q.position.distanceTo(cam.position); q.material.opacity *= Math.min(1, Math.max(0, (d - 0.6) / 0.9)); }
  S.fog = T > 20 ? new THREE.FogExp2(fogC, Math.min(0.05, (T - 20) / 5000)) : null;
  doorG.rotation.y = -(w.door || 0) * 1.45; hallLight.visible = (w.door || 0) > 0.02; sash.position.set(LX + 0.06, wy0 + 0.02 + (w.sash || 0) * 0.34, (wz0 + wz1) / 2);
  const mins = 10 + t / 6 + (w.clockOff || 0); hands[0].rotation.z = -(mins / 60) * Math.PI * 2 / 12 - Math.PI * 2 * (2 / 12); hands[1].rotation.z = -(mins / 60) * Math.PI * 2;
  const cast = castAt(f);
  for (const [k, card] of Object.entries(CARDS)) { const a = cast[k]; card.mesh.visible = card.blob.visible = !!a; if (!a) continue;
    card.draw(a.o, Math.round((a.sh ?? 0.8) * 10) / 10);
    if (a.seatZ !== undefined) { // seated: draw the card in front of the seat but projected exactly where a card on the seat would be
      const cp = cam.position, t = (a.z - cp.z) / (a.seatZ - cp.z); card.mesh.position.set(cp.x + (a.x - cp.x) * t, cp.y * (1 - t), a.z); card.mesh.scale.setScalar(t); }
    else { card.mesh.position.set(a.x, a.y || 0, a.z); card.mesh.scale.setScalar(1); }
    card.mesh.rotation.set(0, Math.atan2(cam.position.x - card.mesh.position.x, cam.position.z - card.mesh.position.z), 0);
    card.blob.position.set(a.x + 0.05, 0.008, a.z + 0.03); card.blob.scale.set(a.o.sit ? 0.75 : 0.55, 0.34, 1); }
  for (const [k, ch] of Object.entries(chairs)) ch.visible = !(w.hide || []).includes(k);
  if (dof) { const d = Math.hypot(c.tgt[0] - c.pos[0], c.tgt[1] - c.pos[1], c.tgt[2] - c.pos[2]); dof.cocMaterial.worldFocusDistance = d; dof.cocMaterial.worldFocusRange = c.range || Math.max(0.9, d * 0.55); }
  composer.render();
  og.setTransform(1, 0, 0, 1, 0, 0); const gd = gradeAt(f); og.filter = gd.filter || 'none'; og.drawImage(glc, 0, 0, 1080, 1920); og.filter = 'none';
  if (gd.tint) { og.fillStyle = gd.tint; og.fillRect(0, 0, 1080, 1920); }
  const cap = CAPS.find((cc) => f >= cc.f0 && f < cc.f1);
  if (cap && !OFF.includes('cap')) { const word = cap.text || cap.w.toLowerCase(); og.save(); og.translate(540, cap.y || 1420); og.font = `${cap.size || 74}px MB`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
    og.shadowColor = 'rgba(0,0,0,0.45)'; og.shadowBlur = 10; og.shadowOffsetY = 4; og.lineWidth = 11; og.strokeStyle = '#140c08'; og.strokeText(word, 0, 0); og.shadowColor = 'transparent'; og.fillStyle = '#ffffff'; og.fillText(word, 0, 0); og.restore(); }
  const fl = FLASH(f); if (fl > 0) { og.fillStyle = `rgba(255,255,255,${fl})`; og.fillRect(0, 0, 1080, 1920); }
  return true;
};
window.ready = true;
