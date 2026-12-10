/* The Strip: Velvet Boulevard, a little downtown. Drive down the main drag, turn up the cross streets, pull up to the stores.
   Every store sells its own exclusives (they show up in your closet/garage once you own them). Everybody on the Strip sees
   everybody else's car live. The police have both ends of the boulevard blocked off. */
(function (root) {
  'use strict';
  let A = null;
  const B = { on: false, x: -70, z: 2, h: 0, v: 0, steer: 0, gas: 0, rev: 0, at: null, shop: null, prev: {}, car: null, me: null, ws: null, me_i: 0, roster: new Map(), others: new Map(), sent: 0, retry: 0, t: 0, warned: 0 };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // the town: main drag along x, cross streets at x = ±30, the police blockades past both ends
  const ROAD = 6.4, LANE = 3.0, PARK = 5.1, WALK = 7.6, FRONT = 9.0, CROSS = [-30, 30], CW = 4.2, END = 84, CROSS_END = 34;
  // [id, name, tagline, color, side (-1 north / 1 south), x, building color, height, items [category, id, coins]]
  const STORES = [
    ['ice', 'Big Tony’s Ice', 'JEWELERS · NO REFUNDS', '#38bdf8', -1, -60, '#20242c', 8, [['necklace', 'n3_4', 54000], ['necklace', 'n1_2', 50000], ['earrings', 'e20_0', 45000], ['wrist', 'r5_0', 78000], ['face', 'f1_0', 42000]]],
    ['lids', 'Lids & Rags', 'HATS · DURAGS · SKULLIES', '#f59e0b', 1, -54, '#5a3a22', 6.5, [['hat', 'h9_7', 12000], ['hat', 'h16_6', 15000], ['hat', 'h5_4', 9000], ['hat', 'h6_5', 8500]]],
    ['thread', 'Thread Ave', 'FITS YOU WON’T FIND NOWHERE ELSE', '#e11d48', -1, 8, '#3a1420', 7.5, [['outfit', 'leather~flames', 9000], ['outfit', 'track~camo', 7000], ['outfit', 'suit~pinstripe', 8000], ['outfit', 'hoodie~stripes', 5500]]],
    ['low', 'Low & Slow Customs', 'RIMS · WINGS · GLOW · PIPES', '#a855f7', 1, -8, '#262130', 6, [['c_rims', 'five_candyred', 8000], ['c_spoiler', 'wing_candyblue', 4500], ['c_glow', 'solid_purple', 4000], ['c_exhaust', 'dual_gold', 3500]]],
    ['motors', 'Strip Motors', 'PRE-OWNED · CASH ONLY · NO TEST DRIVES', '#22c55e', -1, 58, '#1c2a20', 6.5, [['c_car', 'slab', 90000], ['c_car', 'donk', 115000], ['c_car', 'hearse', 135000], ['c_car', 'limo', 350000]]]];
  // the rest of the block: [x, side, sign, sign color, building color, height, lit?]
  const FILL = [[-74, -1, 'CASH 4 GOLD · PAWN', '#b45309', '#3a3430', 6, 1], [-44, -1, 'WINGS & FISH', '#b91c1c', '#4a2a22', 5.5, 1], [-12, -1, 'GREATER GRACE CHURCH', '#6d28d9', '#d6d0c4', 9, 0], [24, -1, 'BARBER & BRAIDS', '#0ea5e9', '#2a3340', 6, 1], [44, -1, 'FOR LEASE', '#3a3a3a', '#4a4440', 6, 0], [74, -1, 'CORNER STORE 24 HRS', '#16a34a', '#30302c', 5.5, 1],
    [-74, 1, 'SUDS LAUNDROMAT', '#0284c7', '#d4d4d8', 5.5, 1], [-40, 1, 'CHECKS CASHED', '#1d4ed8', '#2a2a36', 6, 1], [12, 1, 'SOUL FOOD KITCHEN', '#ea580c', '#5a2a1a', 6.5, 1], [42, 1, 'GAS · SNACKS', '#dc2626', '#e5e7eb', 4.5, 1], [60, 1, 'TAX REFUND FAST', '#15803d', '#2a3a2a', 6, 1], [76, 1, 'CLOSED', '#3a3a3a', '#3a3430', 5, 0]];
  const ICON = { necklace: '📿', earrings: '💎', wrist: '⌚', face: '😁', hat: '🧢', outfit: '🧥', c_rims: '🛞', c_spoiler: '🪽', c_glow: '💡', c_exhaust: '💨', c_car: '🚘' };
  if (root.BOOTLEG) for (const s of STORES) for (const [cat, id, coins] of s[8]) root.BOOTLEG.add(cat, id, coins); // the closet and garage hide these until you own them
  const label = (cat, v) => { try { const AN = root.ANIME, W = root.WARDROBE; const L = cat === 'hat' ? AN.HATS : cat === 'necklace' ? AN.NECKLACES : cat === 'earrings' ? AN.EARRINGS : cat === 'outfit' ? AN.OUTFITS : cat === 'wrist' ? W.WRIST : cat === 'face' ? W.FACE : null; if (L) return (L.find(x => x[0] === v) || [, v])[1]; const it = root.CARS && root.CARS.byId(cat, v); return it ? it[1] : v; } catch (e) { return v; } };
  const isCar = cat => /^c_/.test(cat);
  const onRoad = (x, z) => (Math.abs(z) <= LANE && Math.abs(x) <= END - 4) || CROSS.some(cx => Math.abs(x - cx) <= CW - 0.6 && Math.abs(z) <= CROSS_END - 4);

  function open() { Object.assign(B, { on: true, x: -70, z: 2, h: 0, v: 0, at: null, shop: null, prev: {}, roster: new Map(), others: new Map(), retry: 0, warned: 0 }); A.enter(); ui(); connect(); }
  function close() { B.on = false; B.shop = null; B.prev = {}; const u = document.getElementById('stUI'); if (u) u.remove(); clearInterval(B.ping); try { if (B.ws) B.ws.close(); } catch (e) {} B.ws = null; }

  // ---------- everybody else on the Strip (live) ----------
  function connect() { if (!B.on) return; const f = A.fast(); if (!f) return; let ws; try { ws = window.__bwWS ? window.__bwWS('st1') : new WebSocket(f.replace(/^http/, 'ws') + '?room=st1'); } catch (e) { return; } B.ws = ws;
    ws.onopen = () => { B.retry = 0; ws.send(JSON.stringify({ t: 'join', pid: A.pid(), name: A.name(), car: JSON.stringify(A.carPack()), look: A.lookJson() })); B.sent = 0; };
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.t === 'hi') { B.me_i = m.you; B.roster = new Map((m.roster || []).filter(p => p.i !== m.you).map(p => [p.i, p])); A.rebuild(); paintWho(); }
      if (m.t === 'add' && m.p.i !== B.me_i) { B.roster.set(m.p.i, m.p); A.rebuild(); paintWho(); }
      if (m.t === 'del') { B.roster.delete(m.i); B.others.delete(m.i); A.rebuild(); paintWho(); }
      if (m.t === 'pos') { const o = B.others.get(m.i) || { x: m.x, z: m.z, h: m.h }; o.tx = m.x; o.tz = m.z; o.th = m.h; o.v = m.v; const was = o.w; o.w = m.w || ''; o.seen = performance.now(); B.others.set(m.i, o); if (was !== o.w) A.rebuild(); } };
    ws.onclose = () => { if (B.ws !== ws || !B.on) return; B.ws = null; if (++B.retry > 6) return; setTimeout(connect, 1500 * B.retry); };
    clearInterval(B.ping); B.ping = setInterval(() => { try { if (B.ws && B.ws.readyState === 1) B.ws.send('{"t":"ping"}'); } catch (e) {} }, 50000); }
  function sendPos(now) { if (!B.ws || B.ws.readyState !== 1 || now - B.sent < 140) return; B.sent = now; try { B.ws.send(JSON.stringify({ t: 'pos', x: B.x, z: B.z, h: B.h, v: B.v, w: B.shop ? B.shop.st[0] : '' })); } catch (e) {} }
  function paintWho() { const el = document.getElementById('stWho'); if (el) el.textContent = '👥 ' + (B.roster.size + 1) + ' on the Strip'; }

  // ---------- the town ----------
  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const add = (mesh, mat, p, r, s, par) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); (par || scene).kids.push(n); return n; }, bx = (mat, p, s, r, par) => add(m('box', G.box(1, 1, 1)), mat, p, r, s, par);
    const cy = (mat, p, s, r, par) => add(m('cylC16', (() => { const g = G.cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s, par);
    const sph = (mat, p, s, par) => add(m('sph', G.sphere(10)), mat, p, [0, 0, 0], s, par);
    const neon = c => W3.mat(c, { unlit: true }), plate = (tex, p, r, s, par) => add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex, unlit: true, blend: true, twoSide: true }), p, r, s, par);
    B.anim = [];
    const petCfg = (() => { try { const c = root.PETS && root.PETS.cfgOf(A.state().pet); return c && c.p_pet !== 'none' ? c : null; } catch (e) { return null; } })(), petNode = k => { try { const g = root.PETS.build(W3, petCfg); g.scl = [k, k, k]; return g; } catch (e) { return null; } };
    const npcAt = (look, at, ry, scl) => { try { const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); const k = scl || 0.55; P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k]; const g = W3.group(at, [0, ry || 0, 0]); g.kids.push(P); g.kids.push(W3.blob(1.1, 1.1, 0.5)); scene.kids.push(g); return { g, P }; } catch (e) { return null; } };
    if (B.shop) { interior(); W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer); return scene; }
    // ---------- inside a store: a real room for every store ----------
    function interior() { const st = B.shop.st, id = st[0], col = st[3], carShop = /^(low|motors)$/.test(id), AN = root.ANIME;
      const fl = W3.canvasTex('stIn_' + id, 256, 256, (x, w, h) => { const base = { ice: ['#0b0b10', '#1a1a22'], lids: ['#6b4a2e', '#5a3c24'], thread: ['#8a8a86', '#7a7a76'], low: ['#2a2a2e', '#1f1f23'], motors: ['#e5e7eb', '#d1d5db'] }[id]; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (id === 'lids' ? j % 2 : (i + j) % 2) ? base[0] : base[1]; x.fillRect(i * 32, j * 32, 32, 32); } });
      add(m('stInF', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: fl, spec: id === 'ice' || id === 'motors' ? 2 : 0.3, shin: 120 }), [0, 0, -3], [0, 0, 0], [24, 1, 18]);
      const wallC = { ice: '#14141c', lids: '#3a2a1e', thread: '#e7e2d6', low: '#2b2f36', motors: '#f1f5f9' }[id], wm = toon(wallC, { spec: 0.1 });
      bx(wm, [0, 4, -11], [24, 8, 0.3]); bx(wm, [-11, 4, -3], [0.3, 8, 18]); bx(wm, [11, 4, -3], [0.3, 8, 18]); bx(toon('#0d0d10'), [0, 8, -3], [24, 0.3, 18]);
      for (let i = 0; i < 4; i++) bx(neon('#fff7e0'), [-6 + i * 4, 7.8, -4], [2.6, 0.08, 0.5]); // ceiling lights
      const sign = W3.canvasTex('stSign_' + id, 1024, 200, (c, w, hh) => { c.fillStyle = '#0b0710'; c.fillRect(0, 0, w, hh); c.textAlign = 'center'; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = '#fff'; c.font = '900 96px Impact, sans-serif'; c.fillText(st[1].toUpperCase(), w / 2, 108); c.shadowBlur = 8; c.fillStyle = col; c.font = '800 38px system-ui'; c.fillText(st[2], w / 2, 168); });
      plate(sign, [0, 6.3, -10.8], [Math.PI / 2, 0, 0], [10, 1, 1.95]); bx(neon(col), [0, 0.15, -10.8], [23, 0.08, 0.06]);
      const clerk = look => npcAt(Object.assign(AN.randomLook(), look || {}), [0, 0, -8.6], 0);
      if (id === 'ice') { // glass jewelry counters in a U, gold trim, the iced-out stuff glinting inside, a mirror
        const glass = W3.mat('#cfe8ff', { alpha: 0.28, blend: true, spec: 3, shin: 240 }), gold = toon('#d4af37', { spec: 2.6 });
        for (const [x, z, w2, d2] of [[-7, -3, 2, 9], [7, -3, 2, 9], [0, -7.2, 10, 2]]) { bx(toon('#101014', { spec: 1 }), [x, 0.55, z], [w2, 1.1, d2]); bx(glass, [x, 1.55, z], [w2, 0.9, d2]); bx(gold, [x, 2.02, z], [w2 + 0.06, 0.05, d2 + 0.06]); bx(neon('#fff7e0'), [x, 1.13, z], [w2 - 0.2, 0.03, d2 - 0.2]);
          for (let k = 0; k < 6; k++) { const px = x + (w2 > 3 ? -w2 / 2 + 1 + k * (w2 - 2) / 5 : 0), pz = z + (d2 > 3 ? -d2 / 2 + 1 + k * (d2 - 2) / 5 : 0); add(m('stTor', G.torus(0.32, 0.06, 18, 8)), gold, [px, 1.25, pz], [Math.PI / 2, 0, 0], [1, 1, 1]); sph(neon('#eaf8ff'), [px, 1.3, pz + 0.3], [0.1, 0.1, 0.1]); } }
        bx(W3.mat('#cfe3f0', { spec: 3, shin: 200 }), [-10.8, 3.2, -6], [0.05, 4, 3]); clerk({ g: 'boy', outfit: 'suit~plain', necklace: 'n1_0' }); }
      else if (id === 'lids') { // walls of hats on shelves, a counter
        for (const [x, z, ry, len] of [[0, -10.7, 0, 18], [-10.7, -3, Math.PI / 2, 12], [10.7, -3, -Math.PI / 2, 12]]) { const g = W3.group([x, 0, z], [0, ry, 0]); scene.kids.push(g);
          for (let r2 = 0; r2 < 3; r2++) { bx(toon('#5a3c24'), [0, 1.6 + r2 * 1.5, 0.4], [len, 0.1, 0.8], 0, g); for (let k = 0; k < Math.floor(len / 1.3); k++) { const hc = ['#e11d48', '#111', '#f59e0b', '#2563eb', '#16a34a', '#f8fafc', '#7c3aed'][(k + r2 * 3) % 7], hx = -len / 2 + 0.8 + k * 1.3;
            g.kids.push(W3.node(m('sph', G.sphere(10)), toon(hc), [hx, 1.72 + r2 * 1.5, 0.45], [0, 0, 0], [0.42, 0.34, 0.42])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon(hc), [hx, 1.67 + r2 * 1.5, 0.82], [0, 0, 0], [0.7, 0.04, 0.4])); } } }
        bx(toon('#3a2010', { spec: 0.6 }), [6, 0.6, -7.2], [5, 1.2, 1.4]); { const c = clerk({ g: 'girl', outfit: 'track~plain', hat: 'h1_0' }); if (c) c.g.pos = [6, 0, -8.8]; } }
      else if (id === 'thread') { // clothing racks with the fits hanging, a fitting room, a mirror
        const rack = (x, z, ry) => { const g = W3.group([x, 0, z], [0, ry, 0]); scene.kids.push(g); for (const sx of [-1.8, 1.8]) g.kids.push(W3.node(m('cylC16', (() => { const q = G.cylinder(1, 1, 1, 16); q.P = q.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return q; })()), toon('#c0c0c0', { spec: 2 }), [sx, 1.4, 0], [0, 0, 0], [0.05, 2.8, 0.05]));
          g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#c0c0c0', { spec: 2 }), [0, 2.75, 0], [0, 0, 0], [3.7, 0.06, 0.06])); for (let k = 0; k < 7; k++) g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon(['#e11d48', '#111827', '#f59e0b', '#1d4ed8', '#16a34a', '#f8fafc', '#7c3aed'][(k + Math.round(x)) % 7]), [-1.5 + k * 0.5, 2.0, 0], [0, 0, 0], [0.12, 1.35, 1.0])); };
        rack(-6.5, -2, Math.PI / 2); rack(-6.5, -6.5, Math.PI / 2); rack(6.5, -2, -Math.PI / 2); rack(6.5, -6.5, -Math.PI / 2); rack(0, -9, 0);
        bx(toon('#7f1d1d'), [8.5, 2.6, -10.3], [3, 5.2, 0.1]); bx(W3.mat('#cfe3f0', { spec: 3, shin: 200 }), [-10.8, 3, -9], [0.05, 4, 2.4]); { const c = clerk({ g: 'girl', outfit: 'leather~plain' }); if (c) c.g.pos = [3.5, 0, -8.6]; } }
      else { // the showroom: your car on a turntable, tools or posters on the walls
        cy(toon(id === 'low' ? '#111' : '#d1d5db', { spec: 3, shin: 200 }), [0, 0.12, -3], [5.5, 0.24, 5.5]); cy(neon(col), [0, 0.25, -3], [5.6, 0.03, 5.6]);
        if (id === 'low') { for (let k = 0; k < 10; k++) bx(toon(['#ef4444', '#9ca3af', '#facc15'][k % 3], { spec: 1.6 }), [-9 + k * 0.5, 4 + (k % 3) * 0.4, -10.8], [0.1, 1.2, 0.1], [0, 0, 0.3]); bx(toon('#9ca3af'), [7, 2.5, -10.8], [5, 5, 0.1]); for (let k = 0; k < 5; k++) cy(toon('#111'), [8.8, 0.6, -6 + k * 1.3], [0.6, 1.2, 0.6]); }
        else { for (let k = 0; k < 3; k++) bx(neon(['#fde68a', '#bbf7d0', '#bfdbfe'][k]), [-6 + k * 6, 4.4, -10.8], [3.4, 2.2, 0.05]); }
        try { const S = A.state(), cfg = root.CARS.cfgOf(Object.assign({}, S.car || {}, prevCar())), car = root.CARS.build(W3, cfg), cg = W3.group([0, 0.25, -3], [0, 0, 0]); cg.kids.push(car); scene.kids.push(cg); B.turn = cg; } catch (e) { B.turn = null; }
        { const c = clerk({ g: 'boy', outfit: id === 'low' ? 'tee~plain' : 'suit~plain' }); if (c) c.g.pos = [7, 0, -6]; } }
      // you, standing in the store (with whatever you're trying on), and anybody else shopping here
      B.me = npcAt(Object.assign({}, A.state().look, prevLook()), carShop ? [4.2, 0, 0.5] : [0, 0, 0], carShop ? -0.5 : 0);
      if (petCfg && B.petOut) { const pn = petNode(0.6); if (pn) { pn.pos = carShop ? [5.6, 0, 1.2] : [1.3, 0, 0.5]; pn.rot = [0, -0.4, 0]; scene.kids.push(pn); } } // your pet came in with you
      let n = 0; for (const [i, p] of B.roster) { const o = B.others.get(i); if (!o || o.w !== id) continue; let look = null; try { look = JSON.parse(p.look); } catch (e) {} const sx = (n % 2 ? 1 : -1) * (2.6 + Math.floor(n / 2) * 1.6); npcAt(look, [sx, 0, -1.4], sx > 0 ? -0.4 : 0.4); plateFor(W3, scene, p.name, [sx, 4.0, -1.4]); n++; }
    }
    // ground, the main drag (with a parking lane each side), the cross streets, sidewalks and crosswalks
    add(m('stG', G.plane(1, 1)), toon('#20251d'), [0, -0.02, 0], [0, 0, 0], [260, 1, 140]);
    bx(toon('#26272c', { spec: 0.4 }), [0, 0.01, 0], [END * 2 + 20, 0.02, ROAD * 2]);
    for (const cx of CROSS) bx(toon('#26272c', { spec: 0.4 }), [cx, 0.012, 0], [CW * 2, 0.02, CROSS_END * 2 + 10]);
    for (let x = -END; x < END; x += 5) if (!CROSS.some(cx => Math.abs(x + 1.2 - cx) < CW + 1)) bx(neon('#facc15'), [x + 1.2, 0.03, 0], [2.4, 0.02, 0.16]);
    for (const sz of [-1, 1]) for (let x = -END; x < END; x += 3.2) if (!CROSS.some(cx => Math.abs(x - cx) < CW + 1)) bx(neon('#d4d4d8'), [x, 0.03, sz * 4.1], [1.4, 0.02, 0.1]); // parking lane lines
    for (const cx of CROSS) for (let z = -CROSS_END; z < CROSS_END; z += 5) if (Math.abs(z) > ROAD + 2) bx(neon('#facc15'), [cx, 0.03, z + 1.2], [0.16, 0.02, 2.4]);
    const walk = (x0, x1, z) => bx(toon('#a3a3a3'), [(x0 + x1) / 2, 0.08, z], [x1 - x0, 0.16, 2.4]);
    for (const sz of [-1, 1]) { const segs = [[-END - 10, CROSS[0] - CW], [CROSS[0] + CW, CROSS[1] - CW], [CROSS[1] + CW, END + 10]]; for (const [a, b] of segs) { walk(a, b, sz * WALK); bx(toon('#6b7280'), [(a + b) / 2, 0.09, sz * (ROAD + 0.06)], [b - a, 0.18, 0.12]); } }
    for (const cx of CROSS) for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(toon('#a3a3a3'), [cx + sx * (CW + 1.2), 0.08, sz * (ROAD + 2 + (CROSS_END - ROAD - 2) / 2)], [2.4, 0.16, CROSS_END - ROAD - 2]);
    for (const cx of CROSS) for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) bx(neon('#f5f5f4'), [cx + sx * (CW + 1.0), 0.03, -ROAD + 1 + k * 2.1], [1.6, 0.02, 0.9]); // crosswalks
    for (const cx of CROSS) for (const sz of [-1, 1]) for (let k = 0; k < 4; k++) bx(neon('#f5f5f4'), [cx - CW + 1 + k * 2.1, 0.03, sz * (ROAD + 1.0)], [0.9, 0.02, 1.6]);
    // traffic lights on the corners (they actually cycle)
    for (const cx of CROSS) for (const [sx, sz] of [[-1, -1], [1, 1]]) { const px = cx + sx * (CW + 0.6), pz = sz * (ROAD + 0.6); cy(toon('#2a2d33', { spec: 1 }), [px, 2.6, pz], [0.12, 5.2, 0.12]); bx(toon('#111'), [px, 4.6, pz], [0.5, 1.5, 0.5]);
      const L = ['#ef4444', '#facc15', '#22c55e'].map((c, k) => [sph(neon(c), [px - sx * 0.27, 5.05 - k * 0.45, pz], [0.17, 0.17, 0.17]), sph(toon('#2a2a2a'), [px - sx * 0.27, 5.05 - k * 0.45, pz], [0.165, 0.165, 0.165])]); B.anim.push({ t: 'light', L, off: sx > 0 ? 0 : 6 }); }
    // street lights and palm trees down the drag (none planted in front of a door)
    const clear = (x, sz) => !STORES.some(st => st[4] === sz && Math.abs(st[5] - x) < 6.5) && !CROSS.some(cx => Math.abs(x - cx) < CW + 2);
    for (let x = -END + 4; x <= END - 4; x += 12) for (const sz of [-1, 1]) { const lx = x + (sz > 0 ? 6 : 0); if (!clear(lx, sz)) continue; cy(toon('#2a2d33', { spec: 1 }), [lx, 3.4, sz * (WALK - 1.0)], [0.12, 6.8, 0.12]); bx(toon('#2a2d33'), [lx, 6.75, sz * (WALK - 1.6)], [0.12, 0.12, 1.3]); sph(neon('#ffe7b0'), [lx, 6.6, sz * (WALK - 2.2)], [0.32, 0.22, 0.32]); }
    const palm = (x, z) => { for (let i = 0; i < 6; i++) cy(toon('#7a5a3a'), [x + i * 0.06, 0.6 + i * 1.1, z], [0.22 - i * 0.015, 1.15, 0.22 - i * 0.015], [0, 0, -0.05]); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; bx(toon('#2f7a3a'), [x + 0.36 + Math.cos(a) * 1.1, 6.6, z + Math.sin(a) * 1.1], [2.4, 0.08, 0.55], [0, -a, -0.35]); } };
    for (let x = -END + 10; x <= END - 10; x += 12) for (const sz of [-1, 1]) { const px = x + (sz > 0 ? 6 : 0); if (px > -64 && clear(px, sz) && clear(px + 2, sz) && clear(px - 2, sz)) palm(px, sz * (WALK + 0.95)); }
    // a bus stop, trash cans
    bx(toon('#2a2d33'), [-20, 1.3, WALK + 1.1], [3.4, 2.6, 0.08]); bx(W3.mat('#cfe3f0', { alpha: 0.45, blend: true }), [-20, 1.6, WALK + 1.05], [3.2, 2.0, 0.03]); bx(toon('#1d4ed8'), [-20, 2.75, WALK + 0.75], [3.6, 0.12, 0.9]); bx(toon('#7a5a3a'), [-20, 0.6, WALK + 0.8], [3, 0.12, 0.5]);
    for (const [x, sz] of [[-36, -1], [18, -1], [36, 1], [-66, 1]]) cy(toon('#14532d', { spec: 0.6 }), [x, 0.7, sz * (WALK + 1.0)], [0.4, 1.4, 0.4]);
    // a storefront (faces the street): building, roof trim, lit window, door, striped awning, the neon sign
    const front = (x, side, w, h, bcol, col, signTex, lit, store) => { const g = W3.group([x, 0, side * FRONT], [0, side < 0 ? 0 : Math.PI, 0]); scene.kids.push(g);
      bx(toon(bcol, { spec: 0.2 }), [0, h / 2, -3.2], [w, h, 6.4], 0, g); bx(toon('#111'), [0, h + 0.15, -3.2], [w + 0.4, 0.3, 6.8], 0, g);
      bx(lit ? W3.mat('#fff3d6', { unlit: true }) : toon('#3a3a3a'), [-w * 0.18, 1.9, 0.02], [w * 0.44, 2.8, 0.06], 0, g); bx(toon('#111', { spec: 1 }), [-w * 0.18, 1.9, 0.0], [w * 0.44 + 0.4, 3.2, 0.04], 0, g);
      if (store) for (let k = 0; k < 4; k++) bx(toon(col, { spec: 1 }), [-w * 0.18 - 2.2 + k * 1.45, 1.1, 0.12], [0.9, 0.9, 0.5], 0, g);
      bx(toon('#151515', { spec: 1.2 }), [w * 0.26, 1.7, 0.03], [1.8, 3.4, 0.08], 0, g); bx(W3.mat(col, { unlit: true }), [w * 0.26, 3.55, 0.06], [1.9, 0.12, 0.06], 0, g);
      if (store) for (let k = 0; k < 7; k++) bx(toon(k % 2 ? '#f8fafc' : col), [-w * 0.375 + k * (w * 0.75 / 6.4), 3.95, 0.75], [w * 0.75 / 6.4, 0.08, 1.6], [0.35, 0, 0], g);
      for (let r = 0; r < Math.floor((h - 4.4) / 1.6); r++) for (let k = 0; k < Math.floor(w / 2.4); k++) bx(r * 7 + k * 3 + x % 5 > 4 && lit ? W3.mat('#ffd98a', { unlit: true }) : toon('#1a1c22'), [-w / 2 + 1.4 + k * 2.4, 5.2 + r * 1.6, 0.02], [1.2, 0.9, 0.05], 0, g); // upstairs windows
      plate(signTex, [0, store ? h - 1.4 : 4.6, 0.06], [Math.PI / 2, 0, 0], store ? [w - 2, 1, 2.35] : [w * 0.8, 1, 1.4], g); bx(toon('#111'), [0, store ? h - 1.4 : 4.6, 0.0], store ? [w - 1.6, 2.6, 0.08] : [w * 0.8 + 0.3, 1.6, 0.08], 0, g);
      bx(neon(col), [0, 0.2, 0.08], [w - 0.4, 0.08, 0.06], 0, g); return g; };
    B.stores = [];
    STORES.forEach(st => { const [id, name, tag, col, side, x, bcol, h] = st;
      const sign = W3.canvasTex('stSign_' + id, 1024, 200, (c, w, hh) => { c.fillStyle = '#0b0710'; c.fillRect(0, 0, w, hh); c.textAlign = 'center'; c.shadowColor = col; c.shadowBlur = 26; c.fillStyle = '#fff'; c.font = '900 96px Impact, sans-serif'; c.fillText(name.toUpperCase(), w / 2, 108); c.shadowBlur = 8; c.fillStyle = col; c.font = '800 38px system-ui'; c.fillText(tag, w / 2, 168); });
      front(x, side, 14, h, bcol, col, sign, 1, 1); B.stores.push({ st, x, side }); });
    FILL.forEach(([x, side, name, col, bcol, h, lit]) => { const t = W3.canvasTex('stF_' + name, 512, 96, (c, w, hh) => { c.fillStyle = col; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = '900 50px Impact, sans-serif'; c.textAlign = 'center'; c.fillText(name, w / 2, 64); }); front(x, side, 12, h, bcol, col, t, lit, 0); });
    // the skyline behind the stores: taller buildings with lit windows
    for (const sz of [-1, 1]) for (let x = -96; x <= 96; x += 13) { if (CROSS.some(cx => Math.abs(x - cx) < 8)) continue; const h = 10 + ((x * 7 + sz * 13) % 9 + 9) % 9 * 1.6, g = W3.group([x, 0, sz * 24], [0, sz < 0 ? 0 : Math.PI, 0]); scene.kids.push(g);
      bx(toon(['#2a2d36', '#3a2f2a', '#2f3a33', '#352a3a'][((x / 13) | 0) & 3]), [0, h / 2, -3], [11, h, 6], 0, g); for (let r = 0; r < Math.floor(h / 2.2); r++) for (let k = 0; k < 4; k++) if ((r * 5 + k * 3 + x) % 4) bx(W3.mat((r + k + x) % 3 ? '#ffd98a' : '#2a2d36', { unlit: (r + k + x) % 3 !== 0 }), [-3.6 + k * 2.4, 1.6 + r * 2.2, 0.02], [1.2, 1.1, 0.05], 0, g); }
    // the welcome arch
    { const ax = -END + 6; for (const sz of [-1, 1]) cy(toon('#2a2d33', { spec: 1 }), [ax, 4.4, sz * (ROAD + 0.4)], [0.35, 8.8, 0.35]);
      const arch = W3.canvasTex('stArch', 1024, 160, (c, w, hh) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff2e9a'); gr.addColorStop(1, '#7c3aed'); c.fillStyle = gr; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = '900 92px Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ VELVET BLVD · THE STRIP ★', w / 2, hh / 2 + 4); });
      bx(toon('#111'), [ax, 8.8, 0], [0.3, 2.3, ROAD * 2 + 0.6]); for (const sd of [-1, 1]) plate(arch, [ax + sd * 0.17, 8.8, 0], [Math.PI / 2, sd * Math.PI / 2, 0], [ROAD * 2 + 0.4, 1, 2.1]); }
    // the police blockades: cruisers parked across the road with their lights going, sawhorses and cones
    const block = (x, z, ry, len) => { const g = W3.group([x, 0, z], [0, ry, 0]); scene.kids.push(g); const stripe = W3.canvasTex('stSaw', 256, 32, (c, w, hh) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#f97316' : '#fafafa'; c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16, hh); c.lineTo(i * 16 - 16, hh); c.fill(); } });
      for (let k = 0; k < Math.floor(len / 3.4); k++) { const lz = -len / 2 + 1.7 + k * 3.4; bx(W3.mat([1, 1, 1], { tex: stripe }), [0.9, 1.0, lz], [0.12, 0.35, 2.8], 0, g); for (const d of [-1.2, 1.2]) bx(toon('#e5e7eb'), [0.9, 0.5, lz + d], [0.5, 1.0, 0.08], [0, 0, 0], g); }
      for (let k = 0; k < 2; k++) { try { const c = root.CARS.build(W3, root.CARS.cfgOf({ c_car: 'cruiser' })), cg = W3.group([-2.2, 0, (k ? 1 : -1) * len * 0.26], [0, k ? 0.5 : -0.5, 0]); cg.kids.push(c); g.kids.push(cg);
        bx(toon('#111'), [0, 2.35, 0], [0.5, 0.18, 1.6], 0, cg); const r = sph(neon('#ef4444'), [0, 2.5, -0.5], [0.22, 0.18, 0.3], cg), b = sph(neon('#3b82f6'), [0, 2.5, 0.5], [0.22, 0.18, 0.3], cg); B.anim.push({ t: 'cop', r, b, k }); } catch (e) {} }
      for (let k = 0; k < 6; k++) { const cz = -len / 2 + 1 + k * (len - 2) / 5; cy(toon('#f97316'), [2.4, 0.4, cz], [0.28, 0.8, 0.28], 0, g); cy(neon('#fafafa'), [2.4, 0.5, cz], [0.22, 0.12, 0.22], 0, g); } };
    block(END, 0, 0, ROAD * 2); block(-END - 2, 0, Math.PI, ROAD * 2); for (const cx of CROSS) { block(cx, -CROSS_END, -Math.PI / 2, CW * 2 + 1); block(cx, CROSS_END, Math.PI / 2, CW * 2 + 1); }
    // parked cars in the parking lanes, and a few cars cruising the other way
    const rc = root.CARS.randomCar || (() => ({}));
    B.cars2 = []; [[-66, -1], [-36, 1], [-18, -1], [20, 1], [40, -1], [70, 1]].forEach(([x, sz], k) => { B.cars2.push({ x, z: sz * PARK }); try { const c = root.CARS.build(W3, root.CARS.cfgOf(rc(300 + k * 17))), cg = W3.group([x, 0, sz * PARK], [0, sz < 0 ? Math.PI : 0, 0]); cg.kids.push(c); scene.kids.push(cg); } catch (e) {} });
    B.npcCars = []; for (let k = 0; k < 3; k++) try { const c = root.CARS.build(W3, root.CARS.cfgOf(rc(500 + k * 23))), cg = W3.group([60 - k * 52, 0, -1.9], [0, Math.PI, 0]); cg.kids.push(c); scene.kids.push(cg); B.npcCars.push({ g: cg, car: c, x: 60 - k * 52, sp: 5 + k }); } catch (e) {}
    // people walking the sidewalks
    B.walkers = []; for (let k = 0; k < 6; k++) try { const look = root.ANIME.randomLook(), P = W3.buildPlayer(look), sz = k % 2 ? 1 : -1, dir = k % 3 ? 1 : -1; P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55];
      const g = W3.group([-70 + k * 27, 0.16, sz * (dir > 0 ? WALK - 0.55 : WALK + 0.05)], /* each way has its own lane, clear of the poles, trees and benches */ [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]); g.kids.push(P); g.kids.push(W3.blob(1, 1, 0.45)); scene.kids.push(g); B.walkers.push({ g, P, dir, sp: 1.6 + (k % 3) * 0.3, ph: k }); } catch (e) {}
    // your car (with whatever you're trying on), and you outside the store you're shopping at
    try { const S = A.state(), cfg = root.CARS.cfgOf(Object.assign({}, S.car || {}, prevCar())), car = root.CARS.build(W3, cfg), cg = W3.group([B.x, 0, B.z], [0, -B.h, 0]); cg.kids.push(car); scene.kids.push(cg); B.car = { g: cg, car }; if (petCfg && !(B.petOut && B.walk)) { const pn = petNode(0.42); if (pn) { pn.pos = [0.15, 1.05, 0.42]; pn.rot = [0, Math.PI / 2, 0]; cg.kids.push(pn); } } } catch (e) { B.car = null; } // your pet rides shotgun
    const person = (look, x, side, plateName) => { try { const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * 0.55, 0]; P.scl = [0.55, 0.55, 0.55];
      const g = W3.group([x, 0.16, side * WALK], [0, side < 0 ? 0 : Math.PI, 0]); g.kids.push(P); g.kids.push(W3.blob(1.1, 1.1, 0.5)); scene.kids.push(g); if (plateName) plateFor(W3, scene, plateName, [x, 4.0, side * WALK]); return g; } catch (e) { return null; } };
    B.me = null; if (B.walk) { const q = B.walk.q, look = Object.assign({}, A.state().look); B.walk.node = npcAt(look, [B.x, 0.16, q.side * (ROAD + 0.4)], q.side < 0 ? Math.PI : 0); B.walk.pet = petCfg && B.petOut ? petNode(0.6) : null; if (B.walk.pet) scene.kids.push(B.walk.pet); } // walking from the car to the door
    // everybody else: their car where they're driving, or them standing outside the store they're in
    for (const [i, p] of B.roster) { const o = B.others.get(i) || (B.others.set(i, { x: -70, z: -2, h: 0, tx: -70, tz: -2, th: 0, w: '' }), B.others.get(i)); o.node = null; o.plate = null;
      const shopAt = o.w && B.stores.find(s => s.st[0] === o.w);
      if (shopAt) { let look = null; try { look = JSON.parse(p.look); } catch (e) {} person(look, shopAt.x - 1.6 - (i % 3) * 1.1, shopAt.side, p.name); continue; }
      let cfg = null; try { cfg = root.CARS.unpack(JSON.parse(p.car)); } catch (e) {} try { const car = root.CARS.build(W3, cfg || root.CARS.DEFAULT), cg = W3.group([o.x, 0, o.z], [0, -o.h, 0]); cg.kids.push(car); scene.kids.push(cg); o.node = cg; o.car = car; o.plate = plateFor(W3, scene, p.name, [o.x, 3.6, o.z]); } catch (e) {} }
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  function plateFor(W3, scene, name, at) { const t = W3.canvasTex('stPl_' + name, 256, 64, (c, w, h) => { c.fillStyle = 'rgba(10,6,16,.85)'; c.beginPath(); c.roundRect ? c.roundRect(4, 8, w - 8, h - 16, 18) : c.rect(4, 8, w - 8, h - 16); c.fill(); c.fillStyle = '#ffcc33'; c.font = '800 30px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(name).slice(0, 14), w / 2, h / 2 + 1); });
    const n = W3.node(W3.m('thPlate', root.G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: t, unlit: true, blend: true, twoSide: true }), at, [Math.PI / 2, 0, 0], [2.4, 1, 0.6]); scene.kids.push(n); return n; }
  const prevLook = () => { const o = {}; for (const k in B.prev) if (!isCar(k)) o[k] = B.prev[k]; return o; };
  const prevCar = () => { const o = {}; for (const k in B.prev) if (isCar(k)) o[k] = B.prev[k]; return o; };

  // ---------- every frame ----------
  function frame(dt) { if (!B.on) return; const R = A.R(); if (R) R.cam.far = 320; const now = performance.now(); B.t += dt;
    for (const a of B.anim || []) { if (a.t === 'cop') { const on = Math.floor(B.t * 4 + a.k) % 2; a.r.hidden = !!on; a.b.hidden = !on; } else { const ph = Math.floor((B.t + a.off) % 12), st = ph < 5 ? 2 : ph < 6 ? 1 : 0; a.L.forEach((l, k) => { l[0].hidden = k !== st; }); } }
    for (const c of B.npcCars || []) { const ahead = c.x - B.x, blocked = !B.shop && Math.abs(B.z - c.g.pos[2]) < 2.6 && ahead > 0 && ahead < 8.5; // traffic brakes for you instead of driving through you
      c.v = blocked ? Math.max(0, (c.v || c.sp) - 14 * dt) : Math.min(c.sp, (c.v || 0) + 4 * dt); c.x -= c.v * dt; if (c.x < -END + 8) c.x = END - 8; c.g.pos[0] = c.x; try { root.CARS.tick(c.car, now / 1000, dt); } catch (e) {} }
    for (const w of B.walkers || []) { let x = w.g.pos[0] + w.dir * w.sp * dt; if (x > END - 2 || x < -END + 6) { w.dir = -w.dir; w.g.rot = [0, w.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]; x = Math.max(-END + 6, Math.min(END - 2, x)); w.g.pos[2] = Math.sign(w.g.pos[2]) * (w.dir > 0 ? WALK - 0.55 : WALK + 0.05); } w.g.pos[0] = x;
      const s = Math.sin((B.t + w.ph) * 6) * 0.45; try { const L = w.P.parts.legs; L[0][0].rot = [s, 0, 0]; L[1][0].rot = [-s, 0, 0]; L[0][1].rot = [Math.max(0, -s), 0, 0]; L[1][1].rot = [Math.max(0, s), 0, 0]; } catch (e) {} }
    for (const [, o] of B.others) { if (o.tx === undefined) continue; const k = Math.min(1, dt * 6); o.x += (o.tx - o.x) * k; o.z += (o.tz - o.z) * k; let dh = o.th - o.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; o.h += dh * k;
      if (o.node) { o.node.pos[0] = o.x; o.node.pos[2] = o.z; o.node.rot = [0, -o.h, 0]; if (o.plate) { o.plate.pos[0] = o.x; o.plate.pos[2] = o.z; } } }
    if (B.shop) { const car = /^(low|motors)$/.test(B.shop.st[0]); // inside the store
      const cp = car ? [9, 4.2, 6.5] : [0, 2.7, 5.6], ca = car ? [1.2, 1.4, -2.5] : [0, 2.0, -0.5]; if (B.snap && R) { R.cam.pos = cp.slice(); R.cam.at = ca.slice(); B.snap = 0; } // jump straight inside, no gliding through the walls
      if (car && B.turn) B.turn.rot = [0, (B.turn.rot[1] || 0) + dt * 0.35, 0]; A.camTo(cp, ca, car ? 52 : 46); sendPos(now); return; }
    if (B.walk) { const w = B.walk, q = w.q, dx = q.x + (q.side < 0 ? 1 : -1) * 3.64, dz = q.side * (FRONT - 0.25); w.t += dt; const k = Math.min(1, w.t / 1.6); // you get out and walk up to the door
      if (w.node) { const x = w.sx + (dx - w.sx) * k, z = w.sz + (dz - w.sz) * k; w.node.g.pos = [x, 0.16, z]; w.node.g.rot = [0, Math.atan2(dx - w.sx, dz - w.sz), 0]; const sw = Math.sin(w.t * 9) * 0.5; try { const L = w.node.P.parts.legs; L[0][0].rot = [sw, 0, 0]; L[1][0].rot = [-sw, 0, 0]; } catch (e) {}
        if (w.pet) { w.pet.pos = [x - 0.9, 0.16, z + q.side * -0.3]; w.pet.rot = [0, Math.atan2(dx - w.sx, dz - w.sz), 0]; } }
      A.camTo([w.sx - 6, 5, q.side * -2], [(w.sx + dx) / 2, 1.6, q.side * (ROAD + 1.5)], 52);
      if (k >= 1) { B.walk = null; B.shop = q; B.snap = 1; A.rebuild(); paintList(); paintAt(); } return; }
    // driving: left thumb steers, hold GAS to go, hold REV to back up; let go and you roll to a stop
    const K = B.keys || {}, steer = Math.max(-1, Math.min(1, B.steer + (K.l ? -1 : 0) + (K.r ? 1 : 0))), gas = B.gas || K.u ? 1 : 0, back = B.rev || K.d ? 1 : 0;
    if (gas) B.v = Math.min(11, B.v + 7 * dt); else if (back) B.v = Math.max(-4.5, B.v - (B.v > 0 ? 12 : 5) * dt); else { const s2 = Math.sign(B.v); B.v = s2 * Math.max(0, Math.abs(B.v) - 6 * dt); }
    B.h += steer * dt * 1.7 * Math.max(-1, Math.min(1, B.v / 6));
    const nx = B.x + Math.cos(B.h) * B.v * dt, nz = B.z + Math.sin(B.h) * B.v * dt;
    const near2 = (ax, az, x, z) => Math.pow((ax - x) / 4.4, 2) + Math.pow((az - z) / 1.9, 2) < 1, hit = (x, z) => (B.cars2 || []).some(o => near2(o.x, o.z, x, z)) || (B.npcCars || []).some(c => near2(c.x, c.g.pos[2], x, z)) || [...B.others.values()].some(o => o.node && near2(o.x, o.z, x, z));
    if (hit(nx, nz) && !hit(B.x, B.z)) { B.v = -B.v * 0.2; } // cars don't drive through each other: you bump and stop
    else if (onRoad(nx, nz)) { B.x = nx; B.z = nz; } else if (onRoad(nx, B.z)) { B.x = nx; B.v *= 0.92; } else if (onRoad(B.x, nz)) { B.z = nz; B.v *= 0.92; } else { // hit the curb or the police line: bump back
      const atBlock = Math.abs(nx) > END - 4.5 || Math.abs(nz) > CROSS_END - 4.5; B.v = -B.v * 0.25; if (atBlock && now - B.warned > 4000) { B.warned = now; A.toast('🚔 Road’s blocked. Police got it taped off. Turn it around.'); } }
    if (B.car) { B.car.g.pos[0] = B.x; B.car.g.pos[2] = B.z; B.car.g.rot = [0, -B.h, 0]; try { root.CARS.tick(B.car.car, now / 1000, dt); } catch (e) {} }
    const near = (B.stores || []).reduce((a, q) => { const d = Math.hypot(q.x - B.x, q.side * 2.5 - B.z); return !a || d < a.d ? { q, d } : a; }, null), at = near && near.d < 7 && Math.abs(B.v) < 2.5 ? near.q : null; if (at !== B.at) { B.at = at; paintAt(); paintList(); }
    const cx = Math.cos(B.h), cz = Math.sin(B.h); A.camTo([B.x - cx * 12, 7, B.z - cz * 12 + 1], [B.x + cx * 6, 1.4, B.z + cz * 6], 56); sendPos(now); }

  // ---------- the controls and the store panel ----------
  function ui() { let u = document.getElementById('stUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'stUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff';
    const pad = 'pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center;font:900 16px system-ui;color:#fff;text-shadow:0 1px 2px #000;border:3px solid #fff;border-radius:50%;position:absolute;bottom:max(12px,env(safe-area-inset-bottom))';
    u.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:auto"><button class="btn ghost" id="stBack" style="padding:6px 12px;width:auto">‹ Back</button><span style="background:rgba(0,0,0,.6);border-radius:12px;padding:5px 10px;font:800 13px system-ui">🌴 Velvet Blvd · The Strip</span><span id="stWho" style="background:rgba(0,0,0,.6);border-radius:12px;padding:5px 10px;font:800 13px system-ui">👥 1 on the Strip</span><button class="btn ghost" id="stPet" style="padding:6px 10px;width:auto;display:none"></button></div>' +
      '<div id="stList" style="position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));width:min(240px,40vw);max-height:calc(100vh - 150px);overflow:auto;pointer-events:auto;background:rgba(10,6,16,.85);border-radius:14px;padding:6px"></div>' +
      '<div id="stSteer" style="position:absolute;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));width:180px;height:110px;border-radius:55px;background:rgba(0,0,0,.35);border:2px solid rgba(255,255,255,.25);pointer-events:auto;touch-action:none;display:flex;align-items:center;justify-content:center"><div id="stKnob" style="width:70px;height:70px;border-radius:50%;background:rgba(255,204,51,.85);display:flex;align-items:center;justify-content:center;font:900 22px system-ui;color:#111">⟲</div></div>' +
      '<div id="stRev" style="' + pad + ';right:calc(max(12px,env(safe-area-inset-right)) + 120px);width:76px;height:76px;background:rgba(239,68,68,.7)">REV</div>' +
      '<div id="stGas" style="' + pad + ';right:max(12px,env(safe-area-inset-right));width:106px;height:106px;background:rgba(34,197,94,.75);font-size:18px">GAS</div>' +
      '<div id="stAt" style="position:absolute;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));pointer-events:auto"></div>';
    document.body.appendChild(u); document.getElementById('stBack').onclick = () => { if (B.shop) return leaveShop(); close(); A.back(); };
    { const st = document.getElementById('stSteer'), kn = document.getElementById('stKnob'); let sx = null; st.onpointerdown = e => { e.preventDefault(); st.setPointerCapture(e.pointerId); sx = e.clientX; }; st.onpointermove = e => { if (sx === null) return; const d = Math.max(-60, Math.min(60, e.clientX - sx)); B.steer = d / 60; kn.style.transform = 'translateX(' + d + 'px) rotate(' + d * 1.5 + 'deg)'; };
      st.onpointerup = st.onpointercancel = () => { sx = null; B.steer = 0; kn.style.transform = ''; };
      const hold = (id, key, on, off) => { const el = document.getElementById(id); el.onpointerdown = e => { e.preventDefault(); el.setPointerCapture(e.pointerId); B[key] = 1; el.style.background = on; }; el.onpointerup = el.onpointercancel = () => { B[key] = 0; el.style.background = off; }; };
      hold('stGas', 'gas', 'rgba(34,197,94,1)', 'rgba(34,197,94,.75)'); hold('stRev', 'rev', 'rgba(239,68,68,1)', 'rgba(239,68,68,.7)'); }
    B.keys = {}; const KM = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd' }; if (!B.kb) { B.kb = 1; addEventListener('keydown', e => { const k = KM[e.key.toLowerCase()]; if (k && B.on && !B.shop) { B.keys[k] = 1; e.preventDefault(); } }); addEventListener('keyup', e => { const k = KM[e.key.toLowerCase()]; if (k) B.keys[k] = 0; }); }
    { const pb = document.getElementById('stPet'), has = (() => { try { const c = root.PETS && root.PETS.cfgOf(A.state().pet); return c && c.p_pet !== 'none'; } catch (e) { return false; } })();
      const paintPet = () => { pb.textContent = B.petOut ? '🐶 Pet’s with you · put back in the car' : '🐶 Let your pet out'; }; if (has) { pb.style.display = ''; paintPet(); pb.onclick = () => { B.petOut = !B.petOut; paintPet(); A.rebuild(); A.toast(B.petOut ? '🐶 Your pet hopped out. They’ll come in the stores with you.' : '🐶 Back in the car.'); }; } }
    paintList(); paintWho(); }
  const drive = on => { for (const id of ['stSteer', 'stGas', 'stRev']) { const e = document.getElementById(id); if (e) e.style.display = on ? 'flex' : 'none'; } };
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
    for (const b of el.querySelectorAll('[data-go]')) b.onclick = () => { const q = (B.stores || [])[+b.dataset.go]; if (!q) return; B.x = q.x - 3; B.z = q.side * 2.5; B.h = 0; B.v = 0; B.at = q; paintAt(); paintList(); }; paintAt(); }
  function paintAt() { const el = document.getElementById('stAt'); if (!el) return; const q = B.at; if (!q || B.shop) { el.innerHTML = ''; return; }
    el.innerHTML = '<div style="display:flex;gap:6px;align-items:center;background:rgba(10,6,16,.86);border-radius:14px;padding:6px 10px"><b style="font-size:14px;color:' + q.st[3] + '">' + esc(q.st[1]) + '</b><button class="btn green" id="stIn" style="padding:5px 12px;font-size:13px;width:auto">🛍️ Walk in</button></div>';
    document.getElementById('stIn').onclick = () => { B.prev = {}; B.v = 0; B.gas = 0; B.rev = 0; drive(false); B.walk = { q, t: 0, sx: B.x, sz: q.side * (ROAD + 0.4) }; el.innerHTML = ''; A.rebuild(); }; }
  function leaveShop() { B.shop = null; B.prev = {}; B.snapOut = 1; drive(true); A.rebuild(); paintList(); paintAt(); }
  root.STRIP = { attach(a) { A = a; }, open, close, build, frame, active: () => B.on, STORES, _B: B };
})(window);
