/* All the way hood (only when that switch is on): the stash spot in your house, people knocking to buy, raids, and County.
   - Stash spot: keep your packs and bricks at the house instead of on you. The cops on the street can't take what's at home.
   - While you're home with a stash, people come knock to buy. Serve them and you make money, but every customer at the door,
     and every pack sitting in the stash, makes a raid more likely.
   - Raided or busted bad: you go to County. Wait it out, pay your bail, make a phone call to a real friend (they get the
     collect call and can bail you out), or call a bondsman: he posts it, you pay him what you got now and the rest every
     couple hours. Miss a payment and he sends you back. */
(function (root) {
  let A = null; const J = { knockT: 0, poll: 0, lastCall: 0 };
  const now = () => Date.now(), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '🪙' + Math.round(n || 0).toLocaleString();
  const hood = () => A && A.state().set.hood !== false, H = () => (root.HUSTLE && root.HUSTLE.state ? root.HUSTLE.state() : null);
  const stash = () => { const S = A.state(); S.stash = S.stash || { packs: 0, bricks: 0, served: 0 }; return S.stash; };
  const size = () => { const s = stash(); return s.packs + s.bricks * 10; };
  const PACK = 140, G = (k, d) => root.GC ? root.GC(k) : d;

  // ---------- the stash spot ----------
  async function stashMenu() { if (!hood()) { A.toast('Turn on “All the way hood” for the stash spot.'); return; } const h = H(), s = stash(); if (!h) { A.toast('The stash spot needs the hustles.'); return; }
    const i = await A.dialog('<h3>🧳 Stash spot</h3><p>Under the floorboard: <b>' + s.packs + '</b> packs · <b>' + s.bricks + '</b> bricks.<br>On you: <b>' + (h.packs || 0) + '</b> packs · <b>' + (h.bricks || 0) + '</b> bricks.</p><p class="sub">Street cops can’t take what’s at home. But a big stash and a lot of people at your door can get your house raided.</p>',
      [['⬇️ Put it all up', 'btn green'], ['⬆️ Take it all with me', 'btn'], ['‹ Back', 'btn ghost']]);
    if (i === 0) { s.packs += h.packs || 0; s.bricks += h.bricks || 0; h.packs = 0; h.bricks = 0; A.save(); A.toast('🧳 Stashed.'); }
    else if (i === 1) { h.packs = (h.packs || 0) + s.packs; h.bricks = (h.bricks || 0) + s.bricks; s.packs = 0; s.bricks = 0; A.save(); A.toast('🎒 It’s on you now.'); } }
  // ---------- knocks at the door while you're home ----------
  const WHO = ['a fiend in house shoes', 'your cousin’s friend', 'a dude in a hoodie', 'some lady from up the street', 'a nervous college kid', 'a regular', 'somebody you never seen before'];
  async function knock() { const s = stash(); if (!s.packs) return; A.sfx('click'); const who = WHO[Math.floor(Math.random() * WHO.length)], pay = Math.round(PACK * (0.8 + Math.random() * 0.6));
    const i = await A.dialog('<h3>🚪 Knock knock</h3><p>It’s ' + who + '. They want a pack for ' + money(pay) + '.</p><p class="sub">Stash: ' + s.packs + ' packs · ' + s.bricks + ' bricks · door traffic today: ' + (s.served || 0) + '</p>', [['💰 Serve them', 'btn green'], ['🚫 Not tonight', 'btn ghost']]);
    if (i !== 0) return; s.packs--; s.served = (s.served || 0) + 1; A.addCoins(pay); const h = H(); if (h) h.heat = Math.min(100, (h.heat || 0) + 4); A.save(); A.toast('💰 +' + money(pay), 2000);
    const risk = Math.min(0.6, (0.01 + size() / 400 + (s.served || 0) * 0.012 + ((h && h.heat) || 0) / 600) * G('raidRisk', 100) / 100); if (Math.random() < risk) setTimeout(raid, 1500 + Math.random() * 3000); }
  async function raid() { if (!hood()) return; const S = A.state(), s = stash(), took = s.packs + s.bricks; A.sfx('lose'); try { root.HUSTLE && root.HUSTLE.siren && root.HUSTLE.siren(); } catch (e) {}
    const flash = document.createElement('div'); flash.style.cssText = 'position:fixed;inset:0;z-index:90;pointer-events:none;animation:jlFlash .35s 6;background:#1d4ed8'; document.body.appendChild(flash); setTimeout(() => flash.remove(), 2200);
    const fine = Math.min(100000, Math.round((S.coins || 0) * 0.1)); S.coins = Math.max(0, (S.coins || 0) - fine); s.packs = 0; s.bricks = 0; s.served = 0; A.save(); A.paintCoins();
    await A.dialog('<h3>🚨 RAID</h3><p>SWAT hit the door. They took your whole stash (' + took + ')' + (fine ? ' and ' + money(fine) : '') + '.</p><p>You’re going to County.</p>', [['⛓️ …', 'btn']]);
    lock('raided at the house', 20, Math.max(5000, Math.round((S.coins || 0) * 0.15) + took * 400)); }

  // ---------- County ----------
  function lock(why, minutes, bail) { if (!hood()) return; const S = A.state(); S.jail = { until: now() + Math.min(minutes, G('jailMax', 5)) * 60000, bail: Math.round(bail * (1 - (root.LVL ? root.LVL.bonus('s') : 0))), why, at: now(), calls: 0 }; A.save(); try { A.goHome(); } catch (e) {} show(); }
  const inJail = () => { const S = A && A.state(); return !!(S && S.jail && S.jail.until > now()); };
  function free(msg) { const S = A.state(); S.jail = null; A.save(); const el = document.getElementById('jailUI'); if (el) el.remove(); clearInterval(J.poll); A.toast(msg || '🚪 You’re out.', 3500); A.sfx('win'); }
  function show() { const S = A.state(), j = S.jail; if (!j) return; let el = document.getElementById('jailUI'); if (!el) { el = document.createElement('div'); el.id = 'jailUI'; document.body.appendChild(el); }
    el.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;font-family:system-ui;color:#fff;background:repeating-linear-gradient(90deg,#1f2937 0 14px,#4b5563 14px 22px,#1f2937 22px 70px),#111';
    const left = Math.max(0, j.until - now()), mm = Math.floor(left / 60000), ss = Math.floor(left / 1000) % 60;
    el.innerHTML = '<div style="background:rgba(10,10,14,.92);border:3px solid #6b7280;border-radius:18px;padding:16px 18px;width:min(440px,92vw);box-shadow:0 10px 40px #000;text-align:center">' +
      '<div style="font:900 28px Impact,system-ui;letter-spacing:2px;color:#fbbf24">⛓️ COUNTY</div><div style="font-size:14px;opacity:.85;margin:4px 0 10px">You got locked up: ' + esc(j.why) + '.</div>' +
      '<div style="font:900 34px system-ui">' + mm + ':' + String(ss).padStart(2, '0') + '</div><div style="font-size:12px;opacity:.7;margin-bottom:10px">until you walk out on your own · bail is ' + money(j.bail) + '</div>' +
      '<div style="display:grid;gap:8px">' + (A.state().jailCard ? '<button class="btn" id="jlCard" style="background:linear-gradient(135deg,#ffce3a,#f59e0b);color:#111;font-weight:900">🎟️ Use your Get Out of County Free card</button>' : '') + '<button class="btn green" id="jlPay">💸 Pay my bail (' + money(j.bail) + ')</button><button class="btn purple" id="jlFriend">📞 Call a friend</button><button class="btn" id="jlBond">📞 Call a bondsman</button><div style="font-size:12px;opacity:.7">Or just wait it out.</div></div></div>';
    const S2 = A.state();
    document.getElementById('jlPay').onclick = () => { if ((S2.coins || 0) < j.bail && !A.isOwner()) { A.toast('You don’t have ' + money(j.bail) + '. Make a call.'); return; } if (!A.isOwner()) { S2.coins -= j.bail; A.paintCoins(); } free('💸 You paid your bail. You’re out.'); };
    { const cb = document.getElementById('jlCard'); if (cb) cb.onclick = () => { const S3 = A.state(); if (!S3.jailCard) return; S3.jailCard = 0; A.save(); free('🎟️ You flashed your Get Out of County Free card. You’re out, no bail, no calls.'); }; } // the card you kept from Run the Block
    document.getElementById('jlFriend').onclick = callFriend; document.getElementById('jlBond').onclick = bondsman;
    clearInterval(J.poll); J.poll = setInterval(async () => { if (!inJail()) { if (A.state().jail) free('🚪 You did your time. You’re out.'); return; } const t = document.querySelector('#jailUI div div:nth-child(3)'); if (t) { const l2 = Math.max(0, A.state().jail.until - now()); t.textContent = Math.floor(l2 / 60000) + ':' + String(Math.floor(l2 / 1000) % 60).padStart(2, '0'); }
      { const j2 = A.state().jail, ab = G('autoBond', 5); if (j2 && ab > 0 && now() - j2.at > ab * 60000) { const who = ['Ms. Pat from 4B', 'a church deacon', 'some dude named Tre', 'Big Mama', 'a stranger in a fur coat', 'the corner store man'][Math.floor(Math.random() * 6)]; free('🙏 ' + who + ' felt bad and bonded you out.'); return; } }
      if (now() - (J.chk || 0) > 12000) { J.chk = now(); try { const u = A.fast(); if (u) { const r = await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'jailCheck', pid: A.pid() }) }).then(r => r.json()); if (r.bailed) free('🙌 ' + r.bailed.by + ' bailed you out!'); } } catch (e) {} } }, 1000); }
  async function callFriend() { const S = A.state(), F = (S.friends || []).filter(f => !f.pending); if (now() - J.lastCall < 60000) { A.toast('The guard says wait a minute before your next call.'); return; } if (!F.length) { A.toast('You don’t have no friends added yet. Call a bondsman.'); return; }
    const i = await A.dialog('<h3>📞 One phone call</h3><p class="sub">Pick who you calling. They get a collect call from County asking for your ' + money(S.jail.bail) + ' bail.</p>', F.slice(0, 8).map(f => [f.name, 'btn']).concat([['‹ Back', 'btn ghost']])); const f = F[i]; if (!f) return;
    try { const u = A.fast(); await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'jailCall', pid: A.pid(), to: f.pid, name: A.name(), bail: S.jail.bail }) }); J.lastCall = now(); A.toast('📞 Ringing ' + f.name + '… If they pick up and pay, you walk.', 4000); } catch (e) { A.toast('The phone’s dead. Try again.'); } }
  async function bondsman() { const S = A.state(), j = S.jail, owed = Math.round(j.bail * (1 + G('bondPct', 25) / 100)), have = Math.min(S.coins || 0, owed);
    const i = await A.dialog('<h3>📞 Big Ray’s Bail Bonds</h3><p>“I’ll post your ' + money(j.bail) + '. You owe me ' + money(owed) + '. Pay me what you got now, then I come collect every couple hours. Miss a payment and you going back.”</p><p class="sub">Pay now: ' + money(have) + ' · left after: ' + money(owed - have) + '</p>', [['🤝 Deal', 'btn green'], ['‹ Hang up', 'btn ghost']]); if (i !== 0) return;
    if (!A.isOwner()) { S.coins -= have; A.paintCoins(); } const rest = owed - have; S.bond = rest > 0 ? { owed: rest, chunk: Math.max(500, Math.ceil(owed / 4)), next: now() + G('bondEvery', 120) * 60000, misses: 0 } : null; A.save(); free(rest > 0 ? '🤝 Big Ray got you out. You owe him ' + money(rest) + '. He’ll be back.' : '🤝 Paid in full. You’re out.'); }
  async function bondTick() { const S = A.state(), b = S.bond; if (!b || inJail() || now() < b.next) return; b.next = now() + G('bondEvery', 120) * 60000; const pay = Math.min(b.owed, b.chunk);
    if ((S.coins || 0) >= pay || A.isOwner()) { if (!A.isOwner()) S.coins -= pay; b.owed -= pay; A.paintCoins(); if (b.owed <= 0) { S.bond = null; A.save(); A.dialog('<h3>🤝 Big Ray</h3><p>“That’s the last of it. We square.”</p>'); return; } A.save(); A.dialog('<h3>🤝 Big Ray came through</h3><p>He took ' + money(pay) + '. You still owe ' + money(b.owed) + '. He’ll be back in 2 hours.</p>'); return; }
    A.save(); await A.dialog('<h3>😤 Big Ray</h3><p>“You short. I told you what it was.” He revoked your bond.</p>', [['⛓️ …', 'btn']]); S.bond = null; A.save(); lock('your bondsman revoked your bond', 15, Math.round(b.owed * 1.2)); }
  // friends calling you from County
  async function checkCalls() { if (!A || !A.fast() || inJail()) return; try { const r = await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'jailReqs', pid: A.pid() }) }).then(r => r.json()); for (const c of (r.calls || [])) { if (J['seen' + c.from + c.at]) continue; J['seen' + c.from + c.at] = 1;
      const i = await A.dialog('<h3>📞 Collect call from County</h3><p><b>' + esc(c.name) + '</b> got locked up and needs ' + money(c.bail) + ' for bail. You paying it?</p><p class="sub">You have ' + money(A.state().coins || 0) + '.</p>', [['💸 Bail them out', 'btn green'], ['📵 Hang up', 'btn ghost']]); const S = A.state();
      if (i === 0 && ((S.coins || 0) >= c.bail || A.isOwner())) { if (!A.isOwner()) { S.coins -= c.bail; A.save(); A.paintCoins(); } await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'jailBail', pid: A.pid(), from: c.from, name: A.name(), yes: 1 }) }); A.toast('🙌 You bailed ' + c.name + ' out.', 3500); }
      else { if (i === 0) A.toast('You don’t have enough to cover it.'); await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'jailBail', pid: A.pid(), from: c.from, yes: 0 }) }); } } } catch (e) {} }

  function tick() { if (!A) return; if (A.state().jail) { if (inJail()) { if (!document.getElementById('jailUI')) show(); } else free('🚪 You did your time. You’re out.'); }
    if (!hood()) return; bondTick();
    if (root.HOUSEIN && root.HOUSEIN.active() && stash().packs > 0 && now() > J.knockT) { J.knockT = now() + G('knockSec', 75) * 1000 * (0.6 + Math.random() * 0.8); if (!document.getElementById('dlg') || !document.getElementById('dlg').classList.contains('on')) knock(); } }
  const css = document.createElement('style'); css.textContent = '@keyframes jlFlash{0%{opacity:.0}50%{opacity:.55;background:#dc2626}100%{opacity:0}}'; document.head.appendChild(css);
  setInterval(tick, 3000); setInterval(checkCalls, 60000);
  root.JAIL = { attach(a) { A = a; setTimeout(() => { J.knockT = now() + 45000; tick(); checkCalls(); }, 3000); }, stashMenu, raid, lock, inJail, checkCalls };
})(window);
