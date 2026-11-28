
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
