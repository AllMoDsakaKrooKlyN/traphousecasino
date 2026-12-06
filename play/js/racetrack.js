/* Uptown Downs (Uptown): horse races and greyhound races. You sit up in the grandstand under the roof, looking down at the
   home stretch: rows of seats in front of you, the crowd around you, light towers, the tote board out in the infield.
   Pick a runner off the race card, bet Win, Place or Show with your coins, and watch them go one lap of the oval. */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3) return;
  const { sphere, cylinder, box, capsule } = G3;
  const A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  const ST = 60, RAD = 40, L = ST * 4 + Math.PI * RAD * 2 / 1, FIN = 20; // two straights 120 long, two turns
  const HORSES = ['Hood Rich', 'Rent Due', 'Front Porch', 'Big Chain', 'Late Fee', 'Corner Store', 'Mama’s Money', 'No Credit', 'Sunday Best', 'Cash Only', 'Block Party', 'Double Shift'];
  const DOGS = ['Lil Bit', 'Pay Day', 'Quick Change', 'Bad Check', 'Snack Pack', 'Zoom Zoom', 'Lucky Lou', 'Two Step', 'Jet Black', 'Slim Pickins'];
  const SILK = ['#dc2626', '#f8fafc', '#2563eb', '#facc15', '#16a34a', '#111827', '#f97316', '#db2777'];
  const COATS = ['#6b3a1e', '#3b2416', '#8a5a2b', '#1f1410', '#a0522d', '#4a2c1a', '#c08a50', '#2b1d14'], DCOATS = ['#9ca3af', '#1f2937', '#d6c3a1', '#6b4f3a', '#e5e7eb', '#4b5563', '#b45309', '#111'];
  const R = { on: false, kind: 'horse', st: 'card', field: [], t: 0, pick: -1, type: 'win', bet: 0, finish: [], lead: 0, race: 0 };

  // where a runner is: s = distance around the oval (0 at the top of the home stretch), lane = how far out from the rail
  function at(s, lane) { s = ((s % L) + L) % L; const o = RAD + 1.2 + lane;
    if (s < ST * 2) return { x: -ST + s, z: o, h: 0 };
    s -= ST * 2; if (s < Math.PI * RAD) { const a = Math.PI / 2 - s / RAD; return { x: ST + Math.cos(a) * o, z: Math.sin(a) * o, h: -(Math.PI / 2 - a) }; }
    s -= Math.PI * RAD; if (s < ST * 2) return { x: ST - s, z: -o, h: Math.PI };
    s -= ST * 2; const a = -Math.PI / 2 - s / RAD; return { x: -ST + Math.cos(a) * o, z: Math.sin(a) * o, h: Math.PI + (-Math.PI / 2 - a) }; }
  const DIST = L, START = ((FIN + ST) - DIST + L * 2) % L; // one full lap, finishing at the post in front of the stands

  function newField() { const n = 8, names = (R.kind === 'horse' ? HORSES : DOGS).slice(), seed0 = Date.now() % 9973; let sd = seed0 || 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    const F = []; for (let i = 0; i < n; i++) F.push({ n: i + 1, name: names[i], pow: 0.82 + rnd() * 0.36, col: SILK[i], coat: (R.kind === 'horse' ? COATS : DCOATS)[i] });
    const w = F.map(f => Math.pow(f.pow, 9)), tw = w.reduce((a, b) => a + b, 0); F.forEach((f, i) => { const p = w[i] / tw; f.odds = Math.max(1, Math.round((0.82 / p - 1) * 2) / 2); });
    R.field = F; }

  async function open() { const a = A(); if (!a || !root.CITY) return; R.on = true; R.st = 'card'; R.kind = R.kind || 'horse'; newField();
    root.CITY.sub({ build: scene, frame, close: () => { R.on = false; const u = document.getElementById('rcUI'); if (u) u.remove(); } }); ui(); a.sfx('click'); }

  // ---------- the stadium ----------
  function scene(W3) { const m = W3.m, sc = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 24, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); sc.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', box(1, 1, 1)), mat, p, r, s);
    const cy = (mat, p, s, r) => add(m('rcCyl', (() => { const g = cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s), neon = c => W3.mat(c, { unlit: true });
    let seed = 91; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sky = W3.canvasTex('rcSky', 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0b1530'); g.addColorStop(0.7, '#5b3a8a'); g.addColorStop(1, '#f59e0b'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { const bw = 14 + Math.random() * 26, bh = 20 + Math.random() * 60; x.fillStyle = 'rgba(12,10,24,.9)'; x.fillRect(i * 26, h - bh, bw, bh); } });
    for (const [p, r] of [[[0, 50, -160], [Math.PI / 2, 0, 0]], [[-190, 50, 0], [Math.PI / 2, 0, Math.PI / 2]], [[190, 50, 0], [Math.PI / 2, 0, -Math.PI / 2]]]) add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), p, r, [400, 1, 120]);
    add(m('thPlate', G3.plane(1, 1)), W3.mat('#0b1530', { unlit: true, twoSide: true }), [0, 110, 0], [0, 0, 0], [500, 1, 400]);
    add(m('thPlate', G3.plane(1, 1)), toon('#1f3d1f', { spec: 0.05 }), [0, -0.05, 0], [0, 0, 0], [420, 1, 320]); // grounds
    // the dirt oval and the grass infield
    const dirt = W3.canvasTex('rcDirt', 256, 256, (x, w, h) => { x.fillStyle = '#8a5a34'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '40,20,8' : '200,150,100') + ',' + Math.random() * 0.12 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }), dm = W3.mat([1, 1, 1], { tex: dirt, spec: 0.05 });
    for (const z of [RAD + 7, -(RAD + 7)]) bx(dm, [0, 0.01, z], [ST * 2, 0.02, 14]);
    for (const sx of [-1, 1]) for (let k = 0; k <= 24; k++) { const a = -Math.PI / 2 + k / 24 * Math.PI, ang = sx > 0 ? a : Math.PI - a; bx(dm, [sx * ST + Math.cos(ang) * (RAD + 7), 0.01, Math.sin(ang) * (RAD + 7)], [14, 0.02, (RAD + 7) * Math.PI / 24 + 0.6], [0, -ang, 0]); }
    const grass = W3.canvasTex('rcGrass', 256, 256, (x, w, h) => { for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#2f7a32' : '#357f37'; x.fillRect(i * 16, 0, 16, h); } }), gm = W3.mat([1, 1, 1], { tex: grass, spec: 0.05 });
    bx(gm, [0, 0.02, 0], [ST * 2, 0.02, RAD * 2]); for (const sx of [-1, 1]) add(m('rcDisk', cylinder(1, 1, 1, 40)), gm, [sx * ST, 0.02, 0], [0, 0, 0], [RAD, 0.02, RAD]);
    // white rails inside and out
    const rail = toon('#f8fafc', { spec: 1 }); for (const r0 of [RAD, RAD + 14]) { for (let x = -ST; x < ST; x += 4) for (const z of [r0, -r0]) { cy(rail, [x, 0, z], [0.07, 1.1, 0.07]); } for (const z of [r0, -r0]) bx(rail, [0, 1.1, z], [ST * 2, 0.12, 0.12]);
      for (const sx of [-1, 1]) for (let k = 0; k < 30; k++) { const a = -Math.PI / 2 + k / 30 * Math.PI, ang = sx > 0 ? a : Math.PI - a; const px = sx * ST + Math.cos(ang) * r0, pz = Math.sin(ang) * r0; cy(rail, [px, 0, pz], [0.07, 1.1, 0.07]); bx(rail, [px, 1.1, pz], [0.12, 0.12, r0 * Math.PI / 30 + 0.2], [0, -ang, 0]); } }
    // the finish post, the infield lake and the tote board
    cy(toon('#facc15', { spec: 1 }), [FIN, 0, RAD + 15], [0.18, 6, 0.18]); add(m('sph', sphere(12)), neon('#facc15'), [FIN, 6.2, RAD + 15], [0, 0, 0], [0.5, 0.5, 0.5]); bx(W3.mat('#f8fafc', { unlit: true }), [FIN, 0.03, RAD + 7], [0.3, 0.02, 14]);
    add(m('rcDisk', cylinder(1, 1, 1, 40)), W3.mat('#1e3a5f', { spec: 2.5, shin: 200 }), [-30, 0.05, 0], [0, 0, 0], [16, 0.02, 10]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(m('sph', sphere(10)), toon('#166534'), [-30 + Math.cos(a) * 19, 0.8, Math.sin(a) * 12], [0, 0, 0], [1.4, 1.3, 1.4]); }
    T.tote = W3.canvasTex('rcTote_' + R.kind + R.race + '_' + Date.now(), 512, 256, drawTote); bx(toon('#111'), [10, 16, -72], [40, 18, 1]); bx(W3.mat([1, 1, 1], { tex: T.tote, unlit: true }), [10, 16.4, -71.45], [38, 17, 0.06]);
    for (const lx of [-6, 26]) cy(toon('#334155'), [lx, 0, -72], [0.5, 7, 0.5]);
    // the light towers
    for (const [lx, lz] of [[-110, 70], [110, 70], [-110, -70], [110, -70]]) { cy(toon('#475569'), [lx, 0, lz], [0.5, 40, 0.5]); bx(toon('#1f2937'), [lx, 40, lz], [7, 3.5, 1]); for (let i = 0; i < 6; i++) bx(neon('#fffbe6'), [lx - 2.6 + (i % 3) * 2.6, 39.3 + Math.floor(i / 3) * 1.5, lz + (lz > 0 ? -0.55 : 0.55)], [2, 1.1, 0.1]); }
    // the grandstand: you're up in it. Rows of seats step back and up, the crowd fills them, a roof overhead
    const seatC = [toon('#7f1d1d', { spec: 0.5 }), toon('#991b1b', { spec: 0.5 })], conc = toon('#9ca3af', { spec: 0.1 }), crowd = ['#111827', '#7c3aed', '#dc2626', '#f8fafc', '#facc15', '#16a34a', '#2563eb', '#f97316', '#db2777', '#78350f'];
    for (let r = 0; r < 16; r++) { const z = RAD + 19 + r * 1.6, y = 1 + r * 0.9; bx(conc, [0, y - 0.5, z], [150, 1, 1.6]);
      for (let x = -72; x <= 72; x += 1.4) { const seat = seatC[r % 2]; bx(seat, [x, y + 0.25, z - 0.1], [1.1, 0.5, 0.9]); bx(seat, [x, y + 0.75, z + 0.4], [1.1, 0.9, 0.18]);
        if (rnd() < 0.55 && !(r >= 11 && r <= 13 && Math.abs(x - 2) < 4)) { const c = toon(crowd[Math.floor(rnd() * crowd.length)]); add(m('cap', capsule(0.32, 0.55, 8)), c, [x, y + 1, z + 0.05], [0, 0, 0], [1, 1, 1]); add(m('sph', sphere(8)), toon(['#3b2416', '#6b4423', '#8d5524', '#c68642'][Math.floor(rnd() * 4)]), [x, y + 1.75, z + 0.05], [0, 0, 0], [0.27, 0.3, 0.27]); } } }
    bx(toon('#1f2937'), [0, 1, RAD + 17.6], [150, 2, 0.4]); bx(toon('#d4a017', { spec: 1.5 }), [0, 2.1, RAD + 17.6], [150, 0.15, 0.5]);
    bx(toon('#e5e7eb', { spec: 0.4 }), [0, 22, RAD + 31], [156, 0.6, 30], [0.12, 0, 0]); for (let x = -72; x <= 72; x += 18) cy(toon('#cbd5e1'), [x, 0, RAD + 44], [0.35, 22, 0.35]);
    bx(toon('#0f172a'), [0, 11, RAD + 46], [156, 22, 1]);
    const ban = W3.canvasTex('rcBan', 1024, 128, (x, w, h) => { x.fillStyle = '#0b0710'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.shadowColor = '#facc15'; x.shadowBlur = 20; x.fillStyle = '#fde047'; x.font = 'italic 900 86px Impact, sans-serif'; x.fillText('UPTOWN DOWNS', w / 2, 96); });
    bx(W3.mat([1, 1, 1], { tex: ban, unlit: true }), [0, 20.6, RAD + 16.8], [44, 5.5, 0.1], [0.12, 0, 0]);
    // the runners
    R.nodes = R.field.map((f, i) => runner(W3, sc, f, m, toon));
    W3.scene = sc; W3.table = W3.group(); W3.cardLayer = W3.group(); sc.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); sc.kids.push(W3.itemLayer);
    place(0); cam(true); return sc; }
  const T = {};
  function runner(W3, sc, f, m, toon) { const dog = R.kind === 'dog', k = dog ? 0.55 : 1, g = W3.group([0, 0, 0], [0, 0, 0], []), coat = toon(f.coat), legs = [];
    const n = (mesh, mat, p, r, s) => { const x = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); g.kids.push(x); return x; };
    n(m('cap', capsule(0.32, 0.55, 8)), coat, [0, 1.55 * k, 0], [0, 0, Math.PI / 2], [1.25 * k, (dog ? 1.5 : 2.2) * k, 1.25 * k]);
    n(m('box', box(1, 1, 1)), coat, [(dog ? 0.85 : 1.15) * k, 2.05 * k, 0], [0, 0, dog ? -0.3 : -0.75], [0.9 * k, (dog ? 0.32 : 0.42) * k, 0.38 * k]);
    n(m('box', box(1, 1, 1)), coat, [(dog ? 1.35 : 1.55) * k, (dog ? 2.2 : 2.55) * k, 0], [0, 0, dog ? 0.15 : 0.5], [(dog ? 0.75 : 0.85) * k, 0.3 * k, 0.3 * k]);
    n(m('box', box(1, 1, 1)), toon('#111'), [-1.15 * k, 1.45 * k, 0], [0, 0, dog ? 0.2 : 0.9], [0.6 * k, 0.12 * k, 0.12 * k]);
    for (const [lx, lz] of [[0.65, 0.22], [0.65, -0.22], [-0.65, 0.22], [-0.65, -0.22]]) { const leg = W3.group([lx * k * (dog ? 0.9 : 1), 1.3 * k, lz * k], [0, 0, 0], []); leg.kids.push(W3.node(m('box', box(1, 1, 1)), coat, [0, -0.62 * k, 0], [0, 0, 0], [0.16 * k, 1.25 * k, 0.16 * k])); g.kids.push(leg); legs.push(leg); }
    const num = W3.mat([1, 1, 1], { tex: numTex(W3, f), unlit: true, twoSide: true }), skin = toon(['#3b2416', '#8d5524', '#c68642', '#6b4423'][f.n % 4]);
    if (!dog) { // the jockey: silks, white pants, boots, helmet in the same colors; the saddle cloth with the number on both sides
      n(m('box', box(1, 1, 1)), toon(f.col), [0.05, 2.55, 0], [0, 0, 0.45], [0.42, 0.7, 0.46]); n(m('box', box(1, 1, 1)), toon('#f8fafc'), [-0.12, 2.12, 0.2], [0, 0, -0.9], [0.55, 0.18, 0.16]); n(m('box', box(1, 1, 1)), toon('#f8fafc'), [-0.12, 2.12, -0.2], [0, 0, -0.9], [0.55, 0.18, 0.16]);
      n(m('box', box(1, 1, 1)), toon('#111'), [0.05, 1.85, 0.24], [0, 0, 0], [0.16, 0.3, 0.12]); n(m('box', box(1, 1, 1)), toon('#111'), [0.05, 1.85, -0.24], [0, 0, 0], [0.16, 0.3, 0.12]);
      n(m('sph', sphere(10)), skin, [0.32, 3.02, 0], [0, 0, 0], [0.17, 0.19, 0.17]); n(m('sph', sphere(10)), toon(f.col, { spec: 1.6 }), [0.3, 3.12, 0], [0, 0, 0], [0.2, 0.15, 0.2]); n(m('box', box(1, 1, 1)), toon(f.col), [0.25, 2.65, 0.28], [0, 0, -0.6], [0.12, 0.45, 0.12]); n(m('box', box(1, 1, 1)), toon(f.col), [0.25, 2.65, -0.28], [0, 0, -0.6], [0.12, 0.45, 0.12]);
      n(m('box', box(1, 1, 1)), toon('#f8fafc'), [-0.1, 1.85, 0.66], [0, 0, 0], [0.9, 0.62, 0.02]); n(m('box', box(1, 1, 1)), toon('#f8fafc'), [-0.1, 1.85, -0.66], [0, 0, 0], [0.9, 0.62, 0.02]);
      n(m('thPlate', G3.plane(1, 1)), num, [-0.1, 1.85, 0.68], [Math.PI / 2, 0, 0], [0.62, 1, 0.5]); n(m('thPlate', G3.plane(1, 1)), num, [-0.1, 1.85, -0.68], [Math.PI / 2, 0, Math.PI], [0.62, 1, 0.5]); }
    else { // greyhound racing muzzle and the racing jacket with its number
      n(m('box', box(1, 1, 1)), toon(f.col), [0, 1.6 * k, 0], [0, 0, 0], [1.25 * k, 0.72 * k, 0.74 * k]); n(m('thPlate', G3.plane(1, 1)), num, [0, 1.6 * k, 0.375 * k + 0.01], [Math.PI / 2, 0, 0], [0.7 * k, 1, 0.6 * k]); n(m('thPlate', G3.plane(1, 1)), num, [0, 1.6 * k, -0.375 * k - 0.01], [Math.PI / 2, 0, Math.PI], [0.7 * k, 1, 0.6 * k]);
      n(m('box', box(1, 1, 1)), toon('#e5e7eb'), [1.75 * k, 2.2 * k, 0], [0, 0, 0.15], [0.32 * k, 0.26 * k, 0.26 * k]); }
    sc.kids.push(g); return { g, legs }; }
  // the number on the saddle cloth / the dog's jacket (the same number and colors as on the race card)
  function numTex(W3, f) { return W3.canvasTex('rcNum' + R.kind + f.n + f.col, 128, 104, (x, w, h) => { x.fillStyle = R.kind === 'dog' ? f.col : '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = R.kind === 'dog' ? (['#f8fafc', '#facc15'].includes(f.col) ? '#111' : '#fff') : '#111'; x.font = '900 82px Impact, system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(f.n), w / 2, h / 2 + 4); if (R.kind === 'dog') { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); } }); }
  // the little picture on the race card: the same horse and silks (or dog and jacket) you'll see on the track
  const RPIC = {}; function runPic(f) { const key = R.kind + f.n + f.col + f.coat; if (RPIC[key]) return RPIC[key]; const c = document.createElement('canvas'); c.width = 120; c.height = 90; const x = c.getContext('2d'), dog = R.kind === 'dog';
    x.fillStyle = '#14301a'; x.fillRect(0, 0, 120, 90); x.fillStyle = '#7a5230'; x.fillRect(0, 70, 120, 20);
    x.fillStyle = f.coat; if (!dog) { x.beginPath(); x.ellipse(56, 48, 30, 14, 0, 0, 7); x.fill(); x.save(); x.translate(84, 36); x.rotate(-0.8); x.fillRect(-6, -18, 12, 30); x.restore(); x.beginPath(); x.ellipse(98, 22, 11, 6, -0.3, 0, 7); x.fill();
      for (const lx of [34, 44, 70, 78]) x.fillRect(lx, 56, 5, 18); x.fillStyle = '#111'; x.fillRect(22, 40, 8, 4); x.fillRect(90, 16, 4, 8);
      x.fillStyle = '#f8fafc'; x.fillRect(44, 42, 22, 16); x.fillStyle = '#111'; x.font = '900 14px Impact'; x.textAlign = 'center'; x.fillText(String(f.n), 55, 55);
      x.fillStyle = f.col; x.save(); x.translate(60, 28); x.rotate(0.35); x.fillRect(-7, -12, 14, 18); x.restore(); x.beginPath(); x.arc(64, 14, 7, 0, 7); x.fill(); }
    else { x.beginPath(); x.ellipse(58, 50, 28, 9, 0, 0, 7); x.fill(); x.save(); x.translate(84, 40); x.rotate(-0.6); x.fillRect(-4, -12, 8, 18); x.restore(); x.beginPath(); x.ellipse(96, 30, 12, 5, -0.2, 0, 7); x.fill(); for (const lx of [36, 44, 72, 80]) x.fillRect(lx, 56, 4, 16); x.fillRect(22, 46, 14, 3);
      x.fillStyle = f.col; x.fillRect(42, 40, 32, 18); x.fillStyle = ['#f8fafc', '#facc15'].includes(f.col) ? '#111' : '#fff'; x.font = '900 15px Impact'; x.textAlign = 'center'; x.fillText(String(f.n), 58, 54); x.fillStyle = '#e5e7eb'; x.fillRect(102, 27, 8, 6); }
    return (RPIC[key] = c.toDataURL()); }
  function place(t) { R.field.forEach((f, i) => { const s = f.s == null ? START : f.s, p = at(s, i * 1.4), nd = R.nodes && R.nodes[i]; if (!nd) return; nd.g.pos = [p.x, 0.02, p.z]; nd.g.rot = [0, -p.h, 0];
    const run = R.st === 'run' || (R.st === 'done' && !f.stop), ph = (f.ph || 0); nd.legs.forEach((l, k) => { l.rot = [0, 0, run ? Math.sin(ph + (k < 2 ? 0 : Math.PI) + (k % 2) * 0.6) * 0.7 : 0]; }); }); }
  function cam(snap) { const a = A(); if (!a) return; let lx = FIN - 10, lz = RAD + 7; if (R.st === 'run' || R.st === 'done') { const ld = R.field.reduce((b, f) => f.s > b.s ? f : b, R.field[0]); const p = at(ld.s, 4); lx = Math.max(-70, Math.min(70, p.x)); lz = p.z; }
    R.cx = snap || R.cx == null ? lx : R.cx + (lx - R.cx) * 0.04; R.cz = snap || R.cz == null ? lz : R.cz + (lz - R.cz) * 0.04;
    a.camTo([R.cx * 0.4 + 2, 17, RAD + 33], [R.cx, 1.5, R.cz * 0.6], 48); }

  // ---------- the race ----------
  function frame(dt) { if (!R.on) return; dt = Math.min(dt, 0.05); R.t += dt; { const a = A(), r = a && a.R && a.R(); if (r && r.cam) r.cam.far = 500; }
    if (R.st === 'run') { const base = R.kind === 'horse' ? 17 : 19;
      for (const f of R.field) { if (f.done) { f.v = Math.max(4, f.v - dt * 6); f.s += f.v * dt; f.ph = (f.ph || 0) + f.v * dt * 0.9; continue; }
        f.surge = f.surge || 0; if (Math.random() < dt * 0.6) f.surge = (Math.random() - 0.45) * 0.16; const prog = (f.s - START) / DIST, kick = prog > 0.7 ? (f.pow - 1) * 0.6 + f.late : 0;
        f.v = base * (f.pow * 0.85 + 0.15 + f.surge + kick) * Math.min(1, R.t / 1.6); f.s += f.v * dt; f.ph = (f.ph || 0) + f.v * dt * 0.9;
        if (f.s - START >= DIST) { f.done = true; R.finish.push(f); } }
      if (R.finish.length === R.field.length) { R.st = 'done'; R.t = 0; setTimeout(result, 1400); }
      board(); }
    else if (R.st === 'done') { for (const f of R.field) { f.v = Math.max(0, (f.v || 0) - dt * 6); f.s += f.v * dt; f.ph = (f.ph || 0) + f.v * dt * 0.9; if (f.v <= 0) f.stop = true; } }
    place(); cam(false); }
  function drawTote(x, w, h) { x.fillStyle = '#05070d'; x.fillRect(0, 0, w, h); x.fillStyle = '#facc15'; x.font = '900 30px system-ui'; x.textAlign = 'left'; x.fillText(R.kind === 'horse' ? 'RACE ' + (R.race + 1) + ' · HORSES' : 'RACE ' + (R.race + 1) + ' · GREYHOUNDS', 16, 38);
    R.field.forEach((f, i) => { const y = 74 + i * 22; x.fillStyle = f.col; x.fillRect(16, y - 16, 22, 18); x.fillStyle = '#fff'; x.font = '800 18px system-ui'; x.fillText(f.n + ' ' + f.name, 46, y); x.fillStyle = '#86efac'; x.textAlign = 'right'; x.fillText(f.odds + '-1', w - 16, y); x.textAlign = 'left'; }); }
  function go() { const a = A(), S = a.state(); if (R.pick < 0) return a.toast('Pick a runner first.'); if (!R.bet) return a.toast('Pick how much.');
    if (!a.isOwner()) { if ((S.coins || 0) < R.bet) return a.toast('You don’t have ' + coin(R.bet) + '.'); S.coins -= R.bet; a.save(); a.paintCoins(); }
    R.finish = []; R.t = 0; R.st = 'run'; R.field.forEach(f => { f.s = START; f.v = 0; f.done = false; f.stop = false; f.surge = 0; f.late = (Math.random() - 0.5) * 0.12; f.ph = Math.random() * 6; });
    a.sfx('win'); paint(); }
  async function result() { const a = A(), S = a.state(), f = R.field[R.pick], pos = R.finish.indexOf(f) + 1, need = { win: 1, place: 2, show: 3 }[R.type];
    const mult = R.type === 'win' ? f.odds + 1 : R.type === 'place' ? Math.max(1.2, f.odds / 2.4 + 1) : Math.max(1.1, f.odds / 4.5 + 1), won = pos <= need, pay = won ? Math.round(R.bet * mult) : 0;
    if (won && !a.isOwner()) { S.coins = (S.coins || 0) + pay; a.save(); a.paintCoins(); } try { root.PROFILE && root.PROFILE.rec(R.kind === 'horse' ? 'horses' : 'dogs', won ? 'w' : 'l', won ? pay - R.bet : -R.bet); } catch (e) {}
    a.sfx(won ? 'win' : 'no'); const top = R.finish.slice(0, 3).map((x, i) => ['🥇', '🥈', '🥉'][i] + ' #' + x.n + ' ' + esc(x.name)).join('<br>');
    const i = await a.dialog('<h3>' + (won ? '💰 Cash that ticket!' : '🧾 Tear it up') + '</h3><p>' + top + '</p><p>Your #' + f.n + ' ' + esc(f.name) + ' came in <b>' + ordinal(pos) + '</b>.</p><p><b>' + (won ? 'You got paid ' + coin(pay) + '.' : 'You lost ' + coin(R.bet) + '.') + '</b></p>', [['🏁 Next race', 'btn green'], ['Done', 'btn ghost']]);
    R.race++; R.st = 'card'; R.pick = -1; newField(); root.CITY.endSub(); if (i === 0) setTimeout(open, 200); }
  const ordinal = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

  // ---------- the race card and the live board ----------
  function ui() { let u = document.getElementById('rcUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'rcUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff;user-select:none'; document.body.appendChild(u); paint(); }
  const pillS = 'pointer-events:auto;background:rgba(0,0,0,.6);border:2px solid #ffcc33;border-radius:30px;color:#ffcc33;padding:7px 14px;font:900 15px system-ui;cursor:pointer';
  function paint() { const u = document.getElementById('rcUI'), a = A(); if (!u || !a) return; const S = a.state();
    const top = '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));display:flex;gap:8px"><button id="rcX" style="' + pillS + '">‹ Leave</button>' + (R.st === 'card' ? '<button id="rcKind" style="' + pillS + '">' + (R.kind === 'horse' ? '🐕 Switch to greyhounds' : '🐎 Switch to horses') + '</button>' : '') + '</div>';
    let side = '';
    if (R.st === 'card') { const chip = (on, t, d) => '<button ' + d + ' style="pointer-events:auto;flex:1;border:0;border-radius:10px;padding:7px 4px;font:900 13px system-ui;cursor:pointer;' + (on ? 'background:#ffcc33;color:#1a1030' : 'background:rgba(124,58,237,.6);color:#fff') + '">' + t + '</button>';
      side = '<div style="position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 4px);bottom:max(10px,env(safe-area-inset-bottom));width:min(330px,40vw);background:rgba(10,6,20,.85);border:2px solid rgba(255,204,51,.5);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px;pointer-events:auto;overflow-y:auto;scrollbar-width:none">' +
        '<div style="text-align:center;font:900 17px system-ui;color:#ffcc33">' + (R.kind === 'horse' ? '🏇' : '🐕') + ' Race card · race ' + (R.race + 1) + '</div>' +
        R.field.map((f, i) => '<button data-r="' + i + '" style="pointer-events:auto;display:flex;align-items:center;gap:8px;border-radius:10px;padding:6px 8px;cursor:pointer;font:800 14px system-ui;color:#fff;border:2px solid ' + (R.pick === i ? '#ffcc33' : 'transparent') + ';background:' + (R.pick === i ? 'rgba(255,204,51,.18)' : 'rgba(255,255,255,.06)') + '"><img src="' + runPic(f) + '" style="width:52px;height:39px;border-radius:6px;flex:none"><span style="width:22px;height:22px;border-radius:5px;background:' + f.col + ';color:' + (['#f8fafc', '#facc15'].includes(f.col) ? '#111' : '#fff') + ';display:flex;align-items:center;justify-content:center;font-size:13px">' + f.n + '</span><span style="flex:1;text-align:left">' + esc(f.name) + '</span><span style="color:#86efac">' + f.odds + '-1</span></button>').join('') +
        '<div style="display:flex;gap:5px">' + [['win', 'Win'], ['place', 'Place'], ['show', 'Show']].map(t => chip(R.type === t[0], t[1], 'data-t="' + t[0] + '"')).join('') + '</div>' +
        '<div style="font:600 11.5px system-ui;opacity:.75;text-align:center">Win: 1st only, pays the odds. Place: 1st or 2nd. Show: top 3, pays less.</div>' +
        '<div style="display:flex;gap:5px">' + [1000, 5000, 25000, 100000].map(b => chip(R.bet === b, coin(b), 'data-b="' + b + '"')).join('') + '</div>' +
        '<button id="rcGo" class="btn green" style="pointer-events:auto;width:100%;font-size:17px;padding:11px">🏁 Bet ' + (R.bet ? coin(R.bet) : '') + ' and run</button><div style="text-align:center;font-size:12px;opacity:.8">You have ' + (a.isOwner() ? '∞' : coin(S.coins)) + '</div></div>'; }
    else side = '<div id="rcLive" style="position:absolute;right:max(12px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 4px);width:min(230px,34vw);background:rgba(10,6,20,.8);border:2px solid rgba(255,204,51,.5);border-radius:14px;padding:8px"></div>';
    u.innerHTML = top + side + '<div style="position:absolute;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(0,0,0,.6);border-radius:30px;padding:7px 16px;font:800 14px system-ui;color:#fde68a">' + (R.st === 'card' ? '🎟️ Uptown Downs · pick your runner' : R.pick >= 0 ? 'Your ticket: #' + R.field[R.pick].n + ' ' + esc(R.field[R.pick].name) + ' to ' + R.type.toUpperCase() + ' · ' + coin(R.bet) : '') + '</div>';
    u.querySelector('#rcX').onclick = () => { if (R.st === 'run') return a.toast('Let the race finish first.'); a.sfx('click'); root.CITY.endSub(); };
    const k = u.querySelector('#rcKind'); if (k) k.onclick = () => { a.sfx('click'); R.kind = R.kind === 'horse' ? 'dog' : 'horse'; R.pick = -1; newField(); root.CITY.endSub(); setTimeout(open, 60); };
    u.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { a.sfx('click'); R.pick = +b.dataset.r; paint(); });
    u.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { a.sfx('click'); R.type = b.dataset.t; paint(); });
    u.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { a.sfx('click'); R.bet = +b.dataset.b; paint(); });
    const g = u.querySelector('#rcGo'); if (g) g.onclick = go; board(); }
  function board() { const el = document.getElementById('rcLive'); if (!el) return; const order = R.field.slice().sort((x, y) => (x.done && y.done) ? R.finish.indexOf(x) - R.finish.indexOf(y) : x.done ? -1 : y.done ? 1 : y.s - x.s);
    el.innerHTML = '<div style="text-align:center;font:900 14px system-ui;color:#ffcc33;margin-bottom:4px">🏁 Running order</div>' + order.map((f, i) => '<div style="display:flex;align-items:center;gap:6px;font:800 13px system-ui;padding:2px 4px;border-radius:6px;' + (R.field.indexOf(f) === R.pick ? 'background:rgba(255,204,51,.25)' : '') + '"><span style="width:18px;color:#fde68a">' + (i + 1) + '</span><span style="width:16px;height:16px;border-radius:4px;background:' + f.col + '"></span>' + esc(f.name) + '</div>').join(''); }

  root.RACES = { open, _R: R };
})(window);
