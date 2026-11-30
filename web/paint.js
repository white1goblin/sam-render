// Painterly procedural canvas textures (seeded, deterministic). Colour variation, dabs, grime, edge wear.
import * as THREE from './lib/three.module.js';
let s = 12345; export const prand = () => (s = (s * 16807) % 2147483647) / 2147483647; export const pseed = (v) => { s = v; };
const hex = (c) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const shade = (c, k, dh = 0) => { let [r, g, b] = hex(c); const m = Math.max(r, g, b), mn = Math.min(r, g, b); // simple lightness scale + hue nudge toward warm (dh>0) or cool
  r = Math.min(255, r * k + dh * 20); g = Math.min(255, g * k + dh * 6); b = Math.min(255, b * k - dh * 14); return `rgb(${r | 0},${g | 0},${b | 0})`; };
// fbm-ish noise overlay: random low-res grids upscaled with smoothing
export function noiseLayer(g, w, h, cell, amp, mode = 'overlay') {
  const cw = Math.max(2, Math.ceil(w / cell)), ch = Math.max(2, Math.ceil(h / cell)); const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d'); const im = x.createImageData(cw, ch);
  for (let i = 0; i < cw * ch; i++) { const v = 128 + (prand() - 0.5) * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } x.putImageData(im, 0, 0);
  g.save(); g.globalCompositeOperation = mode; g.globalAlpha = amp; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, h); g.restore();
}
export function hueDrift(g, w, h, cols, cell, amp) { const cw = Math.ceil(w / cell) + 1, ch = Math.ceil(h / cell) + 1; const c = document.createElement('canvas'); c.width = cw; c.height = ch; const x = c.getContext('2d');
  for (let i = 0; i < cw; i++) for (let j = 0; j < ch; j++) { x.fillStyle = cols[Math.floor(prand() * cols.length)]; x.fillRect(i, j, 1, 1); }
  g.save(); g.globalAlpha = amp; g.globalCompositeOperation = 'soft-light'; g.imageSmoothingEnabled = true; g.drawImage(c, 0, 0, w, h); g.restore(); }
export function dabs(g, w, h, n, r0, r1, cols, a = 0.32) { g.save(); for (let i = 0; i < n; i++) { const x = prand() * w, y = prand() * h, r = r0 + prand() * (r1 - r0);
    g.globalAlpha = a * (0.6 + prand() * 0.4); g.fillStyle = cols[Math.floor(prand() * cols.length)]; g.beginPath(); g.ellipse(x, y, r, r * (0.35 + prand() * 0.3), prand() * 3.14, 0, 7); g.fill(); } g.restore(); }
export function grime(g, w, h, amt, fromBottom = true) { const gr = g.createLinearGradient(0, fromBottom ? h : 0, 0, fromBottom ? h * 0.45 : h * 0.4); gr.addColorStop(0, `rgba(40,22,10,${amt})`); gr.addColorStop(1, 'rgba(40,22,10,0)'); g.save(); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.restore(); }
export function tex(w, h, fn, rx = 1, ry = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.userData.canvas = c; return t; }
export function bumpOf(t) { const b = new THREE.CanvasTexture(t.image); b.wrapS = b.wrapT = THREE.RepeatWrapping; b.repeat.copy(t.repeat); b.colorSpace = THREE.NoColorSpace; return b; }
// generic painted surface
export function painted(base, opts = {}) { const { w = 512, h = 512, cell = 48, amp = 0.35, dab = 500, grimeA = 0.25, warm = ['#ffcf8a', '#ff9d5c'], cool = ['#6f8fd0', '#8a6fc0'], rx = 1, ry = 1, extra } = opts;
  return tex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); hueDrift(g, w, h, [...warm, ...cool], cell * 2.5, 0.35); noiseLayer(g, w, h, cell, amp); noiseLayer(g, w, h, cell / 4, amp * 0.5);
    dabs(g, w, h, dab, 3, 14, [shade(base, 1.18, 1), shade(base, 0.82, -1), shade(base, 1.05)], 0.28); if (extra) extra(g, w, h); if (grimeA) grime(g, w, h, grimeA); }, rx, ry); }
