/* Glow Zone Laser Tag (Uptown): first person. Move with the stick on the left, drag the right side to look,
   FIRE / RELOAD / DUCK on the right (spread out so you don't hit two at once).
   Laser tag: three blacklight arenas against crews of bots. Crackhead Apocalypse: six blocks of night city,
   waves of crackheads (every one of them looks different) coming for you. That one costs Suspicious Bags to get in.
   Before you play you see your character, and the guns on the right (bought with coins). */
(function (root) {
  'use strict';
  const G3 = root.G3; if (!G3) return;
  const { sphere, cylinder, box } = G3;
  const A = () => root.CITY && root.CITY._A ? root.CITY._A() : null;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coin = n => '🪙' + Math.round(n || 0).toLocaleString();
  const PC = (() => { try { return !root.BWApp && !/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && matchMedia('(pointer:coarse)').matches); } catch (e) { return false; } })();
  // on a computer: click the screen and the mouse aims (like a PC shooter), left click shoots, right click zooms; Esc gives the mouse back
  function pcMouse(lk) {
    if (!root.__ltPC) { root.__ltPC = 1;
      document.addEventListener('mousemove', e => { if (!L.on || L.st !== 'play' || document.pointerLockElement !== L.lockEl) return; L.yaw += (e.movementX || 0) * 0.0025 * SENS('ltLook'); L.pitch = Math.max(-1.1, Math.min(1.1, L.pitch - (e.movementY || 0) * 0.0022 * SENS('ltLook'))); });
      document.addEventListener('mousedown', e => { if (!L.on || L.st !== 'play' || document.pointerLockElement !== L.lockEl) return; e.preventDefault(); if (e.button === 0) L.fire = true; if (e.button === 2) { const z = document.getElementById('ltSc'); if (z) z.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } });
      document.addEventListener('mouseup', e => { if (e.button === 0 && L.lockEl) L.fire = false; });
      document.addEventListener('contextmenu', e => { if (L.on && document.pointerLockElement === L.lockEl) e.preventDefault(); });
      document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== L.lockEl) L.fire = false; const h = document.getElementById('ltPcTip'); if (h) h.style.display = document.pointerLockElement === L.lockEl ? 'none' : ''; }); }
    L.lockEl = lk;
    lk.addEventListener('mousedown', e => { if (e.button === 0 && document.pointerLockElement !== lk) { try { const r = lk.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (er) {} } });
    const tip = document.createElement('div'); tip.id = 'ltPcTip'; tip.style.cssText = 'position:absolute;left:50%;top:70px;transform:translateX(-50%);background:rgba(0,0,0,.72);color:#fff;padding:8px 14px;border-radius:10px;font:600 13px system-ui;text-align:center;pointer-events:none;z-index:5;max-width:92vw';
    tip.innerHTML = '💻 <b>Click the screen</b> to aim with your mouse · Left click shoots · Right click zooms<br>W A S D move · R reload · Q switch gun · G throw · C duck · E ladder · Esc frees the mouse';
    lk.parentNode.appendChild(tip);
  }
  const ZBAGS = 3; // Crackhead Apocalypse: bags per run
  const GR = root.LTGEAR;
  const MAPS = [['projects', 'Neon Projects', 'Pillars and half walls under blacklight.'], ['alley', 'Glow Alley', 'Tight halls, corners and one long lane.'], ['rooftop', 'Rooftop Blacklight', 'Crates and AC units all over the roof.']];
  const L = { kind: 'pistol', slot: 0, ammoS: [0, 0], throws: 0, flies: [], on: false, st: 'lobby', map: 'projects', mode: 'tag', boxes: [], bots: [], beams: [], yaw: 0, pitch: 0, px: 0, pz: 0, duck: 0, hp: 100, ammo: 0, rl: 0, cd: 0, fire: false, mv: [0, 0], t: 0, score: 0, them: 0, wave: 0, kills: 0, dead: 0, end: 0 };
  const gid = () => GR.load()[L.slot || 0], gun = () => GR.stats(gid());

  async function open() { const a = A(); if (!a || !root.CITY || !GR) return; GR.attach(a); L.on = true; L.st = 'lobby'; root.CITY.sub({ build: scene, frame, close: () => { if (L.mode === 'mp' && root.LTMP) root.LTMP.leave(); L.on = false; const u = document.getElementById('ltUI'); if (u) u.remove(); } }); ui(); a.sfx('click'); }
  function quit() { const a = A(); L.st = 'lobby'; root.CITY.endSub(); if (a) setTimeout(open, 60); }

  // ---------- the worlds ----------
  function scene(W3) { const m = W3.m, sc = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 24, outline: 0.01 }, o || {})), neon = c => W3.mat(c, { unlit: true });
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); sc.kids.push(n); return n; }, bx = (mat, p, s, r) => add(m('box', box(1, 1, 1)), mat, p, r, s);
    L.W3 = W3; L.sc = sc; L.laserN = null; L.boxes = []; L.bots = []; L.beams = []; L.mk = { m, toon, neon, add, bx };
    const wall = (x, z, w, d, h, mat, glow) => { bx(mat, [x, h / 2, z], [w, h, d]); L.boxes.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]); if (glow) { bx(neon(glow), [x, h + 0.03, z], [w + 0.04, 0.06, d + 0.04]); bx(neon(glow), [x, 0.05, z], [w + 0.06, 0.1, d + 0.06]); } };
    if (L.st === 'lobby') { // the locker room: you, under a spotlight, the gun wall behind you
      bx(toon('#0b0b14'), [0, -0.05, 0], [40, 0.1, 40]); bx(toon('#12081f'), [0, 6, -6], [30, 12, 0.4]); for (let i = 0; i < 7; i++) bx(neon(['#22d3ee', '#e879f9', '#a3e635'][i % 3]), [-12 + i * 4, 6, -5.75], [0.12, 11, 0.06]);
      const sign = W3.canvasTex('ltSign', 1024, 200, (x, w, h) => { x.fillStyle = '#05030a'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.shadowBlur = 30; x.shadowColor = '#22d3ee'; x.fillStyle = '#e0fbff'; x.font = 'italic 900 110px Impact, sans-serif'; x.fillText('GLOW ZONE', w / 2, 118); x.shadowColor = '#e879f9'; x.fillStyle = '#f5d0fe'; x.font = '900 40px system-ui'; x.fillText('LASER TAG · UPTOWN', w / 2, 180); });
      bx(W3.mat([1, 1, 1], { tex: sign, unlit: true }), [0, 9.2, -5.7], [14, 2.7, 0.05]); add(m('cyl', cylinder(1, 1, 1, 32)), neon('#1e1b4b'), [-2.4, 0.02, 0], [0, 0, 0], [1.8, 0.04, 1.8]);
      try { const P = W3.buildPlayer(A().look()), k = 0.75; if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { if (l[0]) l[0].rot = [0, 0, 0]; if (l[1]) l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k]; const g = W3.group([-2.4, 0.05, 0], [0, 0.35, 0]); g.kids.push(P); sc.kids.push(g); L.me = P;
        const LD = GR.load(), hand = GR.model(W3, LD[0]), back = GR.model(W3, LD[1]); hand.pos = [L.hp0 ? L.hp0[0] : 0.05, L.hp0 ? L.hp0[1] : 2.12, L.hp0 ? L.hp0[2] : 0.38]; hand.rot = [0.15, 2.2, 0.25]; L.handN = hand; L.backN = back; hand.scl = [1.9, 1.9, 1.9]; g.kids.push(hand); back.pos = [0.05, 2.25, -0.3]; back.rot = [0, Math.PI / 2, 0.75]; back.scl = [1.9, 1.9, 1.9]; g.kids.push(back); } catch (e) {}
      A().camTo([-0.6, 2.4, 7.5], [-1.2, 1.7, 0], 46); }
    else if (L.mode === 'mp' && root.LTMP) root.LTMP.map(W3, wall, bx, add, m, toon, neon, L);
    else if (L.mode === 'tag') arena(W3, wall, bx, add, m, toon, neon);
    else city6(W3, wall, bx, add, m, toon, neon);
    W3.scene = sc; W3.table = W3.group(); W3.cardLayer = W3.group(); sc.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); sc.kids.push(W3.itemLayer);
    if (L.st !== 'lobby') makeGun();
    return sc; }
  function makeGun() { const sc = L.sc; if (L.gunN) { const k = sc.kids.indexOf(L.gunN); if (k >= 0) sc.kids.splice(k, 1); } const g = GR.model(L.W3, gid()); L.gunN = L.W3.group([0, 0, 0], [0, 0, 0], [g]); sc.kids.push(L.gunN); if (!L.laserN) { L.laserN = L.W3.node(L.mk.m('box', box(1, 1, 1)), L.mk.neon('#ef4444'), [0, -50, 0], [0, 0, 0], [0.012, 0.012, 1]); L.dotN = L.W3.node(L.mk.m('sph', sphere(8)), L.mk.neon('#ff3b3b'), [0, -50, 0], [0, 0, 0], [0.06, 0.06, 0.06]); } sc.kids.push(L.laserN, L.dotN); }
  function arena(W3, wall, bx, add, m, toon, neon) { const fl = W3.canvasTex('ltFloor', 256, 256, (x, w, h) => { x.fillStyle = '#07060d'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(34,211,238,.35)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(w, i * 32); x.stroke(); } for (let i = 0; i < 60; i++) { x.fillStyle = ['#e879f9', '#a3e635', '#facc15'][i % 3]; x.globalAlpha = 0.5; x.fillRect(Math.random() * w, Math.random() * h, 3, 3); } x.globalAlpha = 1; });
    for (let x = -30; x < 30; x += 10) for (let z = -20; z < 20; z += 10) add(m('ltPl', G3.plane(10, 10)), W3.mat([1, 1, 1], { tex: fl, spec: 0.4 }), [x + 5, 0, z + 5]);
    bx(toon('#05040a'), [0, 7.5, 0], [62, 0.3, 42]); const wm = toon('#140c24'), col = ['#22d3ee', '#e879f9', '#a3e635', '#facc15'];
    wall(0, -20.5, 62, 1, 7, wm, '#22d3ee'); wall(0, 20.5, 62, 1, 7, wm, '#e879f9'); wall(-30.5, 0, 1, 42, 7, wm, '#a3e635'); wall(30.5, 0, 1, 42, 7, wm, '#facc15');
    for (let i = 0; i < 10; i++) bx(neon(col[i % 4]), [-27 + i * 6, 4.5, -19.9], [2.2, 0.12, 0.05]);
    let s = L.map === 'projects' ? 3 : L.map === 'alley' ? 11 : 29; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (L.map === 'projects') { for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) if (i || j) wall(i * 10, j * 11, 2, 2, 4, toon('#1e1533'), col[(i + j + 8) % 4]); for (let k = 0; k < 10; k++) wall(-24 + r() * 48, -16 + r() * 32, r() < 0.5 ? 5 : 1, r() < 0.5 ? 1 : 5, 1.3, toon('#2a1d45'), col[k % 4]); }
    else if (L.map === 'alley') { wall(-15, -6, 1, 26, 4, toon('#1c1430'), '#e879f9'); wall(0, 6, 1, 26, 4, toon('#1c1430'), '#22d3ee'); wall(15, -6, 1, 26, 4, toon('#1c1430'), '#a3e635'); wall(-22, 10, 12, 1, 4, toon('#1c1430'), '#facc15'); wall(22, -10, 12, 1, 4, toon('#1c1430'), '#facc15'); for (let k = 0; k < 8; k++) wall(-26 + k * 7.5, (k % 2 ? 15 : -15), 2, 2, 1.3, toon('#2a1d45'), col[k % 4]); }
    else { for (let k = 0; k < 18; k++) { const w = 1.5 + r() * 2.5; wall(-26 + r() * 52, -16 + r() * 32, w, 1.5 + r() * 2, 1.2 + r() * 1.6, toon(['#3b2f22', '#4b5563', '#2a1d45'][k % 3]), col[k % 4]); } }
    L.px = -26; L.pz = 0; L.yaw = Math.PI / 2; for (let i = 0; i < 5; i++) spawnBot(true); }
  function city6(W3, wall, bx, add, m, toon, neon) { // 3 x 2 blocks of the city at night, streets between them
    bx(toon('#1d1f24', { spec: 0.1 }), [0, -0.05, 0], [200, 0.1, 140]); const BW = 40, ST = 14;
    const side = W3.canvasTex('ltBld', 256, 256, (x, w, h) => { x.fillStyle = '#2b2622'; x.fillRect(0, 0, w, h); for (let j = 10; j < h; j += 26) for (let i = 8; i < w; i += 24) { x.fillStyle = Math.random() < 0.22 ? '#fde68a' : Math.random() < 0.5 ? '#0b0b10' : '#1d2433'; x.fillRect(i, j, 14, 16); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(Math.random() * w, Math.random() * h, 20, 6); } }), bm = W3.mat([1, 1, 1], { tex: side, spec: 0.1 });
    for (let bxI = -1; bxI <= 1; bxI++) for (let bz = 0; bz < 2; bz++) { const cx = bxI * (BW + ST), cz = (bz - 0.5) * (BW + ST);
      bx(toon('#55524c'), [cx, 0.1, cz], [BW + 2, 0.2, BW + 2]); // sidewalk
      const n = 3; for (let i = 0; i < n; i++) for (const sd of [-1, 1]) { const w = (BW - 4) / n, h = 8 + ((i * 7 + bxI * 3 + bz * 5) % 4) * 4, x = cx - BW / 2 + 2 + w * (i + 0.5), z = cz + sd * (BW / 2 - 6); wall(x, z, w - 1.2, 9, h, bm); }
      wall(cx, cz, 6, 4, 1.4, toon('#14532d')); for (const ox of [-12, 12]) wall(cx + ox, cz, 2.6, 1.8, 1.6, toon('#1f3d2a')); // dumpsters and a planter in the alley between
      for (const [ox, oz] of [[-BW / 2 - 1, -BW / 2 - 1], [BW / 2 + 1, BW / 2 + 1]]) { add(m('cyl', cylinder(1, 1, 1, 10)), toon('#2a2d33'), [cx + ox, 3.5, cz + oz], [0, 0, 0], [0.12, 7, 0.12]); add(m('sph', sphere(8)), neon('#ffe9b0'), [cx + ox, 7.1, cz + oz], [0, 0, 0], [0.4, 0.4, 0.4]); } }
    for (let x = -80; x < 80; x += 6) for (const z of [0, -54, 54]) bx(neon('#cdb43a'), [x, 0.01, z], [2.5, 0.01, 0.16]);
    wall(0, -72, 200, 2, 10, toon('#111')); wall(0, 72, 200, 2, 10, toon('#111')); wall(-90, 0, 2, 144, 10, toon('#111')); wall(90, 0, 2, 144, 10, toon('#111'));
    for (let i = 0; i < 6; i++) wall(-70 + i * 28, (i % 2 ? 27 : -27), 4.2, 2, 1.5, toon(['#7f1d1d', '#1e3a8a', '#e5e7eb'][i % 3])); // parked cars as cover
    L.px = 0; L.pz = 0; L.yaw = Math.PI / 2; L.wave = 0; L.kills = 0; nextWave(); }

  // ---------- people: bots in vests, or crackheads (every one different) ----------
  const VEST = ['#e879f9', '#a3e635', '#facc15', '#f97316', '#38bdf8'];
  function person(look, tint) { const W3 = L.W3, { m, toon, neon } = L.mk, k = 0.55; let P; try { P = W3.buildPlayer(look); } catch (e) { return null; } if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { if (l[0]) l[0].rot = [0, 0, 0]; if (l[1]) l[1].rot = [0, 0, 0]; }); P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k]; const g = W3.group([0, 0, 0], [0, 0, 0], []); g.kids.push(P);
    if (tint) { g.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#111827'), [0, 1.15, 0.02], [0, 0, 0], [0.5, 0.5, 0.36])); g.kids.push(W3.node(m('box', box(1, 1, 1)), neon(tint), [0, 1.2, 0.21], [0, 0, 0], [0.32, 0.12, 0.02])); g.kids.push(W3.node(m('box', box(1, 1, 1)), neon(tint), [0, 1.2, -0.17], [0, 0, 0], [0.32, 0.12, 0.02])); }
    L.sc.kids.push(g); return { g, P }; }
  function spawnBot(first) { const p = person(Object.assign(root.ANIME.randomLook(), { anime: 1 }), VEST[L.bots.length % VEST.length]); if (!p) return; let x, z, t = 0; do { x = 10 + Math.random() * 18; z = -18 + Math.random() * 36; t++; } while (blocked(x, z, 0.6) && t < 40);
    L.bots.push(Object.assign(p, { x, z, hp: 100, tx: x, tz: z, cd: 1 + Math.random() * 2, ph: Math.random() * 6, down: 0, col: VEST[L.bots.length % VEST.length] })); }
  function crackhead() { const lk = Object.assign(root.ANIME.randomLook(), { anime: 1 }); lk.outfit = ['tee~drip', 'hoodie~smoke', 'tee~splatter', 'track~glitch', 'hoodie~camo', 'tee~plain', 'leather~bricks', 'tee~zigzag'][Math.floor(Math.random() * 8)]; lk.color = Math.floor(Math.random() * 12); lk.hat = Math.random() < 0.4 ? 'none' : lk.hat;
    const p = person(lk); if (!p) return; const a = Math.random() * Math.PI * 2, d = 28 + Math.random() * 20; let x = L.px + Math.cos(a) * d, z = L.pz + Math.sin(a) * d; x = Math.max(-85, Math.min(85, x)); z = Math.max(-68, Math.min(68, z)); if (blocked(x, z, 0.5)) { x = L.px + Math.cos(a) * 30; z = L.pz; }
    L.bots.push(Object.assign(p, { x, z, hp: 40 + L.wave * 8, sp: 1.6 + Math.random() * 1.8 + L.wave * 0.08, ph: Math.random() * 6, down: 0, z0: 1, twitch: Math.random() })); }
  function nextWave() { L.throws = 3; L.wave++; L.left = 4 + L.wave * 3; L.waveT = 3; banner('WAVE ' + L.wave); }

  // ---------- moving, seeing, shooting ----------
  function blocked(x, z, r) { for (const b of L.boxes) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r) return b; return null; }
  function moveTo(o, nx, nz, r) { if (!blocked(nx, o.z, r)) o.x = nx; if (!blocked(o.x, nz, r)) o.z = nz; }
  function los(x0, z0, x1, z1, y) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 0.4); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; for (const b of L.boxes) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && (y === undefined || b[4] > y)) return false; } return true; }
  function eye() { return 1.55 - L.duck * 0.6 + (L.py || 0); }
  const SENS = k => { try { const v = A().state().set[k]; return v == null ? ({ ltMove: 0.7, ltAim: 1, ltLook: 1 })[k] : v; } catch (e) { return 1; } }; // your sensitivity settings (⚙️ in the game)
  function dir(yaw, pitch) { return [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)]; }
  function shoot() { const a = A(), g = gun(); if (L.rl > 0 || L.cd > 0 || L.dead) return; if (L.ammo <= 0) { reload(); return; } L.ammo--; if (L.mode === 'mp' && root.LTMP) root.LTMP.shot(); L.cd = 1 / g.rate; L.kickT = 0.08 * g.kick; a.sfx(g.cat === 'shotgun' || g.cat === 'sniper' ? 'win' : 'click');
    const ey = eye(); const spr = g.spr * (L.zoom ? 0.35 : 1) * (L.duck > 0.5 ? 0.8 : 1); for (let k = 0; k < g.pel; k++) { const d = dir(L.yaw + (Math.random() - 0.5) * spr * 2, L.pitch + (Math.random() - 0.5) * spr * 2);
      let best = null, bt = 60; // walls first
      for (let t = 0.3; t < 60; t += 0.25) { const x = L.px + d[0] * t, y = ey + d[1] * t, z = L.pz + d[2] * t; if (y < 0) { bt = t; break; } const b = blocked(x, z, 0); if (b && y < b[4]) { bt = t; break; } }
      for (const o of L.bots) { if (o.down || o.hp <= 0) continue; const vx = o.x - L.px, vz = o.z - L.pz, t = vx * d[0] + vz * d[2]; if (t < 0 || t > bt) continue; const cx = L.px + d[0] * t - o.x, cz = L.pz + d[2] * t - o.z, y = ey + d[1] * t; if (Math.hypot(cx, cz) < 0.42 && y > (o.y || 0) && y < (o.y || 0) + 1.85) { bt = t; best = o; } }
      beam([L.px + d[0] * 0.6, ey - 0.15, L.pz + d[2] * 0.6], [L.px + d[0] * bt, ey + d[1] * bt, L.pz + d[2] * bt], g.col);
      if (best) hit(best, g.dmg); }
    paintHud(); }
  function hit(o, dmg) { const a = A(); if (o.remote) { root.LTMP.hitRemote(o, dmg); a.sfx('click'); return; } o.hp -= dmg; o.flash = 0.15;
    if (o.hp <= 0) { const up = GR.addXp(gid(), L.mode === 'tag' ? 25 : 15); if (up) setTimeout(() => { banner('⭐ ' + gun().name + ' LEVEL ' + up); a.sfx('win'); }, 700); if (L.mode === 'tag') { o.down = 3; L.score++; banner('TAGGED!'); a.sfx('coin'); if (L.score >= 20) finish(true); } else { o.down = 1.2; L.kills++; L.left--; a.sfx('coin'); } } }
  function swap() { if (L.dead) return; L.ammoS[L.slot] = L.ammo; L.slot = L.slot ? 0 : 1; L.ammo = L.ammoS[L.slot]; L.rl = 0; L.cd = 0.35; L.zoom = 0; makeGun(); A().sfx('click'); banner(gun().name); ui(); }
  function toss() { if (L.dead || L.throws <= 0) return; L.throws--; const { m, neon } = L.mk, d = dir(L.yaw, Math.max(L.pitch, 0) + 0.35), n = L.W3.node(m('sph', sphere(10)), neon('#fde047'), [L.px, eye() - 0.2, L.pz], [0, 0, 0], [0.18, 0.18, 0.18]); L.sc.kids.push(n);
    L.flies.push({ n, x: L.px, y: eye() - 0.2, z: L.pz, vx: d[0] * 13, vy: d[1] * 13, vz: d[2] * 13 }); A().sfx('click'); paintHud(); }
  function pop(f) { const { m, neon } = L.mk, T = GR.tact()[0], col = T === 'glitter' ? '#f0abfc' : T === 'decoy' ? '#22d3ee' : '#fffbe6', n = L.W3.node(m('sph', sphere(14)), neon(col), [f.x, 1, f.z], [0, 0, 0], [1, 1, 1]); L.sc.kids.push(n); L.beams.push({ n, t: 0.35, grow: 1 }); A().sfx('win');
    if (T === 'flash') { banner('FLASH POP!'); for (const o of L.bots) if (!o.down && Math.hypot(o.x - f.x, o.z - f.z) < 7) o.stun = 4; }
    else if (T === 'glitter') { banner('GLITTER BOMB!'); for (const o of L.bots) if (!o.down && Math.hypot(o.x - f.x, o.z - f.z) < 8) o.slow = 8; }
    else { banner('DECOY UP!'); L.decoy = { x: f.x, z: f.z, t: 6 }; const sp = L.W3.node(m('box', box(1, 1, 1)), neon('#22d3ee'), [f.x, 0.4, f.z], [0, 0, 0], [0.5, 0.8, 0.4]); L.sc.kids.push(sp); L.beams.push({ n: sp, t: 6 }); } }
  function reload() { const g = gun(); if (L.rl > 0 || L.ammo >= g.mag) return; L.rl = g.rl; A().sfx('click'); paintHud(); }
  function beam(p0, p1, col) { const { m, neon } = L.mk, dx = p1[0] - p0[0], dy = p1[1] - p0[1], dz = p1[2] - p0[2], len = Math.hypot(dx, dy, dz); if (len < 0.05) return;
    const n = L.W3.node(m('box', box(1, 1, 1)), neon(col), [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], [0.05, 0.05, len]); L.sc.kids.push(n); L.beams.push({ n, t: 0.13 }); }
  function hurt(n) { if (L.dead) return; L.hp -= n; L.hurtT = 0.3; if (L.hp <= 0) { L.hp = 0; if (L.mode === 'mp') { L.dead = 1e9; root.LTMP.out(); } else if (L.mode === 'tag') { L.them++; L.dead = 2.2; banner('YOU GOT TAGGED'); if (L.them >= 20) finish(false); } else { L.dead = 99; finish(false); } } paintHud(); }

  function frame(dt) { if (!L.on) return; dt = Math.min(dt, 0.05); L.t += dt; const a = A(), R = a.R && a.R(); if (R) R.cam.far = L.mode === 'z' ? 260 : 120;
    if (L.st === 'lobby') { if (L.me && L.me.parts && L.me.parts.arms) L.me.parts.arms.forEach(x => { x.sh.rot = L.pose ? L.pose(x.s) : [x.s > 0 ? 0.9 : -0.9, 0, 0]; if (x.el) x.el.rot = L.pose2 ? L.pose2(x.s) : [0, 0, 0]; }); return; }
    if (L.st !== 'play') { cam(R); return; }
    // you
    if (L.dead > 0) { L.dead -= dt; if (L.dead <= 0 && L.mode === 'tag') { L.hp = 100; L.ammoS = GR.load().map(id => GR.stats(id).mag); L.ammo = L.ammoS[L.slot]; let t = 0; do { L.px = -26 + Math.random() * 8; L.pz = -16 + Math.random() * 32; t++; } while (blocked(L.px, L.pz, 0.5) && t < 30); paintHud(); } }
    else if (L.roof) { const sp = (L.duck ? 2.2 : 5.2) * SENS('ltMove') * dt, f = -L.mv[1], s = L.mv[0], fx = Math.sin(L.yaw), fz = -Math.cos(L.yaw), R0 = L.roof; L.px = Math.max(R0[0] + 0.4, Math.min(R0[1] - 0.4, L.px + (fx * f + Math.cos(L.yaw) * s) * sp)); L.pz = Math.max(R0[2] + 0.4, Math.min(R0[3] - 0.4, L.pz + (fz * f + Math.sin(L.yaw) * s) * sp)); } // up on a roof: walk around up there, the ladder takes you back down
    else { const sp = (L.duck ? 2.2 : 5.2) * SENS('ltMove') * dt, f = -L.mv[1], s = L.mv[0], fx = Math.sin(L.yaw), fz = -Math.cos(L.yaw); moveTo({ get x() { return L.px; }, set x(v) { L.px = v; }, get z() { return L.pz; }, set z(v) { L.pz = v; } }, L.px + (fx * f + Math.cos(L.yaw) * s) * sp, L.pz + (fz * f + Math.sin(L.yaw) * s) * sp, 0.6); }
    if (L.cd > 0) L.cd -= dt; if (L.rl > 0) { L.rl -= dt; if (L.rl <= 0) { L.ammo = gun().mag; paintHud(); } } if (L.kickT > 0) L.kickT -= dt; if (L.aim) { const ax = L.aim[0], ay = L.aim[1], dz = v => Math.abs(v) < 0.15 ? 0 : (v - Math.sign(v) * 0.15) / 0.85; L.yaw += dz(ax) * 2.6 * SENS('ltAim') * dt; L.pitch = Math.max(-1.1, Math.min(1.1, L.pitch - dz(ay) * 1.4 * SENS('ltAim') * dt)); } else if (L.level) { L.pitch += (0 - L.pitch) * Math.min(1, dt * 5); if (Math.abs(L.pitch) < 0.01) { L.pitch = 0; L.level = 0; } }
    if (L.burst > 0) { shoot(); L.burst -= dt; } if (L.fire) shoot();
    L.duck += ((L.duckOn ? 1 : 0) - L.duck) * Math.min(1, dt * 10);
    for (let i = L.flies.length - 1; i >= 0; i--) { const f = L.flies[i]; f.vy -= 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; f.n.pos = [f.x, f.y, f.z]; if (f.y <= 0.1 || blocked(f.x, f.z, 0)) { const k = L.sc.kids.indexOf(f.n); if (k >= 0) L.sc.kids.splice(k, 1); L.flies.splice(i, 1); pop(f); } }
    if (L.decoy) { L.decoy.t -= dt; if (L.decoy.t <= 0) L.decoy = null; }
    // beams fade
    for (let i = L.beams.length - 1; i >= 0; i--) { const b = L.beams[i]; b.t -= dt; if (b.grow && b.t > 0) { const s = 1 + (0.35 - b.t) * 30; b.n.scl = [s, s, s]; } if (b.t <= 0) { const k = L.sc.kids.indexOf(b.n); if (k >= 0) L.sc.kids.splice(k, 1); L.beams.splice(i, 1); } }
    // them
    for (const o of L.bots.slice()) { o.ph += dt * 8;
      if (o.remote) { const out = root.LTMP.tick(o, dt); place(o, o.mv && !out); o.g.pos[1] = o.y || 0; if (out) o.g.rot = [0, o.face || 0, -1.45]; continue; }
      if (o.down) { o.down -= dt; o.g.rot = [0, o.g.rot[1], -Math.min(1.5, (o.downT = (o.downT || 0) + dt * 4))]; if (o.down <= 0) { if (L.mode === 'tag') { o.hp = 100; o.down = 0; o.downT = 0; o.g.rot = [0, 0, 0]; let t = 0; do { o.x = 6 + Math.random() * 22; o.z = -18 + Math.random() * 36; t++; } while (blocked(o.x, o.z, 0.6) && t < 40); } else { const k = L.sc.kids.indexOf(o.g); if (k >= 0) L.sc.kids.splice(k, 1); L.bots.splice(L.bots.indexOf(o), 1); } } place(o, false); continue; }
      if (o.stun > 0) { o.stun -= dt; o.ph += dt * 3; place(o, false); continue; } const slow = o.slow > 0 ? (o.slow -= dt, 0.4) : 1, tgx = L.decoy ? L.decoy.x : L.px, tgz = L.decoy ? L.decoy.z : L.pz;
      const dx = tgx - o.x, dz = tgz - o.z, d = Math.hypot(dx, dz);
      if (L.mode === 'tag') { if (Math.hypot(o.tx - o.x, o.tz - o.z) < 0.6 || Math.random() < dt * 0.15) { o.tx = Math.max(-28, Math.min(28, o.x + (Math.random() - 0.5) * 16)); o.tz = Math.max(-18, Math.min(18, o.z + (Math.random() - 0.5) * 16)); }
        const mx = o.tx - o.x, mz = o.tz - o.z, md = Math.hypot(mx, mz) || 1, see = d < 32 && !L.dead && los(o.x, o.z, L.px, L.pz, 1.2); moveTo(o, o.x + mx / md * 3 * dt * slow, o.z + mz / md * 3 * dt * slow, 0.4); o.face = see ? Math.atan2(dx, dz) : Math.atan2(mx, mz);
        o.cd -= dt; if (see && o.cd <= 0) { o.cd = 0.9 + Math.random() * 1.4; const hitIt = Math.random() < Math.max(0.12, 0.7 - d / 45) * (L.duck > 0.5 ? 0.55 : 1); const ex = hitIt ? L.px : L.px + (Math.random() - 0.5) * 3, ez = hitIt ? L.pz : L.pz + (Math.random() - 0.5) * 3;
          beam([o.x, 1.25, o.z], [ex, eye() - 0.3, ez], o.col); if (hitIt) hurt(20); } }
      else { if (d > 0.9) { const k = o.sp * dt * slow; moveTo(o, o.x + dx / d * k + Math.sin(o.ph * 0.7 + o.twitch * 9) * 0.6 * dt, o.z + dz / d * k, 0.35); } else if (!L.decoy) { hurt(10 * dt * (1 + L.wave * 0.1)); } o.face = Math.atan2(dx, dz); }
      place(o, true); }
    if (L.mode === 'z' && !L.dead) { L.waveT -= dt; const alive = L.bots.filter(o => !o.down).length; if (L.left > 0 && L.waveT <= 0 && alive < Math.min(14, L.left)) { crackhead(); L.waveT = Math.max(0.5, 2.2 - L.wave * 0.15); } if (L.left <= 0 && !L.bots.length) nextWave(); }
    if (L.mode === 'mp' && root.LTMP) root.LTMP.frame(dt);
    if (L.ladders) { const nl = L.roof ? null : L.ladders.find(ld => Math.hypot(ld.x - L.px, ld.z - L.pz) < 1.6); L.nearLadder = nl; const cb = document.getElementById('ltClimb'); if (cb) { const show = !L.dead && (nl || L.roof); cb.style.display = show ? '' : 'none'; if (show) cb.textContent = L.roof ? '🪜 Climb down' : '🪜 Climb up'; } }
    if (L.mode === 'tag') { L.left = Math.max(0, 180 - L.t); if (L.left <= 0) finish(L.score > L.them); }
    cam(R); if (L.hudT === undefined || L.t - L.hudT > 0.25) { L.hudT = L.t; paintHud(); } }
  function place(o, walk) { o.g.pos = [o.x, 0, o.z]; if (!o.down) o.g.rot = [0, o.face || 0, 0]; const P = o.P; if (P && P.parts) { const sw = walk ? Math.sin(o.ph) * 0.6 : 0; if (P.parts.legs) P.parts.legs.forEach((l, i) => { if (l && l[0]) l[0].rot = [i ? sw : -sw, 0, 0]; });
      if (P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = L.mode === 'z' ? [-1.35 + Math.sin(o.ph + x.s) * 0.15, 0, x.s * 0.15] : [-1.1, 0, x.s * 0.1]; }); } }
  function cam(R) { const a = A(), ey = eye() - (L.dead > 0 ? 1 : 0), d = dir(L.yaw, L.pitch), pos = [L.px, ey, L.pz], at = [L.px + d[0] * 5, ey + d[1] * 5, L.pz + d[2] * 5];
    const g = gun(), fov = L.zoom ? 70 / g.zoom : 70; a.camTo(pos, at, fov); if (R && R.cam) { R.cam.pos = pos.slice(); R.cam.at = at.slice(); R.cam.fov = fov * Math.PI / 180; R.cam.near = 0.05; }
    if (L.laserN) { if (g.laser && L.st === 'play' && !L.dead) { let t = 0.5; for (; t < 45; t += 0.4) { const x = L.px + d[0] * t, y = ey + d[1] * t, z = L.pz + d[2] * t, b = blocked(x, z, 0); if (y < 0 || (b && y < b[4]) || L.bots.some(o => !o.down && Math.hypot(o.x - x, o.z - z) < 0.42 && y > (o.y || 0) && y < (o.y || 0) + 1.85)) break; }
        const rx0 = Math.cos(L.yaw), rz0 = Math.sin(L.yaw), s0 = [L.px + d[0] * 0.7 + rx0 * 0.26, ey - 0.24 + d[1] * 0.7, L.pz + d[2] * 0.7 + rz0 * 0.26], e0 = [L.px + d[0] * t, ey + d[1] * t, L.pz + d[2] * t], dx = e0[0] - s0[0], dy = e0[1] - s0[1], dz = e0[2] - s0[2], ln = Math.hypot(dx, dy, dz);
        L.laserN.pos = [(s0[0] + e0[0]) / 2, (s0[1] + e0[1]) / 2, (s0[2] + e0[2]) / 2]; L.laserN.rot = [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0]; L.laserN.scl = [0.012, 0.012, ln]; L.dotN.pos = e0.slice(); }
      else { L.laserN.pos = [0, -50, 0]; L.dotN.pos = [0, -50, 0]; } }
    if (L.gunN) { const rx = Math.cos(L.yaw), rz = Math.sin(L.yaw), bob = Math.sin(L.t * 9) * (Math.abs(L.mv[0]) + Math.abs(L.mv[1])) * 0.012, dn = L.rl > 0 ? 0.25 : 0;
      const sc = L.zoom && g.zoom > 1 ? 1 : 0; L.gunN.pos = [L.px + d[0] * 0.55 + rx * 0.22 * (1 - sc), ey - 0.2 + d[1] * 0.55 + bob - dn - (sc ? 0.5 : 0), L.pz + d[2] * 0.55 + rz * 0.22 * (1 - sc)]; L.gunN.rot = [L.pitch + (L.kickT > 0 ? 0.12 : 0), -L.yaw, 0]; } }

  // ---------- starting and ending ----------
  async function start(mode) { const a = A(), S = a.state(); if (mode === 'z' && !a.isOwner()) { S.bags = S.bags || 0; if (S.bags < ZBAGS) { const i = await a.dialog('<h3>🧟 Crackhead Apocalypse</h3><p>Getting in costs <b>' + ZBAGS + ' Suspicious Bags</b>. You have ' + S.bags + '.</p>', [['🛍️ Get bags', 'btn green'], ['‹ Back', 'btn ghost']]); if (i === 0 && a.bagShop) a.bagShop(); return; }
      const ok = await a.dialog('<h3>🧟 Crackhead Apocalypse</h3><p>Six blocks of the city at night. They keep coming, wave after wave. Every one you drop pays 🪙60.</p><p>Getting in: <b>' + ZBAGS + ' Suspicious Bags</b>.</p>', [['💀 Let’s go', 'btn red'], ['‹ Back', 'btn ghost']]); if (ok !== 0) return; S.bags -= ZBAGS; a.save(); a.paintCoins(); if (a.cloud) a.cloud(); }
    if (mode === 'mp' && (!root.LTMP || !(await root.LTMP.join(a, L)))) return;
    L.py = 0; L.roof = null; L.nearLadder = null; L.ladders = null;
    L.mode = mode; L.st = 'play'; L.t = 0; L.hp = 100; L.score = 0; L.them = 0; L.dead = 0; L.pitch = 0; L.duck = 0; L.duckOn = false; L.fire = false; L.mv = [0, 0]; L.rl = 0; L.cd = 0; L.slot = 0; L.flies = []; L.ammoS = GR.load().map(id => GR.stats(id).mag); L.ammo = L.ammoS[0]; L.zoom = 0; L.decoy = null; L.throws = 3; L.hudT = undefined;
    a.rebuild(); ui(); a.sfx('win'); }
  async function finish(won) { if (L.st !== 'play') return; L.st = 'over'; L.fire = false; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} const a = A(), S = a.state(); let pay = 0, head, line;
    if (L.mode === 'mp') { if (root.LTMP) root.LTMP.leave(); pay = 0; head = '🏘️ Left Block Party'; line = 'Rounds you win pay 🪙600 each.'; }
    else if (L.mode === 'tag') { pay = L.score * 60 + (won ? 800 : 0); head = won ? '🏆 You ran the arena' : '😤 They got you this time'; line = 'You tagged ' + L.score + ', got tagged ' + L.them + '.'; try { root.PROFILE && root.PROFILE.rec('lasertag', won ? 'w' : 'l', pay); } catch (e) {} }
    else { pay = L.kills * 60; head = '💀 They got you'; line = 'You made it to wave ' + L.wave + ' and dropped ' + L.kills + '.'; try { root.PROFILE && root.PROFILE.rec('zombies', L.wave >= 5 ? 'w' : 'l', pay); } catch (e) {} }
    if (pay && !a.isOwner()) { S.coins = (S.coins || 0) + pay; a.save(); a.paintCoins(); } a.sfx(won ? 'win' : 'no');
    setTimeout(async () => { await a.dialog('<h3>' + head + '</h3><p>' + line + '</p><p><b>+' + coin(pay) + '</b></p>', [['OK', 'btn green']]); quit(); }, 900); }

  // ---------- the screens ----------
  const btnS = 'pointer-events:auto;border:0;border-radius:12px;font:900 14px system-ui;cursor:pointer;';
  function ui() { let u = document.getElementById('ltUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'ltUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none'; document.body.appendChild(u);
    if (L.st === 'lobby') lobby(u); else controls(u); }
  function lobby(u) { const a = A(); GR.lobby(u, { maps: MAPS, map: () => L.map, setMap: m => { L.map = m; ui(); }, start, leave: () => { a.sfx('click'); GR.closeShop(); root.CITY.endSub(); }, refresh: () => { a.rebuild(); ui(); }, zbags: ZBAGS }); }
  function controls(u) { const a = A();
    u.innerHTML = '<div id="ltLook" style="position:absolute;left:45%;right:0;top:0;bottom:0;pointer-events:auto"></div>' +
      '<div style="position:absolute;left:50%;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border:2px solid rgba(255,255,255,.85);border-radius:50%;box-shadow:0 0 6px #22d3ee"><div style="position:absolute;left:8px;top:8px;width:2px;height:2px;background:#fff"></div></div>' +
      '<div id="ltHurt" style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 55%,rgba(220,38,38,.55));opacity:0;transition:opacity .15s"></div>' +
      '<div id="ltHud" style="position:absolute;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);background:rgba(0,0,0,.55);border-radius:12px;padding:6px 14px;font:900 14px system-ui;text-align:center;white-space:nowrap"></div>' +
      '<div id="ltBig" style="position:absolute;left:50%;top:30%;transform:translate(-50%,-50%);font:italic 900 44px Impact,system-ui;color:#fff;text-shadow:0 0 18px #22d3ee,0 3px 0 #000;opacity:0;transition:opacity .3s"></div>' +
      '<button id="ltQ" style="' + btnS + 'position:absolute;top:max(8px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));background:rgba(0,0,0,.6);border:2px solid #22d3ee;border-radius:30px;color:#a5f3fc;padding:6px 12px">‹ Back</button>' +
      '<button id="ltSet" style="' + btnS + 'position:absolute;top:max(8px,env(safe-area-inset-top));left:calc(max(10px,env(safe-area-inset-left)) + 88px);background:rgba(0,0,0,.6);border:2px solid #a78bfa;border-radius:30px;color:#ddd6fe;padding:6px 11px">⚙️ Speed</button>' +
      '<button id="ltClimb" style="' + btnS + 'position:absolute;left:calc(max(26px,env(safe-area-inset-left)) + 140px);bottom:calc(max(26px,env(safe-area-inset-bottom)) + 30px);display:none;background:rgba(234,179,8,.92);border:2px solid #fde68a;border-radius:30px;color:#1a1206;padding:9px 14px;font-size:14px">🪜 Climb up</button>' +
      '<div id="ltStick" style="position:absolute;left:max(26px,env(safe-area-inset-left));bottom:max(26px,env(safe-area-inset-bottom));width:124px;height:124px;border-radius:50%;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.35);pointer-events:auto"><div id="ltKnob" style="position:absolute;left:37px;top:37px;width:50px;height:50px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 0 10px #22d3ee"></div></div>' +
      '<button id="ltFire" style="' + btnS + 'position:absolute;right:max(28px,env(safe-area-inset-right));bottom:max(34px,env(safe-area-inset-bottom));width:104px;height:104px;border-radius:52px;background:radial-gradient(circle at 40% 35%,#f87171,#b91c1c);border:3px solid #fecaca;color:#fff;font-size:15px;box-shadow:0 0 22px rgba(239,68,68,.6);touch-action:none"><div id="ltFireK" style="position:absolute;left:30px;top:30px;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.75);pointer-events:none;display:flex;align-items:center;justify-content:center;color:#b91c1c;font:900 11px system-ui">FIRE</div></button>' +
      '<button id="ltRel" style="' + btnS + 'position:absolute;right:calc(max(28px,env(safe-area-inset-right)) + 150px);bottom:max(24px,env(safe-area-inset-bottom));width:66px;height:66px;border-radius:33px;background:rgba(30,58,138,.85);border:2px solid #93c5fd;color:#fff;font-size:12px">🔄<br>RELOAD</button>' +
      '<button id="ltSw" style="' + btnS + 'position:absolute;right:calc(max(28px,env(safe-area-inset-right)) + 160px);bottom:calc(max(24px,env(safe-area-inset-bottom)) + 104px);width:66px;height:66px;border-radius:33px;background:rgba(109,40,217,.85);border:2px solid #c4b5fd;color:#fff;font-size:12px">🔁<br>SWITCH</button>' +
      (gun().zoom > 1 ? '<button id="ltSc" style="' + btnS + 'position:absolute;right:calc(max(28px,env(safe-area-inset-right)) + 150px);bottom:calc(max(34px,env(safe-area-inset-bottom)) + 210px);width:62px;height:62px;border-radius:31px;background:' + (L.zoom ? 'rgba(34,197,94,.9)' : 'rgba(8,47,73,.9)') + ';border:2px solid #7dd3fc;color:#fff;font-size:11px">🔭<br>SCOPE</button>' : '') +
      (L.zoom && gun().sight === 'scope' ? '<div style="position:absolute;inset:0;background:radial-gradient(circle at center,transparent 34%,#000 35.5%);pointer-events:none"></div><div style="position:absolute;left:50%;top:0;bottom:0;width:1px;background:rgba(0,0,0,.8)"></div><div style="position:absolute;top:50%;left:0;right:0;height:1px;background:rgba(0,0,0,.8)"></div>' : '') +
      (true ? '<button id="ltTh" style="' + btnS + 'position:absolute;right:calc(max(28px,env(safe-area-inset-right)) + 40px);bottom:calc(max(34px,env(safe-area-inset-bottom)) + 250px);width:62px;height:62px;border-radius:31px;background:rgba(202,138,4,.9);border:2px solid #fde68a;color:#1a1206;font-size:11px">' + GR.tact()[1].split(' ')[0] + '<br>THROW</button>' : '') +
      '<button id="ltDuck" style="' + btnS + 'position:absolute;right:max(46px,env(safe-area-inset-right));bottom:calc(max(34px,env(safe-area-inset-bottom)) + 150px);width:66px;height:66px;border-radius:33px;background:rgba(55,65,81,.85);border:2px solid #d1d5db;color:#fff;font-size:12px">⬇️<br>DUCK</button>';
    const q = s => u.querySelector(s), st = q('#ltStick'), kn = q('#ltKnob'); let sid = null;
    const stickAt = e => { const r = st.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), mx = 44; if (d > mx) { dx *= mx / d; dy *= mx / d; } kn.style.left = 37 + dx + 'px'; kn.style.top = 37 + dy + 'px'; L.mv = [dx / mx, dy / mx]; };
    st.addEventListener('pointerdown', e => { e.preventDefault(); sid = e.pointerId; st.setPointerCapture(e.pointerId); stickAt(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) stickAt(e); });
    const stEnd = e => { if (e.pointerId !== sid) return; sid = null; kn.style.left = '37px'; kn.style.top = '37px'; L.mv = [0, 0]; }; st.addEventListener('pointerup', stEnd); st.addEventListener('pointercancel', stEnd);
    const lk = q('#ltLook'); let lid = null, lx = 0, ly = 0; lk.addEventListener('pointerdown', e => { lid = e.pointerId; lx = e.clientX; ly = e.clientY; lk.setPointerCapture(e.pointerId); });
    lk.addEventListener('pointermove', e => { if (e.pointerId !== lid) return; L.yaw += (e.clientX - lx) * 0.006 * SENS('ltLook'); L.pitch = Math.max(-1.1, Math.min(1.1, L.pitch - (e.clientY - ly) * 0.005 * SENS('ltLook'))); lx = e.clientX; ly = e.clientY; }); const lkEnd = e => { if (e.pointerId === lid) lid = null; }; lk.addEventListener('pointerup', lkEnd); lk.addEventListener('pointercancel', lkEnd); if (PC) pcMouse(lk);
    const hold = (el, on, off) => { el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (er) {} on(); }); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); };
    // the FIRE stick: push left/right to turn (keep holding to turn all the way around), up/down to aim high or low; let go and it shoots, and your view levels back out
    { const fb = q('#ltFire'), kn = q('#ltFireK'); let fid = null, cx = 0, cy = 0; const mv = e => { if (e.pointerId !== fid) return; let dx = e.clientX - cx, dy = e.clientY - cy; const d = Math.hypot(dx, dy), mx = 40; if (d > mx) { dx *= mx / d; dy *= mx / d; } kn.style.left = 30 + dx + 'px'; kn.style.top = 30 + dy + 'px'; L.aim = [dx / mx, dy / mx]; };
      fb.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fid = e.pointerId; fb.setPointerCapture(fid); const r = fb.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; L.aim = [0, 0]; L.level = 0; mv(e); });
      fb.addEventListener('pointermove', mv); const up = e => { if (e.pointerId !== fid) return; fid = null; kn.style.left = kn.style.top = '30px'; L.aim = null; L.level = 1; L.burst = gun().rate > 5 ? 0.35 : 0.01; }; fb.addEventListener('pointerup', up); fb.addEventListener('pointercancel', up); } hold(q('#ltRel'), reload, () => {}); hold(q('#ltSw'), swap, () => {}); if (q('#ltTh')) hold(q('#ltTh'), toss, () => {}); if (q('#ltSc')) hold(q('#ltSc'), () => { L.zoom = L.zoom ? 0 : 1; ui(); }, () => {}); hold(q('#ltDuck'), () => { L.duckOn = !L.duckOn; q('#ltDuck').style.background = L.duckOn ? 'rgba(34,197,94,.85)' : 'rgba(55,65,81,.85)'; }, () => {});
    q('#ltSet').onclick = () => { const S = a.state(); S.set = S.set || {}; const row = (k, lab, mn, mx) => '<label style="display:block;text-align:left;margin:8px 0;font:800 13px system-ui">' + lab + ' <b id="lv_' + k + '">' + Math.round(SENS(k) * 100) + '%</b><input type="range" min="' + mn + '" max="' + mx + '" value="' + Math.round(SENS(k) * 100) + '" data-sk="' + k + '" style="width:100%"></label>';
      a.dialog('<h3>⚙️ Speed & sensitivity</h3>' + row('ltMove', '🏃 How fast you move', 30, 150) + row('ltAim', '🕹️ FIRE stick turning speed', 30, 250) + row('ltLook', '👆 Drag-to-look speed', 30, 250), [['Done', 'btn green']]);
      setTimeout(() => document.querySelectorAll('[data-sk]').forEach(r => r.oninput = () => { S.set[r.dataset.sk] = +r.value / 100; document.getElementById('lv_' + r.dataset.sk).textContent = r.value + '%'; a.save(); }), 50); };
    q('#ltClimb').onclick = () => { if (L.roof) { const ld = L.roof[5]; L.roof = null; L.py = 0; L.px = ld.x; L.pz = ld.z; } else if (L.nearLadder) { const ld = L.nearLadder; L.roof = [ld.r[0], ld.r[1], ld.r[2], ld.r[3], ld.r[4], ld]; L.py = ld.r[4]; L.px = ld.tx; L.pz = ld.tz; } a.sfx('click'); };
    q('#ltQ').onclick = async () => { L.fire = false; const i = await a.dialog('<h3>Are you sure you want to leave?</h3><p>' + (L.mode === 'mp' ? 'You’ll leave the Block Party.' : L.mode === 'z' ? 'Your bags for this run are spent.' : 'You keep what you tagged so far.') + '</p>', [['Quit', 'btn'], ['Keep playing', 'btn green']]); if (i === 0) finish(false); };
    if (L.mode === 'mp' && root.LTMP) root.LTMP.hud(u);
    window.addEventListener('keydown', keys); window.addEventListener('keyup', keys); paintHud(); }
  function keys(e) { if (!L.on || L.st !== 'play' || /input|textarea/i.test((e.target || {}).tagName || '')) return; const d = e.type === 'keydown', k = e.key.toLowerCase(); if (k === 'w') L.mv[1] = d ? -1 : 0; if (k === 's') L.mv[1] = d ? 1 : 0; if (k === 'a') L.mv[0] = d ? -1 : 0; if (k === 'd') L.mv[0] = d ? 1 : 0; if (k === ' ') L.fire = d; if (k === 'r' && d) reload(); if (k === 'q' && d) swap(); if (k === 'g' && d) toss(); if (k === 'c' && d) L.duckOn = !L.duckOn; if (k === 'arrowleft') L.yaw -= 0.08; if (k === 'arrowright') L.yaw += 0.08; if (k === 'arrowup' && d) L.pitch = Math.min(1.1, L.pitch + 0.06); if (k === 'arrowdown' && d) L.pitch = Math.max(-1.1, L.pitch - 0.06); if (k === 'e' && d) { const c = document.getElementById('ltClimb'); if (c && c.offsetParent) c.click(); } if (k === 'z' && d) { const z = document.getElementById('ltSc'); if (z) z.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); } if (k === ' ' || k.startsWith('arrow')) e.preventDefault(); }
  function paintHud() { const h = document.getElementById('ltHud'); if (!h) return; const g = gun(), T = GR.tact(), bar = '<span style="display:inline-block;width:90px;height:9px;background:#333;border-radius:5px;vertical-align:middle;overflow:hidden"><span style="display:block;height:9px;width:' + L.hp + '%;background:' + (L.hp > 40 ? '#22c55e' : '#ef4444') + '"></span></span>';
    h.innerHTML = bar + ' &nbsp;' + (L.rl > 0 ? '🔄 Reloading' : '🔋 ' + L.ammo + '/' + g.mag) + ' &nbsp;' + T[1].split(' ')[0] + L.throws + ' &nbsp;' + (L.mode === 'mp' ? (L.dead ? '👀 Out · watching' : (root.LTMP.rules() <= 3 ? '🎯 ' + Math.max(0, Math.round(L.hp / Math.ceil(100 / root.LTMP.rules()) + 0.49)) + ' shot' + (root.LTMP.rules() > 1 ? 's' : '') + ' left' : '❤️ ' + Math.max(0, Math.round(L.hp * root.LTMP.rules() / 100)) + ' HP')) : L.mode === 'tag' ? '🎯 ' + L.score + ' – ' + L.them + ' &nbsp;⏱️ ' + Math.ceil(L.left || 0) + 's' : '🧟 Wave ' + L.wave + ' · ' + L.kills + ' dropped');
    const hu = document.getElementById('ltHurt'); if (hu) hu.style.opacity = L.hurtT > 0 ? 1 : 0; if (L.hurtT > 0) L.hurtT -= 0.25; }
  function banner(t) { const b = document.getElementById('ltBig'); if (!b) return; b.textContent = t; b.style.opacity = 1; clearTimeout(L.bT); L.bT = setTimeout(() => { b.style.opacity = 0; }, 1100); }

  Object.assign(L, { paintHud, person, place, hurt, banner, blocked, beam, refill: () => { L.ammoS = GR.load().map(id => GR.stats(id).mag); L.ammo = L.ammoS[L.slot]; L.rl = 0; paintHud(); } });
  root.LASERTAG = { open, start, _L: L };
})(window);
