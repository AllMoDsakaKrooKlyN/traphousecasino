/* Profiles: your avatar, your car and your pet standing together, plus your record in every game (swipe left and right through them),
   lifetime money won and lost. Anybody can see the avatar, the car and the pet; the numbers can be made private.
   Your record rides along with your look, so other people see it at the table, in the lobby and at the movies. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => (n < 0 ? '-' : '') + '🪙' + Math.abs(Math.round(n || 0)).toLocaleString();
  const P = { on: false, who: null };

  // ---------- keeping score ----------
  // r: 'w' win, 'l' loss, 'p' push/tie; net: coins up or down from that game
  function rec(game, r, net) {
    if (!A || !game) return; try { if (root.LB) root.LB.rec(game, r, +net || 0); } catch (e) {} const S = A.state(); S.gst = S.gst || {}; S.life = S.life || { won: 0, lost: 0 };
    const g = S.gst[game] || (S.gst[game] = [0, 0, 0]); g[r === 'w' ? 0 : r === 'l' ? 1 : 2]++;
    try { if (root.LVL) root.LVL.xp(r === 'w' ? 30 : r === 'l' ? 10 : 15); } catch (e) {} net = Math.round(+net || 0); if (net > 0) S.life.won += net; if (net < 0) S.life.lost += -net; A.save();
  }
  // the short version that travels with your look (kept small)
  function packed() { const S = A.state(); const g = {}; for (const k in (S.gst || {})) g[k] = S.gst[k]; const L = S.life || { won: 0, lost: 0 };
    const cw = S.crew ? { t: S.crew.tag, e: S.crew.em, n: S.crew.name, c: S.crew.col } : undefined;
    return S.pfPrivate ? { pv: 1, cw } : { g, w: L.won, x: L.lost, t: (S.stats && S.stats.games) || 0, cw }; }
  const pct = g => { const n = g[0] + g[1]; return n ? Math.round(g[0] / n * 100) : 0; };

  // ---------- the little card when you tap somebody's name in a game ----------
  function mini(o) {
    const pf = (o.look && o.look.pf) || null, g = pf && pf.g && pf.g[o.game], fr = A.isFriend(o.pid);
    const line = !pf ? '<p class="sub">Their game is older, so no record yet.</p>' : pf.pv ? '<p>🔒 They keep their record private.</p>'
      : '<p><b>' + esc(A.gameName(o.game)) + ':</b> ' + (g ? g[0] + ' W · ' + g[1] + ' L' + (g[2] ? ' · ' + g[2] + ' tied' : '') + ' · <b>' + pct(g) + '%</b> wins' : 'first time playing this one') + '</p>';
    A.dialog('<h3>' + esc(o.name) + '</h3>' + line, (o.pid && !fr ? [['➕ Add friend', 'btn green', () => A.friendRequest(o.pid, o.name)]] : []).concat(o.pid ? [[A.isMuted(o.pid) ? '🔊 Unmute' : '🔇 Mute', 'btn ghost', () => A.muteSet(o.pid, o.name, A.isMuted(o.pid) ? 0 : 1)], [A.isBlocked(o.pid) ? '✅ Unblock' : '🚫 Block', 'btn ghost', () => A.muteSet(o.pid, o.name, A.isBlocked(o.pid) ? 0 : 2)]] : []).concat([['👤 Full profile', 'btn', () => setTimeout(() => open(o), 50)], ['🚩 Report', 'btn ghost', () => setTimeout(() => A.report && A.report({ pid: o.pid, name: o.name, where: 'table' }), 50)], ['Close', 'btn ghost']]));
  }

  // ---------- the profile screen ----------
  function open(o) { // o: { name, pid, look (object or JSON) }, or nothing for your own
    let look = o && o.look; if (typeof look === 'string') { try { look = JSON.parse(look); } catch (e) { look = null; } }
    const mine = !o || !o.pid || o.pid === A.pid();
    P.who = mine ? { name: A.name(), look: JSON.parse(A.lookJson()), mine: true } : { name: o.name || 'Player', pid: o.pid, look: look || {}, mine: false };
    if (mine) P.who.look.pf = packed();
    P.on = true; P.pf = null; if (A.enterProfile()) { ui(); loadPf(); return; }
    P.on = false; A.dialog('<h3>👤 ' + esc(P.who.name) + '</h3><div style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;text-align:left">' + cardsHtml() + '</div><p class="sub" style="margin-top:6px">◀ swipe ▶ · See their car and pet on their profile from the main menu.</p>', [['Close', 'btn ghost']]); // in the middle of a game: just the numbers
  }
  function close() { P.on = false; const u = document.getElementById('pfUI'); if (u) u.remove(); }
  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const fl = W3.canvasTex('pfFloor', 512, 512, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#3a2f4a'); gr.addColorStop(1, '#120c1c'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,204,51,.25)'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h / 2, w * 0.3, 0, 7); x.stroke(); });
    scene.kids.push(W3.node(m('pfPlane', G.plane(40, 40)), W3.mat([1, 1, 1], { tex: fl, spec: 0.2 }), [0, 0, 0]));
    { const nm = String(P.who.name || '').slice(0, 14), cw = P.who.look && P.who.look.pf && P.who.look.pf.cw; // a brick wall with their name sprayed big, their crew tag, and neon
      const wall = W3.canvasTex('pfWall_' + nm + (cw ? cw.t : ''), 1024, 384, (x, w, h) => { x.fillStyle = '#4a2418'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c2 = 0; c2 < 18; c2++) { x.fillStyle = ['#5a2a1c', '#6b3322', '#4f2619', '#5f2e1f'][(r * 7 + c2 * 3) % 4]; x.fillRect(c2 * 60 + (r % 2) * 30 - 30, r * 24, 56, 20); }
        x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, w, h); x.save(); x.translate(w / 2, h * 0.46); x.rotate(-0.06); x.font = '900 150px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 14; x.strokeStyle = '#111'; x.strokeText(nm.toUpperCase(), 0, 0);
        const gr = x.createLinearGradient(-300, -60, 300, 60); gr.addColorStop(0, '#ff2e9a'); gr.addColorStop(0.5, '#ffcc33'); gr.addColorStop(1, '#22d3ee'); x.fillStyle = gr; x.fillText(nm.toUpperCase(), 0, 0); x.restore();
        if (cw) { x.font = '900 56px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = cw.c || '#ffcc33'; x.shadowColor = cw.c || '#ffcc33'; x.shadowBlur = 20; x.fillText((cw.e || '') + ' ' + cw.t, w * 0.82, h * 0.86); x.shadowBlur = 0; }
        for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.08) + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 0, 7); x.fill(); } });
      scene.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: wall, spec: 0.05 }), [0, 6, -9], [0, 0, 0], [40, 12, 0.3]));
      scene.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat('#ff2e9a', { unlit: true }), [0, 11.6, -8.8], [0, 0, 0], [40, 0.12, 0.05])); scene.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat('#22d3ee', { unlit: true }), [0, 0.2, -8.8], [0, 0, 0], [40, 0.1, 0.05])); }
    const L = P.who.look || {};
    try { const pl = W3.group([-3.4, 0, 1.4], [0, 0.45, 0]); const body = W3.buildPlayer(L); if (body.parts && body.parts.legs) { body.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); body.pos = [0, body.standY || 2.62, 0]; } pl.kids.push(body); scene.kids.push(pl); } catch (e) {}
    if (root.CARS) try { const cfg = L.car ? root.CARS.unpack(L.car) : null; if (cfg || P.who.mine) { const car = root.CARS.build(W3, cfg || root.CARS.DEFAULT); const g = W3.group([-0.6, 0.3, -4.6], [0, -0.9, 0]); g.scl = [2.1, 2.1, 2.1]; g.kids.push(car); // the car big enough to climb in, on a lit turntable like a showroom
        const tt = W3.group([-0.6, 0, -4.6], [0, 0, 0]); tt.kids.push(W3.node(W3.m('cyl', G.cylinder(1, 1, 1, 40)), W3.mat('#111', { spec: 3, shin: 220 }), [0, 0.15, 0], [0, 0, 0], [6.4, 0.3, 6.4])); tt.kids.push(W3.node(W3.m('cyl', G.cylinder(1, 1, 1, 40)), W3.mat('#ff2e9a', { unlit: true }), [0, 0.31, 0], [0, 0, 0], [6.5, 0.04, 6.5])); tt.kids.push(W3.node(W3.m('cyl', G.cylinder(1, 1, 1, 40)), W3.mat('#1a1a22', { spec: 2.5, shin: 200 }), [0, 0.33, 0], [0, 0, 0], [6.2, 0.02, 6.2]));
        tt.kids.push(W3.node(W3.m('cone', G.cylinder(0.3, 4.5, 1, 20)), W3.mat('#fff6d8', { alpha: 0.09, blend: true, unlit: true }), [0, 5, 0], [0, 0, 0], [1, 10, 1])); scene.kids.push(tt); scene.kids.push(g); P.car = car; P.carG = g; } } catch (e) {}
    if (root.PETS) try { const cfg = L.pet ? root.PETS.unpack(L.pet) : null; if (cfg && cfg.p_pet !== 'none') { const pg = root.PETS.build(W3, cfg); pg.pos = [-1.4, 0, 2.8]; pg.rot = [0, -0.3, 0]; pg.scl = [1.3, 1.3, 1.3]; scene.kids.push(pg); P.pet = pg; } else P.pet = null; } catch (e) { P.pet = null; }
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  function frame(dt) { if (!P.on) return; if (P.carG) P.carG.rot = [0, -0.9 + Math.sin(performance.now() / 4000) * 0.35, 0]; A.camTo([1.0, 4.4, 14.5], [1.0, 2.3, 0], 42); if (P.pet && root.PETS) try { root.PETS.tick(P.pet, dt); } catch (e) {} if (P.car && root.CARS) try { root.CARS.tick(P.car, performance.now() / 1000, dt); } catch (e) {} }
  function cardsHtml() {
    const w = P.who, pf = w.look.pf, priv = !pf || pf.pv, games = pf && pf.g ? Object.keys(pf.g).filter(k => pf.g[k][0] + pf.g[k][1] + pf.g[k][2] > 0).sort((a, b) => (pf.g[b][0] + pf.g[b][1]) - (pf.g[a][0] + pf.g[a][1])) : [];
    const card = (title, body) => '<div style="flex:0 0 100%;scroll-snap-align:start;box-sizing:border-box;padding:12px 14px;background:linear-gradient(160deg,rgba(40,28,4,.92),rgba(14,10,4,.92));border:1px solid #ffcc33;border-radius:16px">' + '<div style="font:800 13px system-ui;color:#ffcc33;margin-bottom:6px">' + title + '</div>' + body + '</div>';
    const big = (v, l) => '<div style="display:inline-block;margin:0 14px 6px 0"><div style="font:900 24px system-ui">' + v + '</div><div style="font-size:12px;opacity:.75">' + l + '</div></div>';
    let cards = '';
    if (priv) cards = card('🔒 Private', '<p style="margin:4px 0">' + (w.mine ? 'Your record is hidden. People still see your look, your car and your pet.' : esc(w.name) + ' keeps their record private.') + '</p>');
    else {
      const tot = games.reduce((a, k) => [a[0] + pf.g[k][0], a[1] + pf.g[k][1], a[2] + pf.g[k][2]], [0, 0, 0]);
      cards = card('💰 Lifetime', big(money(pf.w || 0), 'won') + big(money(pf.x || 0), 'lost') + big(money((pf.w || 0) - (pf.x || 0)), 'overall') + '<br>' + big(tot[0] + tot[1] + tot[2], 'games') + big(pct(tot) + '%', 'wins'))
        + games.map(k => { const g = pf.g[k]; return card(esc(A.gameName(k)), big(g[0], 'wins') + big(g[1], 'losses') + (g[2] ? big(g[2], 'ties') : '') + big(pct(g) + '%', 'win rate') + '<div style="height:8px;border-radius:5px;background:rgba(255,255,255,.15);overflow:hidden"><div style="height:100%;width:' + pct(g) + '%;background:linear-gradient(90deg,#2bd66b,#ffcc33)"></div></div>'); }).join('')
        || card('🎲 Games', '<p style="margin:4px 0">' + (w.mine ? 'Play a few games and your record shows up here.' : 'No games yet.') + '</p>');
    }
    if (w.mine && root.HUSTLE && root.HUSTLE.banked) { const B = root.HUSTLE.banked(); // level 5+: hustle money banks itself; here's what came in and from where
      cards = card('🏦 Hustle bank', (B.on ? '<div style="font-size:12px;opacity:.8;margin-bottom:4px">Level 5+: your hustle money goes straight in. No more Collect button.</div>' : '<div style="font-size:12px;opacity:.8;margin-bottom:4px">Hit level 5 and your hustle money banks itself.</div>') + big(money(B.total), 'banked so far') + (B.parts.length ? '<div style="margin-top:6px;text-align:left">' + B.parts.map(([n, v]) => '<div style="display:flex;justify-content:space-between;font:700 13px system-ui;padding:3px 0;border-bottom:1px solid rgba(255,255,255,.08)"><span>' + esc(n) + '</span><span style="color:#86efac">' + money(v) + '</span></div>').join('') + '</div>' : '')) + cards; }
    if (root.GEARSTAT) { const L = w.look || {}, t = root.GEARSTAT.total(L, L.lv), fw = +L.fw || 0, fl = +L.fl || 0; // the street: fight stats from what they have on, and their street fight record
      cards = card('🥊 Street fights', big(fw, 'wins') + big(fl, 'losses') + big(fw + fl ? Math.round(fw / (fw + fl) * 100) + '%' : '-', 'win rate') + '<br>' + big('🛡️ ' + t.a, 'armor') + big('💥 ' + t.p, 'power') + big('⚡ ' + t.s, 'stamina') + big(t.pw, 'total power') + '<div style="font-size:11px;opacity:.7">Level ' + t.lv + ' · from what they have on right now</div>') + cards; }
    return cards;
  }
  // ---------- the profile screen on top of the 3D: banner + picture + name + crew + bio up top, the numbers in tabs (no sideways swiping) ----------
  const BANS = { fire: 'linear-gradient(120deg,#7f1d1d,#ea580c 45%,#facc15)', money: 'radial-gradient(circle at 15% 40%,#86efac 0 6%,transparent 7%),radial-gradient(circle at 70% 60%,#86efac 0 5%,transparent 6%),linear-gradient(120deg,#052e16,#15803d)', city: 'linear-gradient(0deg,#0f172a 0 30%,transparent 30%),repeating-linear-gradient(90deg,#1e293b 0 18px,#334155 18px 22px,#0f172a 22px 40px),linear-gradient(#1e1b4b,#7c3aed)',
    smoke: 'radial-gradient(ellipse at 30% 50%,rgba(255,255,255,.35),transparent 55%),radial-gradient(ellipse at 80% 40%,rgba(255,255,255,.2),transparent 50%),linear-gradient(120deg,#18181b,#52525b)', neon: 'linear-gradient(120deg,#ff00aa,#7c3aed 40%,#00e5ff)', gold: 'linear-gradient(120deg,#78350f,#d4af37 40%,#fde68a 55%,#b8860b)', chrome: 'linear-gradient(120deg,#9ca3af,#f8fafc 35%,#6b7280 60%,#e5e7eb)', purple: 'linear-gradient(120deg,#2e1065,#a21caf)', ice: 'linear-gradient(120deg,#0c4a6e,#7dd3fc 50%,#e0f2fe)', blood: 'linear-gradient(120deg,#000,#7f1d1d 50%,#dc2626)' };
  const banCss = b => b && b.startsWith('data:') ? 'url(' + b + ') center/cover' : BANS[(b || '').replace('preset:', '')] || BANS.purple;
  async function pfCall(o) { const u = A.fast && A.fast(); if (!u) throw new Error('Needs the internet.'); const j = await fetch(u, { method: 'POST', body: JSON.stringify(o) }).then(r => r.json()); if (!j.ok) throw new Error(j.error || 'Didn’t save.'); return j; }
  async function loadPf() { const pid = P.who.mine ? A.pid() : P.who.pid; if (!pid) return; try { const j = await pfCall({ op: 'pfGet', pid }); P.pf = j.pf[pid] || {}; } catch (e) { P.pf = P.pf || {}; } if (P.on) ui(); }
  // pictures get shrunk on the phone first (a profile picture is about 10 KB), so they're quick for everybody
  function shrink(file, w, h, q) { return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), s2 = Math.max(w / img.width, h / img.height), dw = img.width * s2, dh = img.height * s2; x.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', q)); }; img.onerror = () => rej(new Error('That picture won’t open.')); img.src = url; }); }
  async function save(o) { try { const j = await pfCall(Object.assign({ op: 'pfPut', tok: A.tok(), pid: A.pid() }, o)); P.pf = j.pf; A.toast('✅ Saved.'); ui(); } catch (e) { A.toast(esc(e.message), 3000); } }
  function fitWhole(file, mw, mh, lim) { return new Promise((res, rej) => { const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, mw / img.width, mh / img.height), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); let q = 0.72, d = c.toDataURL('image/jpeg', q); while (d.length > lim && q > 0.3) { q -= 0.1; d = c.toDataURL('image/jpeg', q); } res(d); }; img.onerror = () => rej(new Error('That picture won’t open.')); img.src = url; }); }
  function pickFile(cb) { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.onchange = () => { if (f.files && f.files[0]) cb(f.files[0]); }; f.click(); }
  function ui() {
    let u = document.getElementById('pfUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'pfUI';
    u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff';
    const w = P.who, pf = w.look.pf || {}, priv = !pf || pf.pv, X = P.pf || {}, cw = pf.cw, games = !priv && pf.g ? Object.keys(pf.g).filter(k => pf.g[k][0] + pf.g[k][1] + pf.g[k][2] > 0).sort((a, b) => (pf.g[b][0] + pf.g[b][1]) - (pf.g[a][0] + pf.g[a][1])) : [];
    if (!P.tab || (P.tab !== 'all' && !games.includes(P.tab))) P.tab = 'all';
    const big = (v, l) => '<div style="flex:1;min-width:70px;background:rgba(255,255,255,.07);border-radius:12px;padding:8px 6px;text-align:center"><div style="font:900 20px system-ui">' + v + '</div><div style="font-size:11px;opacity:.75">' + l + '</div></div>';
    let stats = '';
    if (priv) stats = '<div style="padding:10px;opacity:.85">🔒 ' + (w.mine ? 'Your record is hidden. People still see your look, your car and your pet.' : esc(w.name) + ' keeps their record private.') + '</div>';
    else if (P.tab === 'all') { const tot = games.reduce((a, k) => [a[0] + pf.g[k][0], a[1] + pf.g[k][1], a[2] + pf.g[k][2]], [0, 0, 0]);
      stats = '<div style="display:flex;flex-wrap:wrap;gap:6px">' + big(money(pf.w || 0), 'won') + big(money(pf.x || 0), 'lost') + big(money((pf.w || 0) - (pf.x || 0)), 'overall') + big(tot[0] + tot[1] + tot[2], 'games') + big(pct(tot) + '%', 'wins') + '</div>'; }
    else { const g = pf.g[P.tab]; stats = '<div style="display:flex;flex-wrap:wrap;gap:6px">' + big(g[0], 'wins') + big(g[1], 'losses') + (g[2] ? big(g[2], 'ties') : '') + big(pct(g) + '%', 'win rate') + '</div><div style="height:8px;border-radius:5px;background:rgba(255,255,255,.15);margin-top:8px;overflow:hidden"><div style="height:100%;width:' + pct(g) + '%;background:linear-gradient(90deg,#22c55e,#facc15)"></div></div>'; }
    const pic = X.pic ? '<img src="' + X.pic + '" style="width:100%;height:100%;object-fit:cover">' : '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font:900 30px system-ui;background:linear-gradient(135deg,#7c3aed,#ec4899)">' + esc((w.name || '?').slice(0, 1).toUpperCase()) + '</div>';
    u.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));pointer-events:auto"><button class="btn ghost" id="pfBack" style="padding:6px 12px;width:auto">‹ Back</button></div>' +
      '<div style="position:absolute;right:12px;top:max(10px,env(safe-area-inset-top));width:min(360px,46vw);max-height:calc(100vh - 20px);overflow:auto;pointer-events:auto;background:rgba(10,6,16,.86);border:1px solid rgba(255,204,51,.45);border-radius:18px;box-shadow:0 8px 26px #000">' +
        '<div style="height:84px;background:' + banCss(X.ban) + ';border-radius:18px 18px 0 0;position:relative">' +  (w.mine ? '<button class="btn ghost" id="pfBan" style="position:absolute;left:6px;top:6px;padding:3px 8px;font-size:12px;width:auto;background:rgba(0,0,0,.55)">🏳️ Banner</button>' : '') + '</div>' +
        '<div style="display:flex;gap:10px;align-items:flex-end;padding:0 12px;margin-top:-34px;position:relative"><div id="pfPic" style="width:72px;height:72px;border-radius:50%;overflow:hidden;border:3px solid #ffcc33;box-shadow:0 3px 10px #000;flex:none;background:#000;' + (w.mine ? 'cursor:pointer' : '') + '">' + pic + '</div>' +
          '<div style="flex:1;min-width:0;padding-bottom:2px"><div style="font:900 20px system-ui;text-shadow:0 2px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(w.name) + '</div>' +
          (cw ? '<div style="display:inline-flex;gap:4px;align-items:center;margin-top:2px;background:' + (cw.c || '#ffcc33') + ';color:#111;border-radius:8px;padding:1px 7px;font:900 12px system-ui">' + esc(cw.e || '') + ' [' + esc(cw.t) + '] ' + esc(cw.n || '') + '</div>' : '<div style="font-size:12px;opacity:.6">No crew</div>') + '</div></div>' +
        '<div style="padding:8px 12px 0;font-size:13.5px;line-height:1.35;opacity:.95">' + (X.bio ? esc(X.bio) : w.mine ? '<span style="opacity:.6">Tap ✍️ Bio to say something about yourself.</span>' : '') + '</div>' +
        (w.mine ? '<div style="display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px 0"><button class="btn ghost" id="pfPicB" style="padding:5px 10px;font-size:13px;width:auto">📷 Picture</button><button class="btn ghost" id="pfBanB" style="padding:5px 10px;font-size:13px;width:auto">🏳️ Banner</button><button class="btn ghost" id="pfBio" style="padding:5px 10px;font-size:13px;width:auto">✍️ Bio</button></div>' : '') +
        (root.GEARSTAT ? (() => { const L = w.look || {}, t = root.GEARSTAT.total(L, L.lv), fw = +L.fw || 0, fl = +L.fl || 0, tile = (v, l) => '<div style="flex:1;background:rgba(255,255,255,.06);border-radius:10px;padding:5px 4px;text-align:center"><div style="font:900 15px system-ui">' + v + '</div><div style="font-size:10.5px;opacity:.7">' + l + '</div></div>';
          return '<div style="padding:10px 12px 0"><div style="font:800 12px system-ui;color:#fca5a5;margin-bottom:4px">🥊 Street fights · level ' + t.lv + '</div><div style="display:flex;gap:5px">' + tile(fw, 'wins') + tile(fl, 'losses') + tile('🛡️' + t.a, 'armor') + tile('💥' + t.p, 'power') + tile('⚡' + t.s, 'stamina') + '</div></div>'; })() : '') +
        (w.mine && root.HUSTLE && root.HUSTLE.banked ? (() => { const B = root.HUSTLE.banked(); if (!B.on && !B.total) return ''; // level 5+: hustle money banks itself
          return '<div style="padding:10px 12px 0"><div style="font:800 12px system-ui;color:#86efac;margin-bottom:4px">🏦 Hustle bank · ' + money(B.total) + ' banked</div>' + (B.on ? '' : '<div style="font-size:11px;opacity:.7">Hit level 5 and your hustle money banks itself.</div>') + '<div style="background:rgba(255,255,255,.06);border-radius:10px;padding:4px 10px">' + (B.parts.length ? B.parts.map(([n, v]) => '<div style="display:flex;justify-content:space-between;font:700 12.5px system-ui;padding:3px 0"><span>' + esc(n) + '</span><span style="color:#86efac">' + money(v) + '</span></div>').join('') : '<div style="font-size:12px;opacity:.7;padding:4px 0">Nothing banked yet. It comes in on its own.</div>') + '</div></div>'; })() : '') +
        '<div style="padding:10px 12px 4px"><select id="pfTab" style="width:100%;padding:8px 10px;border-radius:12px;background:#1b1426;color:#fff;border:1px solid #555;font:700 14px system-ui">' + '<option value="all">💰 Lifetime: everything</option>' + games.map(k => '<option value="' + k + '"' + (P.tab === k ? ' selected' : '') + '>🎮 ' + esc(A.gameName(k)) + '</option>').join('') + '</select></div>' +
        '<div style="padding:4px 12px 12px">' + stats + '</div>' +
        (w.mine ? '<label style="display:flex;gap:8px;align-items:center;margin:0 12px 12px;background:rgba(255,255,255,.06);border-radius:12px;padding:8px;font-size:13px"><input type="checkbox" id="pfPriv"' + (A.state().pfPrivate ? ' checked' : '') + '> 🔒 Keep my record and money private</label>'
          : '<div style="display:flex;gap:6px;padding:0 12px 12px">' + (A.isFriend(w.pid) ? '' : '<button class="btn green" id="pfAdd" style="flex:1">➕ Add friend</button>') + '</div>') + '</div>';
    document.body.appendChild(u);
    document.getElementById('pfBack').onclick = () => { close(); A.back(); };
    document.getElementById('pfTab').onchange = e => { P.tab = e.target.value; ui(); };
    const pv = document.getElementById('pfPriv'); if (pv) pv.onchange = () => { A.state().pfPrivate = pv.checked ? 1 : 0; A.save(); P.who.look.pf = packed(); ui(); A.toast(pv.checked ? '🔒 Your record is private now.' : '🔓 People can see your record.'); };
    const ad = document.getElementById('pfAdd'); if (ad) ad.onclick = () => A.friendRequest(w.pid, w.name);
    if (w.mine) {
      const doPic = () => pickFile(async f => { try { save({ pic: await shrink(f, 192, 192, 0.78) }); } catch (e) { A.toast(esc(e.message)); } });
      document.getElementById('pfPic').onclick = doPic; document.getElementById('pfPicB').onclick = doPic;
      document.getElementById('pfBan').onclick = async () => { const keys = Object.keys(BANS); const i = await A.dialog('<h3>🏳️ Your banner</h3><p class="sub">Pick one, or put up your own picture.</p><p style="font-size:13px;font-weight:800;color:#ffe08a;margin:0 0 6px">📐 Picture size that fills the whole banner: 1000 × 250 pixels (4 wide to 1 tall)</p><div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px">' + keys.map(k => '<div style="height:34px;border-radius:8px;background:' + BANS[k] + ';display:flex;align-items:center;justify-content:center;font:800 12px system-ui;text-shadow:0 1px 2px #000">' + k + '</div>').join('') + '</div>', keys.map(k => [k.charAt(0).toUpperCase() + k.slice(1), 'btn ghost']).concat([['📷 My own picture', 'btn green']]).concat(X.ban && X.ban.startsWith('data:') ? [['✂️ Crop my picture', 'btn purple']] : []).concat([['‹ Back', 'btn ghost']]));
        if (i >= 0 && i < keys.length) save({ ban: 'preset:' + keys[i] }); else if (i === keys.length) pickFile(async f => { try { const whole = await fitWhole(f, 1200, 600, 400000); cropBan(whole); } catch (e) { A.toast(esc(e.message)); } }); else if (i === keys.length + 1 && X.ban && X.ban.startsWith('data:')) cropBan(X.ban, 1); };
      /* fit the picture to the banner's own shape */
      const cropBan = async (whole, by) => { const el = document.getElementById('pfBan'), w = el && el.parentNode ? el.parentNode.offsetWidth : 340, r = 4; if (!window.CROP) return save({ ban: whole.length < 85000 ? whole : await fitWhole(await (await fetch(whole)).blob(), 800, 400, 85000) }); try { const b = by ? await CROP.open(whole, r, 1000, 85000) : await CROP.auto(whole, r, 1000, 85000); if (b) save({ ban: b }); } catch (e) { A.toast(esc(e.message)); } };
      { const bb = document.getElementById('pfBanB'); if (bb) bb.onclick = () => document.getElementById('pfBan').click(); }
      document.getElementById('pfBio').onclick = async () => { const i = await A.dialog('<h3>✍️ Your bio</h3><input id="pfBioT" maxlength="90" value="' + esc(X.bio || '') + '" style="width:100%;padding:10px;border-radius:12px;border:1px solid #555;background:#111;color:#fff;font:inherit;box-sizing:border-box"><p class="sub">Up to 90 letters. Everybody sees it.</p>', [['Save', 'btn green', () => { const t = (document.getElementById('pfBioT') || {}).value || ''; save({ bio: t }); }], ['‹ Back', 'btn ghost']]); };
    }
  }
  root.PROFILE = { attach(a) { A = a; }, rec, packed, mini, open, close, build, frame, active: () => P.on };
})(window);
