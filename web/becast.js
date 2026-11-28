
// ---------------- "The 'Because' Trap" cast (original fictional designs, 1970s campus, no logos) — appended last in toon.js ----------------
// cutter (shaggy hair + thick moustache, mustard wide-collar shirt, brown flares), subj (long auburn hair + headband, teal turtleneck),
// q1 (afro, big round glasses, green sweater vest, books), q2 (grey professor: beard, tweed jacket, bow tie), q3 (blonde bob, orange knit),
// psyA (dark bob, huge glasses, mustard cardigan, clipboard), psyB (curly brown hair + beard, corduroy jacket over a turtleneck).
Object.assign(OUTFITS, {
  cutter: base({ tunic: "#d9a326", sleeve: "#cf9a22", pants: "#6a4228", shoe: "#3a2418", skin: "#efc09a", hair: "#4a2a18", hairStyle: "shag", moustache: "#3a2214", uniform: "collar70", collarCol: "#f4e6c0" }),
  subj: base({ tunic: "#2a8a8a", sleeve: "#268282", pants: "#7a4a2e", shoe: "#3a2418", skin: "#f3c6a2", hair: "#8a3a1e", longHair: "#8a3a1e", lashes: true, uniform: "turtle", headband: "#f2c23a" }),
  q1: base({ tunic: "#5f8a46", sleeve: "#f2eee2", pants: "#4a4a5e", shoe: "#2a2220", skin: "#8a5a3a", hair: "#1e1610", hairStyle: "afro", glasses: true, uniform: "cardigan", vestCol: "#f2eee2" }),
  q2: base({ tunic: "#8a7452", sleeve: "#86704e", pants: "#5a5048", shoe: "#2a2220", skin: "#f0caa8", hair: "#b8b4ac", beard: "#c4c0b8", beardK: 0.62, glasses: true, uniform: "cord", tie: "#a8322e" }),
  q3: base({ tunic: "#e0742a", sleeve: "#d86c24", pants: "#3a3a4a", shoe: "#5a3422", skin: "#f3c6a2", hair: "#d8b060", bob: "#d8b060", lashes: true, uniform: "sweater" }),
  psyA: base({ tunic: "#d9a326", sleeve: "#cf9a22", pants: "#4a3a34", shoe: "#2a2220", skin: "#f0c8a4", hair: "#2a1c18", bob: "#2a1c18", lashes: true, glasses: true, uniform: "cardigan", vestCol: "#f4efe2" }),
  psyB: base({ tunic: "#7a5030", sleeve: "#744a2c", pants: "#3a3a46", shoe: "#2a2220", skin: "#e8b894", hair: "#5a3a22", hairStyle: "curly", beard: "#5a3a22", beardK: 0.62, uniform: "cord", tie: "#3a2a24", turtleCol: "#e8dcc0" }),
});
// 1970s wide pointed collar shirt (open neck, chest pocket, buttons)
SAM_TORSO.collar70 = (p, O, tcx, T, chin, torsoBot, HH, u) => { fabric(p, tcx, T, chin, torsoBot, HH, u);
  const d1 = mul(O.tunic, [0.78, 0.74, 0.7]);
  p.poly([[tcx - 0.2 * T.a, chin - 0.04 * HH], [tcx + 0.2 * T.a, chin - 0.04 * HH], [tcx, chin + 0.32 * HH]], O.skin || "#efc09a", 1.2 * u); // open neck
  for (const sd of [-1, 1]) p.poly([[tcx + sd * 0.04 * T.a, chin + 0.3 * HH], [tcx + sd * 0.5 * T.a, chin - 0.1 * HH], [tcx + sd * 0.98 * T.a, chin + 0.12 * HH], [tcx + sd * 0.62 * T.a, chin + 0.36 * HH]], O.collarCol, 1.6 * u); // big pointed collar
  p.stroke([[tcx, chin + 0.32 * HH], [tcx, torsoBot]], 1.4 * u, d1);
  for (let k = 0; k < 3; k++) p.dot(tcx + 0.07 * T.a, chin + (0.46 + k * 0.2) * HH, 2.4 * u, "#f4e6c0");
  p.poly(rrect(tcx + 0.42 * T.a, chin + 0.44 * HH, tcx + 0.9 * T.a, chin + 0.66 * HH, 2 * u), O.tunic, 1.3 * u); // chest pocket
  p.band([[tcx - 1.5 * T.a, torsoBot - 0.06 * HH], [tcx + 1.5 * T.a, torsoBot - 0.06 * HH]], "#4a2a18", 0.07 * HH, 1.2 * u); // belt
  p.poly(rrect(tcx - 0.18 * T.a, torsoBot - 0.1 * HH, tcx + 0.18 * T.a, torsoBot - 0.02 * HH, 2 * u), "#e2b23a", 1.2 * u); }; // buckle
