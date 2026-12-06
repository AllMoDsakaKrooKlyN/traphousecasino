/* Tournaments (boxing and MMA). The owner sets them up in Developer settings → 🏆 Tournaments: the name, boxing or MMA,
   how many fighters, the prize, when. Players sign up at the Knockout Gym or the Arena. The owner starts it (the bracket is drawn),
   marks who won each fight, and the winner gets paid. Every step goes across the ticker. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const call = async (op, p) => { const u = A.fast(); if (!u) throw new Error('No internet.'); const j = await fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ op }, p || {})) }).then(r => r.json()); if (!j.ok) throw new Error(j.error || 'That didn’t work.'); return j; };
  const KIND = { box: '🥊 Boxing', mma: '🤼 MMA' };
  const inp = 'font:inherit;width:100%;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff';
  function bracket(t) { if (!t.rounds || !t.rounds.length) return '<p class="sub">Signed up (' + (t.ps || []).length + '/' + t.max + '): ' + ((t.ps || []).map(p => esc(p.name)).join(', ') || 'nobody yet') + '</p>';
    return t.rounds.map((r, ri) => '<div style="margin:6px 0"><b style="color:#fde68a">' + (ri === t.rounds.length - 1 && !t.done ? '🔔 ' : '') + (r.length === 1 ? 'Final' : 'Round ' + (ri + 1)) + '</b>' + r.map((m, mi) => '<div style="display:flex;align-items:center;gap:6px;margin:3px 0;padding:5px 8px;border-radius:9px;background:rgba(255,255,255,.06)">' +
      [m[0], m[1]].map(f => f ? '<span style="flex:1;' + (m[2] === f.pid ? 'color:#86efac;font-weight:900' : m[2] ? 'opacity:.5;text-decoration:line-through' : '') + '">' + esc(f.name) + '</span>' : '<span style="flex:1;opacity:.5">(bye)</span>').join('<span style="opacity:.6">vs</span>') +
      (A.owner && A.owner() && !m[2] && m[0] && m[1] && ri === t.rounds.length - 1 ? '<button class="btn green" data-w="' + t.id + '|' + mi + '|' + m[0].pid + '" style="padding:4px 8px;font-size:12px;width:auto">' + esc(m[0].name) + ' won</button><button class="btn green" data-w="' + t.id + '|' + mi + '|' + m[1].pid + '" style="padding:4px 8px;font-size:12px;width:auto">' + esc(m[1].name) + ' won</button>' : '') + '</div>').join('') + '</div>').join('') + (t.winner ? '<p style="font-weight:900;color:#facc15">🏆 Winner: ' + esc(t.winner.name) + '</p>' : ''); }
  function card(t, me) { const inIt = (t.ps || []).some(p => p.pid === me), owner = A.owner && A.owner();
    return '<div style="text-align:left;border:1px solid rgba(250,204,21,.4);border-radius:14px;padding:10px;margin:8px 0;background:rgba(0,0,0,.25)"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b style="font-size:16px">' + esc(t.name) + '</b><span style="font-size:12px;opacity:.85">' + KIND[t.kind] + ' · ' + t.max + ' fighters' + (t.prize ? ' · 🪙' + t.prize.toLocaleString() : '') + (t.when ? ' · ' + esc(t.when) : '') + '</span></div>' + bracket(t) +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + (!t.started ? (inIt ? '<button class="btn ghost" data-l="' + t.id + '" style="width:auto;padding:6px 12px">Drop out</button>' : '<button class="btn green" data-j="' + t.id + '" style="width:auto;padding:6px 12px">✍️ Sign up</button>') : '') +
      (owner && !t.started ? '<button class="btn" data-s="' + t.id + '" style="width:auto;padding:6px 12px">🔔 Start it</button>' : '') + (owner ? '<button class="btn red" data-d="' + t.id + '" style="width:auto;padding:6px 12px">🗑️ Delete</button>' : '') + '</div></div>'; }
  function wire(el, redraw) { const go = async (fn, ok) => { try { await fn(); if (ok) A.toast(ok); } catch (e) { A.toast(esc(e.message)); } redraw(); };
    el.querySelectorAll('[data-j]').forEach(b => b.onclick = () => go(() => call('tourJoin', { id: b.dataset.j, pid: A.pid(), name: A.name() }), '✍️ You’re signed up. Be at the Knockout Gym when it starts.'));
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => go(() => call('tourLeave', { id: b.dataset.l, pid: A.pid() })));
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => go(() => call('tourSet', { tok: A.tok(), act: 'start', id: b.dataset.s }), '🔔 Started. The bracket is up.'));
    el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => go(() => call('tourSet', { tok: A.tok(), act: 'del', id: b.dataset.d })));
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const [id, m, w] = b.dataset.w.split('|'); go(() => call('tourSet', { tok: A.tok(), act: 'win', id, m, w })); }); }
  // players: the list, sign up, the brackets
  async function open() { let j; try { j = await call('tourGet'); } catch (e) { A.toast(esc(e.message)); return; } const L = j.list || [];
    A.dialog('<h3>🏆 Tournaments</h3>' + (L.length ? '<div id="trList" style="max-height:56vh;overflow:auto">' + L.slice().reverse().map(t => card(t, A.pid())).join('') + '</div>' : '<p class="sub">No tournaments right now. Watch the ticker: the owner announces them.</p>'), [['Close', 'btn ghost']]);
    const el = document.getElementById('trList'); if (el) wire(el, () => setTimeout(open, 80)); }
  // the owner's tab inside Developer settings
  async function admin(box) { let j = { list: [] }; try { j = await call('tourGet'); } catch (e) {}
    box.innerHTML = '<h4 style="margin:6px 0">🏆 New tournament</h4><input id="tnName" placeholder="Name (Fight Night, Uptown Brawl…)" style="' + inp + '">' +
      '<div style="display:flex;gap:6px;margin-top:6px"><select id="tnKind" style="' + inp + '"><option value="box">🥊 Boxing</option><option value="mma">🤼 MMA</option></select><select id="tnMax" style="' + inp + '">' + [2, 4, 8, 16, 32, 64].map(n => '<option' + (n === 8 ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<div style="display:flex;gap:6px;margin-top:6px"><input id="tnPrize" inputmode="numeric" placeholder="Prize coins (0 = none)" style="' + inp + '"><input id="tnWhen" placeholder="When (Sat 9pm)" style="' + inp + '"></div>' +
      '<button class="btn green" id="tnGo" style="margin-top:8px">📣 Announce it</button><h4 style="margin:12px 0 4px">Running</h4><div id="tnList">' + ((j.list || []).slice().reverse().map(t => card(t, A.pid())).join('') || '<p class="sub">None yet.</p>') + '</div>';
    box.querySelector('#tnGo').onclick = async () => { const v = id => (box.querySelector('#' + id) || {}).value || ''; try { await call('tourSet', { tok: A.tok(), act: 'new', name: v('tnName'), kind: v('tnKind'), max: v('tnMax'), prize: v('tnPrize'), when: v('tnWhen') }); A.toast('📣 Announced on the ticker.'); } catch (e) { A.toast(esc(e.message)); } admin(box); };
    wire(box.querySelector('#tnList'), () => admin(box)); }
  root.TOURS = { attach(a) { A = a; }, open, admin };
})(window);
