/* Walking around the social rooms: you move your own person anywhere in the room (stick on the left), the camera follows behind
   you, and everybody else walks around too. The person you're facing lights up (a ring under their feet): tap 👋 to add them,
   see their profile, or pass them your blunt. Right side: 👊 punch and 🦵 kick. Get hit too many times and you go down for a few seconds.
   Only the people closest to you are drawn in full, so a room can hold a lot of people and the phone stays smooth. */
(function (root) {
  'use strict';
  let A = null, T = null; const sfx = k => { try { (A.sfx || root.SFX || (() => {}))(k); } catch (e) {} }; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const W = { st: 100, on: false, me: { x: 0, z: 6, h: Math.PI, y: 0 }, mv: [0, 0], others: new Map(), av: new Map(), boxes: [], bounds: null, sent: 0, t: 0, hp: 100, down: 0, act: null, target: null, lit: null, floors: null };
  const FULL = 28, RAD = 0.42, SPEED = 4.2;
  const walkable = () => !!(T && T.on && T.room && T.room[2] === 'spot' && T.room[0] !== 'arena1' && !(root.BOWL && root.BOWL._B && root.BOWL._B.run));

  // ---------- collision: every solid box in the room (tables, bars, walls, stages) ----------
  function solid(p, s, r) { if (!s || s[1] < 0.45) return; const bot = p[1] - s[1] / 2, top = p[1] + s[1] / 2; if (top < 0.25 || (bot > 1.7 && !(T && T.floors))) return; // rugs and (in one-floor rooms) signs and ceilings don't stop you
    if (r && (Math.abs(r[0]) > 0.01 || Math.abs(r[2]) > 0.01)) return; const a = r ? r[1] || 0 : 0, c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a)), hx = (s[0] * c + s[2] * sn) / 2, hz = (s[0] * sn + s[2] * c) / 2;
    if (hx * hz > 160) return; W.boxes.push([p[0] - hx, p[0] + hx, p[2] - hz, p[2] + hz, bot, top]); }
  function blocked(x, z, r, y) { y = y || 0; for (const b of W.boxes) if (x > b[0] - r && x < b[1] + r && z > b[2] - r && z < b[3] + r && b[5] > y + 0.3 && b[4] < y + 1.7) return true;
    const B = W.bounds; if (B && (x < -B[0] + r || x > B[0] - r || z < B[2] + r || z > B[3] - r)) return true; return false; }
  const bump = (o, x, z) => { if (o !== W.me) return false; for (const q of W.others.values()) if (!(q.down > 0) && Math.hypot(q.x - x, q.z - z) < 0.75 && Math.hypot(q.x - x, q.z - z) < Math.hypot(q.x - o.x, q.z - o.z)) return true; return false; }; // people don't walk through each other
  const fence = (o, x, z) => !!(T && T.block && T.block(x, z, o.y || 0, o.x, o.z));
  function slide(o, nx, nz, r) { const y = floorAt(o.x, o.z); if (!blocked(nx, o.z, r, y) && !bump(o, nx, o.z) && !fence(o, nx, o.z)) o.x = nx; if (!blocked(o.x, nz, r, y) && !bump(o, o.x, nz) && !fence(o, o.x, nz)) o.z = nz; o.y = floorAt(o.x, o.z); }
  // stairs and upper floors (rooms that have them hand us a function)
  const floorAt = (x, z) => W.floors ? W.floors(x, z, W.me.y || 0) : 0;
  function spawn() { const B = W.bounds || [12, 8, -8, 9]; for (let k = 0; k < 60; k++) { const x = (Math.random() - 0.5) * B[0] * 1.2, z = B[3] - 2 - Math.random() * 3; if (!blocked(x, z, 0.6, 0)) return [x, z]; } return [0, B[3] - 2]; }

  // ---------- building everybody (called from the room build, every rebuild) ----------
  function people(W3, scene, ctx) { W.boxes = ctx.boxes || []; W.bounds = ctx.bounds || null; W.floors = ctx.floors || null; W.floorsOn = !!ctx.floors; W.scene = scene; W.servers = []; W.W3 = W3; W.av = new Map(); const m = W3.m, G = root.G3;
    if (!W.on || W.room !== T.room[0]) { W.on = true; W.room = T.room[0]; const s = spawn(); W.me = { x: s[0], z: s[1], h: Math.PI, y: 0 }; W.hp = 100; W.down = 0; T.yaw = 0; T.pitch = 0.32; T.dist = 7; }
    if (!T.roster.has(T.me)) T.roster.set(T.me, { i: T.me, pid: A.pid(), name: A.name(), look: A.lookJson() });
    const all = [...T.roster.values()], pos = p => p.i === T.me ? W.me : (W.others.get(p.i) || (p.p ? Object.assign({}, p.p) : null));
    all.forEach(p => { if (p.i !== T.me && !W.others.has(p.i)) { const q = p.p || (() => { const s = spawn(); return { x: s[0], z: s[1], h: 0 }; })(); W.others.set(p.i, { x: q.x, z: q.z, y: q.y || 0, h: q.h || 0, tx: q.x, tz: q.z, ty: q.y || 0, th: q.h || 0, ph: 0, hp: 100 }); } });
    for (const i of [...W.others.keys()]) if (!T.roster.has(i)) W.others.delete(i);
    const near = all.slice().sort((a, b) => { const pa = pos(a) || W.me, pb = pos(b) || W.me; return Math.hypot(pa.x - W.me.x, pa.z - W.me.z) - Math.hypot(pb.x - W.me.x, pb.z - W.me.z); });
    W.seats = (ctx.seats || []).map(s2 => ({ x: s2[0], y: s2[1], z: s2[2], h: s2[3] })); const toon = c => W3.mat(c, { toon: 2, spec: 0.25, shin: 24, outline: 0.006 });
    near.forEach((p, k) => { const g = W3.group([0, 0, 0], [0, 0, 0], []); let P = null;
      if (k < FULL || p.i === T.me) { let look = null; try { look = JSON.parse(p.look); } catch (e) {} try { P = W3.buildPlayer(look); const kk = 0.85; P.sit = { pos: (P.pos || [0, 0, 0]).slice(), legs: P.parts && P.parts.legs ? P.parts.legs.map(L => [L[0].rot.slice(), L[1] ? L[1].rot.slice() : null]) : [] }; P.stand = [0, (P.standY || 2.62) / 1.22 * kk, 0]; P.pos = P.stand.slice(); P.scl = [kk, kk, kk]; if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; if (L[1]) L[1].rot = [0, 0, 0]; }); g.kids.push(P); } catch (e) { P = null; } }
      if (!P) { const sk = toon('#2a2320'); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, 2.9, 0], [0, 0, 0], [0.26, 0.3, 0.26])); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, 1.9, 0], [0, 0, 0], [0.45, 0.95, 0.3])); }
      const ring = W3.node(m('ring', G.torus(1, 0.06, 28, 6)), W3.mat('#22d3ee', { unlit: true }), [0, 0.04, 0], [0, 0, 0], [0.7, 0.4, 0.7]); ring.hidden = true; g.kids.push(ring);
      const plate = W3.group([0, 0, 0], [0, 0, 0], [W3.node(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: plateTex(W3, p.name, p.i === T.me), unlit: true, twoSide: true }), [0, 0, 0], [Math.PI / 2, 0, 0], [1.3, 1, 0.32])]);
      scene.kids.push(g, plate); W.av.set(p.i, { g, P, ring, plate, p }); });
    place(0); }
  function plateTex(W3, name, mine) { return W3.canvasTex('wkName_' + (mine ? '!' : '') + name, 256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = mine ? 'rgba(255,204,51,.92)' : 'rgba(0,0,0,.72)'; x.beginPath(); x.roundRect ? x.roundRect(0, 0, w, h, 18) : x.rect(0, 0, w, h); x.fill(); x.font = '800 38px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = mine ? '#1a1000' : '#ffe08a'; x.fillText(String(name).slice(0, 14), w / 2, h / 2 + 2); }); }

  // ---------- every frame ----------
  function frame(dt, R) { if (!walkable() || !W.av.size) return null; dt = Math.min(dt, 0.05); W.t += dt;
    const me = W.me; let moving = 0;
    if (W.down > 0) { W.down -= dt; if (W.down <= 0) { W.hp = 100; } }
    else if (!W.act || W.act.k === 'emote') { const f = -W.mv[1], s = W.mv[0], amt = Math.min(1, Math.hypot(f, s)); if (amt > 0.08) { if (W.sitting) { W.sitting = false; me.y = W.sitFrom || 0; } const fy = T.yaw, fx = -Math.sin(fy), fz = -Math.cos(fy), rx = Math.cos(fy), rz = -Math.sin(fy), dx = fx * f + rx * s, dz = fz * f + rz * s, L = Math.hypot(dx, dz) || 1;
        slide(me, me.x + dx / L * SPEED * amt * dt, me.z + dz / L * SPEED * amt * dt, RAD); me.h = Math.atan2(dx, dz); moving = amt; W.act = null; } }
    me.v = moving; if (W.act) { W.act.t += dt; if (W.act.t > W.act.dur) W.act = null; }
    for (const [i, o] of W.others) { const k = Math.min(1, dt * 8), dx = o.tx - o.x, dz = o.tz - o.z; o.x += dx * k; o.z += dz * k; o.y += ((o.ty || 0) - (o.y || 0)) * k; let dh = o.th - o.h; while (dh > Math.PI) dh -= Math.PI * 2; while (dh < -Math.PI) dh += Math.PI * 2; o.h += dh * k; o.v = Math.min(1, Math.hypot(dx, dz) * 6) || (o.vv || 0);
      if (o.act) { o.act.t += dt; if (o.act.t > o.act.dur) o.act = null; } if (o.down > 0) o.down -= dt; if (o.knock) { const kk = Math.min(1, dt * 10); o.x += o.knock[0] * kk; o.z += o.knock[1] * kk; o.knock[0] *= 1 - kk; o.knock[1] *= 1 - kk; } }
    // who you're facing
    let best = null, bd = 3.6; for (const [i, o] of W.others) { const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz); if (d > bd || d < 0.01) continue; const ang = Math.abs(((Math.atan2(dx, dz) - me.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (ang < 0.9 && d < bd) { bd = d; best = i; } }
    if (best !== W.target) { W.target = best; paintTarget(); }
    { let sb = null, sd = 1.6; if (!W.sitting) for (const q of W.seats || []) { const d2 = Math.hypot(q.x - me.x, q.z - me.z); if (d2 < sd && Math.abs((q.y - 1.4) - (me.y || 0)) < 2) { sd = d2; sb = q; } } if (sb !== W.seat) { W.seat = sb; const b = document.getElementById('wkSit'); if (b) b.style.display = sb || W.sitting ? '' : 'none'; if (b) b.textContent = W.sitting ? '🧍 Stand up' : '🪑 Sit'; } }
    place(dt); servers(dt);
    W.st = Math.min(100, (W.st == null ? 100 : W.st) + dt * (W.blocking ? 4 : 14)); if (W.down <= 0 && performance.now() - (W.lastHit || 0) > 9000 && W.hp < 100) W.hp = Math.min(100, W.hp + dt * 20);
    if (zone() !== W.zoneShown) fightButtons(); if ((W.bt = (W.bt || 0) + dt) > 0.2) { W.bt = 0; paintBars(); }
    // send where you are (8 a second while moving, every 2 seconds standing still)
    const now = performance.now(); if (now - W.sent > (moving ? 120 : 2000) && T.ws && T.ws.readyState === 1) { W.sent = now; try { T.ws.send(JSON.stringify({ t: 'pos', x: me.x, y: me.y || 0, z: me.z, h: me.h, v: moving ? 1 : 0, w: W.sitting ? 'sit' : '' })); } catch (e) {} }
    // camera: behind you, a little above, looking past you
    const cp = Math.cos(T.pitch), d = Math.max(3.5, Math.min(14, T.dist)), fy = (me.y || 0) + 1.5, pos = [me.x + Math.sin(T.yaw) * cp * d, fy + Math.sin(T.pitch) * d, me.z + Math.cos(T.yaw) * cp * d];
    const B = W.bounds; if (B) { pos[0] = Math.max(-B[0] + 0.4, Math.min(B[0] - 0.4, pos[0])); pos[2] = Math.max(B[2] + 0.4, Math.min(B[3] - 0.4, pos[2])); pos[1] = Math.max(fy - 0.5, Math.min((me.y || 0) + B[1] - 0.3, pos[1])); }
    T.picks = [...W.av.entries()].map(([i, a]) => { const o = i === T.me ? me : W.others.get(i) || me; return { p: a.p, at: [o.x, (o.y || 0) + 2.6, o.z], r: 0.8 }; });
    return { pos, at: [me.x, fy, me.z], fov: 56 }; }
  function place(dt) { const cy = T.yaw;
    for (const [i, a] of W.av) { const o = i === T.me ? W.me : W.others.get(i); if (!o) continue; const dn = i === T.me ? W.down > 0 : o.down > 0, act = i === T.me ? W.act : o.act;
      const sit = i === T.me ? W.sitting : o.w === 'sit'; a.g.pos = [o.x, o.y || 0, o.z]; a.g.rot = [0, o.h || 0, dn ? -1.45 : 0]; a.plate.pos = [o.x, (o.y || 0) + (dn ? 1.2 : 3.95), o.z]; a.plate.rot = [0, cy, 0]; a.plate.hidden = i === T.me; a.ring.hidden = i !== W.target;
      if (i === W.target) { const s = 0.7 + Math.sin(W.t * 6) * 0.06; a.ring.scl = [s, 0.4, s]; }
      const P = a.P; if (!P || !P.parts) continue; if (sit && P.sit) { P.pos = P.sit.pos.slice(); P.parts.legs && P.parts.legs.forEach((L, k) => { const d = P.sit.legs[k]; if (d) { L[0].rot = d[0].slice(); if (L[1] && d[1]) L[1].rot = d[1].slice(); } }); if (P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = [0, 0, x.s * 0.1]; }); continue; } else if (P.stand) P.pos = P.stand.slice(); o.ph = (o.ph || 0) + (dt || 0) * 9 * (o.v || 0); const sw = Math.sin(o.ph) * 0.55 * Math.min(1, o.v || 0);
      if (P.parts.legs) P.parts.legs.forEach((L, k) => { L[0].rot = [k ? sw : -sw, 0, 0]; if (L[1]) L[1].rot = [Math.max(0, (k ? -sw : sw)) * 0.9, 0, 0]; });
      if (P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = [(x.s > 0 ? sw : -sw) * 0.8, 0, x.s * 0.12]; if (x.el) x.el.rot = [0, 0, 0]; });
      const blk = i === T.me ? W.blocking : o.block; if (blk && !dn && P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = [-2.1, x.s * -0.5, 0]; if (x.el) x.el.rot = [-1.9, 0, 0]; });
      if (act && !dn) { const k = Math.sin(Math.min(1, act.t / act.dur) * Math.PI);
        if (act.k === 'punch' && P.parts.arms) { const x = P.parts.arms[act.side || 0] || P.parts.arms[0]; x.sh.rot = [-1.55 * k, 0, x.s * 0.1]; if (x.el) x.el.rot = [0, 0, 0]; }
        if ((act.k === 'hook' || act.k === 'upper') && P.parts.arms) { const x = P.parts.arms[act.side || 0] || P.parts.arms[0]; x.sh.rot = act.k === 'hook' ? [-1.4 * k, x.s * 0.9 * k, x.s * 0.3] : [-2.3 * k, 0, x.s * 0.1]; if (x.el) x.el.rot = act.k === 'hook' ? [-0.9 * k, 0, 0] : [-1.3 * k, 0, 0]; }
        if (act.k === 'knee' && P.parts.legs) { const L = P.parts.legs[0]; L[0].rot = [-1.5 * k, 0, 0]; if (L[1]) L[1].rot = [1.6 * k, 0, 0]; }
        if (act.k === 'td') { a.g.rot = [0.6 * k, o.h || 0, 0]; if (P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = [-1.5 * k, 0, x.s * 0.3]; }); }
        if (act.k === 'kick' && P.parts.legs) { const L = P.parts.legs[0]; L[0].rot = [-1.4 * k, 0, 0]; if (L[1]) L[1].rot = [0.3 * k, 0, 0]; }
        if (act.k === 'hurt') a.g.rot = [-0.35 * k, o.h || 0, 0]; } } }

  // ---------- your buttons ----------
  function ui(root0) { const old = document.getElementById('wkUI'); if (old) old.remove(); if (!walkable()) return; const u = document.createElement('div'); u.id = 'wkUI'; u.style.cssText = 'position:absolute;inset:0;pointer-events:none';
    const B = 'pointer-events:auto;position:absolute;border-radius:50%;color:#fff;font:900 12px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:none';
    u.innerHTML = '<div id="wkStick" style="' + B + ';left:max(18px,env(safe-area-inset-left));bottom:calc(env(safe-area-inset-bottom) + 150px);width:118px;height:118px;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.35)"><div id="wkKnob" style="position:absolute;left:35px;top:35px;width:48px;height:48px;border-radius:50%;background:rgba(255,255,255,.6);box-shadow:0 0 10px #22d3ee"></div></div>' +
      '<div id="wkSit" style="pointer-events:auto;position:absolute;left:calc(max(18px,env(safe-area-inset-left)) + 128px);bottom:calc(env(safe-area-inset-bottom) + 160px);display:none;background:rgba(55,48,163,.92);border:2px solid #c7d2fe;border-radius:22px;padding:8px 14px;color:#fff;font:900 14px system-ui;cursor:pointer">🪑 Sit</div>' +
      '<div id="wkWho" style="pointer-events:auto;position:absolute;right:calc(max(22px,env(safe-area-inset-right)) + 10px);bottom:calc(env(safe-area-inset-bottom) + 232px);display:none;background:rgba(8,47,73,.92);border:2px solid #22d3ee;border-radius:24px;padding:8px 14px;color:#e0fbff;font:900 14px system-ui;cursor:pointer;box-shadow:0 0 14px rgba(34,211,238,.5);max-width:46vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div>';
    root0.appendChild(u); const st = u.querySelector('#wkStick'), kn = u.querySelector('#wkKnob'); let sid = null;
    const at = e => { const r = st.getBoundingClientRect(); let dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2; const d = Math.hypot(dx, dy), mx = 42; if (d > mx) { dx *= mx / d; dy *= mx / d; } kn.style.left = 35 + dx + 'px'; kn.style.top = 35 + dy + 'px'; W.mv = [dx / mx, dy / mx]; };
    st.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sid = e.pointerId; st.setPointerCapture(sid); at(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === sid) at(e); });
    const end = e => { if (e.pointerId !== sid) return; sid = null; kn.style.left = kn.style.top = '35px'; W.mv = [0, 0]; }; st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end);
    const tap = (id, fn) => u.querySelector(id).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
    tap('#wkSit', sitToggle); fightButtons(); tap('#wkWho', who); paintTarget(); }
  function paintTarget() { const b = document.getElementById('wkWho'); if (!b) return; const a = W.target != null && W.av.get(W.target); b.style.display = a ? '' : 'none'; if (a) b.textContent = '👋 ' + a.p.name; }

  function sitToggle() { const me = W.me; if (W.sitting) { W.sitting = false; me.y = W.sitFrom || 0; } else if (W.seat) { W.sitFrom = me.y || 0; W.sitting = true; me.x = W.seat.x; me.z = W.seat.z; me.h = W.seat.h; me.y = W.seat.y - 1.1; } W.sent = 0; W.seat = undefined; }
  // a waitress brings your drink from the bar to you
  function serve(bar, what) { const W3 = W.W3, sc = W.scene; if (!W3 || !sc) return; let P; try { P = W3.buildPlayer(Object.assign({ anime: 1 }, root.ANIME.DEFAULT, { g: 'girl', skin: 8 + Math.floor(Math.random() * 20), hair: ['bun', 'long', 'ponytail', 'curly'][Math.floor(Math.random() * 4)], outfit: 'leather~plain', color: 0, hat: 'none', glasses: 'none' })); } catch (e) { return; }
    const k = 0.85; P.pos = [0, (P.standY || 2.62) / 1.22 * k, 0]; P.scl = [k, k, k]; if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; if (L[1]) L[1].rot = [0, 0, 0]; }); const g = W3.group([bar[0], W.me.y || 0, bar[2]], [0, 0, 0], [P]); sc.kids.push(g); const tray = W3.node(W3.m('box', root.G3.box(1, 1, 1)), W3.mat('#e5e7eb', { spec: 2 }), [0.35, 2.3, 0.3], [0, 0, 0], [0.5, 0.05, 0.5]); g.kids.push(tray);
    const sv = { g, P, x: bar[0], z: bar[2], st: 'go', t: 0, what, ph: 0 }; (W.servers = W.servers || []).push(sv); toast2('🍸 Your drink is on the way.'); }
  function servers(dt) { for (const v of (W.servers || []).slice()) { v.t += dt; const me = W.me; if (v.bx === undefined) { v.bx = v.x; v.bz = v.z; } const tx = v.st === 'go' ? me.x : v.bx, tz = v.st === 'go' ? me.z : v.bz;
      const dx = tx - v.x, dz = tz - v.z, d = Math.hypot(dx, dz), stop = v.st === 'go' ? 1.0 : 0.2, moving = d > stop && v.st !== 'give';
      if (moving) { const sp = 2.6 * dt; v.x += dx / d * Math.min(sp, d - stop); v.z += dz / d * Math.min(sp, d - stop); v.ph += dt * 9; } v.g.pos = [v.x, me.y || 0, v.z]; if (d > 0.05) v.g.rot = [0, Math.atan2(dx, dz), 0];
      const P = v.P, sw = moving ? Math.sin(v.ph) * 0.5 : 0; if (P.parts && P.parts.legs) P.parts.legs.forEach((L, k) => { L[0].rot = [k ? sw : -sw, 0, 0]; if (L[1]) L[1].rot = [0, 0, 0]; }); if (P.parts && P.parts.arms) { const a = P.parts.arms[1] || P.parts.arms[0]; a.sh.rot = [v.st === 'back' ? 0 : -1.4, 0, 0]; }
      if (v.st === 'go' && !moving) { v.st = 'give'; v.t = 0; toast2('🍸 Here you go: ' + v.what + '. Enjoy.'); try { if (T.ws && T.ws.readyState === 1) T.ws.send(JSON.stringify({ t: 'say', text: v.what.split(' ')[0] + ' got served a ' + v.what.replace(/^\S+ /, '') })); } catch (e) {} }
      if (v.st === 'give' && v.t > 1.6) { v.st = 'back'; v.g.kids = v.g.kids.filter(n => n === v.P); }
      if (v.st === 'back' && !moving) { const i = W.scene.kids.indexOf(v.g); if (i >= 0) W.scene.kids.splice(i, 1); W.servers.splice(W.servers.indexOf(v), 1); } } }
  const toast2 = t => { try { A.toast(t, 2500); } catch (e) {} };
  // ---------- fighting ----------
  // ---------- fighting ----------
  // moves: [label, emoji, damage, stamina, reach, animation, knocks them down?]
  const MOVES = { punch: ['PUNCH', '👊', 9, 10, 1.3, 'punch'], kick: ['KICK', '🦵', 13, 16, 1.6, 'kick'],
    jab: ['JAB', '👊', 6, 7, 1.35, 'punch'], hook: ['HOOK', '🤜', 11, 14, 1.2, 'hook'], upper: ['UPPERCUT', '⬆️', 15, 20, 1.1, 'upper'],
    knee: ['KNEE', '🦿', 14, 18, 1.0, 'knee'], td: ['TAKEDOWN', '🤼', 8, 26, 1.1, 'td', 1.6] };
  const SETS = { box: ['jab', 'hook', 'upper'], mma: ['punch', 'kick', 'knee', 'td'], street: ['punch', 'kick'] };
  const zone = () => (T && T.fightZone && T.fightZone(W.me.x, W.me.z)) || 'street';
  function strike(k) { const M = MOVES[k]; if (!M || W.down > 0 || W.blocking || (W.act && W.act.k !== 'emote')) return; const z = zone(); if (!SETS[z].includes(k)) return;
    const tired = W.st < M[3]; W.st = Math.max(0, W.st - M[3]); W.act = { k: M[5], t: 0, dur: M[5] === 'kick' || M[5] === 'knee' ? 0.5 : M[5] === 'td' ? 0.6 : 0.32, side: (W.side = 1 - (W.side || 0)) }; sfx('click'); send({ t: 'act', k: 'punch', d: W.act.side, s: M[5] });
    const me = W.me; for (const [i, o] of W.others) { const dx = o.x - me.x, dz = o.z - me.z, d = Math.hypot(dx, dz), ang = Math.abs(((Math.atan2(dx, dz) - me.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (d < M[4] && ang < 0.8 && !(o.down > 0)) { const dmg = Math.round(M[2] * (tired ? 0.4 : 1) * (0.85 + Math.random() * 0.3)); o.act = { k: 'hurt', t: 0, dur: 0.3 }; o.knock = [dx / d * 0.4, dz / d * 0.4]; send({ t: 'act', k: 'hit', to: i, d: dmg, s: M[6] ? 'td' : '' }); setTimeout(() => sfx('coin'), 60); break; } }
    paintBars(); }
  function gotHit(from, dmg, how) { if (W.down > 0) return; if (W.blocking) dmg = Math.max(1, Math.round(dmg * 0.25)); W.hp = Math.max(0, W.hp - dmg); W.lastHit = performance.now(); W.foe = from; W.act = { k: 'hurt', t: 0, dur: 0.3 }; sfx('no');
    const o = W.others.get(from); if (o) { const dx = W.me.x - o.x, dz = W.me.z - o.z, d = Math.hypot(dx, dz) || 1; slide(W.me, W.me.x + dx / d * 0.4, W.me.z + dz / d * 0.4, RAD); }
    send({ t: 'act', k: 'hp', d: W.hp, to: from });
    if (W.hp <= 0) { const ring = zone() !== 'street'; W.down = ring ? 7 : 3.5; send({ t: 'act', k: ring ? 'ko' : 'down', to: from }); if (ring) { koBanner('💥 KNOCKED OUT'); } else toast2('💫 You got knocked down.'); }
    else if (how === 'td' && !W.blocking) { W.down = 1.6; send({ t: 'act', k: 'down', d: 2 }); toast2('🤼 Taken down!'); }
    paintBars(); }
  function koBanner(t) { const b = document.createElement('div'); b.textContent = t; b.style.cssText = 'position:fixed;left:50%;top:38%;transform:translate(-50%,-50%) scale(.5);z-index:90;font:italic 900 54px Impact,system-ui;color:#fde047;text-shadow:0 0 24px #ef4444,0 4px 0 #000;pointer-events:none;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .5s;white-space:nowrap'; document.body.appendChild(b); requestAnimationFrame(() => { b.style.transform = 'translate(-50%,-50%) scale(1)'; }); setTimeout(() => { b.style.opacity = 0; }, 2000); setTimeout(() => b.remove(), 2600); }
  // the health and stamina bars (only when you're in the ring or the cage, or you just got hit)
  function paintBars() { let b = document.getElementById('wkBars'); const z = zone(), show = z !== 'street' || (performance.now() - (W.lastHit || 0) < 6000); if (!show) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'wkBars'; const ui0 = document.getElementById('wkUI'); if (!ui0) return; ui0.appendChild(b); }
    b.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 90px);display:flex;gap:14px;pointer-events:none;font:900 11px system-ui;color:#fff;text-shadow:0 1px 2px #000';
    const bar = (lab, v, c) => '<div style="width:130px"><div style="display:flex;justify-content:space-between"><span>' + lab + '</span><span>' + Math.round(v) + '</span></div><div style="height:9px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.4);border-radius:5px;overflow:hidden"><div style="height:100%;width:' + Math.max(0, Math.min(100, v)) + '%;background:' + c + '"></div></div></div>';
    const foe = W.foe != null && W.others.get(W.foe), fa = foe && W.av.get(W.foe);
    b.innerHTML = '<div style="display:flex;flex-direction:column;gap:3px">' + bar('❤️ YOU', W.hp, W.hp > 35 ? '#22c55e' : '#ef4444') + bar('⚡ STAMINA', W.st, '#38bdf8') + '</div>' + (foe ? '<div style="display:flex;flex-direction:column;gap:3px">' + bar('❤️ ' + (fa ? fa.p.name.slice(0, 10) : 'THEM'), foe.hp == null ? 100 : foe.hp, '#f97316') + '</div>' : ''); }
  function setBlock(on) { W.blocking = on; send({ t: 'act', k: 'block', d: on ? 1 : 0 }); }
  function fightButtons() { const u = document.getElementById('wkUI'); if (!u) return; u.querySelectorAll('.wkF').forEach(e => e.remove()); const z = zone(); W.zoneShown = z; const L = SETS[z];
    const pos = z === 'street' ? [[22, 70, 78], [130, 40, 66]] : [[22, 66, 74], [120, 30, 64], [116, 118, 64], [22, 160, 64]];
    const COL = { punch: ['#f87171', '#991b1b'], jab: ['#f87171', '#991b1b'], hook: ['#fb923c', '#9a3412'], upper: ['#facc15', '#854d0e'], kick: ['#fb923c', '#9a3412'], knee: ['#c084fc', '#581c87'], td: ['#38bdf8', '#075985'] };
    L.forEach((k, n) => { const M = MOVES[k], p = pos[n], c = COL[k], e = document.createElement('div'); e.className = 'wkF'; e.style.cssText = 'pointer-events:auto;position:absolute;right:calc(max(' + p[0] + 'px,env(safe-area-inset-right)));bottom:calc(env(safe-area-inset-bottom) + ' + p[1] + 'px);width:' + p[2] + 'px;height:' + p[2] + 'px;border-radius:50%;background:radial-gradient(circle at 40% 35%,' + c[0] + ',' + c[1] + ');border:2px solid rgba(255,255,255,.7);color:#fff;font:900 10px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;touch-action:none;cursor:pointer';
      e.innerHTML = '<span style="font-size:' + (p[2] > 70 ? 26 : 20) + 'px">' + M[1] + '</span>' + M[0]; e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); strike(k); }); u.appendChild(e); });
    if (z !== 'street') { const e = document.createElement('div'); e.className = 'wkF'; e.style.cssText = 'pointer-events:auto;position:absolute;right:calc(max(22px,env(safe-area-inset-right)) + 206px);bottom:calc(env(safe-area-inset-bottom) + 30px);width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#94a3b8,#334155);border:2px solid #e2e8f0;color:#fff;font:900 10px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;user-select:none;touch-action:none';
      e.innerHTML = '<span style="font-size:20px">🛡️</span>BLOCK'; e.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId); setBlock(true); }); const off = () => setBlock(false); e.addEventListener('pointerup', off); e.addEventListener('pointercancel', off); u.appendChild(e); }
    paintBars(); }
  const send = o => { try { if (T.ws && T.ws.readyState === 1) T.ws.send(JSON.stringify(o)); } catch (e) {} };

  // ---------- walking up to somebody ----------
  async function who() { const a = W.av.get(W.target); if (!a) return; const p = a.p, S = A.state(), strain = S.blunt || W.lit, nm = strain && root.WEED ? ((root.WEED.STRAINS.find(x => x.id === strain) || {}).name || '') : '';
    const nf = root.THEATER && root.THEATER.nfOf && root.THEATER.nfOf(p); const i = await A.dialog('<h3>👋 ' + esc(p.name) + '</h3>' + (nf ? '<p class="sub">🔒 Not taking friend requests here.</p>' : ''), [['👤 Profile', 'btn'], nf ? ['🔒 Friend requests off', 'btn ghost'] : ['➕ Add friend', 'btn green']].concat(strain ? [['🌿 Pass them your blunt' + (nm ? ' (' + esc(nm) + ')' : ''), 'btn purple']] : []).concat([['‹ Back', 'btn ghost']]));
    if (i === 0) A.profile && A.profile(p.pid, p.name, p.look); if (i === 1 && !nf) A.friendRequest(p.pid, p.name);
    if (i === 2 && strain) { if (S.blunt) { W.lit = S.blunt; S.blunt = null; A.save(); } send({ t: 'act', k: 'offer', to: p.i, s: W.lit }); A.toast('🌿 Passed it to ' + esc(p.name) + '.', 2500); } }
  async function offered(from, strain) { const a = W.av.get(from), nm = (root.WEED && (root.WEED.STRAINS.find(x => x.id === strain) || {}).name) || 'the good stuff', who2 = a ? a.p.name : 'Somebody';
    sfx('coin'); const i = await A.dialog('<h3>🌿 ' + esc(who2) + ' is passing you the blunt</h3><p>It’s <b>' + esc(nm) + '</b>. Hit it?</p>', [['😮‍💨 Hit it', 'btn green'], ['🙅 Nah, I’m good', 'btn ghost']]);
    send({ t: 'act', k: i === 0 ? 'yes' : 'no', to: from }); if (i === 0) { W.lit = strain; A.toast('😮‍💨 That ' + esc(nm) + ' hit different.', 2500); } }

  // ---------- what other people did ----------
  function onMsg(m) { if (m.t === 'pos') { let o = W.others.get(m.i); if (!o) { o = { x: m.x, z: m.z, y: m.y || 0, h: m.h, ph: 0 }; W.others.set(m.i, o); } o.tx = m.x; o.tz = m.z; o.ty = m.y || 0; o.th = m.h; o.vv = m.v; o.w = m.w; if (m.w === 'sit') { o.x = m.x; o.z = m.z; o.y = m.y || 0; } if (!W.av.has(m.i) && T.roster.has(m.i) && Math.hypot(m.x - W.me.x, m.z - W.me.z) < 12 && W.av.size >= FULL && performance.now() - (W.rb || 0) > 4000) { W.rb = performance.now(); A.rebuild(); } return; }
    if (m.t !== 'act') return; const o = W.others.get(m.i);
    if (m.k === 'punch' || m.k === 'kick') { const an = m.s || m.k; if (o) o.act = { k: an, t: 0, dur: an === 'kick' || an === 'knee' ? 0.5 : an === 'td' ? 0.6 : 0.32, side: m.d }; }
    if (m.k === 'hp' && o) { o.hp = m.d; if (m.to === T.me) { W.foe = m.i; paintBars(); } }
    if (m.k === 'block' && o) o.block = !!m.d;
    if (m.k === 'ko' && o) { o.down = 7; o.hp = 0; const a = W.av.get(m.i); if (m.to === T.me) koBanner('🏆 YOU KNOCKED ' + (a ? a.p.name.toUpperCase() : 'THEM') + ' OUT'); else toast2('💥 ' + (a ? a.p.name : 'Somebody') + ' got knocked out!'); }
    if (m.k === 'hit') { if (m.to === T.me) gotHit(m.i, Math.max(1, Math.min(20, m.d || 8)), m.s); else { const v = W.others.get(m.to); if (v) v.act = { k: 'hurt', t: 0, dur: 0.3 }; } }
    if (m.k === 'down' && o) o.down = m.d || 3.5;
    if (m.k === 'offer' && m.to === T.me) offered(m.i, m.s);
    if ((m.k === 'yes' || m.k === 'no') && m.to === T.me) { const a = W.av.get(m.i); A.toast(m.k === 'yes' ? '😮‍💨 ' + esc(a ? a.p.name : 'They') + ' hit it.' : '🙅 ' + esc(a ? a.p.name : 'They') + ' passed on it.', 2500); } }

  root.WALK = { serve, attach(a, t) { A = a; T = t; }, walkable, solid, people, frame, ui, onMsg, reset() { W.on = false; W.others = new Map(); W.av = new Map(); W.target = null; }, _W: W };
})(window);
