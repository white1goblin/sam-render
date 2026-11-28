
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
