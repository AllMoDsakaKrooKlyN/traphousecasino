/* 300 exclusives: you can't buy them anywhere. They only come from the owner (👑 menu, mail) and from updates
   (come back within 5 minutes after an update and you get one). Each one is in a finish nothing in the shops has. */
(function (root) {
  'use strict';
  const BL = root.BOOTLEG, BG = root.BAGS, AN = root.ANIME, WR = root.WARDROBE, C = root.CARS; if (!BL || !BG) return;
  const P = [['Black diamond', '#1a1c24', '#2b2b30'], ['Rose gold & pink diamond', '#e8a88b', '#ffb6d9'], ['Platinum & emerald', '#e5e4e2', '#2ecc71'], ['24k gold & ruby', '#ffcc33', '#e0115f'],
    ['White gold & sapphire', '#f4f6f8', '#1f5fff'], ['Gunmetal & canary diamond', '#4a5058', '#ffe14a'], ['Chrome & opal', '#dfe6ee', '#c6f7ff'], ['Purple gold & amethyst', '#b48cd6', '#9b5cff'],
    ['Ice-blue gold & aquamarine', '#9fd8f2', '#7fffd4'], ['Blood gold & black diamond', '#a83232', '#16161a']];
  const EX = { list: [], set: new Set() }, add = (cat, id, name) => { BL.add(cat, id, 999999999); EX.list.push([cat, id, name]); EX.set.add(cat + ':' + id); };
  EX.is = (cat, id) => EX.set.has(cat + ':' + String(id)) || (EX.isGear ? EX.isGear(cat, id) : false);
  const names = (BG.LUXE || []).map(l => l[0]).sort((a, b) => b.length - a.length), strip = n => { for (const x of names) if (n.indexOf(x) === 0) return n.slice(x.length).trim(); return n; };
  // the jewelry and wear (same shapes as the top tier, in a finish only these have)
  const WEAR = [['hat', AN && AN.HATS], ['earrings', AN && AN.EARRINGS], ['necklace', AN && AN.NECKLACES], ['wrist', WR && WR.WRIST], ['glasses', AN && AN.GLASSES], ['face', WR && WR.FACE]];
  for (const [cat, L] of WEAR) { if (!L) continue; const src = L.filter(e => BG.cost(cat, e[0])); if (!src.length) continue;
    for (let i = 0; i < 30; i++) { const e = src[(i * 7) % src.length], f = P[i % P.length], id = 'x' + cat.slice(0, 2) + i, nm = '🏆 ' + f[0] + ' ' + strip(e[1]).replace(/^./, c => c.toLowerCase());
      const n = e.slice(); n[0] = id; n[1] = nm; if (cat !== 'hat') n[3] = f[1]; n[4] = f[2]; n[5] = 0; n[6] = Object.assign({}, e[6] || {}, { metal: f[1], ice: f[2] }); L.push(n); add(cat, id, nm); } }
  // the car: paint, rims, underglow and plates
  if (C) for (const cat of ['c_paint', 'c_rims', 'c_glow', 'c_plate']) { const G = C.G[cat]; if (!G) continue; const src = G.list.filter(x => BG.cost(cat, x[0])); if (!src.length) continue;
    for (let i = 0; i < 30; i++) { const s = src[(i * 7) % src.length], f = P[i % P.length], id = 'x' + i, nm = '🏆 ' + f[0] + ' ' + strip(s[1]).replace(/^./, c => c.toLowerCase());
      const o = Object.assign({}, s[3], { lux: [f[0], f[1], f[2]] }); if (cat === 'c_rims') { o.c = f[1]; o.f = 'lux'; } else if (cat !== 'c_plate') o.c = cat === 'c_glow' ? f[2] : f[1];
      if (cat === 'c_paint') { o.fin = 'lux'; o.c = f[1]; } G.list.push([id, nm, 0, o]); add(cat, id, nm); } }
  // the boss's set: 300 more that only ever come from the owner himself (his drops and gifts), in finishes of their own
  const P2 = [['Blue diamond', '#9fb8ff', '#3d7bff'], ['Champagne & cognac diamond', '#f3d9a4', '#c47a2c'], ['Black gold & white diamond', '#232323', '#f4fbff'], ['Mint gold & green diamond', '#bdf2d0', '#18c964'],
    ['Copper & fire opal', '#c46a3a', '#ff6a1f'], ['Smoke chrome & grey diamond', '#8a9099', '#cfd6de'], ['Lavender gold & pink sapphire', '#d8c2f0', '#ff5fa8'], ['Matte gold & onyx', '#c9a23a', '#0e0e10'],
    ['Titanium & tanzanite', '#b9bec6', '#5a4fcf'], ['Sunset gold & padparadscha', '#ffb347', '#ff7f6e']];
  const OG = { list: [], set: new Set() }, addG = (cat, id, name) => { BL.add(cat, id, 999999999); OG.list.push([cat, id, name]); OG.set.add(cat + ':' + id); };
  for (const [cat, L] of WEAR) { if (!L) continue; const src = L.filter(e => BG.cost(cat, e[0]) && !EX.is(cat, e[0])); if (!src.length) continue;
    for (let i = 0; i < 30; i++) { const e = src[(i * 11 + 3) % src.length], f = P2[i % P2.length], id = 'o' + cat.slice(0, 2) + i, nm = '🎖️ ' + f[0] + ' ' + strip(e[1]).replace(/^./, c => c.toLowerCase());
      const n = e.slice(); n[0] = id; n[1] = nm; if (cat !== 'hat') n[3] = f[1]; n[4] = f[2]; n[5] = 0; n[6] = Object.assign({}, e[6] || {}, { metal: f[1], ice: f[2] }); L.push(n); addG(cat, id, nm); } }
  if (C) for (const cat of ['c_paint', 'c_rims', 'c_glow', 'c_plate']) { const G = C.G[cat]; if (!G) continue; const src = G.list.filter(x => BG.cost(cat, x[0]) && !EX.is(cat, x[0])); if (!src.length) continue;
    for (let i = 0; i < 30; i++) { const s = src[(i * 11 + 3) % src.length], f = P2[i % P2.length], id = 'o' + i, nm = '🎖️ ' + f[0] + ' ' + strip(s[1]).replace(/^./, c => c.toLowerCase());
      const o = Object.assign({}, s[3], { lux: [f[0], f[1], f[2]] }); if (cat === 'c_rims') { o.c = f[1]; o.f = 'lux'; } else if (cat !== 'c_plate') o.c = cat === 'c_glow' ? f[2] : f[1];
      if (cat === 'c_paint') { o.fin = 'lux'; o.c = f[1]; } G.list.push([id, nm, 0, o]); addG(cat, id, nm); } }
  EX.isGear = (cat, id) => OG.set.has(cat + ':' + String(id)); EX.gearList = OG.list;
  EX.giveGear = (S) => { const left = OG.list.filter(([c, v]) => !S.own[c + ':' + v]); if (!left.length) return ''; const g = left[Math.floor(Math.random() * left.length)]; S.own[g[0] + ':' + g[1]] = 1; return g[2]; };
  // hand one out (not one they already have)
  EX.give = (S) => { const left = EX.list.filter(([c, v]) => !S.own[c + ':' + v]); if (!left.length) return ''; const g = left[Math.floor(Math.random() * left.length)]; S.own[g[0] + ':' + g[1]] = 1; return g[2]; };
  root.EXCLUSIVE = EX;
})(window);
