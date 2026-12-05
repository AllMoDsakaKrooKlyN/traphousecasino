/* Top tier (Suspicious Bag) and bootleg-man stuff for the table: felts, things on the table, gadgets, card decks, songs and game gear.
   40 bag-only of each in the shop; the bootleg man has 100 of each of his own (50 for coins, 50 for bags). */
(function (root) {
  'use strict';
  const BG = root.BAGS, BL = root.BOOTLEG, G3x = root.G3; if (!BG || !BL || !G3x) return;
  const LX = BG.LUXE, lx = i => LX[((i % LX.length) + LX.length) % LX.length];
  const bag = (cat, id, i) => BG.add(cat, id, BG.tier(i));
  const { sphere, cylinder, box, torus, lathe } = G3x;

  // ---------- table felts: the table itself gets a gold or platinum rail, some get stones all the way around ----------
  const FS = [['goldleaf', 'Gold leaf border'], ['diamond', 'Diamond dust'], ['croc', 'Croc skin'], ['mink', 'Mink'], ['monogram', 'Monogram'], ['hundreds', 'Hundreds'], ['marble', 'Marble & gold'], ['velvet', 'Velvet & ice']];
  const FC = [['#0b0b0f', 'black'], ['#5a0b16', 'wine'], ['#0f1d3d', 'navy'], ['#123524', 'money green'], ['#3b1458', 'royal purple'], ['#f2efe8', 'white'], ['#7a5a12', 'gold'], ['#2b2b30', 'charcoal'], ['#7a0012', 'ruby'], ['#06154a', 'sapphire']];
  root.FELT_RIM = { goldleaf: '#ffcc33', diamond: '#e5e4e2', croc: '#ffcc33', mink: '#f4f6f8', monogram: '#ffcc33', hundreds: '#ffcc33', marble: '#ffcc33', velvet: '#e5e4e2' };
  root.FELT_ICE = { diamond: '#eaf8ff', velvet: '#eaf8ff', goldleaf: '#ffe9a8', monogram: '#ffcc33' };
  root.FELT_STYLE = function (x, w, h, st) {
    const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(st.length * 977 + 13);
    x.save();
    if (st === 'goldleaf') { x.strokeStyle = '#ffcc33'; x.lineWidth = 18; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.46, h * 0.46, 0, 0, 7); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#fff0b0'; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.42, h * 0.42, 0, 0, 7); x.stroke(); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,204,51,' + (0.2 + R() * 0.5) + ')'; x.fillRect(R() * w, R() * h, 6 + R() * 18, 3 + R() * 8); } }
    if (st === 'diamond' || st === 'velvet') { for (let i = 0; i < 900; i++) { const a = R(); x.fillStyle = a < 0.1 ? 'rgba(255,255,255,.95)' : 'rgba(220,240,255,' + (0.2 + a * 0.4) + ')'; const s = a < 0.1 ? 3 : 1.6; x.fillRect(R() * w, R() * h, s, s); } x.strokeStyle = '#eaf8ff'; x.lineWidth = 8; x.setLineDash([6, 4]); x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.45, h * 0.45, 0, 0, 7); x.stroke(); x.setLineDash([]); }
    if (st === 'croc') { x.globalAlpha = 0.45; for (let j = 0; j < 22; j++) for (let i = 0; i < 16; i++) { x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeRect(i * 34 + (j % 2) * 17, j * 24, 30, 20); } x.globalAlpha = 1; x.strokeStyle = '#ffcc33'; x.lineWidth = 10; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.45, h * 0.45, 0, 0, 7); x.stroke(); }
    if (st === 'mink') { for (let i = 0; i < 5000; i++) { x.strokeStyle = 'rgba(255,255,255,' + R() * 0.12 + ')'; x.lineWidth = 1; const px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 3, py + 8); x.stroke(); } }
    if (st === 'monogram') { x.globalAlpha = 0.5; x.fillStyle = '#ffcc33'; x.font = 'bold 26px Georgia, serif'; x.textAlign = 'center'; for (let j = 0; j < 12; j++) for (let i = 0; i < 9; i++) x.fillText((i + j) % 2 ? '♛' : 'TH', i * 60 + (j % 2) * 30, j * 46 + 20); x.globalAlpha = 1; }
    if (st === 'hundreds') { for (let i = 0; i < 26; i++) { x.save(); x.translate(R() * w, R() * h); x.rotate(R() * 6.28); x.fillStyle = '#b8cfa5'; x.fillRect(-60, -26, 120, 52); x.strokeStyle = '#3f6b3a'; x.lineWidth = 3; x.strokeRect(-56, -22, 112, 44); x.fillStyle = '#3f6b3a'; x.font = 'bold 20px Georgia'; x.textAlign = 'center'; x.fillText('100', 0, 8); x.restore(); } }
    if (st === 'marble') { for (let i = 0; i < 40; i++) { x.strokeStyle = i % 4 ? 'rgba(255,255,255,.35)' : 'rgba(255,204,51,.8)'; x.lineWidth = i % 4 ? 2 : 3; x.beginPath(); let px = R() * w, py = R() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (R() - 0.5) * 120; py += (R() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); } }
    x.restore();
  };
  function addFelts(CATF) {
    for (let i = 0; i < 40; i++) { const st = FS[i % 8], c = FC[(Math.floor(i / 8) * 2 + (i % 2)) % 10], id = c[0] + '~' + st[0]; CATF.push([id, st[1] + ', ' + c[1]]); bag('felt', id, i); }
    for (let i = 0; i < 100; i++) { const isBag = i >= 50, c = FC[(i * 7) % 10];
      if (isBag) { const st = FS[(i * 3) % 8], id = c[0] + '~' + st[0] + '~b' + i; CATF.push([id, st[1] + ', ' + c[1] + ' (bootleg)']); BL.add('felt', id); bag('felt', id, i - 50); }
      else { const hex = '#' + [i * 37 % 200 + 20, i * 91 % 200 + 20, i * 53 % 200 + 20].map(v => v.toString(16).padStart(2, '0')).join(''); CATF.push([hex, 'Bootleg felt #' + (i + 1)]); BL.add('felt', hex, 4000 + i * 120); } }
  }

  // ---------- things on the table (top tier): built from real metal and stones ----------
  const DESIGNS = [['champ', 'Champagne on ice (gold foil)'], ['goldbars', 'Stack of gold bars'], ['diamondpile', 'Pile of loose diamonds on velvet'], ['cashstack', 'Hundreds stacked tall (gold clip)'], ['watchbox', 'Watch box (three iced watches)'],
    ['crownpillow', 'Crown on a velvet pillow'], ['trophy', 'Iced-out trophy'], ['cigarset', 'Iced ashtray & cigar'], ['phone', 'Iced-out phone'], ['skull', 'Diamond skull'], ['chalice', 'Jeweled chalice of drank'], ['decanter', 'Crystal decanter & glasses'],
    ['chips', 'Platinum high-roller chips'], ['dice', 'Gold dice, diamond dots'], ['mic', 'Iced-out mic'], ['lighter', 'Iced lighter'], ['caviar', 'Caviar on ice, gold spoon'], ['ring', 'Ring box (huge rock)'], ['scale', 'Gold scale'], ['keys', 'Car keys, diamond fob']];
  const LUXI = {};
  function addItems(CATI, PRICES) {
    for (let i = 0; i < 40; i++) { const d = DESIGNS[i % 20], L = lx(i * 3 + Math.floor(i / 20) * 5), id = 'L:' + d[0] + ':' + ((i * 3 + Math.floor(i / 20) * 5) % LX.length) + ':s' + i; CATI.push([id, L[0] + ' · ' + d[1].toLowerCase()]); bag('items', id, i); }
    for (let i = 0; i < 100; i++) { const isBag = i >= 50;
      if (isBag) { const d = DESIGNS[(i * 7) % 20], li = (i * 11 + 2) % LX.length, id = 'L:' + d[0] + ':' + li + ':b' + i; CATI.push([id, lx(li)[0] + ' · ' + d[1].toLowerCase() + ' (bootleg)']); BL.add('items', id); bag('items', id, i - 50); }
      else { const keys = ['cash', 'chips', 'gold', 'bottleService', 'cognac', 'phone', 'cocktail', 'flask', 'cooler', 'pitcher'], k = keys[i % keys.length], id = 'x:' + k + ':' + (60 + i); CATI.push([id, 'Bootleg ' + (k === 'bottleService' ? 'bottle service' : k) + ' #' + (i + 1)]); BL.add('items', id, 3000 + i * 150); if (PRICES) PRICES[id] = 3000 + i * 150; } }
  }
  function buildLux(W3, kind) {
    const [, d, li] = kind.split(':'), L = lx(+li || 0), m = W3.m, g = W3.group(), K = g.kids;
    const metal = W3.mat(L[1], { toon: 2, spec: 3.3, shin: 230, outline: 0.006 }), stone = W3.mat(L[2], { toon: 2, spec: 3.9, shin: 320, outline: 0 }), dark = W3.mat('#0b0b0f', { toon: 2, spec: 1.6, shin: 120, outline: 0.006 });
    const velvet = W3.mat('#6a0012', { toon: 2, spec: 0.2, outline: 0.006 }), glass = W3.mat('#e8f4ff', { alpha: 0.35, spec: 2.6, shin: 160, blend: true }), cash = W3.mat('#b8cfa5', { toon: 2, spec: 0.3, outline: 0.004 });
    const N = (mesh, mat, p, r, s) => K.push(W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]));
    const cyl = (mat, p, s, seg) => N(m('cyl' + (seg || 18), cylinder(1, 1, 1, seg || 18)), mat, p, [0, 0, 0], s), bx = (mat, p, s, r) => N(m('box', box(1, 1, 1)), mat, p, r, s), sp = (mat, p, s) => N(m('sph', sphere(14)), mat, p, [0, 0, 0], s);
    const gem = (p, r, mat) => N(m('sph6', sphere(6)), mat || stone, p, [0, 0, 0.78], [r, r, r * 0.8]);
    const ringStones = (cx, cy, cz, rad, n, r, flat) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; gem(flat ? [cx + Math.cos(a) * rad, cy, cz + Math.sin(a) * rad] : [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, cz], r); } };
    switch (d) {
      case 'champ': cyl(metal, [0, 0, 0], [0.16, 0.2, 0.16], 24); ringStones(0, 0.2, 0, 0.16, 18, 0.012, 1); for (let i = 0; i < 9; i++) gem([Math.cos(i) * 0.09, 0.19, Math.sin(i * 1.7) * 0.09], 0.025, W3.mat('#e8f4ff', { alpha: 0.7, blend: true, spec: 3 }));
        N(m('champB', lathe([[0.0001, 0], [0.06, 0], [0.062, 0.22], [0.03, 0.3], [0.022, 0.38], [0.0001, 0.39]], 18)), dark, [0.02, 0.06, 0], [0.18, 0, 0.1]); N(m('champF', lathe([[0.025, 0.27], [0.032, 0.3], [0.024, 0.4], [0.0001, 0.41]], 14)), metal, [0.02, 0.06, 0], [0.18, 0, 0.1]); bx(metal, [0.042, 0.16, 0.058], [0.08, 0.07, 0.004], [0.18, 0, 0.1]); break;
      case 'goldbars': { const bar = (x, y, z, r) => { N(m('bar', lathe([[0.0001, 0], [0.06, 0], [0.05, 0.045], [0.0001, 0.045]], 4)), metal, [x, y, z], [0, 0.785 + r, 0], [1.4, 1, 0.75]); }; [[-0.12, 0, 0], [0, 0, 0], [0.12, 0, 0], [-0.06, 0.045, 0], [0.06, 0.045, 0], [0, 0.09, 0]].forEach(([x, y, z], i) => bar(x, y, z, i * 0.03)); gem([0, 0.15, 0], 0.03); break; }
      case 'diamondpile': bx(velvet, [0, 0.01, 0], [0.42, 0.02, 0.3]); bx(metal, [0, 0.012, 0.15], [0.43, 0.024, 0.012]); bx(metal, [0, 0.012, -0.15], [0.43, 0.024, 0.012]); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i) * 0.016; gem([Math.cos(a) * r, 0.03 + (0.1 - r) * 0.5, Math.sin(a) * r * 0.8], 0.016 + (i % 4) * 0.003); } break;
      case 'cashstack': for (let s = 0; s < 3; s++) { const x = (s - 1) * 0.13, hgt = 0.12 + s * 0.06; bx(cash, [x, hgt / 2, 0], [0.11, hgt, 0.05]); bx(metal, [x, hgt / 2, 0], [0.114, 0.025, 0.054]); gem([x, hgt / 2, 0.028], 0.009); } break;
      case 'watchbox': bx(dark, [0, 0.04, 0], [0.4, 0.08, 0.2]); bx(velvet, [0, 0.081, 0], [0.38, 0.004, 0.18]); bx(dark, [0, 0.16, -0.11], [0.4, 0.16, 0.02], [-0.35, 0, 0]); for (let i = 0; i < 3; i++) { const x = (i - 1) * 0.12; N(m('wbT', torus(1, 0.25, 22, 8)), metal, [x, 0.1, 0], [1.2, 0, 0], [0.04, 0.04, 0.04]); cyl(stone, [x, 0.1, 0.03], [0.03, 0.01, 0.03]); ringStones(x, 0.1 + 0.0, 0.04, 0.034, 12, 0.006); } break;
      case 'crownpillow': bx(velvet, [0, 0.04, 0], [0.32, 0.08, 0.32]); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) sp(metal, [dx * 0.16, 0.06, dz * 0.16], [0.018, 0.018, 0.018]); N(m('crw', cylinder(1, 1, 1, 24, false)), metal, [0, 0.08, 0], [0, 0, 0], [0.11, 0.08, 0.11]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; N(W3.cone(), metal, [Math.sin(a) * 0.11, 0.19, Math.cos(a) * 0.11], [0, 0, 0], [0.02, 0.05, 0.02]); gem([Math.sin(a) * 0.112, 0.12, Math.cos(a) * 0.112], 0.014); } gem([0, 0.23, 0], 0.025); break;
      case 'trophy': N(m('trph', lathe([[0.0001, 0], [0.09, 0], [0.09, 0.03], [0.03, 0.05], [0.025, 0.16], [0.08, 0.2], [0.1, 0.32], [0.0001, 0.3]], 24)), metal, [0, 0, 0]); ringStones(0, 0.31, 0, 0.1, 22, 0.009, 1); ringStones(0, 0.015, 0, 0.09, 18, 0.008, 1); for (const s of [-1, 1]) N(m('hndl', torus(1, 0.18, 14, 6, Math.PI)), metal, [s * 0.11, 0.25, 0], [0, 0, s * -1.57], [0.05, 0.05, 0.05]); break;
      case 'cigarset': cyl(metal, [0, 0, 0], [0.13, 0.03, 0.13], 24); cyl(dark, [0, 0.025, 0], [0.11, 0.008, 0.11], 24); ringStones(0, 0.032, 0, 0.12, 20, 0.009, 1); N(m('cyl14', cylinder(1, 1, 1, 14)), W3.mat('#6b3d1f', { toon: 2, outline: 0.004 }), [0.02, 0.05, 0], [0, 0, 1.45], [0.02, 0.2, 0.02]); bx(metal, [-0.06, 0.05, 0], [0.012, 0.042, 0.042], [0, 0, 0]); sp(W3.mat('#ff5a14', { unlit: true }), [-0.18, 0.05, 0.0], [0.018, 0.018, 0.018]); break;
      case 'phone': bx(metal, [0, 0.008, 0], [0.11, 0.016, 0.22]); bx(dark, [0, 0.017, 0], [0.1, 0.002, 0.2]); for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) gem([-0.04 + i * 0.027, 0.019, -0.09 + j * 0.026], 0.008); break;
      case 'skull': sp(stone, [0, 0.1, 0], [0.1, 0.095, 0.11]); bx(stone, [0, 0.03, 0.04], [0.11, 0.05, 0.07]); for (const s of [-1, 1]) sp(dark, [s * 0.038, 0.1, 0.085], [0.025, 0.028, 0.02]); for (let i = 0; i < 60; i++) { const a = i * 2.4, y = 0.04 + (i / 60) * 0.15; gem([Math.cos(a) * 0.1 * Math.sin(y * 18), y, Math.sin(a) * 0.105 * Math.sin(y * 18)], 0.008); } break;
      case 'chalice': N(m('chal', lathe([[0.0001, 0], [0.08, 0], [0.07, 0.02], [0.018, 0.05], [0.015, 0.16], [0.07, 0.2], [0.085, 0.32], [0.08, 0.32], [0.0001, 0.29]], 24)), metal, [0, 0, 0]); cyl(W3.mat('#6b21a8', { spec: 1.5 }), [0, 0.28, 0], [0.075, 0.03, 0.075]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; gem([Math.cos(a) * 0.075, 0.25, Math.sin(a) * 0.075], 0.016); } ringStones(0, 0.02, 0, 0.075, 14, 0.008, 1); break;
      case 'decanter': N(m('dec', lathe([[0.0001, 0], [0.09, 0], [0.1, 0.1], [0.06, 0.2], [0.025, 0.24], [0.03, 0.3], [0.0001, 0.3]], 8)), glass, [0, 0, 0]); cyl(W3.mat('#8a4a12', { alpha: 0.85, blend: true, spec: 2 }), [0, 0.01, 0], [0.085, 0.12, 0.085], 8); sp(metal, [0, 0.33, 0], [0.04, 0.05, 0.04]); gem([0, 0.33, 0.035], 0.012); for (const s of [-1, 1]) { N(m('glss', lathe([[0.0001, 0], [0.045, 0], [0.05, 0.08], [0.0001, 0.08]], 8)), glass, [s * 0.16, 0, 0.05]); ringStones(s * 0.16, 0.08, 0.05, 0.05, 10, 0.006, 1); } break;
      case 'chips': for (let s = 0; s < 4; s++) for (let k = 0; k < 6 + s * 2; k++) { const x = (s - 1.5) * 0.09; cyl(k % 2 ? metal : stone, [x, k * 0.014, 0], [0.04, 0.012, 0.04], 20); } break;
      case 'dice': for (const s of [-1, 1]) { const g2 = W3.group([s * 0.07, 0.045, 0], [0.3 * s, 0.6, 0.2]); g2.kids.push(W3.node(m('box', box(1, 1, 1)), metal, [0, 0, 0], [0, 0, 0], [0.09, 0.09, 0.09])); for (const [x, y] of [[-0.022, 0.022], [0, 0], [0.022, -0.022]]) g2.kids.push(W3.node(m('sph6', sphere(6)), stone, [x, y, 0.046], [0, 0, 0], [0.01, 0.01, 0.006])); K.push(g2); } break;
      case 'mic': cyl(metal, [0, 0, 0], [0.08, 0.015, 0.08], 20); cyl(metal, [0, 0.015, 0], [0.012, 0.2, 0.012], 12); cyl(metal, [0, 0.215, 0], [0.03, 0.12, 0.03], 18); sp(stone, [0, 0.36, 0], [0.05, 0.06, 0.05]); for (let i = 0; i < 40; i++) { const a = i * 2.4, y = 0.22 + (i / 40) * 0.11; gem([Math.cos(a) * 0.032, y, Math.sin(a) * 0.032], 0.007); } break;
      case 'lighter': bx(metal, [0, 0.06, 0], [0.07, 0.12, 0.035]); bx(metal, [0, 0.135, -0.005], [0.07, 0.03, 0.03], [0.35, 0, 0]); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) gem([-0.022 + i * 0.022, 0.015 + j * 0.022, 0.019], 0.008); sp(W3.mat('#ffb020', { unlit: true }), [0, 0.18, 0], [0.012, 0.03, 0.012]); break;
      case 'caviar': cyl(metal, [0, 0, 0], [0.16, 0.03, 0.16], 24); for (let i = 0; i < 14; i++) gem([Math.cos(i) * 0.11, 0.035, Math.sin(i * 1.3) * 0.11], 0.025, W3.mat('#e8f4ff', { alpha: 0.7, blend: true, spec: 3 })); cyl(metal, [0, 0.03, 0], [0.07, 0.04, 0.07], 24); cyl(W3.mat('#111', { spec: 1.6 }), [0, 0.07, 0], [0.065, 0.004, 0.065], 24); bx(metal, [0.12, 0.05, 0], [0.16, 0.008, 0.02], [0, 0.4, 0.15]); break;
      case 'ring': bx(velvet, [0, 0.04, 0], [0.12, 0.08, 0.12]); bx(velvet, [0, 0.11, -0.05], [0.12, 0.08, 0.02], [-0.4, 0, 0]); N(m('rng', torus(1, 0.18, 22, 8)), metal, [0, 0.11, 0], [0, 0, 0], [0.035, 0.035, 0.035]); gem([0, 0.155, 0], 0.03); ringStones(0, 0.155, 0, 0.032, 10, 0.008, 1); break;
      case 'scale': bx(metal, [0, 0.01, 0], [0.24, 0.02, 0.1]); cyl(metal, [0, 0.02, 0], [0.012, 0.22, 0.012], 10); bx(metal, [0, 0.24, 0], [0.3, 0.012, 0.012]); for (const s of [-1, 1]) { cyl(metal, [s * 0.14, 0.12, 0], [0.07, 0.008, 0.07], 20); ringStones(s * 0.14, 0.13, 0, 0.065, 12, 0.007, 1); } gem([0, 0.26, 0], 0.02); break;
      case 'keys': N(m('kr', torus(1, 0.12, 22, 8)), metal, [0, 0.01, 0], [1.57, 0, 0], [0.05, 0.05, 0.05]); bx(dark, [0.09, 0.012, 0.02], [0.1, 0.02, 0.05], [0, 0.4, 0]); for (let i = 0; i < 12; i++) gem([0.06 + (i % 4) * 0.02, 0.025, -0.0 + Math.floor(i / 4) * 0.016], 0.007); bx(metal, [-0.08, 0.008, 0], [0.12, 0.01, 0.02], [0, -0.3, 0]); break;
    }
    return g;
  }
  const WP = root.WORLD && root.WORLD.World && root.WORLD.World.prototype; if (WP) { const o = WP.buildItem; WP.buildItem = function (kind) { return /^L:/.test(String(kind)) ? buildLux(this, kind) : o.call(this, kind); }; }

  // ---------- gadgets ----------
  const GD = [['diamondrain', 'Diamond rain', '💎', 'rain'], ['goldconfetti', 'Gold confetti cannon', '✨', 'burst'], ['makeitrain', 'Make it rain (hundreds)', '💵', 'rain'], ['aceshower', 'Champagne shower', '🍾', 'squirt'], ['crowndrop', 'Crown ’em', '👑', 'float'],
    ['goldbar', 'Toss a gold bar', '🥇', 'throw'], ['rolex', 'Flash the wrist', '⌚', 'pop'], ['ringflash', 'Flash the rock', '💍', 'pop'], ['jet', 'Private jet flyover', '🛩️', 'fly'], ['yacht', 'Yacht horn', '🛥️', 'shake'],
    ['lambo', 'Supercar burnout', '🏎️', 'drive'], ['moneygun', 'Money gun', '💸', 'squirt'], ['vault', 'Vault opens', '🏦', 'burst'], ['goldlaser', 'Gold laser', '🟡', 'laser'], ['halo', 'Iced halo', '😇', 'orbit'],
    ['fireworks', 'Gold fireworks', '🎆', 'burst'], ['trophy', 'Hand them a trophy', '🏆', 'throw'], ['bling', 'Bling blinding', '🌟', 'pop'], ['bands', 'Throw bands', '💰', 'throw'], ['tiara', 'Tiara toss', '👸', 'throw']];
  function addGadgets(GA) {
    if (!GA) return; const C = ['#ffcc33', '#eaf8ff', '#ffb3d6', '#7cc8ff', '#c4102b', '#08965a', '#8b46d6', '#e5e4e2'];
    for (let i = 0; i < 40; i++) { const d = GD[i % 20], L = lx(i * 5), id = 'lx_' + d[0] + (i >= 20 ? '2' : ''); GA.push({ id, name: (i >= 20 ? L[0] + ' ' : '') + d[1], icon: d[2], kind: d[3], color: i >= 20 ? L[2] : C[i % 8], price: 0 }); bag('gad', id, i); }
    for (let i = 0; i < 100; i++) { const isBag = i >= 50, d = isBag ? GD[(i * 3) % 20] : GA[(i * 7) % 60], id = 'bl_' + i;
      if (isBag) { const L = lx(i * 7); GA.push({ id, name: L[0] + ' ' + d[1].toLowerCase() + ' (bootleg)', icon: d[2], kind: d[3], color: L[2], price: 0 }); bag('gad', id, i - 50); BL.add('gad', id); }
      else { GA.push({ id, name: 'Bootleg ' + d.name.toLowerCase(), icon: d.icon, kind: d.kind, color: ['#ef4444', '#22c55e', '#3b82f6', '#f59e0b', '#a855f7'][i % 5], price: 0 }); BL.add('gad', id, 2500 + i * 100); } }
  }

  // ---------- card decks ----------
  const DP = ['deco', 'crown', 'diamonds', 'marble', 'scales', 'galaxy', 'honeycomb', 'chevron', 'kente', 'carbon'];
  function addDecks(D) {
    if (!D) return; const mk = (name, pat, L, accFace) => { const id = D.length; D.push({ id, name, price: 0, pat, cols: [L[1] === '#ffcc33' ? '#0b0b0f' : '#0b0b14', L[1], L[2]], accent: L[1], face: accFace || 'gold' }); return id; };
    for (let i = 0; i < 40; i++) { const L = lx(i * 3 + 1), id = mk(L[0] + ' ' + ['Deco', 'Crown', 'Diamonds', 'Marble', 'Scales', 'Galaxy', 'Honeycomb', 'Chevron', 'Kente', 'Carbon'][i % 10], DP[i % 10], L); bag('deck', id, i); }
    for (let i = 0; i < 100; i++) { const isBag = i >= 50;
      if (isBag) { const L = lx(i * 7 + 4), id = mk(L[0] + ' ' + DP[(i * 3) % 10] + ' (bootleg)', DP[(i * 3) % 10], L); BL.add('deck', id); bag('deck', id, i - 50); }
      else { const P = ['diamonds', 'stripes', 'chevron', 'dots', 'honeycomb', 'waves', 'sunburst', 'checker', 'plaid', 'camo'], c = n => '#' + [n * 37 % 220, n * 91 % 220, n * 53 % 220].map(v => (v + 20).toString(16).padStart(2, '0')).join(''), id = D.length;
        D.push({ id, name: 'Bootleg deck #' + (i + 1), price: 0, pat: P[i % 10], cols: [c(i), c(i + 3), c(i + 7)], accent: c(i + 11), face: ['classic', 'bold', 'neon'][i % 3] }); BL.add('deck', id, 2000 + i * 80); } }
  }

  // ---------- songs (all beats, no words) ----------
  function addSongs(M) {
    if (!M || !M.SONGS) return; const S = M.SONGS, ST = M.STYLES;
    const N1 = ['Diamond', 'Platinum', 'Gold Room', 'Bust Down', 'VVS', 'Ice Cold', 'Kingpin', 'Penthouse', 'Big Body', 'Royale', 'Yacht', 'Crown', 'Vault', 'Bands', 'Plug'], N2 = ['Anthem', 'Wave', 'Season', 'Theme', 'Flex', 'Drip', 'Talk', 'Motion', 'Ride', 'Glow'];
    for (let i = 0; i < 40; i++) { const id = S.length; S.push({ id, name: N1[i % 15] + ' ' + N2[(i * 7) % 10], style: ST[i % ST.length], price: 0 }); bag('song', id, i); }
    for (let i = 0; i < 100; i++) { const id = S.length, isBag = i >= 50; S.push({ id, name: (isBag ? N1[(i * 3) % 15] + ' ' + N2[i % 10] : 'Bootleg Tape #' + (i + 1)), style: ST[(i * 5) % ST.length], price: isBag ? 0 : 2500 }); BL.add('song', String(id), isBag ? 0 : 2500 + (i % 10) * 250); if (isBag) bag('song', String(id), i - 50); }
  }

  // ---------- game gear (dice, dominoes, chess, caps, Run the Block pieces & houses, tiles, balls, crates, coins) ----------
  function addGear(GE) {
    if (!GE) return;
    const recolor = (tmpl, L, k) => { const o = {}; let n = 0; const pal = [L[1], L[2], k % 2 ? '#0b0b0f' : L[1]]; for (const key in tmpl) { const v = tmpl[key]; o[key] = typeof v === 'string' && /^#/.test(v) ? pal[n++ % 3] : typeof v === 'string' && /gradient/.test(v) ? 'linear-gradient(135deg,' + L[1] + ',' + L[2] + ')' : v; } o.shine = 1; o.ice = 1; return o; };
    for (const cat of GE.ORDER) { const L0 = GE.G[cat].list, tmpl = L0[L0.length - 1][3], tmpl2 = L0[Math.floor(L0.length / 2)][3];
      for (let i = 0; i < 40; i++) { const L = lx(i * 3 + cat.length), id = 'lx' + i; L0.push([id, L[0] + (i >= 20 ? ' (two-tone)' : ''), 0, recolor(i % 2 ? tmpl : tmpl2, L, i)]); bag(cat, id, i); }
      for (let i = 0; i < 100; i++) { const isBag = i >= 50, id = 'bl' + i, L = lx(i * 7 + cat.length);
        if (isBag) { L0.push([id, L[0] + ' (bootleg)', 0, recolor(i % 2 ? tmpl2 : tmpl, L, i + 1)]); bag(cat, id, i - 50); BL.add(cat, id); }
        else { const src = L0[i % Math.max(1, L0.length - 40 - i)][3], o = {}; for (const k in src) { const v = src[k]; o[k] = typeof v === 'string' && /^#/.test(v) ? '#' + [i * 37 % 200 + 30, (i * 91 + k.length * 40) % 200 + 30, i * 53 % 200 + 30].map(x => x.toString(16).padStart(2, '0')).join('') : v; } L0.push([id, 'Bootleg set #' + (i + 1), 0, o]); BL.add(cat, id, 6000 + i * 300); } } }
  }

  // run once everything above has loaded (this file loads after them)
  try { addFelts(root.WORLD.CAT.felt); } catch (e) { console.log('lux felt', e); }
  try { addItems(root.WORLD.CAT.items, root.ITEM_PRICES); } catch (e) { console.log('lux items', e); }
  try { addGadgets(root.GADGETS && root.GADGETS.GADGETS); } catch (e) { console.log('lux gad', e); }
  try { addDecks(root.DECKS && root.DECKS.DECKS); } catch (e) { console.log('lux deck', e); }
  try { addSongs(root.MUSIC); } catch (e) { console.log('lux song', e); }
  try { addGear(root.GEAR); } catch (e) { console.log('lux gear', e); }
  root.LUXE_ITEMS = { DESIGNS };
})(window);
