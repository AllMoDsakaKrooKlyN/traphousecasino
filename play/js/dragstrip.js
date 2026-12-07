/* The Strip on Kessler Ave (Northside): street drag racing. A straight stretch of hood street, a crowd on both sidewalks,
   and somebody standing between the two cars with both arms up. 3… 2… 1… and the arms come down. Go too early and you jumped.
   Shift when the needle hits the green, hit the nitrous if you got it. Race in your car or on your bike.
   Race for coins, or put your title up: win and their ride is yours, lose and yours is theirs. */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3 || !root.CARS) return;
  const { sphere, cylinder, box, capsule } = G3;
  const CARS = root.CARS, A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  const RIDER_RY = Math.PI / 2, LEN = 400, LANE = 2.4, GEARS = 4;
  const RACERS = ['Lil Turbo', 'Big Wheelie Mike', 'Slim Nitro', 'Pookie', 'Ray Ray', 'Two-Step Tony', 'Fast Freddie', 'Mookie', 'Smokey', 'Peanut', 'Junebug', 'Boogie'];
  const D = { on: false, st: 'menu', t: 0, me: null, op: null, bet: 0, pink: false, msg: '', scene: null, flag: null, cnt: 0, crowd: [] };

  // ---------- picking a race ----------
  async function open() { const a = A(); if (!a || !root.CITY) return; const S = a.state();
    const hasBike = !!(S.bike && root.BIKES && root.BIKES.byId(S.bike)), mine = CARS.cfgOf(S.car), myHp = root.CHOP ? root.CHOP.power(mine).hp : 200;
    let ride = 'car'; if (hasBike) { const r = await a.dialog('<h3>🏁 The Strip</h3><p>What you racing in?</p>', [['🚗 My car (🐎 ' + myHp + ' hp)', 'btn green'], ['🏍️ My bike (🐎 ' + root.BIKES.byId(S.bike).hp + ' hp)', 'btn purple'], ['‹ Back', 'btn ghost']]); if (r === 1) ride = 'bike'; else if (r !== 0) return; }
    const myPow = ride === 'bike' ? root.BIKES.power(S.bike) : root.CHOP.power(mine);
    // three people waiting to race: one slower, one about even, one faster
    const ops = [0.75, 1, 1.3].map((k, i) => { const nm = RACERS[(Math.floor(Date.now() / 600000) + i * 5) % RACERS.length], bike = ride === 'bike';
      if (bike) { const L = root.BIKES.LIST, b = L.reduce((best, x) => Math.abs(x.hp - myPow.hp * k) < Math.abs(best.hp - myPow.hp * k) ? x : best, L[(i * 37) % 200]); return { name: nm, bike: b.id, pow: root.BIKES.power(b.id), title: b.name }; }
      let best = null; for (let s = 0; s < 40; s++) { const c = CARS.randomCar(nm.length * 977 + s * 131 + i); const p = root.CHOP.power(c); if (!best || Math.abs(p.hp - myPow.hp * k) < Math.abs(best.p.hp - myPow.hp * k)) best = { c, p }; }
      const extra = Math.max(0, Math.round(myPow.hp * k - best.p.hp)); return { name: nm, cfg: best.c, pow: { hp: best.p.hp + extra, nos: i === 2 ? 1 : 0, mass: best.p.mass }, title: (CARS.byId('c_car', best.c.c_car) || [0, 'car'])[1], tuned: extra > 20 }; });
    const i = await a.dialog('<h3>🏁 Who you running?</h3><p class="sub">You: 🐎 ' + myPow.hp + ' hp' + (myPow.nos ? ' · 💨 ' + myPow.nos + ' shot' + (myPow.nos > 1 ? 's' : '') : '') + '</p>', ops.map((o, k) => ['<b>' + esc(o.name) + '</b> · ' + ['🟢 slower', '🟡 about even', '🔴 faster'][k] + '<br><small style="font-weight:600;opacity:.8">' + esc(o.title) + (o.tuned ? ' (built motor)' : '') + ' · 🐎 ' + o.pow.hp + ' hp</small>', 'btn']).concat([['‹ Back', 'btn ghost']]));
    const op = ops[i]; if (!op) return;
    const myId = mine.c_car, myItem = CARS.byId('c_car', myId), canPink = ride === 'car' && !a.isOwner() && myItem && myItem[2] > 0 && !!(S.own && S.own['c_car:' + myId]) && !S.vip;
    const BETS = [0, 500, 2500, 10000, 50000]; const j = await a.dialog('<h3>💰 What’s on it?</h3><p>You have ' + coin(S.coins) + '.</p>', BETS.map(b => [b ? coin(b) + ' (win double)' : 'Just for fun', 'btn']).concat(canPink && op.cfg ? [['📜 Pink slips: your ' + esc(myItem[1]) + ' for their ' + esc(op.title), 'btn red']] : []).concat([['‹ Back', 'btn ghost']]));
    if (j < 0 || j > BETS.length || (j === BETS.length && !(canPink && op.cfg))) return; let bet = 0, pink = false;
    if (j === BETS.length) { const ok = await a.dialog('<h3>📜 Run for titles?</h3><p>Win and their <b>' + esc(op.title) + '</b> is yours.</p><p><b>Lose and your ' + esc(myItem[1]) + ' is gone for good</b> (you’ll be back in a hooptie).</p>', [['📜 Run it', 'btn red'], ['Nah', 'btn ghost']]); if (ok !== 0) return; pink = true; }
    else { bet = BETS[j]; if (bet && !a.isOwner()) { if ((S.coins || 0) < bet) { a.toast('You don’t have ' + coin(bet) + '.'); return; } S.coins -= bet; a.save(); a.paintCoins(); } }
    start({ ride, myPow, op, bet, pink }); }

  function start(o) { const a = A(), S = a.state(); D.on = true; D.st = 'stage'; D.t = 0; D.bet = o.bet; D.pink = o.pink; D.nosT = 0; D.nosLeft = o.myPow.nos; D.msg = '';
    D.me = { ride: o.ride, pow: o.myPow, x: 0, v: 0, gear: 1, rpm: 0.15, done: 0, cfg: CARS.cfgOf(S.car), bike: S.bike, react: null, shifts: 0 };
    D.op = Object.assign({ x: 0, v: 0, gear: 1, rpm: 0.15, done: 0, react: 0.16 + Math.random() * 0.2, skill: 0.72 + Math.random() * 0.2 }, o.op, { nosLeft: o.op.pow.nos });
    root.CITY.sub({ build: scene, frame, close: () => { D.on = false; const u = document.getElementById('drUI'); if (u) u.remove(); } }); ui(); a.sfx('click'); }

  // ---------- the street ----------
  function scene(W3) { const m = W3.m, sc = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 24, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); sc.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', box(1, 1, 1)), mat, p, r, s);
    const cy = (mat, p, s) => add(m('cylC', (() => { const g = cylinder(1, 1, 1, 14); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, [0, 0, 0], s);
    let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const sky = W3.canvasTex('drSky', 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1426'); g.addColorStop(1, '#4a5d80'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.6 + ')'; x.fillRect(Math.random() * w, Math.random() * h * 0.5, 1, 1); } });
    add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), [LEN / 2, 40, -70], [Math.PI / 2, 0, 0], [LEN + 300, 1, 120]);
    add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), [LEN / 2, 40, 70], [Math.PI / 2, 0, Math.PI], [LEN + 300, 1, 120]);
    add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), [LEN + 120, 40, 0], [Math.PI / 2, 0, Math.PI / 2], [160, 1, 120]);
    add(m('thPlate', G3.plane(1, 1)), W3.mat('#0a1426', { unlit: true, twoSide: true }), [LEN / 2, 98, 0], [0, 0, 0], [LEN + 400, 1, 200]); // the night sky overhead
    const asph = W3.canvasTex('drAsph', 256, 256, (x, w, h) => { x.fillStyle = '#2b2c30'; x.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.07 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } x.strokeStyle = 'rgba(0,0,0,.5)'; for (let i = 0; i < 6; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (Math.random() - 0.5) * 50; py += (Math.random() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); } });
    for (let x = -60; x < LEN + 80; x += 40) add(m('drRoad', G3.plane(40, 14)), W3.mat([1, 1, 1], { tex: asph, spec: 0.2 }), [x + 20, 0, 0]);
    for (let x = -60; x < LEN + 80; x += 8) bx(W3.mat('#d6b84a', { unlit: true }), [x, 0.01, 0], [3.5, 0.01, 0.16]);
    // burnout marks at the start, the start line, the finish line with a banner
    for (const z of [-LANE, LANE]) for (const dz of [-0.6, 0.6]) bx(toon('#0b0b0c', { outline: 0 }), [-4, 0.012, z + dz], [10, 0.005, 0.35]);
    bx(W3.mat('#f8fafc', { unlit: true }), [0.2, 0.015, 0], [0.4, 0.01, 12]);
    const chk = W3.canvasTex('drChk', 64, 256, (x, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#fff'; x.fillRect(i * 32, j * 32, 32, 32); } });
    bx(W3.mat([1, 1, 1], { tex: chk, unlit: true }), [LEN, 0.015, 0], [1.2, 0.01, 12]);
    for (const z of [-7.4, 7.4]) cy(toon('#475569', { spec: 1 }), [LEN, 3.5, z], [0.15, 7, 0.15]);
    const ban = W3.canvasTex('drBan', 512, 96, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.fillStyle = '#fde047'; x.font = '900 60px Impact, sans-serif'; x.textAlign = 'center'; x.fillText('FINISH', w / 2, 70); });
    bx(W3.mat([1, 1, 1], { tex: ban, unlit: true }), [LEN, 6.6, 0], [0.1, 1.4, 14.8]);
    // sidewalks, curbs, buildings, streetlights, parked cars
    for (const s of [-1, 1]) { bx(toon('#8a8a86'), [LEN / 2, 0.12, s * 8.5], [LEN + 160, 0.24, 3]); bx(toon('#6b6b68'), [LEN / 2, 0.14, s * 7.05], [LEN + 160, 0.28, 0.2]); }
    const winT = (k, col) => W3.canvasTex('drWin' + k, 256, 256, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); for (let j = 0; j < h; j += 14) for (let i = (j / 14) % 2 * 14; i < w; i += 28) { x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(i, j, 27, 2); }
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = Math.random() < 0.45 ? '#fde68a' : '#1e293b'; x.fillRect(20 + i * 60, 20 + j * 60, 36, 40); x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(20 + i * 60, 58 + j * 60, 36, 4); }
      x.font = '900 30px Impact, sans-serif'; x.fillStyle = ['#ef4444', '#22c55e', '#facc15', '#a855f7'][k % 4]; x.fillText(['NO CAP', 'KESSLER', 'RIP BOOGIE', 'FREE EM'][k % 4], 30, 248); });
    const wm = [0, 1, 2, 3, 4, 5].map(k => W3.mat([1, 1, 1], { tex: winT(k, ['#6a3a2c', '#7c828a', '#5a4632', '#3f4a5a', '#7a5a40', '#4a3a3a'][k]), spec: 0.08 }));
    for (const s of [-1, 1]) for (let x = -40; x < LEN + 60; x += 12) { const h = 6 + rnd() * 10, k = Math.floor(rnd() * 6); bx(wm[k], [x + 6, h / 2, s * 15], [11.6, h, 10]); bx(toon('#1d1a18'), [x + 6, h + 0.15, s * 15], [12, 0.3, 10.4]); }
    for (const s of [-1, 1]) for (let x = 10; x < LEN; x += 40) { cy(toon('#2a2d33'), [x, 3.5, s * 7.6], [0.12, 7, 0.12]); bx(toon('#2a2d33'), [x, 7, s * 6.9], [0.12, 0.12, 1.6]); bx(W3.mat('#fff2c0', { unlit: true }), [x, 6.92, s * 6.3], [0.5, 0.08, 0.4]); }
    try { for (let i = 0; i < 6; i++) { const c = CARS.build(W3, CARS.randomCar(77 + i * 13)), g = W3.group([60 + i * 55 + rnd() * 10, 0, (i % 2 ? 1 : -1) * 6.1], [0, (i % 2 ? Math.PI : 0), 0]); g.kids.push(c); sc.kids.push(g); } } catch (e) {}
    // the crowd on both sidewalks, thick at the start and the finish (the close ones are real people, the far ones are just shapes)
    D.crowd = []; const shapeM = ['#1f2937', '#7f1d1d', '#1e3a8a', '#14532d', '#a16207', '#e5e7eb', '#111'].map(c => toon(c, { outline: 0.006 })), skin = ['#3f2416', '#5b3220', '#7a4628', '#9a5f38', '#b97a4c'].map(c => toon(c, { outline: 0.006 }));
    const look = k => { try { return root.ANIME.randomLook(() => ((k * 7919 + 13) % 997) / 997); } catch (e) { return {}; } };
    const person = (x, z, ry, full, k) => { const gp = W3.group([x, 0.24, z], [0, ry, 0]); sc.kids.push(gp);
      if (full) { try { const P = W3.buildPlayer(look(k)); if (P.parts && P.parts.fan) P.parts.fan.hidden = true; if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.62, 0]; P.scl = [0.62, 0.62, 0.62]; gp.kids.push(P); D.crowd.push({ P, ph: k }); return; } catch (e) {} }
      gp.kids.push(W3.node(m('drBody', capsule(0.28, 0.9, 10)), shapeM[k % 7], [0, 1.05, 0])); gp.kids.push(W3.node(m('sph', sphere(10)), skin[k % 5], [0, 1.9, 0], [0, 0, 0], [0.22, 0.25, 0.22])); D.crowd.push({ g: gp, ph: k }); };
    let k = 0; for (const s of [-1, 1]) { for (let x = -14; x < 40; x += 1.6) person(x + rnd() * 0.8, s * (7.9 + rnd() * 1.8), s > 0 ? Math.PI : 0, Math.abs(x - 3) < 9 && k % 2 === 0, k++);
      for (let x = LEN - 30; x < LEN + 16; x += 1.8) person(x + rnd() * 0.8, s * (7.9 + rnd() * 1.8), s > 0 ? Math.PI : 0, false, k++); for (let x = 50; x < LEN - 40; x += 9) person(x + rnd() * 4, s * (8 + rnd() * 1.6), s > 0 ? Math.PI : 0, false, k++); }
    // the person who starts it, standing on the line between the two lanes
    try { const P = W3.buildPlayer(Object.assign({}, look(999), { g: 'girl', outfit: 'track', color: 3, hat: 'none' })); if (P.parts && P.parts.fan) P.parts.fan.hidden = true; if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.8, 0]; P.scl = [0.8, 0.8, 0.8]; const fg = W3.group([1.2, 0, 0], [0, -Math.PI / 2, 0]); fg.kids.push(P); sc.kids.push(fg); D.flag = P; } catch (e) { D.flag = null; }
    // the two rides
    const mk = (who, z) => { let r; try { r = who.bike ? root.BIKES.build(W3, who.bike) : CARS.build(W3, who.cfg); } catch (e) { r = W3.group(); } const g = W3.group([0, 0, z]); g.kids.push(r);
      if (who.bike) { try { const P = W3.buildPlayer(who.me ? A().look() : look(String(who.name || 'x').length * 13)); if (P.parts && P.parts.fan) P.parts.fan.hidden = true; if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [-1.45, 0, 0]; l[1].rot = [1.5, 0, 0]; });
        if (P.parts && P.parts.arms) P.parts.arms.forEach(a2 => { a2.sh.rot = [-1.25, 0, 0]; a2.el.rot = [-0.2, 0, 0]; }); P.pos = [r.seat[0] + 0.05, r.seat[1] - 0.35, 0]; P.scl = [0.55, 0.55, 0.55]; P.rot = [0, RIDER_RY, 0]; g.kids.push(P); } catch (e) {} }
      sc.kids.push(g); return g; };
    D.me.g = mk(D.me.ride === 'bike' ? { bike: D.me.bike, me: 1 } : { cfg: D.me.cfg, me: 1 }, LANE); D.op.g = mk(D.op, -LANE); D.op.g.name = D.op.name;
    W3.scene = sc; W3.table = W3.group(); W3.cardLayer = W3.group(); sc.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); sc.kids.push(W3.itemLayer); D.scene = sc; return sc; }

  // ---------- the race ----------
  const top = p => 34 + p.hp / 9, accel = (p, gear) => (p.hp / 60) * (1.25 - gear * 0.12) / p.mass;
  function drive(r, dt, go) { if (!go || r.done) return; const p = r.pow; r.rpm = Math.min(1.08, r.rpm + dt * (1.35 - r.gear * 0.18));
    let a = accel(p, r.gear) * (r.rpm > 1 ? 0.25 : r.rpm < 0.35 ? 0.65 : 1) * (r.bog > 0 ? 0.45 : 1) * (1 - r.v / (top(p) * (r.gear / GEARS) * 1.08 + 4)); if (r.bog > 0) r.bog -= dt;
    if (r.nosT > 0) { r.nosT -= dt; a += 9; } r.v = Math.max(0, r.v + a * dt); r.x += r.v * dt; if (r.x >= LEN) { r.done = D.t; } }
  function shift(r, who) { if (r.gear >= GEARS || r.done) return; const q = r.rpm; r.gear++; r.shifts++;
    if (q < 0.72) { r.bog = 0.6; r.rpm = 0.35; if (who) say('Too early: it bogged.'); } else if (q > 1.0) { r.rpm = 0.5; if (who) say('Late: you hit the limiter.'); } else { r.rpm = q > 0.86 ? 0.62 : 0.55; if (who) say(q > 0.86 ? '🔥 Perfect shift!' : 'Good shift.'); } }
  function say(t) { D.msg = t; const el = document.getElementById('drMsg'); if (el) el.textContent = t; }
  function frame(dt) { const a = A(); if (!D.on || !a) return; D.t += dt; const me = D.me, op = D.op;
    // countdown: arms up at 3, 2, 1, then down
    if (D.st === 'stage') { const c = 3 - Math.floor(D.t / 1); if (c !== D.cnt) { D.cnt = c; if (c > 0) { big(String(c)); a.sfx('click'); } } if (D.t >= 3 + D.wait) { D.st = 'go'; D.goT = D.t; big('GO!'); a.sfx('win'); } }
    const up = D.st === 'stage', ar = D.flag && D.flag.parts && D.flag.parts.arms; if (ar) ar.forEach(x => { x.sh.rot = up ? [0, 0, x.s * 2.75] : [0, 0, x.s * 0.25]; x.el.rot = [0, 0, 0]; });
    const go = D.st === 'go' || D.st === 'done';
    if (D.st === 'go') { if (me.react === null) { me.rpm = Math.min(1.08, me.rpm + dt * 0.4); } else drive(me, dt, true);
      if (D.t - D.goT > op.react) { drive(op, dt, true); if (!op.done && op.gear < GEARS && op.rpm > 0.86 + (Math.random() - 0.5) * (1 - op.skill) * 0.5) shift(op, false); if (op.nosLeft && op.gear >= 2 && !op.nosT) { op.nosLeft--; op.nosT = 2.2; } }
      if (me.react === null && D.t - D.goT > 2.5) { me.react = 2.5; say('Asleep at the light.'); }
      if ((me.done || me.x > LEN + 30) && (op.done || op.x > LEN + 30)) finish(); else if (me.done && op.done) finish(); else if (D.t - D.goT > 40) finish(); }
    if (D.st === 'done' || D.st === 'jump') { for (const r of [me, op]) { r.v = Math.max(0, r.v - dt * 30); r.x += r.v * dt; } }
    for (const r of [me, op]) if (r.g) { r.g.pos[0] = r.x; const w = r.g.kids[0]; try { if (w && w.anim) CARS.tick(w, D.t, dt); } catch (e) {} const wl = w && (w.wheels || (w.dims && w.dims.wheels)); if (wl && r.v > 0.1) wl.forEach(wg => { wg.rot = [0, 0, -(r.x / 0.35)]; }); }
    // cheering crowd: arms up and down
    for (const c of D.crowd) if (c.P && c.P.parts && c.P.parts.arms) { const amp = go ? 1.2 : 0.3, s = Math.sin(D.t * (go ? 9 : 3) + c.ph); c.P.parts.arms.forEach(x => { x.sh.rot = [0, 0, x.s * (1.6 + s * amp)]; x.el.rot = [0, 0, x.s * 0.5]; }); }
    // the camera rides along behind and to the side of you
    const cx = Math.max(me.x, 0), lead = Math.max(me.x, op.x);
    if (D.st === 'stage') a.camTo([-10, 4.6, 6.6], [3, 1.2, 0], 50); else { const pos = [cx - 11, 4.4, LANE + 4.2], at = [Math.min(LEN + 10, (cx + lead) / 2 + 12), 1.2, 0]; a.camTo(pos, at, 52); try { const R = a.R(); if (R && D.st !== 'over') { R.cam.pos = pos.slice(); R.cam.at = at.slice(); } } catch (e) {} }
    try { const R = a.R(); if (R) R.cam.far = 700; } catch (e) {}
    paintHud(); }
  function big(t) { const el = document.getElementById('drBig'); if (!el) return; el.textContent = t; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'drPop .8s ease-out forwards'; }
  function gas() { const a = A(), me = D.me; if (D.st === 'stage') { D.st = 'jump'; me.react = -1; a.sfx('lose'); say('🚫 You jumped! You went before the arms came down.'); big('JUMP'); setTimeout(() => finish(true), 1500); return; }
    if (D.st === 'go' && me.react === null) { me.react = D.t - D.goT; say(me.react < 0.2 ? '⚡ Great launch (' + me.react.toFixed(2) + 's)' : 'Launch: ' + me.react.toFixed(2) + 's'); me.rpm = Math.min(me.rpm, 0.9); }
    else if (D.st === 'go') shift(me, true); }
  function nos() { const me = D.me; if (D.st !== 'go' || !D.nosLeft || me.nosT > 0 || me.react === null) return; D.nosLeft--; me.nosT = 2.4; A().sfx('win'); say('💨 NITROUS!'); }
  function finish(jumped) { if (D.st === 'over') return; const a = A(), S = a.state(), me = D.me, op = D.op; D.st = 'over';
    const myT = jumped ? Infinity : me.done ? me.done - D.goT : Infinity, opT = op.done ? op.done - D.goT : Infinity, win = myT < opT;
    let head = win ? '🏆 You took it' : '😤 ' + op.name + ' got you', line = (isFinite(myT) ? 'Your time: ' + myT.toFixed(2) + 's' : jumped ? 'You jumped the start.' : 'You didn’t finish.') + (isFinite(opT) ? ' · ' + op.name + ': ' + opT.toFixed(2) + 's' : ''), tail = '';
    if (D.pink) { const myId = me.cfg.c_car, myName = (CARS.byId('c_car', myId) || [0, 'car'])[1]; S.own = S.own || {};
      if (win) { S.own['c_car:' + op.cfg.c_car] = 1; tail = '📜 Their ' + op.title + ' is yours now. Pick it in the 🚗 Garage.'; }
      else { delete S.own['c_car:' + myId]; S.car = Object.assign({}, S.car, { c_car: 'hoop1' }); tail = '📜 They drove off in your ' + myName + '. You’re back in the hooptie.'; } }
    else if (D.bet) { if (win) { if (!a.isOwner()) S.coins = (S.coins || 0) + (D.bet + Math.round(D.bet * 0.4)); tail = 'You won ' + coin((D.bet + Math.round(D.bet * 0.4))) + '!'; } else tail = 'They took your ' + coin(D.bet) + '.'; }
    try { root.PROFILE && root.PROFILE.rec('drag', win ? 'w' : 'l', D.pink ? 0 : win ? D.bet : -D.bet); } catch (e) {}
    a.save(); a.paintCoins(); a.cloud(); a.sfx(win ? 'win' : 'lose'); D.st = jumped ? 'jump' : 'done';
    setTimeout(async () => { const i = await a.dialog('<h3>' + esc(head) + '</h3><p>' + esc(line) + '</p>' + (tail ? '<p><b>' + esc(tail) + '</b></p>' : ''), [['🔁 Run another', 'btn green'], ['Done', 'btn ghost']]); root.CITY.endSub(); if (i === 0) setTimeout(open, 300); }, 1600); }

  // ---------- the screen: GAS / SHIFT, nitrous, the tach ----------
  function ui() { let u = document.getElementById('drUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'drUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff;user-select:none';
    D.wait = 0.4 + Math.random() * 1.2; D.cnt = 0;
    u.innerHTML = '<style>@keyframes drPop{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}25%{transform:translate(-50%,-50%) scale(1.15);opacity:1}100%{transform:translate(-50%,-50%) scale(1);opacity:0}}</style>' +
      '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;display:flex;gap:8px;align-items:center"><button class="btn ghost" id="drQuit" style="pointer-events:auto;width:auto;padding:6px 12px">‹ Leave</button><div id="drMsg" style="background:rgba(0,0,0,.6);border-radius:12px;padding:6px 12px;font-weight:800;color:#fde68a">Get ready. Hit GAS when the arms drop.</div></div>' +
      '<div id="drBig" style="position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);font:900 96px Impact,system-ui;color:#fde047;text-shadow:0 0 30px #000,0 4px 0 #000;opacity:0"></div>' +
      '<div id="drHud" style="position:absolute;top:calc(max(10px,env(safe-area-inset-top)) + 46px);right:10px;background:rgba(0,0,0,.6);border-radius:12px;padding:8px 10px;min-width:170px;font-size:13px"></div>' +
      '<div style="position:absolute;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 14px);display:flex;justify-content:space-between;align-items:flex-end;padding:0 14px">' +
      '<button id="drNos" class="btn" style="pointer-events:auto;width:96px;height:96px;border-radius:48px;background:radial-gradient(#60a5fa,#1d4ed8);border:3px solid #bfdbfe;font:900 16px system-ui;color:#fff">💨<br>NOS</button>' +
      '<div style="flex:1;margin:0 14px 10px"><div style="height:22px;background:#111;border-radius:11px;overflow:hidden;position:relative;border:2px solid #444"><div style="position:absolute;left:86%;width:14%;top:0;bottom:0;background:#16a34a"></div><div style="position:absolute;left:100%;width:8%;top:0;bottom:0;background:#dc2626"></div><div id="drRpm" style="position:absolute;left:0;top:0;bottom:0;width:10%;background:linear-gradient(90deg,#fde047,#f97316)"></div></div><div id="drGear" style="text-align:center;font:900 15px system-ui;margin-top:4px;text-shadow:0 1px 3px #000">GEAR 1</div></div>' +
      '<button id="drGas" class="btn green" style="pointer-events:auto;width:130px;height:130px;border-radius:65px;font:900 22px system-ui;box-shadow:0 0 24px rgba(34,197,94,.6)">GAS</button></div>';
    document.body.appendChild(u);
    const tap = (el, fn) => { el.addEventListener('pointerdown', e => { e.preventDefault(); fn(); }); };
    tap(u.querySelector('#drGas'), gas); tap(u.querySelector('#drNos'), nos);
    u.querySelector('#drQuit').onclick = async () => { const a = A(); if ((D.st === 'stage' || D.st === 'go') && (D.bet || D.pink)) { const i = await a.dialog('<h3>Walk away?</h3><p>Walking away counts as a loss.</p>', [['Walk away', 'btn'], ['Keep racing', 'btn green']]); if (i !== 0) return; D.me.done = 0; D.op.done = D.op.done || 0.01; D.goT = D.goT || D.t; finish(true); return; } root.CITY.endSub(); };
    say('Get ready. Hit GAS when the arms drop.'); }
  function paintHud() { const me = D.me, op = D.op, h = document.getElementById('drHud'); if (!h) return; const bar = (r, col) => '<div style="height:6px;background:#222;border-radius:3px;margin:2px 0 6px"><div style="height:6px;border-radius:3px;background:' + col + ';width:' + Math.min(100, r.x / LEN * 100) + '%"></div></div>';
    h.innerHTML = '<b>You</b> · ' + Math.round(me.v * 2.2) + ' mph' + bar(me, '#22c55e') + '<b>' + esc(op.name) + '</b> · ' + Math.round(op.v * 2.2) + ' mph' + bar(op, '#ef4444') + (D.nosLeft ? '💨 ' + D.nosLeft + ' left' : '') + (D.bet ? ' · ' + coin(D.bet) : D.pink ? ' · 📜 pink slips' : '');
    const r = document.getElementById('drRpm'); if (r) r.style.width = Math.min(108, me.rpm * 100) / 1.08 + '%'; const g = document.getElementById('drGear'); if (g) g.textContent = D.st === 'stage' ? 'STAGED' : 'GEAR ' + me.gear + (me.gear < GEARS && me.react !== null ? ' · tap GAS to shift in the green' : '');
    const n = document.getElementById('drNos'); if (n) n.style.opacity = D.nosLeft ? 1 : 0.35; const gb = document.getElementById('drGas'); if (gb) gb.textContent = D.st === 'go' && me.react !== null ? 'SHIFT' : 'GAS'; }

  root.DRAG = { open, _D: D };
})(window);
