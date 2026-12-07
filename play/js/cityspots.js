/* The spots in the other cities (ride the bus). Eastside: Strike City Lanes (real bowling), Big Mama's Wing Spot and The Rooftop on 9th
   (plus the Eastside Cinema, built by the theater code). Southside: Hood Golf (hitting bays over a field of lit-up targets).
   The theater code calls build() for these rooms; everybody in the room shows up at the spots pushed here. */
(function (root) {
  'use strict';
  const IDS = { bw1: 1, es1: 1, es2: 1, hg1: 1 };
  const SPOTS = { 0: [['bw1'], ['in3'], ['es1'], ['es2']], 1: [['hg1'], ['@weed2', '🌴 Southside Cannabis Co.', '300 strains you can’t get Uptown. 100 top-shelf ones only take Suspicious Bags.', () => root.WEED && root.WEED.open('south')], ['@crib', '🏡 Out of Town Crib', 'Your other crib: a small house with a huge garage. Store your cars, stash what can’t get stolen, upgrade it.', () => root.CRIB && root.CRIB.open()]],
    2: [['@chop', '🔧 Northside Chop Shop', 'Motors, pipes, nitrous and alarms. Only sold here. It all shows on your car.', () => root.CHOP && root.CHOP.shop()], ['@body', '🩹 Body shop', 'Car got jacked? The cops bring it back beat up. Get it fixed here.', () => root.CHOP && root.CHOP.body()],
      ['@bike', '🏍️ Two Wheel Kings', '200 bikes, no two alike. Buy one and race it.', () => root.BIKES && root.BIKES.shop()], ['@drag', '🏁 The Strip on Kessler Ave', 'Street drag racing. Race for coins or put your title up.', () => root.DRAG && root.DRAG.open()]],
    3: [['mr1'], ['ring1'], ['arena1'], ['@race', '🏇 Uptown Downs', 'Horse races and greyhound races. Sit up in the grandstand and bet Win, Place or Show.', () => root.RACES && root.RACES.open()], ['@lt', '🔫 Glow Zone Laser Tag', 'First person laser tag, and the Crackhead Apocalypse.', () => root.LASERTAG && root.LASERTAG.open()], ['@weed', '🌿 Higher Ground Dispensary', '200 strains, papers, vapes and bongs.', () => root.WEED && root.WEED.open()], ['@lounge', '🚬 Smoke Kings', 'Cigars you can fill and top-shelf bottles.', () => root.LOUNGE && root.LOUNGE.lounge()], ['@realty', '🔑 Gold Key Realty', 'Houses and Private Island beachfront.', () => root.LOUNGE && root.LOUNGE.realty()]].concat(['jw', 'bt', 'sk', 'sh', 'mo', 'pe'].map(k => ['@up_' + k, k, '', () => root.UPTOWN && root.UPTOWN.open(k)])) };

  function build(id, o) { ({ bw1: lanes, es1: wings, es2: rooftop, hg1: golf })[id](o); }

  // ---------- Strike City Lanes: four lanes down the room, pins under the neon, a ball return, the seats and the scoreboards ----------
  function lanes(o) { const { W3, m, G, toon, add, bx, cy, spots, npc } = o; o.T.bwPins = [];
    const carpet = W3.canvasTex('bwCarpet', 256, 256, (x, w, h) => { x.fillStyle = '#0e0a24'; x.fillRect(0, 0, w, h); const c = ['#22d3ee', '#ff2e9a', '#fde047', '#a855f7']; for (let i = 0; i < 70; i++) { x.fillStyle = c[i % 4]; x.save(); x.translate(Math.random() * w, Math.random() * h); x.rotate(Math.random() * 6); x.fillRect(-7, -2, 14, 4); x.restore(); } for (let i = 0; i < 30; i++) { x.strokeStyle = c[(i + 1) % 4]; x.lineWidth = 2; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 5 + Math.random() * 6, 0, 7); x.stroke(); } });
    add(m('bwFloor', G.plane(30, 22)), W3.mat([1, 1, 1], { tex: carpet, spec: 0.1 }), [0, 0, 0]);
    const wallT = W3.canvasTex('bwWall', 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#120a30'); g.addColorStop(1, '#2a0f3a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.font = '900 40px Impact, sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff2e9a'; x.shadowBlur = 16; x.fillStyle = '#ffd1ec'; x.fillText('STRIKE CITY LANES', w / 2, 60); x.shadowColor = '#22d3ee'; x.fillStyle = '#cffafe'; x.font = '800 22px Impact, sans-serif'; x.fillText('EASTSIDE · OPEN TIL 4AM · NO SOCKS NO SHOES', w / 2, 96); });
    const wm = W3.mat([1, 1, 1], { tex: wallT, spec: 0.05 }); bx(wm, [-15, 4, 0], [0.3, 8, 22]); bx(wm, [15, 4, 0], [0.3, 8, 22]); bx(toon('#0a0a0d'), [0, 8, 0], [30, 0.3, 22]);
    bx(toon('#070510'), [0, 4, -10.2], [30, 8, 0.3]); // the dark wall behind the pins
    const wood = W3.canvasTex('bwWood', 128, 512, (x, w, h) => { x.fillStyle = '#d9a866'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 6) { x.fillStyle = 'rgba(120,70,20,' + (0.08 + Math.random() * 0.14) + ')'; x.fillRect(i, 0, 1, h); } for (let k = 0; k < 7; k++) { x.fillStyle = '#5a2e10'; x.beginPath(); const ax = 18 + k * 15, ay = h * 0.72 - Math.abs(k - 3) * 12; x.moveTo(ax, ay); x.lineTo(ax - 4, ay + 14); x.lineTo(ax + 4, ay + 14); x.fill(); } x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, h - 10, w, 3); });
    for (let i = 0; i < 4; i++) { const lx = -6.3 + i * 4.2; // a lane: wood, gutters, pins, the hood with neon over the pins
      add(m('bwLane', G.plane(2.6, 15)), W3.mat([1, 1, 1], { tex: wood, spec: 2.2, shin: 160 }), [lx, 0.06, -2.5]);
      for (const sx of [-1, 1]) { bx(toon('#1f2937', { spec: 1 }), [lx + sx * 1.6, 0.03, -2.5], [0.6, 0.06, 15]); bx(toon('#2b2b33'), [lx + sx * 1.98, 0.2, -2.5], [0.24, 0.4, 15]); }
      for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { const px = lx + (k - r / 2) * 0.55, pz = -8.4 - r * 0.42, pn = [add(m('bwPinL', G.lathe([[0.001, 0], [0.052, 0.002], [0.072, 0.012], [0.094, 0.06], [0.112, 0.13], [0.122, 0.2], [0.124, 0.26], [0.118, 0.32], [0.104, 0.38], [0.085, 0.44], [0.066, 0.5], [0.055, 0.56], [0.054, 0.6], [0.06, 0.645], [0.07, 0.69], [0.074, 0.725], [0.071, 0.755], [0.06, 0.783], [0.042, 0.8], [0.02, 0.808], [0.001, 0.81]], 32)), toon('#f8fafc', { spec: 2 }), [px, 0.06, pz]), add(m('cyl', G.cylinder(1, 1, 1, 14)), toon('#dc2626'), [px, 0.555, pz], [0, 0, 0], [0.068, 0.028, 0.068])]; if (i === 1) (o.T.bwPins = o.T.bwPins || []).push(...pn); } // lane 2 is the one you bowl on; its pins step aside for the real ones
      bx(toon('#111'), [lx, 3.3, -9.4], [4.2, 1.6, 1.8]); bx(W3.mat(['#ff2e9a', '#22d3ee', '#fde047', '#a855f7'][i], { unlit: true }), [lx, 2.48, -8.5], [4.2, 0.12, 0.08]);
      const num = W3.canvasTex('bwNum' + i, 128, 64, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.font = '900 46px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#fde047'; x.fillText(String(i * 2 + 1), w / 2, 50); });
      bx(W3.mat([1, 1, 1], { tex: num, unlit: true }), [lx, 3.4, -8.48], [1.4, 0.7, 0.04]);
      // the scoreboard screen hanging over the seats
      const sb = W3.canvasTex('bwScore' + i, 256, 96, (x, w, h) => { x.fillStyle = '#0b1a3a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#38bdf8'; x.lineWidth = 2; for (let f = 0; f < 10; f++) x.strokeRect(6 + f * 24.4, 30, 24, 40); x.fillStyle = '#e0f2fe'; x.font = '800 18px system-ui'; x.fillText('LANE ' + (i * 2 + 1), 8, 22); x.fillStyle = '#fde047'; for (let f = 0; f < 6; f++) x.fillText(['X', '9/', '81', 'X', '7/', 'X'][(f + i) % 6], 10 + f * 24.4, 58); });
      cy(toon('#222'), [lx, 7.2, -4], [0.04, 1.2, 0.04]); bx(toon('#0b0b10'), [lx, 6.4, -4.05], [3.5, 1.45, 0.1]); bx(W3.mat([1, 1, 1], { tex: sb, unlit: true }), [lx, 6.4, -3.98], [3.3, 1.25, 0.04]);
      // ball return and the seats behind it
      if (i % 2 === 0) { bx(toon('#374151', { spec: 1.4 }), [lx + 2.1, 0.6, 6.5], [0.9, 1.2, 1.8]); for (let b = 0; b < 3; b++) add(m('sph', G.sphere(12)), toon(['#7c3aed', '#dc2626', '#0ea5e9', '#16a34a'][(b + i) % 4], { spec: 3 }), [lx + 2.1, 1.45, 6 + b * 0.5], [0, 0, 0], [0.26, 0.26, 0.26]); }
      for (let k = 0; k < 3; k++) { const sx = lx - 1.2 + k * 1.2; bx(toon('#ff2e9a', { spec: 1 }), [sx, 0.55, 8], [1, 0.3, 1]); bx(toon('#ff2e9a', { spec: 1 }), [sx, 1.2, 8.45], [1, 1.1, 0.15]); spots.push([sx, 1.0, 8, Math.PI, 'sit']); }
      spots.push([lx, 0, 4.5, 0, 'stand']); }
    // the counter: shoe rental and the snack bar on the right
    bx(toon('#1f1035', { spec: 0.6 }), [13, 1.1, 6], [2, 2.2, 6]); bx(W3.mat('#ff2e9a', { unlit: true }), [12, 0.2, 6], [0.04, 0.08, 6]); for (let k = 0; k < 8; k++) bx(toon(['#ef4444', '#3b82f6', '#22c55e', '#111'][k % 4]), [14.6, 2.5 + Math.floor(k / 4) * 0.8, 3.6 + (k % 4) * 1.4], [0.5, 0.35, 0.9]);
    npc({ g: 'boy', skin: 14, hair: 'fade', outfit: 'tee', color: 5 }, [14, 0, 6], -Math.PI / 2); // Big Earl at the counter
    o.T.tables = [[-6.3, 1, 2]];
  }

  // ---------- Big Mama's Wing Spot: the counter and fryers, a menu board, booths by the window, the TV on the game ----------
  function wings(o) { const { W3, m, G, toon, add, bx, cy, spots, npc, room } = o;
    const tile = W3.canvasTex('esTile', 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#e5e0d0' : '#b91c1c'; x.fillRect(i * 32, j * 32, 32, 32); } for (let i = 0; i < 50; i++) { x.fillStyle = 'rgba(80,40,0,' + Math.random() * 0.15 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 0, 7); x.fill(); } });
    room('esWall1', '#f4d9a8', 'BIG MAMA’S WINGS · OPEN ALL NIGHT', '#b91c1c', tile);
    bx(toon('#7f1d1d', { spec: 0.6 }), [0, 1.2, -6.5], [16, 2.4, 1.6]); bx(toon('#e5e7eb', { spec: 2 }), [0, 2.45, -6.5], [16.3, 0.1, 1.9]); // the counter
    for (let i = 0; i < 3; i++) { bx(toon('#9ca3af', { spec: 2 }), [-5 + i * 3.4, 1.6, -9.2], [2.6, 3.2, 1.4]); bx(W3.mat('#f59e0b', { unlit: true }), [-5 + i * 3.4, 3.1, -8.45], [2.2, 0.3, 0.04]); } // fryers under the hood
    bx(toon('#9ca3af', { spec: 1.6 }), [0, 6, -9], [12, 1, 2]);
    const menu = W3.canvasTex('esMenu', 512, 256, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.fillStyle = '#fde047'; x.font = '900 32px Impact, sans-serif'; x.fillText('WINGS', 20, 40); x.fillStyle = '#fff'; x.font = '700 22px system-ui'; ['6 pc ........ 🪙50', '10 pc ....... 🪙80', '20 pc ...... 🪙150', 'FRIES ........ 🪙20', 'KOOL-AID ..... 🪙10'].forEach((t, i) => x.fillText(t, 20, 80 + i * 32));
      x.fillStyle = '#fde047'; x.font = '900 32px Impact, sans-serif'; x.fillText('FLAVORS', 280, 40); x.fillStyle = '#fff'; x.font = '700 22px system-ui'; ['Lemon pepper wet', 'Hot honey', 'Mild', 'Garlic parm', 'Mama’s mumbo'].forEach((t, i) => x.fillText(t, 280, 80 + i * 32)); });
    bx(W3.mat([1, 1, 1], { tex: menu, unlit: true }), [7, 5.2, -9.8], [6, 3, 0.05]);
    npc({ g: 'girl', skin: 26, hair: 'bun', outfit: 'tee', color: 0 }, [2, 0, -8.2], 0); // Big Mama
    for (let i = 0; i < 4; i++) { const z = -2 + i * 3.4; // booths along the window wall
      bx(toon('#b91c1c', { spec: 1 }), [-13.4, 0.55, z - 1], [2.2, 0.7, 0.9]); bx(toon('#b91c1c', { spec: 1 }), [-13.4, 0.55, z + 1], [2.2, 0.7, 0.9]); bx(toon('#e5e7eb', { spec: 2 }), [-13.4, 1.25, z], [2, 0.12, 1.1]); cy(toon('#9ca3af'), [-13.4, 0, z], [0.1, 1.2, 0.1]);
      add(m('sph', G.sphere(8)), toon('#c2410c'), [-13.2, 1.45, z], [0, 0, 0], [0.4, 0.15, 0.3]); spots.push([-13.4, 1.0, z - 1, 0, 'sit']); spots.push([-13.4, 1.0, z + 1, Math.PI, 'sit']); }
    bx(W3.mat('#1e3a5f', { alpha: 0.55, blend: true }), [-14.8, 4, 1], [0.05, 4, 14]); // the window
    for (let i = 0; i < 4; i++) { const x = -4 + i * 3.2, z = 3.5; cy(toon('#9ca3af'), [x, 0, z], [0.08, 1.4, 0.08]); cy(toon('#e5e7eb', { spec: 2 }), [x, 1.4, z], [0.8, 0.08, 0.8]); for (const sz of [-1, 1]) { cy(toon('#b91c1c'), [x, 0.9, z + sz * 1.1], [0.35, 0.1, 0.35]); spots.push([x, 1.0, z + sz * 1.1, sz > 0 ? Math.PI : 0, 'sit']); } }
    bx(toon('#111'), [12, 5, -2], [0.3, 2.6, 4.4]); bx(W3.mat('#16a34a', { unlit: true }), [11.83, 5, -2], [0.02, 2.2, 4]); bx(W3.mat('#f8fafc', { unlit: true }), [11.82, 5, -2], [0.02, 0.06, 4]); // the TV on the game
    for (let i = 0; i < 4; i++) spots.push([4 + i * 2, 0, -4, Math.PI, 'stand']);
    o.T.tables = [[0, 2, -4]];
  }

  // ---------- The Rooftop on 9th: tar roof, string lights, couches, a ledge, the city lit up behind ----------
  function rooftop(o) { const { W3, m, G, toon, add, bx, cy, spots, npc } = o;
    const tar = W3.canvasTex('esTar', 256, 256, (x, w, h) => { x.fillStyle = '#26262b'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.06 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.strokeStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, i * 48); x.lineTo(w, i * 48 + 6); x.stroke(); } });
    add(m('esRoof', G.plane(30, 22)), W3.mat([1, 1, 1], { tex: tar, spec: 0.2 }), [0, 0, 0]);
    const sky = W3.canvasTex('esSky', 1024, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05030f'); g.addColorStop(0.7, '#2a0f3a'); g.addColorStop(1, '#f97316'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.7 + ')'; x.fillRect(Math.random() * w, Math.random() * h * 0.4, 1.5, 1.5); }
      for (let i = 0; i < 48; i++) { const bw = 16 + Math.random() * 34, bh = 60 + Math.random() * 200, bx0 = i * 22 - 10; x.fillStyle = '#07060c'; x.fillRect(bx0, h - bh, bw, bh); for (let k = 0; k < bh / 10; k++) for (let q = 0; q < bw / 8; q++) if (Math.random() < 0.32) { x.fillStyle = 'rgba(255,' + (190 + Math.random() * 60 | 0) + ',120,' + (0.4 + Math.random() * 0.5) + ')'; x.fillRect(bx0 + 3 + q * 8, h - bh + 5 + k * 10, 4, 5); } } });
    for (const [p, r, s] of [[[0, 9, -16], [Math.PI / 2, 0, 0], [60, 1, 22]], [[-24, 9, 2], [Math.PI / 2, 0, -Math.PI / 2], [60, 1, 22]], [[24, 9, 2], [Math.PI / 2, 0, Math.PI / 2], [60, 1, 22]]]) add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), p, r, s);
    for (const [p, s] of [[[0, 0.6, -10], [30, 1.2, 0.5]], [[-15, 0.6, 0], [0.5, 1.2, 22]], [[15, 0.6, 0], [0.5, 1.2, 22]]]) bx(toon('#6b4a3a'), p, s); // the ledge
    bx(toon('#9ca3af', { spec: 1 }), [-11, 1.6, 7], [4, 3.2, 3]); bx(toon('#4b5563'), [-11, 3.5, 7], [4.4, 0.4, 3.4]); // the stair door box
    cy(toon('#9ca3af', { spec: 1.2 }), [11, 0, 6], [1.6, 4, 1.6]); cy(toon('#6b7280'), [11, 4, 6], [1.8, 0.3, 1.8]); // an old water tank
    for (let i = 0; i < 9; i++) { const x = -12 + i * 3; cy(toon('#2a2a2e'), [x, 0, -8.6], [0.06, 5, 0.06]); } // poles for the string lights
    for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) { const x = -12 + i * 3 + k * 0.5, y = 5 - Math.sin(k / 5 * Math.PI) * 0.6; add(m('sph', G.sphere(6)), W3.mat(['#fde68a', '#fca5a5', '#fde68a', '#a5f3fc'][(i + k) % 4], { unlit: true }), [x, y, -8.6 + Math.sin(k) * 0.1], [0, 0, 0], [0.12, 0.12, 0.12]); }
    const couch = (x, z, ry, col) => { const g = W3.group([x, 0, z], [0, ry, 0]), M = toon(col, { spec: 0.4 }); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), M, [0, 0.55, 0], [0, 0, 0], [4, 0.7, 1.4])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), M, [0, 1.25, -0.6], [0, 0, 0], [4, 1, 0.3])); for (const s of [-1, 1]) g.kids.push(W3.node(m('box', G.box(1, 1, 1)), M, [s * 1.9, 0.95, 0], [0, 0, 0], [0.3, 0.8, 1.4]));
      o.scene.kids.push(g); for (let k = 0; k < 3; k++) { const lx = -1.3 + k * 1.3, c = Math.cos(ry), s = Math.sin(ry); spots.push([x + lx * c, 1.0, z - lx * s, ry, 'sit']); } };
    couch(-5, -5.5, 0, '#7c2d12'); couch(5, -5.5, 0, '#1e3a8a'); couch(-9.5, 0, Math.PI / 2, '#14532d'); couch(9.5, 0, -Math.PI / 2, '#581c87');
    for (const [x, z] of [[-5, -3.6], [5, -3.6]]) { bx(toon('#3a2a1a'), [x, 0.45, z], [2.4, 0.9, 1]); cy(W3.mat('#16a34a', { alpha: 0.8, blend: true }), [x - 0.5, 1.2, z], [0.1, 0.6, 0.1]); }
    cy(toon('#111', { spec: 1 }), [0, 0, 1.5], [1.1, 0.8, 1.1]); cy(W3.mat('#f97316', { unlit: true }), [0, 0.82, 1.5], [0.9, 0.05, 0.9]); // the fire pit
    bx(toon('#111'), [6, 1, 7], [3, 2, 1.2]); npc({ g: 'boy', skin: 20, hair: 'locs', outfit: 'track', color: 4 }, [6, 0, 8], Math.PI); // the DJ table
    for (let i = 0; i < 5; i++) spots.push([-4 + i * 2, 0, 4, Math.PI + (i - 2) * 0.3, 'stand']);
    o.T.tables = [[0, 1, 1.5]];
  }

  // ---------- Hood Golf: three hitting bays under a lit roof, the field of targets out past the net ----------
  function golf(o) { const { W3, m, G, toon, add, bx, cy, spots, npc } = o; try { const R = o.R(); if (R) { R.cam.far = 400; } } catch (e) {}
    const turf = W3.canvasTex('hgTurf', 256, 256, (x, w, h) => { x.fillStyle = '#1f8a3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,40,0' : '120,200,80') + ',' + Math.random() * 0.15 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    add(m('hgField', G.plane(220, 260)), W3.mat([1, 1, 1], { tex: turf, spec: 0.1 }), [0, -0.05, -120]);
    const sky = W3.canvasTex('hgSky', 1024, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#05030f'); g.addColorStop(0.75, '#3b1450'); g.addColorStop(1, '#f97316'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.7 + ')'; x.fillRect(Math.random() * w, Math.random() * h * 0.5, 1.5, 1.5); }
      for (let i = 0; i < 52; i++) { const bw = 14 + Math.random() * 30, bh = 30 + Math.random() * 120, b0 = i * 20 - 10; x.fillStyle = '#07060c'; x.fillRect(b0, h - bh, bw, bh); for (let k = 0; k < bh / 10; k++) for (let q = 0; q < bw / 8; q++) if (Math.random() < 0.3) { x.fillStyle = 'rgba(255,214,140,.6)'; x.fillRect(b0 + 3 + q * 8, h - bh + 5 + k * 10, 4, 5); } } });
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), [0, 45, -250], [Math.PI / 2, 0, 0], [420, 1, 140]);
    const deck = W3.canvasTex('hgDeck', 256, 256, (x, w, h) => { x.fillStyle = '#3f3f46'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i * 32, w, 2); } });
    add(m('hgDeckP', G.plane(30, 12)), W3.mat([1, 1, 1], { tex: deck, spec: 0.2 }), [0, 0, 4]);
    // the bays: partitions, a mat and a ball tray in each, the roof with lights
    for (let i = 0; i < 3; i++) { const x = -9 + i * 9; bx(toon('#16a34a', { spec: 0.4 }), [x, 0.03, -1], [3, 0.06, 2.4]); bx(toon('#e5e7eb'), [x, 0.2, 0.8], [1, 0.4, 0.6]); for (let b = 0; b < 6; b++) add(m('sph', G.sphere(6)), toon('#f8fafc', { spec: 2 }), [x - 0.3 + (b % 3) * 0.3, 0.45, 0.7 + Math.floor(b / 3) * 0.2], [0, 0, 0], [0.09, 0.09, 0.09]);
      const scr = W3.canvasTex('hgScr' + i, 256, 128, (x2, w, h) => { x2.fillStyle = '#0b1a0e'; x2.fillRect(0, 0, w, h); x2.fillStyle = '#86efac'; x2.font = '900 30px Impact, sans-serif'; x2.fillText('BAY ' + (i + 1), 12, 36); x2.fillStyle = '#fde047'; x2.font = '800 22px system-ui'; x2.fillText(['RED 25', 'GREEN 75', 'WHITE 170'][i] + ' yds', 12, 76); x2.fillText('🏆 ' + [140, 210, 95][i], 12, 110); });
      bx(toon('#111'), [x + 2.6, 1.4, 2.6], [1.6, 1.1, 0.12], [0, -0.5, 0]); bx(W3.mat([1, 1, 1], { tex: scr, unlit: true }), [x + 2.55, 1.4, 2.53], [1.4, 0.9, 0.02], [0, -0.5, 0]); cy(toon('#333'), [x + 2.6, 0, 2.6], [0.05, 0.9, 0.05]);
      for (let k = 0; k < 2; k++) { bx(toon('#1f2937', { spec: 0.6 }), [x - 1.2 + k * 2.4, 0.5, 4.6], [1.6, 1, 1]); spots.push([x - 1.2 + k * 2.4, 1.0, 4.6, Math.PI, 'sit']); }
      spots.push([x, 0, -0.6, Math.PI, 'stand']); }
    for (let i = 0; i < 4; i++) { bx(toon('#1f2937', { spec: 0.6 }), [-13.5 + i * 9, 1.3, 3.5], [0.3, 2.6, 6]); cy(toon('#374151'), [-13.5 + i * 9, 0, 6.4], [0.15, 9.2, 0.15]); }
    bx(toon('#1f2937'), [0, 9.2, 6], [30, 0.4, 7]); for (let i = 0; i < 12; i++) bx(W3.mat('#fff7d6', { unlit: true }), [-13 + i * 2.4, 8.95, 3.2], [1.2, 0.06, 0.4]);
    bx(toon('#1f2937'), [0, 9.6, 2.6], [30, 0.5, 0.4]); bx(W3.mat('#22c55e', { unlit: true }), [0, 9.3, 2.38], [30, 0.12, 0.04]);
    const sign = W3.canvasTex('hgSign', 512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '900 76px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#22c55e'; x.shadowBlur = 24; x.fillStyle = '#fff'; x.fillText('HOOD GOLF', w / 2, h / 2); });
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true, blend: true, twoSide: true }), [0, 10.7, 2.4], [Math.PI / 2, 0, Math.PI], [8, 1, 2]);
    // the targets out on the field: rings that glow, a flag in the middle; the net poles down both sides
    const T = [[25, -6, '#ef4444', 7], [50, 10, '#facc15', 8], [75, -14, '#22c55e', 9], [105, 8, '#3b82f6', 10], [135, -10, '#a16207', 11], [170, 6, '#f8fafc', 12]];
    for (const [d, x, col, r] of T) { const z = -d * 0.9 - 4; for (let k = 0; k < 3; k++) add(m('hgRing', G.torus(1, 0.07, 32, 4)), W3.mat(col, { unlit: true }), [x, 0.1, z], [0, 0, 0], [r * (1 - k * 0.3), 1, r * (1 - k * 0.3)]);
      add(m('hgDisk', G.cylinder(1, 1, 1, 28)), W3.mat(col, { alpha: 0.22, blend: true, unlit: true }), [x, 0.02, z], [0, 0, 0], [r, 0.02, r]); cy(toon('#e5e7eb'), [x, 0, z], [0.08, 3, 0.08]); bx(W3.mat(col, { unlit: true }), [x + 0.6, 2.6, z], [1.2, 0.7, 0.05]); }
    bx(W3.mat('#111', { unlit: true }), [0, 0.3, -200], [80, 0.6, 3]); // the trench way out back
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) cy(toon('#475569'), [sx * 40, 0, -10 - i * 34], [0.4, 30, 0.4]);
    add(m('hgNet', G.plane(1, 1)), W3.mat('#94a3b8', { alpha: 0.08, blend: true, twoSide: true }), [-40, 15, -95], [0, 0, Math.PI / 2], [30, 1, 180]); add(m('hgNet', G.plane(1, 1)), W3.mat('#94a3b8', { alpha: 0.08, blend: true, twoSide: true }), [40, 15, -95], [0, 0, Math.PI / 2], [30, 1, 180]);
    npc({ g: 'boy', skin: 16, hair: 'waves', outfit: 'hoodie', color: 2 }, [12, 0, 4.5], -Math.PI * 0.8); // Lil Birdie
    o.T.tables = [[0, 1, -1]];
  }

  // ---------- the Spots button on a city's block ----------
  function menu(i) { const L = SPOTS[i]; if (!L || !root.THEATER) return; const A = root.CITY && root.CITY._A ? root.CITY._A() : null; const R = root.THEATER.ROOMS;
    if (!A) return; const pick = L.map(s => s[0][0] === '@' ? [s[1], s[2], () => s[3]()] : (r => r && [r[1], r[3], () => { root.CITY.close(); root.THEATER.enter(r[0]); }])(R.find(r => r[0] === s[0]))).filter(Boolean);
    A.dialog('<h3>📍 Spots in ' + (root.CITY.CITIES[i] || {}).name + '</h3>', pick.map(r => [r[0] + '<br><small style="font-weight:600;opacity:.75">' + r[1] + '</small>', 'btn', () => setTimeout(r[2], 40)]).concat([['‹ Back', 'btn ghost']])); }

  // HOUSE RULE (owner): every place, in every city, uses this same format: a purple tile (emoji over the name) under "📍 Places to go" on the right,
  // 🚏 Bus stop on the left, laid out like the Hang out page. To add a place, add it to SPOTS/TILE here. Never give one place its own custom button or spot.
  // the tiles on the city's screen (like the Hang out page back home): every place in this city, one tap to go in
  const TILE = { bw1: ['🎳', 'Bowling'], in3: ['🎬', 'Movies'], es1: ['🍗', 'Wings'], es2: ['🌃', 'Rooftop'], hg1: ['⛳', 'Hood Golf'], '@crib': ['🏡', 'Out of town crib'], '@weed2': ['🌴', 'Cannabis Co.'], '@chop': ['🔧', 'Chop shop'], '@body': ['🩹', 'Body shop'], '@bike': ['🏍️', 'Bikes'], '@drag': ['🏁', 'Drag strip'], '@race': ['🏇', 'Racetrack'], mr1: ['🍾', 'Make It Rain'], ring1: ['🥊', 'Boxing & MMA'], arena1: ['🏟️', 'Arena'], '@lt': ['🔫', 'Laser tag'], '@weed': ['🌿', 'Dispensary'], '@lounge': ['🚬', 'Cigar lounge'], '@realty': ['🔑', 'Real estate'], '@up_jw': ['💎', 'Jewelry'], '@up_bt': ['🧥', 'Boutique'], '@up_sk': ['👟', 'Sneakers'], '@up_sh': ['🕶️', 'Shades & Hats'], '@up_mo': ['🏎️', 'Exotic cars'], '@up_pe': ['🐅', 'Exotic pets'] };
  function tiles(i) { const L = SPOTS[i]; if (!L) return []; return L.map(s => { const t = TILE[s[0]] || ['📍', s[0]]; return { icon: t[0], label: t[1], go: s[0][0] === '@' ? () => s[3]() : () => { root.CITY.close(); root.THEATER.enter(s[0]); } }; }); }
  root.CITYSPOTS = { has: id => !!IDS[id], build, menu, tiles, SPOTS };
})(window);
