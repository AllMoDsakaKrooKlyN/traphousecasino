/* The owner's table menu (👑): pick somebody at the table, then give them something or mess with them.
   Everybody at the table sees it happen over that player's head. Only the owner can send these: each one is signed by the
   fast server for the owner's account, and every game checks the signature before doing anything. */
(function (root) {
  'use strict';
  let A = null; const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = () => Date.now(), rnd = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.floor(Math.random() * L.length)], money = n => '🪙' + Math.round(n).toLocaleString();
  const te = new TextEncoder(), NO_GAMES = ['hoodopoly', 'hoops', 'chess', 'checkers', 'scrabble'];

  // ---------- what the owner can do ----------
  const GIVE = [
    ['c', '10000', '💰 $10,000'], ['c', '50000', '💰 $50,000'], ['c', '250000', '💰 $250,000'], ['c', '1000000', '💰 $1,000,000'],
    ['b', '1', '👜 1 bag'], ['b', '5', '👜 5 bags'], ['b', '20', '👜 20 bags'],
    ['u', 'ex', '🏆 An exclusive (only from us)'], ['u', 'set', '🧥 A full hustle set'], ['u', 'lux', '💎 A top-tier item'], ['u', 'car', '🚗 A car'], ['u', 'gear', '🎖️ A piece of my 300 gear'], ['U', '', '🔓 Unlock everything…'],
    ['x', '', '🧥 Send the bootleg man']];
  const MESS = [
    ['r', '', '🔫 Stickup kid robs them'], ['p', '', '🚓 Cops roll up on them'], ['k', '', '🧟 Crackhead tries to sell them junk'],
    ['s', '', '👋 Random slap + gibberish'], ['d', '', '🍺 Somebody spills a forty on them'], ['m', '', '💨 Unc blows smoke in their face'],
    ['g', '', '🐦 Pigeon gets them'], ['w', '', '📱 Wrong-number baby mama call']];
  const PUNISH = [['T', '🔇 Timeout: muted, can only watch'], ['K', '🚫 Kick out of the game']];
  const TIMES = [[5, '5 min'], [15, '15 min'], [60, '1 hour'], [360, '6 hours'], [1440, '1 day'], [10080, '1 week']];
  const CAPTION = { T: '🔇 got a timeout', K: '🚫 got kicked out', M: '🛡️ is a moderator now', c: '💰 got spotted ', b: '👜 got bags', u: '🎁 got hooked up', x: '🧥 the bootleg man pulled up', r: '🔫 GOT ROBBED', p: '🚓 cops on them', k: '🧟 crackhead in their face', s: '👋 GOT SLAPPED', d: '🍺 got a forty spilled on them', m: '💨 got smoked out', g: '🐦 pigeon got them', w: '📱 baby mama on the phone' };

  // ---------- signatures ----------
  let PUB = null;
  const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function fast(op, params) { const u = A.fast(); if (!u) throw new Error('The fast server isn’t set up.'); const r = await fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ op }, params || {})) }); return r.json(); }
  async function pubKey() {
    if (PUB) return PUB; let jwk = null; try { jwk = JSON.parse(localStorage.getItem('bw_devpub') || 'null'); } catch (e) {}
    if (!jwk) { const j = await fast('devPub'); if (!j.ok) throw new Error('no key'); jwk = j.key; try { localStorage.setItem('bw_devpub', JSON.stringify(jwk)); } catch (e) {} }
    PUB = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return PUB;
  }
  const USED = new Set();
  async function verify(msg, sig) { try { return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, await pubKey(), b64d(sig), te.encode(msg)); } catch (e) { return false; } }

  // ---------- who's at the table ----------
  function people() {
    const t = A.table(); if (!t || !t.seats) return [];
    return t.seats.map((s, i) => s ? { seat: i, name: s.name || 'Player', pid: s.ai ? 'ai' + i : (s.pid || ''), ai: !!s.ai, me: i === A.mySeat() } : null).filter(Boolean);
  }
  const usable = () => A && A.isOwner() && A.inGame() && !NO_GAMES.includes(A.game());

  // ---------- the owner's side ----------
  function paintBtn() {
    let b = $('dvBtn'); if (!usable()) { if (b) b.remove(); const p = $('dvPanel'); if (p) p.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'dvBtn'; b.className = 'btn'; b.textContent = '👑'; b.style.cssText = 'position:fixed;left:14px;top:calc(40% - 118px);z-index:41;width:44px;height:44px;padding:0;font-size:22px;border-radius:50%;background:rgba(40,28,4,.92);border:2px solid #ffcc33;box-shadow:0 0 12px rgba(255,204,51,.5)'; b.onclick = () => { A.sfx('click'); const p = $('dvPanel'); if (p) p.remove(); else list(); }; document.body.appendChild(b); }
  }
  let PANEL = 'dvPanel';
  // the owner's smoke-effect tester: force a high and turn each effect up or down (only changes your own screen)
  function smokeFx() { const W = root.WEED; if (!W || !W.st) return; const S = W.st(); S.set = S.set || {}; const T = Object.assign({}, W.FXD, S.set.hfxTune || {}), F = S.set.hfxForce || 0;
    const row = (k, lab, v, mx) => '<label style="display:block;margin:6px 0;font:700 12.5px system-ui">' + lab + ' <b id="hv_' + k + '">' + v + '%</b><input type="range" min="0" max="' + mx + '" value="' + v + '" data-hk="' + k + '" style="width:100%"></label>';
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" data-back style="padding:2px 9px">‹ Back</button><b>😵‍💫 Smoke effects tester</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div><div class="sub" style="margin:4px 0">Force a high to see it right now (in a game or at the table). Each effect has its own strength. 100% is normal.</div>' +
      row('force', '🌿 Force high (0 = off, use real hits)', F, 100) + row('wave', '🌊 Wavy', Math.round(T.wave * 100), 300) + row('blur', '🌫️ Blurry', Math.round(T.blur * 100), 300) + row('fuzz', '📺 Fuzzy / grain + dark edges', Math.round(T.fuzz * 100), 300) + row('color', '🌈 Colors drifting', Math.round(T.color * 100), 300) + row('sway', '🌀 Sway / tilt', Math.round(T.sway * 100), 300) +
      btn('data-hreset="1"', '↩️ Put everything back to normal'));
    p.querySelector('[data-x]').onclick = () => p.remove(); p.querySelector('[data-back]').onclick = () => { p.remove(); list(); };
    p.querySelectorAll('[data-hk]').forEach(r => r.oninput = () => { const k = r.dataset.hk, v = +r.value; p.querySelector('#hv_' + k).textContent = v + '%'; if (k === 'force') S.set.hfxForce = v; else { S.set.hfxTune = Object.assign({}, S.set.hfxTune || {}, { [k]: v / 100 }); } if (v && k === 'force' && S.set.highFx === false) S.set.highFx = true; W.save(); });
    p.querySelector('[data-hreset]').onclick = () => { S.set.hfxTune = {}; S.set.hfxForce = 0; W.save(); p.remove(); smokeFx(); }; }
  function panel(html, id) { id = id || PANEL; // the online list gets its own window, so the table menu clearing itself doesn't close it
    let p = $(id); if (!p) { p = document.createElement('div'); p.id = id; document.body.appendChild(p); }
    p.style.cssText = 'position:fixed;left:64px;top:calc(40% - 118px);z-index:43;width:min(280px,72vw);max-height:62vh;overflow:auto;background:rgba(14,10,4,.97);border:1px solid #ffcc33;border-radius:14px;padding:8px;color:#fff;font:600 13px system-ui;box-shadow:0 10px 34px rgba(0,0,0,.7)';
    p.innerHTML = html; return p;
  }
  const btn = (attr, label) => '<button class="btn" ' + attr + ' style="display:block;width:100%;text-align:left;margin:3px 0;padding:7px 9px;font-size:13px">' + label + '</button>';
  function list() { PANEL = 'dvPanel';
    const P = people();
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#ffcc33">👑 Owner menu</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div>' +
      '<div style="margin:6px 0 2px;font:800 12px system-ui;color:#ffcc33">📢 Everybody online</div>' + btn('data-bc="msg"', '📢 Send everybody a message') + btn('data-bc="inv"', '🎟️ Invite everybody to my table (first to tap Join gets the seat)') + btn('data-bc="upd"', '⏳ Update coming (1-minute countdown)') +
      '<div style="margin:8px 0 2px;font:800 12px system-ui;color:#ffcc33">🌐 Whole lobby (stays on till you turn it off)</div>' + btn('data-gs="1"', '⚙️ Game settings (jail, raids, arcade, pool, clubs, crews…)') + btn('data-hfx="1"', '😵‍💫 Smoke effects tester (just for you)') + btn('data-mylv="1"', '⭐ Set my level') + btn('data-lob="earn"', '💵 Sit-and-earn: <b>' + (LOB.earn ? money(LOB.earn) + ' every 10 min' : 'off') + '</b>') + btn('data-lob="bags"', '👜 Random bag drops: <b>' + (LOB.bags ? LOB.bags + ' bag' + (LOB.bags === 1 ? '' : 's') + ' each' : 'off') + '</b>') + btn('data-lob="gear"', '🎖️ Random drops of your 300 gear: <b>' + (LOB.gear ? 'on' : 'off') + '</b>') +
      '<div class="sub" style="margin:8px 0 6px">Tap somebody at the table.</div>' +
      (P.length ? P.map(x => btn('data-p="' + x.seat + '"', (x.me ? '🫵 ' : x.ai ? '🤖 ' : '🧑🏾 ') + esc(x.name) + (x.me ? ' (you)' : ''))).join('') : '<p>Nobody at the table yet.</p>'));
    p.querySelector('[data-x]').onclick = () => p.remove();
    p.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { A.sfx('click'); actions(P.find(x => x.seat === +b.dataset.p)); });
    p.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => { A.sfx('click'); announce(b.dataset.bc); });
    p.querySelectorAll('[data-lob]').forEach(b => b.onclick = () => { A.sfx('click'); lobMenu(b.dataset.lob); });
    p.querySelectorAll('[data-gs]').forEach(b => b.onclick = () => { A.sfx('click'); gameSettings(); });
    p.querySelectorAll('[data-hfx]').forEach(b => b.onclick = () => { A.sfx('click'); smokeFx(); });
    p.querySelectorAll('[data-mylv]').forEach(b => b.onclick = async () => { A.sfx('click'); if (!root.LVL) return; const v = root.LVL.st(), n = Math.round(+prompt('What level should you be? (1-999). You’re level ' + v.l + ' now.', v.l)); if (!(n >= 1 && n <= 999)) return; v.l = n; v.xp = 0; const sp = v.a + v.d + v.h + v.u + v.s, room = 3 * (n - 1); if (sp > room) { v.a = v.d = v.h = v.u = v.s = 0; } root.LVL.paint(); if (root.WEED && root.WEED.save) root.WEED.save(); A.toast('⭐ You’re level ' + n + ' now.'); });
  }
  // ---------- the whole lobby: sit-and-earn, random drops ----------
  let LOB = {};
  // the owner's game settings: one place to tune the hood stuff for the whole server (everybody picks them up)
  const GDEF = { jailMax: 5, autoBond: 5, raidRisk: 100, knockSec: 75, bondEvery: 120, bondPct: 25, arcadeCost: 100, arcadePrize: 300, poolMaxBet: 25000, crewCost: 10000, clubPass: 20, vipForever: 20, vipNight: 1, drinkPct: 100 };
  const GLAB = { jailMax: ['⛓️ Longest jail time (minutes)', 1, 60], autoBond: ['🙏 A stranger bonds you out after (minutes, 0 = never)', 0, 60], raidRisk: ['🚨 Raid chance (% of normal)', 0, 300], knockSec: ['🚪 Door knocks every (seconds)', 20, 900], bondEvery: ['🤝 Bondsman collects every (minutes)', 10, 1440], bondPct: ['🤝 Bondsman’s cut (%)', 0, 200],
    arcadeCost: ['🕹️ Arcade: coins a play', 0, 100000], arcadePrize: ['🕹️ Arcade: coins for beating the computer', 0, 1000000], poolMaxBet: ['🎱 Pool: biggest bet', 100, 10000000], crewCost: ['👥 Starting a crew (coins)', 0, 10000000], clubPass: ['🍾 Club pass (bags, forever)', 0, 500], vipForever: ['💎 VIP forever (bags)', 0, 500], vipNight: ['💎 VIP for the night (bags)', 0, 50], drinkPct: ['🍹 Drink prices (% of normal)', 0, 1000] };
  root.GC = k => { const g = LOB && LOB.game; return g && g[k] !== undefined ? g[k] : GDEF[k]; };
  async function gameSettings() { const keys = Object.keys(GLAB);
    const i = await A.dialog('<h3>⚙️ Game settings (whole server)</h3><p class="sub">Everybody picks these up within a minute. Leave one blank to put it back to normal.</p><div style="display:grid;gap:6px;text-align:left;max-height:56vh;overflow:auto">' + keys.map(k => '<label style="display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:13px">' + GLAB[k][0] + '<input data-g="' + k + '" type="number" min="' + GLAB[k][1] + '" max="' + GLAB[k][2] + '" placeholder="' + GDEF[k] + '" value="' + (LOB.game && LOB.game[k] !== undefined ? LOB.game[k] : '') + '" style="width:96px;padding:6px;border-radius:8px;border:1px solid #555;background:#111;color:#fff"></label>').join('') + '</div>',
      [['💾 Save for everybody', 'btn green', async () => { const game = {}; document.querySelectorAll('[data-g]').forEach(el => { game[el.dataset.g] = el.value === '' ? '' : +el.value; }); try { const j = await fast('lobSet', { tok: A.tok(), game }); if (!j.ok) throw new Error(j.error); LOB = j.lob || LOB; A.toast('⚙️ Saved. The whole server has it now.', 3000); } catch (e) { A.toast('Didn’t save: ' + esc(e.message)); } }], ['‹ Back', 'btn ghost']]); }
  function lobMenu(k) {
    const opts = k === 'earn' ? [[0, 'Off'], [1000, '$1,000 every 10 min'], [5000, '$5,000 every 10 min'], [25000, '$25,000 every 10 min'], [100000, '$100,000 every 10 min']]
      : k === 'bags' ? [[0, 'Off'], [1, '1 bag'], [2, '2 bags'], [5, '5 bags'], [10, '10 bags'], [-1, '✏️ Other amount…']] : [[0, 'Off'], [1, 'On']];
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" data-back style="padding:2px 9px">‹ Back</button><b>' + { earn: '💵 Sit-and-earn', bags: '👜 Random bag drops', gear: '🎖️ Gear drops' }[k] + '</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div><div class="sub" style="margin:4px 0">' +
      { earn: 'Everybody with the game open gets this much every 10 minutes they stay on.', bags: 'Every 15 minutes, about 1 in 4 people online gets this many bags dropped on them.', gear: 'Every 20 minutes, about 1 in 5 people online gets a piece of your 300 gear (nobody can get it any other way).' }[k] + '</div>' +
      opts.map(o => btn('data-v="' + o[0] + '"', (+LOB[k] === o[0] || (!LOB[k] && !o[0]) ? '✅ ' : '') + o[1])).join(''));
    p.querySelector('[data-x]').onclick = () => p.remove(); p.querySelector('[data-back]').onclick = list;
    p.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { let v = +b.dataset.v; if (v < 0) { v = Math.floor(+prompt('How many bags each drop? (1-100)') || 0); if (!(v > 0)) return; }
      try { const j = await fast('lobSet', { tok: A.tok(), [k]: v }); if (!j.ok) throw new Error(j.error); LOB = j.lob || LOB; A.toast(v ? '🌐 On for the whole lobby.' : '🌐 Turned off.', 2500); list(); } catch (e) { A.toast('Couldn’t change it: ' + esc(e.message)); } });
  }
  // everybody's side: the 10-minute pay and the drops (checked every minute while the game is open)
  let onMin = 0;
  setInterval(() => { try {
    if (!A || document.hidden || A.isOwner() || !LOB) return; const S = A.state(), t = now(), H = root.HUSTLE;
    if (S.banUntil && S.banUntil > t) return;
    if (LOB.earn > 0) { onMin++; if (onMin >= 10) { onMin = 0; const n = Math.min(100000, LOB.earn); A.addCoins(n); A.sfx('coin'); A.toast('💵 +' + money(n) + ' for hanging out. Stay on, it keeps coming.', 4000); } } else onMin = 0;
    if (LOB.bags > 0) { const r = Math.floor(t / 9e5); if (S.lobBR !== r) { S.lobBR = r; A.save(); if (Math.random() < 0.25) { const n = Math.min(100, LOB.bags); S.bags = (S.bags || 0) + n; A.save(); A.paintCoins(); A.sfx('win'); big('👜', 'Drop! ' + n + ' Suspicious Bag' + (n === 1 ? '' : 's') + ' just fell in your lap.'); } } }
    if (LOB.gear && root.EXCLUSIVE && EXCLUSIVE.giveGear) { const r = Math.floor(t / 12e5); if (S.lobGR !== r) { S.lobGR = r; A.save(); if (Math.random() < 0.2) { const g = EXCLUSIVE.giveGear(S); A.save(); if (g) { A.sfx('win'); big('🎖️', 'Drop from the boss: ' + g + '! Nobody can buy this.'); } } } }
  } catch (e) {} }, 60000);

  function actions(who, backTo) { PANEL = who && who.remote ? 'olPanel' : 'dvPanel';
    if (!who) return;
    const sec = (k, title, L) => '<div style="margin:8px 0 2px;font:800 12px system-ui;color:#ffcc33">' + title + '</div>' + L.map((a, i) => btn('data-a="' + k + i + '"', a[2])).join('');
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" data-back style="padding:2px 9px">‹ Back</button><b>' + esc(who.name) + '</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div>' +
      (who.ai ? '<div class="sub" style="margin:4px 0">Computer player: everybody sees it happen, nothing is kept.</div>' : '') + sec('g', '🎁 Give', GIVE) + sec('m', '😈 Mess with them', MESS) + (who.ai ? '' : '<div style="margin:8px 0 2px;font:800 12px system-ui;color:#ffcc33">🚫 Kick & timeout</div>' + PUNISH.map(a => btn('data-pu="' + a[0] + '"', a[1])).join('') + '<div style="margin:8px 0 2px;font:800 12px system-ui;color:#ffcc33">🛡️ Moderator</div>' + btn('data-mod="1"', '🛡️ Make them a moderator') + btn('data-mod="0"', '✖️ Take moderator away')));
    p.querySelector('[data-x]').onclick = () => p.remove(); p.querySelector('[data-back]').onclick = backTo || list;
    if (who.remote && A.friendRequest) { const fb = document.createElement('div'); fb.innerHTML = btn('data-fr="1"', '➕ Send a friend request'); p.insertBefore(fb.firstChild, p.children[1]); p.querySelector('[data-fr]').onclick = () => { A.friendRequest(who.pid, who.name); A.toast('➕ Friend request sent to ' + esc(who.name) + '.'); }; }
    p.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const k = b.dataset.a, a = (k[0] === 'g' ? GIVE : MESS)[+k.slice(1)]; if (!a) return; if (a[0] === 'U') { unlockAsk(who); return; } send(who, a); });
    p.querySelectorAll('[data-pu]').forEach(b => b.onclick = () => howLong(who, b.dataset.pu, false));
    p.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => send(who, ['M', b.dataset.mod]));
  }
  function unlockAsk(who) {
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" data-back style="padding:2px 9px">‹ Back</button><b>🔓 Unlock everything · ' + esc(who.name) + '</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div><div class="sub" style="margin:4px 0">For all time, or just what’s in the game right now?</div>' +
      btn('data-u="all"', '♾️ All time (new stuff later too)') + btn('data-u="now"', '📦 Just what’s in the game right now'));
    p.querySelector('[data-x]').onclick = () => p.remove(); p.querySelector('[data-back]').onclick = () => actions(who);
    p.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { send(who, ['u', b.dataset.u]); p.remove(); });
  }
  async function send(who, a, asMod) {
    const [op, arg] = a, ts = now(), msg = 'dv|' + op + '|' + who.pid + '|' + arg + '|' + ts;
    if (!who.pid) { A.toast('That player’s game is too old for this. They need to update.'); return; }
    let sig = '';
    try { const G = (A.state().modGrant || {}), j = asMod ? await fast('modSign', { grant: G.msg, gsig: G.sig, pid: A.myPid(), msg }) : await fast('devSign', { tok: A.tok(), msg }); if (!j.ok) throw new Error(j.error || 'No.'); sig = j.sig; } catch (e) { A.toast('Couldn’t send it: ' + esc(e.message)); return; }
    A.toast('👑 Sent to ' + esc(who.name) + '.', 2000);
    const body = op + '|' + who.pid + '|' + arg + '|' + ts + '|' + sig;
    if (who.remote) { try { const j = await fast('dvPost', { tok: A.tok(), to: who.pid, body }); if (!j.ok) throw new Error(j.error); } catch (e) { A.toast('Couldn’t send it: ' + esc(e.message)); } return; }
    if (A.online()) A.send('dv.' + body); else onMsg(A.mySeat(), body); // by yourself: it plays out right here
  }

  function howLong(who, op, asMod) {
    const L = TIMES.filter(t => !asMod || t[0] <= 1440);
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><button class="btn ghost" data-back style="padding:2px 9px">‹ Back</button><b>' + (op === 'T' ? '🔇 Timeout' : '🚫 Kick') + ' · ' + esc(who.name) + '</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div><div class="sub" style="margin:4px 0">For how long?</div>' + L.map(t => btn('data-m="' + t[0] + '"', '⏱️ ' + t[1])).join(''));
    p.querySelector('[data-x]').onclick = () => p.remove(); p.querySelector('[data-back]').onclick = () => asMod ? modList() : actions(who);
    p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { send(who, [op, b.dataset.m], asMod); p.remove(); });
  }
  async function announce(kind) {
    if (kind === 'inv' && !A.code()) { A.toast('Start a table first (▶ Play), then send the invite.'); return; }
    let text = '';
    if (kind === 'msg') { text = (prompt('Message for everybody online:') || '').trim(); if (!text) return; }
    if (kind === 'upd') text = 'UPDATE';
    if (kind === 'inv') text = A.name() + ' has a seat open. First one to tap Join gets it.';
    try { const j = await fast('bcPost', { tok: A.tok(), kind: kind === 'inv' ? 'inv' : 'msg', text: kind === 'upd' ? '⏳UPDATE' : text, code: A.code(), game: A.gameName() }); if (!j.ok) throw new Error(j.error); A.toast('📢 Sent to everybody online.', 2500); } catch (e) { A.toast('Couldn’t send it: ' + esc(e.message)); }
  }
  // moderators: a 🛡️ button at the table, timeouts and kicks up to a day
  function paintMod() {
    let b = $('modBtn'); const on = A && !A.isOwner() && A.state().modGrant && A.inGame() && !NO_GAMES.includes(A.game());
    if (!on) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'modBtn'; b.className = 'btn'; b.textContent = '🛡️'; b.style.cssText = 'position:fixed;left:14px;top:calc(40% - 118px);z-index:41;width:44px;height:44px;padding:0;font-size:22px;border-radius:50%;background:rgba(10,24,40,.92);border:2px solid #7cc4ff'; b.onclick = () => { A.sfx('click'); const p = $('dvPanel'); if (p) p.remove(); else modList(); }; document.body.appendChild(b); }
  }
  function modList() {
    const P = people().filter(x => !x.me && !x.ai);
    const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#7cc4ff">🛡️ Moderator</b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div><div class="sub" style="margin:2px 0 6px">Somebody acting up? Give them a timeout (muted, they can only watch) or kick them out, up to a day.</div>' + (P.length ? P.map(x => '<div style="margin:6px 0 2px;font-weight:800">' + esc(x.name) + '</div>' + btn('data-t="' + x.seat + '"', '🔇 Timeout') + btn('data-k="' + x.seat + '"', '🚫 Kick out')).join('') : '<p>Nobody else at the table.</p>'));
    p.querySelector('[data-x]').onclick = () => p.remove();
    p.querySelectorAll('[data-t]').forEach(b => b.onclick = () => howLong(P.find(x => x.seat === +b.dataset.t), 'T', true));
    p.querySelectorAll('[data-k]').forEach(b => b.onclick = () => howLong(P.find(x => x.seat === +b.dataset.k), 'K', true));
  }
  // announcements from the owner reach every open game (checked every 30 seconds)
  let bcSeen = null;
  async function bcPoll() {
    if (!A || !A.fast()) return; let j; try { j = await fast('bcGet'); } catch (e) { return; } if (!j || !j.ok) return;
    const S = A.state(); if (j.lob && typeof j.lob === 'object') { LOB = j.lob; if (root.THEATER && THEATER.lob) try { THEATER.lob(j.lob); } catch (e) {} } if (bcSeen === null) { bcSeen = new Set(S.bcSeen || []); } try { if (root.LB && j.lbn) root.LB.news(j.lbn); } catch (e) {}
    for (const b of (Array.isArray(j.list) ? j.list : [])) {
      if (b.kind === 'inv') { const el = $('bcInv_' + b.id); if (b.taken) { if (el) el.remove(); continue; } if (el || bcSeen.has(b.id) || A.isOwner()) continue; invitePop(b); continue; }
      if (bcSeen.has(b.id)) continue; bcSeen.add(b.id); S.bcSeen = [...bcSeen].slice(-30); A.save();
      if (now() - b.at > 10 * 60000) continue;
      if (b.text === '⏳UPDATE') updateCountdown(); else slide('📢', 'From the owner: ' + b.text, null, 9000);
    }
  }
  function invitePop(b) {
    const d = slide('🎟️', b.text + (b.game ? ' (' + b.game + ')' : ''), [['✅ Join', async () => { try { const j = await fast('bcClaim', { id: b.id, pid: A.myPid() }); if (!j.ok) { A.toast(esc(j.error || 'Too late.')); return; } bcSeen.add(b.id); A.join(j.code); } catch (e) { A.toast('Couldn’t join.'); } }], ['Nah', () => { bcSeen.add(b.id); }]], 60000);
    d.id = 'bcInv_' + b.id;
  }
  function updateCountdown() {
    if ($('updCd')) return; const d = document.createElement('div'); d.id = 'updCd';
    d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:99;background:rgba(200,16,46,.95);color:#fff;border:2px solid #fff;border-radius:14px;padding:10px 16px;font:800 15px system-ui;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,.6)';
    document.body.appendChild(d); let t = 60; { const S = A.state(); S.updBack = now() + 6 * 60000; S.updBackFrom = now(); A.save(); }
    const tick = () => { if (t > 0) d.innerHTML = '⏳ Game update in <b style="font-size:20px">' + t + '</b>s<br><small>Finish your hand. When it hits 0, close the game and open it again. 🏆 Come back within 5 minutes and get an exclusive reward you can’t buy.</small>'; else { d.innerHTML = '⬆️ Close the game all the way and open it again to get the update.<br><small>Your coins and stuff are saved. 🏆 Back in 5 minutes = an exclusive reward.</small>'; clearInterval(iv); setTimeout(() => d.remove(), 60000); } t--; };
    tick(); const iv = setInterval(tick, 1000);
  }
  // ---------- everybody's side ----------
  // owner commands for somebody who isn't at your table: they ride the server and land on their next check-in
  async function remote(body) { const [op, toPid, arg, ts, sig] = String(body).split('|'); if (!op || !sig) return; const msg = 'dv|' + op + '|' + toPid + '|' + arg + '|' + ts;
    if (USED.has(sig) || Math.abs(now() - +ts) > 60 * 60000) return; USED.add(sig); if (!(await verify(msg, sig))) return; if (toPid !== A.myPid()) return; MSGNOW = msg; SIGNOW = sig; apply(op, arg); }
  // the owner's list of everybody online: search it, tap a name for the same menu you get at the table (works on anybody)
  async function onlineList(q) { PANEL = 'olPanel'; let L = []; try { const j = await fast('srvWho', { tok: A.tok() }); if (!j.ok) throw new Error(j.error); L = (j.list || []).filter(x => x.pid !== A.pid()); } catch (e) { A.toast('Couldn’t get the list: ' + esc(e.message)); return; }
    const draw = () => { const qq = (q || '').toLowerCase(), F = L.filter(x => !qq || String(x.name || '').toLowerCase().includes(qq) || String(x.pid).includes(qq)).filter(x => x.pid !== A.myPid());
      const p = panel('<div style="display:flex;justify-content:space-between;align-items:center"><b style="color:#7cff9a">🟢 Online now · ' + L.length + '<span style="font:600 11px system-ui;color:#ccc"> · today ' + ((A.counts && A.counts().today) || 0) + ' · 👤 accounts ' + ((A.counts && A.counts().accts) || 0) + '</span></b><button class="btn ghost" data-x style="padding:2px 9px">✕</button></div>' +
        '<input id="dvQ" placeholder="🔍 Search a name…" value="' + esc(q || '') + '" style="width:100%;box-sizing:border-box;margin:6px 0;padding:8px 10px;border-radius:10px;border:1px solid #555;background:#111;color:#fff">' +
        (F.length ? F.slice(0, 80).map(x => btn('data-w="' + esc(x.pid) + '"', '🧑🏾 ' + esc(x.name || 'Player') + (x.where ? ' <span style="opacity:.6;font-size:11px">· ' + esc(x.where) + '</span>' : ''))).join('') : '<p>Nobody matches.</p>'), 'olPanel');
      p.querySelector('[data-x]').onclick = () => p.remove(); const qi = p.querySelector('#dvQ'); qi.oninput = () => { q = qi.value; clearTimeout(qi._t); qi._t = setTimeout(() => { draw(); const n = document.getElementById('dvQ'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
      p.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { A.sfx('click'); const x = L.find(y => y.pid === b.dataset.w); actions({ name: x.name || 'Player', pid: x.pid, remote: 1 }, () => draw()); }); };
    draw(); }
  async function onMsg(seat, body) {
    const [op, toPid, arg, ts, sig] = String(body).split('|'); if (!op || !sig) return;
    const msg = 'dv|' + op + '|' + toPid + '|' + arg + '|' + ts;
    if (USED.has(sig) || Math.abs(now() - +ts) > 5 * 60000) return; USED.add(sig);
    if (!(await verify(msg, sig))) return; // not from the owner: ignore it
    const P = people(), who = P.find(x => x.pid === toPid); if (!who) return;
    const cap = CAPTION[op] || '👑'; try { A.bubble(who.seat, cap + (op === 'c' ? money(+arg) : ''), 4500); } catch (e) {}
    if (!who.me || toPid.startsWith('ai')) return; // only the one it's for gets the real thing
    MSGNOW = msg; SIGNOW = sig; apply(op, arg);
  }
  const span = m => m >= 1440 ? (m / 1440) + ' day' + (m >= 2880 ? 's' : '') : m >= 60 ? (m / 60) + ' hour' + (m >= 120 ? 's' : '') : m + ' minutes';
  let MSGNOW = '', SIGNOW = '';
  function apply(op, arg) {
    const S = A.state(), H = root.HUSTLE;
    if (op === 'c') { const n = Math.min(5000000, +arg || 0); A.addCoins(n); A.sfx('win'); big('💰', 'The owner spotted you ' + money(n) + '!'); }
    if (op === 'b') { const n = Math.min(100, +arg || 0); S.bags = (S.bags || 0) + n; A.save(); A.paintCoins(); A.sfx('win'); big('👜', 'The owner gave you ' + n + ' Suspicious Bag' + (n === 1 ? '' : 's') + '!'); }
    if (op === 'u') { let got = '';
      if (arg === 'set' && H && H.giveSet) got = H.giveSet();
      if (arg === 'ex' && root.EXCLUSIVE) { got = EXCLUSIVE.give(S); A.save(); }
      if (arg === 'gear' && root.EXCLUSIVE && EXCLUSIVE.giveGear) { got = EXCLUSIVE.giveGear(S); A.save(); }
      if ((arg === 'all' || arg === 'now') && A.unlockAll) { A.unlockAll(arg); A.sfx('win'); big('🔓', arg === 'all' ? 'The owner unlocked EVERYTHING for you. For good, new stuff too.' : 'The owner unlocked everything in the game for you!'); return; }
      if (arg === 'lux' || arg === 'car') { const cats = A.catalog().filter(c => arg === 'car' ? c[0] === 'c_car' : true), pool = [];
        for (const c of cats) for (const it of c[2]) { const pr = A.price(c[0], it[0]); if ((arg === 'car' || pr < 0) && !A.owned(c[0], it[0]) && !(root.BOOTLEG && BOOTLEG.isSecret && BOOTLEG.isSecret(c[0], it[0]))) pool.push([c[0], it[0], it[1]]); }
        if (pool.length) { const g = pick(pool); S.own[g[0] + ':' + g[1]] = 1; A.save(); got = g[2]; } }
      A.sfx('win'); big('🎁', got ? 'The owner hooked you up: ' + got + '!' : 'The owner tried to hook you up, but you already got it all.'); }
    if (op === 'x' && H && H.showBootleg) { H.showBootleg(); }
    if (op === 'r') {
      if (H && H.enforced && H.enforced()) { big('🔫', 'A stickup kid ran up on you… and your muscle handled it. He left with nothing.'); return; }
      const took = Math.min(25000, Math.round(S.coins * 0.1)); A.addCoins(-took); A.sfx('lose'); shake();
      big('🔫', 'A stickup kid ran up on you! He took ' + money(took) + '.' + ((S.trunk || 0) > 0 ? ' Good thing you had ' + money(S.trunk) + ' in the trunk.' : ''));
    }
    if (op === 'p') { if (H) { H.copsRoll && H.copsRoll(); H.heatUp && H.heatUp(30); } big('🚓', 'The cops are circling you. Your heat just went up.'); }
    if (op === 'k') crackhead();
    if (op === 's') { shake(); slapFx(); A.sfx('lose'); walkBy(pick(['🧔🏾', '👩🏾', '👨🏿', '👴🏿']), pick(GIBBERISH)); }
    if (op === 'd') { splash('rgba(150,96,20,.55)'); walkBy('🧑🏿', pick(['My bad, my bad… nah, that was on purpose.', 'Oop! That was a full forty too.', 'You owe me a forty now.'])); }
    if (op === 'm') { if (root.PARTY && PARTY.exhale) try { PARTY.exhale(0, true); } catch (e) {} splash('rgba(200,200,200,.45)'); walkBy('👴🏿', pick(['*cough* That’s that good good, nephew.', 'Hold your breath, it’s free.', 'Whew. You smell like the function now.'])); }
    if (op === 'g') { splash('rgba(255,255,255,.35)'); big('🐦', pick(['A pigeon got you. Dead on the shoulder. That’s good luck… allegedly.', 'Pigeon bombed your fit. Somebody hand you a napkin.'])); }
    if (op === 'K') { const m = Math.max(1, Math.min(10080, +arg || 5)); S.banUntil = now() + m * 60000; A.save(); A.kickNow('🚫 You got kicked out for ' + span(m) + '. You can come back at ' + new Date(S.banUntil).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.'); }
    if (op === 'T') { const m = Math.max(1, Math.min(10080, +arg || 5)); S.muteUntil = now() + m * 60000; A.save(); A.toWatch(); big('🔇', 'You got a timeout for ' + span(m) + '. You can watch, but you can’t talk or play until it’s over.'); }
    if (op === 'M') { if (arg === '1') { S.modGrant = { msg: MSGNOW, sig: SIGNOW }; A.save(); big('🛡️', 'The owner made you a moderator. You’ll see 🛡️ at tables: give people timeouts or kick them out when they act up.'); } else { delete S.modGrant; A.save(); big('🛡️', 'You’re not a moderator anymore.'); } }
    if (op === 'w') { ring(); walkBy('📱', pick(['“I KNOW you see me calling. Where my child support at?”', '“Don’t be acting brand new. You know who this is.”', '“So you just gonna sit at that table all night?”'])); }
  }
  const GIBBERISH = ['“Bloop-a-doop, the eagle flies at noon, cuzzo!”', '“Skrrrt… mama said the moon owe me five dollars!”', '“That’s for what you did in 2009!”', '“Snickerdoodle! SNICKERDOODLE!”', '“Wrong one. My bad. Still deserved it.”', '“Ya’ll got any more of them Tuesdays?”'];
  const JUNK = [['a toaster that only works on one side', 20], ['half a game controller', 35], ['a VCR with a tape still stuck in it', 40], ['one sneaker, left foot', 50], ['a flat screen with a crack down the middle', 120], ['a cable box, “all the channels, trust me”', 60], ['a microwave with no door', 25], ['a bike with no seat', 75]];
  function crackhead() {
    const [what, p] = pick(JUNK), d = slide('🧟', '“Ay, ay… I got ' + what + '. It work, it work. ' + money(p) + ', that’s it.”', [['💵 Buy it', () => { if (A.state().coins < p) { A.toast('You ain’t even got it.'); return; } A.addCoins(-p); A.sfx('coin'); setTimeout(() => big('🧟', pick(['It did not work.', 'It caught on fire. He was already gone.', 'Turns out it was yours. He took it out your car earlier.', 'It actually works. Somehow.'])), 900); }], ['Nah', null]]);
    return d;
  }

  // ---------- effects ----------
  function slide(face, text, buttons, ms) {
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;right:-330px;top:26%;z-index:47;width:min(300px,80vw);background:rgba(12,8,22,.95);border:1px solid rgba(255,211,90,.55);border-radius:16px;padding:10px 12px;color:#fff;font:600 14px system-ui;transition:right .5s;box-shadow:0 8px 30px rgba(0,0,0,.6)';
    d.innerHTML = '<div style="display:flex;gap:10px;align-items:center"><span style="font-size:42px">' + face + '</span><span>' + esc(text) + '</span></div>' + (buttons ? '<div style="display:flex;gap:8px;margin-top:8px">' + buttons.map((b, i) => '<button class="btn' + (b[1] ? ' green' : ' ghost') + '" data-i="' + i + '" style="padding:6px 12px">' + b[0] + '</button>').join('') + '</div>' : '');
    document.body.appendChild(d); requestAnimationFrame(() => d.style.right = '12px');
    const go = () => { d.style.right = '-340px'; setTimeout(() => d.remove(), 600); };
    d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const f = buttons[+b.dataset.i][1]; if (f) f(); go(); });
    setTimeout(go, ms || (buttons ? 14000 : 5200)); return d;
  }
  const walkBy = (face, text) => slide(face, text, null);
  function big(icon, text) { slide(icon, text, null); }
  function shake() { const b = document.body; b.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-12px,4px)' }, { transform: 'translate(10px,-6px)' }, { transform: 'translate(-6px,2px)' }, { transform: 'translate(0,0)' }], { duration: 420 }); }
  function splash(color) { const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:46;pointer-events:none;background:radial-gradient(circle at 50% 60%,' + color + ',transparent 70%);opacity:1;transition:opacity 2.5s'; document.body.appendChild(o); setTimeout(() => o.style.opacity = '0', 900); setTimeout(() => o.remove(), 3600); }
  function slapFx() { const o = document.createElement('div'); o.textContent = '👋💥'; o.style.cssText = 'position:fixed;left:50%;top:45%;z-index:48;font-size:120px;transform:translate(-50%,-50%) scale(.3);transition:transform .18s,opacity .6s .5s;pointer-events:none'; document.body.appendChild(o); requestAnimationFrame(() => o.style.transform = 'translate(-50%,-50%) scale(1.3)'); setTimeout(() => o.style.opacity = '0', 300); setTimeout(() => o.remove(), 1300); try { const AC = root.AudioContext || root.webkitAudioContext, a = new AC(), n = a.createBufferSource(), b = a.createBuffer(1, 4000, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 500); n.buffer = b; n.connect(a.destination); n.start(); } catch (e) {} }
  function ring() { try { const AC = root.AudioContext || root.webkitAudioContext, a = new AC(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.04; o.connect(g); g.connect(a.destination); const t = a.currentTime; for (let i = 0; i < 6; i++) { g.gain.setValueAtTime(0.04, t + i * 0.4); g.gain.setValueAtTime(0, t + i * 0.4 + 0.2); } o.start(t); o.stop(t + 2.4); } catch (e) {} }

  setInterval(() => { try { paintBtn(); paintMod(); } catch (e) {} }, 1500);
  setTimeout(() => { bcPoll(); setInterval(bcPoll, 30000); }, 8000);
  // came back after an update in time: an exclusive (only once, and only after the game was reopened)
  setTimeout(() => { if (!A) return; const S = A.state(); if (S.updBack && now() <= S.updBack && now() - (S.updBackFrom || 0) > 30000 && root.EXCLUSIVE) { const got = EXCLUSIVE.give(S); delete S.updBack; A.save(); if (got) big('🏆', 'You came back for the update. Exclusive reward: ' + got + '!'); } else if (S.updBack && now() > S.updBack) { delete S.updBack; A.save(); } }, 5000);
  const muted = () => !!A && (A.state().muteUntil || 0) > now(), banned = () => !!A && (A.state().banUntil || 0) > now();
  const left = k => { const t = A.state()[k] || 0, m = Math.ceil((t - now()) / 60000); return m >= 60 ? Math.ceil(m / 60) + ' hr' : m + ' min'; };
  root.DEV = { attach(a) { A = a; }, onMsg, remote, onlineList, muted, banned, why: () => banned() ? '🚫 You’re kicked out for ' + left('banUntil') + ' more.' : muted() ? '🔇 You’re in a timeout for ' + left('muteUntil') + ' more. You can watch, but you can’t talk or play.' : '' };
})(window);
