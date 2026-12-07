/* Fight stats from what you wear. Every piece of clothing and jewelry gives 🛡️ Armor (you take less), 💥 Power (you hit harder)
   and ⚡ Stamina (you swing and dodge longer), by how high-end it is. Cheap stuff gives nothing. Suspicious Bags gear gives the most.
   Your level adds to all three. Your stats count toward your crew's strength. */
(function (root) {
  'use strict';
  const CATS = { outfit: [0.6, 0.15, 0.25], shoes: [0.15, 0.35, 0.5], hat: [0.6, 0.1, 0.3], glasses: [0.4, 0.3, 0.3], eyeItem: [0.4, 0.3, 0.3], necklace: [0.15, 0.7, 0.15], earrings: [0.2, 0.6, 0.2], wrist: [0.15, 0.65, 0.2], pierce: [0.3, 0.5, 0.2], face: [0.3, 0.5, 0.2] };
  const NAMES = [['a', '🛡️', 'Armor'], ['p', '💥', 'Power'], ['s', '⚡', 'Stamina']];
  let PRICE = null; // the game's own price list (coins, or minus the number of bags)
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
  // how many stat points a piece is worth: nothing under 1,000 coins, then more for every step up; bags gear is the top
  function points(p) { if (!p) return 0; if (p < 0) return Math.min(30, 12 + 4 * -p); if (p < 1000) return 0; if (p < 5000) return 2; if (p < 20000) return 4; if (p < 60000) return 6; if (p < 150000) return 8; if (p < 400000) return 10; return 12; }
  function of(cat, v) { const W = CATS[cat]; if (!W || v === undefined || v === null || v === '' || v === 'none' || !PRICE) return { a: 0, p: 0, s: 0 }; let p = 0; try { p = PRICE(cat, v); } catch (e) {} const n = points(p); if (!n) return { a: 0, p: 0, s: 0 };
    const h = hash(cat + ':' + v), j = [((h % 7) - 3) * 0.04, (((h >> 3) % 7) - 3) * 0.04, 0], w = W.map((x, i) => Math.max(0.05, x + j[i] - (i === 2 ? j[0] + j[1] : 0))), t = w[0] + w[1] + w[2], o = { a: Math.round(n * w[0] / t), p: Math.round(n * w[1] / t), s: 0 }; o.s = Math.max(0, n - o.a - o.p); return o; }
  // the whole outfit plus your level: every level adds to all three
  function total(look, level) { const o = { a: 0, p: 0, s: 0 }; let L = look; if (typeof L === 'string') try { L = JSON.parse(L); } catch (e) { L = {}; } L = L || {};
    for (const k of Object.keys(CATS)) { const g = of(k, L[k]); o.a += g.a; o.p += g.p; o.s += g.s; } const lv = Math.max(1, +level || +(L.lv) || 1), b = Math.floor((lv - 1) / 2); o.a += b; o.p += b; o.s += b; o.lv = lv; o.pw = o.a + o.p + o.s;
    // what it does for your body: more health from armor, a bigger stamina bar, a little faster on your feet; bags (top tier) pieces also give your crew a boost
    o.hp = 100 + Math.min(150, Math.round(o.a * 2.5)); o.st = 100 + Math.min(150, Math.round(o.s * 2.5)); o.spd = 1 + Math.min(0.3, o.s * 0.006 + o.p * 0.002); o.top = 0; if (PRICE) for (const k of Object.keys(CATS)) { try { if (L[k] && PRICE(k, L[k]) < 0) o.top++; } catch (e) {} } o.crew = o.top * 25; o.pw += o.crew; return o; }
  const none = g => !g.a && !g.p && !g.s;
  // the little badge on a shop tile
  function badge(cat, v) { if (!CATS[cat]) return ''; const g = of(cat, v); let top = false; try { top = PRICE && PRICE(cat, v) < 0; } catch (e) {} return '<span class="gsBadge" style="position:absolute;left:3px;top:3px;font:800 9px system-ui;background:rgba(0,0,0,.72);color:' + (none(g) ? '#9ca3af' : '#fde68a') + ';border-radius:6px;padding:1px 4px;pointer-events:none;line-height:1.3">' + (none(g) ? 'no stats' : (g.a ? '🛡️' + g.a + ' ' : '') + (g.p ? '💥' + g.p + ' ' : '') + (g.s ? '⚡' + g.s : '') + (top ? ' 👑' : '')) + '</span>'; }
  const line = o => NAMES.map(([k, ic, n]) => '<span title="' + n + '">' + ic + ' <b>' + (o[k] || 0) + '</b></span>').join(' ');
  const body = o => '❤️ <b>' + o.hp + '</b> ⚡ <b>' + o.st + '</b> 👟 <b>+' + Math.round((o.spd - 1) * 100) + '%</b>' + (o.crew ? ' 👑 crew <b>+' + o.crew + '</b>' : '');
  // what fights use: damage you deal goes up with Power, damage you take goes down with Armor, Stamina makes swings cheaper
  const dealMul = o => 1 + Math.min(1.2, (o.p || 0) * 0.025), takeMul = o => 1 - Math.min(0.55, (o.a || 0) * 0.018), staMul = o => 1 - Math.min(0.5, (o.s || 0) * 0.02);
  root.GEARSTAT = { body, CATS, NAMES, setPrice(f) { PRICE = f; }, of, total, badge, line, none, dealMul, takeMul, staMul };
})(window);
