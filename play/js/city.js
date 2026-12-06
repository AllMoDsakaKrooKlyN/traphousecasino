/* The bus: three other cities, each with its own Trap House on the block. A crew runs each block. Their banner hangs on the
   front of the casino and their members' names are tagged on the walls all around. By the casino door there's a board:
   CHALLENGE. Tap it to take your crew at whoever runs the block. The fight comes down to everybody's levels and skills. */
(function (root) {
  'use strict';
  let A = null;
  const CITIES = [
    { id: 'east', name: 'Eastside', sub: 'Brick and neon, up all night', sky: ['#0b0a1a', '#3b1030'], brick: '#6a3a2c', trim: '#1d1a18', neon: '#ff2d55', neon2: '#ffcc33', ground: '#6f6c66', road: '#222327', side: ['#4a2a24', '#2f3540'], style: 'brick' },
    { id: 'south', name: 'Southside', sub: 'Palm trees, heat, and stucco', sky: ['#2a1238', '#f97316'], brick: '#c9a57a', trim: '#7a4a2a', neon: '#22c55e', neon2: '#fde047', ground: '#9c8f78', road: '#2c2a28', side: ['#d8c3a0', '#a77b54'], style: 'stucco' },
    { id: 'north', name: 'Northside', sub: 'Cold concrete and the projects', sky: ['#0a1426', '#3b5577'], brick: '#7c828a', trim: '#2b3038', neon: '#38bdf8', neon2: '#e0f2fe', ground: '#8d949c', road: '#1f2328', side: ['#5b6169', '#454b54'], style: 'concrete' }];
  const C = { on: false, i: 0, blocks: [null, null, null], pics: {}, imgs: {}, at: 0, busy: false };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hood = () => { try { return A.state().set.hood !== false; } catch (e) { return true; } };

  // ---------- who runs what (from the server; anybody can look) ----------
  async function refresh() { try { const j = await A.call('blkGet', {}); if (j && j.ok && Array.isArray(j.blocks)) { C.blocks = j.blocks; C.at = Date.now(); await pics(); } } catch (e) {} paintHome(); if (C.on) paintUI(); return C.blocks; }
  async function pics() { const ids = C.blocks.filter(Boolean).map(b => b.id).filter(id => !(id in C.pics)); if (!ids.length) return;
    try { const j = await A.call('crewPicGet', { ids: ids.join(',') }); ids.forEach(id => { const v = (j && j.pics && j.pics[id]) || ''; C.pics[id] = v.split('|')[1] || v.split('|')[0]; }); } catch (e) {}
    await Promise.all(ids.filter(id => C.pics[id]).map(id => new Promise(res => { const im = new Image(); im.onload = () => { C.imgs[id] = im; res(); }; im.onerror = res; im.src = C.pics[id]; }))); }
  // my crew still running a block? keep its member list fresh so the defense counts everybody
  let syncAt = 0; function sync() { const S = A.state(); if (!S.crew || !C.blocks.some(b => b && b.id === S.crew.id) || Date.now() - syncAt < 30 * 60000) return; syncAt = Date.now(); A.call('blkSync', {}).catch(() => {}); }

  // ---------- the three windows on the main screen ----------
  function crestHtml(b, c) { const pic = b && C.pics[b.id]; return pic ? '<div style="width:100%;height:100%;background:url(' + pic + ') center/contain no-repeat,linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.55)),url(' + pic + ') center/cover"></div>' : b ? '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:26px;background:linear-gradient(135deg,' + (b.col || '#444') + ',#111)">' + esc(b.em || '👑') + '</div>' : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#ffe08a;background:repeating-linear-gradient(45deg,#1a1a1a 0 8px,#262626 8px 16px)">OPEN</div>'; }
  function paintHome() { const box = document.getElementById('hBlocks'); if (!box || !A) return; box.style.display = 'none'; return; // who runs which block is shown at the bus stop and in each city now, not on the home screen
    if (!hood()) { box.style.display = 'none'; return; } box.style.display = '';
    box.innerHTML = '<div class="hbRow">' + CITIES.map((c, i) => { const b = C.blocks[i]; return '<button class="hbWin" data-city="' + i + '" title="' + esc(c.name) + '"><div class="hbCity">' + esc(c.name) + '</div><div class="hbPic">' + crestHtml(b, c) + '</div><div class="hbWho">' + (b ? esc(b.by || b.name) + ' <b style="color:' + esc(b.col || '#ffcc33') + '">[' + esc(b.tag) + ']</b>' : 'Nobody') + '</div><div class="hbGo">⚔️ Challenge</div></button>'; }).join('') + '</div><button class="hbBus" id="hbBus">🚌 Travel</button>';
    box.querySelectorAll('[data-city]').forEach(b => b.onclick = () => { A.sfx('click'); open(+b.dataset.city); }); document.getElementById('hbBus').onclick = () => { A.sfx('click'); busStop(); }; }

  // ---------- the bus stop: pick where to ride ----------
  async function busStop() { const i = await A.dialog('<h3>🚏 Bus stop</h3><p class="sub">Ride over to another city. Every block is run by a crew. Take it from them.</p>' + CITIES.map((c, k) => { const b = C.blocks[k]; return '<div style="display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.06);border-radius:12px;padding:6px 8px;margin-top:6px"><div style="width:58px;height:40px;border-radius:8px;overflow:hidden;flex:none">' + crestHtml(b, c) + '</div><div style="flex:1;min-width:0"><b>' + esc(c.name) + '</b><div style="font-size:12px;opacity:.8">' + (b ? 'Taken by ' + esc(b.by || b.name) + ' [' + esc(b.tag) + '] · ' + esc(b.name) : 'Nobody runs it. Go take it.') + '</div></div></div>'; }).join(''),
    CITIES.flatMap((c, k) => { const b = C.blocks[k], S = A.state(), mine = b && S.crew && S.crew.id === b.id; return [['🚌 Ride to ' + c.name, 'btn'], [mine ? '👑 ' + c.name + ' is yours' : '⚔️ ' + (b ? 'Challenge [' + b.tag + '] for ' : 'Take ') + c.name, mine ? 'btn ghost' : 'btn red']]; }).concat(C.on ? [['🏠 Back home', 'btn green']] : []).concat([['‹ Back', 'btn ghost']]));
    const n = CITIES.length * 2; if (i >= 0 && i < n) { const k = Math.floor(i / 2); await open(k); if (i % 2 === 1) { const b = C.blocks[k], S = A.state(); if (!(b && S.crew && S.crew.id === b.id)) setTimeout(challenge, 400); } } else if (C.on && i === n) { close(); A.back(); } }

  // ---------- going there ----------
  async function open(i) { if (!hood()) return A.toast('Turn on “All the way hood” in Settings to ride to the other blocks.');
    C.i = i; C.on = true; A.enter(); ui(); A.sfx('click'); if (Date.now() - C.at > 20000) { await refresh(); A.rebuild(); } sync(); }
  // a place on this block with its own 3D scene (the drag strip, the shops, the crib): it takes over the block until it's done
  function sub(o) { const was = C.sub; if (was && was !== o) { try { was.close && was.close(); } catch (e) {} } C.sub = o; const u = document.getElementById('ctUI'); if (u) u.remove(); A.rebuild(); }
  function endSub() { const o = C.sub; C.sub = null; try { o && o.close && o.close(); } catch (e) {} if (C.on) { ui(); A.rebuild(); } }
  function close() { if (C.sub) { const o = C.sub; C.sub = null; try { o.close && o.close(); } catch (e) {} } C.on = false; const u = document.getElementById('ctUI'); if (u) u.remove(); }

  function ui() { let u = document.getElementById('ctUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'ctUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff'; document.body.appendChild(u); paintUI(); }
  function paintUI() { const u = document.getElementById('ctUI'); if (!u) return; const c = CITIES[C.i], b = C.blocks[C.i], S = A.state(), mine = b && S.crew && S.crew.id === b.id;
    const T = root.CITYSPOTS && root.CITYSPOTS.tiles ? root.CITYSPOTS.tiles(C.i) : [], pill = 'pointer-events:auto;background:rgba(0,0,0,.6);border:2px solid #ffcc33;border-radius:30px;color:#ffcc33;padding:7px 14px;font:900 15px system-ui;cursor:pointer';
    u.innerHTML = '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));display:flex;flex-wrap:wrap;gap:8px;max-width:54vw"><button id="ctHome" style="' + pill + '">‹ Home</button></div>' +
      '<div style="position:absolute;left:max(16px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom) + 64px);width:min(300px,34vw);pointer-events:auto"><button class="btn" id="ctBus" style="width:100%;font-size:18px;padding:14px;background:linear-gradient(135deg,#1d4ed8,#1e3a8a);color:#fff">🚏 Bus stop · ride to the other cities</button></div>' +
      '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));max-width:44vw;text-align:right;background:rgba(0,0,0,.55);border-radius:14px;padding:6px 12px"><div style="font:900 20px system-ui;color:#ffcc33">' + esc(c.name) + '</div><div style="font-size:12.5px;opacity:.9">' + (b ? 'Run by <b>' + esc(b.by || b.name) + ' [' + esc(b.tag) + ']</b><br>' + esc(b.name) + (b.wins ? ' · held off ' + b.wins + ' challenge' + (b.wins > 1 ? 's' : '') : '') : 'Nobody runs this block.') + '</div></div>' +
      (T.length ? '<div style="position:absolute;right:max(16px,env(safe-area-inset-right));top:calc(max(14px,env(safe-area-inset-top)) + 78px);bottom:calc(env(safe-area-inset-bottom) + 64px);width:min(300px,34vw);display:flex;flex-direction:column;gap:8px;overflow-y:auto;scrollbar-width:none;pointer-events:auto"><div style="font:900 18px system-ui;color:#ffcc33;text-shadow:0 2px 8px #000;text-align:center">📍 Places to go</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + T.map((t, k) => '<button class="btn purple" data-tile="' + k + '" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:10px 4px;font-size:13px;width:100%"><span style="font-size:22px">' + t.icon + '</span>' + esc(t.label) + '</button>').join('') + '</div></div>' : '') +
      '<div style="position:absolute;bottom:max(14px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);display:flex;gap:8px;align-items:center">' + (mine ? '<div style="background:rgba(0,0,0,.6);border-radius:30px;padding:9px 16px;font:900 15px system-ui;color:#86efac">👑 Your crew runs this block</div>' :
        '<button id="ctHit" style="pointer-events:auto;background:linear-gradient(135deg,#ef4444,#991b1b);border:2px solid #fecaca;border-radius:30px;color:#fff;padding:10px 20px;font:900 17px system-ui;box-shadow:0 0 18px rgba(239,68,68,.6);cursor:pointer">⚔️ ' + (b ? 'Challenge [' + esc(b.tag) + ']' : 'Take this block') + '</button>') + '</div>';
    u.querySelector('#ctHome').onclick = () => { A.sfx('click'); close(); A.back(); }; u.querySelector('#ctBus').onclick = () => { A.sfx('click'); busStop(); }; u.querySelectorAll('[data-tile]').forEach(b => b.onclick = () => { A.sfx('click'); const t = T[+b.dataset.tile]; if (t) setTimeout(t.go, 40); });
    const h = u.querySelector('#ctHit'); if (h) h.onclick = challenge; }

  async function challenge() { if (C.busy) return; const S = A.state(), c = CITIES[C.i], b = C.blocks[C.i];
    if (!S.crew) { const k = await A.dialog('<h3>⚔️ You need a crew</h3><p>Blocks get taken by crews, not one person. Make a crew or join one, then come back.</p>', [['👥 Crew', 'btn green'], ['‹ Back', 'btn ghost']]); if (k === 0) { close(); A.crew(); } return; }
    const v = root.LVL ? root.LVL.st() : { l: 1 }, ok = await A.dialog('<h3>⚔️ ' + (b ? 'Run up on [' + esc(b.tag) + '] ' + esc(b.name) : 'Take ' + esc(c.name)) + '</h3><p>' + (b ? 'Your whole crew’s ⚔️ Attack, ❤️ Heart, 🧠 Street smarts and levels go up against their 🛡️ Defense, Heart, Street smarts and levels. They get a little home-block edge. Win, and ' + esc(c.name) + ' is yours.' : 'Nobody’s holding it. Plant your crew’s flag.') + '</p><p class="sub">You’re level ' + v.l + '. After a fight your crew has to wait 5 minutes before the next one.</p>', [['⚔️ Let’s go', 'btn', null], ['‹ Back', 'btn ghost']]);
    if (ok !== 0) return; C.busy = true; A.toast('⚔️ Rolling up…');
    try { const j = await A.call('blkHit', { slot: C.i }); C.busy = false; if (!j.ok) return A.dialog('<h3>Hold up</h3><p>' + esc(j.error || 'That didn’t work.') + '</p>');
      if (Array.isArray(j.blocks)) C.blocks = j.blocks; delete C.pics[S.crew.id]; await pics(); paintHome(); paintUI(); A.rebuild();
      if (j.won) { A.sfx('win'); try { if (root.LVL) root.LVL.xp(80); } catch (e) {} A.dialog('<h3>👑 ' + esc(c.name) + ' is yours</h3><p>' + (j.empty || !b ? 'Your crew planted its flag. Your banner is up and your names are on the walls.' : 'Your crew (' + j.att + ' power) ran [' + esc(b.tag) + '] off the block (' + j.def + ' power). Your banner is up and your names are on the walls.') + '</p>'); }
      else { A.sfx('lose'); try { if (root.LVL) root.LVL.xp(20); } catch (e) {} A.dialog('<h3>😤 They held it down</h3><p>Your crew brought ' + j.att + ' power. ' + esc(j.them) + ' had ' + j.def + '. Level up, put points in ⚔️ Attack, and get more of your crew in.</p>'); } }
    catch (e) { C.busy = false; A.toast(esc(e.message || 'No connection.')); } }

  // ---------- the block ----------
  function build(W3) { if (C.sub && C.sub.build) return C.sub.build(W3);
    const m = W3.m, G = root.G3, c = CITIES[C.i], b = C.blocks[C.i], scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (col, o) => W3.mat(col, Object.assign({ toon: 2, spec: 0.25, shin: 24, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); scene.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', G.box(1, 1, 1)), mat, p, r, s);
    const cy = (mat, p, s, r) => add(m('cylC16', (() => { const g = G.cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s);
    const neon = col => W3.mat(col, { unlit: true }), plate = (tex, p, r, s) => add(m('ctPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex, unlit: true, blend: true, twoSide: true }), p, r, s);
    let seed = 7 + C.i * 101; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const key = c.id + '_' + (b ? b.id + '_' + (b.names || []).join('|').length + (C.imgs[b.id] ? 'p' : '') : 'none');
    // sky and the city behind
    plate(W3.canvasTex('ctSky_' + c.id, 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c.sky[0]); g.addColorStop(1, c.sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.6 + ')'; x.fillRect(Math.random() * w, Math.random() * h * 0.5, 1, 1); }
      for (let i = 0; i < 26; i++) { const bw = 14 + Math.random() * 30, bh = 40 + Math.random() * (c.style === 'concrete' ? 140 : 90), bxp = i * 20 - 10; x.fillStyle = 'rgba(5,5,10,.85)'; x.fillRect(bxp, h - bh, bw, bh); for (let k = 0; k < bh / 9; k++) for (let q = 0; q < bw / 7; q++) if (Math.random() < 0.3) { x.fillStyle = 'rgba(255,220,150,' + (0.3 + Math.random() * 0.5) + ')'; x.fillRect(bxp + 2 + q * 7, h - bh + 4 + k * 9, 3, 4); } } }), [0, 18, -48], [Math.PI / 2, 0, 0], [170, 1, 46]);
    // the street
    add(m('ctGround', G.plane(1, 1)), toon(c.ground, { spec: 0.05 }), [0, -0.02, 0], [0, 0, 0], [180, 1, 120]);
    add(m('ctRoad', G.plane(1, 1)), W3.mat(c.road, { spec: 0.1 }), [0, -0.01, 10], [0, 0, 0], [180, 1, 9]); for (let i = -10; i <= 10; i++) bx(neon('#cdb43a'), [i * 8, 0.004, 10], [3, 0.01, 0.2]);
    bx(toon('#8a8a86'), [0, 0.1, 5.4], [180, 0.2, 0.35]);
    // walls with the crew's names tagged all over (or old faded tags when nobody runs it)
    const names = b ? (b.names && b.names.length ? b.names : [b.name]) : [];
    const tagTex = (k, base) => W3.canvasTex('ctTag_' + key + '_' + k, 512, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h);
      if (c.style === 'brick') for (let j = 0; j < h; j += 14) for (let i = (j / 14) % 2 * 14; i < w; i += 28) { x.fillStyle = 'rgba(0,0,0,' + (0.1 + Math.random() * 0.15) + ')'; x.fillRect(i, j, 27, 2); x.fillRect(i, j, 2, 14); }
      else if (c.style === 'concrete') for (let j = 0; j < h; j += 64) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, j, w, 2); for (let i = 0; i < w; i += 96) x.fillRect(i, j, 2, 64); }
      else for (let i = 0; i < 900; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.06 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
      const L = names.length ? names : ['OPEN TURF', 'RIP', 'WHO RUN IT', 'NO CREW'], cols = b ? [b.col || '#ffcc33', '#22c55e', '#e11d48', '#3b82f6', '#facc15', '#a855f7', '#f97316', '#fff'] : ['rgba(40,40,40,.35)'];
      const n = Math.min(14, Math.max(6, L.length * 2)); for (let i = 0; i < n; i++) { const t = L[(i + k * 3) % L.length]; x.save(); x.translate(10 + Math.random() * (w - 160), 60 + Math.random() * (h - 80)); x.rotate((Math.random() - 0.5) * 0.35); const fs = 26 + Math.random() * 22; x.font = (i % 3 ? '900 ' : 'italic 900 ') + fs + 'px Impact, sans-serif'; x.lineWidth = 6; x.strokeStyle = b ? 'rgba(0,0,0,.75)' : 'rgba(0,0,0,.18)'; x.strokeText(String(t).toUpperCase(), 0, 0); x.fillStyle = cols[i % cols.length]; x.fillText(String(t).toUpperCase(), 0, 0); x.restore(); }
      if (b) { x.save(); x.translate(w - 120, 70); x.rotate(-0.12); x.font = '900 44px Impact, sans-serif'; x.lineWidth = 7; x.strokeStyle = '#000'; x.strokeText(b.tag, 0, 0); x.fillStyle = b.col || '#ffcc33'; x.fillText(b.tag, 0, 0); x.restore(); } });
    const wall = (k, base, p, s, r) => { const tm = W3.mat([1, 1, 1], { tex: tagTex(k, base), spec: 0.08 }); bx(tm, p, s, r); };
    // the casino: a different build in every city
    const H = c.style === 'concrete' ? 15 : c.style === 'stucco' ? 7.5 : 11, Wd = c.style === 'stucco' ? 24 : 18;
    wall(0, c.brick, [0, H / 2, -7], [Wd, H, 8]); bx(toon(c.trim), [0, H + 0.2, -7], [Wd + 0.6, 0.4, 8.6]);
    if (c.style === 'stucco') { for (let i = 0; i < 12; i++) bx(toon('#9a3412'), [-Wd / 2 + 1 + i * (Wd - 2) / 11, H + 0.55, -2.8], [1.9, 0.35, 0.9], [0.35, 0, 0]); }
    if (c.style === 'concrete') { for (let f = 0; f < 3; f++) for (let i = 0; i < 5; i++) { const wx = -6.4 + i * 3.2, wy = 8.6 + f * 2.3; bx(toon('#20262e'), [wx, wy, -2.96], [2, 1.6, 0.08]); bx(neon(rnd() < 0.4 ? '#fde68a' : '#1e293b'), [wx, wy, -2.92], [1.7, 1.3, 0.04]); for (let q = 0; q < 4; q++) bx(toon('#4b5563', { spec: 1 }), [wx - 0.75 + q * 0.5, wy, -2.86], [0.06, 1.5, 0.06]); } }
    if (c.style === 'brick') for (let i = 0; i < 4; i++) { const wx = -5.4 + i * 3.6; bx(toon('#7a5a3a'), [wx, 8.6, -2.95], [2.2, 2.2, 0.08]); bx(toon('#5a3a1a'), [wx, 8.9, -2.9], [2.5, 0.28, 0.05], [0, 0, (rnd() - 0.5) * 0.3]); }
    const sign = W3.canvasTex('ctSign_' + c.id, 1024, 256, (x, w, h) => { x.fillStyle = '#07050b'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.shadowBlur = 30; x.shadowColor = c.neon; x.fillStyle = '#fff'; x.font = (c.style === 'stucco' ? 'italic ' : '') + '900 112px Impact, sans-serif'; x.fillText('TRAP HOUSE', w / 2, 122); x.shadowColor = c.neon2; x.fillStyle = c.neon2; x.font = '900 62px Impact, sans-serif'; x.fillText('★ ' + c.name.toUpperCase() + ' ★', w / 2, 210); x.lineWidth = 6; x.strokeStyle = c.neon; x.strokeRect(10, 10, w - 20, h - 20); });
    const sy = c.style === 'stucco' ? 5.3 : 5.8; bx(toon('#111'), [0, sy, -2.97], [10.4, 2.9, 0.1]); bx(W3.mat([1, 1, 1], { tex: sign, unlit: true }), [0, sy, -2.9], [10, 2.5, 0.06]);
    bx(toon('#2a2d33', { spec: 1 }), [0, 1.6, -2.94], [2.4, 3.2, 0.08]); for (let i = 0; i < 8; i++) bx(toon('#4a4f58', { spec: 1.2 }), [-0.98 + i * 0.28, 1.6, -2.86], [0.06, 3.1, 0.06]);
    bx(neon(c.neon), [0, 3.35, -2.88], [2.6, 0.08, 0.06]);
    // the crew's banner hanging down the front (their own picture if they put one up)
    if (b) { const bt = W3.canvasTex('ctBan_' + key, 256, 512, (x, w, h) => { const im = C.imgs[b.id]; x.fillStyle = b.col || '#333'; x.fillRect(0, 0, w, h); if (im) { const ah = h - 64 - 120, k0 = Math.max(w / im.width, ah / im.height); x.save(); x.globalAlpha = 0.45; x.drawImage(im, (w - im.width * k0) / 2, 64 + (ah - im.height * k0) / 2, im.width * k0, im.height * k0); x.restore(); const k = Math.min(w / im.width, ah / im.height); x.drawImage(im, (w - im.width * k) / 2, 64 + (ah - im.height * k) / 2, im.width * k, im.height * k); } else { x.font = '150px serif'; x.textAlign = 'center'; x.fillText(b.em || '👑', w / 2, 300); }
        x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, 0, w, 64); x.fillRect(0, h - 120, w, 120); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 46px Impact, sans-serif'; x.fillText('[' + b.tag + ']', w / 2, 50); x.font = '900 ' + (b.name.length > 12 ? 30 : 38) + 'px Impact, sans-serif'; x.fillText(b.name.toUpperCase(), w / 2, h - 66); x.font = '800 22px system-ui'; x.fillStyle = '#ffe08a'; x.fillText('RUNS ' + c.name.toUpperCase(), w / 2, h - 28);
        x.fillStyle = 'rgba(0,0,0,.4)'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 4, h - 6, 24, 6); });
      for (const sx of [-1, 1]) { const px = sx * (Wd / 2 - 2.6), ph = Math.min(H - 1.2, 9.4); bx(toon('#222'), [px, ph + 0.15, -2.75], [3.4, 0.14, 0.14]); bx(W3.mat([1, 1, 1], { tex: bt, spec: 0.1 }), [px, ph - 2.9, -2.82], [3, 5.8, 0.04], [0.02, 0, 0]); } }
    else { for (const sx of [-1, 1]) bx(neon('rgba(0,0,0,0)') && toon('#3a3a3a'), [sx * (Wd / 2 - 2.6), 5, -2.85], [2.8, 0.1, 0.06]); }
    // the CHALLENGE board by the door
    const cb = W3.canvasTex('ctChal_' + key, 256, 320, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ef4444'; x.lineWidth = 10; x.strokeRect(6, 6, w - 12, h - 12); x.textAlign = 'center'; x.shadowColor = '#ef4444'; x.shadowBlur = 18; x.fillStyle = '#fecaca'; x.font = '60px serif'; x.fillText('⚔️', w / 2, 84); x.font = '900 46px Impact, sans-serif'; x.fillText('CHALLENGE', w / 2, 150); x.shadowBlur = 0; x.fillStyle = '#fff'; x.font = '800 24px system-ui'; x.fillText(b ? 'WHO RUNS IT:' : 'NOBODY RUNS IT', w / 2, 200); if (b) { x.fillStyle = b.col || '#ffcc33'; x.font = '900 34px Impact, sans-serif'; x.fillText('[' + b.tag + ']', w / 2, 244); x.fillStyle = '#fff'; x.font = '800 20px system-ui'; x.fillText(b.name.slice(0, 18), w / 2, 280); } else { x.fillStyle = '#ffe08a'; x.font = '900 30px Impact, sans-serif'; x.fillText('TAKE IT', w / 2, 250); } });
    const cx = 3.6; for (const lx of [-0.75, 0.75]) cy(toon('#3a2a1a'), [cx + lx, 0, -1.6], [0.07, 1.3, 0.07], [-0.12, 0, 0]); bx(toon('#1a1a1a'), [cx, 1.95, -1.68], [2.2, 2.75, 0.08], [-0.12, 0, 0]); bx(W3.mat([1, 1, 1], { tex: cb, unlit: true }), [cx, 1.95, -1.62], [2.0, 2.55, 0.02], [-0.12, 0, 0]);
    // the buildings on both sides, tagged up
    wall(1, c.side[0], [-Wd / 2 - 7, 5, -8], [14, 10, 8]); wall(2, c.side[1], [Wd / 2 + 7, 6, -8], [14, 12, 8]);
    wall(3, c.side[1], [-Wd / 2 - 21, 7, -9], [14, 14, 8]); wall(4, c.side[0], [Wd / 2 + 21, 4.5, -9], [14, 9, 8]);
    // a low wall along the sidewalk, tagged too
    wall(5, c.style === 'stucco' ? '#b9a07c' : '#6b6b6b', [-Wd / 2 - 7, 0.7, -0.6], [12, 1.4, 0.6]);
    // street lights, trash, a dumpster, the bus stop
    for (const lx of [-16, 14, 34]) { cy(toon('#2a2d33'), [lx, 0, 4.8], [0.13, 7.5, 0.13]); bx(toon('#2a2d33'), [lx + 0.8, 7.4, 4.8], [1.7, 0.13, 0.13]); bx(neon('#fff2c0'), [lx + 1.4, 7.3, 4.8], [0.55, 0.1, 0.32]); }
    bx(toon(c.style === 'stucco' ? '#1e3a8a' : '#14532d', { spec: 0.4 }), [Wd / 2 + 3, 1.05, -2], [3, 2.1, 1.8]); bx(toon('#0f2d1a'), [Wd / 2 + 3, 2.2, -2.3], [3.1, 0.18, 1.3], [0.4, 0, 0]);
    for (let i = 0; i < 3; i++) cy(toon('#4b5563', { spec: 0.6 }), [-6.5 - i * 1.1, 0, -1.6 - (i % 2) * 0.5], [0.42, 1.2, 0.42]);
    if (c.style === 'stucco') for (const px of [-28, -18, 19, 32]) { cy(toon('#7c5a3a'), [px, 0, 2], [0.28, 10, 0.28], [0, 0, (rnd() - 0.5) * 0.16]); for (let k = 0; k < 7; k++) bx(toon('#15803d'), [px + Math.cos(k * 0.9) * 1.3, 9.9, 2 + Math.sin(k * 0.9) * 1.3], [2.8, 0.12, 0.7], [0, -k * 0.9, -0.4]); }
    if (c.style === 'concrete') for (let i = 0; i < 6; i++) add(m('sph', G.sphere(10)), toon('#e5eef7', { spec: 0.6 }), [-14 + i * 6.2 + rnd() * 2, 0, 4.3], [0, 0, 0], [1.6 + rnd(), 0.5, 0.9]);
    // the bus stop you got off at
    const bsx = -11; for (const lx of [-1.6, 1.6]) cy(toon('#334155', { spec: 1 }), [bsx + lx, 0, 3.6], [0.08, 2.6, 0.08]); bx(W3.mat('#9fb4c8', { alpha: 0.3, blend: true }), [bsx, 1.4, 2.9], [3.3, 2.4, 0.04]); bx(toon('#1e293b'), [bsx, 2.66, 3.3], [3.6, 0.12, 1.3]); bx(toon('#6b4a2a'), [bsx, 0.5, 3.1], [2.6, 0.1, 0.5]);
    const bsT = W3.canvasTex('ctBusS', 128, 128, (x, w, h) => { x.fillStyle = '#1d4ed8'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '64px serif'; x.fillText('🚌', w / 2, 74); x.font = '900 34px system-ui'; x.fillText('BUS', w / 2, 116); }); cy(toon('#475569'), [bsx + 2.3, 0, 4.2], [0.06, 3.4, 0.06]); bx(W3.mat([1, 1, 1], { tex: bsT, unlit: true }), [bsx + 2.3, 3.25, 4.22], [0.8, 0.8, 0.03]);
    // you, standing at the bus stop
    try { const look = A.look(), P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); const k = 0.55; P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k]; const g = W3.group([bsx + 0.6, 0, 3.9], [0, 0.5, 0]); g.kids.push(P); g.kids.push(W3.blob(1.1, 1.1, 0.5)); scene.kids.push(g); } catch (e) {}
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    A.camTo([-3, 4.2, 19], [0, 4.6, -3], 52);
    return scene; }
  let t = 0; function frame(dt) { if (!C.on) return; if (C.sub) { if (C.sub.frame) C.sub.frame(dt); return; } t += dt; const R = A.R(); if (R) R.cam.far = 260; const s = Math.sin(t * 0.18); A.camTo([-3 + s * 2.2, 4.2, 19], [s * 0.8, 4.6, -3], 52); }

  root.CITY = { attach(a) { A = a; setTimeout(refresh, 2500); setInterval(() => { if (!document.hidden && A && (C.on || document.getElementById('hBlocks'))) refresh(); }, 120000); }, open, close, build, frame, busStop, refresh, paintHome, active: () => C.on, sub, endSub, CITIES, _C: C, _A: () => A };
})(window);
