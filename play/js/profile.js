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
    if (!A || !game) return; const S = A.state(); S.gst = S.gst || {}; S.life = S.life || { won: 0, lost: 0 };
    const g = S.gst[game] || (S.gst[game] = [0, 0, 0]); g[r === 'w' ? 0 : r === 'l' ? 1 : 2]++;
    net = Math.round(+net || 0); if (net > 0) S.life.won += net; if (net < 0) S.life.lost += -net; A.save();
  }
  // the short version that travels with your look (kept small)
  function packed() { const S = A.state(); const g = {}; for (const k in (S.gst || {})) g[k] = S.gst[k]; const L = S.life || { won: 0, lost: 0 };
    return S.pfPrivate ? { pv: 1 } : { g, w: L.won, x: L.lost, t: (S.stats && S.stats.games) || 0 }; }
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
    P.on = true; if (A.enterProfile()) { ui(); return; }
    P.on = false; A.dialog('<h3>👤 ' + esc(P.who.name) + '</h3><div style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;text-align:left">' + cardsHtml() + '</div><p class="sub" style="margin-top:6px">◀ swipe ▶ · See their car and pet on their profile from the main menu.</p>', [['Close', 'btn ghost']]); // in the middle of a game: just the numbers
  }
  function close() { P.on = false; const u = document.getElementById('pfUI'); if (u) u.remove(); }
  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const fl = W3.canvasTex('pfFloor', 512, 512, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#3a2f4a'); gr.addColorStop(1, '#120c1c'); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,204,51,.25)'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h / 2, w * 0.3, 0, 7); x.stroke(); });
    scene.kids.push(W3.node(m('pfPlane', G.plane(40, 40)), W3.mat([1, 1, 1], { tex: fl, spec: 0.2 }), [0, 0, 0]));
    scene.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#1a1424'), [0, 6, -9], [0, 0, 0], [40, 12, 0.3]));
    const L = P.who.look || {};
    try { const pl = W3.group([-3.4, 0, 1.4], [0, 0.45, 0]); const body = W3.buildPlayer(L); if (body.parts && body.parts.legs) { body.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); body.pos = [0, body.standY || 2.62, 0]; } pl.kids.push(body); scene.kids.push(pl); } catch (e) {}
    if (root.CARS) try { const cfg = L.car ? root.CARS.unpack(L.car) : null; if (cfg || P.who.mine) { const car = root.CARS.build(W3, cfg || root.CARS.DEFAULT); const g = W3.group([0.4, 0, -2.6], [0, -0.35, 0]); g.kids.push(car); scene.kids.push(g); P.car = car; } } catch (e) {}
    if (root.PETS) try { const cfg = L.pet ? root.PETS.unpack(L.pet) : null; if (cfg && cfg.p_pet !== 'none') { const pg = root.PETS.build(W3, cfg); pg.pos = [-1.4, 0, 2.8]; pg.rot = [0, -0.3, 0]; pg.scl = [1.3, 1.3, 1.3]; scene.kids.push(pg); P.pet = pg; } else P.pet = null; } catch (e) { P.pet = null; }
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  function frame(dt) { if (!P.on) return; A.camTo([1.0, 4.4, 14.5], [1.0, 2.3, 0], 42); if (P.pet && root.PETS) try { root.PETS.tick(P.pet, dt); } catch (e) {} if (P.car && root.CARS) try { root.CARS.tick(P.car, performance.now() / 1000, dt); } catch (e) {} }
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
    return cards;
  }
  function ui() {
    let u = document.getElementById('pfUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'pfUI';
    u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff';
    const w = P.who, pf = w.look.pf, priv = !pf || pf.pv, cards = cardsHtml();
    u.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:auto"><button class="btn ghost" id="pfBack" style="padding:6px 12px">‹ Back</button><b style="font-size:20px;text-shadow:0 2px 6px #000">👤 ' + esc(w.name) + '</b></div>' +
      '<div style="position:absolute;right:12px;top:calc(max(12px,env(safe-area-inset-top)) + 46px);width:min(330px,44vw);pointer-events:auto">' +
      '<div id="pfCards" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:10px;scrollbar-width:none">' + cards + '</div>' +
      '<div style="text-align:center;font-size:12px;opacity:.75;margin-top:6px">' + (priv ? '' : '◀ swipe for each game ▶') + '</div>' +
      (w.mine ? '<label style="display:flex;gap:8px;align-items:center;justify-content:center;margin-top:8px;background:rgba(0,0,0,.55);border-radius:12px;padding:8px"><input type="checkbox" id="pfPriv"' + (A.state().pfPrivate ? ' checked' : '') + '> 🔒 Keep my record and money private</label>'
        : (A.isFriend(w.pid) ? '' : '<button class="btn green" id="pfAdd" style="width:100%;margin-top:8px">➕ Add friend</button>')) + '</div>';
    document.body.appendChild(u);
    document.getElementById('pfBack').onclick = () => { close(); A.back(); };
    const pv = document.getElementById('pfPriv'); if (pv) pv.onchange = () => { A.state().pfPrivate = pv.checked ? 1 : 0; A.save(); P.who.look.pf = packed(); ui(); A.toast(pv.checked ? '🔒 Your record is private now.' : '🔓 People can see your record.'); };
    const ad = document.getElementById('pfAdd'); if (ad) ad.onclick = () => A.friendRequest(w.pid, w.name);
  }
  root.PROFILE = { attach(a) { A = a; }, rec, packed, mini, open, close, build, frame, active: () => P.on };
})(window);
