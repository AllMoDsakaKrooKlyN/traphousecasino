/* Two Wheel Kings (Northside): 200 motorcycles and no two look alike. Ten kinds (sport, cruiser, chopper, dirt, street fighter,
   bagger, cafe racer, supermoto, drag bike, bobber), twenty of each, every one with its own paint, wheels, pipes and parts.
   All the names are made up. Buy one, ride it on the drag strip, park it in the garage at your out-of-town crib. */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3) return;
  const { sphere, cylinder, box, torus } = G3;
  const A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  // [key, name, base price, hp, wheel radius front/back, look]
  const KINDS = [['sport', '🏍️ Sport', 22000, 190, [0.31, 0.32]], ['cruiser', '🛣️ Cruiser', 18000, 110, [0.34, 0.34]], ['chopper', '🦴 Chopper', 26000, 120, [0.4, 0.33]], ['dirt', '🟫 Dirt', 9000, 70, [0.38, 0.36]], ['fighter', '👊 Street fighter', 20000, 170, [0.31, 0.32]],
    ['bagger', '🧳 Bagger', 30000, 115, [0.33, 0.33]], ['cafe', '☕ Cafe racer', 15000, 95, [0.33, 0.33]], ['moto', '🛞 Supermoto', 12000, 80, [0.32, 0.33]], ['drag', '🏁 Drag bike', 60000, 300, [0.3, 0.33]], ['bobber', '💀 Bobber', 16000, 90, [0.35, 0.35]]];
  const PAL = ['#c8102e', '#111214', '#1e4fd8', '#f4f4f2', '#1f7a3a', '#6a1fb0', '#d4a72c', '#f06a14', '#0f9b9b', '#ff5fa2', '#7a0f22', '#5c6066', '#8bd11a', '#14214d', '#f5c518', '#4b1f6e', '#7cc4f2', '#9c6b30', '#2a2a2e', '#e11d48'];
  const W1 = ['Alley', 'Asphalt', 'Block', 'Corner', 'Curb', 'Gutter', 'Midnight', 'Smoke', 'Stoop', 'Tarmac'], W2 = ['Saint', 'Jackal', 'Prophet', 'Mule', 'Drifter', 'Outlaw', 'Reaper', 'Crow', 'Wolf', 'Hustle', 'Ghoul', 'Bishop', 'Coyote', 'Deacon', 'Grifter', 'Hound', 'Jester', 'Lynx', 'Mongrel', 'Nomad'];
  const BIKES = []; KINDS.forEach((k, ki) => { for (let v = 0; v < 20; v++) { const i = ki * 20 + v, c1 = PAL[(v * 7 + ki * 3) % 20], c2 = PAL[(v * 11 + ki * 5 + 3) % 20], cc = [250, 450, 600, 650, 750, 883, 900, 1000, 1100, 1300, 1800, 2000][(v + ki) % 12];
    const price = Math.round(k[2] * (0.6 + v * 0.09) / 500) * 500, hp = Math.round(k[3] * (0.75 + v * 0.03));
    BIKES.push({ id: 'b' + i, kind: k[0], kindName: k[1], name: W1[(v + ki * 3) % 10] + ' ' + W2[(v * 3 + ki) % 20] + ' ' + cc, price, hp, c1, c2: c2 === c1 ? PAL[(v + 9) % 20] : c2,
      chrome: v % 3 !== 1, wheel: ['spoke', 'mag', 'gold', 'black'][(v + ki) % 4], pipes: v % 2, stripe: v % 5 === 0 ? 1 : v % 5 === 3 ? 2 : 0, wf: k[4][0], wb: k[4][1], seat: ['#111', '#5a3a1a', '#7a0f22', '#e5e7eb'][(v + ki * 2) % 4], tall: v % 4 === 2 }); } });
  const byId = id => BIKES.find(b => b.id === id) || null;

  // ---------- building one: length along x (the front is +x), the wheels sit on the ground ----------
  function build(W3, id) { const b = byId(id) || BIKES[0], m = W3.m, g = W3.group(), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 1.6, shin: 90, outline: 0.012 }, o || {}));
    const paint = toon(b.c1, { spec: 2.8, shin: 200 }), paint2 = toon(b.c2, { spec: 2.6, shin: 180 }), chrome = toon('#e6ecf2', { spec: 3.4, shin: 240 }), blk = toon('#16171a', { spec: 0.8 }), metal = b.chrome ? chrome : blk, tire = toon('#121214', { spec: 0.3 }), seat = toon(b.seat, { spec: 0.6 });
    const B = (mat, p, s, r) => { g.kids.push(W3.node(m('box', box(1, 1, 1)), mat, p, r || [0, 0, 0], s)); }, C = (mat, p, s, r) => { g.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 20)), mat, p, r || [0, 0, 0], s)); }, S = (mat, p, s) => { g.kids.push(W3.node(m('sph', sphere(12)), mat, p, [0, 0, 0], s)); };
    const k = b.kind, rake = k === 'chopper' ? 1.15 : k === 'drag' ? 0.75 : 0.5, wb = k === 'chopper' ? 2.3 : k === 'drag' ? 2.4 : k === 'bagger' ? 1.75 : 1.55, fx = wb / 2, rx = -wb / 2, rf = b.wf, rb = b.wb * (k === 'drag' || k === 'bobber' ? 1.04 : 1);
    const wheel = (x, r, fat) => { const wg = W3.group([x, r, 0]); g.kids.push(wg); wg.kids.push(W3.node(m('bkTire', torus(1, 0.3, 24, 10)), tire, [0, 0, 0], [Math.PI / 2, 0, 0], [r * 0.82, (fat ? 1.7 : k === 'dirt' ? 1.3 : 1) * r * 0.82, r * 0.82]));
      const rm = b.wheel === 'gold' ? toon('#e1b33c', { spec: 3, shin: 220 }) : b.wheel === 'black' ? blk : chrome; wg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 20)), rm, [0, 0, -0.03], [Math.PI / 2, 0, 0], [r * 0.6, 0.06, r * 0.6]));
      if (b.wheel === 'spoke') for (let i = 0; i < 12; i++) wg.kids.push(W3.node(m('box', box(1, 1, 1)), chrome, [0, 0, 0.04], [0, 0, i / 12 * Math.PI], [r * 1.25, 0.012, 0.012])); else for (let i = 0; i < 5; i++) wg.kids.push(W3.node(m('box', box(1, 1, 1)), rm, [0, 0, 0.04], [0, 0, i / 5 * Math.PI], [r * 1.15, 0.05, 0.03]));
      wg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 12)), chrome, [0, 0, -0.07], [Math.PI / 2, 0, 0], [0.06, 0.14, 0.06])); return wg; };
    const wF = wheel(fx, rf), wB = wheel(rx, rb, k === 'drag' || k === 'bobber' || k === 'cruiser');
    // frame, forks, swingarm, engine
    const hy = rb + (k === 'dirt' || k === 'moto' || b.tall ? 0.75 : k === 'chopper' || k === 'cruiser' || k === 'bobber' ? 0.5 : 0.6), headX = fx - Math.sin(rake) * 0.85, headY = rf + Math.cos(rake) * 0.85;
    for (const z of [-0.09, 0.09]) C(metal, [fx, rf, z], [0.035, 0.9, 0.035], [0, 0, rake]);
    B(blk, [(rx + 0.2 + headX) / 2, (rb + 0.2 + headY) / 2 - 0.05, 0], [Math.hypot(headX - rx, headY - rb) * 0.9, 0.07, 0.07], [0, 0, Math.atan2(headY - rb, headX - rx)]);
    for (const z of [-0.12, 0.12]) B(blk, [rx * 0.5, rb + 0.05, z], [wb * 0.5, 0.06, 0.04], [0, 0, 0.12]);
    if (k === 'drag') { B(chrome, [rx - 0.5, 0.12, 0], [0.9, 0.04, 0.04]); for (const z of [-0.12, 0.12]) C(blk, [rx - 0.95, 0.08, z], [0.06, 0.04, 0.06], [Math.PI / 2, 0, 0]); }
    const ey = rb + 0.18; B(b.chrome ? toon('#9ca3af', { spec: 2.4 }) : blk, [0.05, ey, 0], [0.5, 0.42, 0.34]); if (k === 'cruiser' || k === 'chopper' || k === 'bobber' || k === 'bagger') for (const s of [-1, 1]) C(chrome, [0.05 + s * 0.13, ey + 0.15, 0], [0.11, 0.32, 0.11], [0, 0, s * 0.5]);
    else for (let i = 0; i < 6; i++) B(metal, [-0.15 + i * 0.07, ey + 0.05, 0], [0.025, 0.36, 0.38]);
    // tank, seat, tail
    const ty = hy + 0.05, tl = k === 'cafe' ? 0.8 : k === 'chopper' ? 0.42 : 0.6; S(paint, [headX - tl * 0.45, ty, 0], [tl * 0.6, 0.17, 0.2]); if (b.stripe) B(paint2, [headX - tl * 0.45, ty + 0.12 + (b.stripe === 2 ? -0.06 : 0), 0], [tl * 0.9, 0.03, b.stripe === 1 ? 0.06 : 0.24]);
    const sx = headX - tl - (k === 'chopper' ? 0.5 : 0.25), sy = k === 'chopper' || k === 'bobber' || k === 'cruiser' ? hy - 0.12 : hy;
    B(seat, [sx, sy, 0], [k === 'bobber' ? 0.3 : 0.55, 0.09, 0.26]); if (k === 'cafe') S(paint, [sx - 0.3, sy + 0.05, 0], [0.14, 0.1, 0.12]);
    if (k === 'sport' || k === 'moto' || k === 'dirt') { B(paint2, [sx - 0.45, sy + 0.12, 0], [0.5, 0.1, 0.18], [0, 0, 0.25]); }
    if (k === 'chopper') { for (const z of [-0.1, 0.1]) B(chrome, [sx - 0.3, sy + 0.4, z], [0.03, 0.7, 0.03], [0, 0, -0.1]); B(chrome, [sx - 0.34, sy + 0.75, 0], [0.03, 0.03, 0.22]); }
    // fenders
    if (k !== 'bobber' && k !== 'drag') { B(k === 'dirt' || k === 'moto' ? paint2 : paint, [fx, rf + rf + 0.05 + (k === 'dirt' ? 0.15 : 0), 0], [rf * 1.3, 0.04, 0.16], [0, 0, 0.1]); } B(paint, [rx, rb * 2 + 0.04, 0], [rb * (k === 'bobber' ? 0.8 : 1.2), 0.04, 0.2], [0, 0, -0.15]);
    // fairing, windshield, light, bars
    if (k === 'sport' || k === 'drag') { B(paint, [headX + 0.12, headY - 0.18, 0], [0.42, 0.5, 0.36], [0, 0, -0.4]); B(paint2, [headX - 0.1, ey + 0.05, 0], [0.7, 0.3, 0.38]); B(W3.mat('#9fc4e8', { alpha: 0.5, blend: true, spec: 3 }), [headX + 0.02, headY + 0.12, 0], [0.04, 0.22, 0.26], [0, 0, -0.6]); }
    if (k === 'bagger') { B(paint, [headX + 0.1, headY - 0.05, 0], [0.3, 0.5, 0.7], [0, 0, -0.2]); B(W3.mat('#9fc4e8', { alpha: 0.45, blend: true, spec: 3 }), [headX + 0.02, headY + 0.36, 0], [0.04, 0.32, 0.6], [0, 0, -0.3]); for (const z of [-1, 1]) B(paint, [rx + 0.15, rb + 0.25, z * 0.27], [0.6, 0.35, 0.18]); B(paint2, [rx - 0.15, sy + 0.25, 0], [0.4, 0.3, 0.42]); }
    if (k === 'dirt' || k === 'moto') { B(toon('#f4f4f2'), [headX + 0.12, headY - 0.1, 0], [0.04, 0.24, 0.22], [0, 0, -0.3]); }
    if (k === 'fighter' || k === 'cafe' || k === 'cruiser' || k === 'chopper' || k === 'bobber' || k === 'dirt' || k === 'moto') S(toon('#fff7cc', { spec: 3 }), [headX + 0.16, headY - 0.05, 0], [0.09, 0.09, 0.09]);
    const barY = headY + (k === 'chopper' ? 0.55 : k === 'cruiser' || k === 'bagger' ? 0.2 : k === 'sport' || k === 'cafe' || k === 'drag' ? -0.08 : 0.12);
    if (k === 'chopper') for (const z of [-1, 1]) B(chrome, [headX, headY + 0.28, z * 0.2], [0.03, 0.55, 0.03], [z * 0.25, 0, 0]);
    B(metal, [headX - 0.05, barY, 0], [0.04, 0.04, k === 'sport' || k === 'cafe' || k === 'drag' ? 0.5 : 0.72]); for (const z of [-1, 1]) B(blk, [headX - 0.05, barY, z * (k === 'sport' || k === 'cafe' || k === 'drag' ? 0.27 : 0.38)], [0.06, 0.06, 0.1]);
    // pipes
    const pip = b.pipes ? chrome : toon('#3a3d42', { spec: 2 });
    if (k === 'moto' || k === 'dirt') C(pip, [rx + 0.3, ey + 0.35, 0.2], [0.05, 0.75, 0.05], [0, 0, Math.PI / 2 + 0.25]);
    else if (k === 'sport' && b.pipes) C(pip, [sx - 0.25, sy - 0.05, 0], [0.07, 0.4, 0.07], [0, 0, Math.PI / 2 + 0.4]);
    else for (const dz of (b.pipes || k === 'cruiser' || k === 'bagger' ? [0.2, 0.26] : [0.2])) C(pip, [0.3, ey - 0.12 + (dz - 0.2) * 1.4, dz], [0.045, wb * 0.75, 0.045], [0, 0, Math.PI / 2 + 0.04]);
    g.wheels = [wF, wB]; g.L = wb + rf + rb; g.W = 0.8; g.seat = [sx, sy + 0.05, 0]; g.bars = [headX - 0.05, barY, 0]; return g; }

  // ---------- the showroom ----------
  const X = { on: false, kind: 'sport', pick: null, t: 0, scene: null };
  function shop() { const a = A(); if (!a || !root.CITY) return; const S = a.state(); X.on = true; X.pick = S.bike || null; X.kind = X.pick ? byId(X.pick).kind : 'sport'; root.CITY.sub({ build: scene, frame, close: () => { X.on = false; const u = document.getElementById('bkUI'); if (u) u.remove(); } }); ui(); }
  function scene(W3) { const m = W3.m, sc = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.4, shin: 30, outline: 0.01 }, o || {}));
    const fl = W3.canvasTex('bkFloor', 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#e5e7eb'; x.fillRect(i * 32, j * 32, 32, 32); } });
    sc.kids.push(W3.node(m('plane40', G3.plane(40, 40)), W3.mat([1, 1, 1], { tex: fl, spec: 1.4, shin: 80 })));
    const wall = W3.canvasTex('bkWall', 512, 256, (x, w, h) => { x.fillStyle = '#1a1a1e'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.shadowBlur = 18; x.shadowColor = '#f97316'; x.fillStyle = '#fff'; x.font = '900 52px Impact, sans-serif'; x.fillText('TWO WHEEL KINGS', w / 2, 80); x.font = '800 22px Impact, sans-serif'; x.fillStyle = '#fdba74'; x.fillText('NORTHSIDE · 200 BIKES · NO TWO ALIKE · CASH ONLY', w / 2, 120);
      for (let i = 0; i < 7; i++) { x.fillStyle = '#2a2a30'; x.fillRect(20 + i * 70, 160, 56, 70); x.fillStyle = PAL[i * 3 % 20]; x.beginPath(); x.ellipse(48 + i * 70, 200, 18, 10, 0, 0, 7); x.fill(); } });
    sc.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat([1, 1, 1], { tex: wall, unlit: true }), [0, 4, -8], [0, 0, 0], [24, 8, 0.2]));
    for (const sx of [-1, 1]) sc.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#26262c'), [sx * 11, 4, 0], [0, 0, 0], [0.2, 8, 18]));
    sc.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 40)), toon('#f97316', { spec: 1.2 }), [0, 0.02, 0], [0, 0, 0], [2.4, 0.06, 2.4]));
    // other bikes lined up along the walls
    for (let i = 0; i < 8; i++) { const nb = build(W3, BIKES[(i * 23 + 5) % 200].id), side = i < 4 ? -1 : 1; nb.pos = [side * 8.5, 0, -5 + (i % 4) * 3]; nb.rot = [0, side * Math.PI / 2, 0]; sc.kids.push(nb); }
    const spin = W3.group([0, 0.06, 0]); sc.kids.push(spin); const bk = build(W3, X.pick || BIKES[0].id); bk.scl = [1.6, 1.6, 1.6]; spin.kids.push(bk); sc.spin = spin;
    for (const lx of [-3, 3]) { sc.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#fff7ed', { unlit: true }), [lx, 7.4, 0], [0, 0, 0], [2.6, 0.06, 0.4])); }
    W3.scene = sc; W3.table = W3.group(); W3.cardLayer = W3.group(); sc.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); sc.kids.push(W3.itemLayer); X.scene = sc; return sc; }
  function frame(dt) { const a = A(); X.t += dt; if (X.scene && X.scene.spin) X.scene.spin.rot = [0, -0.5 + X.t * 0.3, 0]; if (a) a.camTo([0, 3.4, 6.4], [0, -0.8, 0], 46); }
  function ui() { let u = document.getElementById('bkUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'bkUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff'; document.body.appendChild(u); paint(); }
  function paint() { const u = document.getElementById('bkUI'), a = A(); if (!u || !a) return; const S = a.state(), own = id => a.isOwner() || !!S.vip || !!(S.own && S.own['bike:' + id]), p = X.pick && byId(X.pick);
    u.innerHTML = '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;right:10px;display:flex;gap:8px;align-items:center"><button class="btn ghost" id="bkBack" style="pointer-events:auto;width:auto;padding:6px 12px">‹ Back</button><div style="flex:1;text-align:right;background:rgba(0,0,0,.55);border-radius:12px;padding:5px 10px;font-weight:800">' + (p ? esc(p.name) + ' · 🐎 ' + p.hp + ' hp · ' : '') + coin(S.coins) + '</div></div>' +
      '<div style="position:absolute;left:0;right:0;bottom:0;pointer-events:auto;background:linear-gradient(180deg,rgba(10,10,14,.92),#07070a);border-top:2px solid #f97316;border-radius:16px 16px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom))">' +
      '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px">' + KINDS.map(k => '<button class="btn ' + (k[0] === X.kind ? 'green' : 'ghost') + '" data-k="' + k[0] + '" style="width:auto;padding:6px 10px;white-space:nowrap">' + k[1] + '</button>').join('') + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:24vh;overflow-y:auto">' + BIKES.filter(b => b.kind === X.kind).map(b => '<button class="btn ' + (b.id === X.pick ? 'purple' : 'ghost') + '" data-b="' + b.id + '" style="display:block;width:100%;text-align:left;padding:7px 9px;font-size:13px;line-height:1.25"><span style="display:inline-block;width:10px;height:10px;border-radius:5px;background:' + b.c1 + ';border:1px solid #fff;margin-right:4px"></span><b>' + esc(b.name) + '</b><br><small>🐎 ' + b.hp + ' hp · ' + (own(b.id) ? (S.bike === b.id ? '✅ riding it' : '✅ yours') : coin(b.price)) + '</small></button>').join('') + '</div>' +
      (p ? '<button class="btn green" id="bkBuy" style="width:100%;margin-top:8px">' + (own(p.id) ? (S.bike === p.id ? '✅ This is your ride' : '🏍️ Ride this one') : '💰 Buy it · ' + coin(p.price)) + '</button>' : '<p class="sub" style="margin:8px 0 0">Tap a bike to see it up close.</p>') + '</div>';
    u.querySelector('#bkBack').onclick = () => { a.sfx('click'); root.CITY.endSub(); };
    u.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { a.sfx('click'); X.kind = b.dataset.k; paint(); });
    u.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { a.sfx('click'); X.pick = b.dataset.b; a.rebuild(); paint(); });
    const buy = u.querySelector('#bkBuy'); if (buy) buy.onclick = () => { const b = byId(X.pick); if (!b) return; S.own = S.own || {};
      if (!own(b.id)) { if (!a.isOwner()) { if ((S.coins || 0) < b.price) { a.toast('You need ' + coin(b.price) + '.'); return; } S.coins -= b.price; } S.own['bike:' + b.id] = 1; a.sfx('win'); a.toast('🏍️ The ' + b.name + ' is yours.', 2500); }
      S.bike = b.id; a.save(); a.paintCoins(); a.cloud(); paint(); }; }

  root.BIKES = { LIST: BIKES, KINDS, byId, build, shop, power: id => { const b = byId(id); return b ? { hp: b.hp, nos: 0, mass: 0.35 } : null; } };
})(window);
