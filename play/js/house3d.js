/* Your house in 3D: when your spot is one of the houses, you're standing in a real room (back wall, both side walls, floor, ceiling)
   instead of in front of a painted picture. The size of the room goes with the house (crackhead spots are tight, the lord's places are huge).
   Decorate it: 10 kinds of furniture and finishes, 50 of each (500 in all), the second half of every kind takes Suspicious Bags.
   Every piece sits in its own spot in the room so nothing overlaps and nobody stands inside the furniture. */
(function (root) {
  'use strict';
  if (!root.WORLD || !root.G3) return;
  const { sphere, cylinder, torus, box, plane } = root.G3;
  const BG = root.BAGS;
  const COL = ['#7a1020', '#1d3a6a', '#2a2a2e', '#5a3a1a', '#3a5a2a', '#6a2a6a', '#c9a227', '#e5e7eb', '#0f5a5a', '#b45309', '#111827', '#9f1239'];
  const LUX = BG && BG.LUXE ? BG.LUXE : [['Gold', '#ffcc33', '#fff3c4'], ['Platinum', '#e5e4e2', '#eaf8ff']];
  // [key, tab name, styles]
  const KINDS = [
    ['d_couch', '🛋️ Couches', ['Plastic-covered couch', 'Leather sectional', 'Futon', 'Velvet loveseat', 'Big L-shaped sectional']],
    ['d_tv', '📺 TVs', ['Old box TV on a crate', 'Flat screen on the wall', 'Curved screen', 'Projector screen', 'Wall of TVs']],
    ['d_rug', '🟫 Rugs', ['Stained carpet square', 'Persian rug', 'Shag rug', 'Round rug', 'Logo rug']],
    ['d_art', '🖼️ Wall art', ['Framed poster', 'Canvas painting', 'Neon sign', 'Gold record wall', 'Big money print']],
    ['d_lamp', '💡 Lamps & lights', ['Bare bulb', 'Floor lamp', 'Lava lamp', 'LED strip', 'Chandelier']],
    ['d_plant', '🌿 Plants', ['Dead plant', 'Snake plant', 'Palm tree', 'Fake flowers', 'Money tree']],
    ['d_bar', '🍾 Bar & fridge', ['Cooler', 'Mini fridge', 'Home bar', 'Glass-door fridge', 'Champagne wall']],
    ['d_speaker', '🔊 Speakers', ['Boombox', 'Two tower speakers', 'Subwoofer stack', 'Party speaker', 'Concert stack']],
    ['d_wall', '🧱 Walls', ['Paint', 'Wood panels', 'Wallpaper', 'Brick', 'Marble']],
    ['d_floor', '🪵 Floors', ['Linoleum', 'Hardwood', 'Carpet', 'Tile', 'Marble']]];
  const ITEMS = {};
  for (const [k, , styles] of KINDS) { const L = ITEMS[k] = [];
    for (let i = 0; i < 50; i++) { const st = i % 5, bag = i >= 25 || k === 'd_tv', lx = bag ? LUX[(i * 3) % LUX.length] : null, c = bag ? lx[1] : COL[(i * 7 + st) % COL.length], c2 = bag ? lx[2] : COL[(i * 5 + 3) % COL.length];
      const nm = (bag ? lx[0] + ' ' : '') + styles[st].charAt(0).toLowerCase() + styles[st].slice(1) + (bag ? '' : ' · ' + ['red', 'blue', 'black', 'brown', 'green', 'purple', 'gold', 'white', 'teal', 'orange', 'midnight', 'wine'][(i * 7 + st) % COL.length]);
      L.push([k + i, nm.charAt(0).toUpperCase() + nm.slice(1), st, c, c2, bag ? 1 : 0, bag ? 0 : 900 + i * 260 + st * 150]);
      if (bag && BG) BG.add(k, k + i, k === 'd_tv' ? (st === 3 ? 6 : 1 + st) + Math.floor(i / 10) : 1 + Math.floor((i - 25) / 5)); } }
  // the really, really big one: a TV that takes up the whole back wall. Only fits the big houses (The plug and up). 100 Suspicious Bags.
  ITEMS.d_tv.push(['d_tvmega', '👑 MEGA wall TV (the whole wall)', 5, '#0b0b10', '#ffcc33', 1, 0]); if (BG) BG.add('d_tv', 'd_tvmega', 100);
  const BIG = { plug: 1, king: 1, lord: 1 };
  const byId = (k, id) => (ITEMS[k] || []).find(x => x[0] === id) || null;
  const price = (k, id) => { const x = byId(k, id); return x ? x[6] : 0; };
  // what the house looks like before you buy anything, by rung (poor spots come busted)
  const RUNG = { crack: { w: 13, d: 8.5, h: 6.5, wall: '#4a4438', floor: '#4a3a2a', busted: 2 }, corner: { w: 15, d: 9, h: 7, wall: '#6a5e4a', floor: '#5a4a38', busted: 1 }, dope: { w: 17, d: 9.5, h: 7.5, wall: '#5e5040', floor: '#3a2a1e', busted: 0 },
    supplier: { w: 19, d: 10, h: 8, wall: '#4a4a44', floor: '#2a2a2e' }, plug: { w: 21, d: 11, h: 9, wall: '#2a3a4a', floor: '#d8d4c8' }, king: { w: 24, d: 12, h: 10, wall: '#3a2a10', floor: '#e8e2d0' }, lord: { w: 26, d: 13, h: 11, wall: '#1a2a3a', floor: '#f0ece0' } };

  let SCR = null, SKY = null, WALLS = null, MOV = [];
  function build(W3, scene, place, dec) {
    SCR = null; MOV = []; scene.house3d = true; // the street acts (cars, chases, walkers) stay off: this is a real room
    const m = W3.m, R = RUNG[place.home] || RUNG.dope, toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.4, shin: 40, outline: 0.01 }, o || {}));
    // take out the round painted wall and the painted floor: this is a real room now
    const got = key => { try { return m(key); } catch (e) { return null; } }, drop = [got('wallsP'), got('walls'), got('plane40')].filter(Boolean); scene.kids = scene.kids.filter(k => !(k.mesh && drop.includes(k.mesh)));
    const n = (mesh, mat, p, r, s) => { const x = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); scene.kids.push(x); return x; }, bx = (mat, p, s, r) => n(m('box', box(1, 1, 1)), mat, p, r, s), cy = (mat, p, s, r) => n(m('cylC20', (() => { const g = cylinder(1, 1, 1, 20); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s);
    const hi = +(String(place.id).match(/(\d+)$/) || [0, 0])[1], grow = 1 + 0.22 * Math.min(17, hi) / 17; // inside a rung, the pricier the house, the bigger the room
    const W = Math.round(R.w * grow * 10) / 10, D = Math.round(R.d * grow * 10) / 10, H = R.h, back = -D - 1, rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(String(place.id).length * 977 + 7);
    // walls and floor
    const wI = byId('d_wall', dec.d_wall), fI = byId('d_floor', dec.d_floor);
    const wallTex = W3.canvasTex('h3w_' + (wI ? wI[0] : place.home) + (R.busted || 0), 512, 256, (x, w, h) => { const st = wI ? wI[2] : 0, c = wI ? wI[3] : R.wall, c2 = wI ? wI[4] : '#000';
      x.fillStyle = c; x.fillRect(0, 0, w, h);
      if (st === 1) for (let i = 0; i < w; i += 22) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i, 0, 3, h); }
      if (st === 2) for (let i = 0; i < w; i += 32) for (let j = 0; j < h; j += 32) { x.fillStyle = c2; x.globalAlpha = 0.35; x.beginPath(); x.arc(i + 16, j + 16, 6, 0, 7); x.fill(); x.globalAlpha = 1; }
      if (st === 3) for (let j = 0; j < h; j += 16) for (let i = (j / 16) % 2 * 24; i < w; i += 48) { x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(i, j, 46, 2); x.fillRect(i, j, 2, 16); }
      if (st === 4) for (let i = 0; i < 40; i++) { x.strokeStyle = i % 4 ? 'rgba(255,255,255,.18)' : c2; x.lineWidth = 1.5; x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - 0.5) * 120; py += (Math.random() - 0.5) * 80; x.lineTo(px, py); } x.stroke(); }
      if (!wI && R.busted) { for (let i = 0; i < 10 * R.busted; i++) { x.fillStyle = 'rgba(40,30,15,' + (0.15 + Math.random() * 0.25) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 6 + Math.random() * 30, 0, 0, 7); x.fill(); } x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (Math.random() - 0.5) * 40; py += Math.random() * 30; x.lineTo(px, py); } x.stroke(); } }
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, h - 14, w, 14); }); // the baseboard
    const floorTex = W3.canvasTex('h3f_' + (fI ? fI[0] : place.home), 512, 512, (x, w, h) => { const st = fI ? fI[2] : place.home === 'crack' || place.home === 'corner' ? 0 : place.home === 'plug' || place.home === 'king' || place.home === 'lord' ? 4 : 1, c = fI ? fI[3] : R.floor;
      x.fillStyle = c; x.fillRect(0, 0, w, h);
      if (st === 0) for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.08)'; x.fillRect(i * 64, j * 64, 64, 64); }
      if (st === 1) for (let j = 0; j < h; j += 32) { x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(0, j, w, 2); for (let k = 0; k < 3; k++) x.fillRect(((j * 7 + k * 170) % w), j, 2, 32); }
      if (st === 2) for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.12 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      if (st === 3) for (let i = 0; i < w; i += 64) for (let j = 0; j < h; j += 64) { x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.strokeRect(i, j, 64, 64); }
      if (st === 4) for (let i = 0; i < 60; i++) { x.strokeStyle = i % 5 ? 'rgba(120,120,120,.25)' : 'rgba(201,162,39,.5)'; x.lineWidth = 1.5; x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - 0.5) * 140; py += (Math.random() - 0.5) * 140; x.lineTo(px, py); } x.stroke(); }
      if (!fI && R.busted) for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(30,20,10,.35)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 30, 6 + Math.random() * 20, 0, 0, 7); x.fill(); } });
    n(m('h3floor', plane(1, 1)), W3.mat([1, 1, 1], { tex: floorTex, spec: fI && fI[2] === 4 ? 1.2 : 0.2, shin: 60 }), [0, 0.005, (back + 8.2) / 2], [0, 0, 0], [W, 1, 8.2 - back]);
    const wm = W3.mat([1, 1, 1], { tex: wallTex, spec: 0.05 });
    WALLS = { back: [bx(wm, [0, H / 2, back], [W, H, 0.3])], left: [bx(wm, [-W / 2, H / 2, back / 2 + 4], [0.3, H, -back + 8])], right: [bx(wm, [W / 2, H / 2, back / 2 + 4], [0.3, H, -back + 8])], c: [0, 0, (back + 8.2) / 2] }; bx(wm, [0, 0.6, 8.2], [W, 1.2, 0.3]); // the front wall is cut down low (a doll-house view): you see over it into the room
    for (const sx of [-1, 1]) WALLS[sx < 0 ? 'left' : 'right'].push(bx(toon('#1a1a1e', { spec: 0.2 }), [sx * W / 2, H + 0.08, back / 2 + 4], [0.45, 0.16, -back + 8])); WALLS.back.push(bx(toon('#1a1a1e', { spec: 0.2 }), [0, H + 0.08, back], [W + 0.4, 0.16, 0.45])); // wall tops
    // a window on the back wall (boarded up in the busted spots), a door on the left wall
    { const wx = W * 0.3; bx(toon('#1a1a1e'), [wx, H * 0.55, back + 0.17], [3.2, 2.2, 0.05]); bx(W3.mat(R.busted ? '#2a2620' : '#2a3a6a', { unlit: true }), [wx, H * 0.55, back + 0.19], [2.9, 1.9, 0.02]);
      if (R.busted) for (let i = 0; i < 3; i++) bx(toon('#7a5a3a'), [wx, H * 0.55 - 0.6 + i * 0.6, back + 0.25], [3.4, 0.35, 0.06], [0, 0, (rnd() - 0.5) * 0.3]);
      else for (const s2 of [-1, 1]) bx(toon('#e5e7eb'), [wx + s2 * 1.55, H * 0.55, back + 0.22], [0.1, 2.3, 0.08]); }
    bx(toon('#5a3a1a'), [-W / 2 + 0.17, 2.1, 5.5], [0.06, 4.2, 2]); cy(toon('#c9a227', { spec: 2 }), [-W / 2 + 0.25, 2.1, 4.8], [0.08, 0.1, 0.08], [0, 0, Math.PI / 2]);
    // ---------- the furniture (each one in its own spot) ----------
    const it = k => byId(k, dec[k]);
    let K0 = scene.kids.length; const POS = dec._pos || {}, mv = (key, k0) => { const ks = scene.kids.splice(k0); if (!ks.length) return; let cx = 0, cz = 0; for (const q of ks) { cx += q.pos ? q.pos[0] : 0; cz += q.pos ? q.pos[2] : 0; } cx /= ks.length; cz /= ks.length; const o = POS[key] || [0, 0], g = W3.group([o[0], 0, o[1]], [0, 0, 0], ks); scene.kids.push(g); MOV.push({ k: key, c: [cx, 1, cz], g, lim: [-W / 2 + 0.8, W / 2 - 0.8, back + 0.8, 7.6] }); }; // you can drag any of these around the room
    // couch: along the left wall, facing into the room
    { const c = it('d_couch'), st = c ? c[2] : R.busted ? 2 : 0, col = c ? c[3] : R.busted ? '#5a4a3a' : '#4a2a1e', col2 = c ? c[4] : '#2a2a2a', g = W3.group([-W / 2 + 1.3, 0, -3.4], [0, Math.PI / 2, 0]), k = (mt, p, s2, r) => g.kids.push(W3.node(m('box', box(1, 1, 1)), mt, p, r || [0, 0, 0], s2));
      const M = toon(col, { spec: st === 1 ? 1.6 : 0.3, shin: st === 1 ? 120 : 20 }), len = st === 4 ? 6 : st === 3 ? 3 : 4.2;
      if (st === 2) { k(toon('#2a2a2e'), [0, 0.3, 0], [len, 0.15, 1.6]); k(M, [0, 0.55, 0], [len, 0.35, 1.6]); k(M, [0, 1.1, -0.65], [len, 0.9, 0.3], [-0.15, 0, 0]); }
      else { k(M, [0, 0.55, 0], [len, 0.55, 1.6]); k(M, [0, 1.3, -0.65], [len, 1.1, 0.35]); for (const s2 of [-1, 1]) k(M, [s2 * (len / 2 - 0.2), 0.95, 0], [0.4, 0.6, 1.6]); for (let i = 0; i < Math.round(len / 1.4); i++) k(toon(col2, { spec: 0.3 }), [-len / 2 + 0.75 + i * 1.4, 0.88, -0.05], [1.25, 0.12, 1.3]); }
      if (st === 0) k(W3.mat('#e8f4ff', { alpha: 0.25, blend: true, spec: 2.5, shin: 200 }), [0, 0.95, 0], [len + 0.08, 1.0, 1.66]); // the plastic cover
      if (st === 4) { const g2 = W3.group([-W / 2 + 4.4, 0, -6.9], [0, 0, 0]); g2.kids.push(W3.node(m('box', box(1, 1, 1)), M, [0, 0.55, 0], [3.2, 0.55, 1.6])); g2.kids.push(W3.node(m('box', box(1, 1, 1)), M, [0, 1.3, -0.65], [3.2, 1.1, 0.35])); scene.kids.push(g2); }
      scene.kids.push(g); }
    mv('d_couch', K0);
    // TV: on the back wall, left of the middle (you stand in the middle)
    { const t = it('d_tv'), st = t ? t[2] : R.busted ? 0 : 1, frame = toon(t ? t[3] : '#111', { spec: 1.4, shin: 120 }), scr = W3.mat(['#1e3a8a', '#0f172a', '#312e81', '#e5e7eb', '#1e3a8a'][st], { unlit: true }), x = -W * 0.26;
      if (st === 0) { bx(toon('#7a5a3a'), [x, 0.6, back + 1.2], [1.6, 1.2, 1.2]); bx(frame, [x, 1.95, back + 1.2], [1.8, 1.5, 1.4]); bx(W3.mat('#3a4a5a', { unlit: true }), [x, 1.95, back + 1.92], [1.4, 1.1, 0.02]); SCR = { c: [x, 1.95, back + 1.94], w: 1.4, h: 1.1 }; }
      else if (st === 4) { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { bx(frame, [x - 2.2 + i * 2.2, 2.4 + j * 1.35, back + 0.22], [2.1, 1.25, 0.1]); bx(W3.mat(['#1e3a8a', '#7c2d12', '#14532d'][(i + j) % 3], { unlit: true }), [x - 2.2 + i * 2.2, 2.4 + j * 1.35, back + 0.28], [1.95, 1.1, 0.02]); } }
      else if (st === 3) { // the projector: a big bright picture on the wall and a beam you can see from the ceiling
        const sw = Math.min(W - 3, 9), sh = sw * 0.56; bx(W3.mat('#ffffff', { unlit: true }), [0, H * 0.55, back + 0.2], [sw, sh, 0.03]); bx(toon('#111', { spec: 1.6 }), [0, H - 0.45, 1.5], [0.9, 0.45, 1.1]);
        const dz = 1.5 - (back + 0.2), beam = W3.mat('#fffbe6', { alpha: 0.13, blend: true, unlit: true }); n(m('h3beam', cylinder(1, 0.05, 1, 4)), beam, [0, (H - 0.45 + H * 0.55) / 2, (1.5 + back + 0.2) / 2], [Math.PI / 2 - Math.atan2(H - 0.45 - H * 0.55, dz), Math.PI / 4, 0], [sw * 0.6, Math.hypot(dz, H - 0.45 - H * 0.55), sh * 0.6]);
        n(m('sph', sphere(10)), W3.mat('#fffbe6', { unlit: true }), [0, H - 0.45, 0.93], [0, 0, 0], [0.18, 0.18, 0.05]); SCR = { c: [0, H * 0.55, back + 0.24], w: sw, h: sh }; }
      else if (st === 5 && BIG[place.home]) { const sw = W - 2.4, sh = Math.min(H - 1.6, sw * 0.56); bx(frame, [0, 0.8 + sh / 2, back + 0.22], [sw + 0.3, sh + 0.3, 0.14]); bx(W3.mat('#1e3a8a', { unlit: true }), [0, 0.8 + sh / 2, back + 0.3], [sw, sh, 0.02]); for (let i = 0; i < 40; i++) n(m('sph6', sphere(6)), W3.mat('#ffcc33', { unlit: true }), [-sw / 2 - 0.15 + (i % 20) * (sw + 0.3) / 19, i < 20 ? 0.65 : 0.95 + sh, back + 0.32], [0, 0, 0], [0.08, 0.08, 0.04]); SCR = { c: [0, 0.8 + sh / 2, back + 0.32], w: sw, h: sh }; }
      else { const w2 = st === 2 ? 4.2 : 3.4; bx(frame, [x, 2.9, back + 0.22], [w2, w2 * 0.56, 0.12]); bx(scr, [x, 2.9, back + 0.29], [w2 * 0.94, w2 * 0.5, 0.02]); bx(toon('#2a2a2a'), [x, 0.4, back + 0.6], [w2 * 0.9, 0.8, 0.8]); SCR = { c: [x, 2.9, back + 0.31], w: w2 * 0.94, h: w2 * 0.5 }; } }
    K0 = scene.kids.length;
    // rug: under the middle
    { const r = it('d_rug'); if (r || !R.busted) { const st = r ? r[2] : 0, c = r ? r[3] : '#7a1020', c2 = r ? r[4] : '#c9a227';
      const tex = W3.canvasTex('h3rug_' + (r ? r[0] : 'def'), 256, 256, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.strokeStyle = c2; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28);
        if (st === 1) { x.lineWidth = 4; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(w / 2, h / 2, 30 + i * 20, 20 + i * 16, 0, 0, 7); x.stroke(); } }
        if (st === 2) for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.15 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1, 3); }
        if (st === 4) { x.fillStyle = c2; x.font = '900 64px Impact, sans-serif'; x.textAlign = 'center'; x.fillText('$', w / 2, h / 2 + 22); }
        if (st === 0) for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 12 + Math.random() * 20, 8 + Math.random() * 12, 0, 0, 7); x.fill(); } });
      if (st === 3) n(m('cyl', cylinder(1, 1, 1, 40)), W3.mat([1, 1, 1], { tex, spec: 0.1 }), [0, 0.015, -0.3], [0, 0, 0], [5.8, 0.02, 5.8]);
      else n(m('h3rugP', plane(1, 1)), W3.mat([1, 1, 1], { tex, spec: 0.1 }), [0, 0.015, -0.3], [0, 0, 0], [12, 1, 8.4]); } }
    mv('d_rug', K0);
    // wall art: on the back wall, right of the middle
    const wallTaken = (() => { const t = it('d_tv'); return t && (t[2] === 3 || (t[2] === 5 && BIG[place.home])); })();
    { const a = it('d_art'); const st = wallTaken ? -1 : a ? a[2] : R.busted ? -1 : 0, x = W * 0.3, y = H * 0.55 + (W > 16 ? 0 : 0), c = a ? a[3] : '#c9a227', c2 = a ? a[4] : '#111';
      if (st >= 0 && W > 14) { const ax = -W * 0.02 + W * 0.0, px = W > 18 ? x + 0 : x; // the window is there on small walls, so art goes up higher
        const tex = W3.canvasTex('h3art_' + (a ? a[0] : 'def'), 256, 192, (g, w, h) => { g.fillStyle = st === 2 ? '#05050a' : st === 4 ? '#1f3a1a' : '#e9e2cf'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
          if (st === 0) { g.fillStyle = c; g.fillRect(20, 20, w - 40, h - 40); g.fillStyle = '#fff'; g.font = '900 30px Impact, sans-serif'; g.fillText('HOOD LEGENDS', w / 2, h / 2 + 10); }
          if (st === 1) for (let i = 0; i < 60; i++) { g.fillStyle = ['#e11d48', '#2563eb', '#facc15', c][i % 4]; g.globalAlpha = 0.5; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 8 + Math.random() * 20, 0, 7); g.fill(); g.globalAlpha = 1; }
          if (st === 2) { g.shadowColor = c; g.shadowBlur = 18; g.fillStyle = c; g.font = '900 44px system-ui'; g.fillText('TRAP LIFE', w / 2, h / 2 + 14); g.shadowBlur = 0; }
          if (st === 3) for (let i = 0; i < 3; i++) { g.fillStyle = '#111'; g.fillRect(14 + i * 80, 30, 70, 120); g.fillStyle = c; g.beginPath(); g.arc(49 + i * 80, 80, 26, 0, 7); g.fill(); }
          if (st === 4) { g.fillStyle = c; g.font = '900 120px Impact, sans-serif'; g.fillText('$', w / 2, h / 2 + 42); } });
        bx(toon(c2 === '#111' ? '#2a1a0a' : c2, { spec: 1.6 }), [px, H * 0.78, back + 0.2], [3.4, 2.5, 0.08]); bx(W3.mat([1, 1, 1], { tex, unlit: st === 2 }), [px, H * 0.78, back + 0.25], [3.1, 2.2, 0.02]); } }
    K0 = scene.kids.length;
    // lamp: the back left corner
    if (dec.d_lamp !== 'off') { const l = it('d_lamp'), st = l ? l[2] : 0, c = l ? l[3] : '#fff2c0', x = -W / 2 + 1.2, z = back + 1.2;
      if (st === 0) { cy(toon('#111'), [0, H - 0.6, -0.5], [0.03, 1.2, 0.03]); n(m('sph', sphere(10)), W3.mat('#fff2c0', { unlit: true }), [0, H - 1.25, -0.5], [0, 0, 0], [0.18, 0.22, 0.18]); }
      else if (st === 1) { cy(toon('#2a2d33'), [x, 0.03, z], [0.45, 0.06, 0.45]); cy(toon('#2a2d33'), [x, 2, z], [0.05, 4, 0.05]); cy(W3.mat(c, { unlit: true }), [x, 4.1, z], [0.5, 0.6, 0.5]); }
      else if (st === 2) { bx(toon('#2a2a2e'), [x, 0.6, z], [0.9, 1.2, 0.9]); cy(W3.mat(c, { alpha: 0.8, blend: true, unlit: true }), [x, 1.75, z], [0.25, 1.1, 0.25]); }
      else if (st === 3) { bx(W3.mat(c, { unlit: true }), [0, H - 0.2, back + 0.22], [W - 0.5, 0.08, 0.06]); bx(W3.mat(c, { unlit: true }), [-W / 2 + 0.22, H - 0.2, back / 2 + 4], [0.06, 0.08, -back + 7]); bx(W3.mat(c, { unlit: true }), [W / 2 - 0.22, H - 0.2, back / 2 + 4], [0.06, 0.08, -back + 7]); }
      else { cy(toon('#c9a227', { spec: 2.4 }), [0, H - 0.7, -1], [0.05, 1.4, 0.05]); n(m('h3ch', torus(1, 0.06, 24, 6)), toon('#c9a227', { spec: 2.4 }), [0, H - 1.5, -1], [0, 0, 0], [1.2, 1.2, 1.2]); for (let i = 0; i < 16; i++) { const a2 = i / 16 * 6.283; n(m('sph6', sphere(6)), W3.mat(c, { unlit: true }), [Math.sin(a2) * 1.2, H - 1.75, -1 + Math.cos(a2) * 1.2], [0, 0, 0], [0.12, 0.3, 0.12]); } } }
    mv('d_lamp', K0);
    K0 = scene.kids.length;
    // plant: the back right corner
    { const p = it('d_plant'), st = p ? p[2] : R.busted ? 0 : 1, c = p ? p[3] : '#2f5a1a', x = W / 2 - 1.2, z = back + 1.2;
      cy(toon(p && p[5] ? p[4] : '#7a3a1a', { spec: p && p[5] ? 2.4 : 0.3 }), [x, 0.45, z], [0.5, 0.9, 0.5]);
      if (st === 0) for (let i = 0; i < 5; i++) bx(toon('#6b5a2a'), [x + (rnd() - 0.5) * 0.4, 1.3, z], [0.05, 0.9, 0.05], [0, 0, (rnd() - 0.5) * 1.2]);
      else if (st === 1) for (let i = 0; i < 7; i++) bx(toon(c), [x + (i - 3) * 0.12, 1.6, z + (i % 2) * 0.1], [0.12, 1.5 + (i % 3) * 0.3, 0.04], [0, 0, (i - 3) * 0.08]);
      else if (st === 2) { cy(toon('#7a5a3a'), [x, 2.2, z], [0.12, 3, 0.12]); for (let i = 0; i < 6; i++) n(m('sph', sphere(8)), toon(c), [x + Math.sin(i) * 0.8, 3.8, z + Math.cos(i) * 0.8], [0, i, 0.5], [0.9, 0.1, 0.3]); }
      else if (st === 3) for (let i = 0; i < 6; i++) n(m('sph', sphere(8)), toon(['#e11d48', '#f472b6', '#facc15', c][i % 4]), [x + (rnd() - 0.5) * 0.6, 1.4 + rnd() * 0.5, z + (rnd() - 0.5) * 0.6], [0, 0, 0], [0.18, 0.18, 0.18]);
      else { cy(toon('#5a3a1a'), [x, 1.6, z], [0.1, 1.8, 0.1]); for (let i = 0; i < 14; i++) bx(toon('#16a34a'), [x + (rnd() - 0.5) * 1.2, 2.2 + rnd() * 1.2, z + (rnd() - 0.5) * 1.2], [0.3, 0.02, 0.15], [rnd(), rnd() * 3, 0]); } }
    mv('d_plant', K0);
    K0 = scene.kids.length;
    // bar / fridge: along the right wall
    { const b = it('d_bar'), st = b ? b[2] : R.busted ? 0 : 1, c = b ? b[3] : '#e5e7eb', x = W / 2 - 1.0, z = -4.6;
      if (st === 0) { bx(toon(c === '#e5e7eb' ? '#1d4ed8' : c), [x, 0.45, z], [1.4, 0.9, 1.0]); bx(toon('#f8fafc'), [x, 0.95, z], [1.45, 0.1, 1.05]); }
      else if (st === 1) { bx(toon(c, { spec: 1.2 }), [x, 0.8, z], [1.1, 1.6, 1.1]); }
      else if (st === 2) { bx(toon('#3a2010', { spec: 0.8 }), [x - 0.2, 0.9, z], [1.0, 1.8, 3.6]); bx(toon(c, { spec: 2, shin: 160 }), [x - 0.2, 1.85, z], [1.1, 0.08, 3.7]); for (let i = 0; i < 6; i++) cy(toon(['#14532d', '#7c2d12', '#c9a227'][i % 3], { spec: 2, alpha: 0.9 }), [x + 0.55, 2.4, z - 1.5 + i * 0.6], [0.1, 0.5, 0.1]); }
      else if (st === 3) { bx(toon('#9ca3af', { spec: 1.6 }), [x, 1.6, z], [1.3, 3.2, 1.3]); bx(W3.mat('#cfe8ff', { alpha: 0.5, blend: true, spec: 2.5 }), [x - 0.66, 1.6, z], [0.02, 2.9, 1.1]); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) cy(toon(['#e11d48', '#16a34a', '#facc15', '#2563eb'][(i + j) % 4]), [x - 0.3, 0.5 + j * 0.75, z - 0.4 + i * 0.27], [0.08, 0.3, 0.08]); }
      else { bx(toon('#111', { spec: 1.2 }), [W / 2 - 0.3, 2.6, z], [0.4, 4.4, 4.4]); for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) cy(toon(c, { spec: 3, shin: 220 }), [W / 2 - 0.55, 0.8 + j * 0.85, z - 1.8 + i * 0.72], [0.09, 0.45, 0.09]); } }
    mv('d_bar', K0);
    K0 = scene.kids.length;
    // speakers: both sides of the TV
    { const s = it('d_speaker'); if (s || !R.busted) { const st = s ? s[2] : 1, c = s ? s[3] : '#111', x0 = wallTaken ? 0 : -W * 0.26, k = (x, hgt, w2) => { bx(toon(c, { spec: 0.8 }), [x, hgt / 2, back + 0.8], [w2, hgt, 0.9]); cy(toon('#333'), [x, hgt * 0.62, back + 1.27], [w2 * 0.32, 0.05, w2 * 0.32], [Math.PI / 2, 0, 0]); };
      if (st === 0) { bx(toon(c), [x0 + 2.4, 0.4, back + 1.4], [1.2, 0.6, 0.4]); }
      else if (st === 1) for (const sx of [-1, 1]) k(x0 + sx * (wallTaken ? W / 2 - 1.6 : 2.6), 2.4, 0.8);
      else if (st === 2) for (const sx of [-1, 1]) { k(x0 + sx * 2.7, 1.2, 1.2); k(x0 + sx * 2.7, 1.2, 1.2); bx(toon(c), [x0 + sx * 2.7, 1.8, back + 0.8], [1.2, 1.2, 0.9]); }
      else if (st === 3) k(x0 + 2.7, 1.8, 1.1);
      else for (const sx of [-1, 1]) for (let j = 0; j < 3; j++) bx(toon(c, { spec: 0.8 }), [x0 + sx * 2.8, 0.7 + j * 1.35, back + 0.8], [1.4, 1.3, 1.0]); } }
    mv('d_speaker', K0);
    // busted spots: trash on the floor, a bucket under the leak
    // ---------- the outside: your room is one corner of the house. The rest of the house is closed up beside it (you can't see in),
    //            and the street runs down the other side: the block, the corner store, the cars, the people. All of it at night. ----------
    { const k = place.home, seed = [...String(place.id)].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7), pr = (i) => ((seed * (i + 3) * 2654435761 + i * 977) >>> 0) / 4294967296;
      const z0 = back - 0.3, z1 = 8.35, xw = W / 2 + 0.15, Hh = H, rich = k === 'plug' || k === 'king' || k === 'lord', poor = k === 'crack' || k === 'corner';
      const T = (c, o) => toon(c, Object.assign({ spec: 0.15 }, o || {})), G2 = (x, y, z, ry) => { const g = W3.group([x, y, z], [0, ry || 0, 0]); scene.kids.push(g); return g; }, K = (g, mt, p, s2, r) => g.kids.push(W3.node(m('box', box(1, 1, 1)), mt, p, r || [0, 0, 0], s2));
      // brick for the outside of the house
      const brickTex = (key, base) => W3.canvasTex(key, 256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 16) for (let i = (j / 16) % 2 * 16; i < w; i += 32) { x.fillStyle = 'rgba(0,0,0,' + (0.1 + Math.random() * 0.15) + ')'; x.fillRect(i, j, 31, 2); x.fillRect(i, j, 2, 16); x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.05 + ')'; x.fillRect(i + 2, j + 2, 28, 12); }
        if (poor || k === 'dope') { const tags = ['EASTSIDE', 'RIP LIL MIKE', 'OPP BLOCK', '4 LIFE', 'NO SNITCHIN', 'TRAP', 'BLOCK BOYZ']; for (let i = 0; i < 3; i++) { x.save(); x.translate(20 + Math.random() * 150, 60 + Math.random() * 170); x.rotate((Math.random() - 0.5) * 0.4); x.font = '900 ' + (22 + Math.random() * 16) + 'px Impact, sans-serif'; x.fillStyle = ['#22c55e', '#e11d48', '#3b82f6', '#facc15', '#f8fafc'][Math.floor(Math.random() * 5)]; x.fillText(tags[Math.floor(Math.random() * tags.length)], 0, 0); x.restore(); } } });
      const bc = { crack: '#5e4a3e', corner: '#6e4a3a', dope: '#7a3e2e', supplier: '#5a4a42', plug: '#6a5a4a', king: '#3a3632', lord: '#3a3a3e' }[k], brick = W3.mat([1, 1, 1], { tex: brickTex('h3brick_' + k, bc), spec: 0.05 });
      // the skin on the outside of your room's walls
      WALLS.back.push(bx(brick, [0, Hh / 2, z0 - 0.2], [W + 1.0, Hh + 0.3, 0.3])); WALLS.right.push(bx(brick, [xw + 0.2, Hh / 2, (z0 + z1) / 2], [0.3, Hh + 0.3, z1 - z0 + 0.6]));
      // the rest of the house to the left: closed up, roof on, dark windows (you can't tell what's in there)
      const HW = W * (rich ? 1.6 : 1.0), HX = -W / 2 - 0.15 - HW / 2, HH = Hh + (rich ? 3 : 0);
      bx(brick, [HX, HH / 2, (z0 + z1) / 2], [HW, HH, z1 - z0 + 0.6]); bx(T(rich ? '#2a2420' : '#2e2b28'), [HX, HH + 0.2, (z0 + z1) / 2], [HW + 0.6, 0.4, z1 - z0 + 1.2]);
      for (let f = 0; f < (rich ? 2 : 1); f++) for (let i = 0; i < Math.max(2, Math.round(HW / 4)); i++) { const wx = HX - HW / 2 + 2 + i * ((HW - 4) / Math.max(1, Math.round(HW / 4) - 1)), wy = 2.6 + f * 4, boarded = poor && pr(i + f * 9) < 0.6;
        bx(T('#111'), [wx, wy, z1 + 0.33], [1.8, 2.0, 0.05]); bx(boarded ? T('#7a5a3a') : W3.mat(pr(i + 30) < 0.3 ? '#ffd28a' : '#1a1d28', { unlit: true }), [wx, wy, z1 + 0.36], [1.6, 1.8, 0.03]);
        if (boarded) for (let j = 0; j < 2; j++) bx(T('#5a3a1a'), [wx, wy - 0.4 + j * 0.8, z1 + 0.4], [2.0, 0.25, 0.04], [0, 0, (pr(i + j) - 0.5) * 0.4]);
        if (!poor && !boarded) for (let j = 0; j < 4; j++) bx(T('#3d4148', { spec: 0.6 }), [wx - 0.6 + j * 0.4, wy, z1 + 0.42], [0.05, 1.9, 0.05]); } // bars on the windows
      // the porch / stoop and the front door of the house
      bx(T('#8a8a86'), [HX + HW / 2 - 2.5, 0.3, z1 + 1.4], [3.4, 0.6, 2]); bx(T(poor ? '#4a3a2a' : '#1a1a1a', { spec: 0.6 }), [HX + HW / 2 - 2.5, 1.8, z1 + 0.34], [1.4, 2.6, 0.08]); if (!poor) bx(T('#3d4148', { spec: 0.8 }), [HX + HW / 2 - 2.5, 1.8, z1 + 0.42], [1.5, 2.7, 0.04]); // security door
      if (!poor) { bx(T('#111'), [xw + 0.4, Hh - 0.6, z1 + 0.2], [0.3, 0.25, 0.35]); n(m('sph', sphere(6)), W3.mat('#ff2020', { unlit: true }), [xw + 0.58, Hh - 0.6, z1 + 0.32], [0, 0, 0], [0.05, 0.05, 0.05]); } // camera on the corner
      // the ground: cracked sidewalk all around, the street down the right side
      const side = W3.canvasTex('h3side', 256, 256, (x, w, h) => { x.fillStyle = '#7a7a76'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 64) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } x.strokeStyle = 'rgba(20,20,20,.5)'; for (let i = 0; i < 10; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (Math.random() - 0.5) * 50; py += (Math.random() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); } });
      n(m('h3yard', plane(1, 1)), W3.mat([1, 1, 1], { tex: side, spec: 0.05 }), [0, -0.02, 0], [0, 0, 0], [170, 1, 170]);
      const RX = xw + 9; n(m('h3road', plane(1, 1)), W3.mat('#232427', { spec: 0.1 }), [RX, -0.01, 0], [0, 0, 0], [10, 1, 170]); for (let i = -8; i <= 8; i++) bx(W3.mat('#cdb43a', { unlit: true }), [RX, 0.004, i * 9], [0.22, 0.01, 3]); bx(T('#8a8a86'), [xw + 3.9, 0.1, 0], [0.4, 0.2, 170]); bx(T('#8a8a86'), [RX + 5.1, 0.1, 0], [0.4, 0.2, 170]);
      for (let i = 0; i < 8; i++) n(m('sph', sphere(6)), T(['#e11d48', '#f8fafc', '#facc15', '#4a3a2a'][i % 4]), [xw + 1 + pr(i) * 2.5, 0.06, z0 + pr(i + 20) * (z1 - z0 + 8)], [0, 0, 0], [0.2, 0.06, 0.15]); // trash in the gutter
      // across the street: the corner store with the bars, the liquor store, the buildings
      const shop = (x, z, w2, sign, col) => { const g = G2(x, 0, z, -Math.PI / 2); K(g, brick, [0, 3, 0], [w2, 6, 4]); K(g, W3.mat(col, { unlit: true }), [0, 4.9, 2.03], [w2 * 0.8, 1.0, 0.06]); K(g, W3.mat('#fff2c0', { unlit: true }), [0, 1.6, 2.03], [w2 * 0.6, 2, 0.04]); for (let i = 0; i < 9; i++) K(g, T('#2a2d33', { spec: 0.6 }), [-w2 * 0.3 + i * (w2 * 0.6 / 8), 1.6, 2.08], [0.05, 2.1, 0.05]);
        const st = W3.canvasTex('h3sign_' + sign, 256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 36px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(sign, w / 2, 46); }); K(g, W3.mat([1, 1, 1], { tex: st, unlit: true }), [0, 4.9, 2.08], [w2 * 0.78, 0.95, 0.02]); };
      shop(RX + 8.5, z0 + 2, 8, ['FOOD MART', 'LIQUORS', 'CORNER STORE', 'CHECKS CASHED'][Math.floor(pr(4) * 4)], '#b8102e'); shop(RX + 8.5, z0 + 11, 7, ['CARRY OUT', 'WINGS & FISH', 'HAIR BRAIDING', 'PAWN'][Math.floor(pr(5) * 4)], '#1d4ed8');
      if (poor) shop(RX + 8.5, z0 - 7, 7, 'CLOSED', '#3a3a3a');
      // streetlight (half of them busted), hydrant, shoes on the line
      cy(T('#2a2d33'), [xw + 3.5, 4, z0 + 1], [0.14, 8, 0.14]); bx(T('#2a2d33'), [xw + 4.6, 7.9, z0 + 1], [2.2, 0.14, 0.14]); const lit = pr(6) < (poor ? 0.4 : 0.85); bx(W3.mat(lit ? '#ffd28a' : '#333', { unlit: true }), [xw + 5.5, 7.8, z0 + 1], [0.6, 0.1, 0.35]);
      if (lit) n(m('h3cone', cylinder(1, 0.05, 1, 12)), W3.mat('#ffe8b0', { alpha: 0.08, blend: true, unlit: true }), [xw + 5.5, 3.9, z0 + 1], [0, 0, 0], [2.4, 7.8, 2.4]);
      cy(T('#c81e1e', { spec: 0.6 }), [xw + 2.8, 0.45, z0 + 3], [0.25, 0.9, 0.25]); if (poor) for (let i = 0; i < 2; i++) bx(T('#f8fafc'), [RX - 1 + i * 0.4, 6.6, z1 + 4], [0.25, 0.5, 0.15]);
      // cars at the curb (a hoopty on the poor blocks, something nice on the rich ones), a shopping cart, a mattress
      if (root.CARS) for (let i = 0; i < (rich ? 3 : 2); i++) try { let cfg = root.CARS.randomCar(seed + i * 11); const c = root.CARS.build(W3, cfg); const g = G2(RX - 2.4, 0, z0 + 1 + i * 7, i % 2 ? 0 : Math.PI); g.kids.push(c); } catch (e) {}
      if (poor) { bx(T('#a8a8a8', { alpha: 0.7, blend: true }), [xw + 2, 0.6, z1 + 4], [1, 0.9, 0.7]); bx(T('#d8cfb8'), [-W / 2 - 3, 0.15, z1 + 4.5], [3, 0.3, 2], [0, 0.4, 0]); }
      // the people on the block: a couple standing out front, posted up (shadows at night, so it's anybody)
      const pr2 = i => (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(seed + i * 977 + 13); for (let i = 0; i < (rich ? 4 : 3); i++) { const px = rich ? (i < 2 ? HX + HW / 2 - 3.6 + i * 2.2 : xw + 2.2) : xw + 1.8 + (i % 2) * 1.1, pz = rich && i < 2 ? z1 - 3 - i * 2 : z1 - 3 - i * 2.6; /* posted up down the sidewalk, out of your way */ const g = G2(px, 0, pz, pr(i + 50) * 6);
        try { const P = W3.buildPlayer(root.ANIME.randomLook(pr2(i))); if (P.parts && P.parts.legs) P.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0]; g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); } catch (e) {} }
      // the big money spots stay hood: iron fence with spikes, a pit bull, the whips lined up, guards and lights at the lord's compound
      if (rich) { for (let i = 0; i < 30; i++) cy(T('#111', { spec: 0.8 }), [xw + 3.2, 1.1, z0 - 4 + i * ((z1 - z0 + 12) / 29)], [0.04, 2.2, 0.04]); bx(T('#111'), [xw + 3.2, 2.1, (z0 + z1) / 2 + 2], [0.06, 0.08, z1 - z0 + 12]);
        { const g = G2(xw + 1.4, 0, z1 + 5.5, -0.8), dog = T('#7a7066'); K(g, dog, [0, 0.45, 0], [0.4, 0.4, 0.9]); K(g, dog, [0, 0.65, 0.5], [0.32, 0.32, 0.35]); for (const lx of [-0.15, 0.15]) for (const lz of [-0.3, 0.3]) K(g, dog, [lx, 0.15, lz], [0.1, 0.3, 0.1]); }
        if (k === 'lord') { bx(T('#4a4a4e'), [0, 2.5, z0 - 8], [W + HW + 30, 5, 0.8]); for (let i = 0; i < 6; i++) { const lx = -W - HW / 2 + i * ((W + HW + 20) / 5); cy(T('#2a2d33'), [lx, 6, z0 - 8], [0.12, 2, 0.12]); bx(W3.mat('#fffbe6', { unlit: true }), [lx, 7.1, z0 - 7.7], [0.8, 0.3, 0.3]); }
          n(m('cyl', cylinder(1, 1, 1, 30)), T('#3a3a3e'), [HX, 0.02, z0 - 4], [0, 0, 0], [3.5, 0.04, 3.5]); n(m('h3H', plane(1, 1)), W3.mat('#f8fafc', { unlit: true }), [HX, 0.05, z0 - 4], [0, 0, 0], [1.4, 1, 2]); } } }
    SKY = { crack: '#0b0a10', corner: '#0c0e16', dope: '#0d1020', supplier: '#0d0f16', plug: '#101830', king: '#121a36', lord: '#0f1628' }[place.home] || '#0b0b12';
    if (R.busted && !dec.d_floor) { for (let i = 0; i < 12 * R.busted; i++) cy(toon(['#e11d48', '#f8fafc', '#facc15', '#7a5a3a'][i % 4]), [(rnd() - 0.5) * (W - 3), 0.08, back + 1 + rnd() * (-back + 4)], [0.12, 0.2, 0.12], [1.57, rnd() * 3, 0]);
      cy(toon('#6b7280', { spec: 0.8 }), [W / 2 - 2.5, 0.35, -1.5], [0.4, 0.7, 0.4]); }
  }
  // hook into the room builder: houses get the real room when you're not at the card table
  const P = root.WORLD.World.prototype, old = P.buildRoom;
  P.buildRoom = function (opts) { const scene = old.call(this, opts); try { const pl = root.PLACES && opts && opts.house3d && root.PLACES.byId(opts.room); if (pl && pl.home) build(this, scene, pl, opts.house3d || {}); } catch (e) { console.log('house3d', e); } return scene; };
  root.HOUSE3D = { KINDS, ITEMS, byId, price, RUNG, BIG, screen: () => SCR, movable: () => MOV, sky: () => SKY, walls: () => WALLS, size: id => { const p = root.PLACES && root.PLACES.byId(id); if (!p || !p.home) return null; const R0 = RUNG[p.home], i = +(String(id).match(/(\d+)$/) || [0, 0])[1], g = 1 + 0.22 * Math.min(17, i) / 17; return { w: R0.w * g, d: R0.d * g, h: R0.h }; } };
})(window);
