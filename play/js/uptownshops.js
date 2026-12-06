/* Uptown's stores. Everything in them is only sold there, only for Suspicious Bags, in finishes nothing else in the game has.
   Frozen Assets Jewelers, Drip Lab Boutique, Sole Kings, Top Shelf Shades & Hats, Uptown Exotic Motors, Exotic Kingdom Pets.
   Once you own something it shows in your closet, garage or pet spot like everything else. */
(function (root) {
  'use strict';
  const BG = root.BAGS, BL = root.BOOTLEG, AN = root.ANIME, WR = root.WARDROBE, C = root.CARS, P = root.PETS; if (!BG || !BL || !AN) return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const UP = { set: new Set(), items: {} }; // items[store] = [[cat, id, name, bags]]
  const reg = (store, cat, id, name, bags) => { BL.add(cat, id, 999999999); BG.add(cat, id, bags); UP.set.add(cat + ':' + id); (UP.items[store] = UP.items[store] || []).push([cat, String(id), name, bags]); };
  UP.is = (cat, id) => UP.set.has(cat + ':' + String(id));
  if (root.EXCLUSIVE) { const o = root.EXCLUSIVE.is; root.EXCLUSIVE.is = (c, i) => o(c, i) || UP.is(c, i); } // the bootleg man never gets his hands on these

  // the Uptown finishes: nothing else in the game is made in these
  const F = [['Cognac diamond & platinum', '#e5e4e2', '#c47a2c'], ['18k yellow gold & VVS', '#f5c542', '#f2fbff'], ['Rhodium & black opal', '#d9dde3', '#2b3a55'], ['Imperial jade & gold', '#c9a227', '#00a36c'],
    ['Red diamond & rose platinum', '#f2b8b0', '#b0001e'], ['Paraiba & white gold', '#f4f6f8', '#28e0d8'], ['Alexandrite & satin gold', '#d8b45a', '#5b8a72'], ['Star sapphire & brushed platinum', '#cfd3d8', '#2a4bd7'],
    ['Fancy yellow diamond & gold', '#ffd23a', '#fff3a0'], ['Midnight gold & blue sapphire', '#8a7a3a', '#1b2f8a']];
  const LUXN = (BG.LUXE || []).map(l => l[0]).concat(['VVS diamond', 'Iced-out white gold']).sort((a, b) => b.length - a.length);
  const strip = n => { n = String(n || ''); for (const x of LUXN) if (n.indexOf(x) === 0) return n.slice(x.length).trim(); return n; };
  const low = s => String(s).replace(/^./, c => c.toLowerCase());
  const srcOf = (cat, L) => (L || []).filter(e => e && BG.cost(cat, e[0]) && !BL.is(cat, e[0]));

  // ---------- 💎 Frozen Assets Jewelers: chains, earrings, watches, grillz, piercings ----------
  const WEAR = { necklace: [AN.NECKLACES, 24, [8, 12, 15, 18, 25]], earrings: [AN.EARRINGS, 16, [5, 7, 9, 12]], wrist: [WR && WR.WRIST, 16, [8, 10, 14, 20]], face: [WR && WR.FACE, 12, [6, 9, 12, 15]], pierce: [AN.PIERCINGS, 8, [3, 5, 8]], glasses: [AN.GLASSES, 18, [4, 6, 8, 10]], hat: [AN.HATS, 18, [4, 6, 8, 10]] };
  const STORE_OF = { necklace: 'jw', earrings: 'jw', wrist: 'jw', face: 'jw', pierce: 'jw', glasses: 'sh', hat: 'sh' };
  for (const cat in WEAR) { const [L, n, cost] = WEAR[cat]; const src = srcOf(cat, L); if (!src.length) continue;
    for (let i = 0; i < n; i++) { const e = src[(i * 7 + 3) % src.length], f = F[i % F.length], id = 'u' + cat.slice(0, 2) + i, nm = f[0] + ' ' + low(strip(e[1]));
      const x = e.slice(); x[0] = id; x[1] = nm; x[5] = 0;
      if (cat === 'pierce') { x[3] = f[2]; x[4] = f[1]; } else if (cat === 'glasses') { x[3] = f[1]; } else if (cat !== 'hat') { x[3] = f[1]; x[4] = f[2]; } else { x[4] = f[2]; }
      x[6] = Object.assign({}, e[6] || {}, { metal: f[1], ice: f[2] }); L.push(x); reg(STORE_OF[cat], cat, id, nm, cost[i % cost.length]); } }

  // ---------- 🧥 Drip Lab Boutique: fabrics nobody else has ----------
  const hx = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };
  const mix = (a, b, t) => { const A0 = hx(a), B0 = hx(b); t = Math.max(0, Math.min(1, t)); return A0.map((v, i) => v + (B0[i] - v) * t); };
  const spark = (X, Y, Z, p) => { const s = Math.sin(X * 12.9898 + Y * 78.233 + Z * 37.719) * 43758.5453; return s - Math.floor(s) < p; };
  const scale = (X, Y, k, seam, s1, s2) => { const a = X * k, b = Y * k * 0.75 + (Math.floor(a) % 2) * 0.5, u = a - Math.floor(a), v = b - Math.floor(b); return u < 0.07 || v < 0.08 ? hx(seam) : mix(s1, s2, u * v * 1.6); };
  const FAB = [
    ['upcamel', 'Camel cashmere', (X, Y) => mix('#caa47c', '#a77d55', (Math.sin(X * 420) * Math.sin(Y * 420) + 1) / 2 * 0.55)],
    ['upfox', 'Silver fox fur', (X, Y) => mix('#f4f4f6', '#8e8e98', (Math.sin(X * 260 + Math.sin(Y * 180) * 3) + 1) / 2 * 0.75)],
    ['upblkcroc', 'Black croc, gold seams', (X, Y) => scale(X, Y, 28, '#c9a227', '#2a2a2c', '#0e0e10')],
    ['upwhtcroc', 'White croc', (X, Y) => scale(X, Y, 28, '#b9b9bd', '#ffffff', '#e6e6e8')],
    ['uprosepy', 'Rose gold python', (X, Y) => { const a = X * 60, b = Y * 60 + (Math.floor(a) % 2) * 0.5; return Math.abs(b - Math.round(b)) < 0.12 || Math.abs(a - Math.round(a)) < 0.1 ? hx('#7d4a3a') : mix('#f2c1ae', '#d99c86', (Math.sin(a) + 1) / 2); }],
    ['upsilk', 'Champagne silk', (X, Y, Z) => mix('#f6e9c8', '#cfae78', (Math.sin(X * 9 + Y * 4 + Z * 7) + 1) / 2)],
    ['upmono', 'Black & gold U monogram', (X, Y) => { const u = (X * 12) % 1, v = (Y * 12) % 1, U = ((Math.abs(u - 0.32) < 0.06 || Math.abs(u - 0.68) < 0.06) && v > 0.25 && v < 0.75) || (v > 0.69 && v < 0.77 && u > 0.3 && u < 0.7); return U ? hx('#d4af37') : hx('#111113'); }],
    ['upcheck', 'Camel house check', (X, Y) => { const u = (X * 9) % 1, v = (Y * 9) % 1; return Math.abs(u - 0.5) < 0.025 || Math.abs(v - 0.5) < 0.025 ? hx('#9b1b1b') : u < 0.09 || v < 0.09 ? hx('#141414') : u > 0.8 || v > 0.8 ? hx('#f4ead8') : hx('#c8a27a'); }],
    ['uppurple', 'Royal purple velvet', (X, Y, Z) => mix('#2a0650', '#7024c0', (Math.sin(X * 20 + Z * 15) + 1) / 2)],
    ['upleomink', 'Leopard mink', (X, Y) => { const a = X * 26, b = Y * 26, u = a - Math.floor(a) - 0.5, v = b - Math.floor(b) - 0.5, d = Math.hypot(u, v * 1.3) + Math.sin(Math.floor(a) * 7 + Math.floor(b) * 3) * 0.05; return d < 0.15 ? hx('#8a5a2a') : d < 0.24 ? hx('#1c120a') : mix('#ecd3a2', '#d4b07a', (Math.sin(X * 300) + 1) / 4); }],
    ['uppave', 'Gold pavé, stones head to toe', (X, Y, Z) => { const a = X * 120, b = Y * 120; return Math.hypot(a - Math.round(a), b - Math.round(b)) < 0.42 ? (spark(X, Y, Z, 0.3) ? [1, 1, 1] : hx('#ffe27a')) : hx('#a8820e'); }],
    ['upnavy', 'Midnight pinstripe wool', (X, Y) => { const u = (X * 40) % 1; return u < 0.05 ? hx('#c9ced6') : mix('#0c1630', '#14204a', (Math.sin(Y * 300) + 1) / 2 * 0.4); }]];
  const FABF = {}; if (WR && WR.addLux) for (const [k, , f] of FAB) { WR.addLux(k, f); FABF[k] = f; }
  const CUTN = c => { const o = (WR && WR.OUTFITS || []).find(x => x[0] === c + '~plain'); return o ? o[1] : c; };
  if (WR && WR.addLux) { const CUTS = ['suit', 'leather', 'hoodie', 'track', 'tech', 'tee'], cost = [6, 8, 10, 12, 15];
    for (let i = 0; i < 30; i++) { const fb = FAB[i % FAB.length], cut = CUTS[(i + Math.floor(i / FAB.length)) % CUTS.length], id = cut + '~' + fb[0], nm = CUTN(cut) + ', ' + low(fb[1]);
      AN.OUTFITS.push([id, nm]); if (WR.OUTFITS && WR.OUTFITS !== AN.OUTFITS) WR.OUTFITS.push([id, nm, 0]); reg('bt', 'outfit', id, nm, cost[i % cost.length]); } }

  // ---------- 👟 Sole Kings: colorways only made for Uptown ----------
  const SSTY = [['hightop', 'Hi-top'], ['cement', 'Cracked-print'], ['patent', 'Patent shine'], ['colorblock', 'Color-block'], ['blacktoe', 'Dark-toe'], ['shatter', 'Shattered'], ['suede', 'Suede'], ['elephant', 'Crackle-print'], ['retro', 'Retro low'], ['gradient', 'Fade']];
  const CW = [['Black Tux', '#0b0b0b', '#d4af37', '#f5f5f5'], ['Champagne', '#f3e5c0', '#c9a227', '#ffffff'], ['Royal Velvet', '#4b1d7a', '#d4af37', '#141414'], ['Money Green', '#0b3d2e', '#d4af37', '#f5f5f5'], ['Cognac', '#8a4b20', '#f3d9a8', '#2a1a10'],
    ['Ice White', '#ffffff', '#9fd8ff', '#e6e6e6'], ['Rose Gold', '#f0b8a8', '#ffffff', '#b76e5a'], ['Midnight', '#0f1d3d', '#c9ced6', '#0b0b0b'], ['Oxblood', '#5a0b16', '#0b0b0b', '#f2e6d0'], ['Platinum', '#e5e4e2', '#7cc8ff', '#ffffff'],
    ['Onyx Gold', '#141414', '#ffcc33', '#141414'], ['Snow Leopard', '#f2f2f2', '#5a5a5a', '#d9d9d9'], ['Burgundy Suede', '#6d1a2b', '#e8d6b8', '#f2efe8'], ['Sapphire', '#1d4fd8', '#e5e4e2', '#ffffff'], ['Canary', '#ffd23a', '#141414', '#ffffff']];
  if (WR && WR.SHOES) for (let i = 0; i < 30; i++) { const cw = CW[i % CW.length], st = SSTY[(i * 3 + Math.floor(i / CW.length)) % SSTY.length], id = 'usk' + i, nm = 'Uptown ' + cw[0] + ' ' + st[1];
    WR.SHOES.push([id, nm, st[0], cw[1], cw[2], cw[3]]); reg('sk', 'shoes', id, nm, [4, 6, 8, 10][i % 4]); }

  // ---------- 🏎️ Uptown Exotic Motors: cars, rims and paint in the Uptown finishes ----------
  if (C && C.G) { const cars = srcOf('c_car', C.G.c_car && C.G.c_car.list);
    for (let i = 0; i < Math.min(18, cars.length); i++) { const s = cars[(i * 5 + 1) % cars.length], f = F[i % F.length], id = 'ux' + i, nm = f[0] + ' ' + strip(s[1]);
      const o = Object.assign({}, s[3], { paint: f[1], lux: [f[0], f[1], f[2]] }); C.G.c_car.list.push([id, nm, 0, o]); reg('mo', 'c_car', id, nm, [20, 25, 30, 40, 50][i % 5]); }
    for (const cat of ['c_rims', 'c_paint']) { const G = C.G[cat]; if (!G) continue; const src = srcOf(cat, G.list); if (!src.length) continue;
      for (let i = 0; i < 12; i++) { const s = src[(i * 7 + 2) % src.length], f = F[i % F.length], id = 'ux' + i, nm = f[0] + ' ' + low(strip(s[1]));
        const o = Object.assign({}, s[3], { lux: [f[0], f[1], f[2]] }); if (cat === 'c_rims') { o.c = f[1]; o.f = 'lux'; } else { o.fin = 'lux'; o.c = f[1]; } G.list.push([id, nm, 0, o]); reg('mo', cat, id, nm, [8, 10, 12, 15][i % 4]); } } }

  // ---------- 🐅 Exotic Kingdom Pets: rare coats, and gear in the Uptown finishes ----------
  const COATS = [['Snow white', '#f4f1ea', '#ffffff'], ['Jet black', '#121212', '#2a2a2a'], ['Golden', '#c9a227', '#f0d27a'], ['Silver blue', '#8a96a8', '#c9d1dc'], ['Chocolate', '#5a3620', '#7a4d30'], ['Champagne', '#e3c9a8', '#f3e2c8']];
  if (P && P.G) { const pets = srcOf('p_pet', P.G.p_pet && P.G.p_pet.list).filter(e => e[3] && e[3].kind === 'dog');
    for (let i = 0; i < Math.min(12, pets.length); i++) { const s = pets[(i * 5 + 2) % pets.length], f = F[i % F.length], co = COATS[i % COATS.length], id = 'up' + i, nm = co[0] + ' ' + String(s[1]).split(' ').slice(1).join(' ').replace(/\(iced collar\)/, '(Uptown collar)');
      const o = Object.assign({}, s[3], { coat: co[1], coat2: co[2], lux: [f[0], f[1], f[2]] }); P.G.p_pet.list.push([id, nm, 0, o]); reg('pe', 'p_pet', id, nm, [10, 12, 15, 20, 25][i % 5]); }
    for (const cat of ['p_collar', 'p_vest']) { const G = P.G[cat]; if (!G) continue; const src = srcOf(cat, G.list); if (!src.length) continue;
      for (let i = 0; i < 8; i++) { const s = src[(i * 7 + 1) % src.length], f = F[i % F.length], id = 'up' + i, nm = f[0] + ' ' + low(strip(s[1]));
        const o = Object.assign({}, s[3], { c: f[1], ice: f[2], lux: 1 }); G.list.push([id, nm, 0, o]); reg('pe', cat, id, nm, [4, 6, 8, 10][i % 4]); } } }

  // ---------- the pictures in the cases ----------
  const PIC = {};
  const canvasPic = (key, draw) => { if (PIC[key]) return PIC[key]; const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'); try { draw(x, 120); } catch (e) {} PIC[key] = c.toDataURL(); return PIC[key]; };
  const EMO = { necklace: '⛓️', earrings: '💎', wrist: '⌚', face: '😁', pierce: '💍', glasses: '🕶️', hat: '🧢', p_pet: '🐕', p_collar: '⛓️', p_vest: '🧥', c_rims: '🛞' };
  function find(cat, id) { const L = cat === 'outfit' ? AN.OUTFITS : cat === 'shoes' ? WR.SHOES : WEAR[cat] ? WEAR[cat][0] : C && C.G[cat] ? C.G[cat].list : P && P.G[cat] ? P.G[cat].list : []; return (L || []).find(e => e[0] === id); }
  function pic(cat, id) { const e = find(cat, id) || [];
    if (cat === 'outfit') { const fk = String(id).split('~')[1], f = FABF[fk]; return '<img src="' + canvasPic('o_' + id, (x, w) => { const im = x.createImageData(w, w); for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) { const c = f ? f(i / w, j / w, 0.3, 0) : [0.5, 0.5, 0.5], k = (j * w + i) * 4; im.data[k] = c[0] * 255; im.data[k + 1] = c[1] * 255; im.data[k + 2] = c[2] * 255; im.data[k + 3] = 255; }
        const t = document.createElement('canvas'); t.width = t.height = w; t.getContext('2d').putImageData(im, 0, 0); x.save(); x.beginPath(); x.moveTo(38, 14); x.lineTo(50, 22); x.lineTo(70, 22); x.lineTo(82, 14); x.lineTo(108, 30); x.lineTo(100, 56); x.lineTo(90, 52); x.lineTo(90, 108); x.lineTo(30, 108); x.lineTo(30, 52); x.lineTo(20, 56); x.lineTo(12, 30); x.closePath();
        x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.fillStyle = '#000'; x.fill(); x.shadowBlur = 0; const pth = new Path2D(); pth.moveTo(38, 14); pth.lineTo(50, 22); pth.lineTo(70, 22); pth.lineTo(82, 14); pth.lineTo(108, 30); pth.lineTo(100, 56); pth.lineTo(90, 52); pth.lineTo(90, 108); pth.lineTo(30, 108); pth.lineTo(30, 52); pth.lineTo(20, 56); pth.lineTo(12, 30); pth.closePath(); x.clip(); x.drawImage(t, 0, 0); x.restore(); x.strokeStyle = 'rgba(245,215,122,.7)'; x.lineWidth = 2; x.stroke(pth); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(60, 22); x.lineTo(60, 108); x.stroke(); }) + '">'; }
    if (cat === 'shoes') return '<img src="' + canvasPic('s_' + id, (x) => { const [c1, c2, c3] = [e[3], e[4], e[5]]; x.translate(0, 18); x.fillStyle = c3; x.beginPath(); x.moveTo(8, 72); x.lineTo(112, 72); x.quadraticCurveTo(116, 86, 104, 88); x.lineTo(14, 88); x.quadraticCurveTo(4, 86, 8, 72); x.fill();
        x.fillStyle = c1; x.beginPath(); x.moveTo(12, 72); x.lineTo(14, 30); x.quadraticCurveTo(16, 18, 30, 18); x.lineTo(46, 18); x.lineTo(58, 44); x.quadraticCurveTo(84, 48, 104, 58); x.quadraticCurveTo(114, 64, 112, 72); x.closePath(); x.fill();
        x.fillStyle = c2; x.beginPath(); x.moveTo(22, 62); x.quadraticCurveTo(60, 36, 96, 58); x.quadraticCurveTo(60, 48, 26, 70); x.closePath(); x.fill(); x.fillRect(14, 22, 10, 30);
        x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(50 + k * 7, 34 + k * 3); x.lineTo(60 + k * 7, 32 + k * 3); x.stroke(); } }) + '">';
    if (cat === 'c_car' || cat === 'c_paint') { const o = e[3] || {}, paint = cat === 'c_car' ? o.paint || '#888' : o.c || '#888', stone = (o.lux && o.lux[2]) || '#fff';
      return '<img src="' + canvasPic('c_' + cat + id, (x) => { const g = x.createLinearGradient(0, 40, 0, 88); g.addColorStop(0, '#fff'); g.addColorStop(0.18, paint); g.addColorStop(1, '#000'); x.fillStyle = g; x.beginPath(); x.moveTo(6, 80); x.lineTo(8, 62); x.quadraticCurveTo(20, 56, 34, 54); x.lineTo(46, 40); x.quadraticCurveTo(60, 34, 80, 38); x.lineTo(96, 54); x.quadraticCurveTo(114, 56, 114, 66); x.lineTo(114, 80); x.closePath(); x.fill();
        x.fillStyle = 'rgba(160,200,255,.6)'; x.beginPath(); x.moveTo(48, 42); x.quadraticCurveTo(60, 37, 78, 40); x.lineTo(90, 53); x.lineTo(40, 53); x.closePath(); x.fill();
        for (const wx of [30, 92]) { x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(wx, 82, 13, 0, 7); x.fill(); x.fillStyle = (o.lux && o.lux[1]) || '#ccc'; x.beginPath(); x.arc(wx, 82, 8, 0, 7); x.fill(); x.fillStyle = stone; x.beginPath(); x.arc(wx, 82, 3, 0, 7); x.fill(); } }) + '">'; }
    const o = e[3] && typeof e[3] === 'object' ? e[3] : null, metal = (e[6] && e[6].metal) || (o && (o.c || (o.lux && o.lux[1]))) || (typeof e[3] === 'string' ? e[3] : '') || '#d4d4d4', ice = (e[6] && e[6].ice) || (o && (o.ice || (o.lux && o.lux[2]))) || (typeof e[4] === 'string' ? e[4] : '') || '#ffffff';
    return '<img src="' + canvasPic('j_' + cat + id, x => jewel(x, cat, e, o, metal, ice)) + '">'; }
  // hand-drawn pictures: polished metal, stones that catch the light
  const shade = (h, k) => { const c = hx(h || '#888'); return 'rgb(' + c.map(v => Math.round(Math.max(0, Math.min(1, k > 1 ? v + (1 - v) * (k - 1) : v * k)) * 255)).join(',') + ')'; };
  function jewel(x, cat, e, o, metal, ice) {
    const met = (x0, y0, x1, y1) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, shade(metal, 1.55)); g.addColorStop(0.45, metal); g.addColorStop(1, shade(metal, 0.45)); return g; };
    const stone = (cx, cy, r) => { const g = x.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, ice); g.addColorStop(1, shade(ice, 0.45)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.9)'; x.beginPath(); x.arc(cx - r * 0.35, cy - r * 0.35, r * 0.22, 0, 7); x.fill(); };
    const glint = (cx, cy, r) => { x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.moveTo(cx, cy - r); x.lineTo(cx, cy + r); x.stroke(); };
    x.lineCap = 'round'; x.lineJoin = 'round';
    if (cat === 'necklace') { for (let i = 0; i <= 22; i++) { const t = i / 22, a = Math.PI * (0.08 + t * 0.84), px = 60 + Math.cos(a) * 46, py = 18 + Math.sin(a) * 52; x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2); x.strokeStyle = met(-6, -4, 6, 4); x.lineWidth = 4; x.beginPath(); x.ellipse(0, 0, 6.5, 4, 0, 0, 7); x.stroke(); x.restore(); }
      x.fillStyle = met(44, 70, 76, 108); x.beginPath(); x.arc(60, 90, 17, 0, 7); x.fill(); for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; stone(60 + Math.cos(a) * 12, 90 + Math.sin(a) * 12, 3.2); } stone(60, 90, 7); glint(78, 76, 5); return; }
    if (cat === 'earrings') { const hoop = /hoop/.test(e[2] || ''); for (const cx of [36, 84]) { if (hoop) { x.strokeStyle = met(cx - 22, 40, cx + 22, 100); x.lineWidth = 7; x.beginPath(); x.arc(cx, 70, 20, 0, 7); x.stroke(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; stone(cx + Math.cos(a) * 20, 70 + Math.sin(a) * 20, 2.6); } }
        else { x.fillStyle = met(cx - 16, 44, cx + 16, 76); x.beginPath(); x.moveTo(cx, 40); x.lineTo(cx + 18, 60); x.lineTo(cx, 80); x.lineTo(cx - 18, 60); x.closePath(); x.fill(); stone(cx, 60, 12); } } glint(98, 40, 6); return; }
    if (cat === 'wrist') { x.fillStyle = met(40, 0, 80, 120); x.fillRect(44, 6, 32, 108); for (let k = 0; k < 9; k++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(44, 10 + k * 12, 32, 1.5); }
      x.fillStyle = met(28, 32, 92, 88); x.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + Math.PI / 8; x.lineTo(60 + Math.cos(a) * 32, 60 + Math.sin(a) * 32); } x.closePath(); x.fill();
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; stone(60 + Math.cos(a) * 25, 60 + Math.sin(a) * 25, 3.4); } x.fillStyle = shade(ice, 0.35); x.beginPath(); x.arc(60, 60, 19, 0, 7); x.fill();
      x.strokeStyle = '#fff'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(60, 60); x.lineTo(60, 46); x.moveTo(60, 60); x.lineTo(70, 64); x.stroke(); glint(88, 34, 6); return; }
    if (cat === 'face') { x.fillStyle = '#5a1f22'; x.beginPath(); x.ellipse(60, 64, 46, 30, 0, 0, 7); x.fill(); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const tx = 26 + k * 12, ty = r ? 66 : 46; x.fillStyle = met(tx, ty, tx + 11, ty + 18); x.beginPath(); x.roundRect ? x.roundRect(tx, ty, 11, 17, 3) : x.rect(tx, ty, 11, 17); x.fill(); stone(tx + 5.5, ty + 8.5, 3); } glint(94, 40, 6); return; }
    if (cat === 'pierce') { x.strokeStyle = met(30, 30, 90, 90); x.lineWidth = 8; x.beginPath(); x.arc(60, 62, 26, 0.5, Math.PI * 2 - 0.5); x.stroke(); stone(60 + 26 * Math.cos(0.25), 62, 9); glint(90, 34, 6); return; }
    if (cat === 'glasses') { const lens = typeof e[4] === 'string' ? e[4] : '#111'; for (const cx of [34, 86]) { x.fillStyle = met(cx - 26, 40, cx + 26, 80); x.beginPath(); x.ellipse(cx, 60, 27, 21, 0, 0, 7); x.fill(); const g = x.createLinearGradient(cx - 20, 42, cx + 20, 78); g.addColorStop(0, shade(lens, 1.6)); g.addColorStop(1, lens); x.fillStyle = g; x.beginPath(); x.ellipse(cx, 60, 21, 16, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(cx - 7, 53, 8, 4, -0.5, 0, 7); x.fill(); }
      x.strokeStyle = met(54, 50, 66, 56); x.lineWidth = 5; x.beginPath(); x.moveTo(58, 54); x.quadraticCurveTo(60, 48, 62, 54); x.stroke(); for (const cx of [14, 106]) stone(cx, 48, 3.2); return; }
    if (cat === 'hat') { const col = typeof e[3] === 'string' ? e[3] : '#111'; if (/crown/.test(e[2] || '')) { x.fillStyle = met(20, 30, 100, 100); x.beginPath(); x.moveTo(18, 96); x.lineTo(18, 46); x.lineTo(38, 66); x.lineTo(60, 34); x.lineTo(82, 66); x.lineTo(102, 46); x.lineTo(102, 96); x.closePath(); x.fill(); for (const [sx, sy] of [[18, 46], [60, 34], [102, 46]]) stone(sx, sy, 6); for (let k = 0; k < 6; k++) stone(28 + k * 13, 84, 4); return; }
      const g = x.createLinearGradient(0, 28, 0, 90); g.addColorStop(0, shade(col, 1.5)); g.addColorStop(1, shade(col, 0.6)); x.fillStyle = g; x.beginPath(); x.moveTo(18, 82); x.quadraticCurveTo(18, 28, 64, 28); x.quadraticCurveTo(102, 30, 104, 82); x.closePath(); x.fill();
      x.fillStyle = shade(col, 0.5); x.beginPath(); x.moveTo(10, 82); x.quadraticCurveTo(60, 74, 114, 86); x.quadraticCurveTo(110, 98, 60, 94); x.quadraticCurveTo(14, 96, 10, 82); x.fill();
      x.fillStyle = met(48, 44, 76, 70); x.beginPath(); x.arc(62, 56, 13, 0, 7); x.fill(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; stone(62 + Math.cos(a) * 9, 56 + Math.sin(a) * 9, 2.4); } stone(62, 56, 4.5); return; }
    if (cat === 'p_pet') { const coat = (o && o.coat) || '#888', coat2 = (o && o.coat2) || coat; const g = x.createLinearGradient(0, 20, 0, 110); g.addColorStop(0, shade(coat2, 1.1)); g.addColorStop(1, shade(coat, 0.7)); x.fillStyle = g;
      x.beginPath(); x.ellipse(60, 92, 34, 24, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(60, 54, 27, 25, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(60, 68, 15, 12, 0, 0, 7); x.fill();
      x.fillStyle = shade(coat, 0.55); x.beginPath(); x.ellipse(36, 34, 9, 16, -0.5, 0, 7); x.fill(); x.beginPath(); x.ellipse(84, 34, 9, 16, 0.5, 0, 7); x.fill();
      x.fillStyle = '#111'; for (const ex of [50, 70]) { x.beginPath(); x.arc(ex, 50, 4, 0, 7); x.fill(); } x.beginPath(); x.ellipse(60, 64, 6, 4, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const ex of [51, 71]) { x.beginPath(); x.arc(ex, 49, 1.3, 0, 7); x.fill(); }
      x.strokeStyle = met(30, 76, 90, 84); x.lineWidth = 6; x.beginPath(); x.ellipse(60, 80, 26, 7, 0, 0, Math.PI); x.stroke(); for (let k = 0; k < 7; k++) stone(38 + k * 7.3, 84 + Math.sin(k / 6 * Math.PI) * 3, 2.4); return; }
    if (cat === 'p_collar') { x.strokeStyle = met(20, 20, 100, 100); x.lineWidth = 10; x.beginPath(); x.ellipse(60, 60, 40, 30, 0, 0, 7); x.stroke(); for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2; stone(60 + Math.cos(a) * 40, 60 + Math.sin(a) * 30, 3); } x.fillStyle = met(52, 86, 68, 106); x.beginPath(); x.arc(60, 98, 9, 0, 7); x.fill(); stone(60, 98, 4); return; }
    if (cat === 'p_vest') { x.fillStyle = met(20, 20, 100, 100); x.beginPath(); x.moveTo(30, 26); x.lineTo(90, 26); x.lineTo(104, 92); x.quadraticCurveTo(60, 104, 16, 92); x.closePath(); x.fill(); for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) stone(30 + k * 12 + (r % 2) * 6, 40 + r * 14, 2.5); return; }
    if (cat === 'c_rims') { x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(60, 60, 52, 0, 7); x.fill(); x.fillStyle = met(20, 20, 100, 100); x.beginPath(); x.arc(60, 60, 38, 0, 7); x.fill(); x.strokeStyle = shade(metal, 0.5); x.lineWidth = 5; for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; x.beginPath(); x.moveTo(60, 60); x.lineTo(60 + Math.cos(a) * 34, 60 + Math.sin(a) * 34); x.stroke(); } for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2; stone(60 + Math.cos(a) * 34, 60 + Math.sin(a) * 34, 2.2); } x.fillStyle = met(50, 50, 70, 70); x.beginPath(); x.arc(60, 60, 10, 0, 7); x.fill(); stone(60, 60, 5); return; }
    stone(60, 60, 30); }

  // ---------- the showroom ----------
  const STORES = { jw: ['💎', 'Frozen Assets Jewelers', 'Big boy ice only. Chains, pieces, watches, grillz.', '#7dd3fc'], bt: ['🧥', 'Drip Lab Boutique', 'Fabrics nobody else on the block can get.', '#f0abfc'], sk: ['👟', 'Sole Kings', 'Colorways made for Uptown and nowhere else.', '#fca5a5'],
    sh: ['🕶️', 'Top Shelf Shades & Hats', 'Frames and lids in the Uptown finishes.', '#fde68a'], mo: ['🏎️', 'Uptown Exotic Motors', 'Whips, rims and paint you can only buy here.', '#93c5fd'], pe: ['🐅', 'Exotic Kingdom Pets', 'Rare coats and gear for your dog.', '#86efac'] };
  const CATN = { necklace: '⛓️ Chains', earrings: '💎 Earrings', wrist: '⌚ Watches', face: '😁 Grillz', pierce: '💍 Piercings', glasses: '🕶️ Shades', hat: '🧢 Hats', outfit: '🧥 Fits', shoes: '👟 Kicks', c_car: '🚘 Cars', c_rims: '🛞 Rims', c_paint: '🎨 Paint', p_pet: '🐕 Dogs', p_collar: '⛓️ Collars', p_vest: '🧥 Coats' };
  const WEARABLE = { necklace: 1, earrings: 1, wrist: 1, face: 1, pierce: 1, glasses: 1, hat: 1, outfit: 1, shoes: 1 };
  const V = { store: '', cat: '' };
  const owns = (cat, id) => { const a = A(); if (!a) return false; const S = a.state(); return a.isOwner() || !!(S.own && S.own[cat + ':' + id]); };
  function open(store) { const a = A(); if (!a || !STORES[store]) return; V.store = store; const cats = [...new Set((UP.items[store] || []).map(x => x[0]))]; V.cat = cats.includes(V.cat) ? V.cat : cats[0]; paint(); a.sfx('click'); }
  function close() { const el = document.getElementById('upShop'); if (el) el.remove(); }
  function paint() { const a = A(); if (!a) return; const S = a.state(), st = STORES[V.store], all = UP.items[V.store] || [], cats = [...new Set(all.map(x => x[0]))], list = all.filter(x => x[0] === V.cat);
    let el = document.getElementById('upShop'); const keep = el ? el.querySelector('#upGrid') : null, sc = keep ? keep.scrollTop : 0; if (!el) { el = document.createElement('div'); el.id = 'upShop'; document.body.appendChild(el); }
    el.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;font-family:system-ui;color:#fff;background:radial-gradient(ellipse at 50% -10%,#3a2a12 0%,#140d08 45%,#050304 100%);padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))';
    el.innerHTML = '<div style="display:flex;align-items:center;gap:10px"><button id="upX" style="background:rgba(0,0,0,.6);border:2px solid #d4af37;border-radius:30px;color:#f5d77a;padding:7px 14px;font:900 15px system-ui;cursor:pointer">‹ Back</button>' +
      '<div style="flex:1;text-align:center"><div style="font:900 24px Georgia,serif;letter-spacing:2px;color:#f5d77a;text-shadow:0 0 14px rgba(212,175,55,.6),0 2px 6px #000">' + st[0] + ' ' + esc(st[1].toUpperCase()) + '</div><div style="font:600 12.5px system-ui;color:#e9dcc0;opacity:.85">' + esc(st[2]) + ' Only here. Only Suspicious Bags.</div></div>' +
      '<div style="background:rgba(0,0,0,.55);border:1px solid #d4af37;border-radius:30px;padding:6px 12px;font:900 14px system-ui">' + (a.isOwner() ? BG.html('∞', 1) : BG.html(S.bags || 0, 1)) + '</div></div>' +
      '<div style="display:flex;gap:8px;justify-content:center;margin:8px 0 6px;flex-wrap:wrap">' + cats.map(c => '<button data-c="' + c + '" style="border:1px solid #d4af37;border-radius:30px;padding:7px 14px;font:900 13px system-ui;cursor:pointer;' + (c === V.cat ? 'background:linear-gradient(180deg,#f5d77a,#b8860b);color:#1a1206' : 'background:rgba(0,0,0,.45);color:#f5d77a') + '">' + esc(CATN[c] || c) + '</button>').join('') + '</div>' +
      '<div id="upGrid" style="flex:1;overflow-y:auto;scrollbar-width:none;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));grid-auto-rows:max-content;gap:12px;padding:6px 2px 10px;align-content:start">' +
      list.map((x, k) => { const own = owns(x[0], x[1]), worn = WEARABLE[x[0]] && S.look && S.look[x[0]] === x[1];
        return '<div style="position:relative;border-radius:14px;padding:10px 10px 9px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 40%,rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.35);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 8px 22px rgba(0,0,0,.55),0 0 0 2px rgba(212,175,55,.35);display:flex;flex-direction:column;align-items:center;gap:6px;overflow:hidden">' +
          '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% -20%,rgba(255,248,220,.35),transparent 60%);pointer-events:none"></div>' +
          '<div style="width:96px;height:96px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#2a2220 0%,#0c0908 75%);border-radius:12px;border:1px solid rgba(212,175,55,.4)"><div style="width:84px;height:84px;display:flex;align-items:center;justify-content:center">' + pic(x[0], x[1]).replace('<img ', '<img style="width:84px;height:84px;object-fit:contain" ') + '</div></div>' +
          '<div style="font:800 12.5px system-ui;text-align:center;line-height:1.25;min-height:32px;color:#fff7e0">' + esc(x[2]) + '</div>' +
          (own ? (WEARABLE[x[0]] ? '<button data-w="' + k + '" style="width:100%;border:0;border-radius:10px;padding:8px;font:900 13px system-ui;cursor:pointer;' + (worn ? 'background:#16a34a;color:#fff">✅ Wearing it' : 'background:#7c3aed;color:#fff">Wear it') + '</button>' : '<div style="width:100%;text-align:center;border-radius:10px;padding:8px;font:900 13px system-ui;background:rgba(22,163,74,.85)">✅ Yours</div>')
            : '<button data-b="' + k + '" style="width:100%;border:0;border-radius:10px;padding:8px;font:900 14px system-ui;cursor:pointer;background:linear-gradient(180deg,#f5d77a,#b8860b);color:#1a1206;box-shadow:0 3px 0 #6b4e0a">' + BG.html(x[3], 1).replace('color:#ffe08a', 'color:#1a1206') + '</button>') + '</div>'; }).join('') + '</div>';
    const g = el.querySelector('#upGrid'); if (g && keep) g.scrollTop = sc;
    el.querySelector('#upX').onclick = () => { a.sfx('click'); close(); };
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { a.sfx('click'); V.cat = b.dataset.c; const gg = el.querySelector('#upGrid'); if (gg) gg.scrollTop = 0; paint(); const g2 = document.querySelector('#upGrid'); if (g2) g2.scrollTop = 0; });
    el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => buy(list[+b.dataset.b]));
    el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => wear(list[+b.dataset.w])); }
  async function buy(x) { const a = A(); if (!a || !x) return; const S = a.state(), n = x[3]; S.bags = S.bags || 0;
    if (!a.isOwner() && S.bags < n) { const i = await a.dialog('<h3>' + BG.html('') + ' Not enough bags</h3><p><b>' + esc(x[2]) + '</b> costs ' + BG.html(n, 1) + '. You have ' + BG.html(S.bags, 1) + '.</p>', [['🛍️ Get bags', 'btn green'], ['‹ Back', 'btn ghost']]); if (i === 0 && a.bagShop) a.bagShop(); return; }
    const i = await a.dialog('<div style="display:flex;justify-content:center;margin-bottom:6px"><div style="width:110px;height:110px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#2a2220,#0c0908);border-radius:14px;border:1px solid #d4af37">' + pic(x[0], x[1]).replace('<img ', '<img style="width:96px;height:96px;object-fit:contain" ') + '</div></div><h3>' + esc(x[2]) + '</h3><p>' + BG.html(n, 1) + ' · Only sold at ' + esc(STORES[V.store][1]) + '.</p>', [['💎 Buy it', 'btn green'], ['‹ Back', 'btn ghost']]);
    if (i !== 0) return; if (!a.isOwner()) S.bags -= n; S.own = S.own || {}; S.own[x[0] + ':' + x[1]] = 1; a.save(); a.paintCoins(); if (a.cloud) a.cloud(); a.sfx('win');
    a.toast('💎 It’s yours. ' + (WEARABLE[x[0]] ? 'Tap Wear it.' : x[0].startsWith('c_') ? 'It’s in your garage.' : 'It’s with your pet stuff.'), 2600); paint(); }
  function wear(x) { const a = A(); if (!a || !x) return; const S = a.state(); S.look = S.look || {}; S.look[x[0]] = x[1]; try { if (AN.fixLook) AN.fixLook(S.look); } catch (e) {} a.save(); try { a.rebuild && a.rebuild(); } catch (e) {} a.sfx('click'); a.toast('🔥 Wearing it.'); paint(); }

  UP.open = open; UP.close = close; UP.STORES = STORES; UP.pic = pic;
  root.UPTOWN = UP;
})(window);
