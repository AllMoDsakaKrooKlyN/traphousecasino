/* 500 grown-folks things for the table: drugs, liquor, smoke gear, party stuff and money.
   Each one is its own shape (a different build, size, count or setup), not the same thing in another color. */
(function (root) {
  const { lathe, sphere, cylinder, torus, box } = G3;
  const W = root.WORLD, World = W.World;
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];

  // ---- builders: (b, v, r) → adds parts. b = helpers, v = variant number, r = random from the variant ----
  const B = {
    shrooms(b, v, r) { const n = 3 + v % 6; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + r(), d = 0.05 + r() * 0.08, h = 0.04 + r() * 0.05, cap = 0.03 + r() * 0.03; b.cyl(Math.cos(a) * d, 0, Math.sin(a) * d, 0.008 + r() * 0.006, h, '#efe6d2'); b.dome(Math.cos(a) * d, h, Math.sin(a) * d, cap, cap * (0.5 + r() * 0.6), pick(r, ['#8b5a2b', '#a0522d', '#6b4226', '#c9a227', '#b5651d'])); } if (v % 3 === 0) b.bag(0.18, 0, 0, 0.12, 0.16); },
    coke(b, v, r) { b.slab(0, 0.005, 0, 0.36, 0.01, 0.26, '#cfd8e3', { spec: 3, shin: 200 }); const n = 1 + v % 5; for (let i = 0; i < n; i++) b.slab(-0.12 + i * 0.06, 0.016, 0, 0.012, 0.008, 0.16 - (v % 3) * 0.03, '#ffffff'); if (v % 2) b.tube(0.12, 0.03, 0.06, 0.012, 0.16, '#3f7f3a', 1.3); else b.slab(0.14, 0.016, -0.07, 0.05, 0.004, 0.012, '#d1d5db', { spec: 2 }); if (v % 4 === 3) b.bag(-0.18, 0, 0.12, 0.07, 0.09); },
    meth(b, v, r) { b.bulbPipe(0, 0.04, 0, 0.07 + (v % 3) * 0.01, 0.22 + (v % 4) * 0.03); for (let i = 0; i < 4 + v % 7; i++) b.gem(0.14 + r() * 0.08, 0.012, -0.06 + r() * 0.12, 0.012 + r() * 0.012, '#dff6ff'); if (v % 2) b.lighter(-0.16, 0, 0.06); },
    acid(b, v, r) { const g = 3 + v % 5; for (let i = 0; i < g; i++) for (let j = 0; j < g; j++) b.slab(-0.12 + i * 0.07, 0.003, -0.12 + j * 0.07, 0.06, 0.003, 0.06, ((i + j + v) % 2) ? '#ffe066' : '#ff5ea8'); if (v % 3 === 1) b.dropper(0.22, 0, 0.05); },
    pills(b, v, r) { const n = 6 + v % 12, shape = v % 4; for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 0.3, z = (r() - 0.5) * 0.22; shape === 0 ? b.pill(x, z, '#f5f5f5') : shape === 1 ? b.capsule(x, z, pick(r, ['#2563eb', '#dc2626', '#16a34a', '#f59e0b'])) : shape === 2 ? b.bar(x, z) : b.heart(x, z, pick(r, ['#f472b6', '#a78bfa', '#22d3ee', '#facc15'])); } if (v % 3 === 0) b.pillBottle(0.2, 0, -0.08, v); },
    molly(b, v, r) { b.bag(0, 0, 0, 0.12, 0.16); for (let i = 0; i < 2 + v % 6; i++) b.capsule(0.15 + r() * 0.1, -0.05 + r() * 0.12, pick(r, ['#fde68a', '#fca5a5', '#bfdbfe'])); },
    lean(b, v, r) { b.cup(0, 0, 0, 0.1 + (v % 3) * 0.01, 0.32, '#f8fafc', '#7c3aed', v % 2 ? 2 : 1); if (v % 3 !== 0) b.syrup(0.22, 0, 0.02, v); for (let i = 0; i < v % 4; i++) b.candy(-0.2 + i * 0.05, 0.02, 0.12, pick(r, ['#ef4444', '#22c55e', '#3b82f6', '#eab308'])); },
    vape(b, v) { b.tube(0, 0.012, 0, 0.012 + (v % 3) * 0.004, 0.18 + (v % 4) * 0.02, ['#111827', '#7c3aed', '#be185d', '#0ea5e9', '#d4af37'][v % 5], 1.57); if (v % 2) b.tube(0.03, 0.012, 0.05, 0.008, 0.05, '#fbbf24', 1.57); },
    dab(b, v, r) { b.lathe(0, 0, 0, [[0.0001, 0], [0.08, 0], [0.09, 0.03], [0.05, 0.08], [0.03, 0.2 + (v % 3) * 0.04], [0.04, 0.24 + (v % 3) * 0.04]], '#bfe3ff', { alpha: 0.4, blend: true, spec: 2.4 }); b.cyl(0.08, 0.12, 0, 0.03, 0.03, '#d1d5db'); b.torch(0.22, 0, 0.05); for (let i = 0; i < 1 + v % 3; i++) b.gem(-0.14, 0.01, -0.05 + i * 0.05, 0.02, '#fbbf24'); },
    tray(b, v, r) { b.slab(0, 0.008, 0, 0.42, 0.016, 0.3, ['#0f766e', '#7c2d12', '#1e293b', '#a21caf', '#065f46'][v % 5], { spec: 1.5 }); for (let i = 0; i < 1 + v % 3; i++) b.jointAt(-0.1 + i * 0.08, 0.02, 0.05); b.bud(0.12, 0.03, -0.05, 0.04); if (v % 2) b.grinder(-0.12, 0.016, -0.07); if (v % 3 === 2) b.slab(0.1, 0.018, 0.08, 0.1, 0.003, 0.07, '#f5f0e1'); },
    edible(b, v, r) { const k = v % 3; for (let i = 0; i < 3 + v % 6; i++) { const x = (r() - 0.5) * 0.26, z = (r() - 0.5) * 0.18; k === 0 ? b.slab(x, 0.03, z, 0.08, 0.06, 0.08, '#4a2511') : k === 1 ? b.bear(x, z, pick(r, ['#ef4444', '#22c55e', '#f59e0b', '#a855f7'])) : b.dome(x, 0, z, 0.04, 0.03, '#7c4a1e'); } },
    poppers(b, v) { b.lathe(0, 0, 0, [[0.0001, 0], [0.035, 0], [0.035, 0.1], [0.02, 0.12], [0.0001, 0.12]], ['#f59e0b', '#ef4444', '#2563eb', '#111827'][v % 4], { spec: 1.6 }); b.cyl(0, 0.12, 0, 0.022, 0.03, '#111'); },
    nitrous(b, v, r) { for (let i = 0; i < 3 + v % 6; i++) b.tube(-0.1 + i * 0.04, 0.02, 0.06, 0.02, 0.07, '#cbd5e1', 1.57); b.balloon(0.12, 0.12 + (v % 3) * 0.03, -0.05, pick(r, ['#f472b6', '#60a5fa', '#a3e635', '#fbbf24'])); },
    ketamine(b, v, r) { b.bag(0, 0, 0, 0.1, 0.13); b.key(0.14, 0.012, 0.03); if (v % 2) b.slab(0.16, 0.012, -0.06, 0.03, 0.006, 0.08, '#ffffff'); },
    cigcarton(b, v) { b.slab(0, 0.05, 0, 0.42, 0.1, 0.2, ['#c8102e', '#1d4ed8', '#047857', '#111827', '#ca8a04'][v % 5]); b.slab(0, 0.101, 0, 0.42, 0.002, 0.2, '#f8fafc'); },
    cigarillo(b, v, r) { b.slab(0, 0.03, 0, 0.16, 0.06, 0.1, pick(r, ['#f59e0b', '#16a34a', '#9333ea', '#dc2626', '#0ea5e9'])); for (let i = 0; i < 1 + v % 4; i++) b.tube(0.16 + i * 0.03, 0.012, 0, 0.012, 0.18, '#7c4a1e', 1.57); },
    snuff(b, v) { b.cyl(0, 0, 0, 0.09, 0.035, ['#1e3a8a', '#065f46', '#7f1d1d', '#111827'][v % 4]); b.cyl(0, 0.035, 0, 0.092, 0.006, '#e5e7eb'); },
    wine(b, v, r) { b.bottle([[0.0001, 0], [0.075, 0], [0.078, 0.22], [0.06, 0.3], [0.03, 0.36], [0.028, 0.48], [0.0001, 0.49]], ['#3f0d12', '#14532d', '#e8e2c9', '#701a2a'][v % 4], '#5b0f16', v); if (v % 2) b.stemGlass(0.18, 0, 0.04, '#7f1d1d'); },
    rum(b, v) { b.bottle([[0.0001, 0], [0.085, 0], [0.085, 0.24], [0.04, 0.3], [0.03, 0.42], [0.0001, 0.43]], ['#8b4513', '#d6a35b', '#1c1917'][v % 3], '#b91c1c', v); },
    gin(b, v) { b.boxBottle(0, 0, 0, 0.16, 0.34, 0.1, '#dbeafe', v); },
    moonshine(b, v) { b.lathe(0, 0, 0, [[0.0001, 0], [0.08, 0], [0.085, 0.18], [0.06, 0.22], [0.0001, 0.22]], '#e0f2fe', { alpha: 0.45, blend: true, spec: 2.4 }); b.cyl(0, 0.2, 0, 0.065, 0.03, '#a1a1aa'); if (v % 2) b.cyl(0, 0.02, 0, 0.075, 0.12, '#fde68a', { alpha: 0.5, blend: true }); for (let i = 0; i < v % 3; i++) b.dome(-0.06 + i * 0.06, 0.04, 0, 0.02, 0.02, '#ef4444'); },
    sake(b, v) { b.lathe(0, 0, 0, [[0.0001, 0], [0.06, 0], [0.07, 0.1], [0.03, 0.2], [0.025, 0.26], [0.0001, 0.26]], '#f8fafc', { spec: 1.2 }); for (let i = 0; i < 1 + v % 4; i++) b.cyl(0.14 + i * 0.07, 0, 0.05, 0.03, 0.04, '#f8fafc'); },
    pitcher(b, v, r) { b.lathe(0, 0, 0, [[0.0001, 0], [0.1, 0], [0.11, 0.3], [0.12, 0.32], [0.0001, 0.3]], '#e0f2fe', { alpha: 0.35, blend: true, spec: 2 }); b.cyl(0, 0.01, 0, 0.1, 0.24, ['#b91c1c', '#f59e0b', '#7c3aed', '#16a34a'][v % 4], { alpha: 0.7, blend: true }); for (let i = 0; i < v % 5; i++) b.dome(-0.05 + r() * 0.1, 0.22, -0.05 + r() * 0.1, 0.025, 0.012, '#fb923c'); },
    cocktail(b, v, r) { const k = v % 4; if (k === 0) b.martini(0, 0, 0); else if (k === 1) b.margarita(0, 0, 0); else if (k === 2) b.highball(0, 0, 0, pick(r, ['#fb7185', '#38bdf8', '#a3e635', '#f97316'])); else b.coupe(0, 0, 0); if (v % 3 === 0) b.dome(0.05, 0.2, 0.03, 0.02, 0.02, '#16a34a'); },
    beerpong(b, v) { const rows = 3 + v % 2; let n = 0; for (let i = 0; i < rows; i++) for (let j = 0; j <= i; j++) { b.cup(-0.08 * i + j * 0.16 - 0.12, 0, -0.12 + i * 0.14, 0.055, 0.12, '#dc2626', '#f59e0b', 1); n++; } b.dome(0.28, 0.02, 0.15, 0.02, 0.02, '#f8fafc'); },
    keg(b, v) { b.lathe(0, 0, 0, [[0.0001, 0], [0.13, 0], [0.15, 0.06], [0.15, 0.3], [0.13, 0.36], [0.0001, 0.36]], '#d1d5db', { spec: 2.4, shin: 110 }); b.cyl(0, 0.36, 0, 0.03, 0.05, '#111'); if (v % 2) b.cup(0.24, 0, 0.05, 0.06, 0.13, '#dc2626', '#f59e0b', 1); },
    boxwine(b, v) { b.slab(0, 0.11, 0, 0.26, 0.22, 0.14, ['#7f1d1d', '#e5d3a1', '#831843'][v % 3]); b.cyl(0.08, 0.04, 0.075, 0.02, 0.03, '#111'); },
    malt(b, v) { for (let i = 0; i < 1 + v % 4; i++) b.can(-0.12 + i * 0.1, 0, 0, 0.04, 0.24, ['#1d4ed8', '#b91c1c', '#d4af37', '#111827', '#16a34a'][(v + i) % 5]); },
    jello(b, v, r) { const n = 4 + v % 9; for (let i = 0; i < n; i++) { const x = -0.18 + (i % 4) * 0.1, z = -0.08 + Math.floor(i / 4) * 0.1; b.cup(x, 0, z, 0.035, 0.05, '#f8fafc', pick(r, ['#ef4444', '#22c55e', '#3b82f6', '#eab308', '#a855f7']), 0, 0.8); } },
    flask(b, v) { b.slab(0, 0.11, 0, 0.14, 0.22, 0.04, ['#9ca3af', '#111827', '#7c2d12', '#d4af37'][v % 4], { spec: 2.4, shin: 120 }); b.cyl(0, 0.22, 0, 0.018, 0.03, '#d1d5db'); },
    cooler(b, v) { b.slab(0, 0.13, 0, 0.42, 0.26, 0.28, ['#2563eb', '#dc2626', '#f8fafc', '#16a34a'][v % 4]); b.slab(0, 0.27, 0, 0.44, 0.03, 0.3, '#f8fafc'); for (let i = 0; i < v % 4; i++) b.can(-0.12 + i * 0.08, 0.28, 0, 0.03, 0.12, '#d4af37'); },
    cash(b, v, r) { const n = 2 + v % 8; for (let i = 0; i < n; i++) b.slab((r() - 0.5) * 0.3, 0.012 + i * 0.02 * (v % 2), (r() - 0.5) * 0.2, 0.2, 0.02, 0.09, '#3f7f3a'); if (v % 3 === 0) b.slab(0.2, 0.04, 0.1, 0.08, 0.08, 0.06, '#d4af37', { spec: 2.5 }); },
    chips(b, v) { for (let s = 0; s < 1 + v % 5; s++) for (let i = 0; i < 4 + (v * 3 + s) % 9; i++) b.cyl(-0.15 + s * 0.08, i * 0.012, 0, 0.035, 0.011, ['#dc2626', '#111827', '#2563eb', '#16a34a', '#f8fafc'][(s + v) % 5]); },
    gold(b, v, r) { for (let i = 0; i < 1 + v % 4; i++) b.chain(-0.1 + i * 0.08, 0.008, (r() - 0.5) * 0.1, 0.08 + r() * 0.04); if (v % 2) b.slab(0.18, 0.02, 0.05, 0.1, 0.04, 0.05, '#d4af37', { spec: 2.6 }); },
    grillz(b, v) { for (let i = 0; i < 6; i++) b.slab(-0.08 + i * 0.032, 0.015, 0, 0.028, 0.03, 0.02, v % 2 ? '#e5e7eb' : '#d4af37', { spec: 3 }); },
    phone(b, v) { b.slab(0, 0.006, 0, 0.09, 0.012, 0.18, '#111827', { spec: 1.5 }); b.slab(0, 0.013, 0, 0.08, 0.002, 0.16, ['#0ea5e9', '#22c55e', '#f43f5e', '#a855f7'][v % 4], { unlit: true }); if (v % 2) b.slab(0.12, 0.006, 0.02, 0.09, 0.012, 0.18, '#d4af37'); },
    scale(b, v) { b.slab(0, 0.012, 0, 0.16, 0.024, 0.2, '#111827', { spec: 1.5 }); b.slab(0, 0.025, 0.04, 0.12, 0.002, 0.1, '#9ca3af', { spec: 2.6 }); b.slab(0, 0.025, -0.07, 0.08, 0.002, 0.03, '#22c55e', { unlit: true }); if (v % 2) b.bag(0.2, 0, 0, 0.08, 0.1); },
    bottleService(b, v, r) { b.bucket(0, 0, 0); for (let i = 0; i < 1 + v % 3; i++) b.bottle([[0.0001, 0], [0.05, 0], [0.05, 0.22], [0.025, 0.3], [0.02, 0.36], [0.0001, 0.37]], pick(r, ['#14532d', '#111827', '#e8e2c9']), '#d4af37', v, -0.04 + i * 0.05, 0.06); b.sparkler(0.06, 0.38, 0); }
  };
  const NAMES = {
    shrooms: ['Magic mushrooms', 'Golden teachers', 'Penis envy', 'Blue meanies', 'Cubensis pile', 'Mushroom bag', 'Liberty caps', 'Mushroom stash'],
    coke: ['Lines on a mirror', 'Rolled-bill setup', 'Coke on a plate', 'Powder lines', 'Party mirror', 'Bump setup'],
    meth: ['Glass pipe & shards', 'Crystal pipe', 'Bulb pipe', 'Ice shards'], acid: ['Acid tabs', 'Blotter sheet', 'LSD tabs', 'Acid strip'],
    pills: ['Pill pile', 'Bars', 'Perc pile', 'Pill bottle spill', 'Happy hearts'], molly: ['Molly bag', 'Molly caps', 'Rolls'], lean: ['Lean double cup', 'Sizzurp', 'Purple drank', 'Lean & candy'],
    vape: ['Vape pen', 'Weed pen', 'Disposable vape'], dab: ['Dab rig', 'Wax setup', 'Banger & torch'], tray: ['Rolling tray', 'Roll-up station', 'Smoke tray'], edible: ['Pot brownies', 'Weed gummies', 'Edible chocolates'],
    poppers: ['Poppers'], nitrous: ['Whippets & balloon', 'Nitrous chargers'], ketamine: ['K bag & key', 'Ketamine bump'], cigcarton: ['Carton of cigarettes'], cigarillo: ['Cigarillos', 'Blunt wraps'], snuff: ['Dip tin', 'Snuff tin'],
    wine: ['Red wine', 'White wine', 'Rosé', 'Wine & glass'], rum: ['Spiced rum', 'Dark rum', 'Gold rum'], gin: ['Gin'], moonshine: ['Moonshine jar', 'Apple pie shine', 'Cherry shine'], sake: ['Sake set'], pitcher: ['Sangria pitcher', 'Punch pitcher', 'Jungle juice'],
    cocktail: ['Martini', 'Margarita', 'Long Island', 'Champagne coupe'], beerpong: ['Beer pong rack'], keg: ['Mini keg'], boxwine: ['Boxed wine'], malt: ['Malt liquor cans', 'Tallboys', 'Four Loko style'], jello: ['Jello shots'], flask: ['Hip flask'], cooler: ['Cooler of beer'],
    cash: ['Cash spread', 'Stacks', 'Bands', 'Money pile'], chips: ['Chip stacks', 'High roller chips'], gold: ['Gold chains', 'Ice pile'], grillz: ['Grillz'], phone: ['Trap phone', 'Two phones'], scale: ['Digital scale', 'Scale & bag'], bottleService: ['Bottle service', 'VIP bucket']
  };
  const ROLE = { coke: 'snort', meth: 'smoke', vape: 'vape', dab: 'smoke', tray: 'pass', lean: 'sip', wine: 'bottle', rum: 'bottle', gin: 'bottle', moonshine: 'bottle', sake: 'bottle', pitcher: 'bottle', malt: 'sip', flask: 'bottle', bottleService: 'bottle', boxwine: 'bottle' };
  const PRICE = { coke: 900, meth: 800, acid: 600, shrooms: 500, pills: 600, molly: 700, lean: 500, dab: 700, ketamine: 700, bottleService: 2500, gold: 1500, cash: 1200, cognac: 900 };

  // 500 entries: walk the builders round-robin, each new pass a new variant (different size, count, setup)
  const keys = Object.keys(B), ITEMS = [];
  for (let i = 0; ITEMS.length < 500; i++) { const k = keys[i % keys.length], v = Math.floor(i / keys.length), nm = NAMES[k] || [k]; ITEMS.push(['x:' + k + ':' + v, nm[v % nm.length] + (v >= nm.length ? ' #' + (Math.floor(v / nm.length) + 1) : ''), (PRICE[k] || 300) + v * 40]); }
  W.CAT.items.push(...ITEMS.map(x => [x[0], x[1]]));
  root.ITEM_PRICES = Object.assign(root.ITEM_PRICES || {}, Object.fromEntries(ITEMS.map(x => [x[0], x[2]])));

  const orig = World.prototype.buildItem;
  World.prototype.buildItem = function (kind) {
    if (!/^x:/.test(kind)) return orig.call(this, kind);
    const [, k, vs] = kind.split(':'), v = +vs || 0, f = B[k]; if (!f) return orig.call(this, 'none');
    const g = this.group(), m = this.m, M = (c, o) => this.mat(c, o), n = (...a) => this.node(...a), K = g.kids, r = rng(v * 7919 + k.length * 131);
    const glass = M('#e6f3ff', { alpha: 0.32, spec: 2, shin: 140, blend: true });
    const b = {
      cyl: (x, y, z, rad, h, c, o) => K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M(c, o), [x, y, z], [0, 0, 0], [rad, h, rad])),
      dome: (x, y, z, rad, h, c) => K.push(n(m('sph', sphere(14)), M(c, { spec: 0.4 }), [x, y, z], [0, 0, 0], [rad, h, rad])),
      slab: (x, y, z, w, h, d, c, o) => K.push(n(m('box', box(1, 1, 1)), M(c, o || { spec: 0.4 }), [x, y, z], [0, r() * 0.4 - 0.2, 0], [w, h, d])),
      tube: (x, y, z, rad, len, c, rz) => K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M(c, { spec: 0.6 }), [x, y, z], [0, r() * 3, rz || 0], [rad, len, rad])),
      gem: (x, y, z, s, c) => K.push(n(m('sph', sphere(6)), M(c, { alpha: 0.75, blend: true, spec: 3, shin: 200 }), [x, y, z], [r() * 3, r() * 3, 0], [s, s * 0.7, s])),
      bag: (x, y, z, w, d) => { K.push(n(m('box', box(1, 1, 1)), M('#eef6ff', { alpha: 0.35, blend: true, spec: 2 }), [x, y + 0.02, z], [0, 0.3, 0], [w, 0.04, d])); K.push(n(m('box', box(1, 1, 1)), M('#ef4444', { spec: 1 }), [x, y + 0.02, z - d / 2 + 0.01], [0, 0.3, 0], [w, 0.04, 0.01])); },
      lathe: (x, y, z, prof, c, o) => K.push(n(m('l_' + prof.join(), lathe(prof, 20)), M(c, o), [x, y, z])),
      bottle: (prof, c, cap, vv, x, z) => { K.push(n(m('l_' + prof.join(), lathe(prof, 20)), M(c, { alpha: 0.85, blend: true, spec: 2, shin: 120 }), [x || 0, 0, z || 0])); const top = prof[prof.length - 1][1]; K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M(cap, { spec: 1.4 }), [x || 0, top - 0.03, z || 0], [0, 0, 0], [prof[prof.length - 2][0] * 1.08, 0.05, prof[prof.length - 2][0] * 1.08])); if ((vv || 0) % 2 === 0) K.push(n(m('cyl', cylinder(1, 1, 1, 20)), M('#f5f0e1', { spec: 0.3 }), [x || 0, 0.08, z || 0], [0, 0, 0], [prof[1][0] * 1.02, 0.1, prof[1][0] * 1.02])); },
      boxBottle: (x, y, z, w, h, d) => { K.push(n(m('box', box(1, 1, 1)), M('#dbeafe', { alpha: 0.5, blend: true, spec: 2.4 }), [x, y + h / 2, z], [0, 0.2, 0], [w, h, d])); K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#111', { spec: 1 }), [x, y + h, z], [0, 0, 0], [0.03, 0.06, 0.03])); },
      cup: (x, y, z, rad, h, c, fill, dbl, fl) => { const prof = [[rad * 0.75, 0], [rad, h], [rad * 1.05, h], [rad * 0.72, 0.01], [0.0001, 0.01]]; K.push(n(m('l_' + prof.join(), lathe(prof, 18)), M(c, { spec: 0.8, twoSide: true }), [x, y, z])); if (dbl) K.push(n(m('l_' + prof.join(), lathe(prof, 18)), M(c, { spec: 0.8, twoSide: true }), [x, y + 0.02, z], [0, 0, 0], [1.03, 1, 1.03])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M(fill, { spec: 1 }), [x, y + h * (fl || 0.75), z], [0, 0, 0], [rad * 0.92, 0.005, rad * 0.92])); },
      syrup: (x, y, z, vv) => { K.push(n(m('l_syr', lathe([[0.0001, 0], [0.045, 0], [0.045, 0.14], [0.02, 0.18], [0.0001, 0.18]], 16)), M('#7c3aed', { alpha: 0.8, blend: true, spec: 1.6 }), [x, y, z])); K.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#f8fafc'), [x, y + 0.17, z], [0, 0, 0], [0.025, 0.03, 0.025])); },
      candy: (x, y, z, c) => K.push(n(m('sph', sphere(10)), M(c, { spec: 1.5 }), [x, y, z], [0, 0, 0], [0.02, 0.015, 0.02])),
      pill: (x, z, c) => K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M(c, { spec: 0.8 }), [x, 0, z], [0, 0, 0], [0.016, 0.008, 0.016])),
      capsule: (x, z, c) => { K.push(n(m('sph', sphere(10)), M(c, { spec: 1.2 }), [x, 0.01, z], [0, r() * 3, 1.57], [0.01, 0.024, 0.01])); },
      bar: (x, z) => K.push(n(m('box', box(1, 1, 1)), M('#f8fafc', { spec: 0.6 }), [x, 0.006, z], [0, r() * 3, 0], [0.06, 0.012, 0.016])),
      heart: (x, z, c) => { for (const s of [-1, 1]) K.push(n(m('sph', sphere(10)), M(c, { spec: 1 }), [x + s * 0.008, 0.006, z], [0, 0, 0], [0.012, 0.006, 0.012])); },
      pillBottle: (x, y, z) => { K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M('#f59e0b', { alpha: 0.75, blend: true, spec: 1.4 }), [x, y, z], [0, 0, 0], [0.04, 0.1, 0.04])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M('#f8fafc'), [x, y + 0.1, z], [0, 0, 0], [0.043, 0.025, 0.043])); },
      bulbPipe: (x, y, z, bulb, len) => { K.push(n(m('sph', sphere(16)), M('#e0f2fe', { alpha: 0.4, blend: true, spec: 2.6 }), [x - len / 2, y, z], [0, 0, 0], [bulb * 0.5, bulb * 0.5, bulb * 0.5])); K.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#e0f2fe', { alpha: 0.4, blend: true, spec: 2.6 }), [x - len / 2, y, z], [0, 0, -1.57], [0.008, len, 0.008])); },
      lighter: (x, y, z) => K.push(n(m('box', box(1, 1, 1)), M('#f97316', { spec: 1.2 }), [x, y + 0.06, z], [0, 0.4, 0], [0.05, 0.12, 0.03])),
      torch: (x, y, z) => { K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#dc2626', { spec: 1.4 }), [x, y, z], [0, 0, 0], [0.035, 0.12, 0.035])); K.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#d1d5db', { spec: 2 }), [x, y + 0.12, z], [0, 0, 0], [0.012, 0.06, 0.012])); },
      dropper: (x, y, z) => { K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#92400e', { alpha: 0.8, blend: true, spec: 1.6 }), [x, y, z], [0, 0, 0], [0.03, 0.07, 0.03])); K.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#111'), [x, y + 0.07, z], [0, 0, 0], [0.012, 0.05, 0.012])); },
      jointAt: (x, y, z) => K.push(n(m('cyl', cylinder(1, 1, 1, 10)), M('#f4f1ea', { spec: 0.2 }), [x, y, z], [0, r() * 3, 1.57], [0.012, 0.14, 0.012])),
      bud: (x, y, z, s) => { for (let i = 0; i < 4; i++) K.push(n(m('sph', sphere(10)), M(i % 2 ? '#4d7c2a' : '#6b9e3a', { spec: 0.3 }), [x + (r() - 0.5) * s, y, z + (r() - 0.5) * s], [i, i, 0], [s * 0.6, s * 0.5, s * 0.5])); },
      grinder: (x, y, z) => K.push(n(m('cyl', cylinder(1, 1, 1, 20)), M('#9aa3ad', { spec: 2, shin: 90 }), [x, y, z], [0, 0, 0], [0.055, 0.06, 0.055])),
      bear: (x, z, c) => { K.push(n(m('sph', sphere(10)), M(c, { alpha: 0.85, blend: true, spec: 1.6 }), [x, 0.02, z], [0, 0, 0], [0.018, 0.025, 0.012])); K.push(n(m('sph', sphere(10)), M(c, { alpha: 0.85, blend: true, spec: 1.6 }), [x, 0.05, z], [0, 0, 0], [0.014, 0.014, 0.012])); },
      balloon: (x, y, z, c) => { K.push(n(m('sph', sphere(16)), M(c, { spec: 1.4 }), [x, y, z], [0, 0, 0], [0.07, 0.08, 0.07])); K.push(n(m('cyl', cylinder(1, 1, 1, 8)), M(c), [x, y - 0.1, z], [0, 0, 0], [0.006, 0.03, 0.006])); },
      key: (x, y, z) => { K.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#d4af37', { spec: 2.4 }), [x, y, z], [1.57, 0, 0], [0.025, 0.006, 0.025])); K.push(n(m('box', box(1, 1, 1)), M('#d4af37', { spec: 2.4 }), [x + 0.05, y, z], [0, 0, 0], [0.07, 0.006, 0.012])); },
      stemGlass: (x, y, z, c) => { K.push(n(m('l_wg', lathe([[0.07, 0], [0.072, 0.01], [0.012, 0.02], [0.01, 0.17], [0.05, 0.2], [0.075, 0.28], [0.07, 0.36], [0.064, 0.36], [0.068, 0.28], [0.0001, 0.2]], 22)), glass, [x, y, z])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M(c, { alpha: 0.85, blend: true }), [x, y + 0.21, z], [0, 0, 0], [0.06, 0.06, 0.06])); },
      martini: (x, y, z) => { K.push(n(m('l_mt', lathe([[0.05, 0], [0.008, 0.01], [0.008, 0.14], [0.09, 0.26], [0.085, 0.26], [0.0001, 0.15]], 22)), glass, [x, y, z])); K.push(n(m('sph', sphere(10)), M('#65a30d', { spec: 1 }), [x + 0.02, y + 0.2, z], [0, 0, 0], [0.015, 0.015, 0.015])); },
      margarita: (x, y, z) => { K.push(n(m('l_mg', lathe([[0.05, 0], [0.008, 0.01], [0.008, 0.12], [0.04, 0.16], [0.1, 0.2], [0.095, 0.2], [0.0001, 0.15]], 22)), glass, [x, y, z])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M('#bef264', { alpha: 0.8, blend: true }), [x, y + 0.16, z], [0, 0, 0], [0.07, 0.03, 0.07])); },
      highball: (x, y, z, c) => { K.push(n(m('l_hb', lathe([[0.05, 0], [0.055, 0.3], [0.05, 0.3], [0.045, 0.02], [0.0001, 0.02]], 20)), glass, [x, y, z])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M(c, { alpha: 0.8, blend: true }), [x, y + 0.02, z], [0, 0, 0], [0.045, 0.22, 0.045])); K.push(n(m('cyl', cylinder(1, 1, 1, 8)), M('#f43f5e'), [x + 0.02, y + 0.2, z], [0, 0, 0.3], [0.005, 0.18, 0.005])); },
      coupe: (x, y, z) => { K.push(n(m('l_cp', lathe([[0.05, 0], [0.008, 0.01], [0.008, 0.14], [0.06, 0.16], [0.08, 0.2], [0.075, 0.2], [0.0001, 0.15]], 22)), glass, [x, y, z])); K.push(n(m('cyl', cylinder(1, 1, 1, 18)), M('#fde68a', { alpha: 0.8, blend: true }), [x, y + 0.16, z], [0, 0, 0], [0.07, 0.03, 0.07])); },
      can: (x, y, z, rad, h, c) => { K.push(n(m('l_can', lathe([[rad * 0.85, 0], [rad, rad * 0.3], [rad, h - rad * 0.3], [rad * 0.85, h], [0.0001, h]], 20)), M(c, { spec: 1.6, shin: 90 }), [x, y, z])); },
      chain: (x, y, z, rr) => K.push(n(m('t_ch', torus(1, 0.06, 32, 8)), M('#d4af37', { spec: 2.8, shin: 140 }), [x, y, z], [1.57, 0, 0], [rr, rr, rr])),
      bucket: (x, y, z) => K.push(n(m('l_bk', lathe([[0.0001, 0], [0.14, 0], [0.17, 0.26], [0.16, 0.26], [0.0001, 0.02]], 24)), M('#d1d5db', { spec: 2.2, shin: 110, twoSide: true }), [x, y, z])),
      sparkler: (x, y, z) => { K.push(n(m('cyl', cylinder(1, 1, 1, 8)), M('#9ca3af'), [x, y, z], [0, 0, 0], [0.004, 0.12, 0.004])); K.push(n(m('sph', sphere(8)), M('#fff3a3', { unlit: true }), [x, y + 0.12, z], [0, 0, 0], [0.02, 0.02, 0.02])); }
    };
    f(b, v, r); g.scl = [1.3, 1.3, 1.3]; return g;
  };
  // what each kind does: smoke rising, passing, pouring, sipping
  const ROLE_OF = id => { const k = (id.split(':')[1] || ''); return ROLE[k] || ''; };
  if (root.PARTY && PARTY.register) ITEMS.forEach(x => { const r = ROLE_OF(x[0]); if (r) PARTY.register(x[0], r); });
  root.PARTYPLUS = { ITEMS, ROLE_OF, kinds: keys };
})(window);
