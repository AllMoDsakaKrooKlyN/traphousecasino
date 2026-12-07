/* The crew block: the leader's house in the middle, every member's house lined up down both sides of the street.
   Lights on in the windows = they're online right now, lights off = they're not. A sign in every yard says whose house it is
   with the crew tag. The crew tag wall stands at the top of the block. Drive your own car up and down, tap a name to pull up to
   their house, then look at their profile. The block gets nicer as the crew levels up. */
(function (root) {
  let A = null; const B = { on: false, x: 0, z: -2.4, h: 0, v: 0, steer: 0, gas: 0, crew: null, houses: [], car: null, poll: 0 };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const RUNGS = { crack: [0, '#6b6358', 7, 4.2], corner: [1, '#7a6a55', 7.5, 4.4], dope: [2, '#8a5a3a', 8, 4.8], supplier: [3, '#5a6a7a', 8.5, 5.2], plug: [4, '#e5e7eb', 9.5, 5.8], king: [5, '#f3e3c3', 10.5, 6.4], lord: [6, '#fafafa', 11.5, 7] };
  const SP = 13; // space between houses

  async function open() { if (root.HOODBLK) { if (root.CREW) root.CREW.close(); if (await root.HOODBLK.start()) return; }
    const c = root.CREW && (await root.CREW.mine()); if (!c) { A.toast('Join or start a crew first.'); return; } B.crew = c; B.x = -SP; B.z = -2.4; B.h = 0; B.v = 0; B.steer = 0; B.gas = 0; B.on = true; if (root.CREW) root.CREW.close(); A.enter(); ui();
    clearInterval(B.poll); B.poll = setInterval(async () => { if (!B.on) return clearInterval(B.poll); const c2 = await root.CREW.mine(); if (c2) { const was = JSON.stringify(B.crew.mem.map(m => [m.pid, m.on])), now = JSON.stringify(c2.mem.map(m => [m.pid, m.on])); B.crew = c2; if (was !== now) A.rebuild(); paintList(); } }, 30000); }
  function close() { B.on = false; clearInterval(B.poll); const u = document.getElementById('blkUI'); if (u) u.remove(); }

  function order(c) { const L = c.mem.slice(), lead = L.find(m => m.lead); const rest = L.filter(m => m !== lead).sort((a, b) => a.at - b.at); return [lead].concat(rest).filter(Boolean); }
  function place(i) { if (i === 0) return { x: 0, z: -14, ry: 0 }; const k = i - 1, across = k % 2 === 0, n = Math.floor(k / 2); // first across from the leader, then out both ways
    const step = Math.floor(n / 2) + (across ? 0 : 1), dir = n % 2 ? -1 : 1; return across ? { x: n === 0 ? 0 : dir * Math.ceil(n / 2) * SP, z: 14, ry: Math.PI } : { x: dir * step * SP, z: -14, ry: 0 }; }

  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); scene.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', G.box(1, 1, 1)), mat, p, r, s), cy = (mat, p, s, r) => add(m('cylC16', (() => { const g = G.cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s);
    const c = B.crew, lvl = c.lvl || 1, L = order(c); B.houses = [];
    const spots = L.map((mb, i) => Object.assign({ mb }, place(i))); const xs = spots.map(s => s.x), x0 = Math.min(-SP, ...xs) - 16, x1 = Math.max(SP, ...xs) + 16; B.min = x0 + 6; B.max = x1 - 6;
    // ground: grass, sidewalks, the street with lines (gold lines when the crew is big time)
    const grass = W3.canvasTex('blkGrass' + Math.min(lvl, 9), 256, 256, (x, w, h) => { x.fillStyle = lvl >= 3 ? '#3f6b2a' : '#5a5a3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '20,40,10' : '120,110,60') + ',.35)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 3); } });
    add(m('blkG', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: grass, spec: 0.05 }), [(x0 + x1) / 2, -0.01, 0], [0, 0, 0], [x1 - x0 + 40, 1, 80]);
    bx(toon('#2b2d33', { spec: 0.3 }), [(x0 + x1) / 2, 0.01, 0], [x1 - x0 + 20, 0.02, 10]);
    for (const sz of [-1, 1]) bx(toon('#9ca3af'), [(x0 + x1) / 2, 0.06, sz * 6.2], [x1 - x0 + 20, 0.12, 2.4]);
    for (let x = x0; x < x1; x += 4) bx(W3.mat(lvl >= 7 ? '#ffcc33' : '#e5e7eb', { unlit: lvl >= 7 }), [x, 0.03, 0], [2, 0.02, 0.18]);
    // the crew arch over the street at the top of the block, and the crew tag wall
    const ban = W3.canvasTex('blkArch_' + c.id + c.tag + c.name, 1024, 160, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#111'); g.addColorStop(0.5, c.col || '#ffcc33'); g.addColorStop(1, '#111'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.font = '900 92px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#000'; const t = (c.em || '') + ' ' + (c.turf || c.name).toUpperCase() + ' [' + c.tag + ']'; x.strokeText(t, w / 2, h / 2); x.fillStyle = '#fff'; x.fillText(t, w / 2, h / 2); });
    for (const sz of [-1, 1]) cy(toon('#3d4148', { spec: 1 }), [x1 - 4, 4, sz * 6.6], [0.3, 8, 0.3]); bx(toon('#111'), [x1 - 4, 8, 0], [0.3, 2.3, 13.7]); for (const sd of [-1, 1]) add(m('blkPl', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: ban, unlit: true }), [x1 - 4 + sd * 0.17, 8, 0], [Math.PI / 2, sd * Math.PI / 2, 0], [13.6, 1, 2.2]);
    const wall = W3.canvasTex('blkWall_' + c.id + (c.wall || []).map(w => w.t + w.col).join('|'), 1024, 256, (x, w, h) => { x.fillStyle = '#6b3a26'; x.fillRect(0, 0, w, h); for (let r = 0; r < 11; r++) for (let k = 0; k < 18; k++) { x.fillStyle = (r + k) % 3 ? '#5a2a1c' : '#7a4430'; x.fillRect(k * 60 + (r % 2) * 30 - 30, r * 24, 56, 20); }
      x.font = '900 46px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = c.col || '#ffcc33'; x.fillText((c.em || '') + ' [' + c.tag + '] ' + c.name, w / 2, 48);
      (c.wall || []).forEach((t, i) => { x.save(); x.translate(80 + (i % 8) * 122, 100 + Math.floor(i / 8) * 46); x.rotate(((i * 37) % 9 - 4) * 0.03); x.font = '900 30px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = t.col || '#fff'; x.shadowColor = t.col || '#fff'; x.shadowBlur = t.st === 2 ? 12 : 0; x.fillText(String(t.t).slice(0, 12), 0, 0); x.restore(); }); });
    bx(toon('#5a2a1c'), [x1 + 2, 3, 0], [0.5, 6, 20]); add(m('blkPl', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: wall, spec: 0.05 }), [x1 + 1.73, 3, 0], [Math.PI / 2, -Math.PI / 2, 0], [20, 1, 6]);
    // street lights (more of them, and lit, as the crew levels)
    for (let x = x0 + 6; x < x1; x += lvl >= 2 ? 14 : 28) for (const sz of [-1, 1]) { cy(toon('#3d4148'), [x, 3.2, sz * 7.6], [0.12, 6.4, 0.12]); bx(toon('#3d4148'), [x, 6.35, sz * 7.05], [0.12, 0.12, 1.1]); add(m('sph', G.sphere(8)), W3.mat(lvl >= 2 ? '#fff2c0' : '#555', { unlit: lvl >= 2 }), [x, 6.2, sz * 6.6], [0, 0, 0], [0.35, 0.25, 0.35]); }
    // the houses
    spots.forEach((s, i) => { const mb = s.mb, pl = root.PLACES && root.PLACES.byId(mb.hs), rk = RUNGS[(pl && pl.home) || 'crack'] || RUNGS.crack, rich = rk[0] >= 4, w2 = rk[2] * (i === 0 ? 1.15 : 1), h2 = rk[3] * (i === 0 ? 1.1 : 1);
      const g = W3.group([s.x, 0, s.z], [0, s.ry, 0]), k = (mt, p, sz, r) => g.kids.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, r || [0, 0, 0], sz));
      const wallC = lvl >= 3 || rich ? rk[1] : '#6b6358', on = !!mb.on, lit = W3.mat(on ? '#ffd56a' : '#0f1726', { unlit: on }), dark = toon('#1a1a1e');
      k(toon(wallC, { spec: 0.4 }), [0, h2 / 2, 0], [w2, h2, 6]); k(toon(rich ? '#3a2a1a' : '#3b2f2a'), [0, h2 + 0.9, 0], [w2 + 0.8, 0.5, 6.8]); k(toon(rich ? '#3a2a1a' : '#4a3a2a'), [0, h2 + 1.7, 0], [w2 * 0.7, 1.2, 5.2]);
      k(toon(rich ? '#5a3a12' : '#3a2a1a'), [0, 1.3, 3.03], [1.4, 2.6, 0.1]); if (rk[0] === 0) for (let b = 0; b < 3; b++) k(toon('#8a6a3a'), [-w2 * 0.28, h2 * 0.6 - 0.4 + b * 0.4, 3.06], [1.8, 0.22, 0.06], [0, 0, (b - 1) * 0.2]); // boarded up
      for (const wx of [-w2 * 0.3, w2 * 0.3]) { k(dark, [wx, h2 * 0.6, 3.02], [1.8, 1.4, 0.06]); k(lit, [wx, h2 * 0.6, 3.05], [1.6, 1.2, 0.04]); } if (h2 > 5) for (const wx of [-w2 * 0.3, 0, w2 * 0.3]) { k(dark, [wx, h2 * 0.85 + 0.3, 3.02], [1.2, 0.9, 0.06]); k(lit, [wx, h2 * 0.85 + 0.3, 3.05], [1, 0.75, 0.04]); }
      k(toon('#9ca3af'), [0, 0.12, 4.2], [2.2, 0.24, 2.4]); // walkway
      if (lvl >= 4 || rich) { for (let f = -1; f <= 1; f += 2) k(W3.mat(rich ? '#d4af37' : '#111', { spec: 2 }), [f * (w2 / 2 + 0.6), 0.8, 5.6], [0.12, 1.6, 0.12]); k(W3.mat(rich ? '#d4af37' : '#111', { spec: 2 }), [-w2 / 4 - 0.8, 1.4, 5.6], [w2 / 2 - 1.2, 0.08, 0.06]); k(W3.mat(rich ? '#d4af37' : '#111', { spec: 2 }), [w2 / 4 + 0.8, 1.4, 5.6], [w2 / 2 - 1.2, 0.08, 0.06]); }
      if (lvl >= 5) for (let b = 0; b < 9; b++) g.kids.push(W3.node(m('sph', G.sphere(6)), W3.mat(['#ff2e9a', '#ffcc33', '#22d3ee'][b % 3], { unlit: true }), [-w2 / 2 + b * w2 / 8, h2 + 0.55, 3.45], [0, 0, 0], [0.12, 0.12, 0.12]));
      // the yard sign: name and crew tag, green dot when they're on
      const sg = W3.canvasTex('blkSign_' + mb.pid + (on ? 1 : 0) + c.tag, 256, 96, (x, w, h) => { x.fillStyle = 'rgba(10,10,14,.92)'; x.fillRect(0, 0, w, h); x.strokeStyle = c.col || '#ffcc33'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.font = '900 34px system-ui'; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText((mb.lead ? '👑 ' : '') + String(mb.name).slice(0, 12), w / 2, 42); x.font = '800 24px system-ui'; x.fillStyle = on ? '#22c55e' : '#9ca3af'; x.fillText('[' + c.tag + '] ' + (on ? '● online' : '○ offline'), w / 2, 78); });
      k(toon('#5a3a1a'), [w2 / 2 + 0.6, 1.0, 5.0], [0.12, 2, 0.12]); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: sg, unlit: true }), [w2 / 2 + 0.6, 2.2, 5.06], [0, 0, 0], [2.4, 0.9, 0.06]));
      if (lvl >= 6 && i % 2 === 0) { k(toon('#7a5a3a'), [-w2 / 2 - 1.4, 2.5, 4.5], [0.4, 5, 0.4]); g.kids.push(W3.node(m('sph', G.sphere(10)), toon('#2f6b2a'), [-w2 / 2 - 1.4, 5.4, 4.5], [0, 0, 0], [1.8, 0.6, 1.8])); } // palm-ish trees
      scene.kids.push(g); B.houses.push({ mb, x: s.x, z: s.z }); });
    // your car
    try { const cfg = root.CARS.cfgOf(A.state().car), car = root.CARS.build(W3, cfg), cg = W3.group([B.x, 0, B.z], [0, -B.h, 0]); cg.kids.push(car); scene.kids.push(cg); B.car = { g: cg, car }; } catch (e) { B.car = null; }
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  // driving: steer with your left thumb, hold your right thumb down for gas; let go and the car rolls to a stop
  function frame(dt) { if (!B.on) return; const K = B.keys || {}, steer = clamp1(B.steer + (K.l ? -1 : 0) + (K.r ? 1 : 0)), gas = B.gas || K.u ? 1 : 0, back = K.d ? 1 : 0;
    if (gas) B.v = Math.min(18, B.v + 16 * dt); else if (back) B.v = Math.max(-6, B.v - 14 * dt); else { const s2 = Math.sign(B.v), m2 = Math.max(0, Math.abs(B.v) - 9 * dt); B.v = s2 * m2; }
    B.h += steer * dt * 1.9 * Math.max(-1, Math.min(1, B.v / 8));
    B.x += Math.cos(B.h) * B.v * dt; B.z += Math.sin(B.h) * B.v * dt;
    if (B.x < B.min || B.x > B.max) { B.x = Math.max(B.min, Math.min(B.max, B.x)); B.v *= 0.3; } if (Math.abs(B.z) > 7.4) { B.z = Math.sign(B.z) * 7.4; B.v *= 0.5; }
    if (B.car) { B.car.g.pos[0] = B.x; B.car.g.pos[2] = B.z; B.car.g.rot = [0, -B.h, 0]; try { root.CARS.tick(B.car.car, performance.now() / 1000, dt); } catch (e) {} }
    const near = B.houses.reduce((a, q) => { const d = Math.hypot(q.x - B.x, (q.z > 0 ? 6 : -6) - B.z); return !a || d < a.d ? { q, d } : a; }, null); const at = near && near.d < 6 && Math.abs(B.v) < 3 ? near.q : null; if (at !== B.at) { B.at = at; paintAt(); paintList(); }
    const R = A.R(); if (R) R.cam.far = 260; const cx = Math.cos(B.h), cz = Math.sin(B.h);
    A.camTo([B.x - cx * 13, 8.5, B.z - cz * 13 + 2], [B.x + cx * 6, 1.2, B.z + cz * 6], 56); }
  const clamp1 = v => Math.max(-1, Math.min(1, v));
  function arrived() { const h = B.houses.find(q => Math.abs(q.x - B.x) < 1 && q.z !== undefined && q === B.at); paintList(); }
  function ui() { let u = document.getElementById('blkUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'blkUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff'; const c = B.crew;
    u.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:auto"><button class="btn ghost" id="blkBack" style="padding:6px 12px;width:auto">‹ Back</button><span style="background:rgba(0,0,0,.6);border-radius:12px;padding:5px 10px;font:800 13px system-ui">' + esc(c.em) + ' ' + esc(c.turf || c.name) + ' · Lv ' + c.lvl + ' · 💡 = online</span></div>' +
      '<div id="blkList" style="position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:min(230px,38vw);max-height:calc(100vh - 110px);overflow:auto;pointer-events:auto;background:rgba(10,6,16,.82);border-radius:14px;padding:6px"></div>' +
      '<div id="blkSteer" style="position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));width:180px;height:110px;border-radius:55px;background:rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.25);pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center"><div id="blkKnob" style="width:70px;height:70px;border-radius:50%;background:rgba(255,204,51,.85);display:flex;align-items:center;justify-content:center;font:900 22px system-ui;color:#111">⟲</div></div>' +
      '<div id="blkGas" style="position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:110px;height:110px;border-radius:50%;background:rgba(34,197,94,.75);border:3px solid #fff;pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;font:900 18px system-ui;color:#fff;text-shadow:0 1px 2px #000">GAS</div>' +
      '<div id="blkAt" style="position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));pointer-events:auto"></div>';
    document.body.appendChild(u); document.getElementById('blkBack').onclick = () => { close(); A.back(); };
    { const st = document.getElementById('blkSteer'), kn = document.getElementById('blkKnob'); let sx = null; const mv = e => { if (sx === null) return; const d = Math.max(-60, Math.min(60, e.clientX - sx)); B.steer = d / 60; kn.style.transform = 'translateX(' + d + 'px) rotate(' + d * 1.5 + 'deg)'; };
      st.onpointerdown = e => { e.preventDefault(); st.setPointerCapture(e.pointerId); sx = e.clientX; }; st.onpointermove = mv; st.onpointerup = st.onpointercancel = () => { sx = null; B.steer = 0; kn.style.transform = ''; };
      const gs = document.getElementById('blkGas'); gs.onpointerdown = e => { e.preventDefault(); gs.setPointerCapture(e.pointerId); B.gas = 1; gs.style.background = 'rgba(34,197,94,1)'; }; gs.onpointerup = gs.onpointercancel = () => { B.gas = 0; gs.style.background = 'rgba(34,197,94,.75)'; }; }
    B.keys = {}; const KM = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' }; if (!B.kb) { B.kb = 1; addEventListener('keydown', e => { const k = KM[e.key.toLowerCase()]; if (k && B.on) { B.keys[k] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { const k = KM[e.key.toLowerCase()]; if (k) B.keys[k] = 0; }); }
    paintList(); }
  function paintList() { const el = document.getElementById('blkList'); if (!el || !B.crew) return; const L = order(B.crew);
    el.innerHTML = '<div style="font:800 12px system-ui;color:#ffcc33;padding:2px 4px 6px">🏘️ Pull up to a house</div>' + L.map(mb => '<button data-go="' + esc(mb.pid) + '" style="display:flex;width:100%;gap:6px;align-items:center;background:' + (B.at && B.at.mb.pid === mb.pid ? 'rgba(255,204,51,.25)' : 'rgba(255,255,255,.06)') + ';border:0;border-radius:10px;color:#fff;padding:6px 8px;margin-bottom:4px;font:700 13px system-ui;text-align:left">' + (mb.on ? '💡' : '⚫') + ' ' + (mb.lead ? '👑 ' : '') + esc(mb.name) + '</button>').join('');
    for (const b of el.querySelectorAll('[data-go]')) b.onclick = () => { const h = B.houses.find(q => q.mb.pid === b.dataset.go); if (!h) return; B.x = Math.max(B.min, Math.min(B.max, h.x - 4)); B.z = h.z > 0 ? 3.2 : -3.2; B.h = 0; B.v = 0; B.at = h; paintAt(); paintList(); };
    paintAt(); }
  function paintAt() { const el = document.getElementById('blkAt'); if (!el) return; const h = B.at; if (!h) { el.innerHTML = ''; return; }
    el.innerHTML = '<div style="display:flex;gap:6px;align-items:center;background:rgba(10,6,16,.86);border-radius:14px;padding:6px 10px"><b style="font-size:14px">' + (h.mb.on ? '💡' : '⚫') + ' ' + esc(h.mb.name) + '’s house</b>' + (h.mb.pid !== A.pid() ? '<button class="btn green" id="blkVisit" style="padding:5px 10px;font-size:13px;width:auto">👤 Their profile</button>' : '<span style="font-size:12px;opacity:.8">(that’s you)</span>') + '</div>';
    const v = document.getElementById('blkVisit'); if (v) v.onclick = () => { close(); if (root.PROFILE) root.PROFILE.open({ pid: h.mb.pid, name: h.mb.name, look: {} }); }; }
  root.BLOCK = { attach(a) { A = a; }, open, close, build, frame, active: () => B.on, _B: B };
})(window);
