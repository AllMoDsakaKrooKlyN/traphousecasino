/* The main menu outside: you standing in front of the Trap House Casino (a beat-up building on the block with the neon sign),
   and to the left, the casino's parking lot where real players hang out (live, through the fast server, with a people limit).
   Cops roll up and search somebody in the lot now and then, but only when the game is busy (200+ on) and only every couple of days. */
(function (root) {
  'use strict';
  if (!root.G3) return;
  let A = null; const { box, sphere, cylinder, torus, plane } = root.G3;
  const F = { page: 0, ws: null, me: 0, roster: new Map(), want: false, full: false, nodes: [], plates: [], copT: 0, cop: null };
  const LOT_MAX = 40;
  const rnd0 = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  // ---------- the street, the casino, the lot (one scene; the camera turns between them) ----------
  function build(W3, page) {
    F.page = page; F.nodes = []; F.plates = []; F.cop = null;
    const m = W3.m, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.2, shin: 20, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); scene.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', box(1, 1, 1)), mat, p, r, s), cy = (mat, p, s, r) => add(m('cylC16', (() => { const g = cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s);
    const rnd = rnd0(4242);
    // ground: cracked sidewalk, the street in front, the lot to the left
    const side = W3.canvasTex('frSide', 256, 256, (x, w, h) => { x.fillStyle = '#76736c'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 64) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } x.strokeStyle = 'rgba(20,20,20,.5)'; for (let i = 0; i < 12; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let q = 0; q < 4; q++) { px += (Math.random() - 0.5) * 50; py += (Math.random() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); } for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 4 + Math.random() * 9, 0, 0, 7); x.fill(); } });
    add(m('frGround', plane(1, 1)), W3.mat([1, 1, 1], { tex: side, spec: 0.05 }), [0, -0.02, 0], [0, 0, 0], [220, 1, 220]);
    add(m('frRoad', plane(1, 1)), W3.mat('#232427', { spec: 0.1 }), [0, -0.01, 9], [0, 0, 0], [220, 1, 10]); for (let i = -12; i <= 12; i++) bx(W3.mat('#cdb43a', { unlit: true }), [i * 9, 0.004, 9], [3, 0.01, 0.22]);
    bx(toon('#8a8a86'), [0, 0.1, 3.9], [220, 0.2, 0.4]);
    // the lot: faded paint lines, potholes, light poles (some out), a dumpster, a chain-link fence
    const lot = W3.canvasTex('frLot', 512, 512, (x, w, h) => { x.fillStyle = '#2e2f33'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.06 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.strokeStyle = 'rgba(230,230,210,.35)'; x.lineWidth = 5; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(30 + i * 55, 40); x.lineTo(30 + i * 55, 190); x.stroke(); x.beginPath(); x.moveTo(30 + i * 55, 320); x.lineTo(30 + i * 55, 470); x.stroke(); }
      for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(10,10,10,.5)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 25, 6 + Math.random() * 15, Math.random() * 3, 0, 7); x.fill(); } });
    add(m('frLotP', plane(1, 1)), W3.mat([1, 1, 1], { tex: lot, spec: 0.08 }), [-26, -0.005, -5], [0, 0, 0], [34, 1, 26]);
    for (let i = 0; i < 4; i++) { const lx = -40 + i * 9.5, lz = -16 + (i % 2) * 20, on = i % 3 !== 1; cy(toon('#2a2d33'), [lx, 4.5, lz], [0.14, 9, 0.14]); bx(toon('#2a2d33'), [lx + 0.9, 8.9, lz], [1.9, 0.14, 0.14]); bx(W3.mat(on ? '#fff2c0' : '#333', { unlit: true }), [lx + 1.6, 8.8, lz], [0.6, 0.1, 0.35]);
      if (on) add(m('frCone', cylinder(1, 0.05, 1, 12)), W3.mat('#ffe8b0', { alpha: 0.07, blend: true, unlit: true }), [lx + 1.6, 4.4, lz], [0, 0, 0], [2.6, 8.8, 2.6]); }
    bx(toon('#14532d', { spec: 0.4 }), [-41, 1.1, -16], [3.2, 2.2, 2], [0, 0.2, 0]); bx(toon('#0f3d22'), [-41, 2.3, -16.4], [3.3, 0.2, 1.4], [0.5, 0.2, 0]);
    bx(W3.mat('#8a9099', { alpha: 0.25, blend: true }), [-26, 1.4, -18.2], [34, 2.8, 0.05]); for (let i = 0; i < 18; i++) cy(toon('#6b7280'), [-43 + i * 2, 1.4, -18.2], [0.05, 2.8, 0.05]);
    // the Trap House Casino: brick, boarded windows on top, the neon sign, an awning, iron security door, bouncer, red rope
    const brick = W3.mat([1, 1, 1], { tex: W3.canvasTex('frBrick', 256, 256, (x, w, h) => { x.fillStyle = '#6a3a2c'; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 16) for (let i = (j / 16) % 2 * 16; i < w; i += 32) { x.fillStyle = 'rgba(0,0,0,' + (0.1 + Math.random() * 0.15) + ')'; x.fillRect(i, j, 31, 2); x.fillRect(i, j, 2, 16); }
      const tags = ['TRAP HOUSE', 'EASTSIDE', 'NO SNITCHIN', 'RIP BIG LOU']; for (let i = 0; i < 2; i++) { x.save(); x.translate(20 + Math.random() * 120, 140 + Math.random() * 90); x.rotate((Math.random() - 0.5) * 0.3); x.font = '900 26px Impact, sans-serif'; x.fillStyle = ['#22c55e', '#e11d48', '#3b82f6', '#facc15'][i % 4]; x.fillText(tags[Math.floor(Math.random() * 4)], 0, 0); x.restore(); } }), spec: 0.05 });
    bx(brick, [2, 6, -6], [20, 12, 6]); bx(toon('#2a2420'), [2, 12.2, -6], [20.6, 0.4, 6.6]);
    for (let i = 0; i < 5; i++) { const wx = -5.6 + i * 3.8; bx(toon('#7a5a3a'), [wx, 9, -2.95], [2.2, 2.4, 0.08]); bx(toon('#5a3a1a'), [wx, 9.4, -2.9], [2.5, 0.3, 0.05], [0, 0, (rnd() - 0.5) * 0.3]); bx(toon('#5a3a1a'), [wx, 8.6, -2.9], [2.5, 0.3, 0.05], [0, 0, (rnd() - 0.5) * 0.3]); }
    const sign = W3.canvasTex('frSign', 1024, 256, (x, w, h) => { x.fillStyle = '#0b0710'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.font = '900 120px Impact, sans-serif'; x.shadowColor = '#ff2d55'; x.shadowBlur = 30; x.fillStyle = '#ffd0dc'; x.fillText('TRAP HOUSE', w / 2, 128); x.shadowColor = '#ffcc33'; x.fillStyle = '#fff2b0'; x.font = '900 70px Impact, sans-serif'; x.fillText('★ C A S I N O ★', w / 2, 220); x.shadowBlur = 0; x.fillStyle = 'rgba(11,7,16,.9)'; x.fillRect(612, 150, 40, 90); }); // one letter's out
    F.sign = bx(W3.mat([1, 1, 1], { tex: sign, unlit: true }), [2, 6.4, -2.9], [14, 3.5, 0.1]); bx(toon('#111'), [2, 6.4, -2.98], [14.4, 3.9, 0.12]);
    bx(toon('#2a2d33', { spec: 1 }), [2, 1.7, -2.92], [2.6, 3.4, 0.1]); for (let i = 0; i < 9; i++) bx(toon('#4a4f58', { spec: 1.2 }), [0.9 + i * 0.28, 1.7, -2.84], [0.06, 3.3, 0.06]); // iron door
    for (const sx of [-1, 1]) { cy(toon('#c9a227', { spec: 2.4 }), [2 + sx * 2.4, 0.6, -1.3], [0.08, 1.2, 0.08]); } add(m('frRope', torus(1, 0.05, 6, 10, Math.PI)), toon('#b8102e'), [2, 1.1, -1.3], [0, 0, Math.PI], [2.4, 0.4, 0.4]);
    for (let i = 0; i < 3; i++) { const wx = i === 1 ? 9.5 : -5.5 + i * 0; if (i === 2) continue; bx(toon('#111'), [wx, 2.1, -2.95], [3.4, 2.4, 0.06]); bx(W3.mat('#ffd28a', { unlit: true }), [wx, 2.1, -2.92], [3.0, 2.0, 0.03]); for (let k = 0; k < 8; k++) bx(toon('#2a2d33', { spec: 0.6 }), [wx - 1.4 + k * 0.4, 2.1, -2.86], [0.05, 2.3, 0.05]); }
    const neon = W3.canvasTex('frNeon', 256, 128, (x, w, h) => { x.fillStyle = '#05040a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.shadowColor = '#22d3ee'; x.shadowBlur = 16; x.fillStyle = '#a5f3fc'; x.font = '900 42px system-ui'; x.fillText('OPEN 24/7', w / 2, 56); x.shadowColor = '#22c55e'; x.fillStyle = '#bbf7d0'; x.font = '800 26px system-ui'; x.fillText('CARDS · DICE · BONES', w / 2, 100); });
    bx(W3.mat([1, 1, 1], { tex: neon, unlit: true }), [-5.5, 2.4, -2.9], [3.2, 1.6, 0.05]);
    // the buildings on either side: a liquor store and a closed-down shop
    const shop = (x, w2, sgn, col, closed) => { bx(brick, [x, 4, -6], [w2, 8, 5]); const st = W3.canvasTex('frShop' + sgn, 256, 64, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 36px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(sgn, w / 2, 46); });
      bx(W3.mat([1, 1, 1], { tex: st, unlit: true }), [x, 5.4, -3.45], [w2 * 0.8, 1.1, 0.05]); bx(closed ? toon('#7a5a3a') : W3.mat('#fff2c0', { unlit: true }), [x, 1.8, -3.45], [w2 * 0.6, 2.2, 0.04]); if (!closed) for (let i = 0; i < 9; i++) bx(toon('#2a2d33', { spec: 0.6 }), [x - w2 * 0.3 + i * (w2 * 0.6 / 8), 1.8, -3.4], [0.05, 2.3, 0.05]); };
    shop(17, 10, 'LIQUORS', '#b8102e'); shop(28, 10, 'CHECKS CASHED', '#1d4ed8'); shop(39, 10, 'FOR LEASE', '#3a3a3a', 1);
    // the street side: a streetlight, a hydrant, a bus stop, trash, a couple of cars at the curb
    cy(toon('#2a2d33'), [12, 4.5, 4.4], [0.14, 9, 0.14]); bx(toon('#2a2d33'), [11, 8.9, 4.4], [2.2, 0.14, 0.14]); bx(W3.mat('#ffd28a', { unlit: true }), [10.2, 8.8, 4.4], [0.6, 0.1, 0.35]);
    cy(toon('#c81e1e', { spec: 0.6 }), [-3, 0.45, 3.2], [0.25, 0.9, 0.25]); bx(toon('#2a2d33'), [22, 1.3, 3.6], [3.4, 2.6, 0.08]); bx(W3.mat('#cfe3f0', { alpha: 0.5, blend: true }), [22, 1.6, 3.55], [3.2, 2.0, 0.03]);
    for (let i = 0; i < 22; i++) add(m('sph', sphere(6)), toon(['#e11d48', '#f8fafc', '#facc15', '#4a3a2a'][i % 4]), [(rnd() - 0.5) * 40, 0.06, 0.5 + rnd() * 3.2], [0, 0, 0], [0.2, 0.06, 0.15]);
    if (root.CARS) for (let i = 0; i < 3; i++) try { const c = root.CARS.build(W3, root.CARS.randomCar(77 + i * 13)); const g = W3.group([-8 + i * 11, 0, 6.6], [0, i % 2 ? 0 : Math.PI, 0]); g.kids.push(c); scene.kids.push(g); } catch (e) {}
    // the bouncer by the door, and a few people posted up out front (shadows)
    const pr = rnd0(41), stand = (x, z, ry, big) => { const g = W3.group([x, 0, z], [0, ry, 0]); try { const look = root.ANIME.randomLook(pr); if (big) look.g = 'boy'; const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55]; if (big) P.scl = P.scl.map(v => v * 1.12); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); } catch (e) {} scene.kids.push(g); }; // real people posted up out front (the big one works the door)
    // one OG posted up in a folding chair by the door, smoking (off to the side so the sign stays clear)
    { const cx = 9.4, cz = -1.6, ry = -0.45, ch = W3.group([cx, 0, cz], [0, ry, 0]), k = (mt, p2, s2) => ch.kids.push(W3.node(m('box', box(1, 1, 1)), mt, p2, [0, 0, 0], s2)), steel = toon('#9ca3af', { spec: 1.4 });
      k(steel, [0, 0.45, 0], [0.8, 0.07, 0.72]); k(steel, [0, 0.95, -0.36], [0.8, 0.95, 0.07]); for (const [lx, lz] of [[-0.36, -0.33], [0.36, -0.33], [-0.36, 0.33], [0.36, 0.33]]) k(toon('#4b5563'), [lx, 0.225, lz], [0.06, 0.45, 0.06]);
      try { const AN = root.ANIME, look = AN.fixLook(Object.assign(AN.randomLook(pr), { g: 'boy', skin: 5, hair: 'undercut', hairColor: 0, outfit: 'track~plain', color: 3, hat: 'h7_0', earrings: 'none', necklace: 'n1_0' })), P = W3.buildPlayer(look); P.scl = [0.55, 0.55, 0.55]; /* the OG out front: a grown man in a tracksuit and a wave cap */ P.pos = [0, 0.8 - 1.1 * 0.55 / 0.85, 0.06]; ch.kids.push(P);
        if (P.parts && P.parts.head) { const hd = P.parts.head; hd.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 8)), toon('#f5f5f4'), [0.015, 0.045, 0.1], [Math.PI / 2 - 0.25, 0, 0.3], [0.009, 0.09, 0.009])); hd.kids.push(W3.node(m('sph', sphere(6)), W3.mat('#ff6a1a', { unlit: true }), [0.026, 0.034, 0.142], [0, 0, 0], [0.013, 0.013, 0.013])); }
        F.smoker = P; } catch (e) { console.log('smoker', e && e.message); }
      scene.kids.push(ch);
      for (let i = 0; i < 5; i++) add(m('sph', sphere(8)), W3.mat('#d4d4d8', { alpha: 0.14 - i * 0.022, blend: true, unlit: true }), [cx - 0.3 + i * 0.08, 2.45 + i * 0.32, cz + 0.4 - i * 0.06], [0, 0, 0], [0.16 + i * 0.08, 0.13 + i * 0.07, 0.16 + i * 0.08]); }
    // you, out front
    try { const S = A.state(), P = W3.buildPlayer(S.look); if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55]; const g = W3.group([-6.8, 0, 0.6], [0, 0.45, 0]); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); scene.kids.push(g); F.me3d = g; } catch (e) {}
    // the people in the lot (live)
    lotPeople(W3, scene, m, toon);
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    scene.house3d = true; return scene;
  }
  // everybody in the lot: their own look, a few parked their cars, name plates over their heads
  function lotPeople(W3, scene, m, toon) {
    const L = [...F.roster.values()].filter(p => p.i !== F.me).slice(0, LOT_MAX), rnd = rnd0(99);
    // the regulars who are always out there (computer folks), so the lot is never dead; real players take their spots
    const amb = Math.max(0, 7 - L.length), ar = rnd0(7);
    for (let k = 0; k < amb; k++) { try { const look = root.ANIME.randomLook(ar), P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55];
      const g = W3.group([-34 + (k % 4) * 4.2 + ar() * 1.5, 0, -6 + Math.floor(k / 4) * 5 + ar()], [0, ar() * 6.28, 0]); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); scene.kids.push(g); } catch (e) {} }
    if (root.CARS) for (let k = 0; k < 4; k++) try { const c = root.CARS.build(W3, root.CARS.randomCar(301 + k * 17)); const cg = W3.group([-22 - k * 5.5, 0, -15.5], [0, Math.PI / 2, 0]); cg.kids.push(c); scene.kids.push(cg); } catch (e) {}
    // a little crowd spot: a car with the trunk open and music, a cooler, a dice game on the ground
    bx3(W3, scene, m, toon('#1d4ed8'), [-29, 0.5, 0.5], [1.4, 1, 0.9]); for (let i = 0; i < 2; i++) scene.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#f8fafc'), [-26 + i * 0.3, 0.05, 1.5], [0, i, 0], [0.18, 0.18, 0.18]));
    L.forEach((p, k) => { const x = -38 + (k % 8) * 3.6 + (rnd() - 0.5), z = -10 + Math.floor(k / 8) * 4.2 + (rnd() - 0.5), g = W3.group([x, 0, z], [0, rnd() * 6.28, 0]);
      let look = null; try { look = JSON.parse(p.look); } catch (e) {} if (k < 18) { try { const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55]; g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); } catch (e) {} }
      else { const sh = toon('#1b1716'); g.kids.push(W3.node(m('box', box(1, 1, 1)), sh, [0, 0.85, 0], [0, 0, 0], [0.45, 1.7, 0.3])); g.kids.push(W3.node(m('sph', sphere(10)), sh, [0, 2.05, 0], [0, 0, 0], [0.25, 0.28, 0.25])); }
      scene.kids.push(g); F.nodes.push({ p, g, at: [x, 2.5, z] });
      if (k < 6 && root.CARS && p.car) try { const cfg = root.CARS.unpack(JSON.parse(p.car)); const c = root.CARS.build(W3, cfg); const cg = W3.group([-40 + k * 5.5, 0, -15.5], [0, Math.PI / 2, 0]); cg.kids.push(c); scene.kids.push(cg); } catch (e) {} });
  }
  function bx3(W3, scene, m, mat, p, s2) { scene.kids.push(W3.node(m('box', box(1, 1, 1)), mat, p, [0, 0, 0], s2)); }
  // ---------- the live lot: join while you're looking at it ----------
  function lotOn(on) { F.want = on; if (on && !F.ws && A.fast() && A.signedIn()) connect(); if (!on && F.ws) { const w = F.ws; F.ws = null; try { w.close(); } catch (e) {} F.roster = new Map(); } }
  function connect() { let ws; try { ws = new WebSocket(A.fast().replace(/^http/, 'ws') + '?room=pl1'); } catch (e) { return; } F.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ t: 'join', pid: A.pid(), name: A.name(), car: JSON.stringify(A.carPack()), look: A.lookJson() }));
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 'hi') { F.me = m.you; F.roster = new Map((m.roster || []).map(p => [p.i, p])); F.full = false; if (m.lob && m.lob.cop) cop(m.lob.cop); A.rebuild(); }
      if (m.t === 'add') { F.roster.set(m.p.i, m.p); A.rebuild(); } if (m.t === 'del') { F.roster.delete(m.i); A.rebuild(); }
      if (m.t === 'cop') cop(m.c); };
    ws.onclose = ev => { if (F.ws !== ws) return; F.ws = null; F.full = ev && ev.code === 1013; if (F.want && !F.full) setTimeout(() => { if (F.want && !F.ws) connect(); }, 5000); };
    ws.onerror = () => { F.full = true; }; }
  // a cop rolls up on somebody in the lot (the server picks who and when)
  function cop(c) { if (!c || Date.now() - c.at > 120000 || F.copT === c.at) return; F.copT = c.at; const mine = c.pid === A.pid();
    A.toast(mine ? '🚓 A cop rolled up on YOU in the lot. “Hands where I can see ’em.” He pats you down, finds nothing, and lets you go… this time.' : '🚓 Cops just rolled up on ' + String(c.name || 'somebody').replace(/[<>]/g, '') + ' in the lot. Search, pat-down, attitude. Then they bounced.', 6000);
    try { if (root.HUSTLE && root.HUSTLE.siren) root.HUSTLE.siren(); } catch (e) {} }
  function frame(dt, R, page) { if (F.sign) { const t = performance.now() / 1000; F.sign.hidden = Math.sin(t * 9) + Math.sin(t * 23) > 1.92; }
    const pl = document.getElementById('lotInfo'); if (pl) { pl.style.display = page === -1 ? '' : 'none'; pl.textContent = !A.signedIn() ? '🅿️ The lot · sign in to hang here' : F.full ? '🅿️ The lot is full (' + LOT_MAX + '). Pick somewhere to go →' : '🅿️ In the lot: ' + (F.roster.size || 1) + '/' + LOT_MAX; } }
  function picks(x, y, R) { let best = null, bd = 1e9; for (const n of F.nodes) { const q = R.project(n.at), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = n; } } return best && bd < 60 ? best.p : null; }
  const CAM = { 0: { pos: [0.8, 4.2, 15.5], at: [1.4, 3.6, -2], fov: 44 }, '-1': { pos: [-16, 6.5, 12], at: [-28, 1.2, -6], fov: 52 } };
  root.FRONT = { attach(a) { A = a; }, build, frame, lotOn, cam: p => CAM[p], picks, LOT_MAX };
})(window);
