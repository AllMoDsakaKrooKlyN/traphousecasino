/* Northside: the chop shop and the body shop, and getting your car jacked.
   - Chop shop: motors, pipes, nitrous and alarms that are only sold in Northside. They all show on the car (a blower sticking
     out the hood, side pipes, bottles in the back seat) and the horsepower counts on the drag strip.
   - Carjacking (only with "All the way hood" on): leave your car with no alarm and somebody might take it. The police always
     find it and bring it back, but it comes back dirty with the glass busted and the rims bent. Fix it at the Northside body shop.
   Try anything on before you buy it: your car sits on the lift and changes as you tap. */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3 || !root.CARS) return;
  const { sphere, cylinder, box } = G3;
  const CARS = root.CARS, A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  const SHOP = ['c_motor', 'c_pipes', 'c_nos', 'c_alarm'];
  const X = { on: false, kind: 'chop', tab: 'c_motor', pick: null, t: 0, scene: null };
  const hood = () => { try { return A().state().set.hood !== false; } catch (e) { return true; } };
  const spec = (k, v) => (CARS.byId(k, v) || [0, 0, 0, {}])[3];

  // ---------- what the parts look like on the car ----------
  function deco(W3, g, c) { const d = g.dims; if (!d) return; const m = W3.m, body = g.body, toon = (col, o) => W3.mat(col, Object.assign({ toon: 2, spec: 1.1, shin: 60, outline: 0.01 }, o || {}));
    const chrome = toon('#e6ecf2', { spec: 3.4, shin: 220 }), black = toon('#141416', { spec: 0.6 }), alu = toon('#b8bec6', { spec: 2.4, shin: 160 });
    const B = (mat, p, s, r) => { const n = W3.node(m('box', box(1, 1, 1)), mat, p, r || [0, 0, 0], s); body.kids.push(n); return n; };
    const C = (mat, p, s, r) => { const n = W3.node(m('cyl', cylinder(1, 1, 1, 20)), mat, p, r || [0, 0, 0], s); body.kids.push(n); return n; };
    const S = (mat, p, s) => { const n = W3.node(m('sph', sphere(10)), mat, p, [0, 0, 0], s); body.kids.push(n); return n; };
    const { y0, Hh, L, Wd, cx, cl, ch } = d, top = y0 + Hh, hx0 = cx + cl / 2, hx1 = L / 2, hc = (hx0 + hx1) / 2, hl = Math.max(0.6, hx1 - hx0);
    const mo = spec('c_motor', c.c_motor).look, pi = spec('c_pipes', c.c_pipes), nos = spec('c_nos', c.c_nos).nos || 0, dmg = spec('c_dmg', c.c_dmg).d;
    // motors
    if (mo === 'stacks') { B(toon('#2a2d33'), [hc, top + 0.05, 0], [hl * 0.6, 0.1, 0.7]); for (let i = 0; i < 8; i++) { C(chrome, [hc - 0.39 + (i % 4) * 0.26, top, (i < 4 ? -1 : 1) * 0.18], [0.09, 0.42, 0.09]); C(toon('#111'), [hc - 0.39 + (i % 4) * 0.26, top + 0.42, (i < 4 ? -1 : 1) * 0.18], [0.07, 0.01, 0.07]); } }
    if (mo === 'scoop') { B(black, [hc, top + 0.16, 0], [hl * 0.6, 0.32, Wd * 0.4], [0, 0, -0.06]); B(toon('#050505'), [hc + hl * 0.3, top + 0.2, 0], [0.03, 0.24, Wd * 0.34]); }
    if (mo === 'turbo') { C(alu, [hx1 + 0.05, y0 + Hh * 0.45, Wd * 0.22], [0.18, 0.16, 0.18], [0, 0, Math.PI / 2]); C(chrome, [hx1 - 0.3, y0 + Hh * 0.75, Wd * 0.22], [0.06, 0.45, 0.06], [0, 0, Math.PI / 2]); C(chrome, [hc, top, Wd * 0.22], [0.06, 0.18, 0.06]); }
    if (mo === 'twin') for (const z of [-1, 1]) { C(alu, [hc, top - 0.05, z * Wd * 0.25], [0.28, 0.42, 0.28]); C(toon('#111'), [hc, top + 0.37, z * Wd * 0.25], [0.18, 0.02, 0.18]); C(chrome, [hc - 0.2, top + 0.08, z * Wd * 0.25], [0.05, 0.35, 0.05], [0, 0, Math.PI / 2]); }
    const blower = (zc, pol) => { const w = zc ? 0.5 : 0.72, steel = toon(pol ? '#cfd6de' : '#8f98a3', { spec: 3, shin: 200 }); B(toon('#2a2d33', { spec: 1 }), [hc, top + 0.06, zc], [hl * 0.6, 0.12, w + 0.1]); B(steel, [hc, top + 0.3, zc], [hl * 0.48, 0.42, w]); for (let k = 0; k < 7; k++) B(toon('#5b636e', { spec: 2 }), [hc - hl * 0.2 + k * hl * 0.066, top + 0.52, zc], [0.03, 0.05, w + 0.04]);
      B(black, [hc + hl * 0.25, top + 0.3, zc], [0.05, 0.46, 0.24]); C(toon('#c8102e', { spec: 2 }), [hc + hl * 0.27, top + 0.3, zc], [0.12, 0.05, 0.12], [0, 0, Math.PI / 2]);
      if (pol) { B(chrome, [hc, top + 0.78, zc], [hl * 0.42, 0.42, w * 0.9]); B(toon('#0a0a0a'), [hc + hl * 0.21 + 0.01, top + 0.78, zc], [0.02, 0.34, w * 0.78]); for (let k = 0; k < 4; k++) B(chrome, [hc + hl * 0.22, top + 0.66 + k * 0.08, zc], [0.02, 0.015, w * 0.78]); } else { B(black, [hc, top + 0.66, zc], [hl * 0.4, 0.3, w * 0.8]); B(toon('#050505'), [hc + hl * 0.2 + 0.01, top + 0.66, zc], [0.02, 0.22, w * 0.66]); } };
    if (mo === 'blower') blower(0, 0); if (mo === 'blower2') blower(0, 1); if (mo === 'monster') { blower(-Wd * 0.22, 1); blower(Wd * 0.22, 1); }
    if (mo === 'tunnel') { B(toon('#8f98a3', { spec: 3 }), [hc, top + 0.4, 0], [hl * 0.36, 0.8, 0.52]); for (const dx of [-0.22, 0.22]) { B(toon('#5b636e', { spec: 2 }), [hc + dx, top + 0.88, 0], [0.34, 0.18, 0.4]); C(chrome, [hc + dx, top + 0.97, 0], [0.26, 0.08, 0.26]); C(black, [hc + dx, top + 1.05, 0], [0.18, 0.02, 0.18]); } }
    if (mo === 'headers') for (const z of [-1, 1]) for (let k = 0; k < 3; k++) C(chrome, [d.wheels[0].pos[0] - 0.45 - k * 0.12, y0 + 0.05, z * (Wd / 2 + 0.03)], [0.05, 0.3, 0.05], [0.3 * z, 0, 0]);
    // pipes
    const pc = pi.chrome || ['zoomies', 'headerx', 'stackx'].includes(pi.look) ? chrome : toon('#4a5058', { spec: 2 });
    if (pi.look === 'side') for (const z of [-1, 1]) { C(pc, [-L * 0.28, y0 + 0.02, z * (Wd / 2 + 0.1)], [0.09, L * 0.5, 0.09], [0, 0, -Math.PI / 2]); B(toon('#111'), [L * 0.22, y0 + 0.02, z * (Wd / 2 + 0.1)], [0.02, 0.14, 0.14]); }
    if (pi.look === 'zoomies') for (const z of [-1, 1]) for (let k = 0; k < 4; k++) C(pc, [d.wheels[0].pos[0] - 0.55 - k * 0.14, y0 + Hh * 0.55, z * (Wd / 2 + 0.02)], [0.05, 0.42, 0.05], [z * -0.5, 0, 0.55]);
    if (pi.look === 'dumps') for (const z of [-1, 1]) C(pc, [d.wheels[0].pos[0] - 0.6, y0 - 0.25, z * (Wd / 2 - 0.12)], [0.08, 0.3, 0.08], [0, 0, 0]);
    if (pi.look === 'stackx') for (const z of [-1, 1]) { C(pc, [cx - cl / 2 - 0.15, y0 + 0.2, z * (Wd / 2 - 0.15)], [0.1, Hh + ch + 0.9, 0.1]); C(black, [cx - cl / 2 - 0.15, y0 + Hh + ch + 1.1, z * (Wd / 2 - 0.15)], [0.11, 0.05, 0.11]); }
    if (pi.look === 'flame') for (const z of [-0.3, 0.3]) { C(chrome, [-L / 2 - 0.05, y0 + 0.2, z * Wd], [0.09, 0.2, 0.09], [0, 0, Math.PI / 2]); const f = W3.node(m('carCone', cylinder(0.02, 1, 1, 12)), W3.mat('#ff7a1a', { unlit: true, alpha: 0.75, blend: true }), [-L / 2 - 0.25, y0 + 0.2, z * Wd], [0, 0, Math.PI / 2], [0.16, 0.6, 0.16]); body.kids.push(f); (g.anim.flames = g.anim.flames || []).push(f); }
    if (pi.look === 'headerx') for (const z of [-1, 1]) for (let k = 0; k < 4; k++) C(pc, [hc - 0.3 + k * 0.2, top - 0.05, z * (Wd / 2 - 0.12)], [0.05, 0.34, 0.05], [z * 0.7, 0, 0]);
    // nitrous: blue bottles laid in the back seat (or the bed)
    for (let i = 0; i < nos; i++) { const bxp = d.truck ? -L * 0.3 : cx - cl * 0.25, by = d.truck ? y0 + Hh + 0.12 : y0 + Hh + 0.2, bz = (i - (nos - 1) / 2) * 0.32; C(toon('#1d4ed8', { spec: 2.6, shin: 160 }), [bxp - 0.35, by, bz], [0.12, 0.7, 0.12], [0, 0, -Math.PI / 2]); C(chrome, [bxp + 0.35, by, bz], [0.05, 0.1, 0.05], [0, 0, -Math.PI / 2]); }
    // jacked: mud, busted glass, a bag taped on a window, bent rims, a dented hood, scratches
    if (dmg) { const mud = toon('#5a4128', { spec: 0.1, outline: 0 }), mud2 = toon('#3d2c1b', { spec: 0.1, outline: 0 }); let s = 17; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < 22; i++) { const z = (r() < 0.5 ? -1 : 1) * (Wd / 2 + 0.006), x = (r() - 0.5) * L * 0.95, y = y0 + 0.05 + r() * Hh * 0.75; B(r() < 0.5 ? mud : mud2, [x, y, z], [0.12 + r() * 0.5, 0.06 + r() * 0.22, 0.012]); }
      for (let i = 0; i < 10; i++) B(r() < 0.5 ? mud : mud2, [hc + (r() - 0.5) * hl * 0.8, top + 0.006, (r() - 0.5) * Wd * 0.8], [0.12 + r() * 0.35, 0.012, 0.1 + r() * 0.3]);
      if (!d.open) { const crack = W3.mat('#f8fafc', { unlit: true, alpha: 0.85, blend: true }), wx = hx0 + 0.01, wy = top + ch * 0.48; for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; B(crack, [wx, wy + Math.sin(a) * 0.15, -Wd * 0.15 + Math.cos(a) * 0.2], [0.01, 0.015, 0.45], [a, 0, 0]); }
        for (let k = 0; k < 3; k++) B(crack, [wx, wy, -Wd * 0.15], [0.01, 0.02 + k * 0.01, 0.01 + k * 0.1], [0, 0, 0]);
        B(toon('#0b0b0b', { spec: 0.9, outline: 0 }), [cx - cl * 0.15, wy, Wd * 0.455 + 0.01], [cl * 0.4, ch * 0.6, 0.02]); for (const dy of [-1, 1]) B(toon('#c8b88a', { outline: 0 }), [cx - cl * 0.15, wy + dy * ch * 0.3, Wd * 0.47], [cl * 0.44, 0.05, 0.01]); }
      for (const i of [0, 3]) { const w = d.wheels[i]; if (w) w.rot = [w.pos[2] > 0 ? 0.26 : -0.26, 0, 0.12]; }
      B(toon('#141414', { spec: 0.2, outline: 0 }), [hc, top + 0.004, Wd * 0.1], [hl * 0.5, 0.01, 0.06], [0, 0.4, 0]);
      for (let i = 0; i < 4; i++) B(W3.mat('#d1d5db', { unlit: true }), [-L * 0.2 + i * 0.4, y0 + Hh * 0.55 + i * 0.03, Wd / 2 + 0.008], [0.5, 0.012, 0.006], [0, 0, 0.15]); } }

  // ---------- how strong a car is (for the drag strip) ----------
  const BASE = { hoop: 90, old: 220, sedan: 180, lux: 260, low: 170, truck: 240, suv: 230, van: 150, bus: 120, sport: 380, top: 480 };
  function power(cfg) { const c = CARS.cfgOf(cfg), cls = CARS.classOf(c.c_car), it = CARS.byId('c_car', c.c_car), p = it ? it[2] : 0;
    let hp = (BASE[cls] || 180) + Math.min(250, Math.sqrt(p) * 0.6) + (spec('c_motor', c.c_motor).hp || 0) + (spec('c_pipes', c.c_pipes).hp || 0);
    if (spec('c_dmg', c.c_dmg).d) hp *= 0.85; return { hp: Math.round(hp), nos: spec('c_nos', c.c_nos).nos || 0, mass: cls === 'bus' ? 2.4 : cls === 'truck' || cls === 'suv' || cls === 'van' ? 1.5 : cls === 'sport' ? 0.85 : 1 }; }

  // ---------- carjacking: a check now and then while the app's open (hood on only) ----------
  const repairCost = cfg => { const c = CARS.cfgOf(cfg), it = CARS.byId('c_car', c.c_car), p = it ? it[2] : 0; return Math.max(1500, Math.min(80000, Math.round(p * 0.06 / 100) * 100)); };
  async function jackCheck() { const a = A(); if (!a || !hood() || X.on) return; const S = a.state(); if (!S.car || !S.car.c_car) return; const c = CARS.cfgOf(S.car);
    if (spec('c_dmg', c.c_dmg).d || Date.now() - (S.jackAt || 0) < 8 * 3600e3 || (S.jail && S.jail.until > Date.now())) return;
    const al = spec('c_alarm', c.c_alarm).al || 0; if (Math.random() > 0.05 * (1 - al)) return;
    if (document.querySelector('#bwUI,#hgUI,#poolUI,#drUI,#chUI')) return; // not in the middle of a game here
    S.jackAt = Date.now(); S.car.c_dmg = 'jacked'; a.save(); a.sfx('lose');
    await a.dialog('<h3>🚨 Your car got jacked</h3><p>You walked outside and your ' + esc((CARS.byId('c_car', c.c_car) || [0, 'car'])[1]) + ' was gone.</p>', [['😡 …', 'btn']]);
    await a.dialog('<h3>🚓 The police found it</h3><p>They found it a few blocks over and brought it back. It’s <b>dirty</b>, the <b>glass is busted</b> and the <b>rims are bent</b>.</p><p class="sub">Get it fixed at the body shop in Northside (🚏 Bus stop → Northside → 📍 Spots). About ' + coin(repairCost(S.car)) + '. A car alarm from the Northside chop shop stops this from happening.</p>', [['Got it', 'btn green']]);
    try { a.cloud(); } catch (e) {} }
  setTimeout(function loop() { try { jackCheck(); } catch (e) {} setTimeout(loop, 10 * 60e3); }, 90e3);

  // ---------- the shop: your car on the lift, the parts in a sheet at the bottom ----------
  const cfgNow = () => { const S = A().state(), c = Object.assign({}, CARS.cfgOf(S.car)); if (X.pick) c[X.pick[0]] = X.pick[1]; return c; };
  function shop() { open('chop'); } function body() { open('body'); }
  function open(kind) { const a = A(); if (!a || !root.CITY) return; X.on = true; X.kind = kind; X.pick = null; X.tab = 'c_motor'; root.CITY.sub({ build: scene, frame, close: () => { X.on = false; const u = document.getElementById('chUI'); if (u) u.remove(); } }); ui(); }
  function scene(W3) { const sc = CARS.garageScene(W3, cfgNow()); X.scene = sc; const m = W3.m, toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const sign = W3.canvasTex('chSign_' + X.kind, 512, 128, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowBlur = 20; x.shadowColor = X.kind === 'body' ? '#38bdf8' : '#ef4444'; x.fillStyle = '#fff'; x.font = '900 58px Impact, sans-serif'; x.fillText(X.kind === 'body' ? 'NORTHSIDE BODY & GLASS' : 'NORTHSIDE CHOP SHOP', w / 2, h / 2); });
    sc.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true }), [0, 6.4, -8.85], [0, 0, 0], [10, 2.5, 0.05]));
    if (X.kind === 'chop') { for (let i = 0; i < 3; i++) { sc.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#6b7280', { spec: 1.4 }), [-9 + i * 1.6, 0.6, -6], [0, 0.3 * i, 0], [1.2, 1.2, 0.9])); sc.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#9ca3af', { spec: 2 }), [-9 + i * 1.6, 1.4, -6], [0, 0.3 * i, 0], [0.7, 0.4, 0.5])); } // engines on stands
      for (let i = 0; i < 5; i++) sc.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 20)), toon('#1d4ed8', { spec: 2.4 }), [9 - i * 0.4, 0, -7.8], [0, 0, 0], [0.15, 1.3, 0.15])); } // nitrous bottles
    else for (let i = 0; i < 3; i++) sc.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#a5d8ff', { alpha: 0.45, blend: true }), [-9, 1.6 + i * 0.1, -7 + i * 0.8], [0, 0, 0.1], [1.6, 1, 0.05])); // windshields leaning on the wall
    W3.scene = sc; return sc; }
  function frame(dt) { const a = A(); X.t += dt; if (X.scene && X.scene.spin) X.scene.spin.rot = [0, -0.6 + X.t * 0.25, 0]; try { if (X.scene && X.scene.car) CARS.tick(X.scene.car, X.t, dt); } catch (e) {} if (a) a.camTo([0, 5, 9], [0, -1.4, 0], 46); }
  function ui() { let u = document.getElementById('chUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'chUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff'; document.body.appendChild(u); paint(); }
  function paint() { const u = document.getElementById('chUI'), a = A(); if (!u || !a) return; const S = a.state(), cur = CARS.cfgOf(S.car), carName = (CARS.byId('c_car', cur.c_car) || [0, 'your car'])[1];
    const top = '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;right:10px;display:flex;gap:8px;align-items:center"><button class="btn ghost" id="chBack" style="pointer-events:auto;width:auto;padding:6px 12px">‹ Back</button><div style="flex:1;text-align:right;background:rgba(0,0,0,.55);border-radius:12px;padding:5px 10px;font-weight:800">' + esc(carName) + ' · 🐎 ' + power(cfgNow()).hp + ' hp · ' + coin(S.coins) + '</div></div>';
    let sheet;
    if (X.kind === 'body') { const dm = spec('c_dmg', cur.c_dmg).d, cost = repairCost(S.car);
      sheet = '<h3 style="margin:0 0 6px">🩹 Northside Body & Glass</h3>' + (dm ? '<p style="margin:0 0 8px">Your car came back beat up: dirty, glass busted, rims bent. It runs a little slower like this.</p><button class="btn green" id="chFix" style="width:100%">🔧 Fix it all · ' + coin(cost) + '</button>' : '<p style="margin:0">Your car’s clean. Nothing to fix. 👌</p><p class="sub">If it ever gets jacked, the cops bring it back here beat up.</p>'); }
    else { const G = CARS.G[X.tab], sel = X.pick && X.pick[0] === X.tab ? X.pick[1] : cur[X.tab];
      sheet = '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px">' + SHOP.map(k => '<button class="btn ' + (k === X.tab ? 'green' : 'ghost') + '" data-tab="' + k + '" style="width:auto;padding:6px 10px;white-space:nowrap">' + CARS.G[k].name + '</button>').join('') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:26vh;overflow-y:auto">' + G.list.map(it => { const own = !it[2] || a.owned(X.tab, it[0]) || !!(S.own && S.own[X.tab + ':' + it[0]]), on = it[0] === sel, sp = it[3];
          return '<button class="btn ' + (on ? 'purple' : 'ghost') + '" data-v="' + it[0] + '" style="display:block;width:100%;text-align:left;padding:7px 9px;font-size:13px;line-height:1.25"><b>' + esc(it[1]) + '</b><br><small>' + (sp.hp ? '🐎 +' + sp.hp + ' hp · ' : sp.nos ? '💨 ' + sp.nos + ' shot' + (sp.nos > 1 ? 's' : '') + ' · ' : sp.al ? '🛡️ stops ' + Math.round(sp.al * 100) + '% · ' : '') + (own ? (cur[X.tab] === it[0] ? '✅ on your car' : '✅ yours') : coin(it[2])) + '</small></button>'; }).join('') + '</div>' +
        (X.pick ? (() => { const it = CARS.byId(X.pick[0], X.pick[1]), own = !it[2] || a.owned(X.pick[0], X.pick[1]) || !!(S.own && S.own[X.pick[0] + ':' + X.pick[1]]); return '<div style="display:flex;gap:6px;margin-top:8px"><button class="btn green" id="chBuy" style="flex:2">' + (own ? '✅ Put it on' : '💰 Buy & put on · ' + coin(it[2])) + '</button><button class="btn ghost" id="chUndo" style="flex:1">Take it off</button></div>'; })() : '<p class="sub" style="margin:8px 0 0">Tap a part to see it on your car.</p>'); }
    u.innerHTML = top + '<div style="position:absolute;left:0;right:0;bottom:0;pointer-events:auto;background:linear-gradient(180deg,rgba(10,10,14,.92),#07070a);border-top:2px solid ' + (X.kind === 'body' ? '#38bdf8' : '#ef4444') + ';border-radius:16px 16px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom))">' + sheet + '</div>';
    u.querySelector('#chBack').onclick = () => { a.sfx('click'); if (X.pick) { X.pick = null; } root.CITY.endSub(); };
    u.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { a.sfx('click'); X.tab = b.dataset.tab; X.pick = null; a.rebuild(); paint(); });
    u.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { a.sfx('click'); X.pick = [X.tab, b.dataset.v]; a.rebuild(); paint(); });
    const undo = u.querySelector('#chUndo'); if (undo) undo.onclick = () => { a.sfx('click'); S.car = S.car || {}; S.car[X.tab] = 'none'; X.pick = null; a.save(); a.rebuild(); paint(); };
    const buy = u.querySelector('#chBuy'); if (buy) buy.onclick = () => { const [k, v] = X.pick, it = CARS.byId(k, v); S.own = S.own || {}; const own = !it[2] || a.owned(k, v) || !!S.own[k + ':' + v];
      if (!own) { if (!a.isOwner()) { if ((S.coins || 0) < it[2]) { a.toast('You need ' + coin(it[2]) + '.'); return; } S.coins -= it[2]; } S.own[k + ':' + v] = 1; a.sfx('win'); a.toast('🔧 ' + it[1] + ' is on.', 2200); }
      S.car = S.car || {}; S.car[k] = v; X.pick = null; a.save(); a.paintCoins(); a.cloud(); a.rebuild(); paint(); };
    const fix = u.querySelector('#chFix'); if (fix) fix.onclick = () => { const cost = repairCost(S.car); if (!a.isOwner()) { if ((S.coins || 0) < cost) { a.toast('You need ' + coin(cost) + '.'); return; } S.coins -= cost; } S.car.c_dmg = 'none'; a.save(); a.paintCoins(); a.cloud(); a.sfx('win'); a.toast('✨ Good as new.', 2200); a.rebuild(); paint(); }; }

  root.CHOP = { deco, power, shop, body, repairCost, jackCheck, _X: X };
})(window);
