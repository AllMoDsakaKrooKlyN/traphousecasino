/* Uptown's walk-in rooms.
   Make It Rain: two floors, 200 people. Downstairs: the big stage with three poles, the long bar, twelve tables, the DJ.
   Stairs on the right. Upstairs: another bar, a TV that takes up the whole front wall, seven tables on one side, five on the other, the dance floor.
   Knockout Gym: a boxing ring (hands only) and an MMA cage (hands and feet), bleachers, heavy bags. */
(function (root) {
  // a cylinder centered on its position (the stock one starts at the bottom)
  root.cylC = root.cylC || ((G, n) => { const g = G.cylinder(1, 1, 1, n); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; });
  'use strict';
  const UP = 6.5; // upstairs floor height
  const ROOMS = { mr1: makeItRain, ring1: gym, arena1: arena };
  let money = [], T0 = null;

  function makeItRain(o) { const { W3, m, G, toon, add, bx, cy, spots, T, npc, dancer } = o; T0 = T; money = [];
    const neon = c => W3.mat(c, { unlit: true }), gold = W3.mat('#d4af37', { spec: 3, shin: 220 });
    // stairs: going up the right side from the front (z 10) to the back (z -2)
    const stairY = z => Math.max(0, Math.min(UP, UP * (10.2 - z) / 12.2));
    T.floors = (x, z, y) => (x > 15.6 && z > -2 && z < 10.2) ? stairY(z) : (y > 3 ? UP : 0);
    T.bars = [[-16, 2, 0], [0, UP + 2, -10.4]]; T.bar = T.bars[0]; T.stage = [0, 2.5, -10.5];
    // floors, walls, the ceiling between the floors
    const tiles = W3.canvasTex('mrFloor', 256, 256, (x, w, h) => { x.fillStyle = '#0c0910'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#15101c' : '#0a070e'; x.fillRect(i * 32, j * 32, 32, 32); } x.strokeStyle = 'rgba(212,175,55,.35)'; x.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } });
    for (const y of [0, UP + 0.02]) for (let ix = -20; ix < 20; ix += 10) for (let iz = -14; iz < 14; iz += 7) { if (y && ix >= 10 && iz >= -2 && iz < 7) continue; add(m('mrTile', G.plane(10, 7)), W3.mat([1, 1, 1], { tex: tiles, spec: 1.3, shin: 90 }), [ix + 5, y, iz + 3.5]); }
    const wallT = W3.canvasTex('mrWall', 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a0b1f'); g.addColorStop(1, '#0c0510'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(212,175,55,.12)'; x.fillRect(i * 58, 0, 3, h); } }), wm = W3.mat([1, 1, 1], { tex: wallT, spec: 0.1 });
    bx(wm, [0, 6.5, -14.2], [40.6, 13, 0.3]); bx(wm, [-20.2, 6.5, 0], [0.3, 13, 28.6]); bx(wm, [20.2, 6.5, 0], [0.3, 13, 28.6]); bx(wm, [-11, 6.5, 14.2], [18.6, 13, 0.3]); bx(wm, [11, 6.5, 14.2], [18.6, 13, 0.3]); bx(wm, [0, 9.5, 14.2], [3.4, 7, 0.3]);
    bx(toon('#120c18'), [-2.2, UP - 0.2, 0], [35.6, 0.4, 28.4]); bx(toon('#120c18'), [17.8, UP - 0.2, -8.2], [4.4, 0.4, 12]); bx(toon('#120c18'), [17.8, UP - 0.2, 12.2], [4.4, 0.4, 4]); bx(toon('#08060b'), [0, 13, 0], [40.6, 0.3, 28.6]);
    for (const y of [0.1, UP + 0.12]) { bx(neon('#ff2e9a'), [0, y, -13.95], [39.5, 0.1, 0.05]); bx(neon('#7c3aed'), [-19.95, y, 0], [0.05, 0.1, 27.5]); }
    bx(neon('#d4af37'), [0, UP - 0.42, 0], [35, 0.06, 0.06]); for (let i = 0; i < 7; i++) bx(neon(['#ff2e9a', '#22d3ee', '#d4af37'][i % 3]), [-15 + i * 5, UP - 0.42, 0], [0.06, 0.06, 27]);
    // the stairs (you walk up them), the rails, the wall under the landing
    for (let i = 0; i < 13; i++) { const z = 9.7 - i * (12.2 / 13), y = stairY(z + 0.47); add(m('box', G.box(1, 1, 1)), toon('#1a1420', { spec: 0.6 }), [17.8, y / 2, z], [0, 0, 0], [3.8, Math.max(0.05, y), 12.2 / 13]); add(m('box', G.box(1, 1, 1)), neon('#d4af37'), [17.8, y + 0.01, z + 0.42], [0, 0, 0], [3.8, 0.03, 0.05]); }
    bx(gold, [15.7, 0.6, 4], [0.12, 1.2, 12.2]); bx(gold, [15.7, UP + 0.6, 6], [0.12, 1.2, 16.2]); bx(gold, [17.8, UP + 0.6, 10.2], [4.4, 1.2, 0.12]); bx(wm, [17.9, 3, -2.1], [4.4, 6, 0.3]);
    const sign = (key, text, col, at, w, h) => { const tx = W3.canvasTex(key, 1024, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 150px Impact, sans-serif'; x.shadowColor = col; x.shadowBlur = 40; x.fillStyle = '#fff'; x.fillText(text, W / 2, H / 2); x.fillStyle = col; x.fillText(text, W / 2, H / 2); });
      add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: tx, unlit: true, blend: true, twoSide: true }), at, [Math.PI / 2, 0, 0], [w, 1, h]); };
    // ---- downstairs: the stage with three poles ----
    bx(toon('#0d0a10', { spec: 2.5, shin: 200 }), [0, 0.4, -10.6], [22, 0.8, 6.4]); bx(neon('#ff2e9a'), [0, 0.81, -7.4], [22, 0.04, 0.08]); bx(neon('#d4af37'), [0, 0.1, -7.38], [22, 0.12, 0.05]);
    for (const x of [-6.5, 0, 6.5]) { cy(W3.mat('#eef2f7', { spec: 5, shin: 300 }), [x, 0.8 + 2.65, -10.6], [0.07, 5.3, 0.07]); cy(neon('#ff2e9a'), [x, 0.84, -10.6], [1.3, 0.04, 1.3]); dancer([x, 0.8, -10.6], 3 + Math.round((x + 7) * 2), (Math.round(x) + 12) % 10); }
    sign('mrSign', 'MAKE IT RAIN', '#ff2e9a', [0, 4.6, -13.9], 16, 4);
    for (let i = 0; i < 30; i++) { const n = add(m('box', G.box(1, 1, 1)), W3.mat('#3f8f4f', { spec: 0.4 }), [(Math.random() - 0.5) * 20, Math.random() * 5.5, -10.6 + (Math.random() - 0.5) * 6], [Math.random() * 3, Math.random() * 3, 0], [0.32, 0.01, 0.15]); money.push({ n, v: 0.4 + Math.random() * 0.5, s: Math.random() * 6 }); }
    for (let i = 0; i < 8; i++) { const x = -10 + i * 3; add(m('beamC', (() => { const g = G.cylinder(1, 0.05, 1, 12); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), W3.mat(['#ff2e9a', '#7c3aed', '#22d3ee', '#d4af37'][i % 4], { alpha: 0.12, blend: true, unlit: true }), [x, 3, -9.5], [0.35 * (i % 2 ? 1 : -1), 0, 0], [1.8, 6, 1.8]); }
    // ---- the long bar on the left wall ----
    bx(toon('#1a1014', { spec: 0.6 }), [-17.6, 1.1, 0], [1.6, 2.2, 18]); bx(W3.mat('#0b0b0f', { spec: 3, shin: 200 }), [-17.6, 2.25, 0], [1.9, 0.12, 18.3]); bx(neon('#ff2e9a'), [-16.78, 0.25, 0], [0.04, 0.08, 18]);
    for (let r2 = 0; r2 < 3; r2++) { add(m('box', G.box(1, 1, 1)), toon('#2a1a12'), [-19.8, 3.2 + r2 * 1.1, 0], [0, 0, 0], [0.5, 0.1, 17]); for (let k = 0; k < 26; k++) add(m('cylC10', root.cylC(G, 10)), neon(['#f59e0b', '#22c55e', '#e11d48', '#38bdf8', '#fde68a', '#a855f7'][(k + r2) % 6]), [-19.75, 3.55 + r2 * 1.1, -8 + k * 0.64], [0, 0, 0], [0.09, 0.55, 0.09]); }
    npc({ g: 'girl', skin: 14, hair: 'bun', outfit: 'leather', color: 0 }, [-19, 0, -4], Math.PI / 2); npc({ g: 'boy', skin: 24, hair: 'fade', outfit: 'suit', color: 0 }, [-19, 0, 4], Math.PI / 2);
    for (let k = 0; k < 9; k++) { const z = -8 + k * 2; cy(toon('#9ca3af', { spec: 2 }), [-16.1, 0.75, z], [0.06, 1.5, 0.06]); add(m('cylC14', root.cylC(G, 14)), toon('#7c1d4f', { spec: 1 }), [-16.1, 1.5, z], [0, 0, 0], [0.32, 0.12, 0.32]); spots.push([-16.1, 1.6, z, -Math.PI / 2, 'sit']); }
    // ---- twelve tables downstairs, four chairs each ----
    const table = (x, z, y0, cloth) => { cy(toon('#0b0b0f', { spec: 2 }), [x, y0 + 0.65, z], [0.16, 1.3, 0.16]); add(m('cylC20', root.cylC(G, 20)), W3.mat(cloth, { spec: 2.5, shin: 160 }), [x, y0 + 1.32, z], [0, 0, 0], [0.85, 0.06, 0.85]); add(m('cylC10', root.cylC(G, 10)), neon('#fde68a'), [x, y0 + 1.5, z], [0, 0, 0], [0.06, 0.3, 0.06]);
      if (root.WALK && root.WALK.walkable()) root.WALK.solid([x, y0 + 0.7, z], [1.4, 1.4, 1.4]);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, cx = x + Math.sin(a) * 1.45, cz = z + Math.cos(a) * 1.45, g = W3.group([cx, y0, cz], [0, a + Math.PI, 0]), st = toon('#1f1724', { spec: 1 });
        g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#5b1236', { spec: 1.2 }), [0, 1.12, 0], [0, 0, 0], [0.8, 0.14, 0.8])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#5b1236', { spec: 1.2 }), [0, 1.75, 0.38], [0, 0, 0], [0.8, 1.1, 0.1])); g.kids.push(W3.node(m('cylC8', root.cylC(G, 8)), st, [0, 0.55, 0], [0, 0, 0], [0.06, 1.1, 0.06]));
        T.scene0.kids.push(g); spots.push([cx, y0 + 1.45, cz, a + Math.PI, 'sit']); } };
    T.scene0 = o.scene;
    for (const x of [-10.5, -4.5, 1.5, 7.5]) for (const z of [-3, 2.5, 8]) table(x, z, 0, '#2a1030');
    // the DJ in the front left corner
    bx(toon('#111', { spec: 1 }), [-12, 1.1, 11.8], [5, 2.2, 1.6]); for (const dx of [-1.2, 1.2]) add(m('cylC18', root.cylC(G, 18)), toon('#2a2a2a', { spec: 2 }), [-12 + dx, 2.26, 11.8], [0, 0, 0], [0.6, 0.06, 0.6]); npc({ g: 'boy', skin: 30, hair: 'locs', outfit: 'hoodie', color: 0 }, [-12, 0, 13], Math.PI);
    add(m('sph', G.sphere(16)), W3.mat('#e5e7eb', { spec: 5, shin: 300 }), [0, 5.6, 2], [0, 0, 0], [0.8, 0.8, 0.8]);
    // ---- upstairs ----
    const Y = UP;
    bx(toon('#1a1014', { spec: 0.6 }), [0, Y + 1.1, -12.2], [18, 2.2, 1.6]); bx(W3.mat('#0b0b0f', { spec: 3, shin: 200 }), [0, Y + 2.25, -12.2], [18.3, 0.12, 1.9]); bx(neon('#22d3ee'), [0, Y + 0.25, -11.38], [18, 0.08, 0.04]);
    for (let r2 = 0; r2 < 2; r2++) { add(m('box', G.box(1, 1, 1)), toon('#2a1a12'), [0, Y + 3.3 + r2 * 1.1, -13.9], [0, 0, 0], [16, 0.1, 0.4]); for (let k = 0; k < 24; k++) add(m('cylC10', root.cylC(G, 10)), neon(['#f59e0b', '#22c55e', '#e11d48', '#38bdf8', '#fde68a', '#a855f7'][(k + r2) % 6]), [-7.6 + k * 0.66, Y + 3.65 + r2 * 1.1, -13.85], [0, 0, 0], [0.09, 0.55, 0.09]); }
    npc({ g: 'girl', skin: 6, hair: 'long', outfit: 'leather', color: 0 }, [-2, Y, -13.3], 0); npc({ g: 'girl', skin: 20, hair: 'ponytail', outfit: 'leather', color: 0 }, [3, Y, -13.3], 0);
    for (let k = 0; k < 8; k++) { const x = -7 + k * 2; cy(toon('#9ca3af', { spec: 2 }), [x, Y + 0.75, -10.9], [0.06, 1.5, 0.06]); add(m('cylC14', root.cylC(G, 14)), toon('#1e3a8a', { spec: 1 }), [x, Y + 1.5, -10.9], [0, 0, 0], [0.32, 0.12, 0.32]); spots.push([x, Y + 1.6, -10.9, 0, 'sit']); }
    // the TV wall: the whole front wall
    const tv = W3.canvasTex('mrTV', 1024, 256, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1e0a3c'); g.addColorStop(0.5, '#0a2a4a'); g.addColorStop(1, '#3c0a2a'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.textAlign = 'center'; x.font = 'italic 900 110px Impact, sans-serif'; x.shadowColor = '#22d3ee'; x.shadowBlur = 30; x.fillStyle = '#e0fbff'; x.fillText('MAKE IT RAIN', W / 2, 120); x.font = '900 46px system-ui'; x.shadowColor = '#ff2e9a'; x.fillStyle = '#fbcfe8'; x.fillText('UPTOWN · UPSTAIRS · LIVE', W / 2, 200); });
    add(m('box', G.box(1, 1, 1)), toon('#050505', { spec: 2 }), [-2, Y + 3.1, 13.95], [0, 0, 0], [32, 5.4, 0.2]); add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: tv, unlit: true, twoSide: true }), [-2, Y + 3.1, 13.82], [Math.PI / 2, 0, Math.PI], [31.4, 1, 5]);
    // the dance floor in the middle (it lights up)
    const df = W3.canvasTex('mrDance', 256, 256, (x, w, h) => { const C = ['#ff2e9a', '#22d3ee', '#d4af37', '#7c3aed', '#22c55e']; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = C[(i * 3 + j * 5) % 5]; x.globalAlpha = 0.55 + ((i + j) % 3) * 0.15; x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); } x.globalAlpha = 1; });
    T.danceFloor = add(m('mrDF', G.plane(8, 10)), W3.mat([1, 1, 1], { tex: df, unlit: true }), [-1.5, Y + 0.05, 1]);
    for (let i = 0; i < 4; i++) { const P = floorDancer(W3, o.scene, [-4 + (i % 2) * 4.5, Y, -2.5 + Math.floor(i / 2) * 5.5], i); if (P) T.dancers.push(P); }
    // seven tables on the left, five on the right
    for (const [x, z] of [[-16, -6], [-16, -0.5], [-16, 5], [-10.5, -8], [-10.5, -2.5], [-10.5, 3], [-10.5, 8.5]]) table(x, z, Y, '#102a3a');
    for (const [x, z] of [[6.5, -6.5], [11.5, -6.5], [6.5, -0.5], [11.5, -0.5], [9, 6]]) table(x, z, Y, '#3a1030');
    sign('mrUp', 'UPSTAIRS', '#22d3ee', [-2, Y + 6, -13.9], 10, 2.5);
    for (let i = 0; i < 5; i++) add(m('beamC', (() => { const g = G.cylinder(1, 0.05, 1, 12); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), W3.mat(['#ff2e9a', '#7c3aed', '#22d3ee', '#d4af37', '#22c55e'][i], { alpha: 0.12, blend: true, unlit: true }), [-5 + i * 2, Y + 3.2, 1], [0, 0, (i - 2) * 0.18], [1.8, 6, 1.8]);
  }
  function floorDancer(W3, scene, at, i) { try { const look = Object.assign({}, root.ANIME.randomLook(), { anime: 1, hat: 'none' }); const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; if (l[1]) l[1].rot = [0, 0, 0]; }); const k = 0.85; P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k];
      const spin = W3.group(at.slice(), [0, i * 1.7, 0], [P]); scene.kids.push(spin); if (root.WALK && root.WALK.walkable()) root.WALK.solid([at[0], at[1] + 0.9, at[2]], [0.8, 1.8, 0.8]); return { P, spin, ph: i * 2.3, mv: ['wine', 'bounce', 'shimmy', 'bounce'][i % 4], nopole: true, still: true }; } catch (e) { return null; } }

  function gym(o) { const { W3, m, G, toon, add, bx, cy, spots, T, npc } = o; T0 = T; money = []; T.scene0 = o.scene;
    const neon = c => W3.mat(c, { unlit: true }), RX = -8, OX = 8, OR = 4.6;
    // the boxing ring is up on a platform; the cage floor is raised a little
    T.floors = (x, z, y) => Math.abs(x - RX) < 4.1 && Math.abs(z) < 4.1 ? 1.1 : (Math.hypot(x - OX, z) < OR - 0.1 ? 0.7 : 0);
    // the ropes and the fence: you can only get in at the steps (ring) and the door (cage)
    T.block = (x, z, y, ox, oz) => { const inR = (a, b) => Math.abs(a - RX) < 4.1 && Math.abs(b) < 4.1; if (inR(x, z) !== inR(ox, oz) && !(Math.abs(x - RX) < 1.2 && z > 3.5)) return true;
      const inO = (a, b) => Math.hypot(a - OX, b) < OR - 0.1; if (inO(x, z) !== inO(ox, oz)) { const ang = Math.atan2(z, x - OX); if (!(Math.abs(ang - Math.PI / 2) < 0.35)) return true; } return false; };
    T.fightZone = (x, z) => Math.abs(x - RX) < 4.1 && Math.abs(z) < 4.1 ? 'box' : Math.hypot(x - OX, z) < OR - 0.1 ? 'mma' : null; // boxing: hands only · the cage: everything
    T.bars = null; T.bar = null;
    const fl = W3.canvasTex('gymFloor', 256, 256, (x, w, h) => { x.fillStyle = '#2a2622'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.05 + (i % 2) * 0.05) + ')'; x.fillRect(0, i * 16, w, 8); } });
    add(m('gymF', G.plane(40, 28)), W3.mat([1, 1, 1], { tex: fl, spec: 0.3 }), [0, 0, 0]);
    const wm = toon('#1c1a20'); bx(wm, [0, 4.5, -14.2], [40.6, 9, 0.3]); bx(wm, [-20.2, 4.5, 0], [0.3, 9, 28.6]); bx(wm, [20.2, 4.5, 0], [0.3, 9, 28.6]); bx(toon('#0d0c10'), [0, 9, 0], [40.6, 0.3, 28.6]);
    const sign = W3.canvasTex('gymSign', 1024, 256, (x, W, H) => { x.clearRect(0, 0, W, H); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'italic 900 140px Impact, sans-serif'; x.shadowColor = '#ef4444'; x.shadowBlur = 30; x.fillStyle = '#fff'; x.fillText('KNOCKOUT GYM', W / 2, H / 2); });
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true, blend: true, twoSide: true }), [0, 6.8, -13.9], [Math.PI / 2, 0, 0], [16, 1, 4]);
    // boxing ring: platform with the skirt all the way around, padded corner posts (red corner, blue corner, two white), three ropes tied post to post with spacers, steps up
    const skirt = W3.canvasTex('gymSkirt', 512, 64, (x, w, h) => { x.fillStyle = '#991b1b'; x.fillRect(0, 0, w, h); x.fillStyle = '#7f1d1d'; x.fillRect(0, h - 8, w, 8); x.font = 'italic 900 38px Impact'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('KNOCKOUT GYM', w / 2, h / 2); });
    const canvas = W3.canvasTex('gymCanvas4', 512, 512, (x, w, h) => { x.fillStyle = '#eef0f2'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 300; i++) x.fillRect(Math.random() * w, Math.random() * h, 3, 3); x.font = 'italic 900 96px Impact'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(185,28,28,.85)'; x.fillText('KO', w / 2, h / 2 - 20); x.font = '900 34px system-ui'; x.fillStyle = 'rgba(17,17,17,.7)'; x.fillText('UPTOWN BOXING', w / 2, h / 2 + 52); });
    add(m('box', G.box(1, 1, 1)), toon('#1f2937'), [RX, 0.5, 0], [0, 0, 0], [9.0, 1, 9.0]); add(m('box', G.box(1, 1, 1)), toon('#d1d5db', { spec: 0.3 }), [RX, 1.04, 0], [0, 0, 0], [9.6, 0.1, 9.6]);
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: canvas, spec: 0.3 }), [RX, 1.1, 0], [0, 0, 0], [8.4, 1, 8.4]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; add(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: skirt, spec: 0.2 }), [RX + Math.sin(a) * 4.82, 0.5, Math.cos(a) * 4.82], [0, a, 0], [9.64, 1, 0.04]); }
    const posts = [[-4.2, -4.2, '#2563eb'], [4.2, -4.2, '#f8fafc'], [4.2, 4.2, '#dc2626'], [-4.2, 4.2, '#f8fafc']];
    for (const [px, pz, c] of posts) { cy(toon('#4b5563', { spec: 2 }), [RX + px, 2.15, pz], [0.09, 2.2, 0.09]); add(m('cylC12', root.cylC(G, 12)), toon(c, { spec: 0.6 }), [RX + px * 0.985, 2.2, pz * 0.985], [0, 0, 0], [0.24, 1.6, 0.24]); // the padded post
      for (let r = 0; r < 3; r++) add(m('box', G.box(1, 1, 1)), toon('#111'), [RX + px * 0.965, 1.7 + r * 0.5, pz * 0.965], [0, Math.PI / 4, 0], [0.16, 0.12, 0.16]); } // turnbuckles
    for (let r = 0; r < 3; r++) { const y = 1.7 + r * 0.5; for (let k = 0; k < 4; k++) { const a = posts[k], b = posts[(k + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]) - 0.3, alongX = a[1] === b[1];
        add(m('cylC10', root.cylC(G, 10)), toon(['#dc2626', '#f8fafc', '#2563eb'][r], { spec: 1 }), [RX + (a[0] + b[0]) / 2 * 0.985, y, (a[1] + b[1]) / 2 * 0.985], alongX ? [0, 0, Math.PI / 2] : [Math.PI / 2, 0, 0], [0.045, len, 0.045]); } }
    for (let i = 0; i < 3; i++) add(m('box', G.box(1, 1, 1)), toon('#374151'), [RX, 0.18 + i * 0.36, 5.2 + (2 - i) * 0.45], [0, 0, 0], [2, 0.36, 0.45]);
    for (const [px, pz] of [[-4.6, -4.6], [4.6, 4.6]]) add(m('box', G.box(1, 1, 1)), toon('#111'), [RX + px, 1.35, pz], [0, Math.PI / 4, 0], [0.5, 0.5, 0.5]); // corner stools
    // MMA cage: raised octagon, padded posts, chain-link fence with a padded top rail, the door at the front
    add(m('cylC8', root.cylC(G, 8)), toon('#111827'), [OX, 0.35, 0], [0, Math.PI / 8, 0], [OR + 0.3, 0.7, OR + 0.3]); add(m('cylC8', root.cylC(G, 8)), toon('#e5e7eb', { spec: 0.3 }), [OX, 0.72, 0], [0, Math.PI / 8, 0], [OR, 0.04, OR]);
    const logo = W3.canvasTex('gymOct', 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.font = 'italic 900 64px Impact'; x.fillStyle = '#b91c1c'; x.fillText('UPTOWN', w / 2, 120); x.font = '900 34px system-ui'; x.fillStyle = '#111'; x.fillText('FIGHT NIGHT', w / 2, 170); });
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: logo, blend: true, unlit: true }), [OX, 0.75, 0], [0, 0, 0], [5, 1, 5]);
    const chain = W3.canvasTex('gymChain2', 256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(200,205,214,.9)'; x.lineWidth = 2.5; for (let i = -h; i < w + h; i += 22) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 0); x.lineTo(i, h); x.stroke(); } });
    const fence = W3.mat([1, 1, 1], { tex: chain, blend: true, alpha: 0.95, twoSide: true, unlit: false });
    for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI * 2 + Math.PI / 8, a1 = (k + 1) / 8 * Math.PI * 2 + Math.PI / 8, x0 = OX + Math.cos(a0) * OR, z0 = Math.sin(a0) * OR, x1 = OX + Math.cos(a1) * OR, z1 = Math.sin(a1) * OR, mid = (a0 + a1) / 2, L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ry = -mid + Math.PI / 2;
      cy(toon('#111', { spec: 2 }), [x0, 1.95, z0], [0.08, 2.5, 0.08]); add(m('cylC12', root.cylC(G, 12)), toon('#1d4ed8', { spec: 0.5 }), [x0, 1.6, z0], [0, 0, 0], [0.2, 1.7, 0.2]); // padded posts
      const door = Math.abs(mid - Math.PI / 2) < 0.3; if (door) { add(m('box', G.box(1, 1, 1)), toon('#111'), [cx, 3.2, cz], [0, ry, 0], [L, 0.14, 0.14]); continue; }
      add(m('thPlate', G.plane(1, 1)), fence, [cx, 1.95, cz], [Math.PI / 2, ry, 0], [L, 1, 2.4]); add(m('box', G.box(1, 1, 1)), toon('#111'), [cx, 0.82, cz], [0, ry, 0], [L, 0.16, 0.18]);
      add(m('box', G.box(1, 1, 1)), toon('#1d4ed8', { spec: 0.4 }), [cx, 3.2, cz], [0, ry, 0], [L, 0.22, 0.26]); } // the padded top rail
    // bleachers on the back wall, heavy bags on the right wall
    for (let r = 0; r < 4; r++) { bx(toon('#3f3f46'), [0, 0.35 + r * 0.7, -12.6 + r * 0.0 - r * 0.45], [34, 0.7 + r * 1.4, 1.2]); for (let k = 0; k < 14; k++) spots.push([-15.5 + k * 2.4, 0.35 + r * 0.7 + 0.35 + 1.3, -12.2 + r * 0.45 - r * 0.9, 0, 'sit']); }
    for (let k = 0; k < 4; k++) { const z = -7 + k * 4.2; cy(toon('#7f1d1d', { spec: 0.8 }), [18.4, 2.2, z], [0.45, 2.4, 0.45]); cy(toon('#6b7280'), [18.4, 5.6, z], [0.02, 4.4, 0.02]); }
    for (let i = 0; i < 6; i++) add(m('beamC', (() => { const g = G.cylinder(1, 0.05, 1, 12); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), W3.mat('#fff7d6', { alpha: 0.1, blend: true, unlit: true }), [i < 3 ? RX : OX, 5, (i % 3 - 1) * 2.5], [0, 0, 0], [2.4, 8, 2.4]);
    npc({ g: 'boy', skin: 30, hair: 'bald', outfit: 'track', color: 0 }, [RX + 5.2, 0, 4.8], Math.PI); // the trainer by the ring
  }

  // the Arena: up to 100 people in the seats around the cage, the big screen over it. You look around, you don't walk.
  function arena(o) { const { W3, m, G, toon, add, bx, cy, spots, T, npc } = o; T0 = T; money = []; const neon = c => W3.mat(c, { unlit: true });
    add(m('arF', G.plane(60, 60)), toon('#141218', { spec: 0.4 }), [0, 0, 0]); add(m('cylC48', root.cylC(G, 48)), toon('#0a0a0d'), [0, 15, 0], [0, 0, 0], [26, 0.3, 26]);
    for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; add(m('box', G.box(1, 1, 1)), toon('#1c1a22'), [Math.cos(a) * 25.5, 7.5, Math.sin(a) * 25.5], [0, -a, 0], [1, 15, 5.2]); }
    // the cage in the middle, the screen hanging over it
    add(m('cylC8', root.cylC(G, 8)), toon('#111827'), [0, 0.45, 0], [0, Math.PI / 8, 0], [6.4, 0.9, 6.4]); add(m('cylC8', root.cylC(G, 8)), toon('#e5e7eb', { spec: 0.3 }), [0, 0.92, 0], [0, Math.PI / 8, 0], [6, 0.04, 6]);
    const fence = W3.mat('#1f2937', { alpha: 0.35, blend: true, twoSide: true }); for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI * 2 + Math.PI / 8, a1 = a0 + Math.PI / 4, mid = (a0 + a1) / 2, x0 = Math.cos(a0) * 6, z0 = Math.sin(a0) * 6, x1 = Math.cos(a1) * 6, z1 = Math.sin(a1) * 6;
      add(m('cylC8', root.cylC(G, 8)), toon('#111'), [x0, 2.2, z0], [0, 0, 0], [0.1, 2.6, 0.1]); add(m('box', G.box(1, 1, 1)), fence, [(x0 + x1) / 2, 2.2, (z0 + z1) / 2], [0, -mid + Math.PI / 2, 0], [Math.hypot(x1 - x0, z1 - z0), 2.5, 0.04]); }
    const scr = W3.canvasTex('arScr', 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#3b0a0a'); g.addColorStop(1, '#0a0a3b'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.font = 'italic 900 70px Impact'; x.fillStyle = '#fde047'; x.shadowColor = '#ef4444'; x.shadowBlur = 20; x.fillText('UPTOWN', w / 2, 110); x.fillText('ARENA', w / 2, 190); });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; add(m('box', G.box(1, 1, 1)), toon('#050505'), [Math.sin(a) * 2.6, 10, Math.cos(a) * 2.6], [0, a, 0], [5.4, 3.2, 0.2]); add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: scr, unlit: true }), [Math.sin(a) * 2.72, 10, Math.cos(a) * 2.72], [Math.PI / 2, a, 0], [5.1, 1, 2.9]); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(m('beamC', (() => { const g = G.cylinder(1, 0.05, 1, 12); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), W3.mat('#fff7d6', { alpha: 0.08, blend: true, unlit: true }), [Math.cos(a) * 3, 7, Math.sin(a) * 3], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], [2.6, 14, 2.6]); }
    // five rows of seats all the way around (20 seats a row, 100 in all)
    for (let r = 0; r < 5; r++) { const R0 = 11 + r * 2.4, y = r * 1.1; for (let k = 0; k < 40; k++) { const a = k / 40 * Math.PI * 2; add(m('box', G.box(1, 1, 1)), toon(r % 2 ? '#26232c' : '#2f2b36'), [Math.cos(a) * R0, y / 2 + 0.01, Math.sin(a) * R0], [0, -a, 0], [2.4, Math.max(0.05, y), 2.1]); }
      bx(neon(['#ef4444', '#facc15', '#22d3ee', '#a855f7', '#22c55e'][r]), [0, y + 0.02, 0], [0.01, 0.01, 0.01]);
      for (let k = 0; k < 20; k++) { const a = (k + (r % 2) * 0.5) / 20 * Math.PI * 2, x = Math.cos(a) * (R0 + 0.3), z = Math.sin(a) * (R0 + 0.3), ry = Math.atan2(-x, -z), g = W3.group([x, y, z], [0, ry, 0]);
        g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#7f1d1d', { spec: 1 }), [0, 1.1, 0], [0, 0, 0], [0.9, 0.14, 0.9])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#7f1d1d', { spec: 1 }), [0, 1.7, -0.42], [0, 0, 0], [0.9, 1, 0.1])); o.scene.kids.push(g); spots.push([x, y + 1.45, z, ry, 'sit']); } }
    T.arena = true; T.arenaSeats = spots.filter(q => q[4] === 'sit').map(q => q.slice());
    // the cage floor is up off the ground; fighters and their corners stay inside the fence; it's boxing or MMA by the fight card
    T.floors = (x, z) => Math.hypot(x, z) < 5.9 ? 0.92 : 0; T.block = (x, z, y, ox, oz) => Math.hypot(ox, oz) < 5.9 && Math.hypot(x, z) >= 5.7; T.fightZone = (x, z) => Math.hypot(x, z) < 5.9 ? ((root.FIGHTS && root.FIGHTS._F.s && root.FIGHTS._F.s.kind) || 'mma') : null; }
  // money falling on the stage
  function frame(dt) { for (const q of money) { const p = q.n.pos; p[1] -= q.v * dt; if (p[1] < 0.85) p[1] = 5.8; q.s += dt * 2; q.n.rot = [Math.sin(q.s) * 0.8, q.s, Math.cos(q.s) * 0.6]; }
    const T = T0; if (T && T.dancers) for (const d of T.dancers) if (d.still) { const t = performance.now() / 1000 + d.ph; d.spin.rot = [0, d.ph + Math.sin(t * 0.4) * 0.8, 0]; } }

  root.UPROOMS = { has: id => !!ROOMS[id], build: (id, o) => ROOMS[id](o), frame };
})(window);
