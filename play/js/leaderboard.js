/* Leaderboard: its own screen. Every game has a board (most wins, all time or this week), plus money, status and crews.
   Your numbers ride up to the server every so often (only small numbers; the screen itself lives on the phone).
   Not on any button yet: LB.open() shows it. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const L = { cat: 'games', game: 'whist', board: 'coins', week: false, pushAt: 0, cache: {} };
  const WK = () => Math.floor((Date.now() - 345600000) / 6048e5); // weeks start Monday (server uses the same count)
  const n = v => Math.round(+v || 0).toLocaleString();
  const EXTRA = [['bowl', '🎳 Bowling'], ['golf', '⛳ Hood Golf'], ['pool', '🎱 Pool'], ['drag', '🏁 Drag strip'], ['horses', '🏇 Horse races'], ['dogs', '🐕 Dog races']];
  function games() { const out = [['whist', '🂡 Bid Whist'], ['spades', '♠ Spades']]; const T = root.TABLEGAMES; if (T && T.GAMES) for (const g of T.GAMES) out.push([g.id, (g.icon ? g.icon + ' ' : '') + g.name]); return out.concat(EXTRA); }

  // what each board shows: key on the server, how to show the number, and whether it has a weekly version
  const BOARDS = {
    money: [['coins', '💰 Richest', v => '🪙' + n(v), 'won', 'Most won this week'], ['won', '📈 Most won ever', v => '🪙' + n(v)]],
    status: [['lvl', '⭐ Highest level', v => 'Level ' + Math.floor(v / 1e9)], ['wins', '🏆 Most wins', v => n(v) + ' W', 'wins', 'Most wins this week'], ['streak', '🔥 Best win streak', v => n(v) + ' in a row'], ['bostons', '💥 Most Bostons', v => n(v)]]
  };

  // ---------- keeping track (PROFILE.rec calls this after every game) ----------
  function rec(game, r, net) { if (!A) return; const S = A.state(), w = WK();
    if (!S.wk || S.wk.id !== w) S.wk = { id: w, g: {}, won: 0, wins: 0 };
    S.strk = S.strk || { c: 0, b: 0 };
    if (r === 'w') { S.wk.g[game] = (S.wk.g[game] || 0) + 1; S.wk.wins++; S.strk.c++; if (S.strk.c > S.strk.b) S.strk.b = S.strk.c; } else if (r === 'l') S.strk.c = 0;
    if (net > 0) S.wk.won += Math.round(net); }
  function mine() { const S = A.state(), s = {}, st = S.stats || {}, lv = (root.LVL && root.LVL.st()) || { l: 1, xp: 0 }, w = WK();
    if (!A.isOwner()) s.coins = S.coins || 0; s.won = (S.life && S.life.won) || 0;
    s.lvl = (lv.l || 1) * 1e9 + Math.min(999999999, lv.xp || 0); s.wins = st.wins || 0; s.bostons = st.bostons || 0; s.streak = (S.strk && S.strk.b) || 0;
    for (const k in (S.gst || {})) if (/^[a-z0-9]{1,20}$/.test(k)) s['g:' + k] = S.gst[k][0] || 0;
    if (S.wk && S.wk.id === w) { s['w:won'] = S.wk.won; s['w:wins'] = S.wk.wins; for (const k in S.wk.g) if (/^[a-z0-9]{1,20}$/.test(k)) s['w:g:' + k] = S.wk.g[k]; }
    return s; }
  async function push(force) { if (!A || (!force && Date.now() - L.pushAt < 10 * 60000)) return; L.pushAt = Date.now();
    const t = {}; for (const g of games()) t['g:' + g[0]] = g[1]; for (const c in BOARDS) for (const b of BOARDS[c]) t[b[0]] = b[1].replace(/^\S+ /, ''); t.won = 'most-won'; t.wins = 'most-wins'; t.coins = 'richest';
    try { await A.call('lbPut', { pid: A.pid(), name: A.name(), tok: A.tok() || '', s: JSON.stringify(mine()), t: JSON.stringify(t) }); } catch (e) {} }

  // ---------- the ticker: news crawls across the top of everybody's screen ----------
  const TK = { q: [], on: false, seen: null };
  function news(list) { if (!A || !Array.isArray(list)) return; const S = A.state(); if (!TK.seen) TK.seen = new Set(S.lbSeen || []);
    for (const x of list) { if (!x || !x.id || TK.seen.has(x.id)) continue; TK.seen.add(x.id); if (Date.now() - (x.at || 0) < 10 * 60000) TK.q.push(String(x.text || '')); }
    S.lbSeen = [...TK.seen].slice(-60); try { A.save(); } catch (e) {} roll(); }
  function ticker(text) { TK.q.push(String(text)); roll(); }
  function roll() { if (TK.on || !TK.q.length) return; TK.on = true; const text = TK.q.shift();
    let bar = document.getElementById('lbTick'); if (!bar) { bar = document.createElement('div'); bar.id = 'lbTick'; bar.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:98;height:calc(env(safe-area-inset-top) + 30px);padding-top:env(safe-area-inset-top);box-sizing:border-box;overflow:hidden;pointer-events:none;background:linear-gradient(90deg,#7f1d1d,#1a1030 18%,#1a1030 82%,#7f1d1d);border-bottom:2px solid #ffcc33;box-shadow:0 3px 14px rgba(0,0,0,.6)'; document.body.appendChild(bar); }
    bar.style.display = ''; bar.innerHTML = '<div style="position:absolute;left:0;top:env(safe-area-inset-top);height:28px;z-index:1;background:#ffcc33;color:#1a1030;font:900 13px system-ui;display:flex;align-items:center;padding:0 10px;letter-spacing:.5px">🏆 LEADERBOARD</div><div id="lbTickT" style="position:absolute;top:env(safe-area-inset-top);height:28px;display:flex;align-items:center;white-space:nowrap;font:900 15px system-ui;color:#ffe08a;text-shadow:0 1px 4px #000;will-change:transform">' + esc(text) + '</div>';
    try { A.sfx('coin'); } catch (e) {}
    const t = bar.querySelector('#lbTickT'), W = innerWidth, w = t.offsetWidth, dur = Math.max(9000, (W + w) / 110 * 1000);
    const an = t.animate([{ transform: 'translateX(' + W + 'px)' }, { transform: 'translateX(' + -w + 'px)' }], { duration: dur, easing: 'linear' });
    an.onfinish = () => { TK.on = false; if (TK.q.length) roll(); else bar.style.display = 'none'; }; }

  // ---------- the screen ----------
  const tab = (on, extra) => 'flex:0 0 auto;border:0;border-radius:30px;padding:8px 14px;font:900 14px system-ui;cursor:pointer;' + (on ? 'background:#ffcc33;color:#1a1030;box-shadow:0 3px 0 #a16207' : 'background:rgba(124,58,237,.55);color:#fff;box-shadow:0 3px 0 #4c1d95') + (extra || '');
  function open() { if (!A) return; let el = document.getElementById('lbScr'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'lbScr';
    el.style.cssText = 'position:fixed;inset:0;z-index:60;background:radial-gradient(ellipse at top,#3b1d6e 0%,#140d22 60%,#0a0612 100%);color:#fff;font-family:system-ui;display:flex;flex-direction:column;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))';
    document.body.appendChild(el); push(true).then(() => { L.cache = {}; draw(); }); draw(); }
  function close() { const el = document.getElementById('lbScr'); if (el) el.remove(); }
  function key() { if (L.cat === 'games') return { k: 'g:' + L.game, w: L.week, fmt: v => n(v) + (v === 1 ? ' win' : ' wins'), title: (games().find(g => g[0] === L.game) || [0, L.game])[1] };
    const b = (BOARDS[L.cat] || []).find(x => x[0] === L.board) || BOARDS[L.cat][0]; if (L.week && b[3]) return { k: b[3], w: true, fmt: b[2] === BOARDS.money[0][2] ? v => '🪙' + n(v) : v => n(v) + ' W', title: b[4] };
    return { k: b[0], w: false, fmt: b[2], title: b[1] }; }
  async function draw() { const el = document.getElementById('lbScr'); if (!el) return;
    const cats = [['games', '🃏 Games'], ['money', '💰 Money'], ['status', '⭐ Status'], ['crews', '👑 Crews']];
    let sub = '';
    if (L.cat === 'games') sub = games().map(g => '<button data-g="' + g[0] + '" style="' + tab(L.game === g[0], ';font-size:13px;padding:7px 12px') + '">' + esc(g[1]) + '</button>').join('');
    else if (BOARDS[L.cat]) { if (!BOARDS[L.cat].find(x => x[0] === L.board)) L.board = BOARDS[L.cat][0][0]; sub = BOARDS[L.cat].map(b => '<button data-b="' + b[0] + '" style="' + tab(L.board === b[0], ';font-size:13px;padding:7px 12px') + '">' + esc(b[1]) + '</button>').join(''); }
    const K = L.cat === 'crews' ? null : key(), canWeek = L.cat === 'games' || (BOARDS[L.cat] && (BOARDS[L.cat].find(x => x[0] === L.board) || [])[3]);
    el.innerHTML = '<div style="display:flex;align-items:center;gap:10px"><button id="lbX" style="background:rgba(0,0,0,.6);border:2px solid #ffcc33;border-radius:30px;color:#ffcc33;padding:7px 14px;font:900 15px system-ui;cursor:pointer">‹ Back</button>' +
      '<div style="flex:1;text-align:center;font:900 24px system-ui;color:#ffcc33;text-shadow:0 2px 10px #000,0 0 18px rgba(255,204,51,.45);letter-spacing:1px">🏆 LEADERBOARD</div>' +
      (canWeek ? '<div style="display:flex;background:rgba(0,0,0,.5);border-radius:30px;padding:3px"><button id="lbAll" style="' + tab(!L.week, ';padding:6px 11px;font-size:12px;box-shadow:none') + '">All time</button><button id="lbWk" style="' + tab(L.week, ';padding:6px 11px;font-size:12px;box-shadow:none') + '">This week</button></div>' : '<div style="width:150px"></div>') + '</div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin:8px 0 6px">' + cats.map(c => '<button data-c="' + c[0] + '" style="' + tab(L.cat === c[0]) + '">' + c[1] + '</button>').join('') + '</div>' +
      (sub ? '<div style="display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:4px 2px 8px">' + sub + '</div>' : '') +
      '<div id="lbBody" style="flex:1;overflow-y:auto;scrollbar-width:none;border-radius:16px;background:rgba(0,0,0,.35);border:1px solid rgba(255,204,51,.25);padding:10px"><div style="text-align:center;opacity:.7;padding:30px">Loading…</div></div>';
    el.querySelector('#lbX').onclick = () => { A.sfx('click'); close(); };
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { A.sfx('click'); L.cat = b.dataset.c; draw(); });
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { A.sfx('click'); L.game = b.dataset.g; draw(); });
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { A.sfx('click'); L.board = b.dataset.b; draw(); });
    const wa = el.querySelector('#lbAll'), wk = el.querySelector('#lbWk'); if (wa) wa.onclick = () => { A.sfx('click'); L.week = false; draw(); }; if (wk) wk.onclick = () => { A.sfx('click'); L.week = true; draw(); };
    const g = el.querySelector('[data-g][style*="#ffcc33"]'); if (g) g.scrollIntoView({ inline: 'center', block: 'nearest' });
    if (L.cat === 'crews') return crews();
    const ck = (K.w ? 'w|' : '') + K.k; let j = L.cache[ck];
    if (!j || Date.now() - j.at > 60000) { try { j = await A.call('lbGet', { pid: A.pid(), k: K.k, w: K.w ? 1 : '' }); j.at = Date.now(); L.cache[ck] = j; } catch (e) { j = { ok: false }; } }
    if (key().k !== K.k || key().w !== K.w || L.cat === 'crews') return; // they switched tabs while it loaded
    body(K, j); }

  // the top three stand on a podium; everybody else is a row
  function body(K, j) { const b = document.getElementById('lbBody'); if (!b) return;
    if (!j || !j.ok) { b.innerHTML = '<div style="text-align:center;opacity:.75;padding:30px">Couldn’t reach the leaderboard. Check your internet and try again.</div>'; return; }
    const list = j.list || [], head = '<div style="text-align:center;font:900 17px system-ui;color:#ffe08a;margin-bottom:8px">' + esc(K.title) + (K.w ? ' · this week' : '') + '</div>';
    if (!list.length) { b.innerHTML = head + '<div style="text-align:center;opacity:.75;padding:24px">Nobody on this board yet. Win one and you’re #1.</div>'; return; }
    const MED = [['🥇', '#ffcc33', '#a16207', 118], ['🥈', '#d4d4d8', '#52525b', 96], ['🥉', '#f59e0b', '#7c2d12', 84]], order = [1, 0, 2];
    const pod = '<div style="display:flex;justify-content:center;align-items:flex-end;gap:10px;margin:4px 0 12px">' + order.filter(i => list[i]).map(i => { const x = list[i], m = MED[i];
      return '<div data-p="' + i + '" style="cursor:pointer;width:min(30%,170px);text-align:center"><div style="font-size:30px">' + m[0] + '</div><div style="font:900 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis' + (x.me ? ';color:#c4b5fd' : '') + '">' + esc(x.name) + (x.me ? ' (you)' : '') + '</div><div style="font:800 12.5px system-ui;color:#ffe08a;margin:2px 0 4px">' + esc(K.fmt(x.v)) + '</div>' +
        '<div style="height:' + m[3] * .55 + 'px;border-radius:10px 10px 0 0;background:linear-gradient(180deg,' + m[1] + ',' + m[2] + ');display:flex;align-items:flex-start;justify-content:center;padding-top:6px;font:900 22px system-ui;color:#1a1030;box-shadow:0 0 16px ' + m[1] + '66">' + (i + 1) + '</div></div>'; }).join('') + '</div>';
    const rows = list.slice(3).map((x, k) => '<div data-p="' + (k + 3) + '" style="cursor:pointer;display:flex;align-items:center;gap:10px;padding:8px 10px;margin-bottom:5px;border-radius:12px;background:' + (x.me ? 'rgba(124,58,237,.55);border:1px solid #c4b5fd' : 'rgba(255,255,255,.06)') + '"><div style="width:34px;text-align:center;font:900 16px system-ui;color:#ffcc33">#' + x.r + '</div><div style="flex:1;font:800 15px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(x.name) + (x.me ? ' (you)' : '') + '</div><div style="font:900 15px system-ui;color:#ffe08a">' + esc(K.fmt(x.v)) + '</div></div>').join('');
    const me = list.find(x => x.me) ? '' : '<div style="margin-top:8px;padding:8px 10px;border-radius:12px;background:rgba(124,58,237,.35);border:1px dashed #c4b5fd;text-align:center;font:800 14px system-ui">' + (j.mine ? 'You’re #' + j.mine : 'You’re not on this board yet. Keep playing.') + '</div>';
    b.innerHTML = head + pod + rows + me;
    b.querySelectorAll('[data-p]').forEach(r => r.onclick = () => { const x = list[+r.dataset.p]; if (!x) return; A.sfx('click'); if (x.me) return;
      A.dialog('<h3>' + esc(x.name) + '</h3><p>#' + x.r + ' · ' + esc(K.title) + ': <b>' + esc(K.fmt(x.v)) + '</b></p>', [['➕ Add friend', 'btn green', () => A.friendRequest(x.pid, x.name)], ['OK', 'btn ghost']]); }); }

  // crews: who holds each city right now, and which crews hold the most
  function crews() { const b = document.getElementById('lbBody'); if (!b) return; const C = root.CITY && root.CITY._C, cities = (root.CITY && root.CITY.CITIES) || [], bl = (C && C.blocks) || [];
    const all = [{ name: 'Trap House', k: 4 }].concat(cities.map((c, i) => ({ name: c.name, k: i }))); // the main area is a block too
    const by = {}; all.forEach(c => { const x = bl[c.k]; if (x && x.id) { const o = by[x.id] || (by[x.id] = { tag: x.tag, name: x.name, n: 0, wins: 0, cities: [] }); o.n++; o.wins += x.wins || 0; o.cities.push(c.name); } });
    const R = Object.values(by).sort((a, z) => z.n - a.n || z.wins - a.wins), S = A.state(), myc = S.crew && S.crew.id;
    b.innerHTML = '<div style="text-align:center;font:900 17px system-ui;color:#ffe08a;margin-bottom:8px">👑 Who runs the cities</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px">' + all.map(c => { const x = bl[c.k]; return '<div style="border-radius:12px;padding:8px 10px;background:' + (x && x.id === myc ? 'rgba(124,58,237,.55)' : 'rgba(255,255,255,.07)') + ';border:1px solid rgba(255,204,51,.3)"><div style="font:900 15px system-ui;color:#ffcc33">' + esc(c.name) + '</div><div style="font:700 13px system-ui;margin-top:2px">' + (x && x.id ? '[' + esc(x.tag) + '] ' + esc(x.name) + (x.wins ? '<br><span style="opacity:.75">held off ' + x.wins + '</span>' : '') : '<span style="opacity:.7">Nobody. Go take it.</span>') + '</div></div>'; }).join('') + '</div>' +
      (R.length ? '<div style="font:900 15px system-ui;color:#ffe08a;margin:4px 0 6px;text-align:center">Top crews</div>' + R.map((x, k) => '<div style="display:flex;align-items:center;gap:10px;padding:8px 10px;margin-bottom:5px;border-radius:12px;background:rgba(255,255,255,.06)"><div style="width:34px;text-align:center;font:900 16px system-ui;color:#ffcc33">' + (['🥇', '🥈', '🥉'][k] || '#' + (k + 1)) + '</div><div style="flex:1;font:800 15px system-ui">[' + esc(x.tag) + '] ' + esc(x.name) + '<div style="font:600 12px system-ui;opacity:.75">' + esc(x.cities.join(', ')) + '</div></div><div style="font:900 15px system-ui;color:#ffe08a">' + x.n + (x.n === 1 ? ' city' : ' cities') + '</div></div>').join('') : '<div style="text-align:center;opacity:.75;padding:12px">No crew holds a city yet.</div>'); }

  root.LB = { attach(a) { A = a; setTimeout(() => push(), 20000); setInterval(() => { if (!document.hidden) push(); }, 5 * 60000); }, open, close, push, rec, news, ticker };
})(window);
