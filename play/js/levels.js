/* Levels 1-999 and skills. You earn XP by playing (cards, dice, boards, pool, the hustle). Every level up gives 3 points to put into skills.
   Skills: ⚔️ Attack and 🛡️ Defense decide crew fights for the blocks; ❤️ Heart and 🧠 Street smarts count in every fight too.
   💰 Hustle pays more when you collect from the hustle. 🧠 Street smarts also cuts fines and bail. */
(function (root) {
  'use strict';
  let A = null;
  const MAX = 999, PER = 3;
  const SK = [['a', '⚔️', 'Attack', 'Your crew hits harder when it tries to take a block.'], ['d', '🛡️', 'Defense', 'Your crew holds its blocks better when somebody tries them.'], ['h', '❤️', 'Heart', 'Counts in every crew fight, attacking or defending.'], ['u', '💰', 'Hustle', '+1% more every time you collect from the hustle (up to +50%).'], ['s', '🧠', 'Street smarts', 'Cuts fines and bail by 1% a point (up to 40%), and counts a little in fights.']];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const need = L => 40 + 12 * L; // XP to go from level L to L+1
  function st() { const S = A.state(); S.lv = S.lv || { xp: 0, l: 1, a: 0, d: 0, h: 0, u: 0, s: 0 }; return S.lv; }
  const spent = v => v.a + v.d + v.h + v.u + v.s, free = v => Math.max(0, PER * (v.l - 1) - spent(v));
  function xp(n) { if (!A || !(n > 0)) return; const v = st(); if (v.l >= MAX) return; v.xp += Math.round(n); let up = 0;
    while (v.l < MAX && v.xp >= need(v.l)) { v.xp -= need(v.l); v.l++; up++; } if (v.l >= MAX) v.xp = 0; A.save(); paint();
    if (up) { try { A.sfx('win'); } catch (e) {} A.toast('⭐ Level ' + v.l + '! You got ' + (PER * up) + ' skill points. Tap ⭐ at the top to use them.'); push(); } }
  function bonus(k) { const v = st(); return k === 'u' ? Math.min(0.5, v.u * 0.01) : k === 's' ? Math.min(0.4, v.s * 0.01) : 0; }
  let pushT = 0; function push() { clearTimeout(pushT); pushT = setTimeout(async () => { const v = st(); try { await A.call('stPut', { pid: A.pid(), l: v.l, st: { a: v.a, d: v.d, h: v.h, u: v.u, s: v.s } }); } catch (e) {} }, 1500); }
  function paint() { if (!A) return; let b = document.getElementById('hLvl'); if (!b) { const bag = document.getElementById('hCoinsBag'); if (!bag) return; b = document.createElement('div'); b.id = 'hLvl'; b.className = 'coins'; b.title = 'Your level and skills'; b.style.cssText = 'position:relative;cursor:pointer;margin-left:8px;font-weight:900;color:#ffe08a;white-space:nowrap;padding-left:10px;padding-right:10px'; b.onclick = e => { e.stopPropagation(); open(); }; bag.after(b); } const v = st(), f = free(v); b.innerHTML = '⭐ ' + v.l + (f ? '<i style="position:absolute;top:-3px;right:-3px;width:11px;height:11px;border-radius:50%;background:#ef4444;box-shadow:0 0 0 2px #000"></i>' : ''); }
  function open() { if (!A) return; A.sfx('click'); const v = st(), f = free(v), pct = v.l >= MAX ? 100 : Math.floor(v.xp / need(v.l) * 100);
    const row = ([k, ic, n, d]) => '<div style="display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.06);border-radius:12px;padding:7px 10px"><div style="font-size:24px">' + ic + '</div><div style="flex:1;min-width:0"><b>' + n + ' <span style="color:#ffcc33">' + v[k] + '</span></b><div style="font-size:11.5px;opacity:.8">' + d + '</div></div>' + (f ? '<button class="btn green" data-sk="' + k + '" style="width:auto;padding:6px 12px;font-size:16px">+1</button>' : '') + '</div>';
    A.dialog('<h3>⭐ Level ' + v.l + (v.l >= MAX ? ' (max)' : '') + '</h3><div style="height:12px;border-radius:8px;background:#222;overflow:hidden;margin:4px 0"><div style="height:100%;width:' + pct + '%;background:linear-gradient(90deg,#f59e0b,#fde047)"></div></div><p class="sub" style="margin:0 0 8px">' + (v.l >= MAX ? 'You maxed out.' : v.xp + ' / ' + need(v.l) + ' XP to level ' + (v.l + 1) + ' · win games to level up') + '</p>' +
      '<div style="font-weight:800;margin-bottom:6px">' + (f ? '🎯 ' + f + ' point' + (f > 1 ? 's' : '') + ' to put in' : 'Every level gives you ' + PER + ' points.') + '</div><div id="skRows" style="display:grid;gap:6px">' + SK.map(row).join('') + '</div>', [['Done', 'btn ghost']]);
    setTimeout(() => document.querySelectorAll('[data-sk]').forEach(b => b.onclick = () => { const v2 = st(); if (!free(v2)) return; v2[b.dataset.sk]++; A.save(); push(); paint(); A.sfx('coin'); open(); }), 30); }
  // the power a player brings to a fight (same math the server uses)
  root.LVL = { attach(a) { A = a; paint(); setTimeout(push, 8000); }, xp, open, paint, bonus, st, free, SK };
})(window);
