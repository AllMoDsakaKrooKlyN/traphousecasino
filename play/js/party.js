/* Grown-folks table stuff: smokes, drinks and the rest. Smoke rises from anything lit, a joint or blunt
   gets passed around (each person takes a hit and blows smoke), and anyone with a bottle can pour a shot
   for someone who has a glass out. Everyone at an online table sees it too. */
(function (root) {
  const { lathe, sphere, cylinder, capsule, torus, box } = G3;
  const W = root.WORLD, World = W.World;

  // ---------- the new things you can put on the table ----------
  const ITEMS = [
    ['ashtray', 'Ashtray + cigarette', 150], ['cigs', 'Pack of cigarettes', 120], ['cigar', 'Cigar', 400], ['joint', 'Joint (pass it!)', 300], ['blunt', 'Blunt (pass it!)', 350],
    ['weed', 'Bag of weed', 250], ['bong', 'Bong', 600], ['hookah', 'Hookah', 900], ['tobacco', 'Rolling tobacco', 150],
    ['beer', 'Beer bottle', 100], ['beercan', 'Beer can', 80], ['forty', '40 oz in a bag', 150], ['whiskey', 'Whiskey bottle', 450], ['vodka', 'Vodka bottle', 400],
    ['tequila', 'Tequila + lime', 450], ['cognac', 'Cognac', 700], ['champagne', 'Champagne on ice', 800],
    ['shot', 'Shot glasses', 120], ['rocks', 'Whiskey glass', 180], ['wineglass', 'Wine glass', 150], ['lighter', 'Lighter', 60]
  ];
  const SMOKES = { ashtray: [0.13, 0.07, 0.0], cigar: [0.16, 0.08, 0], joint: [0.15, 0.07, 0], blunt: [0.16, 0.08, 0], hookah: [0, 0.98, 0], bong: [0.11, 0.42, 0.05] };
  const PASSABLE = { joint: 1, blunt: 1, bong: 1 }, BOTTLES = { whiskey: '#b8732a', vodka: '#e8f2ff', tequila: '#e7c56a', cognac: '#8a3b12', forty: '#d9b25a', champagne: '#f3e7b0', beer: '#d9b25a' }, GLASSES = { shot: 1, rocks: 1, wineglass: 1, redcup: 1 };
  W.CAT.items.push(...ITEMS.map(x => [x[0], x[1]]));


  // ---------- a real cannabis leaf: seven serrated leaflets fanning out from the stem ----------
  const LEAFLETS = [[0, 1], [0.42, 0.86], [-0.42, 0.86], [0.88, 0.62], [-0.88, 0.62], [1.35, 0.34], [-1.35, 0.34]]; // [angle, length]
  function leafletPts(ang, len) { // outline of one leaflet in 2D, base at (0,0), pointing up at angle 0
    const pts = [[0, 0]], n = 11, w = 0.16 * len;
    const side = (sgn) => { const out = []; for (let i = 1; i <= n; i++) { const t = i / (n + 1), y = t * len, ww = w * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 + 0.25 * (1 - t)), tooth = (i % 2 ? 1.25 : 0.85); out.push([sgn * ww * tooth, y]); } return out; };
    const R = side(1), L = side(-1).reverse();
    for (const q of R) pts.push(q); pts.push([0, len]); for (const q of L) pts.push(q);
    const c = Math.cos(ang), s = Math.sin(ang); return pts.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  }
  const leafD = () => LEAFLETS.map(([a, l]) => 'M' + leafletPts(a, l).map(([x, y]) => (50 + x * 84).toFixed(1) + ' ' + (93 - y * 84).toFixed(1)).join('L') + 'Z').join('');
  function leafSvg(px, col) {
    const d = LEAFLETS.map(([a, l]) => 'M' + leafletPts(a, l).map(([x, y]) => (50 + x * 84).toFixed(1) + ' ' + (93 - y * 84).toFixed(1)).join('L') + 'Z').join('');
    return '<svg viewBox="0 0 100 100" style="display:block;margin:auto;width:' + px + 'px;height:' + px + 'px;min-width:' + px + 'px"><path d="' + d + '" fill="' + (col || '#3f9a2f') + '" stroke="#1f5e17" stroke-width="1.2" stroke-linejoin="round"/><path d="M50 93 L50 100" stroke="#1f5e17" stroke-width="3" stroke-linecap="round"/>' +
      LEAFLETS.map(([a, l]) => '<path d="M50 93 L' + (50 + Math.sin(a) * l * 78).toFixed(1) + ' ' + (93 - Math.cos(a) * l * 78).toFixed(1) + '" stroke="#2c7a22" stroke-width="1.2"/>').join('') + '</svg>';
  }
  function leafGeo() { // flat 3D leaf lying on the table (xz plane), one fan per leaflet, both sides
    const P = [], N = [], U = [], I = [];
    for (const [a, l] of LEAFLETS) { const pts = leafletPts(a, l), b = P.length / 3; for (const [x, y] of pts) { P.push(x, 0, -y); N.push(0, 1, 0); U.push(0.5 + x / 2, 0.5 + y / 2); } for (let i = 1; i < pts.length - 1; i++) I.push(b, b + i + 1, b + i); I.push(b, b + 1, b + pts.length - 1); }
    return { P, N, U, I };
  }

  const orig = World.prototype.buildItem;
  World.prototype.buildItem = function (kind) {
    const m = this.m, g = this.group(), k = g.kids, M = (c, o) => this.mat(c, o), n = (...a) => this.node(...a);
    const glassM = M('#e6f3ff', { alpha: 0.32, spec: 2, shin: 140, blend: true }), paper = M('#f4f1ea', { spec: 0.1 }), ember = M('#ff6a1a', { unlit: true, emis: [0.6, 0.2, 0] }), filt = M('#d98a3a', { spec: 0.2 });
    const tray = () => { k.push(n(m('tray', lathe([[0.0001, 0], [0.2, 0], [0.22, 0.05], [0.2, 0.06], [0.15, 0.025], [0.0001, 0.025]], 28)), M('#2a3240', { spec: 1.6, shin: 90 }))); };
    const stick = (len, r, col, tip) => { const s = this.group([0.02, 0.05, 0], [0, 0, Math.PI / 2 - 0.12]); s.name = 'stick'; s.kids.push(n(m('cyl', cylinder(1, 1, 1, 12)), col, [0, -len / 2, 0], [0, 0, 0], [r, len, r])); if (tip) s.kids.push(n(m('cyl', cylinder(1, 1, 1, 12)), tip, [0, -len / 2 - 0.035, 0], [0, 0, 0], [r * 1.02, 0.035, r * 1.02])); s.kids.push(n(m('sph', sphere(10)), ember, [0, len / 2, 0], [0, 0, 0], [r, r * 0.6, r])); k.push(s); return s; };
    const fill = (y, r, h, col) => { const f = n(m('cyl', cylinder(1, 1, 1, 20)), M(col, { alpha: 0.85, blend: true, spec: 1 }), [0, y, 0], [0, 0, 0], [r, 0.001, r]); f.name = 'fill'; f.full = h; f.hidden = true; k.push(f); return f; };
    const bottle = (prof, col, cap, label) => { k.push(n(m('btl_' + prof.join(), lathe(prof, 24)), M(col, { alpha: col === '#e8f2ff' ? 0.45 : 0.9, blend: col === '#e8f2ff', spec: 2, shin: 120 }))); const top = prof[prof.length - 1][1]; k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M(cap, { spec: 1.2 }), [0, top - 0.02, 0], [0, 0, 0], [prof[prof.length - 2][0] * 1.05, 0.06, prof[prof.length - 2][0] * 1.05])); if (label) k.push(n(m('cyl', cylinder(1, 1, 1, 24)), M(label, { spec: 0.3 }), [0, 0.12, 0], [0, 0, 0], [prof[2][0] * 1.01, 0.12, prof[2][0] * 1.01])); };
    switch (kind) {
      case 'ashtray': tray(); stick(0.26, 0.016, paper, filt); break;
      case 'cigar': tray(); stick(0.34, 0.035, M('#6b3d1f', { spec: 0.4 }), M('#c9a227', { spec: 1.4 })); break;
      case 'joint': tray(); { const s = stick(0.28, 0.02, paper); s.kids[0].scl = [0.022, 0.28, 0.016]; } break;
      case 'blunt': tray(); stick(0.32, 0.026, M('#5a3a1e', { spec: 0.5 })); break;
      case 'cigs': k.push(n(m('box', box(1, 1, 1)), M('#c8102e', { spec: 0.5 }), [0, 0.11, 0], [0, 0.3, 0], [0.16, 0.22, 0.08])); k.push(n(m('box', box(1, 1, 1)), M('#f4f4f4', { spec: 0.4 }), [0, 0.2, 0], [0, 0.3, 0], [0.162, 0.05, 0.082])); for (let i = 0; i < 3; i++) k.push(n(m('cyl', cylinder(1, 1, 1, 10)), i ? paper : filt, [-0.03 + i * 0.025, 0.25, 0], [0, 0.3, 0], [0.012, 0.06, 0.012])); k.push(n(m('box', box(1, 1, 1)), M('#1d4ed8', { spec: 1 }), [0.2, 0.06, 0.05], [0, -0.4, 0], [0.05, 0.12, 0.03])); break;
      case 'lighter': k.push(n(m('box', box(1, 1, 1)), M('#f97316', { spec: 1.2 }), [0, 0.07, 0], [0, 0.4, 0], [0.06, 0.14, 0.035])); k.push(n(m('box', box(1, 1, 1)), M('#c0c4cc', { spec: 2 }), [0, 0.155, 0], [0, 0.4, 0], [0.062, 0.03, 0.037])); break;
      case 'weed': k.push(n(m('box', box(1, 1, 1)), M('#e6f7ff', { alpha: 0.35, blend: true, spec: 2 }), [0, 0.05, 0], [0, 0.4, 0], [0.24, 0.1, 0.18])); if (root.WEED && root.WEED.budTex) { const bm = this.mat([1, 1, 1], { tex: root.WEED.budTex(this), cut: 0.4, twoSide: true, spec: 0.3 }); for (let i = 0; i < 3; i++) for (const ry of [0, Math.PI / 2]) k.push(n(m('box', box(1, 1, 1)), bm, [-0.06 + i * 0.06, 0.06, (i % 2) * 0.03], [0, ry + i, 0], [0.1, 0.1, 0.002])); } // real buds in the bag, not green balls k.push(n(m('cyl', cylinder(1, 1, 1, 20)), M('#9aa3ad', { spec: 2, shin: 90 }), [0.22, 0, -0.05], [0, 0, 0], [0.08, 0.1, 0.08])); k.push(n(m('leaf', leafGeo()), M('#3f9a2f', { spec: 0.5, shin: 30, twoSide: true }), [-0.2, 0.012, 0.12], [0, 0.7, 0], [0.16, 1, 0.16])); break;
      case 'tobacco': k.push(n(m('box', box(1, 1, 1)), M('#1f5132', { spec: 0.5 }), [0, 0.04, 0], [0, 0.3, 0], [0.22, 0.08, 0.15])); k.push(n(m('box', box(1, 1, 1)), M('#f5f0e1', { spec: 0.1 }), [0.2, 0.01, 0.05], [0, -0.3, 0], [0.1, 0.02, 0.06])); break;
      case 'bong': k.push(n(m('bong', lathe([[0.0001, 0], [0.13, 0], [0.14, 0.03], [0.13, 0.12], [0.06, 0.2], [0.045, 0.24], [0.045, 0.62], [0.06, 0.66]], 24)), M('#bfe3ff', { alpha: 0.4, blend: true, spec: 2.4, shin: 160 }))); k.push(n(m('sph', sphere(14)), M('#38bdf8', { alpha: 0.55, blend: true }), [0, 0.07, 0], [0, 0, 0], [0.12, 0.06, 0.12])); k.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#bfe3ff', { alpha: 0.5, blend: true }), [0.06, 0.2, 0.03], [0, 0, -0.9], [0.015, 0.2, 0.015])); k.push(n(m('sph', sphere(12)), M('#6b7280', { spec: 1.4 }), [0.12, 0.4, 0.05], [0, 0, 0], [0.035, 0.025, 0.035])); k.push(n(m('leaf', leafGeo()), M('#3f9a2f', { spec: 0.5, shin: 30, twoSide: true }), [-0.22, 0.012, 0.1], [0, -0.5, 0], [0.12, 1, 0.12])); break;
      case 'hookah': k.push(n(m('hookah', lathe([[0.0001, 0], [0.17, 0], [0.2, 0.12], [0.18, 0.25], [0.08, 0.34], [0.03, 0.4]], 28)), M('#7c3aed', { alpha: 0.7, blend: true, spec: 2, shin: 120 }))); k.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#c9a227', { spec: 1.8, shin: 90 }), [0, 0.4, 0], [0, 0, 0], [0.025, 0.5, 0.025])); k.push(n(m('tray2', lathe([[0.0001, 0], [0.13, 0], [0.14, 0.02], [0.0001, 0.02]], 20)), M('#c9a227', { spec: 1.8 }), [0, 0.86, 0])); k.push(n(m('hkbowl', lathe([[0.02, 0], [0.06, 0.03], [0.07, 0.1], [0.0001, 0.1]], 18)), M('#7c2d12', { spec: 0.4 }), [0, 0.88, 0])); k.push(n(m('sph', sphere(10)), ember, [0, 0.99, 0], [0, 0, 0], [0.045, 0.015, 0.045])); k.push(n(m('hose', torus(0.22, 0.016, 28, 8, Math.PI * 1.3)), M('#111827', { spec: 0.6 }), [0.15, 0.32, 0], [Math.PI / 2, 0, 0.4])); break;
      case 'beer': bottle([[0.0001, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.26], [0.045, 0.36], [0.03, 0.46], [0.0001, 0.47]], '#5b3a17', '#d4af37', '#f2e6c9'); break;
      case 'beercan': k.push(n(m('can', lathe([[0.1, 0], [0.12, 0.03], [0.12, 0.32], [0.1, 0.36], [0.0001, 0.36]], 24)), M('#1d4ed8', { spec: 1.6, shin: 90 }))); k.push(n(m('cyl', cylinder(1, 1, 1, 24)), M('#d1d5db', { spec: 1.8 }), [0, 0.33, 0], [0, 0, 0], [0.1, 0.03, 0.1])); break;
      case 'forty': k.push(n(m('bag40', lathe([[0.0001, 0], [0.12, 0], [0.13, 0.05], [0.12, 0.42], [0.1, 0.46], [0.0001, 0.46]], 10)), M('#a47148', { spec: 0.1 }))); k.push(n(m('neck40', lathe([[0.08, 0], [0.05, 0.1], [0.035, 0.2], [0.0001, 0.21]], 18)), M('#5b3a17', { spec: 2 }), [0, 0.44, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M('#d4af37', { spec: 1.5 }), [0, 0.63, 0], [0, 0, 0], [0.04, 0.03, 0.04])); break;
      case 'whiskey': k.push(n(m('box', box(1, 1, 1)), M('#b8732a', { alpha: 0.85, blend: true, spec: 2, shin: 120 }), [0, 0.18, 0], [0, 0.3, 0], [0.18, 0.36, 0.1])); k.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#b8732a', { alpha: 0.85, blend: true }), [0, 0.36, 0], [0, 0, 0], [0.03, 0.1, 0.03])); k.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#111', { spec: 1 }), [0, 0.46, 0], [0, 0, 0], [0.035, 0.05, 0.035])); k.push(n(m('box', box(1, 1, 1)), M('#111', { spec: 0.4 }), [0, 0.18, 0], [0, 0.3, 0], [0.182, 0.12, 0.102])); break;
      case 'vodka': bottle([[0.0001, 0], [0.08, 0], [0.085, 0.03], [0.085, 0.32], [0.04, 0.4], [0.028, 0.5], [0.0001, 0.51]], '#e8f2ff', '#1e3a8a', '#1e3a8a'); break;
      case 'tequila': bottle([[0.0001, 0], [0.09, 0], [0.09, 0.22], [0.05, 0.28], [0.03, 0.38], [0.0001, 0.39]], '#e7c56a', '#111827', null); k.push(n(m('sph', sphere(12)), M('#65a30d', { spec: 0.6 }), [0.2, 0.03, 0.05], [0, 0, 0], [0.05, 0.03, 0.04])); break;
      case 'cognac': bottle([[0.0001, 0], [0.06, 0], [0.13, 0.08], [0.13, 0.2], [0.05, 0.3], [0.03, 0.4], [0.0001, 0.41]], '#8a3b12', '#c9a227', null); break;
      case 'champagne': k.push(n(m('bucket', lathe([[0.0001, 0], [0.15, 0], [0.19, 0.32], [0.18, 0.32], [0.0001, 0.02]], 28)), M('#d1d5db', { spec: 2, shin: 110, twoSide: true }))); k.push(n(m('btlch', lathe([[0.0001, 0], [0.07, 0], [0.07, 0.34], [0.035, 0.46], [0.03, 0.56], [0.0001, 0.57]], 20)), M('#14532d', { spec: 2.2, shin: 130 }), [0, 0.06, 0], [0.18, 0, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#d4af37', { spec: 1.6 }), [0, 0.6, 0.1], [0.18, 0, 0], [0.035, 0.08, 0.035])); break;
      case 'shot': for (const x of [-0.07, 0.07]) { k.push(n(m('shotg', lathe([[0.04, 0], [0.05, 0.11], [0.044, 0.11], [0.034, 0.015], [0.0001, 0.015]], 18)), glassM, [x, 0, 0])); } { const f = fill(0.016, 0.04, 0.085, '#b8732a'); f.pos[0] = -0.07; } break;
      case 'rocks': k.push(n(m('rocksg', lathe([[0.08, 0], [0.085, 0.16], [0.078, 0.16], [0.072, 0.02], [0.0001, 0.02]], 22)), glassM)); for (let i = 0; i < 3; i++) k.push(n(m('box', box(1, 1, 1)), M('#e0f2fe', { alpha: 0.6, blend: true, spec: 2 }), [Math.cos(i * 2) * 0.03, 0.05 + i * 0.02, Math.sin(i * 2) * 0.03], [i, i, 0], [0.045, 0.045, 0.045])); fill(0.022, 0.07, 0.1, '#b8732a'); break;
      case 'wineglass': k.push(n(m('wineg', lathe([[0.07, 0], [0.072, 0.01], [0.012, 0.02], [0.01, 0.17], [0.05, 0.2], [0.075, 0.28], [0.07, 0.36], [0.064, 0.36], [0.068, 0.28], [0.0001, 0.2]], 22)), glassM)); fill(0.21, 0.06, 0.08, '#7f1d1d'); break;
      default: return orig.call(this, kind);
    }
    g.scl = [1.3, 1.3, 1.3];
    return g;
  };

  // ---------- smoke ----------
  let R = null, layer = null, puffs = [], quad = null, smokeTex = null, emitters = [], api = null;
  function smokeCanvas() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(235,235,240,.55)'); g.addColorStop(0.5, 'rgba(220,220,228,.22)'); g.addColorStop(1, 'rgba(210,210,220,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; }
  function puff(pos, vel, size, life, alpha) {
    if (puffs.length > 140) return; const nd = { mesh: quad, mat: { color: [1, 1, 1], tex: smokeTex, unlit: true, blend: true, alpha: 0, twoSide: true }, pos: pos.slice(), rot: [0, 0, 0], scl: [size, size, size], kids: [] };
    layer.kids.push(nd); puffs.push({ nd, vel: vel.slice(), age: 0, life, size, grow: 1.8 + Math.random(), a: alpha || 0.7, spin: Math.random() * 6 });
  }
  function exhale(l, big) {
    const p = mouth(l); if (!p) return; const [fx, fz] = facing(l);
    for (let i = 0; i < (big ? 16 : 9); i++) setTimeout(() => puff([p[0] + fx * 0.05, p[1], p[2] + fz * 0.05], [fx * (0.5 + Math.random() * 0.4) + (Math.random() - 0.5) * 0.15, 0.08 + Math.random() * 0.1, fz * (0.5 + Math.random() * 0.4) + (Math.random() - 0.5) * 0.15], 0.12, 2.4 + Math.random(), 0.8), i * 70);
  }
  function mouth(l) {
    const pl = api.players()[l]; if (!pl || !pl.P) return null; const h = pl.P.parts.head; if (!h || !h.world) return null;
    const w = h.world, off = pl.P.maya ? [0, 0.035, 0.09] : [0, -0.1, 0.3];
    return [w[0] * off[0] + w[4] * off[1] + w[8] * off[2] + w[12], w[1] * off[0] + w[5] * off[1] + w[9] * off[2] + w[13], w[2] * off[0] + w[6] * off[1] + w[10] * off[2] + w[14]];
  }
  function facing(l) { const s = api.SEAT[l]; return [Math.sin(s.ry), Math.cos(s.ry)]; }
  function itemsOf(l) { return api.itemLayer().kids.filter(n => n.seat === l); }
  function itemWorld(it, off) { const c = Math.cos(it.rot[1]), s = Math.sin(it.rot[1]), o = off || [0, 0, 0]; return [it.pos[0] + o[0] * c + o[2] * s, it.pos[1] + o[1], it.pos[2] - o[0] * s + o[2] * c]; }
  // the blunt sits between the holder's fingers (pointing out, the lit end away from the hand); every few seconds they bring it up to their lips, hit it and blow it out
  function handPos(l) { const pl = api.players()[l]; if (!pl || !pl.P || !pl.P.parts) return null; const a = (pl.P.parts.arms || []).find(x => x.s === -1) || (pl.P.parts.arms || [])[0]; const w = a && a.hand && a.hand.world; return w ? [w[12], w[13], w[14]] : null; }
  function holdTick(dt) { if (!carry || carry.moving || carry.holder < 0) return; const l = carry.holder, hp = handPos(l); if (!hp) return; const [fx, fz] = facing(l), n = carry.node;
    carry.ht = (carry.ht == null ? 1.5 + Math.random() * 2 : carry.ht) - dt; carry.hk = Math.max(0, (carry.hk || 0) - dt);
    if (carry.ht <= 0 && l !== 0) { carry.ht = 3.5 + Math.random() * 3; carry.hk = 1.6; setTimeout(() => { if (carry && carry.holder === l) exhale(l, true); }, 1300); }
    const k = carry.hk > 0 ? Math.sin(Math.min(1, (1.6 - carry.hk) / 1.6) * Math.PI) : 0, m = k > 0 ? mouth(l) : null, base = [hp[0] + fx * 0.06, hp[1] + 0.01, hp[2] + fz * 0.06];
    n.pos = m ? [base[0] + (m[0] - base[0]) * k, base[1] + (m[1] - base[1]) * k, base[2] + (m[2] - base[2]) * k] : base; n.rot = [Math.PI / 2 - k * 0.4, api.SEAT[l].ry, 0]; }
  function hitMe() { if (carry && carry.holder === 0) { carry.hk = 1.6; setTimeout(() => exhale(0, true), 1300); } }
  function frame(dt) {
    if (!layer) return; holdTick(dt);
    const cam = R.cam.pos;
    for (const it of api.itemLayer().kids) { const off = SMOKES[it.kind]; if (!off || it.noSmoke) continue; it.smokeT = (it.smokeT || Math.random()) - dt; if (it.smokeT <= 0) { it.smokeT = it.kind === 'hookah' ? 0.5 : it.kind === 'bong' ? 2.5 : 0.28; const p = itemWorld(it, off); puff(p, [(Math.random() - 0.5) * 0.05, 0.22 + Math.random() * 0.08, (Math.random() - 0.5) * 0.05], 0.05, 2.6, 0.55); } }
    if (carry && carry.lit) { carry.smokeT = (carry.smokeT || 0) - dt; if (carry.smokeT <= 0) { carry.smokeT = 0.3; puff(carry.node.pos.map((v, i) => v + (i === 1 ? 0.04 : 0)), [0, 0.22, 0], 0.045, 2.2, 0.5); } }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.age += dt; const k = p.age / p.life;
      if (k >= 1) { layer.kids.splice(layer.kids.indexOf(p.nd), 1); puffs.splice(i, 1); continue; }
      p.vel[1] += dt * 0.04; p.vel[0] *= 1 - dt * 0.6; p.vel[2] *= 1 - dt * 0.6;
      for (let j = 0; j < 3; j++) p.nd.pos[j] += p.vel[j] * dt;
      const s = p.size * (1 + k * p.grow * 3); p.nd.scl = [s, s, s];
      p.nd.mat.alpha = p.a * Math.min(1, k * 6) * (1 - k);
      const dx = cam[0] - p.nd.pos[0], dy = cam[1] - p.nd.pos[1], dz = cam[2] - p.nd.pos[2];
      p.nd.rot = [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), p.spin + p.age * 0.4];
    }
  }

  // ---------- passing the joint / blunt ----------
  let carry = null, passTimer = 0;   // carry: {node, kind, holder, lit}
  function startPass(fromSeat, toSeat) {
    const src = carry || (() => { let it = itemsOf(fromSeat).find(n => PASSABLE[n.kind]); if (!it && fromSeat !== 0) { it = api.W3().buildItem('joint'); it.kind = 'joint'; it.seat = fromSeat; it.pos = restSpot(fromSeat); it.rot = [0, api.SEAT[fromSeat].ry, 0]; api.itemLayer().kids.push(it); } if (!it) return null; const st = it.kids.find(k => k.name === 'stick'); if (st) st.hidden = true; it.noSmoke = true;
      const nd = api.W3().buildItem(it.kind).kids.find(k => k.name === 'stick') || api.W3().buildItem('joint').kids.find(k => k.name === 'stick'); const g = { pos: itemWorld(it, [0.02, 0.06, 0]), rot: [0, it.rot[1], 0], scl: [1, 1, 1], kids: [nd] }; nd.pos = [0, 0, 0]; layer.kids.push(g);
      return (carry = { node: g, kind: it.kind, holder: fromSeat, lit: true, home: it }); })();
    if (!src) return false;
    carry.moving = true; const a = carry.node.pos.slice(), b = handPos(toSeat) || restSpot(toSeat), m = mouth(toSeat) || b;
    api.tween(900, k => { const e = k * k * (3 - 2 * k); for (let j = 0; j < 3; j++) carry.node.pos[j] = a[j] + (b[j] - a[j]) * e; carry.node.pos[1] += Math.sin(k * Math.PI) * 0.6; carry.node.rot[1] += 0.05; })
      .then(() => { carry.holder = toSeat; api.sfx('click');
        // a hit: up to the lips, then blow it out
        const c0 = carry.node.pos.slice();
        return api.tween(700, k => { for (let j = 0; j < 3; j++) carry.node.pos[j] = c0[j] + (m[j] - c0[j]) * Math.sin(k * Math.PI) * 0.9; }); })
      .then(() => { if (toSeat === 0 && root.WEED && root.WEED.fxHit) root.WEED.fxHit(); setTimeout(() => exhale(toSeat, true), 500); api.bubble(toSeat, ['💨', '😮‍💨', '🔥 That’s that good', '💨 Puff puff…'][Math.floor(Math.random() * 4)], 2200);
        passTimer = 9 + Math.random() * 12; carry.moving = false; carry.ht = 3 + Math.random() * 2; api.paint(); });
    return true;
  }
  // where a player's stuff sits: ON the tabletop in front of them (a little to their right), never past the edge or in their lap, whatever shape the table is
  function restSpot(l) { const s = api.SEAT[l], px = s.pos[0], pz = s.pos[2], d = Math.hypot(px, pz) || 1, dx = -px / d, dz = -pz / d, RX = 4.2, RZ = 2.7, edge = 1 / Math.hypot(dx / RX, dz / RZ), inset = l === 0 ? 0.75 : 0.6;
    const cx = -dx * (edge - inset), cz = -dz * (edge - inset), side = l === 0 ? 1.4 : 0.55; return [cx + dz * side * -1, 1.03, cz - dx * side * -1]; }

  // ---------- pouring a shot ----------
  function glassOf(l) { return itemsOf(l).find(n => GLASSES[n.kind]); }
  function bottleOf(l) { return itemsOf(l).find(n => BOTTLES[n.kind]); }
  function pour(fromSeat, toSeat) {
    const b = bottleOf(fromSeat), gl = glassOf(toSeat); if (!b || !gl) return false;
    let f = gl.kids.find(k => k.name === 'fill');
    if (!f && gl.kind === 'redcup') { f = { mesh: api.W3().m('cyl', cylinder(1, 1, 1, 20)), mat: api.W3().mat('#b8732a', { alpha: 0.85, blend: true }), pos: [0, 0.04, 0], rot: [0, 0, 0], scl: [0.12, 0.001, 0.12], kids: [], name: 'fill', full: 0.25 }; gl.kids.push(f); }
    if (f) f.mat.color = W.hex(BOTTLES[b.kind] === '#e8f2ff' ? '#dbeafe' : BOTTLES[b.kind]);
    const home = b.pos.slice(), homeRot = b.rot.slice(), over = itemWorld(gl, [0.12, 0.42, 0]);
    api.sfx('click');
    api.tween(800, k => { const e = k * k * (3 - 2 * k); for (let j = 0; j < 3; j++) b.pos[j] = home[j] + (over[j] - home[j]) * e; b.pos[1] += Math.sin(k * Math.PI) * 0.3; })
      .then(() => api.tween(1300, k => { b.rot = [homeRot[0], homeRot[1], Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * 2.0 * (k < 0.8 ? 1 : (1 - k) * 5)]; if (f) { f.hidden = false; f.scl = [f.scl[0], Math.max(0.001, f.full * Math.min(1, k * 1.3)), f.scl[2]]; } }))
      .then(() => api.tween(800, k => { const e = k * k * (3 - 2 * k); for (let j = 0; j < 3; j++) b.pos[j] = over[j] + (home[j] - over[j]) * e; b.rot = homeRot.slice(); }))
      .then(() => { api.bubble(toSeat, ['🥃 Cheers!', '🥂 Salud!', '🍻 Bottoms up!', '😵 Whew!'][Math.floor(Math.random() * 4)], 2200);
        // they take it
        setTimeout(() => api.tween(900, k => { if (f) f.scl = [f.scl[0], Math.max(0.001, f.full * (1 - k)), f.scl[2]]; const pl = api.players()[toSeat]; if (pl && pl.P) pl.P.parts.head.rot[0] = -Math.sin(k * Math.PI) * 0.5; }).then(() => { if (f) f.hidden = true; }), 1200); });
    return true;
  }

  // ---------- the buttons in a game ----------
  function paint() {
    if (!api || api.mode() !== 'game') return; let box = document.getElementById('gParty');
    const canPass = carry ? carry.holder === 0 : itemsOf(0).some(n => PASSABLE[n.kind]), canPour = !!bottleOf(0) && [0, 1, 2, 3].some(l => glassOf(l));
    if (!box) { box = document.createElement('div'); box.id = 'gParty'; box.className = 'gadBox panel'; box.style.cssText = 'left:auto;right:12px;bottom:12px'; document.getElementById('game').appendChild(box); }
    box.innerHTML = '<button data-a="voice" title="Voice & video chat">🎙️</button>' + '<button data-a="emote" title="Do something">😈</button>' + '<button data-a="roll" title="Roll up" style="display:flex;flex-direction:column;align-items:center;justify-content:center;font:900 10px system-ui;color:#fff;line-height:1">' + leafSvg(26) + '<span style="margin-top:2px">Roll up</span></button>' + (canPour ? '<button data-a="pour" title="Pour a shot">🥃</button>' : '');
    if (root.VOICE) setTimeout(VOICE.paint, 0);
    for (const b of box.querySelectorAll('[data-a]')) b.onclick = () => { api.sfx('click'); b.dataset.a === 'voice' ? VOICE.menu() : b.dataset.a === 'emote' ? EMOTES.menu() : b.dataset.a === 'roll' ? (root.WEED && root.WEED.rollUp ? root.WEED.rollUp() : askPass()) : b.dataset.a === 'pass' ? askPass() : askPour(); };
  }
  function pick(title, list, go) { const nm = api.names(); api.dialog('<h3>' + title + '</h3>', list.map(l => [api.esc(l === 0 ? 'Me' : nm[l]), 'btn', () => go(l)]).concat([['Cancel', 'btn ghost']])); }
  function askPass() { pick('<span style="display:inline-block;vertical-align:middle">' + leafSvg(26) + '</span> Pass it to…', [1, 2, 3], l => { if (root.WEED && root.WEED.lit && root.WEED.lit() && root.WEED.passTo) { root.WEED.passTo(l); return; } if (startPass(0, l)) api.send('pass:' + l); }); }
  function askPour() { const who = [0, 1, 2, 3].filter(l => glassOf(l)); pick('🥃 Pour a shot for…', who, l => { if (pour(0, l)) api.send('pour:' + l); }); }
  // computer players join in
  function aiTick(dt) {
    if (api.mode() !== 'game') return;
    if (carry && carry.holder !== 0 && !api.online() && !(root.WEED && root.WEED.lit && root.WEED.lit())) { passTimer -= dt; if (passTimer <= 0) { passTimer = 99; const next = [0, 1, 2, 3].filter(x => x !== carry.holder)[Math.floor(Math.random() * 3)]; startPass(carry.holder, next); } }
    if (!carry && !api.online()) { for (let l = 1; l < 4; l++) if (itemsOf(l).some(n => PASSABLE[n.kind]) && Math.random() < dt / 40) { startPass(l, [0, 1, 2, 3].filter(x => x !== l)[Math.floor(Math.random() * 3)]); break; } }
    if (!api.online() && Math.random() < dt / 55) { for (let l = 1; l < 4; l++) if (bottleOf(l)) { const who = [0, 1, 2, 3].filter(x => glassOf(x)); if (who.length) { pour(l, who[Math.floor(Math.random() * who.length)]); break; } } }
    // smokers take a drag now and then
    if (Math.random() < dt / 9) { const l = Math.floor(Math.random() * 4); if (l !== 0 && itemsOf(l).some(n => SMOKES[n.kind] && !PASSABLE[n.kind])) exhale(l, false); }
  }
  // tap your joint / bottle right on the table
  function tap(ev) {
    if (!api || api.mode() !== 'game') return; const cv = ev.currentTarget, r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
    let best = null, bd = 70;
    for (const it of itemsOf(0)) { if (!PASSABLE[it.kind] && !BOTTLES[it.kind]) continue; const q = R.project(itemWorld(it, [0, 0.15, 0])); const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = it; } }
    if (carry && carry.holder === 0) { const q = R.project(carry.node.pos); if (Math.hypot(q[0] - x, q[1] - y) < bd) best = { kind: carry.kind }; }
    if (!best) return; api.sfx('click'); if (PASSABLE[best.kind]) askPass(); else if ([0, 1, 2, 3].some(l => glassOf(l))) askPour(); else api.toast('Somebody needs a glass out to pour them one 🥃', 2500);
  }
  function remote(text, from) { const [a, to] = text.split(':'); if (a.indexOf('emote.') === 0) { if (root.EMOTES) EMOTES.play(from, a.slice(6)); return; } if (a === 'pass') { if (!carry || carry.holder === from) startPass(from, +to); } else if (a === 'pour') pour(from, +to); }

  root.PARTY = {
    register(kind, role) { if (role === 'smoke' || role === 'vape') SMOKES[kind] = [0, 0.12, 0]; if (role === 'pass') PASSABLE[kind] = 1; if (role === 'bottle') BOTTLES[kind] = '#b8732a'; if (role === 'sip') GLASSES[kind] = 1; },
    _carry: () => carry, hitMe, passTo: (a, b) => startPass(a, b), holding: () => carry ? carry.holder : -1, canPass: () => !!api && (carry ? carry.holder === 0 : itemsOf(0).some(n => PASSABLE[n.kind])), askPass: () => askPass(), ITEMS, leafSvg, get leafD() { return leafD(); }, attach(a) { api = a; R = a.R(); const cv = document.getElementById('gl'); if (cv && !cv.__party) { cv.__party = 1; cv.addEventListener('click', tap); } smokeTex = smokeTex || R.texture(smokeCanvas()); quad = quad || R.mesh({ P: [-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U: [0, 1, 1, 1, 1, 0, 0, 0], I: [0, 1, 2, 0, 2, 3] }); },
    reset(scene) { layer = { pos: [0, 0, 0], rot: [0, 0, 0], scl: [1, 1, 1], kids: [] }; scene.kids.push(layer); puffs = []; carry = null; passTimer = 0; setTimeout(paint, 50); },
    api: () => api, spawn(kind, l) { const it = api.W3().buildItem(kind); it.kind = kind; it.seat = l; it.pos = restSpot(l); it.rot = [0, api.SEAT[l].ry + 0.3, 0]; api.itemLayer().kids.push(it); paint(); return it; },
    frame(dt) { try { frame(dt); aiTick(dt); if (root.EMOTES) EMOTES.ai(dt); } catch (e) { console.log('party', e); } }, paint, remote, exhale
  };
})(window);
