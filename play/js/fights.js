/* Fights in the Knockout Gym and the Uptown Arena: two people sign up on the fight card, each can bring up to three cornermen,
   everybody else can bet on who wins before it starts. Whoever gets knocked out loses. The people who bet on the winner
   split the whole pot by how much they put in. In the Arena only the fighters and their corners are down in the cage;
   everybody else is in a seat (you can order food and pass a blunt to whoever is next to you). */
(function (root) {
  'use strict';
  let A = null, T = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = { s: null };
  const send = o => { try { if (T.ws && T.ws.readyState === 1) T.ws.send(JSON.stringify(o)); } catch (e) {} };
  const has = () => T && T.on && T.room && (T.room[0] === 'ring1' || T.room[0] === 'arena1');
  const role = () => { const s = F.s; if (!s || s.st === 'done') return 'fan'; if (s.f.some(x => x.i === T.me)) return 'fighter'; if ((s.c || []).some(x => x.i === T.me)) return 'corner'; return 'fan'; };
  const name = i => { const p = T.roster.get(i); return p ? p.name : 'Somebody'; };
  function onMsg(m) { if (m.t === 'hi') { F.s = m.fight || null; paint(); }
    if (m.t === 'fight') { const was = F.s && F.s.st; F.s = m.s; if (m.s.st === 'live' && was !== 'live') banner('🔔 FIGHT! ' + m.s.f.map(x => x.name).join(' vs ')); if (m.s.st === 'done' && was === 'live') banner(m.s.win ? '🏆 ' + (m.s.f.find(x => x.i === m.s.win) || { name: name(m.s.win) }).name + (m.s.how === 'ko' ? ' by KO' : ' wins') : 'No contest');
      if (T.room && T.room[0] === 'arena1' && root.WALK) root.WALK.role(); paint(); }
    if (m.t === 'paid') { const S = A.state(); if (!A.isOwner()) { S.coins = (S.coins || 0) + Math.max(0, m.n | 0); A.save(); A.paintCoins && A.paintCoins(); } A.toast(m.refund ? '💰 Bet refunded: 🪙' + (m.n | 0).toLocaleString() : m.won ? '💰 You won 🪙' + (m.n | 0).toLocaleString() + ' on the fight!' : '💸 Your fighter lost.', 4500); }
    if (m.t === 'fightErr') { A.toast(esc(m.e)); if (F.pend) { const S = A.state(); S.coins = (S.coins || 0) + F.pend; F.pend = 0; A.save(); A.paintCoins && A.paintCoins(); } } }
  function banner(t) { const b = document.createElement('div'); b.textContent = t; b.style.cssText = 'position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);z-index:90;font:italic 900 40px Impact,system-ui;color:#fde047;text-shadow:0 0 20px #ef4444,0 3px 0 #000;pointer-events:none;white-space:nowrap;transition:opacity .6s'; document.body.appendChild(b); setTimeout(() => { b.style.opacity = 0; }, 2400); setTimeout(() => b.remove(), 3100); }
  // the strip up top: who's fighting, the pot
  function paint() { let b = document.getElementById('fgBar'); if (!has()) { if (b) b.remove(); return; } const ui = document.getElementById('thUI'); if (!ui) return; if (!b) { b = document.createElement('div'); b.id = 'fgBar'; b.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 84px);pointer-events:none;background:rgba(10,6,16,.82);border:1px solid rgba(250,204,21,.5);border-radius:12px;padding:4px 12px;font:800 12px system-ui;color:#fff;white-space:nowrap'; ui.appendChild(b); }
    const s = F.s; if (!s || (!s.f.length && s.st === 'open')) { b.style.display = 'none'; return; } b.style.display = '';
    const nm = k => s.f[k] ? esc(s.f[k].name) : '<span style="opacity:.6">open spot</span>'; b.innerHTML = (s.kind === 'box' ? '🥊 ' : '🤼 ') + '<span style="color:#f87171">' + nm(0) + '</span> vs <span style="color:#60a5fa">' + nm(1) + '</span> · ' + (s.st === 'live' ? '🔴 LIVE' : s.st === 'done' ? 'Over' : 'Bets open') + ' · 💰 ' + (s.pot || 0).toLocaleString(); }
  // the fight card: sign up, be somebody's corner, start it, or bet
  async function card() { const s = F.s || { st: 'open', f: [], c: [], kind: 'mma' }, me = T.me, r = role(), open = s.st !== 'live', full = s.f.length >= 2, rows = [], acts = [];
    const fl = s.f.map((x, k) => '<div style="display:flex;justify-content:space-between;background:rgba(255,255,255,.06);border-radius:10px;padding:6px 10px;margin-bottom:4px"><b style="color:' + (k ? '#60a5fa' : '#f87171') + '">' + (k ? '🔵 ' : '🔴 ') + esc(x.name) + '</b><span style="font-size:12px;opacity:.8">corner: ' + ((s.c || []).filter(c => c.for === x.i).map(c => esc(c.name)).join(', ') || 'nobody') + '</span></div>').join('') || '<p class="sub">Nobody signed up yet.</p>';
    if (open && !full && r === 'fan' && !(root.WALK && root.WALK.pc && root.WALK.pc())) { rows.push(['🥊 Sign up to fight (boxing)', 'btn green']); acts.push(() => send({ t: 'fight', k: 'join', kind: 'box' })); rows.push(['🤼 Sign up to fight (MMA)', 'btn green']); acts.push(() => send({ t: 'fight', k: 'join', kind: 'mma' })); }
    if (open && r !== 'fighter') s.f.forEach(x => { rows.push(['🧴 Be in ' + esc(x.name) + '’s corner', 'btn']); acts.push(() => send({ t: 'fight', k: 'corner', for: x.i })); });
    if (s.st === 'open' && full && r === 'fighter') { rows.push(['🔔 Start the fight', 'btn purple']); acts.push(() => send({ t: 'fight', k: 'start' })); }
    if (s.st === 'open' && full && r !== 'fighter') { rows.push(['💰 Bet on it', 'btn green']); acts.push(bet); }
    if (r !== 'fan') { rows.push([r === 'fighter' && s.st === 'live' ? '🏳️ Give up' : '🚪 Leave the fight card', 'btn ghost']); acts.push(() => send({ t: 'fight', k: 'leave' })); }
    rows.push(['‹ Back', 'btn ghost']); acts.push(() => {});
    const i = await A.dialog('<h3>🥊 Fight card</h3><p class="sub">' + (s.kind === 'box' ? 'Boxing: hands only.' : 'MMA: everything goes.') + ' First one knocked out loses. Bets close when the bell rings.' + (s.st === 'open' && full ? ' 💰 Pot: ' + (s.pot || 0).toLocaleString() : '') + '</p>' + fl, rows); const f = acts[i]; if (f) f(); }
  async function bet() { const s = F.s; if (!s || s.st !== 'open' || s.f.length < 2) { A.toast('Bets are closed.'); return; } if (role() === 'fighter') { A.toast('You can’t bet on your own fight.'); return; } const side = await A.dialog('<h3>💰 Who you got?</h3><p class="sub">The people who pick the winner split the whole pot.</p>', [['🔴 ' + esc(s.f[0].name) + ' <small>(🪙' + (s.side ? s.side[0] : 0).toLocaleString() + ')</small>', 'btn'], ['🔵 ' + esc(s.f[1].name) + ' <small>(🪙' + (s.side ? s.side[1] : 0).toLocaleString() + ')</small>', 'btn'], ['‹ Back', 'btn ghost']]); if (side !== 0 && side !== 1) return;
    const AM = [1000, 5000, 25000, 100000, 500000], j = await A.dialog('<h3>How much?</h3>', AM.map(a => ['🪙' + a.toLocaleString(), 'btn']).concat([['‹ Back', 'btn ghost']])), amt = AM[j]; if (!amt) return; const S = A.state();
    if (!A.isOwner()) { if ((S.coins || 0) < amt) { A.toast('You need 🪙' + amt.toLocaleString() + '.'); return; } S.coins -= amt; A.save(); A.paintCoins && A.paintCoins(); } F.pend = A.isOwner() ? 0 : amt; send({ t: 'fight', k: 'bet', on: side, amt }); A.toast('💰 🪙' + amt.toLocaleString() + ' on ' + esc(s.f[side].name) + '.'); }
  // the Arena seat menu: food
  const FOOD = [['🍔', 'Burger', 800], ['🌭', 'Hot dog', 500], ['🍗', 'Wings', 1200], ['🍿', 'Popcorn', 400], ['🥤', 'Soda', 300], ['🍺', 'Beer', 900]];
  async function food() { const i = await A.dialog('<h3>🍔 Concessions</h3><p class="sub">The vendor comes up the aisle to your seat.</p>', FOOD.map(f => [f[0] + ' ' + f[1] + ' · 🪙' + f[2], 'btn']).concat([['‹ Back', 'btn ghost']])); const f = FOOD[i]; if (!f) return; const S = A.state();
    if (!A.isOwner()) { if ((S.coins || 0) < f[2]) { A.toast('You need 🪙' + f[2] + '.'); return; } S.coins -= f[2]; A.save(); A.paintCoins && A.paintCoins(); } A.toast(f[0] + ' The vendor tossed you a ' + f[1].toLowerCase() + '.', 2500); send({ t: 'say', text: f[0] + ' got a ' + f[1].toLowerCase() }); }
  root.FIGHTS = { attach(a, t) { A = a; T = t; }, onMsg, paint, card, bet, food, role, _F: F };
})(window);
