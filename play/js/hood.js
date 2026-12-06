/* The hood: which place a game gets played in, the folding card table and the curb, people walking by
   (fiends asking for a dollar, a tweaker scratching), dice hitting the curb, the two-hand bird and more cussing. */
(function (root) {
  const PL = root.PLACES, W = root.WORLD && root.WORLD.World; if (!PL || !W) return;
  const { sphere, cylinder, box, torus, capsule, lathe } = G3;
  const DICE = ['ceelo', 'craps', 'sicbo'], HOODGAMES = ['whist', 'spades', 'tunk', 'pittypat', 'dominoes', 'dom21', 'poker'];
  const hoodOf = id => (PL.byId(id) || {}).hood || '';
  const isJail = id => ['prison', 'cell'].includes(hoodOf(id));
  let curb = false, cur = '';
  const LIGHTS = []; let LW = null;

  // which place this game is played in
  function roomFor(S, mode) {
    const want = S.room || 'lounge', g = S.game || 'whist';
    if (mode === 'game' && DICE.includes(g)) return (cur = hoodOf(want) === 'curb' ? want : (S.curb && hoodOf(S.curb) === 'curb' ? S.curb : PL.HOOD_DEFAULT.curb));
    if (mode === 'game' && HOODGAMES.includes(g) && (!hoodOf(want) || hoodOf(want) === 'curb')) return (cur = S.hoodRoom && hoodOf(S.hoodRoom) && hoodOf(S.hoodRoom) !== 'curb' ? S.hoodRoom : PL.HOOD_DEFAULT.house);
    if (mode !== 'game' && hoodOf(want) === 'curb') return (cur = want);
    return (cur = want);
  }

  // ---------- the folding card table, or the curb ----------
  const oldBuild = W.prototype.buildRoom;
  W.prototype.buildRoom = function (opts) {
    const scene = oldBuild.call(this, opts), kind = hoodOf(opts && opts.room); curb = kind === 'curb';
    document.body.classList.toggle('curb', curb);
    if (!kind) { LIGHTS.length = 0; if ((PL.byId(opts && opts.room) || {}).lux) return scene; /* top-tier spots are clean */ const tr = this.group([0, 0, 0]); trash(this, tr, 1); scene.kids.splice(2, 0, tr); return scene; }
    const m = this.m, toon = (c, o) => this.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    // take out the felt table, the hanging lamp and the poster
    scene.kids = scene.kids.filter(k => k !== this.table);
    const lampIdx = scene.kids.findIndex(k => k.pos && k.pos[1] === 6.8); if (lampIdx >= 0) scene.kids.splice(lampIdx, 1);
    const t = this.group([0, 0, 0]);
    if (kind === 'curb') {
      // the curb runs across in front of the far players; you shoot toward it
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#9a9ca0', { tex: null }), [0, 0.18, -2.3], [0, 0, 0], [30, 0.36, 0.5]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#85878b'), [0, 0.3, -6.2], [0, 0, 0], [30, 0.24, 7.4]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#56585c'), [0, 0.02, -2.0], [0, 0, 0], [30, 0.04, 0.25])); // gutter
      // a fire hydrant, a trash can, a milk crate, a cooler and a storm drain
      const hy = this.group([-4.6, 0.42, -3.2]); hy.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), toon('#c81e1e'), [0, 0, 0], [0, 0, 0], [0.22, 0.9, 0.22])); hy.kids.push(this.node(m('sph', sphere(12)), toon('#c81e1e'), [0, 0.9, 0], [0, 0, 0], [0.25, 0.2, 0.25])); hy.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 10)), toon('#c81e1e'), [0, 0.55, 0], [0, 0, Math.PI / 2], [0.1, 0.6, 0.1], 0)); t.kids.push(hy);
      t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), toon('#4b5563', { spec: 0.9 }), [5.2, 0.42, -3.4], [0, 0, 0], [0.55, 1.2, 0.55]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#1d4ed8'), [3.4, 0.62, -3.0], [0, 0.4, 0], [0.7, 0.55, 0.7]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#e5e7eb'), [-3.0, 0.15, 1.9], [0, -0.3, 0], [0.9, 0.55, 0.6]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#1f2937'), [2.6, 0.03, -1.9], [0, 0, 0], [1.2, 0.02, 0.35]));
      // money down on the street
      for (let i = 0; i < 6; i++) t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#4d7c0f'), [-1.2 + i * 0.5 + Math.sin(i) * 0.2, 0.06, -0.8 + Math.cos(i * 2) * 0.3], [0, i, 0], [0.42, 0.01, 0.2]));

    } else if (kind === 'prison') {
      // the day room: a steel table bolted to the floor, with round steel stools on arms off the center post
      const top = this.canvasTex('jailtop', 256, 256, (x, w, h) => { x.fillStyle = '#9aa3ab'; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.strokeStyle = 'rgba(255,255,255,' + Math.random() * 0.25 + ')'; x.beginPath(); const a = Math.random() * w, b = Math.random() * h; x.moveTo(a, b); x.lineTo(a + (Math.random() - 0.5) * 60, b + (Math.random() - 0.5) * 8); x.stroke(); } x.globalAlpha = 0.5; x.fillStyle = '#3f3f46'; x.font = 'bold 15px Impact, sans-serif'; [['BIG MIKE', 30, 40], ['D-BLOCK', 150, 220], ['FREE ’EM', 160, 60], ['♠♠♠', 40, 200]].forEach(([t, a, b]) => x.fillText(t, a, b)); x.globalAlpha = 1; });
      const steel = toon('#8b949c', { spec: 1.6, shin: 80 }), dark = toon('#5b636b', { spec: 1.2 });
      t.kids.push(this.node(m('box', box(1, 1, 1)), this.mat([1, 1, 1], { tex: top, spec: 1.4, shin: 90 }), [0, 0.95, 0], [0, 0, 0], [9.2, 0.08, 6.2]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), dark, [0, 0.86, 0], [0, 0, 0], [9.3, 0.12, 6.3]));
      t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), steel, [0, 0.42, 0], [0, 0, 0], [0.45, 0.84, 0.45]));
      t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), dark, [0, 0.03, 0], [0, 0, 0], [1.3, 0.05, 1.3]));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const ex = sx * 5.6, ez = sz * 3.9;
        t.kids.push(this.node(m('box', box(1, 1, 1)), steel, [ex / 2, 0.22, ez / 2], [0, Math.atan2(ex, ez), 0], [0.14, 0.1, Math.hypot(ex, ez)]));
        t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 18)), steel, [ex, 0.5, ez], [0, 0, 0], [0.62, 0.08, 0.62])); t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 10)), dark, [ex, 0.27, ez], [0, 0, 0], [0.1, 0.46, 0.1])); }
      // a commissary bag and soups on the table end, a mop bucket by the wall
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#e5e7eb', { alpha: 0.85, blend: true }), [6.3, 0.45, 1.8], [0, 0.3, 0], [0.8, 0.9, 0.5]));
      for (let i = 0; i < 3; i++) t.kids.push(this.node(m('box', box(1, 1, 1)), toon(['#dc2626', '#f97316', '#facc15'][i]), [6.2 + i * 0.2, 0.08 + i * 0.12, 0.9], [0, i, 0], [0.45, 0.12, 0.3]));
      t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), toon('#facc15'), [-6.6, 0.45, 1.6], [0, 0, 0], [0.55, 0.9, 0.55]));
      // fluorescent lights overhead
      for (const lx of [-3.5, 3.5]) { t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#d1d5db'), [lx, 7.3, 0], [0, 0, 0], [2.6, 0.12, 0.6])); t.kids.push(this.node(m('box', box(1, 1, 1)), this.mat('#f0f9ff', { unlit: true }), [lx, 7.22, 0], [0, 0, 0], [2.4, 0.04, 0.45])); }
    } else if (kind === 'cell') {
      // in the cell: cards on a wool blanket over two footlockers, the bunks behind, the steel toilet and sink on the side
      const wool = this.canvasTex('woolTop', 256, 256, (x, w, h) => { x.fillStyle = '#6b6252'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.08 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1, 3); } x.fillStyle = 'rgba(30,30,30,.5)'; x.fillRect(0, 18, w, 6); x.fillRect(0, h - 24, w, 6); x.fillStyle = 'rgba(0,0,0,.6)'; x.font = 'bold 18px Impact, sans-serif'; x.fillText('PROPERTY OF D.O.C.', 30, h / 2); });
      const steel = toon('#9aa3ab', { spec: 1.8, shin: 90 }), green = toon('#4b5d4a'), mat2 = toon('#3f5d7a');
      t.kids.push(this.node(m('box', box(1, 1, 1)), this.mat([1, 1, 1], { tex: wool, spec: 0.2 }), [0, 0.95, 0], [0, 0, 0], [9.2, 0.08, 6.2]));
      for (const sx of [-1, 1]) t.kids.push(this.node(m('box', box(1, 1, 1)), green, [sx * 2.3, 0.45, 0], [0, 0, 0], [4.2, 0.9, 5.6]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#6b6252'), [0, 0.7, 3.12], [0, 0, 0], [9.2, 0.5, 0.06])); // the blanket hanging down
      // the bunk bed against the back
      const bk = this.group([0, 0, -6.4]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bk.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 8)), steel, [sx * 3.4, 2.4, sz * 1.1], [0, 0, 0], [0.09, 4.8, 0.09]));
      for (const y of [1.3, 3.9]) { bk.kids.push(this.node(m('box', box(1, 1, 1)), steel, [0, y, 0], [0, 0, 0], [7.0, 0.14, 2.4])); bk.kids.push(this.node(m('box', box(1, 1, 1)), mat2, [0, y + 0.22, 0], [0, 0, 0], [6.6, 0.3, 2.1])); bk.kids.push(this.node(m('box', box(1, 1, 1)), toon('#f5f5f4'), [-2.7, y + 0.48, 0], [0, 0, 0], [1.0, 0.25, 1.4])); }
      bk.kids.push(this.node(m('box', box(1, 1, 1)), toon('#6b6252'), [0.6, 4.2, 0.2], [0, 0.1, 0], [4.2, 0.12, 2.0])); // a blanket balled up on top
      for (let k = 0; k < 4; k++) bk.kids.push(this.node(m('box', box(1, 1, 1)), steel, [3.4, 0.9 + k * 0.9, 1.15], [0, 0, 0], [0.08, 0.06, 0.06]));
      t.kids.push(bk);
      // the steel toilet-sink combo, with a roll of toilet paper
      const tl = this.group([-6.6, 0, -2.6], [0, 0.5, 0]);
      tl.kids.push(this.node(m('box', box(1, 1, 1)), steel, [0, 1.3, -0.55], [0, 0, 0], [1.4, 2.6, 0.5]));
      tl.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), steel, [0, 0.55, 0.2], [0, 0, 0], [0.62, 1.1, 0.7]));
      tl.kids.push(this.node(m('tire', torus(1, 0.18, 24, 10)), steel, [0, 1.12, 0.2], [Math.PI / 2, 0, 0], [0.55, 0.62, 0.55]));
      tl.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), toon('#1f2937'), [0, 1.1, 0.2], [0, 0, 0], [0.44, 0.02, 0.5]));
      tl.kids.push(this.node(m('box', box(1, 1, 1)), toon('#cbd5e1', { spec: 2 }), [0, 2.55, -0.25], [0, 0, 0], [1.1, 0.12, 0.5]));
      tl.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 10)), steel, [0, 2.75, -0.5], [0.6, 0, 0], [0.05, 0.35, 0.05]));
      tl.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), toon('#f8fafc'), [0.95, 1.6, -0.3], [0, 0, Math.PI / 2], [0.22, 0.3, 0.22]));
      t.kids.push(tl);
      // a caged light, soups and a stinger cup by the footlockers, a mesh laundry bag
      t.kids.push(this.node(m('sph', sphere(14)), this.mat('#fff2c4', { unlit: true }), [0, 7.0, -1], [0, 0, 0], [0.4, 0.3, 0.4])); for (let k = 0; k < 6; k++) t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#4b5563'), [Math.cos(k) * 0.42, 7.0, -1 + Math.sin(k) * 0.42], [0, k, 0], [0.04, 0.6, 0.04]));
      for (let i = 0; i < 4; i++) t.kids.push(this.node(m('box', box(1, 1, 1)), toon(['#dc2626', '#f97316', '#facc15', '#dc2626'][i]), [5.8, 0.08 + i * 0.13, 2.4], [0, i * 0.4, 0], [0.45, 0.12, 0.3]));
      t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 14)), toon('#e5e7eb', { alpha: 0.85, blend: true }), [6.4, 0.3, 1.5], [0, 0, 0], [0.3, 0.6, 0.3]));
      t.kids.push(this.node(m('sph', sphere(12)), toon('#e2e8f0', { alpha: 0.9, blend: true }), [6.6, 0.6, -2.4], [0, 0, 0], [0.9, 0.7, 0.8]));
    } else {
      // a beat-up folding card table with a worn vinyl top
      const top = this.canvasTex('hoodtop', 256, 256, (x, w, h) => { x.fillStyle = '#2b2a2e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.06 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 20, 0, 7); x.fill(); } for (let i = 0; i < 8; i++) { x.strokeStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 10, 0, 7); x.stroke(); } x.strokeStyle = '#111'; x.lineWidth = 8; x.strokeRect(0, 0, w, h); });
      t.kids.push(this.node(m('box', box(1, 1, 1)), this.mat([1, 1, 1], { tex: top, spec: 0.3, shin: 20 }), [0, 0.95, 0], [0, 0, 0], [9.2, 0.08, 6.2]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#1a1a1c'), [0, 0.88, 0], [0, 0, 0], [9.3, 0.08, 6.3]));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 8)), toon('#8b9099', { spec: 1.2 }), [sx * 4.3, 0, sz * 2.8], [0, 0, 0], [0.06, 0.88, 0.06]));
      // a light: a bare bulb inside, a porch light outside
      const bulb = this.group([0, 6.6, 0.3]); bulb.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 6)), this.mat('#111'), [0, 0.3, 0], [0, 0, 0], [0.02, 6, 0.02])); bulb.kids.push(this.node(m('sph', sphere(14)), this.mat('#fff2c4', { unlit: true }), [0, 0, 0], [0, 0, 0], [0.22, 0.3, 0.22])); t.kids.push(bulb);
      // a cooler and a crate by the table
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#e5e7eb'), [6.4, 0.3, 1.6], [0, 0.3, 0], [1.1, 0.6, 0.7]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#1d4ed8'), [-6.3, 0.35, 1.4], [0, -0.3, 0], [0.8, 0.7, 0.8]));
    }
    // streetlights: anybody can bust them out with a rock, a slingshot, a BB gun or a thrown bottle from the shop
    LIGHTS.length = 0; LW = this;
    if (kind === 'prison' || kind === 'cell') { // litter that lands somewhere new every time: soup wrappers, kites, cups, a sock, a spoon
      const Rr = (a, b) => a + Math.random() * (b - a), spot = () => { const a = Math.random() * 6.28, r = Rr(4, 9); return [Math.cos(a) * r, Math.sin(a) * r * 0.7]; };
      for (let i = 0, n = 6 + (Math.random() * 10 | 0); i < n; i++) { const [x, z] = spot(); t.kids.push(this.node(m('box', box(1, 1, 1)), toon(['#dc2626', '#f97316', '#facc15', '#f5f5f4', '#e5e7eb'][i % 5]), [x, 0.02, z], [0, Rr(0, 6.28), 0], [Rr(0.2, 0.45), 0.02, Rr(0.15, 0.3)])); }
      for (let i = 0, n = 1 + (Math.random() * 3 | 0); i < n; i++) { const [x, z] = spot(); t.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 12)), toon('#f8fafc', { alpha: 0.85, blend: true }), [x, 0.12, z], [Math.random() < 0.5 ? Math.PI / 2 : 0, Rr(0, 6.28), 0], [0.14, 0.24, 0.14])); }
      if (Math.random() < 0.6) { const [x, z] = spot(); t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#f5f5f4'), [x, 0.03, z], [0, Rr(0, 6.28), 0], [0.18, 0.05, 0.5])); }
      scene.kids.splice(2, 0, t); this.table = t; return scene; }
    for (const [lx, lz, lean] of [[7.6, -5.5, 1], [-7.8, -5.8, -1]]) {
      const pole = this.group([lx, 0, lz]);
      pole.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 12)), toon('#2a2d33'), [0, 0, 0], [0, 0, 0], [0.12, 8, 0.12]));
      pole.kids.push(this.node(m('box', box(1, 1, 1)), toon('#2a2d33'), [-lean * 0.55, 8.0, 0], [0, 0, 0], [1.2, 0.1, 0.1]));
      pole.kids.push(this.node(m('box', box(1, 1, 1)), toon('#3a3d43'), [-lean * 1.1, 7.85, 0], [0, 0, 0], [0.7, 0.22, 0.4]));
      const bulb = this.node(m('sph', sphere(12)), this.mat('#ffd28a', { unlit: true }), [-lean * 1.1, 7.7, 0], [0, 0, 0], [0.32, 0.12, 0.2]);
      const halo = this.node(m('sph', sphere(16)), this.mat('#ffcf7a', { unlit: true, alpha: 0.16, blend: true }), [-lean * 1.1, 7.4, 0], [0, 0, 0], [1.4, 0.9, 1.4]);
      const pool = this.node(m('cyl', cylinder(1, 1, 1, 24)), this.mat('#ffcf7a', { unlit: true, alpha: 0.1, blend: true }), [-lean * 1.1, 0.03, 0], [0, 0, 0], [2.2, 0.01, 2.2]);
      pole.kids.push(bulb, halo, pool); t.kids.push(pole); LIGHTS.push({ pole, bulb, halo, pool, broke: false, x: lx - lean * 1.1, z: lz });
    }
    trash(this, t, (PL.byId(opts.room).ghetto ? 0.6 : 1) * (0.45 + Math.random() * 0.9)); // a different amount, in different spots, every time you load in
    if (PL.byId(opts.room).ghetto) { // trash, broken bottles, tires and a busted mattress on the ground (somewhere new every time)
      const MX = (Math.random() < 0.5 ? -1 : 1) * (6.4 + Math.random() * 1.6), MZ = -1 + Math.random() * 4.5;
      const glass = this.mat('#3f7d3a', { spec: 2.4, shin: 140, alpha: 0.8, blend: true }), brown = this.mat('#6b3a12', { spec: 2.2, alpha: 0.85, blend: true });
      for (let i = 0, nb = 8 + (Math.random() * 10 | 0); i < nb; i++) { const a = Math.random() * 6.28, r = 5.5 + Math.random() * 5; t.kids.push(this.node(m('sph', sphere(10)), toon(i % 3 ? '#0f0f10' : '#1f2937', { spec: 0.6 }), [Math.cos(a) * r, 0.35, -Math.abs(Math.sin(a)) * r - 1], [0, a, 0], [0.55, 0.45, 0.5])); }
      for (let i = 0, ng = 12 + (Math.random() * 16 | 0); i < ng; i++) { const a = Math.random() * 6.28, r = 2.5 + Math.random() * 7; t.kids.push(this.node(this.cone(), i % 2 ? glass : brown, [Math.cos(a) * r, 0.05, Math.sin(a) * r * 0.6], [1.4, a, 0.3], [0.08, 0.22, 0.05])); }
      const tx0 = (Math.random() < 0.5 ? -1 : 1) * (5.5 + Math.random() * 2.5), tz0 = -3 - Math.random() * 3; for (let i = 0, nt = 1 + (Math.random() * 3 | 0); i < nt; i++) t.kids.push(this.node(m('tire', torus(1, 0.35, 24, 10)), toon('#151515'), [tx0 + i * 0.4, 0.3 + i * 0.25, tz0], [0, 0, 0], [0.55, 0.55, 0.55]));
      t.kids.push(this.node(m('box', box(1, 1, 1)), toon('#c8b99a'), [MX, 0.15, MZ], [0, Math.random() * 6.28, 0.05], [2.2, 0.3, 3.2]));
      t.kids.push(this.node(m('sph', sphere(10)), toon('#6b5a3a', { alpha: 0.7, blend: true }), [MX - 0.2, 0.32, MZ - 0.2], [0, 0, 0], [0.6, 0.05, 0.8]));
    }
    scene.kids.splice(2, 0, t); this.table = t;
    return scene;
  };
  // on the curb, the things you set down sit on the street, not on a table
  function fixItems(kids) { if (!curb) return; for (const it of kids) { it.pos = [it.pos[0] * 1.05, 0.05, it.pos[2] * 1.05]; } }

  // The hood backdrop (the buildings) is painted on a round wall 16 out from the table. Anything moving
  // across the street has to turn around before it reaches that wall, or it looks like it walks through a building.
  const RING = 15.2;
  const ringX = (z, half) => Math.max(2, Math.sqrt(Math.max(0, RING * RING - Math.pow(Math.abs(z) + (half || 0.5), 2))) - (half || 0.5));
  // Cars (and whoever they chase) drive a street that curves around the table, in front of the buildings, and come in and go out past the sides.
  const ARC_MAX = 1.95; // radians each side of straight back
  function arcPlace(node, r, th, dir, carModel) { const dx = Math.cos(th) * dir, dz = Math.sin(th) * dir; node.pos = [r * Math.sin(th), 0, -r * Math.cos(th)]; node.rot = [0, carModel ? Math.atan2(-dz, dx) : Math.atan2(dx, dz), 0]; }
  // ---------- people walking by ----------
  const WALKERS = [
    { kind: 'fiend', look: { g: 'boy', hair: 'messy', hairColor: 3, skin: 5, outfit: 'tee~splatter', color: 13, color2: 9, hat: 'none', face: 'f17_13', eyeItem: 'y23_0', eyeSize: 'big' }, say: ['Ay, lemme hold a dollar', 'Y’all got a loosie?', 'I’ll wash yo car for 5', 'I ain’t even high bruh', 'Who winnin? I want next', 'Got a TV for sale, 20 bucks', 'Somebody seen my lighter??', 'Can I get a dollar for the bus?', 'I used to be nice at this game', 'Y’all cheatin, I SEEN that'] },
    { kind: 'tweaker', look: { g: 'boy', hair: 'buzz', hairColor: 9, skin: 1, outfit: 'tee~smoke', color: 11, color2: 3, hat: 'h3_0', face: 'f24_6', eyeItem: 'y24_7', eyeSize: 'huge' }, say: ['They WATCHIN us bro', 'I been up 4 days, I’m good', 'Who took my bike?!', 'I can fix that phone for you', 'Shhh… you hear that?', 'I got copper, who buyin?', 'Bugs, man… BUGS', 'I’m not tweakin, YOU tweakin'] },
    { kind: 'fiend', look: { g: 'girl', hair: 'short', hairColor: 2, skin: 6, outfit: 'tee~ombre', color: 9, color2: 13, face: 'f21_3', eyeItem: 'y23_0' }, say: ['Baby, you got a dollar?', 'Y’all seen Pookie?', 'I’ll braid yo hair for 10', 'Don’t look at me like that', 'I KNOW you got a cigarette'] },
    { kind: 'tweaker', look: { g: 'girl', hair: 'long', hairColor: 4, skin: 2, outfit: 'hoodie~glitch', color: 12, color2: 6, eyeItem: 'y24_10', eyeSize: 'huge' }, say: ['Somebody callin my name??', 'I got a bike for sale, don’t ask', 'I’m fine. I’m FINE', 'You got a charger? Any charger?'] },
    { kind: 'og', look: { g: 'boy', hair: 'buzz', hairColor: 14, skin: 7, outfit: 'track~stripes', color: 0, color2: 5, hat: 'h8_0', necklace: 'n1_18', wrist: 'r0_0', face: 'f3_0' }, say: ['Y’all young boys can’t play', 'Back in my day…', 'Who got next?', 'Keep it down out here'] },
    { kind: 'dog', look: null, say: ['Woof', 'Grrr…'] }
  ];
  // locked up: COs walk the tier, other inmates in oranges pass through
  const JAILERS = [
    { kind: 'og', look: { g: 'boy', hair: 'buzz', hairColor: 0, skin: 2, outfit: 'tech~plain', color: 14, color2: 14, hat: 'none', face: 'none' }, say: ['COUNT TIME! On your bunks!', 'Y’all better not be gamblin', 'Keep it down in here', 'Lights out in 30', 'Chow in 10', 'I see that money, put it up', 'Who got the phone? Wrap it up'] },
    { kind: 'og', look: { g: 'girl', hair: 'short', hairColor: 1, skin: 5, outfit: 'tech~plain', color: 14, color2: 14, hat: 'none' }, say: ['Mail call!', 'Shakedown in an hour, clean it up', 'Commissary list is due', 'Y’all heard me. Count time.'] },
    { kind: 'og', look: { g: 'boy', hair: 'boxbraids', hairColor: 0, skin: 6, outfit: 'track~plain', color: 5, color2: 5, hat: 'none' }, say: ['Who got next on the table?', 'I got two soups on it', 'Ay, deal me in next hand', 'Y’all playin for stamps?', 'That boy cheatin, I saw it'] },
    { kind: 'og', look: { g: 'boy', hair: 'buzz', hairColor: 14, skin: 7, outfit: 'track~plain', color: 5, color2: 5, hat: 'none', face: 'f3_0' }, say: ['Y’all young boys can’t play', 'Did 12 years, never lost a hand', 'Keep the noise down, I’m tryna write my lawyer', 'Ten more days, then I’m free'] }
  ];
  const W2 = { list: [], next: 6, scene: null };
  let bubbleEl = null;
  function bubble(text) { if (!bubbleEl) { bubbleEl = document.createElement('div'); bubbleEl.style.cssText = 'position:fixed;z-index:5;pointer-events:none;background:#fff;color:#111;font:700 13px system-ui;border-radius:12px;padding:5px 10px;box-shadow:0 3px 10px rgba(0,0,0,.4);transform:translate(-50%,-100%);white-space:nowrap;display:none'; document.body.appendChild(bubbleEl); } bubbleEl.textContent = text; bubbleEl.style.display = ''; }
  function dog(W3) { const m = W3.m, g = W3.group(), c = W3.mat('#6b4a2b', { toon: 2, outline: 0.01 }); g.kids.push(W3.node(m('capsule', capsule(0.25, 0.9, 12)), c, [-0.45, 0.7, 0], [0, 0, Math.PI / 2])); g.kids.push(W3.node(m('sph', sphere(12)), c, [0.7, 1.0, 0], [0, 0, 0], [0.28, 0.26, 0.24])); g.kids.push(W3.node(m('sph', sphere(10)), W3.mat('#111'), [0.95, 0.96, 0], [0, 0, 0], [0.08, 0.06, 0.06])); g.legs = []; for (const lx of [-0.35, 0.35]) for (const lz of [-0.15, 0.15]) { const l = W3.group([lx, 0.6, lz]); l.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 8)), c, [0, -0.6, 0], [0, 0, 0], [0.07, 0.6, 0.07])); g.kids.push(l); g.legs.push(l); } g.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 6)), c, [-1.05, 0.95, 0], [0, 0, -0.9], [0.04, 0.45, 0.04])); return g; }
  let forceKind = null, forceCart = null;
  // dirty, broken-down: a busted shoe with the sole flapping, holes and stains, and sometimes a shopping cart full of junk
  function rag(W3, P, holder, cart) {
    const m = W3.m, dirt = W3.mat('#3b2a1a', { toon: 2, alpha: 0.55, blend: true }), sole = W3.mat('#2a2a2a', { toon: 2, outline: 0.004 }), sock = W3.mat('#d9d2c0', { toon: 2 });
    (P.parts && P.parts.feet || []).forEach((f, i) => { const g = W3.group([0, -0.04, 0.06]); f.kids.push(g); g.kids.push(W3.node(m('box', box(1, 1, 1)), sole, [0, -0.02, 0.06], [0.5, 0, 0], [0.07, 0.012, 0.12])); if (i === 0) g.kids.push(W3.node(m('sph', sphere(10)), sock, [0, 0.0, 0.1], [0, 0, 0], [0.03, 0.02, 0.03])); P.flaps = (P.flaps || []).concat(g.kids[0]); });
    const body = P.parts && P.parts.body; if (body) for (let i = 0; i < 7; i++) body.kids.push(W3.node(m('sph', sphere(10)), dirt, [(Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.9, 0.2 + Math.random() * 0.05], [0, 0, Math.random() * 3], [0.08 + Math.random() * 0.08, 0.05 + Math.random() * 0.06, 0.02]));
    if (cart) { const c = W3.group([0, 0, 1.6]), wire = W3.mat('#9aa0a8', { toon: 2, spec: 1.6 }), k = c.kids; const bar = (p, s) => k.push(W3.node(m('box', box(1, 1, 1)), wire, p, [0, 0, 0], s));
      for (const y of [0.9, 1.7]) { bar([0, y, -0.5], [1.1, 0.04, 0.04]); bar([0, y, 0.8], [1.1, 0.04, 0.04]); bar([-0.55, y, 0.15], [0.04, 0.04, 1.3]); bar([0.55, y, 0.15], [0.04, 0.04, 1.3]); }
      for (const x of [-0.55, 0.55]) for (const z of [-0.5, 0.8]) bar([x, 1.3, z], [0.04, 0.8, 0.04]);
      bar([0, 1.95, -0.7], [1.0, 0.05, 0.05]); for (const x of [-0.45, 0.45]) for (const z of [-0.4, 0.7]) { bar([x, 0.45, z], [0.04, 0.9, 0.04]); k.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), W3.mat('#111'), [x, 0.08, z], [0, 0, Math.PI / 2], [0.08, 0.06, 0.08])); }
      const junk = ['#1d4ed8', '#e5e7eb', '#16a34a', '#b45309', '#111827', '#dc2626']; for (let i = 0; i < 7; i++) k.push(W3.node(m(i % 2 ? 'box' : 'sph', i % 2 ? box(1, 1, 1) : sphere(10)), W3.mat(junk[i % 6], { toon: 2, outline: 0.006 }), [(Math.random() - 0.5) * 0.7, 1.9 + Math.random() * 0.3, Math.random() * 0.9 - 0.2], [Math.random(), Math.random(), 0], [0.3, 0.25, 0.3]));
      holder.kids.push(c); P.cart = c; }
  }
  // every crackhead and meth head looks different each time: who they are, hair, clothes, colors, eyes
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function fiendLook(def) {
    if (def.kind !== 'fiend' && def.kind !== 'tweaker') return {};
    const girl = Math.random() < 0.4, meth = def.kind === 'tweaker';
    return { g: girl ? 'girl' : 'boy', skin: Math.floor(Math.random() * 10), hair: rnd(girl ? ['short', 'long', 'messy', 'buzz'] : ['messy', 'buzz', 'short', 'none']), hairColor: Math.floor(Math.random() * 15),
      outfit: rnd(['tee~splatter', 'tee~smoke', 'tee~ombre', 'hoodie~glitch', 'hoodie~smoke', 'tee~stripes', 'track~stripes']), color: Math.floor(Math.random() * 16), color2: Math.floor(Math.random() * 16),
      hat: rnd(['none', 'none', 'h3_0', 'h8_0']), eyeSize: meth ? rnd(['huge', 'big']) : rnd(['big', 'normal', 'small']), eyeItem: meth ? rnd(['y24_7', 'y24_10', 'y23_0']) : rnd(['y23_0', 'none', 'y24_7']) };
  }
  function spawn(ctx, o) {
    o = o || {}; const W3 = ctx.W3, def = o.def || (forceKind !== null ? WALKERS[forceKind] : WALKERS[Math.floor(Math.random() * WALKERS.length)]), dir = o.dir || (Math.random() < 0.5 ? 1 : -1);
    const z = o.z !== undefined ? o.z : -7.0 - Math.random() * 0.8, lim = ringX(z, o.cart ? 1.4 : 0.9); let x0 = o.x !== undefined ? o.x : -14 * dir; if (Math.abs(x0) > lim) x0 = Math.sign(x0) * lim; const holder = W3.group([x0, 0, z], [0, dir * Math.PI / 2, 0]); holder.scl = [0.62, 0.62, 0.62];
    let P;
    if (def.kind === 'dog') { P = dog(W3); holder.kids.push(P); }
    else { const look = Object.assign({ anime: 1 }, root.ANIME.DEFAULT, def.look, fiendLook(def)); P = W3.buildPlayer(look); const up = W3.group([0, P.standY || 2.62, 0]); up.kids.push(P); holder.kids.push(up); }
    if (def.kind === 'fiend' || def.kind === 'tweaker') rag(W3, P, holder, forceCart !== null ? forceCart : def.kind === 'fiend' && Math.random() < 0.6);
    ctx.scene.kids.push(holder);
    const speed = o.speed || (def.kind === 'tweaker' ? 2.6 : def.kind === 'dog' ? 3.2 : def.kind === 'og' ? 1.3 : 1.8);
    const w = { holder, P, def, dir, x: x0, z, speed, t: 0, said: false, say: o.say, stop: o.stop !== undefined ? o.stop : o.noStop ? null : def.kind !== 'dog' && Math.random() < 0.65 ? (Math.random() - 0.5) * 6 : null, wait: 0, far: Math.min(o.far || 15, lim + 0.01) };
    W2.list.push(w); return w;
  }
  function animate(w, dt) {
    w.t += dt; const P = w.P, s = w.t * (w.def.kind === 'tweaker' ? 9 : 6);
    const stopped = w.stop !== null && Math.abs(w.x - w.stop) < 0.2 && w.wait < (w.say ? 5 : 3.5);
    if (stopped) { w.wait += dt; if (!w.said) { w.said = true; const L = w.say || w.def.say; w.line = L[Math.floor(Math.random() * L.length)]; } } else if (w.arc) w.th += w.dir * w.speed / w.arc * dt; else w.x += w.dir * w.speed * dt;
    if (w.arc) arcPlace(w.holder, w.arc, w.th, w.dir, false); else w.holder.pos = [w.x, 0, w.z];
    if (w.def.kind === 'dog') { (P.legs || []).forEach((l, i) => l.rot = [0, 0, stopped ? 0 : Math.sin(s * 1.6 + i * 1.6) * 0.5]); return; }
    const pp = P.parts; if (!pp) return; const mv = stopped ? 0 : 1;
    if (pp.legs) pp.legs.forEach((L, i) => { const ph = s + i * Math.PI; L[0].rot = [-Math.sin(ph) * 0.45 * mv, 0, 0]; L[1].rot = [Math.max(0, Math.sin(ph + 1.2)) * 0.7 * mv, 0, 0]; });
    if (P.cart && pp.arms && !stopped) { pp.arms.forEach(a => { a.sh.rot = [-0.95, 0, a.s * 0.12]; a.el.rot = [-0.45, 0, 0]; });
      const h0 = pp.arms[0] && pp.arms[0].hand && pp.arms[0].hand.world, h1 = pp.arms[1] && pp.arms[1].hand && pp.arms[1].hand.world;
      if (h0 && h1) { const th = w.holder.rot[1], sc = (w.holder.scl && w.holder.scl[0]) || 1, c = Math.cos(-th), sn = Math.sin(-th), loc = m => { const dx = m[12] - w.holder.pos[0], dz = m[14] - w.holder.pos[2]; return [m[13] / sc, (-sn * dx + c * dz) / sc]; };
        const A = loc(h0), B = loc(h1), y = (A[0] + B[0]) / 2, z = (A[1] + B[1]) / 2, S = Math.max(1.3, Math.min(2.6, y / 1.95)); P.cart.scl = [S, S, S]; P.cart.pos = [0, 0, z + 0.7 * S]; } } else if (pp.arms) pp.arms.forEach((a, i) => { const ph = s + (i ? 0 : Math.PI); a.sh.rot = [Math.sin(ph) * 0.4 * mv + (stopped && i === 1 ? -1.3 : 0), 0, a.s * 0.12]; a.el.rot = [stopped && i === 1 ? -1.4 + Math.sin(w.t * 9) * 0.25 : -0.35, 0, 0]; }); // stopped: hand out (or scratching for a tweaker)
    if (P.flaps) P.flaps.forEach((f, i) => f.rot = [0.5 + Math.max(0, Math.sin(s + i * Math.PI)) * 0.6 * mv, 0, 0]);
    if (pp.head) pp.head.rot = w.def.kind === 'tweaker' ? [Math.sin(w.t * 13) * 0.12, Math.sin(w.t * 5.3) * 0.6, 0] : [0.05, stopped ? -w.dir * 1.1 : Math.sin(w.t) * 0.2, 0];
    if (pp.body) { pp.body.pos = [0, Math.abs(Math.sin(s)) * 0.08 * mv, 0]; pp.body.rot = [w.def.kind === 'fiend' ? 0.18 : 0, stopped ? -w.dir * 1.2 : 0, w.def.kind === 'tweaker' ? Math.sin(w.t * 11) * 0.05 : 0]; }
    if (P.setBlink) P.setBlink(Math.sin(w.t * 3) > 0.97);
  }
  function frame(dt, ctx) {
    if (!ctx.scene) return;
    DICE3.world = ctx.W3; if (DICE3.scene !== ctx.scene) { DICE3.scene = ctx.scene; DICE3.list = []; } diceFrame(dt); copsFrame(dt, ctx); try { carsFrame(dt, ctx); } catch (e) { console.log('cars', e); } try { actFrame(dt, ctx); } catch (e) { console.log('act', e); }
    // on the curb everybody stands up to shoot dice
    if (ctx.players) for (const pl of ctx.players) { const P = pl.P; if (!P || !P.parts || !P.parts.legs) continue;
      const stand = curb && ctx.mode === 'game';
      if (stand) { P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0.35]; P.__stood = 1; }
      else if (P.__stood) { P.parts.legs.forEach(L => { L[0].rot = [-1.45, 0, 0]; L[1].rot = [1.45, 0, 0]; }); P.pos = [0, 0, 0]; P.__stood = 0; } }
    if (W2.scene !== ctx.scene) { W2.list = []; W2.scene = ctx.scene; W2.next = 4 + Math.random() * 6; if (bubbleEl) bubbleEl.style.display = 'none'; }
    const hood = !!hoodOf(cur) && (ctx.mode === 'game' || ctx.mode === 'table');
    const inside = hoodOf(cur) === 'house' || /^hs_/.test(String(cur)); /* your spot is your spot: nobody walks in */
    if (hood && !inside) { W2.next -= dt; if (W2.next <= 0 && W2.list.length < 2) { if (isJail(cur)) spawn(ctx, { def: JAILERS[Math.floor(Math.random() * JAILERS.length)], z: hoodOf(cur) === 'cell' ? -8.6 : -7.4 }); else spawn(ctx); W2.next = 14 + Math.random() * 22; } }
    let shown = false;
    for (let i = W2.list.length - 1; i >= 0; i--) {
      const w = W2.list[i]; animate(w, dt);
      if (w.arc ? w.th * w.dir > ARC_MAX : Math.abs(w.x) > (w.far || 15)) { const k = ctx.scene.kids.indexOf(w.holder); if (k >= 0) ctx.scene.kids.splice(k, 1); W2.list.splice(i, 1); continue; }
      if (w.said && w.wait < 3.5 && w.wait > 0 && !shown) { const h = w.P.parts && w.P.parts.head && w.P.parts.head.world; if (h) { const q = ctx.R.project([h[12], h[13] + 0.35, h[14]]); bubble(w.line); bubbleEl.style.left = Math.max(90, Math.min(innerWidth - 90, q[0])) + 'px'; bubbleEl.style.top = Math.max(70, Math.min(innerHeight - 40, q[1])) + 'px'; shown = true; } }
    }
    if (!shown && bubbleEl) bubbleEl.style.display = 'none';
  }

  // ---------- something different going on at each hood spot (never two on the same one) ----------
  // chase: the cops chase a crackhead down the street · bum: a bum in a cardboard box with a pickle jar · bushes: fiends getting high behind bushes, poking out
  const ACT = { scene: null, kind: '', car: null, runner: null, next: 6, peeks: [], bum: null, el: null, sayT: 0, force: null };
  const actOf = id => { if (ACT.force) return ACT.force; if (!hoodOf(id) || isJail(id) || hoodOf(id) === 'house' || /^hs_/.test(String(id))) return ''; /* nobody wanders into somebody's home */ let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ['chase', 'bushes', 'beg', 'beg', 'bum', 'chase', 'bushes', 'beg'][h % 8]; };
  function actBubble(text, P, ctx) { if (!ACT.el) { ACT.el = document.createElement('div'); ACT.el.style.cssText = 'position:fixed;z-index:5;pointer-events:none;background:#fff;color:#111;font:700 13px system-ui;border-radius:12px;padding:5px 10px;box-shadow:0 3px 10px rgba(0,0,0,.4);transform:translate(-50%,-100%);white-space:nowrap'; document.body.appendChild(ACT.el); }
    if (!text) { ACT.el.style.display = 'none'; return; } const h = P && P.parts && P.parts.head && P.parts.head.world; if (!h) return; const q = ctx.R.project([h[12], h[13] + 0.35, h[14]]);
    ACT.el.textContent = text; ACT.el.style.display = 'block'; ACT.el.style.left = Math.max(90, Math.min(innerWidth - 90, q[0])) + 'px'; ACT.el.style.top = Math.max(70, Math.min(innerHeight - 40, q[1])) + 'px'; }
  const person = (W3, look) => { const P = W3.buildPlayer(Object.assign({ anime: 1 }, root.ANIME.DEFAULT, look)); const up = W3.group([0, P.standY || 2.62, 0]); up.kids.push(P); return { P, up }; };
  const sitPose = P => { if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [-1.45, 0, 0]; L[1].rot = [1.45, 0, 0]; }); };
  const rightArm = P => P.parts && P.parts.arms && (P.parts.arms.find(a => a.s === -1) || P.parts.arms[1]);
  function holdThing(W3, P, build) { const a = rightArm(P); if (!a || !a.hand) return null; const H = root.EMOTES ? EMOTES.PROP_HOLD : { pos: [0, -0.07, -0.06], rot: [Math.PI, 0, 0], sc: 0.35 }; const g = W3.group(H.pos.slice(), H.rot.slice()); g.scl = [H.sc, H.sc, H.sc]; build(g); a.hand.kids.push(g); return g; }
  let B_JAR = null;
  const BUM_LOOK = { g: 'boy', skin: 33, hair: 'buzz', hairColor: 0, hat: 'h3_4', outfit: 'leather~plain', color: 9, color2: 9, face: 'none', eyeItem: '', eyeSize: 'normal' };
  function buildBum(ctx) {
    const W3 = ctx.W3, m = W3.m, side = Math.random() < 0.5 ? -1 : 1, g = W3.group([9.4 * side, 0, -5.2], [0, -side * 0.85, 0]), k = g.kids;
    const card = W3.mat('#b48a52', { toon: 2, outline: 0.01 }), card2 = W3.mat('#8f6a3a', { toon: 2, outline: 0.01 }), tape = W3.mat('#d8c9a0', { toon: 2 });
    // the cardboard box he lives in: bottom, back, two sides, flaps hanging open, a "HOME" scribble
    const bx = (mt, p, sc, r) => k.push(W3.node(m('box', box(1, 1, 1)), mt, p, r || [0, 0, 0], sc));
    // a big refrigerator box on its side: floor, roof, back and both sides, open in front so you see him in there
    bx(card2, [0, 0.06, 0], [3.6, 0.12, 2.6]); bx(card, [0, 2.9, 0], [3.6, 0.14, 2.6]); bx(card, [0, 1.48, -1.25], [3.6, 2.9, 0.14]); bx(card, [-1.75, 1.48, 0], [0.14, 2.9, 2.6]); bx(card, [1.75, 1.48, 0], [0.14, 2.9, 2.6]);
    bx(card2, [-1.95, 2.2, 1.45], [0.1, 1.3, 0.9], [0, 0.8, 0.1]); bx(card2, [2.0, 0.9, 1.5], [0.1, 1.1, 0.9], [0, -1.0, -0.15]); bx(tape, [0, 2.98, 0], [3.62, 0.04, 0.16]); bx(tape, [-1.8, 1.48, 1.1], [0.16, 2.9, 0.04]);
    for (let i = 0; i < 6; i++) bx(W3.mat('#5c4426', { toon: 2, alpha: 0.6, blend: true }), [(Math.random() - 0.5) * 3, 0.4 + Math.random() * 2, 1.25 + 0.075], [0, 0, Math.random() * 3], [0.3 + Math.random() * 0.3, 0.2 + Math.random() * 0.2, 0.01]); // stains
    k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#5a6a7a', { toon: 2 }), [0.9, 0.25, 0.4], [0, 0.3, 0], [1.2, 0.25, 0.9])); // a raggedy blanket
    const sign = W3.canvasTex('bumSign', 256, 128, (x, w, h) => { x.fillStyle = '#b48a52'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; x.font = 'bold 40px Comic Sans MS, system-ui'; x.textAlign = 'center'; x.fillText('ANYTHING', w / 2, 52); x.fillText('HELPS', w / 2, 100); });
    k.push(W3.node(m('plane1', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true, twoSide: true }), [1.2, 2.3, 1.34], [Math.PI / 2, 0, 0], [1.1, 1, 0.55]));
    // the bum: black, bummy crackhead in a beanie, dirty brown trench coat and a dirty scarf
    const { P, up } = person(W3, BUM_LOOK); sitPose(P); up.pos = [0, 0.5, -0.2]; up.scl = [0.7, 0.7, 0.7]; k.push(up);
    const body = P.parts && P.parts.body;
    if (body) { const coat = W3.mat('#6b4a2b', { toon: 2, outline: 0.008 }), dirt = W3.mat('#2a1d12', { toon: 2, alpha: 0.5, blend: true }), scarf = W3.mat('#7a6a55', { toon: 2, outline: 0.006 }), scarfD = W3.mat('#4a3f30', { toon: 2 });
      // long coat tails over the hips and down the legs
      for (const sx of [-1, 1]) body.kids.push(W3.node(m('box', box(1, 1, 1)), coat, [sx * 0.24, 0.75, 0.02], [0, 0, sx * 0.08], [0.26, 0.75, 0.42]));
      body.kids.push(W3.node(m('box', box(1, 1, 1)), coat, [0, 0.8, -0.2], [0.12, 0, 0], [0.56, 0.8, 0.08]));
      for (const sx of [-1, 1]) body.kids.push(W3.node(m('box', box(1, 1, 1)), coat, [sx * 0.13, 1.45, 0.215], [0, sx * 0.25, 0], [0.18, 0.7, 0.03])); // lapels
      for (let i = 0; i < 9; i++) body.kids.push(W3.node(m('sph', sphere(10)), dirt, [(Math.random() - 0.5) * 0.5, 0.6 + Math.random() * 1.2, 0.22], [0, 0, Math.random() * 3], [0.08 + Math.random() * 0.07, 0.05 + Math.random() * 0.05, 0.02]));
      // the scarf: around the neck, one end hanging, with a dirty stripe
      body.kids.push(W3.node(m('torus', torus(1, 0.28, 18, 8)), scarf, [0, 1.93, 0.02], [Math.PI / 2, 0, 0], [0.2, 0.2, 0.18]));
      body.kids.push(W3.node(m('box', box(1, 1, 1)), scarf, [0.1, 1.6, 0.24], [0.1, 0, 0.08], [0.12, 0.5, 0.04])); body.kids.push(W3.node(m('box', box(1, 1, 1)), scarfD, [0.1, 1.42, 0.265], [0.1, 0, 0.08], [0.125, 0.05, 0.03])); }
    rag(W3, P, g, false);
    // a see-through pickle jar with one turd in it, held up in his hand
    const a = rightArm(P); if (a) { a.sh.rot = [-0.7, 0, -0.1]; a.el.rot = [-0.6, 0, 0]; }
    { const jg = W3.group([0.32, 1.32, 0.55]); jg.scl = [1.25, 1.25, 1.25]; k.push(jg); const glass = W3.mat('#e8f6ee', { alpha: 0.32, blend: true, spec: 2.8, shin: 160 }), lid = W3.mat('#2e7d32', { toon: 2, spec: 1.2, outline: 0.01 }), poo = W3.mat('#5a3a17', { toon: 2, spec: 0.8, outline: 0.008 }), label = W3.mat('#f2e3a1', { toon: 2 });
      jg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 18)), glass, [0, 0.1, 0], [0, 0, 0], [0.26, 0.62, 0.26]));
      jg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 18)), lid, [0, 0.43, 0], [0, 0, 0], [0.27, 0.07, 0.27]));
      jg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 18)), label, [0, 0.12, 0], [0, 0, 0], [0.265, 0.16, 0.265]));
      for (const [y, r] of [[-0.12, 0.14], [-0.03, 0.11], [0.04, 0.075], [0.09, 0.04]]) jg.kids.push(W3.node(m('sph', sphere(12)), poo, [0, y, 0.0], [0, 0, 0], [r, r * 0.75, r])); B_JAR = jg; }
    ctx.scene.kids.push(g); ACT.bum = { g, P, side, jar: B_JAR }; ACT.sayT = 4;
  }
  const BUM_SAY = ['Don’t look in my jar', 'Spare some change?', 'This my house, wipe yo feet', 'I’m saving that for later', 'Anything helps, ANYTHING', 'Y’all got a dollar for the jar?', 'Get off my porch!'];
  function bumFrame(dt, ctx) { const B = ACT.bum; if (!B) return; ACT.sayT -= dt; const P = B.P, t = performance.now() / 1000;
    if (P.parts && P.parts.head) P.parts.head.rot = [0.15 + Math.sin(t * 0.7) * 0.08, Math.sin(t * 0.4) * 0.5, Math.sin(t * 1.3) * 0.06];
    const a = rightArm(P); if (a) a.sh.rot = [-0.7 + Math.sin(t * 1.1) * 0.08, 0, -0.1]; if (B.jar) B.jar.pos = [0.32, 1.32 + Math.max(0, Math.sin(t * 1.1)) * 0.12, 0.55]; // lifts the jar at you
    if (ACT.sayT < 0) { if (!B.line) B.line = BUM_SAY[Math.floor(Math.random() * BUM_SAY.length)]; actBubble(B.line, P, ctx); if (ACT.sayT < -3.5) { ACT.sayT = 10 + Math.random() * 10; B.line = ''; actBubble('', null, ctx); } } }
  const BUSH_SAY = ['Shhh! Y’all ain’t see nothin', 'This MY bush', 'Who that?!', 'Mind ya business', 'One more hit…', 'Is that the cops??'];
  function buildBushes(ctx) {
    const W3 = ctx.W3, m = W3.m, leaf = [W3.mat('#2f6b2a', { toon: 2, outline: 0.01 }), W3.mat('#3d7f33', { toon: 2, outline: 0.01 }), W3.mat('#25561f', { toon: 2, outline: 0.01 })];
    ACT.peeks = [];
    [[-8.2, -6.4, 0], [8.4, -6.8, 1]].forEach(([bxp, bz, who]) => {
      const bush = W3.group([bxp, 0, bz]); for (let i = 0; i < 9; i++) bush.kids.push(W3.node(m('sph', sphere(12)), leaf[i % 3], [(i % 3 - 1) * 0.75 + (Math.random() - 0.5) * 0.3, 0.7 + Math.floor(i / 3) * 0.55, (Math.random() - 0.5) * 0.4], [0, 0, 0], [0.75, 0.7, 0.6]));
      ctx.scene.kids.push(bush);
      const look = WALKERS[who].look, { P, up } = person(W3, look), h = W3.group([bxp, 0, bz - 1.1], [0, 0, 0]); h.scl = [0.62, 0.62, 0.62]; h.kids.push(up); ctx.scene.kids.push(h);
      rag(W3, P, h, false);
      const pipe = holdThing(W3, P, pg => { const gl = W3.mat('#eaf2ff', { alpha: 0.5, blend: true, spec: 2.6, shin: 150 }); pg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), gl, [0, 0, 0], [0, 0, 0], [0.035, 0.5, 0.035])); pg.kids.push(W3.node(m('sph', sphere(12)), gl, [0, 0.27, 0], [0, 0, 0], [0.09, 0.09, 0.09]));
        pg.flame = W3.node(m('sph', sphere(8)), W3.mat('#ff8a1e', { unlit: true }), [0.08, 0.3, 0.06], [0, 0, 0], [0.04, 0.07, 0.04]); pg.kids.push(pg.flame); });
      ACT.peeks.push({ h, P, x0: bxp, side: bxp < 0 ? 1 : -1, t: 2 + Math.random() * 5 + who * 3, out: 0, pipe, line: '' }); });
  }
  function bushFrame(dt, ctx) { let talk = null;
    for (const k of ACT.peeks) { k.t -= dt;
      if (k.t <= 0) { if (k.out) { k.out = 0; k.t = 4 + Math.random() * 6; } else { k.out = 1; k.t = 2.6 + Math.random() * 1.5; k.line = BUSH_SAY[Math.floor(Math.random() * BUSH_SAY.length)]; } }
      const want = k.out ? 1 : 0; k.lean = (k.lean || 0) + (want - (k.lean || 0)) * Math.min(1, dt * 6);
      k.h.pos = [k.x0 + k.side * k.lean * 1.3, 0, k.h.pos[2]]; k.h.rot = [0, k.side * 0.6 * k.lean, -k.side * 0.35 * k.lean];
      const P = k.P, tt = performance.now() / 1000; if (root.EMOTES && EMOTES.help && EMOTES.help.toMouth) { try { EMOTES.help.toMouth(P, k.out ? 1 : 0.6); } catch (e) {} }
      if (P.parts && P.parts.head) P.parts.head.rot = [0.1, Math.sin(tt * 6) * 0.4 * k.lean, 0];
      if (k.pipe && k.pipe.flame) k.pipe.flame.hidden = !(k.out && Math.sin(tt * 30) > -0.3);
      if (k.out && k.lean > 0.8) talk = k; }
    actBubble(talk ? talk.line : '', talk && talk.P, ctx); }
  function chaseFrame(dt, ctx) {
    const W3 = ctx.W3;
    if (!ACT.car) { ACT.next -= dt; if (ACT.next > 0) return; ACT.next = 30 + Math.random() * 35;
      const dir = Math.random() < 0.5 ? 1 : -1, g = copCar(W3); g.r = 12.2; g.th = -ARC_MAX * dir; g.dir = dir; arcPlace(g, g.r, g.th, dir, true); ctx.scene.kids.push(g); ACT.car = g; ACT.ct = 0;
      ACT.runner = spawn(ctx, { def: WALKERS[Math.random() < 0.5 ? 0 : 1], dir, x: 0, z: -10, speed: 7.4, noStop: true }); ACT.runner.chase = true; ACT.runner.arc = 10.2; ACT.runner.th = -(ARC_MAX - 0.45) * dir; arcPlace(ACT.runner.holder, 10.2, ACT.runner.th, dir, false);
      try { siren(); } catch (e) {} return; }
    const g = ACT.car; ACT.ct += dt; g.th += g.dir * 8.2 / g.r * dt; arcPlace(g, g.r, g.th, g.dir, true); const on = Math.floor(ACT.ct * 7) % 2; g.l1.mat = on ? g.red : g.off; g.l2.mat = on ? g.off : g.blue;
    const R = ACT.runner; if (R && R.P && R.P.parts) { const pp = R.P.parts; if (pp.arms) pp.arms.forEach((a, i) => { a.sh.rot = [Math.sin(R.t * 14 + i * Math.PI) * 1.1, 0, a.s * 0.3]; a.el.rot = [-1.2, 0, 0]; }); if (pp.head) pp.head.rot = [0, -R.dir * 0.9 * (Math.sin(R.t * 3) > 0.6 ? 1 : 0), 0]; }
    if (R && (R.arc ? Math.abs(R.th) < 0.7 : Math.abs(R.x) < 9) && !R.yelled) { R.yelled = 1; ACT.yell = 2.2; } if (ACT.yell > 0) { ACT.yell -= dt; actBubble(ACT.yell > 0 ? 'Y’ALL AIN’T CATCHIN ME!!' : '', R && R.P, ctx); }
    if (g.th * g.dir > ARC_MAX) { const k = ctx.scene.kids.indexOf(g); if (k >= 0) ctx.scene.kids.splice(k, 1); ACT.car = null; ACT.runner = null; }
  }
  // crackheads walk right up to the table trying to sell you stuff or bum a cigarette or a dollar
  const BEG_SAY = ['Wanna buy a TV? Twenty dollars, it work!', 'Ay, you got a loosie?', 'Lemme hold a dollar, I pay you back', 'I got some batteries, 2 for a dollar', 'You need a phone? Brand new, don’t ask', 'Spare a cigarette, boss?', 'I’ll watch yo car for five dollars', 'You want some socks? Fresh pack', 'Gimme a dollar and I’ll dance', 'I got Pampers, 5 dollars'];
  // junk a fiend tries to sell you (held in the hand, held-item scale ~0.35 so sizes here are big)
  const SELL = [
    { say: ['Flat screen, twenty dollars! It work, it just cracked a lil', 'TV for sale, don’t ask where it came from'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#161616', { toon: 2, outline: 0.01 }), [0, 0.55, 0.1], [0, 0, 0], [1.6, 1.0, 0.12])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#3a4a5c', { toon: 2, spec: 1.4 }), [0, 0.55, 0.17], [0, 0, 0], [1.45, 0.86, 0.02]));
        const crack = W3.mat('#e8f1ff', { unlit: true }); for (const [x, y, r, l] of [[0.1, 0.6, 0.6, 0.7], [-0.15, 0.5, -0.9, 0.55], [0.25, 0.42, 2.1, 0.4], [0.05, 0.72, -2.4, 0.45]]) k.push(W3.node(m('box', box(1, 1, 1)), crack, [x, y, 0.19], [0, 0, r], [l, 0.02, 0.01])); } },
    { say: ['Brand new phone, screen a lil busted. Ten dollars', 'Fancy phone! Well… it was. Five dollars'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#202124', { toon: 2, outline: 0.008 }), [0, 0.25, 0.05], [0, 0, 0], [0.32, 0.62, 0.05])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#22324a', { toon: 2, spec: 1.6 }), [0, 0.25, 0.08], [0, 0, 0], [0.28, 0.55, 0.01]));
        const crack = W3.mat('#dfe9ff', { unlit: true }); for (const [x, y, r] of [[0.02, 0.3, 0.7], [-0.04, 0.22, -0.8], [0.05, 0.18, 2.2]]) k.push(W3.node(m('box', box(1, 1, 1)), crack, [x, y, 0.09], [0, 0, r], [0.22, 0.012, 0.005])); } },
    { say: ['You want a cat? Good cat. Found him. Five dollars', 'This my cat. Well, SOMEBODY cat. Ten dollars'], build: (W3, g) => { const m = W3.m, k = g.kids, fur = W3.mat(['#d9822b', '#2b2b2b', '#9c9c9c', '#f2f2f2'][Math.floor(Math.random() * 4)], { toon: 2, outline: 0.01 }), pink = W3.mat('#f6a5b8', { toon: 2 }), eye = W3.mat('#c6f03a', { unlit: true });
        k.push(W3.node(m('sph', sphere(14)), fur, [0, 0.0, 0.1], [0, 0, 0], [0.38, 0.55, 0.32])); k.push(W3.node(m('sph', sphere(14)), fur, [0, 0.62, 0.18], [0, 0, 0], [0.3, 0.27, 0.27]));
        for (const x of [-0.15, 0.15]) { k.push(W3.node(m('cyl', cylinder(0, 1, 1, 4)), fur, [x, 0.9, 0.18], [0, 0, x > 0 ? -0.35 : 0.35], [0.09, 0.18, 0.06])); k.push(W3.node(m('sph', sphere(8)), eye, [x * 0.65, 0.66, 0.42], [0, 0, 0], [0.05, 0.06, 0.03])); }
        k.push(W3.node(m('sph', sphere(8)), pink, [0, 0.58, 0.45], [0, 0, 0], [0.035, 0.03, 0.03])); for (const x of [-0.18, 0.18]) k.push(W3.node(m('cyl', cylinder(1, 1, 1, 6)), fur, [x, -0.6, 0.12], [0, 0, 0], [0.07, 0.35, 0.07]));
        k.push(W3.node(m('cyl', cylinder(1, 0.6, 1, 6)), fur, [0, -0.55, -0.15], [0.9, 0, 0.3], [0.06, 0.6, 0.06])); } },
    { say: ['Car tire! Barely used. Fifteen dollars', 'Need a tire? I got the hubcap too'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('tire', torus(1, 0.38, 28, 12)), W3.mat('#151515', { toon: 2, outline: 0.012 }), [0, 0.2, 0.25], [Math.PI / 2, 0, 0], [0.75, 0.75, 0.75])); k.push(W3.node(m('cyl', cylinder(1, 1, 1, 18)), W3.mat('#b8bec6', { toon: 2, spec: 1.8 }), [0, 0.2, 0.25], [Math.PI / 2, 0, 0], [0.48, 0.12, 0.48])); } },
    { say: ['Toaster! It toast… sometimes. Three dollars', 'Kitchen stuff, real cheap'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#c9ccd1', { toon: 2, spec: 2, outline: 0.01 }), [0, 0.3, 0.1], [0, 0, 0.12], [0.8, 0.55, 0.42])); for (const x of [-0.16, 0.16]) k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#1a1a1a'), [x, 0.6, 0.1], [0, 0, 0.12], [0.08, 0.03, 0.3])); k.push(W3.node(m('cyl', cylinder(1, 1, 1, 6)), W3.mat('#222'), [0.45, 0.05, 0.1], [0, 0, 1.2], [0.03, 0.5, 0.03])); } },
    { say: ['Laptop! Password on a sticky note. Twenty', 'Computer, don’t ask, just pay'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#3b3f46', { toon: 2, outline: 0.01 }), [0, 0, 0.1], [0, 0, 0], [1.1, 0.06, 0.75])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#3b3f46', { toon: 2, outline: 0.01 }), [0, 0.38, -0.25], [-0.4, 0, 0], [1.1, 0.75, 0.05])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#4f7cc9', { toon: 2, spec: 1.4 }), [0, 0.38, -0.22], [-0.4, 0, 0], [0.98, 0.64, 0.01])); } },
    { say: ['Boombox! Need batteries though', 'Bluetooth speaker… well, it was'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#262626', { toon: 2, outline: 0.01 }), [0, 0.3, 0.1], [0, 0, 0], [1.2, 0.6, 0.35])); for (const x of [-0.35, 0.35]) k.push(W3.node(m('cyl', cylinder(1, 1, 1, 16)), W3.mat('#555'), [x, 0.3, 0.28], [Math.PI / 2, 0, 0], [0.22, 0.04, 0.22])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#888'), [0, 0.7, 0.1], [0, 0, 0], [0.9, 0.05, 0.05])); } },
    { say: ['Bike wheel, good condition', 'Got the rest of the bike round the corner'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('wheel', torus(1, 0.06, 32, 8)), W3.mat('#111', { toon: 2 }), [0, 0.2, 0.25], [Math.PI / 2, 0, 0], [0.8, 0.8, 0.8])); for (let i = 0; i < 6; i++) k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#c0c0c0'), [0, 0.2, 0.25], [0, 0, i * Math.PI / 6], [1.5, 0.015, 0.015])); } },
    { say: ['Microwave! Turntable missing, still nukes', 'Microwave, ten dollars, it hum but it work'], build: (W3, g) => { const m = W3.m, k = g.kids; k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#e8e8e8', { toon: 2, outline: 0.01 }), [0, 0.35, 0.1], [0, 0, 0], [1.1, 0.65, 0.7])); k.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#1d1d1d', { toon: 2, spec: 1.2 }), [-0.12, 0.35, 0.46], [0, 0, 0], [0.7, 0.5, 0.02])); } }
  ];
  function begFrame(dt, ctx) {
    ACT.next -= dt; if (ACT.next > 0 || (ACT.beg && W2.list.includes(ACT.beg))) return; ACT.next = 20 + Math.random() * 25;
    const dir = Math.random() < 0.5 ? 1 : -1, w = spawn(ctx, { def: WALKERS[Math.random() < 0.6 ? 0 : 2 + (Math.random() < 0.5 ? 1 : 0)], dir, x: -13 * dir, z: -3.3, speed: 2.2, stop: -dir * 2.2, say: BEG_SAY });
    ACT.beg = w; const W3 = ctx.W3, a = rightArm(w.P);
    // whatever junk they're trying to sell is right there in their hand
    if (a) { const it = SELL[Math.floor(Math.random() * SELL.length)]; holdThing(W3, w.P, g => it.build(W3, g)); w.say = it.say; }
  }
  function actFrame(dt, ctx) {
    if (ACT.scene !== ctx.scene) { ACT.scene = ctx.scene; ACT.kind = actOf(cur); ACT.car = null; ACT.runner = null; ACT.bum = null; ACT.peeks = []; ACT.next = 5 + Math.random() * 8; actBubble('', null, ctx);
      if (ACT.kind === 'bum') buildBum(ctx); else if (ACT.kind === 'bushes') buildBushes(ctx); }
    if (ctx.mode !== 'game' && ctx.mode !== 'table') { actBubble('', null, ctx); return; }
    if (ACT.kind === 'chase') chaseFrame(dt, ctx); else if (ACT.kind === 'bum') bumFrame(dt, ctx); else if (ACT.kind === 'bushes') bushFrame(dt, ctx); else if (ACT.kind === 'beg') begFrame(dt, ctx);
  }

  // ---------- dice hit the curb ----------
  const st = document.createElement('style');
  st.textContent = '@keyframes curbHit{0%{transform:translateY(46vh) rotate(-260deg) scale(.7)}55%{transform:translateY(-6vh) rotate(40deg) scale(1)}70%{transform:translateY(3vh) rotate(-12deg)}85%{transform:translateY(-1vh) rotate(5deg)}100%{transform:translateY(0) rotate(0)}}' +
    'body.curb #tgCenter img.tgCard[src^="data:"]{animation:curbHit .55s cubic-bezier(.2,.7,.3,1) both}body.curb #tgCenter img.tgCard[src^="data:"]:nth-child(2){animation-delay:.05s}body.curb #tgCenter img.tgCard[src^="data:"]:nth-child(3){animation-delay:.1s}' +
    'body.curb #tgCenter{top:40%}';
  document.head.appendChild(st);

  // ---------- the two-hand bird ----------
  if (root.EMOTES) {
    const E = root.EMOTES, { armsLR, lean } = E.help;
    E.MOVES.middle2 = (P, u, s) => { const k = Math.min(1, u * 5); armsLR(P, [-2.0 * k, 0, -0.35], [-0.9 * k, 0, 0], [-2.0 * k, 0, -0.35], [-0.9 * k, 0, 0]); lean(P, -0.12); P.parts.body.pos[1] += Math.abs(Math.sin(s * 7)) * 0.04; };
    E.MOVES.middle1 = (P, u, s) => { const k = Math.min(1, u * 5); armsLR(P, null, null, [-2.1 * k, 0, -0.3], [-0.8 * k, 0, 0]); P.parts.head.rot = [0, 0, 0.15]; };
    E.DUR.middle2 = 3; E.DUR.middle1 = 2.6;
    const d = E.EMOTES.find(e => e.label === 'Double bird'); if (d) { d.move = 'middle2'; d.spd = 1; d.label = 'Double middle finger 🖕🖕'; d.emoji = '🖕'; }
    E.EMOTES.push({ id: 'h_mf1', emoji: '🖕', label: 'Middle finger (one hand)', move: 'middle', sec: 'Trash talk' }, { id: 'h_mf1b', emoji: '🖕', label: 'Flip ’em off (other hand)', move: 'middle1', sec: 'Trash talk' }, { id: 'h_mf2', emoji: '🖕', label: 'Fuck y’all (both hands)', move: 'middle2', sec: 'Trash talk' }, { id: 'h_mf3', emoji: '🖕', label: 'Bird at the table', move: 'middle2', spd: 1.5, sec: 'Trash talk' });
  }


  // ---------- real dice: thrown out of the hand, off the curb, bounce back and settle ----------
  const DICE3 = { list: [], world: null, scene: null, done: null };
  function dieNode(W3, col) {
    const DL = !col && root.__diceLook && root.__diceLook.bg ? root.__diceLook : null;
    const m = W3.m, g = W3.group(), body = W3.mat(DL ? DL.bg : col === '#c0182a' ? '#c0182a' : '#f8f8f4', { toon: 2, spec: DL && DL.shine ? 2.4 : 1.2, shin: 60, outline: 0.006 }), pip = W3.mat(DL ? DL.pip : col === '#c0182a' ? '#ffffff' : '#111111', { unlit: true });
    g.kids.push(W3.node(m('box', box(1, 1, 1)), body, [0, 0, 0], [0, 0, 0], [0.34, 0.34, 0.34]));
    const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
    // +y:1, -y:6, +x:2, -x:5, +z:3, -z:4
    const face = (n, f) => { for (const [a, b] of P[n]) g.kids.push(W3.node(m('sph', sphere(8)), pip, f(a * 0.09, b * 0.09), [0, 0, 0], [0.032, 0.032, 0.032])); };
    face(1, (a, b) => [a, 0.172, b]); face(6, (a, b) => [a, -0.172, b]); face(2, (a, b) => [0.172, a, b]); face(5, (a, b) => [-0.172, a, b]); face(3, (a, b) => [a, b, 0.172]); face(4, (a, b) => [a, b, -0.172]);
    return g;
  }
  const UP = { 1: [0, 0, 0], 6: [Math.PI, 0, 0], 2: [0, 0, Math.PI / 2], 5: [0, 0, -Math.PI / 2], 3: [-Math.PI / 2, 0, 0], 4: [Math.PI / 2, 0, 0] };
  function throwDice(seat, vals, col) {
    return new Promise(res => {
      const api = root.PARTY && PARTY.api(), W3 = DICE3.world, sc = DICE3.scene; if (!api || !W3 || !sc) { res(); return; }
      for (const d of DICE3.list) { const k = sc.kids.indexOf(d.outer); if (k >= 0) sc.kids.splice(k, 1); } DICE3.list = [];
      const pl = api.players()[seat]; const sp = pl && pl.seat ? pl.seat.pos : [0, 0, 4];
      const from = [sp[0] * 0.8, 3.0, sp[2] * 0.8], hit = [(Math.random() - 0.5) * 1.6, 0.4, -1.8];
      // the throwing arm swings forward
      if (root.EMOTES) EMOTES.active[seat] = { e: { move: 'throwdice', spd: 1 }, t0: performance.now(), dur: 1.0 };
      vals.forEach((v, i) => {
        const outer = W3.group(from.slice()), inner = dieNode(W3, col); { const z = 1.5 * (root.ZDICE || 1); outer.scl = [z, z, z]; } outer.kids.push(inner); sc.kids.push(outer);
        const rest = [hit[0] + (i - (vals.length - 1) / 2) * 0.8 + (Math.random() - 0.5) * 0.3, 0.26, -0.7 + Math.random() * 0.7], yaw = Math.random() * 6.28;
        const spin = [8 + Math.random() * 8, 6 + Math.random() * 6, 7 + Math.random() * 7].map(x => x * (Math.random() < 0.5 ? -1 : 1));
        DICE3.list.push({ outer, inner, v, t: -i * 0.06, from, hit: [hit[0] + (i - 1) * 0.3, hit[1] + Math.random() * 0.2, hit[2]], rest, yaw, spin, sfx: [0, 0] });
      });
      let fired = false; const finish = () => { if (!fired) { fired = true; res(); } };
      DICE3.done = finish; setTimeout(finish, 3200);
    });
  }
  const lerp3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  function diceFrame(dt) {
    if (!DICE3.list.length) return; let all = true;
    for (const d of DICE3.list) {
      d.t += dt; const T1 = 0.55, T2 = 1.15, T3 = 1.45; const t = Math.max(0, d.t);
      let p, settle = 0;
      if (t < T1) { const k = t / T1; p = lerp3(d.from, d.hit, k); p[1] += Math.sin(k * Math.PI) * 1.4 * (1 - k * 0.3); } // out of the hand to the curb
      else if (t < T2) { const k = (t - T1) / (T2 - T1); p = lerp3(d.hit, d.rest, k); p[1] = d.rest[1] + Math.abs(Math.sin(k * Math.PI)) * 0.9 * (1 - k) + Math.abs(Math.sin(k * Math.PI * 2)) * 0.25 * k; if (!d.sfx[0]) { d.sfx[0] = 1; try { PARTY.api().sfx('click'); } catch (e) {} } } // smacks the curb, bounces back
      else if (t < T3) { const k = (t - T2) / (T3 - T2); p = d.rest.slice(); p[1] += Math.abs(Math.sin(k * Math.PI)) * 0.08 * (1 - k); settle = k; }
      else { p = d.rest.slice(); settle = 1; }
      if (t < T3) all = false;
      d.outer.pos = p; const up = UP[d.v] || [0, 0, 0], tumble = Math.max(0, 1 - Math.max(0, t - T1 * 0.5) / (T3 - T1 * 0.5)) ** 2;
      d.outer.rot = [0, d.yaw, 0]; d.inner.rot = [up[0] + d.spin[0] * tumble, up[1] + d.spin[1] * tumble, up[2] + d.spin[2] * tumble];
    }
    if (all && DICE3.done) { const f = DICE3.done; DICE3.done = null; setTimeout(f, 250); }
  }
  if (root.EMOTES) { const { armsLR } = EMOTES.help; EMOTES.MOVES.throwdice = (P, u, s) => { const k = u < 0.35 ? u / 0.35 : 1; const sw = u < 0.35 ? -0.6 * k : -0.6 + (u - 0.35) / 0.25 * 2.0; armsLR(P, null, null, [Math.max(-1.9, Math.min(1.2, sw)) - 0.6, 0, 0.15], [-0.6 + (u > 0.35 ? 0.5 : -0.4), 0, 0]); P.parts.body.rot = [u > 0.35 && u < 0.7 ? 0.18 : 0.05, 0, 0]; }; }

  // ---------- the police roll through now and then ----------
  const COPS = { car: null, t: 0, next: 25 };
  function copCar(W3) {
    const m = W3.m, g = W3.group(), k = g.kids, bw = (c, p, s) => k.push(W3.node(m('box', box(1, 1, 1)), W3.mat(c, { toon: 2, spec: 0.9, outline: 0.01 }), p, [0, 0, 0], s));
    bw('#111827', [0, 0.75, 0], [4.4, 0.8, 1.9]); bw('#f8fafc', [0, 0.9, 0], [2.0, 0.55, 1.92]); bw('#111827', [0.1, 1.45, 0], [2.3, 0.6, 1.7]); bw('#93c5fd', [0.1, 1.48, 0], [2.0, 0.45, 1.72]);
    for (const x of [-1.4, 1.4]) for (const z of [-0.9, 0.9]) k.push(W3.node(m('cyl', cylinder(1, 1, 1, 14)), W3.mat('#0a0a0a'), [x, 0.4, z], [Math.PI / 2, 0, 0], [0.42, 0.25, 0.42]));
    g.red = W3.mat('#ff1e1e', { unlit: true }); g.blue = W3.mat('#1e6bff', { unlit: true }); g.off = W3.mat('#331111', { unlit: true });
    g.l1 = W3.node(m('box', box(1, 1, 1)), g.red, [-0.2, 1.85, 0], [0, 0, 0], [0.5, 0.18, 1.2]); g.l2 = W3.node(m('box', box(1, 1, 1)), g.blue, [0.4, 1.85, 0], [0, 0, 0], [0.5, 0.18, 1.2]); k.push(g.l1, g.l2);
    const txt = W3.canvasTex('policeTxt', 256, 64, (x, w, h) => { x.fillStyle = '#f8fafc'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = 'bold 44px Impact, sans-serif'; x.textAlign = 'center'; x.fillText('POLICE', w / 2, 50); });
    k.push(W3.node(m('plane1', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: txt, unlit: true, twoSide: true }), [0, 0.95, 0.97], [Math.PI / 2, 0, 0], [1.9, 1, 0.45]));
    return g;
  }
  function copsFrame(dt, ctx) {
    const street = hoodOf(cur) === 'curb' || hoodOf(cur) === 'street' || hoodOf(cur) === 'lot';
    if (COPS.car && COPS.scene !== ctx.scene) COPS.car = null;
    if (!COPS.car) { if (!street || (ctx.mode !== 'game' && ctx.mode !== 'table')) return; COPS.next -= dt; if (COPS.next > 0) return; COPS.next = (40 + Math.random() * 60) / (1 + (root.HUSTLE && HUSTLE.heat ? HUSTLE.heat() / 20 : 0)); /* the hotter you are, the more the cops roll by */ const g = copCar(ctx.W3), dir = Math.random() < 0.5 ? 1 : -1; g.r = 12.6; g.th = -ARC_MAX * dir; g.dir = dir; arcPlace(g, g.r, g.th, dir, true); ctx.scene.kids.push(g); COPS.car = g; COPS.scene = ctx.scene; COPS.t = 0; try { siren(); } catch (e) {} return; }
    const g = COPS.car; COPS.t += dt; g.th += g.dir * (Math.abs(g.th) < 0.5 ? 2.5 : 9) / g.r * dt; arcPlace(g, g.r, g.th, g.dir, true); // slows down to look as it passes, then keeps going
    const on = Math.floor(COPS.t * 6) % 2; g.l1.mat = on ? g.red : g.off; g.l2.mat = on ? g.off : g.blue;
    if (g.th * g.dir > ARC_MAX) { const k = ctx.scene.kids.indexOf(g); if (k >= 0) ctx.scene.kids.splice(k, 1); COPS.car = null; }
  }
  // ---------- cars: parked around the table outside, and yours pulls up first ----------
  // On a parking lot everybody's car is out there (plus a couple of strangers'); on the other outside spots only a few.
  const CARP = { scene: null, list: [], mine: null, t: 0 };
  const CAR_SPOTS = [[0.28, 10.7], [-0.28, 10.7], [0.85, 10.7], [-0.85, 10.7], [1.45, 10.9], [-1.45, 10.9], [0.56, 10.7], [-0.56, 10.7], [1.15, 10.8], [-1.15, 10.8]]; // far enough apart that no two cars touch
  function parkCar(g, th, r, dir) { arcPlace(g, r, th, dir, true); const z = g.pos[2]; if (hoodOf(cur) === 'curb' && z < -2.5 && z > -9.9) g.pos[1] = 0.42; } // on the curb maps, it's parked up on the sidewalk
  function carsFrame(dt, ctx) {
    const C = root.CARS; if (!C) return;
    if (CARP.scene !== ctx.scene) {
      CARP.scene = ctx.scene; CARP.list = []; CARP.mine = null; CARP.t = 0;
      const kind = hoodOf(cur); if (ctx.mode !== 'game' || !ctx.cars || !['street', 'curb', 'lot'].includes(kind)) return;
      const lot = kind === 'lot', show = lot ? [0, 1, 2, 3] : [0, 1 + Math.floor(Math.random() * 3)];
      if (!lot && Math.random() < 0.35) { const x = 1 + Math.floor(Math.random() * 3); if (!show.includes(x)) show.push(x); }
      const ok = CAR_SPOTS.filter(sp => !(actOf(cur) === 'bum' && Math.abs(sp[0]) > 0.6 && Math.abs(sp[0]) < 1.2)), spots = ok.slice(0, 4).sort(() => Math.random() - 0.5).concat(ok.slice(4)); // keep clear of the bum's box
      const cfgs = show.map(i => ctx.cars.seats[i]); if (lot) cfgs.push(C.randomCar(), C.randomCar()); cfgs.length = Math.min(cfgs.length, spots.length);
      // long rides (limos, buses) need more room: each car takes the first spot that keeps it clear of the others
      const placed = [];
      cfgs.forEach((cfg, k) => { const g = C.build(ctx.W3, cfg), half = (g.L || 4.6) / 2;
        const sp = spots.find(([th, r]) => !placed.some(o => Math.abs(th - o.th) * Math.min(r, o.r) < half + o.half + 0.9)); if (!sp) return; // no room left: that one doesn't park
        const [th, r] = sp, dir = Math.random() < 0.5 ? 1 : -1; placed.push({ th, r, half }); g.seat = show[k]; ctx.scene.kids.push(g); CARP.list.push(g);
        g.half = half; g.spotR = r;
        if (k === 0) { const d = th >= 0 ? 1 : -1; CARP.mine = { g, th, r, dir: d, t: 0, th0: -ARC_MAX * d, honked: false, rIn: 12.4 }; parkCar(g, CARP.mine.th0, CARP.mine.rIn, d); } else parkCar(g, th, r, dir); });
    }
    CARP.t += dt;
    const M = CARP.mine;
    if (M && !M.rFix) { M.rFix = true; let out = 11.6; for (const o of CARP.list) if (o !== M.g) out = Math.max(out, Math.hypot((o.spotR || 10.7) + (o.W || 1.9) / 2, o.half || 2.3)); M.rIn = Math.min(14.6 - (M.g.W || 1.9) / 2, out + (M.g.W || 1.9) / 2 + 0.25); }
    if (M && M.t < 1) { // you roll up on the street, slow down and pull in
      M.t = Math.min(1, M.t + dt / 4.6); const k = M.t, e = 1 - Math.pow(1 - Math.min(1, k / 0.8), 2.2), th = M.th0 + (M.th - M.th0) * e, pin = Math.max(0, (k - 0.72) / 0.28), rIn = M.rIn || 12.4, r = rIn + (M.r - rIn) * (pin * pin * (3 - 2 * pin));
      parkCar(M.g, th, r, M.dir); M.g.rot = [0, M.g.rot[1] + M.dir * Math.sin(pin * Math.PI) * 0.35, 0];
      if (k >= 0.97 && !M.honked) { M.honked = true; try { honk(); } catch (e) {} }
    }
    for (const g of CARP.list) C.tick(g, CARP.t, dt);
  }
  function honk() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const a = siren.ac || (siren.ac = new AC()), t = a.currentTime;
    for (const [at, d] of [[0, 0.16], [0.24, 0.32]]) for (const f of [415, 523]) { const o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.03, t + at + 0.02); g.gain.setValueAtTime(0.03, t + at + d - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); o.connect(g); g.connect(a.destination); o.start(t + at); o.stop(t + at + d + 0.02); } }
  function siren() { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const a = siren.ac || (siren.ac = new AC()), o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; g.gain.value = 0.025; o.connect(g); g.connect(a.destination); const t = a.currentTime; for (let i = 0; i < 6; i++) { o.frequency.setValueAtTime(700, t + i * 0.6); o.frequency.linearRampToValueAtTime(1300, t + i * 0.6 + 0.3); o.frequency.linearRampToValueAtTime(700, t + i * 0.6 + 0.6); } g.gain.setValueAtTime(0.025, t + 3.0); g.gain.linearRampToValueAtTime(0, t + 3.6); o.start(t); o.stop(t + 3.7); }

    // every place in Trap House Casino is run down: broken glass, empty forties, crushed cans, butts, baggies and stains
  function trash(W3, t, amt) {
    const m = W3.m, toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.008 }, o || {}));
    const glass = W3.mat('#dfe9f0', { spec: 2.6, shin: 150, alpha: 0.85, blend: true }), green = W3.mat('#3f7d3a', { spec: 2.4, shin: 140, alpha: 0.85, blend: true }), brown = W3.mat('#6b3a12', { spec: 2.2, shin: 120, alpha: 0.9, blend: true });
    const n = k => Math.round(k * amt), R = (a, b) => a + Math.random() * (b - a), ring = (r0, r1) => { const a = Math.random() * 6.28, r = R(r0, r1); return [Math.cos(a) * r, Math.sin(a) * r * 0.75]; };
    // broken glass everywhere
    for (let i = 0; i < n(36); i++) { const [x, z] = ring(3.2, 9.5); t.kids.push(W3.node(W3.cone(), [glass, green, brown][i % 3], [x, 0.04, z], [1.5, R(0, 6.28), R(-0.4, 0.4)], [R(0.08, 0.16), R(0.16, 0.34), 0.06])); }
    // empty forty-ounce bottles knocked over (and a couple standing in a paper bag)
    for (let i = 0; i < n(7); i++) { const [x, z] = ring(3.6, 8.8), b = W3.group([x, 0.18, z], [0, R(0, 6.28), Math.PI / 2]); b.scl = [1.4, 1.4, 1.4];
      b.kids.push(W3.node(m('tr40', lathe([[0.0001, 0], [0.13, 0], [0.135, 0.5], [0.06, 0.7], [0.045, 0.85], [0.0001, 0.86]], 14)), brown, [0, -0.43, 0]));
      b.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 14)), toon('#e8d9a8'), [0, -0.2, 0], [0, 0, 0], [0.138, 0.16, 0.138])); t.kids.push(b); }
    for (let i = 0; i < n(2); i++) { const [x, z] = ring(5, 8); t.kids.push(W3.node(m('trbag', lathe([[0.0001, 0], [0.16, 0], [0.17, 0.05], [0.15, 0.55], [0.12, 0.6], [0.0001, 0.6]], 9)), toon('#a47148'), [x, 0, z])); t.kids.push(W3.node(m('trneck', lathe([[0.07, 0], [0.045, 0.12], [0.03, 0.26], [0.0001, 0.27]], 12)), brown, [x, 0.6, z])); }
    // crushed cans, cigarette butts, little baggies, a busted pizza box and stains on the floor
    for (let i = 0; i < n(10); i++) { const [x, z] = ring(3.4, 9); t.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), toon(['#c62828', '#1565c0', '#9e9e9e', '#2e7d32'][i % 4], { spec: 1.6 }), [x, 0.07, z], [Math.PI / 2, R(0, 6.28), R(-0.6, 0.6)], [0.1, 0.12, 0.08])); }
    for (let i = 0; i < n(18); i++) { const [x, z] = ring(2.8, 8); t.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 6)), toon(i % 2 ? '#f4f1ea' : '#d98a3a'), [x, 0.02, z], [Math.PI / 2, R(0, 6.28), 0], [0.02, 0.09, 0.02])); }
    for (let i = 0; i < n(6); i++) { const [x, z] = ring(3, 8); t.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#eef4ff', { alpha: 0.6, blend: true, spec: 2 }), [x, 0.015, z], [0, R(0, 6.28), 0], [0.12, 0.01, 0.1])); }
    { const [x, z] = ring(6, 8.5); t.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#d7c39a'), [x, 0.03, z], [0, R(0, 6.28), 0.08], [0.9, 0.05, 0.9])); }
    for (let i = 0; i < n(5); i++) { const [x, z] = ring(2.5, 8); t.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 18)), W3.mat(['#3b2a14', '#5a4a1a', '#2a1a10'][i % 3], { alpha: 0.35, blend: true, spec: 0.2 }), [x, 0.008, z], [0, 0, 0], [R(0.4, 1.1), 0.002, R(0.3, 0.8)])); }
  }
  // busts out one of the streetlights: the bulb goes dark, the glow goes away and glass lands on the street
  function bustLight() {
    const L = LIGHTS.find(l => !l.broke); if (!L || !LW) return false; L.broke = true;
    L.bulb.mat = LW.mat('#2b2b2b', { spec: 0.3 }); L.halo.hidden = true; L.pool.hidden = true;
    const glass = LW.mat('#dfe9f0', { spec: 2.5, shin: 140, alpha: 0.85, blend: true });
    for (let i = 0; i < 9; i++) L.pole.kids.push(LW.node(LW.cone(), glass, [(L.bulb.pos[0]) + (Math.random() - 0.5) * 1.6, 0.04, (Math.random() - 0.5) * 1.4], [1.5, Math.random() * 6, 0.4], [0.06, 0.12, 0.04]));
    return true;
  }
root.HOOD = { copsNow: () => { COPS.next = 0; }, carOf: localSeat => CARP.list.find(g => g.seat === localSeat) || null, _act: ACT, _actForce: k => { ACT.force = k; ACT.scene = null; ACT.next = 0.5; }, roomFor, fixItems, frame, throwDice, bustLight, lightsLeft: () => LIGHTS.filter(l => !l.broke).length, isCurb: () => curb, DICE, _w: W2, _cops: COPS, _force: (k, cart) => { forceKind = k; forceCart = cart === undefined ? null : cart; W2.next = 0; } };
})(window);
