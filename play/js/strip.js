/* The Strip: Velvet Boulevard. Drive your car down the strip and pull up to the stores. Every store sells its own
   exclusives: things you can't get in the closet or the garage (they show up there once you own them). */
(function (root) {
  'use strict';
  let A = null;
  const B = { on: false, x: -46, z: 2.4, h: 0, v: 0, steer: 0, gas: 0, at: null, shop: null, prev: {}, car: null, me: null };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // [id, name, tagline, color, side (-1 north / 1 south), x, building color, height, items [category, id, coins]]
  const STORES = [
    ['ice', 'Big Tony’s Ice', 'JEWELERS · NO REFUNDS', '#38bdf8', -1, -40, '#20242c', 8, [['necklace', 'n3_4', 54000], ['necklace', 'n1_2', 50000], ['earrings', 'e20_0', 45000], ['wrist', 'r5_0', 78000], ['face', 'f1_0', 42000]]],
    ['lids', 'Lids & Rags', 'HATS · DURAGS · SKULLIES', '#f59e0b', 1, -22, '#5a3a22', 6.5, [['hat', 'h9_7', 12000], ['hat', 'h16_6', 15000], ['hat', 'h5_4', 9000], ['hat', 'h6_5', 8500]]],
    ['thread', 'Thread Ave', 'FITS YOU WON’T FIND NOWHERE ELSE', '#e11d48', -1, -4, '#3a1420', 7.5, [['outfit', 'leather~flames', 9000], ['outfit', 'track~camo', 7000], ['outfit', 'suit~pinstripe', 8000], ['outfit', 'hoodie~stripes', 5500]]],
    ['low', 'Low & Slow Customs', 'RIMS · WINGS · GLOW · PIPES', '#a855f7', 1, 14, '#262130', 6, [['c_rims', 'five_candyred', 8000], ['c_spoiler', 'wing_candyblue', 4500], ['c_glow', 'solid_purple', 4000], ['c_exhaust', 'dual_gold', 3500]]],
    ['motors', 'Strip Motors', 'PRE-OWNED · CASH ONLY · NO TEST DRIVES', '#22c55e', -1, 32, '#1c2a20', 6.5, [['c_car', 'slab', 90000], ['c_car', 'donk', 115000], ['c_car', 'hearse', 135000], ['c_car', 'limo', 350000]]]];
  const ICON = { necklace: '📿', earrings: '💎', wrist: '⌚', face: '😁', hat: '🧢', outfit: '🧥', c_rims: '🛞', c_spoiler: '🪽', c_glow: '💡', c_exhaust: '💨', c_car: '🚘' };
  // register the exclusives (the closet and garage hide them until you own them)
  if (root.BOOTLEG) for (const s of STORES) for (const [cat, id, coins] of s[8]) root.BOOTLEG.add(cat, id, coins);
  const label = (cat, v) => { try { const AN = root.ANIME, W = root.WARDROBE; const L = cat === 'hat' ? AN.HATS : cat === 'necklace' ? AN.NECKLACES : cat === 'earrings' ? AN.EARRINGS : cat === 'outfit' ? AN.OUTFITS : cat === 'wrist' ? W.WRIST : cat === 'face' ? W.FACE : null; if (L) return (L.find(x => x[0] === v) || [, v])[1]; const it = root.CARS && root.CARS.byId(cat, v); return it ? it[1] : v; } catch (e) { return v; } };
  const isCar = cat => /^c_/.test(cat);

  function open() { B.on = true; B.x = -46; B.z = 2.4; B.h = 0; B.v = 0; B.at = null; B.shop = null; B.prev = {}; A.enter(); ui(); }
  function close() { B.on = false; B.shop = null; B.prev = {}; const u = document.getElementById('stUI'); if (u) u.remove(); }

  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s, par) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); (par || scene).kids.push(n); return n; }, bx = (mat, p, s, r, par) => add(m('box', G.box(1, 1, 1)), mat, p, r, s, par);
    const cy = (mat, p, s, r, par) => add(m('cylC16', (() => { const g = G.cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s, par);
    const neon = c => W3.mat(c, { unlit: true }), plate = (tex, p, r, s, par) => add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex, unlit: true, blend: true, twoSide: true }), p, r, s, par);
    // the boulevard: wide road with a gold center line, sidewalks, curbs
    add(m('stG', G.plane(1, 1)), toon('#1d2b1a'), [0, -0.02, 0], [0, 0, 0], [220, 1, 120]);
    bx(toon('#26272c', { spec: 0.4 }), [0, 0.01, 0], [160, 0.02, 10]); for (let x = -76; x < 78; x += 5) bx(neon('#facc15'), [x, 0.03, 0], [2.4, 0.02, 0.16]);
    for (const sz of [-1, 1]) { bx(toon('#a3a3a3'), [0, 0.07, sz * 6.2], [160, 0.14, 2.4]); bx(toon('#6b7280'), [0, 0.08, sz * 5.05], [160, 0.16, 0.12]); }
    // street lights with arms, and palm trees, all down the strip
    const clear = (x, sz) => !STORES.some(st => st[4] === sz && Math.abs(st[5] - x) < 6.5); // nothing planted in front of a store's door or window
    for (let x = -70; x <= 70; x += 14) for (const sz of [-1, 1]) { const lx = x + (sz > 0 ? 7 : 0); if (!clear(lx, sz)) continue; cy(toon('#2a2d33', { spec: 1 }), [lx, 3.4, sz * 5.6], [0.12, 6.8, 0.12]); bx(toon('#2a2d33'), [lx, 6.75, sz * 5.0], [0.12, 0.12, 1.3]); add(m('sph', G.sphere(8)), neon('#ffe7b0'), [lx, 6.6, sz * 4.4], [0, 0, 0], [0.32, 0.22, 0.32]);
      add(m('cone', G.cylinder(0.05, 1, 1, 12)), W3.mat('#ffe7b0', { alpha: 0.05, blend: true, unlit: true }), [lx, 0, sz * 4.4], [0, 0, 0], [2.2, 6.5, 2.2]); }
    const palm = (x, z) => { for (let i = 0; i < 6; i++) cy(toon('#7a5a3a'), [x + i * 0.06, 0.6 + i * 1.1, z], [0.22 - i * 0.015, 1.15, 0.22 - i * 0.015], [0, 0, -0.05]); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; bx(toon('#2f7a3a'), [x + 0.36 + Math.cos(a) * 1.1, 6.6, z + Math.sin(a) * 1.1], [2.4, 0.08, 0.55], [0, -a, -0.35]); } };
    for (let x = -63; x <= 63; x += 14) for (const sz of [-1, 1]) if (x + (sz > 0 ? 7 : 0) > -50 && clear(x + (sz > 0 ? 7 : 0), sz)) palm(x + (sz > 0 ? 7 : 0), sz * 7.0);
    // the stores
    B.stores = [];
    STORES.forEach((st, i) => { const [id, name, tag, col, side, x, bcol, h] = st, g = W3.group([x, 0, side * 7.8], [0, side < 0 ? 0 : Math.PI, 0]); scene.kids.push(g);
      bx(toon(bcol, { spec: 0.2 }), [0, h / 2, -3.2], [14, h, 6.4], 0, g); bx(toon('#111'), [0, h + 0.15, -3.2], [14.4, 0.3, 6.8], 0, g); // the building and its roof trim
      bx(W3.mat('#fff3d6', { unlit: true }), [-2.6, 1.9, 0.02], [6.2, 2.8, 0.06], 0, g); bx(toon('#111', { spec: 1 }), [-2.6, 1.9, 0.0], [6.6, 3.2, 0.04], 0, g); // the big lit display window
      for (let k = 0; k < 4; k++) bx(toon(col, { spec: 1 }), [-4.8 + k * 1.45, 1.1, 0.12], [0.9, 0.9, 0.5], 0, g); // display stands in the window
      bx(toon('#151515', { spec: 1.2 }), [3.6, 1.7, 0.03], [1.8, 3.4, 0.08], 0, g); bx(W3.mat(col, { unlit: true }), [3.6, 3.55, 0.06], [1.9, 0.12, 0.06], 0, g); // the door
      for (let k = 0; k < 7; k++) bx(toon(k % 2 ? '#f8fafc' : col), [-5.25 + k * 1.5, 3.95, 0.75], [1.5, 0.08, 1.6], [0.35, 0, 0], g); // striped awning
      const sign = W3.canvasTex('stSign_' + id, 1024, 200, (c, w, hh) => { c.fillStyle = '#0b0710'; c.fillRect(0, 0, w, hh); c.textAlign = 'center'; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = '#fff'; c.font = '900 96px Impact, sans-serif'; c.fillText(name.toUpperCase(), w / 2, 108); c.shadowBlur = 8; c.fillStyle = col; c.font = '800 38px system-ui'; c.fillText(tag, w / 2, 168); });
      plate(sign, [0, h - 1.4, 0.06], [Math.PI / 2, 0, 0], [12, 1, 2.35], g); bx(toon('#111'), [0, h - 1.4, 0.0], [12.4, 2.6, 0.08], 0, g);
      bx(neon(col), [0, 0.2, 0.08], [13.6, 0.08, 0.06], 0, g); // neon strip along the bottom
      B.stores.push({ st, x, z: side * 7.8, side, at: [x, 0, side * 6.0] }); });
    // filler on the open lots: a pawn shop and a closed-down spot
    const filler = (x, side, name, col, closed) => { const g = W3.group([x, 0, side * 7.8], [0, side < 0 ? 0 : Math.PI, 0]); scene.kids.push(g); bx(toon('#3a3430'), [0, 3, -3.2], [10, 6, 6.4], 0, g); bx(closed ? toon('#7a5a3a') : W3.mat('#ffe2a8', { unlit: true }), [0, 1.8, 0.03], [6, 2.6, 0.06], 0, g);
      const t = W3.canvasTex('stF_' + name, 512, 96, (c, w, hh) => { c.fillStyle = col; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = '900 54px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(name, w / 2, 66); }); plate(t, [0, 4.6, 0.05], [Math.PI / 2, 0, 0], [8, 1, 1.5], g); };
    filler(-58, 1, 'CASH 4 GOLD · PAWN', '#b45309'); filler(50, 1, 'FOR LEASE', '#3a3a3a', 1); filler(-58, -1, 'WINGS & FISH', '#b91c1c'); filler(50, -1, 'CHECKS CASHED', '#1d4ed8');
    // the arch at the start of the strip
    for (const sz of [-1, 1]) cy(toon('#2a2d33', { spec: 1 }), [-66, 4.2, sz * 6.4], [0.35, 8.4, 0.35]);
    const arch = W3.canvasTex('stArch', 1024, 160, (c, w, hh) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff2e9a'); gr.addColorStop(1, '#7c3aed'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = '900 92px Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ VELVET BLVD · THE STRIP ★', w / 2, hh / 2 + 4); });
    bx(toon('#111'), [-66, 8.4, 0], [0.3, 2.3, 13.2]); for (const sd of [-1, 1]) plate(arch, [-66 + sd * 0.17, 8.4, 0], [Math.PI / 2, sd * Math.PI / 2, 0], [13, 1, 2.1]);
    // your car (with whatever you're trying on), and you standing outside the store you're shopping at
    if (!B.shop || /^(low|motors)$/.test(B.shop.st[0])) try { const S = A.state(), cfg = root.CARS.cfgOf(Object.assign({}, S.car || {}, B.prevCar())), car = root.CARS.build(W3, cfg), cg = W3.group([B.x, 0, B.z], [0, -B.h, 0]); cg.kids.push(car); scene.kids.push(cg); B.car = { g: cg, car }; } catch (e) { B.car = null; }
    B.me = null; if (B.shop) { const s = B.shop, S = A.state(); try { const look = Object.assign({}, S.look, B.prevLook()), P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55];
      const g = W3.group([s.x + 1.2, 0.14, s.side * 6.0], [0, s.side < 0 ? 0 : Math.PI, 0]); g.kids.push(P); g.kids.push(W3.blob(1.1, 1.1, 0.5)); scene.kids.push(g); B.me = g; } catch (e) {} }
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  B.prevLook = () => { const o = {}; for (const k in B.prev) if (!isCar(k)) o[k] = B.prev[k]; return o; };
  B.prevCar = () => { const o = {}; for (const k in B.prev) if (isCar(k)) o[k] = B.prev[k]; return o; };

  // driving: same as the block. Left thumb steers, hold the right thumb for gas; let go and you roll to a stop
  function frame(dt) { if (!B.on) return; const R = A.R(); if (R) R.cam.far = 300;
    if (B.shop) { const s = B.shop, n = s.side < 0 ? 1 : -1, car = isCar(Object.keys(B.prev)[0] || '') || /^(low|motors)$/.test(s.st[0]); // looking at you (or your car) in front of the store
      if (car) A.camTo([B.x + 7, 4.2, B.z + n * 8.5], [B.x, 1.2, B.z], 50); else A.camTo([s.x + 1.2, 2.5, s.side * 6.0 + n * 4.4], [s.x + 1.2, 2.0, s.side * 6.0], 40); return; }
    const K = B.keys || {}, steer = Math.max(-1, Math.min(1, B.steer + (K.l ? -1 : 0) + (K.r ? 1 : 0))), gas = B.gas || K.u ? 1 : 0, back = K.d ? 1 : 0;
    if (gas) B.v = Math.min(20, B.v + 16 * dt); else if (back) B.v = Math.max(-6, B.v - 14 * dt); else { const s2 = Math.sign(B.v); B.v = s2 * Math.max(0, Math.abs(B.v) - 9 * dt); }
    B.h += steer * dt * 1.9 * Math.max(-1, Math.min(1, B.v / 8)); B.x += Math.cos(B.h) * B.v * dt; B.z += Math.sin(B.h) * B.v * dt;
    if (B.x < -64 || B.x > 66) { B.x = Math.max(-64, Math.min(66, B.x)); B.v *= 0.3; } if (Math.abs(B.z) > 4.0) { B.z = Math.sign(B.z) * 4.0; B.v *= 0.5; }
    if (B.car) { B.car.g.pos[0] = B.x; B.car.g.pos[2] = B.z; B.car.g.rot = [0, -B.h, 0]; try { root.CARS.tick(B.car.car, performance.now() / 1000, dt); } catch (e) {} }
    const near = (B.stores || []).reduce((a, q) => { const d = Math.hypot(q.x - B.x, q.side * 3 - B.z); return !a || d < a.d ? { q, d } : a; }, null), at = near && near.d < 7 && Math.abs(B.v) < 3 ? near.q : null; if (at !== B.at) { B.at = at; paintAt(); paintList(); }
    const cx = Math.cos(B.h), cz = Math.sin(B.h); A.camTo([B.x - cx * 13, 8, B.z - cz * 13 + 2], [B.x + cx * 6, 1.4, B.z + cz * 6], 56); }

  function ui() { let u = document.getElementById('stUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'stUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff';
    u.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:auto"><button class="btn ghost" id="stBack" style="padding:6px 12px;width:auto">‹ Back</button><span style="background:rgba(0,0,0,.6);border-radius:12px;padding:5px 10px;font:800 13px system-ui">🌴 Velvet Blvd · The Strip</span></div>' +
      '<div id="stList" style="position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:min(240px,40vw);max-height:calc(100vh - 140px);overflow:auto;pointer-events:auto;background:rgba(10,6,16,.85);border-radius:14px;padding:6px"></div>' +
      '<div id="stSteer" style="position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));width:180px;height:110px;border-radius:55px;background:rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.25);pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center"><div id="stKnob" style="width:70px;height:70px;border-radius:50%;background:rgba(255,204,51,.85);display:flex;align-items:center;justify-content:center;font:900 22px system-ui;color:#111">⟲</div></div>' +
      '<div id="stGas" style="position:absolute;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:110px;height:110px;border-radius:50%;background:rgba(34,197,94,.75);border:3px solid #fff;pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;font:900 18px system-ui;color:#fff;text-shadow:0 1px 2px #000">GAS</div>' +
      '<div id="stAt" style="position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));pointer-events:auto"></div>';
    document.body.appendChild(u); document.getElementById('stBack').onclick = () => { if (B.shop) return leaveShop(); close(); A.back(); };
    { const st = document.getElementById('stSteer'), kn = document.getElementById('stKnob'); let sx = null; st.onpointerdown = e => { e.preventDefault(); st.setPointerCapture(e.pointerId); sx = e.clientX; }; st.onpointermove = e => { if (sx === null) return; const d = Math.max(-60, Math.min(60, e.clientX - sx)); B.steer = d / 60; kn.style.transform = 'translateX(' + d + 'px) rotate(' + d * 1.5 + 'deg)'; };
      st.onpointerup = st.onpointercancel = () => { sx = null; B.steer = 0; kn.style.transform = ''; };
      const gs = document.getElementById('stGas'); gs.onpointerdown = e => { e.preventDefault(); gs.setPointerCapture(e.pointerId); B.gas = 1; gs.style.background = 'rgba(34,197,94,1)'; }; gs.onpointerup = gs.onpointercancel = () => { B.gas = 0; gs.style.background = 'rgba(34,197,94,.75)'; }; }
    B.keys = {}; const KM = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' }; if (!B.kb) { B.kb = 1; addEventListener('keydown', e => { const k = KM[e.key.toLowerCase()]; if (k && B.on && !B.shop) { B.keys[k] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { const k = KM[e.key.toLowerCase()]; if (k) B.keys[k] = 0; }); }
    paintList(); }
  const drive = on => { for (const id of ['stSteer', 'stGas']) { const e = document.getElementById(id); if (e) e.style.display = on ? 'flex' : 'none'; } };
  function paintList() { const el = document.getElementById('stList'); if (!el) return;
    if (B.shop) { const s = B.shop.st, S = A.state();
      el.innerHTML = '<div style="font:900 14px system-ui;color:' + s[3] + ';padding:2px 4px">' + esc(s[1]) + '</div><div style="font:600 11px system-ui;opacity:.75;padding:0 4px 6px">Only sold here. Try it on first.</div>' + s[8].map(([cat, v, coins], i) => { const own = A.owned(cat, v), on = isCar(cat) ? (S.car && S.car[cat] === v) : S.look[cat] === v, trying = B.prev[cat] === v;
        return '<div style="background:' + (trying ? 'rgba(255,204,51,.18)' : 'rgba(255,255,255,.06)') + ';border-radius:10px;padding:6px 8px;margin-bottom:5px"><div style="display:flex;gap:6px;align-items:center"><span style="font-size:24px">' + ICON[cat] + '</span><b style="font-size:13px;line-height:1.15">' + esc(label(cat, v)) + '</b></div>' +
          '<div style="display:flex;gap:5px;margin-top:5px;align-items:center"><span style="font:800 12px system-ui;flex:1">' + (own ? '✅ Yours' : A.coinHtml(coins, 1)) + '</span><button class="btn ghost" data-try="' + i + '" style="padding:4px 8px;font-size:12px;width:auto">' + (trying ? '🙈 Off' : '👀 Try') + '</button>' +
          (own ? '<button class="btn' + (on ? ' ghost' : ' green') + '" data-wear="' + i + '" style="padding:4px 8px;font-size:12px;width:auto">' + (on ? 'On' : 'Wear') + '</button>' : '<button class="btn green" data-buy="' + i + '" style="padding:4px 8px;font-size:12px;width:auto">Buy</button>') + '</div></div>'; }).join('');
      const it = i => s[8][+i];
      for (const b of el.querySelectorAll('[data-try]')) b.onclick = () => { const [cat, v] = it(b.dataset.try); if (B.prev[cat] === v) delete B.prev[cat]; else { B.prev = {}; B.prev[cat] = v; } A.rebuild(); paintList(); };
      for (const b of el.querySelectorAll('[data-buy]')) b.onclick = () => { const [cat, v] = it(b.dataset.buy); A.buy(cat, v, label(cat, v), () => { A.wear(cat, v); B.prev = {}; A.rebuild(); paintList(); }); setTimeout(paintList, 400); };
      for (const b of el.querySelectorAll('[data-wear]')) b.onclick = () => { const [cat, v] = it(b.dataset.wear); A.wear(cat, v); B.prev = {}; A.rebuild(); paintList(); A.toast('Got it on.'); };
      return; }
    el.innerHTML = '<div style="font:800 12px system-ui;color:#ffcc33;padding:2px 4px 6px">🛍️ Pull up to a store</div>' + STORES.map((s, i) => '<button data-go="' + i + '" style="display:flex;width:100%;gap:6px;align-items:center;background:' + (B.at && B.at.st === s ? 'rgba(255,204,51,.25)' : 'rgba(255,255,255,.06)') + ';border:0;border-radius:10px;color:#fff;padding:6px 8px;margin-bottom:4px;font:700 13px system-ui;text-align:left"><span style="width:10px;height:10px;border-radius:50%;background:' + s[3] + '"></span>' + esc(s[1]) + '</button>').join('');
    for (const b of el.querySelectorAll('[data-go]')) b.onclick = () => { const q = (B.stores || [])[+b.dataset.go]; if (!q) return; B.x = q.x - 3; B.z = q.side * 3; B.h = 0; B.v = 0; B.at = q; paintAt(); paintList(); }; paintAt(); }
  function paintAt() { const el = document.getElementById('stAt'); if (!el) return; const q = B.at; if (!q || B.shop) { el.innerHTML = ''; return; }
    el.innerHTML = '<div style="display:flex;gap:6px;align-items:center;background:rgba(10,6,16,.86);border-radius:14px;padding:6px 10px"><b style="font-size:14px;color:' + q.st[3] + '">' + esc(q.st[1]) + '</b><button class="btn green" id="stIn" style="padding:5px 12px;font-size:13px;width:auto">🛍️ Walk in</button></div>';
    document.getElementById('stIn').onclick = () => { B.shop = q; B.prev = {}; B.v = 0; B.gas = 0; drive(false); A.rebuild(); paintList(); paintAt(); }; }
  function leaveShop() { B.shop = null; B.prev = {}; drive(true); A.rebuild(); paintList(); paintAt(); }
  root.STRIP = { attach(a) { A = a; }, open, close, build, frame, active: () => B.on, STORES, _B: B };
})(window);
