/* Buying coins, and the owner's Developer settings.
   The owner puts in their own payment accounts; players see only the ones filled in.
   Stripe and PayPal are checked automatically (coins only after the money clears). Everything else is a
   person-to-person payment: the player taps "I paid", the owner gets a notice and approves it. */
(function (root) {
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '$' + (+n).toFixed(+n % 1 ? 2 : 0);
  async function call(op, params, post) {
    const body = Object.assign({ op }, params || {});
    const r = post ? await fetch(A.url(), { method: 'POST', body: JSON.stringify(body) }) : await fetch(A.url() + '?' + new URLSearchParams(body).toString());
    const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j;
  }
  const input = 'font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff;width:100%;box-sizing:border-box';

  // ---------- players: the coin shop ----------
  async function shop() {
    let cfg; try { cfg = await call('payCfg'); } catch (e) { A.toast('Can’t reach the store right now.'); return; }
    if (!cfg.methods.length) { A.dialog('<h3>💰 Get coins</h3><p>Buying coins isn’t open yet. Win games to stack your coins.</p>'); return; }
    A.dialog('<h3>💰 Get coins</h3><p class="sub">Pick a pack.</p>', cfg.packs.map((p, i) => ['<b>' + Number(p.coins).toLocaleString() + '</b> coins · ' + money(p.usd), 'btn', () => setTimeout(() => pickMethod(cfg, i), 40)]).concat([['Cancel', 'btn ghost']]));
  }
  // ---------- Suspicious Bags: only for real money ----------
  async function bagShop() {
    let cfg; try { cfg = await call('payCfg'); } catch (e) { A.toast('Can’t reach the store right now.'); return; }
    const bi = n => A.bagHtml ? A.bagHtml(n, 1) : n + ' bags';
    if (!cfg.methods.length || !Array.isArray(cfg.bagPacks)) { A.dialog('<h3>' + bi('') + ' Suspicious Bags</h3><p>Suspicious Bags aren’t for sale yet. Check back soon.</p>'); return; }
    A.dialog('<h3>' + bi('') + ' Suspicious Bags</h3><p class="sub">Nobody knows what’s in the bag. The top-tier stuff (diamonds, platinum, the rarest cars and beats) only takes bags. Bags only come from buying them.</p>',
      cfg.bagPacks.map((p, i) => ['<b>' + p.bags + '</b> bag' + (p.bags === 1 ? '' : 's') + ' · ' + money(p.usd), 'btn', () => setTimeout(() => pickMethod(cfg, i, 'bag'), 40)]).concat([['Cancel', 'btn ghost']]));
  }
  // pay methods come in two groups: ⚡ instant (the coins drop the second it's paid) and the others (confirmed after)
  function pickMethod(cfg, pack, cur, group) {
    const bag = cur === 'bag', p = bag ? cfg.bagPacks[pack] : cfg.packs[pack], what = bag ? p.bags + ' Suspicious Bag' + (p.bags === 1 ? '' : 's') : Number(p.coins).toLocaleString() + ' coins';
    const fast = cfg.methods.filter(m => m.instant), slow = cfg.methods.filter(m => !m.instant), back = () => setTimeout(bag ? bagShop : shop, 40);
    const list = L => L.map(m => [esc(m.label) + (m.kind === 'auto' ? ' ⚡' : ''), 'btn' + (m.instant ? ' green' : ''), () => setTimeout(() => start(cfg, pack, m, cur), 40)]);
    if (!group && fast.length && slow.length) {
      A.dialog('<h3>Pay ' + money(p.usd) + '</h3><p class="sub">' + what + '. Pick how:</p>', [
        ['⚡ Instant<br><small style="font-weight:600;opacity:.85">' + esc(fast.map(m => m.label.replace(/^Pay with /, '')).join(', ')) + ' · coins drop the second it’s paid</small>', 'btn green', () => setTimeout(() => pickMethod(cfg, pack, cur, 'fast'), 40)],
        ['🕐 Other ways<br><small style="font-weight:600;opacity:.85">confirmed after you send it</small>', 'btn', () => setTimeout(() => pickMethod(cfg, pack, cur, 'slow'), 40)],
        ['‹ Back', 'btn ghost', back]]); return;
    }
    const L = group === 'fast' ? fast : group === 'slow' ? slow : cfg.methods;
    A.dialog('<h3>Pay ' + money(p.usd) + '</h3><p class="sub">' + what + '. ' + (group === 'fast' ? '⚡ Instant: your ' + (bag ? 'bags' : 'coins') + ' drop as soon as it’s paid.' : 'How do you want to pay?') + '</p>', list(L).concat([['‹ Back', 'btn ghost', () => setTimeout(() => group && fast.length && slow.length ? pickMethod(cfg, pack, cur) : back(), 40)]]));
  }
  async function start(cfg, pack, m, cur) {
    let o; try { o = await call('payStart', { who: A.who(), name: A.name(), pack, method: m.id, cur: cur || 'coins' }); } catch (e) { A.dialog('<h3>Couldn’t start</h3><p>' + esc(e.message) + '</p>'); return; }
    const S = A.state(); S.orders = (S.orders || []).filter(x => Date.now() - x.at < 864e5 * 3); S.orders.push({ id: o.order, at: Date.now(), coins: o.coins, bags: o.bags || 0, usd: o.usd, kind: o.kind }); A.save();
    if (o.url) { A.openUrl(o.url); if (m.instant) fastUntil = Date.now() + 15 * 6e4; A.dialog('<h3>Finish paying</h3><p>' + (m.instant ? 'Approve it in Cash App. Your ' + (o.bags ? 'bags' : 'coins') + ' drop here the second it goes through. Keep the game open.' : 'Your coins show up here as soon as ' + esc(m.label.split(' (')[0]) + ' says the payment went through.') + '</p><p class="sub">Order ' + esc(o.order) + '</p>', [['Check now', 'btn green', () => checkAll(true)], ['Close', 'btn ghost']]); return; }
    const v = String(o.value || ''), link = /^https?:\/\//.test(v) ? v : m.id === 'cashapp' ? 'https://cash.app/' + v.replace(/^\$?/, '$') : m.id === 'venmo' ? 'https://venmo.com/' + v.replace(/^@/, '') : m.id === 'paypalme' && !/^https?:/.test(v) ? 'https://paypal.me/' + v.replace(/^@/, '') : '';
    A.dialog('<h3>Pay ' + money(o.usd) + ' with ' + esc(m.label) + '</h3><p>Send <b>' + money(o.usd) + '</b> to:</p><p style="font-size:18px;font-weight:800;user-select:all;word-break:break-all">' + esc(v) + '</p><p>Put this in the note: <b style="user-select:all">' + esc(o.order) + '</b></p>' + (['cashapp', 'venmo', 'paypalme'].includes(m.id) ?
      '<div style="background:rgba(255,80,80,.14);border:1px solid rgba(255,80,80,.5);border-radius:12px;padding:10px;text-align:left;font-size:14px;margin:8px 0">⚠️ <b>Read this or you won’t get your coins.</b><br>Put the code <b>' + esc(o.order) + '</b> in the payment note (the “For” / “What’s it for?” box) and send <b>exactly ' + money(o.usd) + '</b>.<br>✅ Right: note says <b>' + esc(o.order) + '</b>, amount ' + money(o.usd) + '<br>❌ Wrong: note says “coins” or is empty, or you send a different amount.<br>If the code or amount is wrong, your money still goes through but the game can’t match it, so your coins won’t come automatically and the owner has to fix it by hand.<br>⏱️ With the right code, coins usually show up in <b>about 5–10 minutes</b> (as soon as the payment email reaches the owner). Keep the game open or check back.</div><input id="pyNote" maxlength="120" placeholder="Your name or payment ID (helps the owner find it)" style="' + input + '">'
      : '<input id="pyNote" maxlength="120" placeholder="Your name or payment ID (helps the owner find it)" style="' + input + '"><p class="sub">Coins come after the owner sees the money and approves it. You’ll get a notice.</p>'),
      (link ? [['Open ' + esc(m.label), 'btn', () => { A.openUrl(link); setTimeout(() => start2(o), 300); }]] : []).concat([['I paid', 'btn green', () => paid(o, (document.getElementById('pyNote') || {}).value || '')], ['Copy', 'btn ghost', () => { try { navigator.clipboard.writeText(v); } catch (e) {} A.toast('Copied'); }], ['Cancel', 'btn ghost']]));
    function start2(o) { A.dialog('<h3>Did you send it?</h3><p>Order <b>' + esc(o.order) + '</b> · ' + money(o.usd) + '</p><input id="pyNote" maxlength="120" placeholder="Your name or payment ID" style="' + input + '">', [['I paid', 'btn green', () => paid(o, (document.getElementById('pyNote') || {}).value || '')], ['Not yet', 'btn ghost']]); }
  }
  async function paid(o, note) { try { await call('payManual', { order: o.order, who: A.who(), note }); A.dialog('<h3>Thanks!</h3><p>The owner got a notice. Your coins show up when they confirm it.</p>'); } catch (e) { A.toast(esc(e.message)); } }
  let checking = false;
  async function checkAll(loud) {
    const S = A.state(); if (checking || !(S.orders || []).length) { if (loud) A.toast('Nothing waiting.'); return; } checking = true;
    try { for (const o of S.orders.slice()) { try { const j = await call('payCheck', { order: o.id, who: A.who() });
      if (j.status === 'delivered' && (j.coins || j.bags)) { if (+j.coins > 0) A.addCoins(+j.coins); if (+j.bags > 0 && A.addBags) A.addBags(+j.bags); S.orders = S.orders.filter(x => x.id !== o.id); A.save(); A.sfx('win'); A.dialog(+j.bags > 0 ? '<h3>' + A.bagHtml('', 1) + ' Payment went through!</h3><p>+' + j.bags + ' Suspicious Bag' + (+j.bags === 1 ? '' : 's') + '</p>' : '<h3>💰 Payment went through!</h3><p>+' + Number(j.coins).toLocaleString() + ' coins</p>'); }
      else if (j.status === 'delivered') { S.orders = S.orders.filter(x => x.id !== o.id); A.save(); }
      else if (j.status === 'denied') { S.orders = S.orders.filter(x => x.id !== o.id); A.save(); A.dialog('<h3>Payment not found</h3><p>The owner couldn’t find your payment for order ' + esc(o.id) + '. Ask them about it.</p>'); }
      else if (loud) A.toast('Still waiting on order ' + esc(o.id)); } catch (e) {} } }
    finally { checking = false; }
  }
  let fastUntil = 0, lastChk = 0; // right after an instant payment it checks every few seconds, otherwise every 20
  setInterval(() => { try { const t = Date.now(); if (A && !document.hidden && (A.state().orders || []).length && t - lastChk >= (t < fastUntil ? 4000 : 20000)) { lastChk = t; checkAll(false); } } catch (e) {} }, 2000);
  document.addEventListener('visibilitychange', () => { try { if (!document.hidden && A && Date.now() < fastUntil) { lastChk = Date.now(); checkAll(false); } } catch (e) {} });

  // ---------- the owner: Developer settings and payment notices ----------
  const usd = n => '$' + (+n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function earned(st) {
    if (!st) return '';
    const by = Object.keys(st.byMethod || {}).sort((x, y) => st.byMethod[y] - st.byMethod[x]).map(k => '<div style="display:flex;justify-content:space-between"><span>' + esc(k) + '</span><b>' + usd(st.byMethod[k]) + '</b></div>').join('');
    return '<div style="background:linear-gradient(135deg,#14532d,#0f3d23);border-radius:14px;padding:12px 14px;margin:4px 0 10px;color:#eafff0">' +
      '<div style="font-size:13px;opacity:.85">💵 Money made from coin packs</div><div style="font:800 30px system-ui">' + usd(st.total) + '</div>' +
      '<div style="display:flex;gap:14px;font-size:13px;margin-top:4px"><span>This month <b>' + usd(st.month) + '</b></span><span>Today <b>' + usd(st.today) + '</b></span><span>Orders <b>' + (st.orders || 0) + '</b></span></div>' +
      (by ? '<div style="margin-top:8px;font-size:13px;border-top:1px solid rgba(255,255,255,.2);padding-top:6px">' + by + '</div>' : '') + '</div>';
  }
  function players(pl) { // how many people play (your own phones left out)
    if (!pl) return '';
    const box = (n, t) => '<div style="flex:1;background:rgba(0,0,0,.25);border-radius:10px;padding:6px 4px;text-align:center"><div style="font:800 24px system-ui">' + (+n || 0).toLocaleString() + '</div><div style="font-size:12px;opacity:.85">' + t + '</div></div>';
    return '<div style="background:linear-gradient(135deg,#1e3a8a,#172554);border-radius:14px;padding:12px 14px;margin:4px 0 10px;color:#eef4ff"><div style="font-size:13px;opacity:.85">👥 Players (not counting you)</div><div style="display:flex;gap:6px;margin-top:6px">' + box(pl.active, 'Played this week') + box(pl.total, 'Total connected') + box(pl.new24, 'New (24 hrs)') + '</div><div style="font-size:11px;opacity:.7;margin-top:6px">Counting since ' + esc(pl.since) + '. Active = played in the last 7 days. New = first time in the last 24 hours.</div></div>';
  }
  async function devSettings() {
    if (!A.owner()) return;
    let a; try { a = await call('payAdmin', { tok: A.tok() }); } catch (e) { A.toast(esc(e.message)); return; }
    const c = a.cfg, m = c.m || {}, row = (id, label, ph, type) => '<label class="sub" style="display:block;margin:8px 0 2px;text-align:left">' + esc(label) + '</label><input data-pm="' + id + '" type="' + (type || 'text') + '" placeholder="' + esc(ph || '') + '" value="' + (type === 'password' ? '' : esc(m[id] || '')) + '" style="' + input + '" autocomplete="off">';
    const EMAIL = ['cashapp', 'venmo', 'paypalme'], PH = { cashapp: '$YourCashtag', venmo: '@your-venmo', paypalme: 'paypal.me/you' }, emailRows = a.methods.filter(x => EMAIL.includes(x[0])).map(x => row(x[0], x[1], PH[x[0]])).join('');
    const manual = a.methods.filter(x => x[2] === 'manual' && !EMAIL.includes(x[0])).map(x => row(x[0], x[1], { cashapp: '$YourCashtag', venmo: '@your-venmo', zelle: 'email or phone', paypalme: 'paypal.me/you', applecash: 'phone or email', chime: '$ChimeSign', btc: 'bitcoin address', eth: '0x… address', usdt: 'address (say which network)', ltc: 'address', sol: 'address', doge: 'address' }[x[0]] || 'https://…')).join('');
    A.dialog('<h3>🛠️ Developer settings</h3><p class="sub">Only you see this. Fill in any way you take money: players only see the ones you fill in.</p><div style="max-height:58vh;overflow:auto;text-align:left;padding-right:4px">' + players(a.players) + earned(a.stats) +
      '<h4 style="margin:10px 0 2px">⚡ Instant (players see these under ⚡ Instant)</h4><p class="sub" style="margin:0">Coins drop the second the money clears, no codes, no waiting. Fill in a key and that way to pay switches on.</p>' +
      row('squareToken', '⚡ Cash App instant: Square access token' + (a.secrets.squareToken ? ' ✓ saved' : ''), a.secrets.squareToken ? 'Saved. Type a new one to replace it.' : 'developer.squareup.com → your app → Production → Access token', 'password') +
      row('stripeSecret', 'Stripe secret key (sk_live_… or rk_live_…)' + (a.secrets.stripeSecret ? ' ✓ saved' : ''), a.secrets.stripeSecret ? 'Saved. Type a new one to replace it.' : 'Paste from dashboard.stripe.com → Developers → API keys', 'password') +
      row('paypalId', 'PayPal client ID', 'developer.paypal.com → Apps & Credentials') + row('paypalSecret', 'PayPal secret' + (a.secrets.paypalSecret ? ' ✓ saved' : ''), a.secrets.paypalSecret ? 'Saved. Type a new one to replace it.' : 'PayPal app secret', 'password') +
      '<h4 style="margin:14px 0 2px">🔑 Google sign-in (so it says Trap House Casino)</h4>' + row('googleId', 'Google sign-in client ID', 'console.cloud.google.com → Google Auth Platform → Clients') + row('googleSecret', 'Google sign-in client secret' + (a.secrets.googleSecret ? ' ✓ saved' : ''), a.secrets.googleSecret ? 'Saved. Type a new one to replace it.' : 'The secret from the same client', 'password') +
      '<label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="pyLive"' + (m.paypalLive ? ' checked' : '') + '> PayPal is live (off = test mode)</label>' +
      '<h4 style="margin:14px 0 2px">📧 Confirmed by your email</h4><p class="sub" style="margin:0">Your server reads the payment email Cash App, Venmo or PayPal sends you. When the order code and amount match, coins go out by themselves. Emails that fail the sender’s security check are ignored.</p>' + emailRows +
      '<h4 style="margin:14px 0 2px">🤝 You confirm these yourself</h4><p class="sub" style="margin:0">The game can’t see these payments. You get a notice when someone says they paid, check your app, then tap Approve.</p>' +
      '<label style="display:flex;gap:8px;align-items:center;margin:8px 0;padding:8px;border-radius:10px;background:rgba(255,80,80,.12)"><input type="checkbox" id="pyManualOff"' + (m.manualOff ? ' checked' : '') + '> <b>Turn off ALL of these</b> (players only see the ones checked automatically)</label>' + manual +
      '<h4 style="margin:14px 0 2px">📦 Coin packs</h4>' + c.packs.map((p, i) => '<div style="display:flex;gap:6px;margin:4px 0"><input data-pu="' + i + '" value="' + p.usd + '" style="' + input + ';width:90px" inputmode="decimal"><input data-pc="' + i + '" value="' + p.coins + '" style="' + input + '" inputmode="numeric"></div>').join('') +
      '<p class="sub" style="margin:4px 0">Left: price in dollars. Right: coins they get.</p>' +
      '<h4 style="margin:14px 0 2px">💼 Suspicious Bag packs</h4>' + (c.bagPacks || []).map((p, i) => '<div style="display:flex;gap:6px;margin:4px 0"><input data-bu="' + i + '" value="' + p.usd + '" style="' + input + ';width:90px" inputmode="decimal"><input data-bc="' + i + '" value="' + p.bags + '" style="' + input + '" inputmode="numeric"></div>').join('') +
      '<p class="sub" style="margin:4px 0">Left: price in dollars. Right: bags they get. Bags only come from buying them.</p></div>',
      [['💾 Save', 'btn green', save], ['🔔 Payments', 'btn', () => setTimeout(inbox, 40)], ['Close', 'btn ghost']]);
    tabs();
    // one category at a time: tabs across the top, made from the section headings
    function tabs() { const box = document.querySelector('#dlgBox div[style*="max-height:58vh"]'); if (!box) return; const kids = [...box.children], groups = [['📊 Players', []]];
      for (const k of kids) { if (k.tagName === 'H4') groups.push([k.textContent.replace(/\s*\(.*\)\s*$/, '').slice(0, 26), [k]]); else groups[groups.length - 1][1].push(k); }
      const merge = { '⚡ Instant': '💳 Payments', '🔑 Google sign-in': '🔑 Sign-in', '📧 Confirmed by your email': '💳 Payments', '🤝 You confirm these yourself': '💳 Payments', '📦 Coin packs': '📦 Packs', '💼 Suspicious Bag packs': '📦 Packs' }, cats = [];
      for (const [n, els] of groups) { const name = Object.keys(merge).find(k => n.indexOf(k) === 0) ? merge[Object.keys(merge).find(k => n.indexOf(k) === 0)] : n; let c = cats.find(x => x[0] === name); if (!c) cats.push(c = [name, []]); c[1].push(...els); }
      const tour = document.createElement('div'); tour.id = 'dvTours'; box.appendChild(tour); cats.push(['🏆 Tournaments', [tour]]);
      const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:8px'; box.parentNode.insertBefore(bar, box); let cur = cats[0][0];
      const show = () => { for (const [n, els] of cats) els.forEach(e => e.style.display = n === cur ? '' : 'none'); bar.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.c === cur)); box.scrollTop = 0; if (cur === '🏆 Tournaments' && root.TOURS) root.TOURS.admin(tour); };
      bar.innerHTML = cats.map(c => '<button class="tab" data-c="' + c[0] + '" style="flex:0 0 auto;padding:6px 11px;font-size:13px;white-space:nowrap">' + c[0] + '</button>').join(''); bar.querySelectorAll('button').forEach(b => b.onclick = () => { cur = b.dataset.c; show(); }); show(); }
    async function save() {
      const methods = {}; document.querySelectorAll('[data-pm]').forEach(e => { if (e.type === 'password') { if (e.value.trim()) methods[e.dataset.pm] = e.value.trim(); } else methods[e.dataset.pm] = e.value.trim(); });
      methods.paypalLive = !!(document.getElementById('pyLive') || {}).checked; methods.manualOff = !!(document.getElementById('pyManualOff') || {}).checked;
      const packs = c.packs.map((p, i) => ({ usd: +(document.querySelector('[data-pu="' + i + '"]') || {}).value || p.usd, coins: +(document.querySelector('[data-pc="' + i + '"]') || {}).value || p.coins }));
      const bagPacks = (c.bagPacks || []).map((p, i) => ({ usd: +(document.querySelector('[data-bu="' + i + '"]') || {}).value || p.usd, bags: +(document.querySelector('[data-bc="' + i + '"]') || {}).value || p.bags }));
      try { await call('paySave', { tok: A.tok(), methods: JSON.stringify(methods), packs: JSON.stringify(packs), bagPacks: JSON.stringify(bagPacks) }, true); A.toast('Saved. Players see your payment options now.'); } catch (e) { A.toast(esc(e.message)); }
    }
  }
  async function inbox() {
    let j; try { j = await call('payInbox', { tok: A.tok() }); } catch (e) { A.toast(esc(e.message)); return; }
    const L = j.orders;
    A.dialog('<h3>🔔 Payments</h3><div style="max-height:56vh;overflow:auto;text-align:left">' + (L.length ? L.map(o => '<div style="padding:8px;border-radius:10px;background:rgba(255,255,255,.06);margin:6px 0"><b>' + money(o.usd) + '</b> · ' + (o.bags ? o.bags + ' Suspicious Bag' + (o.bags === 1 ? '' : 's') : Number(o.coins).toLocaleString() + ' coins') + ' · ' + esc(o.method) + '<br><span class="sub">' + esc(o.name || 'Player') + ' · order ' + esc(o.id) + (o.note ? ' · “' + esc(o.note) + '”' : '') + ' · ' + new Date(o.at).toLocaleString() + '</span><br>' +
      (o.status === 'waiting' ? '<button class="btn green" data-ok="' + esc(o.id) + '" style="padding:6px 12px;margin-top:6px">✅ I got it</button> <button class="btn ghost" data-no="' + esc(o.id) + '" style="padding:6px 12px;margin-top:6px">❌ Not received</button>' : '<b>' + ({ paid: '✅ Paid (coins going out)', delivered: '✅ Paid & delivered', denied: '❌ Denied' }[o.status] || esc(o.status)) + '</b>') + '</div>').join('') : '<p class="sub">No payments yet.</p>') + '</div>', [['‹ Back', 'btn ghost', () => setTimeout(devSettings, 40)]]);
    for (const b of document.querySelectorAll('[data-ok],[data-no]')) b.onclick = async () => { try { await call('payDecide', { tok: A.tok(), order: b.dataset.ok || b.dataset.no, ok: !!b.dataset.ok }); A.toast(b.dataset.ok ? 'Approved. Their coins go out now.' : 'Marked as not received.'); setTimeout(inbox, 300); } catch (e) { A.toast(esc(e.message)); } };
  }
  // the owner's phone hears about new payments
  let seen = null;
  async function watch() {
    if (!A || !A.owner() || document.hidden) return;
    try { const j = await call('payInbox', { tok: A.tok() }); const ids = j.orders.filter(o => o.status === 'waiting' || o.status === 'paid' || o.status === 'delivered').map(o => o.id + o.status);
      if (seen) { const fresh = j.orders.filter(o => !seen.has(o.id + o.status) && (o.status === 'waiting' || o.status === 'paid' || o.status === 'delivered'));
        if (fresh.length) { A.sfx('coin'); try { navigator.vibrate && navigator.vibrate([60, 60, 120]); } catch (e) {} const o = fresh[0]; A.toast('💰 ' + (o.status === 'waiting' ? 'Someone says they paid ' : 'Payment received: ') + money(o.usd) + ' (' + esc(o.method) + ')' + (fresh.length > 1 ? ' and ' + (fresh.length - 1) + ' more' : ''), 6000); } }
      seen = new Set(ids); } catch (e) {}
  }
  setInterval(watch, 30000); setTimeout(watch, 5000);
  root.PAY = { attach(a) { A = a; }, shop, bagShop, devSettings, inbox, checkAll };
})(window);
