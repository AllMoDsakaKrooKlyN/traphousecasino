/* Block Party laser tag: real players in a laser tag arena built like a neighborhood block (row houses, porches, fences, prop cars, the base,
   the court), all blacklight and neon. Two teams (red and blue), up to 24 people. Everybody has 100 HP; run out and you're out of the round, then
   you watch. Last team with people standing wins the round, and everybody comes back in for the next one.
   Voice is on: before you start you pick whether everybody can hear you or only your team. */
(function (root) {
  'use strict';
  const M = { rules: 100, ws: null, me: 0, roster: new Map(), others: new Map(), out: new Set(), round: 1, sent: 0, voice: 'all', reset: 0 };
  let L = null, A = null;
  const TEAM = ['#ef4444', '#3b82f6'], TN = ['RED', 'BLUE'];
  const team = i => i % 2; // who's on what team: by the order you came in
  const send = o => { try { if (M.ws && M.ws.readyState === 1) M.ws.send(JSON.stringify(o)); } catch (e) {} };
  // ---------- the block ----------
  // the arena: a neighborhood block built like a laser tag arena. Blacklight, neon trim on everything, foam-and-plywood houses, glowing prop cars
  function map(W3, wall, bx, add, m, toon, neon, LL) { L = LL; const G = root.G3, C = ['#22d3ee', '#e879f9', '#a3e635', '#facc15'];
    const fl = W3.canvasTex('ltmpFloor', 256, 256, (x, w, h) => { x.fillStyle = '#07060d'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(34,211,238,.28)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } for (let i = 0; i < 70; i++) { x.fillStyle = C[i % 4]; x.globalAlpha = 0.45; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 0, 7); x.fill(); } x.globalAlpha = 1; });
    const road = W3.canvasTex('ltmpRoad', 256, 256, (x, w, h) => { x.fillStyle = '#100c1c'; x.fillRect(0, 0, w, h); for (let k = 0; k < 40; k++) { x.fillStyle = C[k % 4]; x.globalAlpha = 0.25; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 0, 7); x.fill(); } x.globalAlpha = 1; });
    for (let x = -60; x < 60; x += 10) for (let z = -50; z < 50; z += 10) add(m('ltPl', G.plane(10, 10)), W3.mat([1, 1, 1], { tex: fl, spec: 0.4 }), [x + 5, 0, z + 5]);
    add(m('ltS', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: road }), [0, 0.01, 0], [0, 0, 0], [120, 1, 12]); add(m('ltS', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: road }), [0, 0.012, 0], [0, 0, 0], [12, 1, 80]);
    for (const sz of [-1, 1]) { bx(toon('#1a1330'), [0, 0.06, sz * 7.2], [120, 0.12, 2.4]); bx(neon(sz < 0 ? '#e879f9' : '#22d3ee'), [0, 0.13, sz * 6.05], [120, 0.04, 0.08]); } for (let x = -56; x < 56; x += 4) if (Math.abs(x) > 6) bx(neon('#a3e635'), [x, 0.03, 0], [2, 0.02, 0.15]);
    // the row houses: painted plywood, glowing trim, glowing windows (same spots and the same porches to hide behind)
    const sid = ['#1e1533', '#241a3d', '#1a1430', '#2a1d45']; let k = 0;
    for (const sz of [-1, 1]) for (let x = -54; x <= 54; x += 12) { if (Math.abs(x) < 8) continue; k++; const c = C[k % 4], z = sz * 16, h = 4 + (k % 3) * 1.4;
      wall(x, z, 10, 9, h, toon(sid[k % 4], { spec: 0.2 }), c); bx(neon(C[(k + 1) % 4]), [x, h + 0.08, z - sz * 4.55], [10.2, 0.1, 0.08]); bx(toon('#0b0814'), [x, 1.3, z - sz * 4.52], [1.4, 2.6, 0.06]); bx(neon(c), [x, 2.65, z - sz * 4.55], [1.6, 0.08, 0.06]);
      for (const wx of [-3, 3]) bx(neon(C[(k + 2) % 4]), [x + wx, h * 0.6, z - sz * 4.52], [1.6, 1.2, 0.05]);
      wall(x, z - sz * 6, 6, 1.6, 1.0, toon('#2a1d45'), C[(k + 3) % 4]); // the porch (cover)
      if (k % 3 === 0) wall(x + 5.2, z - sz * 8.6, 0.15, 3.4, 1.4, toon('#1c1430'), '#e879f9'); }
    // prop cars: plywood cutouts with neon outlines, same size and spots as before
    const car = (x, z, ry, c) => { const sw = Math.abs(Math.sin(ry)) > 0.5, lx = sw ? 2.0 : 4.6, lz = sw ? 4.6 : 2.0; wall(x, z, lx, lz, 1.05, toon('#160f28'), c); bx(toon('#1e1533'), [x, 1.45, z], [sw ? 1.7 : 2.4, 0.8, sw ? 2.4 : 1.7]); bx(neon(c), [x, 1.88, z], [sw ? 1.74 : 2.44, 0.06, sw ? 2.44 : 1.74]); };
    [[-40, 4, 0], [-22, -4, Math.PI], [-12, 4, 0], [14, -4, Math.PI], [30, 4, 0], [46, -4, Math.PI]].forEach((q, i) => car(q[0], q[1], q[2], C[i % 4]));
    wall(0, 30, 1.2, 4.6, 1.6, toon('#1e1533'), '#a3e635'); wall(-4, -30, 2.4, 1.6, 1.6, toon('#1e1533'), '#facc15'); wall(4, -26, 4.4, 1.9, 0.9, toon('#1e1533'), '#22d3ee'); // crates and barriers
    const store = W3.canvasTex('ltmpStore2', 512, 96, (x, w, h) => { x.fillStyle = '#05030a'; x.fillRect(0, 0, w, h); x.font = 'italic 900 50px Impact'; x.textAlign = 'center'; x.shadowBlur = 18; x.shadowColor = '#22d3ee'; x.fillStyle = '#e0fbff'; x.fillText('GLOW ZONE · BASE', w / 2, 66); });
    wall(-24, -40, 14, 8, 5, toon('#1e1533'), '#22d3ee'); add(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: store, unlit: true }), [-24, 4.2, -35.95], [0, 0, 0], [10, 1.4, 0.05]);
    const mural = W3.canvasTex('ltmpMural2', 512, 256, (x, w, h) => { x.fillStyle = '#05030a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = C[i % 4]; x.globalAlpha = 0.5; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 20, 0, 7); x.fill(); } x.globalAlpha = 1; x.font = 'italic 900 70px Impact'; x.textAlign = 'center'; x.shadowBlur = 24; x.shadowColor = '#e879f9'; x.fillStyle = '#fdf4ff'; x.fillText('BLOCK PARTY', w / 2, 120); x.shadowColor = '#22d3ee'; x.font = '900 40px system-ui'; x.fillStyle = '#cffafe'; x.fillText('LASER TAG', w / 2, 180); });
    wall(24, 40, 16, 1, 6, toon('#1e1533'), '#e879f9'); add(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: mural, unlit: true }), [24, 3, 39.45], [0, 0, 0], [15, 5.2, 0.05]);
    bx(toon('#120c22'), [26, 0.02, 30], [14, 0.04, 9]); bx(neon('#facc15'), [26, 0.05, 30], [14.1, 0.02, 0.1]); for (const sx of [-1, 1]) wall(26 + sx * 6.6, 30, 0.3, 0.3, 3.4, toon('#1e1533'), '#facc15');
    // the arena walls, the ceiling with blacklight strips, and each team's glowing base pad
    wall(0, -48, 140, 1, 9, toon('#0b0814'), '#22d3ee'); wall(0, 48, 140, 1, 9, toon('#0b0814'), '#e879f9'); wall(-62, 0, 1, 100, 9, toon('#0b0814'), '#ef4444'); wall(62, 0, 1, 100, 9, toon('#0b0814'), '#3b82f6');
    bx(toon('#05040a'), [0, 11, 0], [126, 0.3, 98]); for (let x = -50; x <= 50; x += 20) for (const sz of [-1, 1]) { add(m('cylC12', root.cylC(G, 12)), toon('#1e1533'), [x, 3.2, sz * 8.3], [0, 0, 0], [0.12, 6.4, 0.12]); bx(neon('#a78bfa'), [x, 6.3, sz * 8.3], [0.5, 0.12, 0.5]); }
    for (let x = -50; x <= 50; x += 10) bx(neon(C[(x / 10 + 5) % 4]), [x, 10.8, 0], [0.2, 0.06, 90]);
    for (const [bx0, col] of [[-54, '#ef4444'], [54, '#3b82f6']]) { add(m('cyl', G.cylinder(1, 1, 1, 40)), neon(col), [bx0, 0.02, 0], [0, 0, 0], [3.2, 0.03, 3.2]); add(m('cyl', G.cylinder(1, 1, 1, 40)), toon('#07060d'), [bx0, 0.03, 0], [0, 0, 0], [2.8, 0.03, 2.8]); }
    const t = team(M.me); L.px = t ? 50 : -50; L.pz = (Math.random() - 0.5) * 6; L.yaw = t ? -Math.PI / 2 : Math.PI / 2;
    for (const [i, p] of M.roster) if (i !== M.me) addRemote(i, p); }
  // ---------- the other people ----------
  function addRemote(i, p) { if (!L || !L.person || L.bots.some(o => o.i === i)) return; let look = null; try { look = JSON.parse(p.look); } catch (e) {} const o = L.person(Object.assign({ anime: 1 }, look || root.ANIME.randomLook()), TEAM[team(i)]); if (!o) return;
    const q = M.others.get(i) || { x: 0, z: 0, h: 0 }; L.bots.push(Object.assign(o, { remote: true, i, x: q.x, z: q.z, tx: q.x, tz: q.z, face: q.h || 0, hp: 100, ph: 0, down: 0, col: TEAM[team(i)], name: p.name })); }
  function tick(o, dt) { const q = M.others.get(o.i); if (q) { o.tx = q.x; o.tz = q.z; o.face = q.h; o.duck = q.d; } const k = Math.min(1, dt * 10), dx = o.tx - o.x, dz = o.tz - o.z; o.x += dx * k; o.z += dz * k; o.mv = Math.hypot(dx, dz) > 0.05; const out = M.out.has(o.i); o.hp = out ? 0 : 100;
    if (q && q.f && !out && (o.fcd = (o.fcd || 0) - dt) <= 0 && L.beam) { o.fcd = 0.18; let t = 0.6; for (; t < 40; t += 0.4) { const x = o.x + Math.sin(o.face) * t, z = o.z + Math.cos(o.face) * t; if (L.blocked(x, z, 0) || Math.hypot(x - L.px, z - L.pz) < 0.4) break; } L.beam([o.x, 1.25, o.z], [o.x + Math.sin(o.face) * t, 1.2, o.z + Math.cos(o.face) * t], o.col); }
    return out; }
  // ---------- hits ----------
  function shot() { M.shot = performance.now(); }
  function hitRemote(o, dmg) { if (team(o.i) === team(M.me) || M.out.has(o.i)) return; o.flash = 0.15; send({ t: 'act', k: 'hit', to: o.i, d: Math.round(dmg), s: 'lt' }); }
  function out() { M.out.add(M.me); send({ t: 'act', k: 'down', d: M.round % 1000, s: 'lt' }); check(); L.banner && L.banner('YOU’RE OUT · watch your team'); }
  function onMsg(m) { if (m.t === 'hi') { M.me = m.you; M.roster = new Map((m.roster || []).map(p => [p.i, p])); for (const p of m.roster || []) if (p.p) M.others.set(p.i, { x: p.p.x, z: p.p.z, h: p.p.h }); if (L && L.st === 'play') A.rebuild(); paint(); }
    if (m.t === 'add') { M.roster.set(m.p.i, m.p); addRemote(m.p.i, m.p); paint(); }
    if (m.t === 'del') { M.roster.delete(m.i); M.others.delete(m.i); M.out.delete(m.i); if (L) { const o = L.bots.find(b => b.i === m.i); if (o) { const k = L.sc.kids.indexOf(o.g); if (k >= 0) L.sc.kids.splice(k, 1); L.bots.splice(L.bots.indexOf(o), 1); } } check(); paint(); }
    if (m.t === 'sig' && root.PROX) root.PROX.onSig(m);
    if (m.t === 'pos') { const w = String(m.w || ''), r = +((w.match(/R(\d+)/) || [])[1] || 0); M.others.set(m.i, { x: m.x, z: m.z, h: m.h, d: w.includes('d'), f: w.includes('f'), v: w.includes('t') ? 'team' : 'all' }); if (r === M.round % 1000) { if (w.includes('x')) M.out.add(m.i); else M.out.delete(m.i); } }
    if (m.t === 'act' && m.k === 'emote' && m.s === 'ltrules' && [1, 3, 50, 100, 200, 300].includes(m.d)) { const ch = M.rules !== m.d; M.rules = m.d; M.got = 1; if (ch && L && L.banner) L.banner('RULES: ' + rulesTxt()); paint(); L && L.paintHud && L.paintHud(); }
    if (m.t === 'act' && m.k === 'emote' && m.s === 'ltask' && host()) sendRules();
    if (m.t === 'act' && m.s === 'lt') { if (m.k === 'hit' && m.to === M.me && !M.out.has(M.me) && L && !L.dead) { L.hurt(M.rules <= 3 ? Math.ceil(100 / M.rules) : (m.d || 10) * 100 / M.rules); const a = L.bots.find(b => b.i === m.i); if (a && L.beam) L.beam([a.x, 1.25, a.z], [L.px, 1.2, L.pz], a.col); }
      if (m.k === 'down' && m.d === M.round % 1000) { M.out.add(m.i); const p = M.roster.get(m.i); L && L.banner && L.banner((p ? p.name : 'Somebody') + ' is OUT'); check(); } } }
  // the rules: whoever started the game (first one in) picks: 1 shot and you're out, 3 shots, or a health bar (50 to 300 HP)
  const host = () => M.me && M.me === Math.min(...M.roster.keys());
  const rulesTxt = () => M.rules === 1 ? '1 shot and you’re out' : M.rules === 3 ? '3 shots and you’re out' : M.rules + ' HP';
  const sendRules = () => send({ t: 'act', k: 'emote', s: 'ltrules', d: M.rules });
  // last team standing wins the round, then everybody comes back
  function check() { if (!L || L.st !== 'play' || M.reset) return; const alive = [0, 0]; for (const i of M.roster.keys()) if (!M.out.has(i)) alive[team(i)]++; const teams = new Set([...M.roster.keys()].map(team)); if (teams.size < 2) return;
    const w = alive[0] === 0 ? 1 : alive[1] === 0 ? 0 : -1; if (w < 0) return; const mine = team(M.me) === w; L.banner && L.banner(TN[w] + ' TEAM WINS THE ROUND'); try { if (mine) { const S = A.state(); if (!A.isOwner()) { S.coins = (S.coins || 0) + 1500; A.save(); A.paintCoins && A.paintCoins(); } A.toast('🏆 Round won: 🪙1,500'); } } catch (e) {}
    M.reset = setTimeout(() => { M.reset = 0; M.round++; M.out.clear(); L.hp = 100; L.dead = 0; L.refill && L.refill(); const t = team(M.me); L.px = t ? 50 : -50; L.pz = (Math.random() - 0.5) * 6; L.yaw = t ? -Math.PI / 2 : Math.PI / 2; L.banner && L.banner('ROUND ' + M.round); }, 5000); }
  function frame(dt) { const now = performance.now(); if (host() && now - (M.rs || 0) > 5000) { M.rs = now; sendRules(); } else if (!M.got && now - (M.ra || 0) > 2000) { M.ra = now; send({ t: 'act', k: 'emote', s: 'ltask' }); } if (L.gunN) L.gunN.hidden = M.out.has(M.me); if (L.laserN) L.laserN.hidden = L.dotN.hidden = M.out.has(M.me); if (now - M.sent > 100) { M.sent = now; const w = (M.out.has(M.me) ? 'x' : '') + (L.duck > 0.5 ? 'd' : '') + (M.voice === 'team' ? 't' : '') + (M.shot > now - 250 ? 'f' : '') + 'R' + (M.round % 1000); send({ t: 'pos', x: L.px, y: 0, z: L.pz, h: Math.PI - L.yaw, v: 0, w }); }
    if (root.PROX) try { root.PROX.frame(dt); } catch (e) {} if ((M.pt = (M.pt || 0) + dt) > 0.5) { M.pt = 0; paint(); } }
  function paint() { const h = document.getElementById('ltmpBar'); if (!h) return; const cnt = [0, 0], alive = [0, 0]; for (const i of M.roster.keys()) { cnt[team(i)]++; if (!M.out.has(i)) alive[team(i)]++; }
    h.innerHTML = 'Round ' + M.round + ' · 📜 ' + rulesTxt() + ' · <span style="color:#f87171">RED ' + alive[0] + '/' + cnt[0] + '</span> · <span style="color:#60a5fa">BLUE ' + alive[1] + '/' + cnt[1] + '</span> · you’re <b style="color:' + TEAM[team(M.me)] + '">' + TN[team(M.me)] + '</b>'; }
  // ---------- getting in ----------
  async function join(a, LL) { A = a; L = LL; const S = a.state(); const v = await a.dialog('<h3>🏘️ Block Party laser tag</h3><p class="sub">Real people, two teams, 100 HP. Get tagged out and you watch till the round’s over. Voice chat is on. Who can hear you?</p>', [['🗣️ Everybody', 'btn green'], ['👥 Only my team', 'btn purple'], ['‹ Back', 'btn ghost']]); if (v !== 0 && v !== 1) return false; M.voice = v ? 'team' : 'all';
    const N = root.THEATER && root.THEATER.net ? root.THEATER.net() : null, u = N && N.fast(); if (!u) { a.toast('Block Party needs the internet.'); return false; } M.roster = new Map(); M.others = new Map(); M.out = new Set(); M.round = 1; M.me = 0;
    await new Promise(res => { let done = false; try { const ws = new WebSocket(u.replace(/^http/, 'ws') + '?room=lt1'); M.ws = ws; ws.onopen = () => ws.send(JSON.stringify({ t: 'join', pid: N.pid(), name: N.name(), car: '{}', look: N.lookJson() }));
      ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); if (m.t === 'hi' && !done) { done = true; res(); } }; ws.onclose = e => { if (!done) { done = true; a.toast(e.code === 1013 ? 'Block Party is full right now.' : 'Couldn’t get in.'); res(); } }; } catch (e) { res(); } setTimeout(() => { if (!done) { done = true; res(); } }, 6000); });
    if (!M.me) { leave(); return false; }
    M.got = 0; if (host()) { const r = await a.dialog('<h3>📜 You started this game: pick the rules</h3><p class="sub">Everybody who joins plays by these.</p>', [['🎯 1 shot and you’re out', 'btn red'], ['3️⃣ 3 shots and you’re out', 'btn purple'], ['❤️ Health bar · 50 HP', 'btn'], ['❤️ Health bar · 100 HP', 'btn green'], ['❤️ Health bar · 200 HP', 'btn'], ['❤️ Health bar · 300 HP', 'btn']]); M.rules = [1, 3, 50, 100, 200, 300][r] || 100; M.got = 1; sendRules(); } else { M.rules = 100; send({ t: 'act', k: 'emote', s: 'ltask' }); }
    if (root.PROX) root.PROX.use({ ws: () => M.ws, others: () => new Map([...M.others].filter(([i]) => i !== M.me)), me: () => ({ x: L.px, z: L.pz, h: Math.PI - L.yaw }), name: i => (M.roster.get(i) || {}).name || 'Someone', pid: i => (M.roster.get(i) || {}).pid || '', myI: () => M.me, live: () => !!(L && L.on && L.st === 'play' && L.mode === 'mp'),
      ok: i => { const same = team(i) === team(M.me), them = (M.others.get(i) || {}).v || 'all'; return same || (M.voice === 'all' && them === 'all'); } });
    return true; }
  function leave() { try { if (M.ws) M.ws.close(); } catch (e) {} M.ws = null; if (root.PROX) root.PROX.use(null); clearTimeout(M.reset); M.reset = 0; }
  function hud(u) { const d = document.createElement('div'); d.id = 'ltmpBar'; d.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 40px);background:rgba(0,0,0,.6);border-radius:12px;padding:4px 12px;font:900 12px system-ui;color:#fff;pointer-events:none;white-space:nowrap'; u.appendChild(d); paint(); }
  root.LTMP = { rules: () => M.rules, shot, map, tick, hitRemote, out, onMsg, frame, join, leave, hud, team, _M: M };
})(window);