// turtleneck
SAM_TORSO.turtle = (p, O, tcx, T, chin, torsoBot, HH, u) => { fabric(p, tcx, T, chin, torsoBot, HH, u);
  const d1 = mul(O.tunic, [0.8, 0.78, 0.76]);
  p.poly(rrect(tcx - 0.46 * T.a, chin - 0.2 * HH, tcx + 0.46 * T.a, chin + 0.08 * HH, 6 * u), O.tunic, 1.6 * u);
  for (let k = 0; k < 3; k++) p.stroke([[tcx - 0.42 * T.a, chin - (0.14 - k * 0.08) * HH], [tcx + 0.42 * T.a, chin - (0.14 - k * 0.08) * HH]], 1.3 * u, d1);
  p.band([[tcx - 1.5 * T.a, torsoBot - 0.08 * HH], [tcx + 1.5 * T.a, torsoBot - 0.08 * HH]], d1, 0.09 * HH, 1.2 * u); };
// patch: the corduroy jacket can sit over a turtleneck instead of shirt + tie
{ const cord0 = SAM_TORSO.cord; SAM_TORSO.cord = (p, O, tcx, T, chin, torsoBot, HH, u) => { cord0(p, O, tcx, T, chin, torsoBot, HH, u);
  if (O.turtleCol) { p.poly([[tcx - 0.42 * T.a, chin - 0.1 * HH], [tcx + 0.42 * T.a, chin - 0.1 * HH], [tcx + 0.15 * T.a, chin + 0.72 * HH], [tcx - 0.15 * T.a, chin + 0.72 * HH]], O.turtleCol, 1.4 * u);
    p.poly(rrect(tcx - 0.4 * T.a, chin - 0.2 * HH, tcx + 0.4 * T.a, chin + 0.06 * HH, 6 * u), O.turtleCol, 1.5 * u); }
  else if (O.bowTie) {} }; }
// a stack of paper sheets held in the hand: o.pages = 5 | 20 (label sticker), o.fan = 0..1 fans the sheets out
const sheetStack = (p, x, y, u, o) => { const g = p.g, n = o.pages || 5, big = n > 10; g.save(); g.translate(x, y); g.rotate(o.stackA ?? -0.08);
  const th = big ? 3.4 : 2.2, fan = o.fan || 0, cnt = big ? 9 : 5;
  for (let i = cnt - 1; i >= 0; i--) { g.save(); g.rotate((i - cnt / 2) * 0.05 * fan); const dy = -i * th * u * (1 - fan * 0.6);
    p.poly(rrect(-19 * u, -26 * u + dy, 19 * u, 22 * u + dy, 1.2 * u), i % 2 ? "#f4f0e2" : "#fbf8f0", 1.6 * u);
    if (i === 0) for (let k = 0; k < 6; k++) p.stroke([[-13 * u, -16 * u + k * 6 * u], [(k % 2 ? 6 : 13) * u, -16 * u + k * 6 * u]], 1.1 * u, "#8a96a8"); g.restore(); }
  if (o.label !== false) { const ly = -26 * u - (cnt - 1) * th * u * (1 - fan * 0.6) + 2 * u; p.poly(rrect(-16 * u, ly - 3 * u, 16 * u, ly + 13 * u, 2 * u), big ? "#e8463a" : "#f2c23a", 1.5 * u);
    g.fillStyle = big ? "#ffffff" : "#1e1820"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${11 * u}px MB, Arial Black, Arial`; g.fillText(String(n), 0, ly + 5.5 * u); }
  g.restore(); };
Object.assign(PROPS, {
  sheets: sheetStack,
  // books hugged by q1
  books: (p, x, y, u, o) => { for (const [dy, col, w] of [[0, "#8a2a2a", 40], [-9, "#2a4a7a", 36], [-17, "#3a6a4a", 42]]) { p.poly(rrect(x - w / 2 * u, y + dy * u - 4 * u, x + w / 2 * u, y + dy * u + 4 * u, 1.5 * u), col, 1.8 * u); p.stroke([[x - w / 2 * u + 3 * u, y + dy * u], [x + w / 2 * u - 3 * u, y + dy * u]], 1 * u, "#f2e8c8"); } },
  clipboard: (p, x, y, u, o) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(o.clipA ?? 0.12); p.poly(rrect(-17 * u, -24 * u, 17 * u, 22 * u, 2 * u), "#a8743f", 2 * u); p.poly(rrect(-14 * u, -19 * u, 14 * u, 19 * u, 1 * u), "#fbf8f0", 1.2 * u);
    p.poly(rrect(-7 * u, -27 * u, 7 * u, -20 * u, 1.5 * u), "#b8bec6", 1.4 * u); for (let k = 0; k < 5; k++) { p.stroke([[-10 * u, -12 * u + k * 6 * u], [-5 * u, -12 * u + k * 6 * u]], 1.2 * u, "#3a6ad8"); p.stroke([[-2 * u, -12 * u + k * 6 * u], [(k % 2 ? 6 : 10) * u, -12 * u + k * 6 * u]], 1 * u, "#8a96a8"); } g.restore(); },
  magnifier: (p, x, y, u, o) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(o.magA ?? -0.5); p.band([[0, 0], [0, 22 * u]], "#6a4428", 6 * u, 1.6 * u); p.ell(0, -12 * u, 13 * u, 13 * u, "#cfe6f2", 3 * u); p.ell(-4 * u, -16 * u, 4 * u, 3 * u, "#ffffff", 0); g.restore(); },
});
// wristwatch (drawn on the chosen wrist when opts.watch)
{ const late0 = samLate; }
