/* The Out of Town Spot (Southside): your other crib. It starts as a small house with a huge garage.
   - Garage: 10 levels. Every level holds more cars (and bikes on the rack). Park the car you drive and it waits here, parts and all;
     take any of them back out whenever.
   - House: upgrade it. 126 houses in 7 kinds (as many as there are places back home), none of them like the ones at home.
   - Decorate: paint, yard, lights, the backyard, the porch, the garage doors and a sign. It all shows.
   - Stash: coins, packs and bricks kept here can't get taken. No raids out of town, and the street cops can't touch it. */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3 || !root.CARS) return;
  const { sphere, cylinder, box, torus } = G3;
  const CARS = root.CARS, A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  const PRICE = 25000, CAP = [2, 3, 4, 5, 6, 8, 10, 12, 16, 20], UPG = [0, 15000, 30000, 55000, 90000, 140000, 210000, 300000, 450000, 650000];
  // ---------- the houses: 7 kinds × 18 ----------
  const TIERS = [['starter', '🏚️ Starter', 0, 60000], ['ranch', '🏡 Ranch', 80000, 200000], ['split', '🏘️ Split-level', 220000, 450000], ['modern', '🧊 Modern box', 500000, 1000000], ['villa', '🌵 Desert villa', 1100000, 2200000], ['glass', '🪟 Glass hillside', 2400000, 4500000], ['compound', '🏰 The compound', 5000000, 10000000]];
  const STREETS = ['Palmetto Dr', 'Dry Creek Rd', 'Sable Ct', 'Copperhead Ln', 'Mesa Vista', 'Orchard Way', 'Lone Pine Rd', 'Saltgrass Ct', 'Juniper Bend', 'Red Clay Rd', 'Coyote Run', 'Harbor Ridge', 'Kettle Rd', 'Sundown Pl', 'Briar Hollow', 'Quarry Ln', 'Gull Point', 'Ironwood Dr'];
  const WALLS = ['#e9dcc0', '#c9b79a', '#8a9aa8', '#f4f4f2', '#3a3d42', '#b9734a', '#6b8f71', '#d6c3a5', '#2f4858', '#e0b394', '#a3a3a3', '#5a3a2a', '#dcd6cc', '#7a8b5a', '#c2b280', '#4a5568', '#efe4d2', '#9c6b4f'];
  const HOUSES = []; TIERS.forEach((t, ti) => { for (let i = 0; i < 18; i++) { const k = i / 17; HOUSES.push({ id: 'oh' + (ti * 18 + i), tier: ti, kind: t[0], name: t[1].replace(/^\S+\s/, '') + ' on ' + STREETS[(i * 7 + ti * 5) % 18], price: ti === 0 && i === 0 ? 0 : Math.round((t[2] + (t[3] - t[2]) * k) / 1000) * 1000,
    wall: WALLS[(i * 5 + ti * 3) % 18], trim: ['#f4f4f2', '#1d1a18', '#c9a227', '#7a2e1e', '#2a2a2e'][(i + ti) % 5], roof: ['gable', 'hip', 'flat', 'aframe', 'shed'][(i + ti * 2) % 5], floors: ti < 2 ? 1 + (i % 3 === 2 ? 1 : 0) : ti < 4 ? 2 : 2 + (i % 2), w: 7 + ti * 1.6 + (i % 3), pool: ti >= 3 && i % 2 === 0, glass: ti === 5 || (ti === 3 && i % 3 === 0), tower: ti === 6 && i % 3 === 0 }); } });
  const houseOf = id => HOUSES.find(h => h.id === id) || HOUSES[0];
  // ---------- decorating ----------
  const PAINT = [['house', 'House color'], ['#e9dcc0', 'Sand'], ['#f4f4f2', 'White'], ['#1f2937', 'Midnight'], ['#7a2e1e', 'Brick red'], ['#1f7a3a', 'Money green'], ['#6a1fb0', 'Purple'], ['#d4a72c', 'Gold'], ['#0f9b9b', 'Teal'], ['#ff5fa2', 'Pink'], ['#14214d', 'Navy'], ['#5c6066', 'Grey']];
  const DECO = {
    paint: ['🎨 Paint', PAINT.map((p, i) => [p[0], p[1], i ? 4000 : 0])],
    yard: ['🌴 Yard', [['none', 'Plain grass', 0], ['palms', 'Palm trees', 8000], ['cactus', 'Cactus garden', 6000], ['rocks', 'Rock garden', 5000], ['hedges', 'Trimmed hedges', 7000], ['flowers', 'Flower beds', 6000], ['oak', 'Big shade tree', 9000], ['fountain', 'Fountain out front', 25000], ['lions', 'Lion statues', 30000], ['gnomes', 'Lawn gnomes (a lot)', 3000]]],
    lights: ['💡 Lights', [['none', 'Porch light', 0], ['string', 'String lights', 4000], ['neon', 'Neon trim', 12000], ['spots', 'Spotlights on the house', 9000], ['tiki', 'Tiki torches', 5000], ['lanterns', 'Lanterns', 6000], ['laser', 'Laser show on the roof', 40000]]],
    back: ['🏊 Backyard', [['none', 'Nothing back there', 0], ['kiddie', 'Kiddie pool', 1500], ['pool', 'In-ground pool', 45000], ['hottub', 'Hot tub', 20000], ['firepit', 'Fire pit & chairs', 8000], ['hoop', 'Basketball hoop', 5000], ['grill', 'Grill station', 7000], ['tramp', 'Trampoline', 4000]]],
    porch: ['🪑 Porch', [['none', 'Empty porch', 0], ['rockers', 'Rocking chairs', 3000], ['couch', 'Old couch on the porch', 1000], ['swing', 'Porch swing', 5000], ['hammock', 'Hammock', 4000], ['bbq', 'Folding chairs & a cooler', 1500]]],
    doors: ['🚪 Garage doors', [['white', 'White doors', 0], ['black', 'Black doors', 3000], ['wood', 'Wood doors', 6000], ['red', 'Candy red doors', 6000], ['glass', 'Glass doors', 15000], ['gold', 'Gold doors', 50000], ['graffiti', 'Graffiti doors', 8000]]],
    sign: ['🪧 Sign', [['none', 'No sign', 0], ['name', 'Your name in neon over the garage', 15000], ['oot', '“OUT OF TOWN” neon', 10000], ['flag', 'A flag on a pole', 4000], ['mailbox', 'Fancy mailbox', 2000]]] };
  const X = { on: false, tab: 'garage', sub: 'yard', tier: 0, peek: null, t: 0, scene: null };
  const crib = () => { const S = A().state(); return S.crib || null; };
  const cap = c => CAP[Math.min(9, c.lvl || 0)];

  // ---------- going there ----------
  async function open() { const a = A(); if (!a || !root.CITY) return; const S = a.state();
    if (!S.crib) { const i = await a.dialog('<h3>🏡 Out of Town Crib</h3><p>A small house with a <b>huge garage</b>, out here in Southside where nobody knows your business.</p><p>• Park your cars and bikes here (the garage upgrades 10 times)<br>• Stash coins, packs and bricks where nobody can take them<br>• Upgrade the house and decorate it</p><p>It’s ' + coin(PRICE) + '. You have ' + coin(S.coins) + '.</p>', [['🔑 Buy it · ' + coin(PRICE), 'btn green'], ['‹ Back', 'btn ghost']]);
      if (i !== 0) return; if (!a.isOwner()) { if ((S.coins || 0) < PRICE) { a.toast('You need ' + coin(PRICE) + '.'); return; } S.coins -= PRICE; }
      S.crib = { lvl: 0, house: 'oh0', owned: { oh0: 1 }, cars: [], bikes: [], deco: {}, decoOwn: {}, stash: { coins: 0, packs: 0, bricks: 0 } }; a.save(); a.paintCoins(); a.cloud(); a.sfx('win'); a.toast('🔑 The keys are yours.', 2500); }
    X.on = true; X.tab = 'garage'; X.peek = null; X.tier = houseOf(S.crib.house).tier; root.CITY.sub({ build: scene, frame, close: () => { X.on = false; const u = document.getElementById('crUI'); if (u) u.remove(); } }); ui(); }

  // ---------- the lot ----------
  function scene(W3) { const a = A(), c = crib(), m = W3.m, sc = W3.group([0, 0, 0], [0, 0, 0], []), toon = (col, o) => W3.mat(col, Object.assign({ toon: 2, spec: 0.3, shin: 24, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); sc.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', box(1, 1, 1)), mat, p, r, s);
    const cy = (mat, p, s) => add(m('crCyl', (() => { const g = cylinder(1, 1, 1, 18); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, [0, 0, 0], s), sp = (mat, p, s) => add(m('sph', sphere(10)), mat, p, [0, 0, 0], s), neon = col => W3.mat(col, { unlit: true });
    const H = X.peek ? houseOf(X.peek) : houseOf(c.house), D = Object.assign({}, c.deco, X.peekDeco || {}), desert = H.tier === 4 || H.tier === 0, lvl = c.lvl || 0, n = cap(c), rows = n > 10 ? 2 : 1, per = Math.min(10, n), bay = 3.4, gw = per * bay + 1;
    const wallC = D.paint && D.paint !== 'house' ? D.paint : H.wall;
    // sky, ground, the street out front
    const sky = W3.canvasTex('crSky', 1024, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2a1238'); g.addColorStop(0.6, '#c2410c'); g.addColorStop(1, '#fdba74'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#fde68a'; x.beginPath(); x.arc(w * 0.7, h * 0.72, 30, 0, 7); x.fill(); x.fillStyle = 'rgba(60,20,40,.8)'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(i * 100 - 40, h); x.lineTo(i * 100 + 20, h - 40 - Math.random() * 50); x.lineTo(i * 100 + 90, h); x.fill(); } });
    add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: sky, unlit: true, twoSide: true }), [10, 30, -60], [Math.PI / 2, 0, 0], [260, 1, 70]);
    const grass = W3.canvasTex(desert ? 'crDirt' : 'crGrass', 256, 256, (x, w, h) => { x.fillStyle = desert ? '#c9a06a' : '#3f7d3a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(' + (desert ? '90,60,20' : '20,60,10') + ',' + Math.random() * 0.15 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    add(m('crGround', G3.plane(160, 120)), W3.mat([1, 1, 1], { tex: grass, spec: 0.05 }), [10, -0.02, -10]);
    bx(toon('#2c2a28'), [10, 0.0, 16], [200, 0.04, 8]); for (let x = -80; x < 100; x += 8) bx(neon('#cdb43a'), [x, 0.03, 16], [3, 0.01, 0.18]); bx(toon('#9c9488'), [10, 0.06, 11.4], [200, 0.12, 1.4]);
    // the house (left)
    const hw = H.w, hd = 7 + H.tier * 0.6, fh = 3.2, hx = -hw / 2 - 1.5, hz = -2, hh = fh * H.floors, wm = toon(wallC, { spec: 0.15 }), tm = toon(H.trim, { spec: 0.6 });
    bx(wm, [hx, hh / 2, hz], [hw, hh, hd]); for (let f = 1; f < H.floors; f++) bx(tm, [hx, f * fh, hz + hd / 2 + 0.05], [hw + 0.1, 0.18, 0.1]);
    const glassM = W3.mat(H.glass ? '#7fb2d6' : '#203040', { alpha: H.glass ? 0.55 : 1, blend: !!H.glass, spec: 2.6, shin: 160 });
    for (let f = 0; f < H.floors; f++) { if (H.glass) bx(glassM, [hx, f * fh + fh * 0.55, hz + hd / 2 + 0.06], [hw * 0.86, fh * 0.7, 0.05]);
      else { const nw = Math.max(2, Math.floor(hw / 2.6)); for (let i = 0; i < nw; i++) { const wx = hx - hw / 2 + (i + 0.5) * hw / nw; if (f === 0 && Math.abs(wx - hx) < 1) continue; bx(tm, [wx, f * fh + fh * 0.55, hz + hd / 2 + 0.04], [1.3, 1.4, 0.06]); bx(W3.mat((i * 7 + f * 3) % 5 < 3 ? '#fde68a' : '#1e293b', { unlit: true }), [wx, f * fh + fh * 0.55, hz + hd / 2 + 0.08], [1.1, 1.2, 0.04]); } } }
    bx(toon('#5a3a1a', { spec: 0.4 }), [hx, 1.1, hz + hd / 2 + 0.06], [1.1, 2.2, 0.08]); bx(toon('#c9a227', { spec: 2 }), [hx + 0.35, 1.1, hz + hd / 2 + 0.12], [0.08, 0.08, 0.06]);
    bx(toon('#8a8a86'), [hx, 0.15, hz + hd / 2 + 1], [3, 0.3, 2]); // the porch step
    const roofM = toon(H.trim === '#f4f4f2' ? '#3a2a22' : H.trim, { spec: 0.4 });
    if (H.roof === 'gable' || H.roof === 'aframe') { const rh = H.roof === 'aframe' ? hw * 0.55 : 1.8; for (const s of [-1, 1]) bx(roofM, [hx + s * hw * 0.25, hh + rh / 2, hz], [Math.hypot(hw / 2, rh) + 0.4, 0.2, hd + 0.6], [0, 0, -s * Math.atan2(rh, hw / 2)]); }
    else if (H.roof === 'hip') { bx(roofM, [hx, hh + 0.5, hz], [hw + 0.6, 1, hd + 0.6]); bx(roofM, [hx, hh + 1.2, hz], [hw * 0.6, 0.5, hd * 0.6]); }
    else if (H.roof === 'shed') bx(roofM, [hx, hh + 0.7, hz], [hw + 0.6, 0.22, hd + 0.6], [0.18, 0, 0]); else bx(roofM, [hx, hh + 0.12, hz], [hw + 0.4, 0.24, hd + 0.4]);
    if (H.tower) { bx(wm, [hx - hw / 2 + 1.5, hh + 2, hz], [3, 4, 3]); bx(roofM, [hx - hw / 2 + 1.5, hh + 4.2, hz], [3.4, 0.4, 3.4]); }
    // the garage (right): bays with doors up, your cars parked inside facing out; a second floor once it holds more than 10
    const gx0 = 0.5, gd = 7.5, gh = 4.2 * rows, gwm = toon('#d6d3d1', { spec: 0.2 }); bx(gwm, [gx0 + gw / 2, gh / 2, -5.25], [gw, gh, 0.3]); for (const ex of [gx0, gx0 + gw]) bx(gwm, [ex, gh / 2, -1.6], [0.3, gh, gd]); bx(roofM, [gx0 + gw / 2, gh + 0.15, -1.6], [gw + 0.4, 0.3, gd + 0.4]);
    bx(toon('#6b6b6b', { spec: 0.4 }), [gx0 + gw / 2, 0.03, -1.6], [gw, 0.06, gd]); for (let r = 1; r < rows; r++) bx(toon('#8a8a86'), [gx0 + gw / 2, r * 4.2 - 0.1, -1.6], [gw, 0.2, gd]); bx(W3.mat('#fff7d6', { unlit: true }), [gx0 + gw / 2, gh - 0.05, -1.6], [gw - 1, 0.05, 0.3]);
    const doorM = { white: '#f4f4f2', black: '#141416', wood: '#7a4a24', red: '#b0102a', glass: '#7fb2d6', gold: '#d4a72c', graffiti: '#3a3d42' }[D.doors || 'white'];
    const cars = c.cars || [], X0 = gx0 + 0.5 + bay / 2; X.bays = [];
    for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) { const k = r * 10 + i; if (k >= n) break; const bxp = X0 + i * bay, by = r * 4.2;
      bx(W3.mat(doorM, { spec: D.doors === 'glass' || D.doors === 'gold' ? 2.4 : 0.6, alpha: D.doors === 'glass' ? 0.6 : 1, blend: D.doors === 'glass' }), [bxp, by + 3.05, 2.22], [bay - 0.4, 0.55, 0.06]);
      if (D.doors === 'graffiti') bx(neon(['#ef4444', '#22c55e', '#facc15', '#a855f7'][k % 4]), [bxp, by + 3.05, 2.26], [bay * 0.6, 0.18, 0.02]);
      bx(gwm, [bxp, by + 3.7, 2.15], [bay, 1.0, 0.3]); if (r) bx(toon('#9ca3af', { spec: 1 }), [bxp, by - 0.05, 2.3], [bay, 0.12, 0.3]);
      const cfg = cars[k]; if (cfg) { try { const car = CARS.build(W3, cfg), g = W3.group([bxp, by + 0.02, -1.2], [0, -Math.PI / 2, 0]); g.scl = [0.82, 0.82, 0.82]; g.kids.push(car); sc.kids.push(g); } catch (e) {} }
      X.bays.push([bxp, by]); }
    for (let i = 0; i <= per; i++) bx(toon('#bdb8b2'), [gx0 + 0.5 + i * bay, gh / 2, 2.18], [0.3, gh, 0.12]);
    // the bike rack along the side of the garage
    (c.bikes || []).slice(0, 2 * n).forEach((id, i) => { try { const b = root.BIKES.build(W3, id), g = W3.group([gx0 + gw + 1.2 + Math.floor(i / 6) * 2.4, 0, 1 - (i % 6) * 1.2], [0, 0.3, 0]); g.kids.push(b); sc.kids.push(g); } catch (e) {} });
    // driveway
    bx(toon('#8a8580', { spec: 0.1 }), [gx0 + gw / 2, 0.01, 6.4], [gw, 0.02, 8.4]);
    // decorations
    const fz = hz + hd / 2, yardX = [hx - hw / 2 - 1.5, hx + hw / 2 - 0.4, gx0 + gw + 3];
    if (D.yard === 'palms') for (const px of [hx - hw / 2 - 1.5, gx0 + gw + 2.5, hx + 2]) { cy(toon('#7c5a3a'), [px, 4, fz + 3.5], [0.25, 8, 0.25]); for (let k = 0; k < 7; k++) bx(toon('#15803d'), [px + Math.cos(k * 0.9) * 1.2, 7.9, fz + 3.5 + Math.sin(k * 0.9) * 1.2], [2.6, 0.1, 0.6], [0, -k * 0.9, -0.4]); }
    if (D.yard === 'cactus') for (let i = 0; i < 6; i++) { const px = yardX[i % 3] + (i > 2 ? 1.6 : 0); cy(toon('#3f7d3a'), [px, 1, fz + 3], [0.3, 2, 0.3]); cy(toon('#3f7d3a'), [px + 0.45, 1.3, fz + 3], [0.15, 0.8, 0.15]); }
    if (D.yard === 'rocks') for (let i = 0; i < 14; i++) sp(toon(['#7c7468', '#a39a8a', '#5c564c'][i % 3]), [yardX[i % 3] + (i % 4) * 0.7, 0.2, fz + 2.5 + (i % 3) * 0.6], [0.35 + (i % 3) * 0.15, 0.25, 0.3]);
    if (D.yard === 'hedges') bx(toon('#166534'), [hx, 0.6, fz + 2.2], [hw, 1.2, 0.9]);
    if (D.yard === 'flowers') for (let i = 0; i < 20; i++) sp(toon(['#ef4444', '#facc15', '#ec4899', '#a855f7'][i % 4]), [hx - hw / 2 + 0.4 + i * hw / 20, 0.35, fz + 1.4], [0.18, 0.18, 0.18]);
    if (D.yard === 'oak') { cy(toon('#5a3a1a'), [hx - hw / 2 - 3, 2, fz + 4], [0.5, 4, 0.5]); sp(toon('#2f6b2a'), [hx - hw / 2 - 3, 5.2, fz + 4], [3, 2.4, 3]); }
    if (D.yard === 'fountain') { cy(toon('#d6d3d1', { spec: 1 }), [hx, 0.3, fz + 5], [2, 0.6, 2]); cy(W3.mat('#38bdf8', { alpha: 0.7, blend: true, spec: 3 }), [hx, 0.62, fz + 5], [1.8, 0.05, 1.8]); cy(toon('#d6d3d1'), [hx, 1.2, fz + 5], [0.2, 1.8, 0.2]); sp(W3.mat('#bae6fd', { alpha: 0.6, blend: true }), [hx, 2.2, fz + 5], [0.5, 0.4, 0.5]); }
    if (D.yard === 'lions') for (const s of [-1, 1]) { bx(toon('#e5e7eb'), [hx + s * 2, 0.6, fz + 1.8], [1, 1.2, 1]); sp(toon('#d4a72c', { spec: 2.4 }), [hx + s * 2, 1.7, fz + 1.8], [0.5, 0.6, 0.7]); }
    if (D.yard === 'gnomes') for (let i = 0; i < 12; i++) { const px = hx - hw / 2 + 0.5 + (i % 6) * 1.3, pz = fz + 2.5 + Math.floor(i / 6); cy(toon('#2563eb'), [px, 0.25, pz], [0.15, 0.5, 0.15]); add(m('crCone', cylinder(0.01, 1, 1, 10)), toon('#dc2626'), [px, 0.5, pz], [0, 0, 0], [0.15, 0.35, 0.15]); }
    if (D.lights === 'string') for (let i = 0; i < 24; i++) sp(neon(['#fde68a', '#fca5a5', '#a5f3fc'][i % 3]), [hx - hw / 2 + i * hw / 23, hh - 0.2 - Math.sin(i / 23 * Math.PI * 4) * 0.15, fz + 0.2], [0.09, 0.09, 0.09]);
    if (D.lights === 'neon') { bx(neon('#ff2e9a'), [hx, hh - 0.05, fz + 0.12], [hw, 0.08, 0.04]); bx(neon('#22d3ee'), [gx0 + gw / 2, gh - 0.05, 2.3], [gw, 0.08, 0.04]); }
    if (D.lights === 'spots') for (const px of [hx - hw / 3, hx + hw / 3]) add(m('crCone', cylinder(0.01, 1, 1, 10)), W3.mat('#fff7d6', { unlit: true, alpha: 0.18, blend: true }), [px, 0, fz + 1.2], [0.25, 0, 0], [1.4, hh, 0.5]);
    if (D.lights === 'tiki') for (let i = 0; i < 6; i++) { const px = gx0 + 0.6 + i * gw / 5; cy(toon('#7c5a3a'), [px, 0.9, 11], [0.06, 1.8, 0.06]); sp(neon('#f97316'), [px, 1.95, 11], [0.14, 0.22, 0.14]); }
    if (D.lights === 'lanterns') for (let i = 0; i < 5; i++) bx(neon('#fbbf24'), [hx - hw / 2 + 0.6 + i * (hw - 1.2) / 4, 2.6, fz + 0.2], [0.25, 0.35, 0.25]);
    if (D.lights === 'laser') for (let i = 0; i < 4; i++) bx(neon(['#22c55e', '#ef4444', '#3b82f6', '#a855f7'][i]), [hx, hh + 6, fz - 1], [0.05, 12, 0.05], [0.3 * (i - 1.5), 0, 0.25 * (i - 1.5)]);
    const bkz = hz - hd / 2 - 3; // backyard is behind the house; the camera sees a corner of it
    if (D.back === 'kiddie') { cy(toon('#38bdf8'), [hx - hw / 2 - 2, 0.25, fz - 1], [1.2, 0.5, 1.2]); cy(W3.mat('#7dd3fc', { unlit: true }), [hx - hw / 2 - 2, 0.51, fz - 1], [1.1, 0.02, 1.1]); }
    if (D.back === 'pool' || H.pool) { bx(toon('#e5e7eb'), [hx - hw / 2 - 4, 0.05, hz], [5.4, 0.1, 7]); bx(W3.mat('#0ea5e9', { unlit: true }), [hx - hw / 2 - 4, 0.11, hz], [4.6, 0.02, 6.2]); }
    if (D.back === 'hottub') { cy(toon('#5a3a1a'), [hx - hw / 2 - 2.5, 0.5, fz - 2], [1.3, 1, 1.3]); cy(W3.mat('#67e8f9', { unlit: true }), [hx - hw / 2 - 2.5, 1.01, fz - 2], [1.15, 0.02, 1.15]); }
    if (D.back === 'firepit') { cy(toon('#3f3f46'), [hx - hw / 2 - 3, 0.3, fz - 1], [0.9, 0.6, 0.9]); cy(neon('#f97316'), [hx - hw / 2 - 3, 0.62, fz - 1], [0.7, 0.05, 0.7]); for (let i = 0; i < 4; i++) bx(toon('#7c2d12'), [hx - hw / 2 - 3 + Math.cos(i * 1.57) * 1.8, 0.5, fz - 1 + Math.sin(i * 1.57) * 1.8], [0.8, 1, 0.8]); }
    if (D.back === 'hoop') { cy(toon('#334155'), [gx0 + gw - 1, 2, 8.5], [0.1, 4, 0.1]); bx(toon('#f4f4f2'), [gx0 + gw - 1, 3.9, 8.2], [1.6, 1.1, 0.08]); add(m('crRim', torus(1, 0.06, 18, 6)), toon('#f97316'), [gx0 + gw - 1, 3.4, 7.7], [0, 0, 0], [0.35, 1, 0.35]); }
    if (D.back === 'grill') { bx(toon('#111'), [hx + hw / 2 - 1.5, 0.6, fz + 2], [1.4, 1.2, 0.8]); bx(toon('#9ca3af', { spec: 2 }), [hx + hw / 2 - 1.5, 1.25, fz + 2], [1.3, 0.1, 0.7]); }
    if (D.back === 'tramp') { cy(toon('#111'), [hx - hw / 2 - 3, 0.7, fz - 2], [1.8, 0.06, 1.8]); add(m('crRim', torus(1, 0.06, 18, 6)), toon('#2563eb'), [hx - hw / 2 - 3, 0.72, fz - 2], [0, 0, 0], [1.8, 1, 1.8]); }
    if (D.porch === 'rockers') for (const s of [-1, 1]) { bx(toon('#7a4a24'), [hx + s * 1.8, 0.6, fz + 0.9], [0.8, 0.12, 0.8]); bx(toon('#7a4a24'), [hx + s * 1.8, 1.1, fz + 0.55], [0.8, 1, 0.1]); }
    if (D.porch === 'couch') { bx(toon('#5a6b3a'), [hx - 2, 0.5, fz + 0.9], [2.4, 0.7, 0.9]); bx(toon('#5a6b3a'), [hx - 2, 1.1, fz + 0.5], [2.4, 0.8, 0.25]); }
    if (D.porch === 'swing') { bx(toon('#7a4a24'), [hx + 2, 1.0, fz + 0.9], [2, 0.12, 0.7]); for (const s of [-1, 1]) bx(toon('#444'), [hx + 2 + s * 0.9, 2.1, fz + 0.9], [0.03, 2.2, 0.03]); }
    if (D.porch === 'hammock') add(m('crRim', torus(1, 0.06, 18, 6)), toon('#e11d48'), [hx + 2, 1, fz + 1], [Math.PI / 2, 0, 0], [1.4, 1, 0.3]);
    if (D.porch === 'bbq') { for (let i = 0; i < 3; i++) bx(toon('#9ca3af'), [hx - 2.5 + i * 1.1, 0.5, fz + 1.2], [0.7, 0.08, 0.7]); bx(toon('#1d4ed8'), [hx + 1.5, 0.35, fz + 1.2], [0.9, 0.7, 0.6]); }
    const myName = (a.state().set.name || 'Player').toUpperCase().slice(0, 14);
    if (D.sign === 'name' || D.sign === 'oot') { const t = D.sign === 'name' ? myName : 'OUT OF TOWN', st = W3.canvasTex('crSign_' + t, 512, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '900 64px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ff2e9a'; x.shadowBlur = 22; x.fillStyle = '#fff'; x.fillText(t, w / 2, h / 2); });
      add(m('thPlate', G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: st, unlit: true, blend: true, twoSide: true }), [gx0 + gw / 2, gh + 1.1, 2.3], [Math.PI / 2, 0, 0], [Math.min(gw, 12), 1, 2.2]); }
    if (D.sign === 'flag') { cy(toon('#d6d3d1', { spec: 2 }), [hx + hw / 2 + 0.8, 3.5, fz + 4], [0.07, 7, 0.07]); bx(toon(['#c8102e', '#1e4fd8', '#f4f4f2'][0]), [hx + hw / 2 + 1.7, 6.5, fz + 4], [1.8, 1.1, 0.03]); }
    if (D.sign === 'mailbox') { cy(toon('#111'), [hx + hw / 2 + 0.5, 0.6, 10.2], [0.05, 1.2, 0.05]); bx(toon('#c9a227', { spec: 2.6 }), [hx + hw / 2 + 0.5, 1.3, 10.2], [0.6, 0.45, 0.35]); }
    X.frame = { hx, hw, gx0, gw, gh }; W3.scene = sc; W3.table = W3.group(); W3.cardLayer = W3.group(); sc.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); sc.kids.push(W3.itemLayer); X.scene = sc; return sc; }
  function frame(dt) { const a = A(); if (!a || !X.frame) return; X.t += dt; const f = X.frame, l = f.hx - f.hw / 2 - 3, r = f.gx0 + f.gw + 3, cx = (l + r) / 2, wd = r - l, s = Math.sin(X.t * 0.15);
    a.camTo([cx + s * wd * 0.1, 4.5 + wd * 0.16, 8 + wd * 0.5], X.hide ? [cx, 1.5, -1] : [cx, -1.6 + f.gh * 0.2, -1], 48); try { const R = a.R(); if (R) R.cam.far = 400; } catch (e) {} }

  // ---------- the sheet: Garage / House / Decorate / Stash ----------
  function ui() { let u = document.getElementById('crUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'crUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff'; document.body.appendChild(u); paint(); }
  function paint() { const u = document.getElementById('crUI'), a = A(); if (!u || !a) return; const S = a.state(), c = crib(), H = houseOf(c.house), n = cap(c), cars = c.cars || [];
    const T = [['garage', '🚗 Garage'], ['house', '🏠 House'], ['deco', '🎨 Decorate'], ['stash', '🧳 Stash']]; let body = '';
    const carName = cfg => (CARS.byId('c_car', CARS.cfgOf(cfg).c_car) || [0, 'Car'])[1];
    if (X.tab === 'garage') { const lv = c.lvl || 0, cur = CARS.cfgOf(S.car), curOk = cur.c_car !== 'hoop1' || Object.keys(S.car || {}).length > 1;
      body = '<p style="margin:0 0 6px">Garage level <b>' + (lv + 1) + '/10</b> · <b>' + cars.length + '/' + n + '</b> cars · 🏍️ ' + (c.bikes || []).length + '/' + (2 * n) + ' bikes</p>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">' + (curOk ? '<button class="btn green" id="crPark" style="flex:1;min-width:150px">🅿️ Park ' + esc(carName(S.car)) + ' here</button>' : '') + (S.bike && root.BIKES ? '<button class="btn" id="crParkB" style="flex:1;min-width:150px">🏍️ Park your bike here</button>' : '') +
        (lv < 9 ? '<button class="btn purple" id="crUp" style="flex:1;min-width:150px">⬆️ Bigger garage (' + CAP[lv + 1] + ' cars) · ' + coin(UPG[lv + 1]) + '</button>' : '') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:22vh;overflow-y:auto">' + cars.map((cfg, i) => '<button class="btn ghost" data-car="' + i + '" style="display:block;width:100%;text-align:left;font-size:13px;padding:7px 9px">🚗 <b>' + esc(carName(cfg)) + '</b><br><small>Bay ' + (i + 1) + ' · tap to drive it</small></button>').join('') +
        (c.bikes || []).map((id, i) => { const b = root.BIKES && root.BIKES.byId(id); return b ? '<button class="btn ghost" data-bike="' + i + '" style="display:block;width:100%;text-align:left;font-size:13px;padding:7px 9px">🏍️ <b>' + esc(b.name) + '</b><br><small>On the rack · tap to ride it</small></button>' : ''; }).join('') + '</div>' + (!cars.length && !(c.bikes || []).length ? '<p class="sub" style="margin:6px 0 0">Nothing parked yet. Park what you drive and it waits here, parts and all.</p>' : ''); }
    else if (X.tab === 'house') { const L = HOUSES.filter(h => h.tier === X.tier), pk = X.peek ? houseOf(X.peek) : null;
      body = '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:6px">' + TIERS.map((t, i) => '<button class="btn ' + (i === X.tier ? 'green' : 'ghost') + '" data-tier="' + i + '" style="width:auto;padding:6px 10px;white-space:nowrap">' + t[1] + '</button>').join('') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;max-height:20vh;overflow-y:auto">' + L.map(h => '<button class="btn ' + (h.id === (X.peek || c.house) ? 'purple' : 'ghost') + '" data-h="' + h.id + '" style="display:block;width:100%;text-align:left;font-size:13px;padding:7px 9px"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + h.wall + ';border:1px solid #fff;margin-right:4px"></span><b>' + esc(h.name) + '</b><br><small>' + h.floors + ' floor' + (h.floors > 1 ? 's' : '') + (h.pool ? ' · pool' : '') + ' · ' + (c.owned && c.owned[h.id] ? (h.id === c.house ? '✅ you live here' : '✅ yours') : coin(h.price)) + '</small></button>').join('') + '</div>' +
        (pk ? '<button class="btn green" id="crHouse" style="width:100%;margin-top:8px">' + (c.owned && c.owned[pk.id] ? (pk.id === c.house ? '✅ You live here' : '🏠 Move into this one') : '💰 Buy it · ' + coin(pk.price)) + '</button>' : '<p class="sub" style="margin:6px 0 0">Tap one to see it on your lot.</p>'); }
    else if (X.tab === 'deco') { const k = X.sub, L = DECO[k][1], cur = (c.deco || {})[k] || L[0][0], pk = X.peekDeco && X.peekDeco[k];
      body = '<div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:6px">' + Object.keys(DECO).map(q => '<button class="btn ' + (q === k ? 'green' : 'ghost') + '" data-sub="' + q + '" style="width:auto;padding:6px 10px;white-space:nowrap">' + DECO[q][0] + '</button>').join('') + '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:6px;max-height:20vh;overflow-y:auto">' + L.map(it => { const own = !it[2] || !!(c.decoOwn && c.decoOwn[k + ':' + it[0]]); return '<button class="btn ' + (it[0] === (pk || cur) ? 'purple' : 'ghost') + '" data-d="' + it[0] + '" style="display:block;width:100%;text-align:left;font-size:13px;padding:7px 9px">' + (k === 'paint' && it[0][0] === '#' ? '<span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:' + it[0] + ';border:1px solid #fff;margin-right:4px"></span>' : '') + '<b>' + esc(it[1]) + '</b><br><small>' + (own ? (it[0] === cur ? '✅ up' : '✅ yours') : coin(it[2])) + '</small></button>'; }).join('') + '</div>' +
        (pk ? (() => { const it = L.find(x => x[0] === pk), own = !it[2] || !!(c.decoOwn && c.decoOwn[k + ':' + pk]); return '<button class="btn green" id="crDeco" style="width:100%;margin-top:8px">' + (own ? '✅ Put it up' : '💰 Buy & put it up · ' + coin(it[2])) + '</button>'; })() : '<p class="sub" style="margin:6px 0 0">Tap one to see it on your lot.</p>'); }
    else { const st = c.stash, h = a.hustle();
      body = '<p style="margin:0 0 6px">🧳 Out here nobody can touch it: no raids, no street cops.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:14px;margin-bottom:8px"><div style="background:rgba(255,255,255,.07);border-radius:10px;padding:8px"><b>In the stash</b><br>' + coin(st.coins) + '<br>📦 ' + (st.packs || 0) + ' packs · 🧱 ' + (st.bricks || 0) + ' bricks</div><div style="background:rgba(255,255,255,.07);border-radius:10px;padding:8px"><b>On you</b><br>' + coin(S.coins) + '<br>📦 ' + ((h && h.packs) || 0) + ' packs · 🧱 ' + ((h && h.bricks) || 0) + ' bricks</div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn green" id="crIn" style="flex:1">⬇️ Put coins up</button><button class="btn" id="crOut" style="flex:1">⬆️ Take coins out</button>' + (h ? '<button class="btn green" id="crInD" style="flex:1">⬇️ Put the packs & bricks up</button><button class="btn" id="crOutD" style="flex:1">⬆️ Take the packs & bricks</button>' : '') + '</div>'; }
    u.innerHTML = '<div style="position:absolute;top:max(10px,env(safe-area-inset-top));left:10px;right:10px;display:flex;gap:8px;align-items:center"><button class="btn ghost" id="crBack" style="pointer-events:auto;width:auto;padding:6px 12px">‹ Back</button><div style="flex:1;text-align:right;background:rgba(0,0,0,.55);border-radius:12px;padding:5px 10px;font-weight:800">🏡 Out of town crib · ' + esc(H.name) + ' · ' + coin(S.coins) + '</div></div>' +
      '<button class="btn ghost" id="crHide" style="position:absolute;right:10px;bottom:' + (X.hide ? 'calc(env(safe-area-inset-bottom) + 12px)' : 'auto') + ';top:' + (X.hide ? 'auto' : 'calc(max(10px,env(safe-area-inset-top)) + 44px)') + ';pointer-events:auto;width:auto;padding:6px 12px">' + (X.hide ? '⬆️ Menu' : '👀 Look') + '</button>' + '<div style="position:absolute;left:0;right:0;bottom:0;pointer-events:auto;background:linear-gradient(180deg,rgba(10,10,14,.92),#07070a);border-top:2px solid #f97316;border-radius:16px 16px 0 0;padding:10px 12px calc(12px + env(safe-area-inset-bottom));display:' + (X.hide ? 'none' : 'block') + '">' +
      '<div style="display:flex;gap:6px;margin-bottom:8px">' + T.map(t => '<button class="btn ' + (t[0] === X.tab ? 'purple' : 'ghost') + '" data-tab="' + t[0] + '" style="flex:1;padding:6px 4px;font-size:13px">' + t[1] + '</button>').join('') + '</div>' + body + '</div>';
    const on = (id, fn) => { const e = u.querySelector('#' + id); if (e) e.onclick = () => { a.sfx('click'); fn(); }; }, done = (msg) => { a.save(); a.paintCoins(); a.cloud(); if (msg) a.toast(msg, 2200); a.rebuild(); paint(); };
    const pay = n2 => { if (a.isOwner()) return true; if ((S.coins || 0) < n2) { a.toast('You need ' + coin(n2) + '.'); return false; } S.coins -= n2; return true; };
    on('crHide', () => { X.hide = !X.hide; paint(); });
    on('crBack', () => { if (X.peek || X.peekDeco) { X.peek = null; X.peekDeco = null; a.rebuild(); paint(); return; } root.CITY.endSub(); });
    u.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { a.sfx('click'); X.tab = b.dataset.tab; const re = X.peek || X.peekDeco; X.peek = null; X.peekDeco = null; if (re) a.rebuild(); paint(); });
    on('crPark', () => { if (cars.length >= n) { a.toast('The garage is full. Upgrade it or take one out.'); return; } cars.push(JSON.parse(JSON.stringify(S.car || {}))); c.cars = cars; S.car = { c_car: 'hoop1' }; done('🅿️ Parked. You’re in the hooptie till you take one out.'); });
    on('crParkB', () => { c.bikes = c.bikes || []; if (c.bikes.length >= 2 * n) { a.toast('The bike rack is full.'); return; } c.bikes.push(S.bike); S.bike = null; done('🏍️ On the rack.'); });
    on('crUp', () => { const lv = c.lvl || 0; if (lv >= 9 || !pay(UPG[lv + 1])) return; c.lvl = lv + 1; a.sfx('win'); done('⬆️ The garage holds ' + CAP[c.lvl] + ' cars now.'); });
    u.querySelectorAll('[data-car]').forEach(b => b.onclick = () => { a.sfx('click'); const i = +b.dataset.car, take = cars[i], cur = CARS.cfgOf(S.car), park = cur.c_car !== 'hoop1' || Object.keys(S.car || {}).length > 1; cars.splice(i, 1); if (park) cars.splice(i, 0, JSON.parse(JSON.stringify(S.car))); S.car = take; c.cars = cars; done('🚗 You’re driving the ' + carName(take) + (park ? '. Yours took its spot.' : '.')); });
    u.querySelectorAll('[data-bike]').forEach(b => b.onclick = () => { a.sfx('click'); const i = +b.dataset.bike, take = c.bikes[i]; c.bikes.splice(i, 1); if (S.bike) c.bikes.splice(i, 0, S.bike); S.bike = take; done('🏍️ You’re riding it.'); });
    u.querySelectorAll('[data-tier]').forEach(b => b.onclick = () => { a.sfx('click'); X.tier = +b.dataset.tier; paint(); });
    u.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { a.sfx('click'); X.peek = b.dataset.h === c.house ? null : b.dataset.h; a.rebuild(); paint(); });
    on('crHouse', () => { const h = houseOf(X.peek); c.owned = c.owned || {}; if (!c.owned[h.id]) { if (!pay(h.price)) return; c.owned[h.id] = 1; a.sfx('win'); } c.house = h.id; X.peek = null; done('🏠 Welcome home: ' + h.name + '.'); });
    u.querySelectorAll('[data-sub]').forEach(b => b.onclick = () => { a.sfx('click'); X.sub = b.dataset.sub; if (X.peekDeco) { X.peekDeco = null; a.rebuild(); } paint(); });
    u.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { a.sfx('click'); X.peekDeco = { [X.sub]: b.dataset.d }; a.rebuild(); paint(); });
    on('crDeco', () => { const k = X.sub, v = X.peekDeco[k], it = DECO[k][1].find(x => x[0] === v); c.decoOwn = c.decoOwn || {}; if (it[2] && !c.decoOwn[k + ':' + v]) { if (!pay(it[2])) return; c.decoOwn[k + ':' + v] = 1; a.sfx('win'); } c.deco = c.deco || {}; c.deco[k] = v; X.peekDeco = null; done('🎨 Looks good.'); });
    const amt = async (title, max) => { const opts = [1000, 10000, 100000, 1000000].filter(v => v <= max); const i = await a.dialog('<h3>' + title + '</h3>', opts.map(v => [coin(v), 'btn']).concat(max > 0 ? [['All of it (' + coin(max) + ')', 'btn green']] : []).concat([['‹ Back', 'btn ghost']])); return i < opts.length ? opts[i] || 0 : i === opts.length && max > 0 ? max : 0; };
    on('crIn', async () => { const v = await amt('⬇️ Put coins up', Math.floor(S.coins || 0)); if (!v) return; S.coins -= v; c.stash.coins = (c.stash.coins || 0) + v; done('🧳 ' + coin(v) + ' put up.'); });
    on('crOut', async () => { const v = await amt('⬆️ Take coins out', c.stash.coins || 0); if (!v) return; c.stash.coins -= v; S.coins = (S.coins || 0) + v; done('💵 ' + coin(v) + ' on you.'); });
    on('crInD', () => { const h = a.hustle(); if (!h) return; c.stash.packs = (c.stash.packs || 0) + (h.packs || 0); c.stash.bricks = (c.stash.bricks || 0) + (h.bricks || 0); h.packs = 0; h.bricks = 0; done('🧳 Put up.'); });
    on('crOutD', () => { const h = a.hustle(); if (!h) return; h.packs = (h.packs || 0) + (c.stash.packs || 0); h.bricks = (h.bricks || 0) + (c.stash.bricks || 0); c.stash.packs = 0; c.stash.bricks = 0; done('🎒 On you now.'); }); }

  root.CRIB = { open, HOUSES, DECO, CAP, UPG, _X: X };
})(window);
