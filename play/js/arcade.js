/* The arcade: 7 games we made up ourselves. Walk up to a cabinet, drop coins in, and play on the cabinet's screen.
   Every game is head to head: you against the computer, or two people on the same phone (P1 on the left side, P2 on the right).
   Keyboard too: P1 = A D W S + F G, P2 = arrows + K L. One play costs 🪙100; beat the computer and it pays 🪙300. */
(function (root) {
  let A = null; const GC = (k, d) => root.GC ? root.GC(k) : d; let COST = 100, PRIZE = 300;
  const W = 640, H = 360, rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const PCOL = ['#22d3ee', '#ff2e9a'];

  // ---------- 1. Block Brawlers: a street fighter on a corner ----------
  const brawl = { id: 'brawl', name: 'Block Brawlers', icon: '🥊', col: '#ef4444', desc: 'Two fighters, one corner. Stick to move (push up to jump, down to block), Punch and Kick on the right. Knock them out.',
    init(s) { s.f = [{ x: 180, y: 0, vy: 0, hp: 100, face: 1, cd: 0, act: '', t: 0, stun: 0 }, { x: 460, y: 0, vy: 0, hp: 100, face: -1, cd: 0, act: '', t: 0, stun: 0 }]; s.time = 60; s.fx = []; },
    step(s, dt, inp) { s.time -= dt; const F = s.f;
      F.forEach((f, i) => { const o = F[1 - i], I = inp[i]; f.cd -= dt; f.t -= dt; f.stun -= dt; f.face = o.x > f.x ? 1 : -1; if (f.t <= 0) f.act = '';
        const busy = f.stun > 0; if (!busy) { if (I.l) f.x -= 170 * dt; if (I.r) f.x += 170 * dt; if (I.u && f.y === 0) f.vy = 520; f.block = !!I.d && f.y === 0;
          if ((I.a || I.b) && f.cd <= 0 && !f.block) { const kick = I.b && !I.a, rng = kick ? 74 : 58, dmg = kick ? 9 : 6; f.act = kick ? 'kick' : 'punch'; f.t = 0.18; f.cd = kick ? 0.55 : 0.32;
            if (Math.abs(o.x - f.x) < rng && Math.abs(o.y - f.y) < 60) { const blocked = o.block && o.face === -f.face; o.hp -= blocked ? Math.ceil(dmg / 5) : dmg; if (!blocked) { o.stun = 0.22; o.x += f.face * 26; } s.fx.push({ x: (f.x + o.x) / 2, y: 220 - f.y, t: 0.25, c: blocked ? '#93c5fd' : '#fde047' }); A.sfx(blocked ? 'click' : 'card'); } } }
        f.vy -= 1400 * dt; f.y = Math.max(0, f.y + f.vy * dt); if (f.y === 0) f.vy = 0; f.x = clamp(f.x, 40, W - 40); });
      if (Math.abs(F[0].x - F[1].x) < 36 && F[0].y === F[1].y) { const m = (F[0].x + F[1].x) / 2, d = F[0].x < F[1].x ? -1 : 1; F[0].x = m + d * 18; F[1].x = m - d * 18; }
      s.fx = s.fx.filter(e => (e.t -= dt) > 0);
      if (F[0].hp <= 0 || F[1].hp <= 0 || s.time <= 0) return F[0].hp === F[1].hp ? -1 : F[0].hp > F[1].hp ? 0 : 1; },
    ai(s, me) { const f = s.f[me], o = s.f[1 - me], d = o.x - f.x, I = {}; const far = Math.abs(d) > 66; if (far) { if (d > 0) I.r = 1; else I.l = 1; } else { const r = Math.random(); if (o.act && r < 0.5) I.d = 1; else if (r < 0.12) I.b = 1; else if (r < 0.3) I.a = 1; else if (r < 0.33) I.u = 1; } return I; },
    draw(x, s) { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1e1b4b'); g.addColorStop(1, '#7c2d12'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = '#3b2a1e'; for (let i = 0; i < 9; i++) x.fillRect(20 + i * 70, 90, 50, 150); x.fillStyle = '#fde68a'; for (let i = 0; i < 9; i++) if ((i * 7) % 3) x.fillRect(32 + i * 70, 110, 12, 16);
      x.fillStyle = '#374151'; x.fillRect(0, 280, W, 80); x.fillStyle = '#4b5563'; x.fillRect(0, 280, W, 6);
      s.f.forEach((f, i) => { const bx = f.x, by = 280 - f.y; x.save(); x.translate(bx, by); x.scale(f.face, 1); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, f.y, 24, 6, 0, 0, 7); x.fill();
        x.fillStyle = PCOL[i]; x.fillRect(-12, -70, 24, 40); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(0, -82, 12, 0, 7); x.fill(); x.fillStyle = '#111'; x.fillRect(-12, -96, 24, 8);
        x.fillStyle = '#1f2937'; const kk = f.act === 'kick'; x.fillRect(-11, -30, 9, 30); x.save(); x.translate(4, -30); x.rotate(kk ? -1.3 : 0); x.fillRect(0, 0, 9, 30); x.restore();
        x.fillStyle = '#7a4a2a'; if (f.block) { x.fillRect(4, -72, 22, 9); x.fillRect(4, -60, 22, 9); } else { const p = f.act === 'punch'; x.fillRect(6, -66, p ? 34 : 14, 9); x.fillStyle = PCOL[i]; x.fillRect(p ? 36 : 16, -68, 10, 12); }
        if (f.stun > 0) { x.fillStyle = '#fde047'; x.font = '16px system-ui'; x.fillText('✦', -6, -104); } x.restore(); });
      s.fx.forEach(e => { x.fillStyle = e.c; x.globalAlpha = e.t * 4; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28, r = k % 2 ? 8 : 22; x.lineTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r); } x.fill(); x.globalAlpha = 1; });
      bars(x, s.f[0].hp, s.f[1].hp, Math.ceil(s.time)); } };
  function bars(x, a, b, mid) { x.fillStyle = '#111'; x.fillRect(16, 14, 260, 18); x.fillRect(W - 276, 14, 260, 18); x.fillStyle = PCOL[0]; x.fillRect(18, 16, 256 * clamp(a, 0, 100) / 100, 14); x.fillStyle = PCOL[1]; x.fillRect(W - 274 + 256 * (1 - clamp(b, 0, 100) / 100), 16, 256 * clamp(b, 0, 100) / 100, 14);
    x.fillStyle = '#fff'; x.font = '900 22px Impact, system-ui'; x.textAlign = 'center'; x.fillText(String(mid), W / 2, 32); x.textAlign = 'left'; }

  // ---------- 2. Paddle Hustle: table tennis on a dice table ----------
  const pong = { id: 'pong', name: 'Paddle Hustle', icon: '🏓', col: '#22c55e', desc: 'Push the stick up and down to move your paddle. First to 7.',
    init(s) { s.p = [H / 2, H / 2]; s.sc = [0, 0]; serve(s, Math.random() < 0.5 ? 1 : -1); },
    step(s, dt, inp) { for (let i = 0; i < 2; i++) { const I = inp[i]; if (I.u || I.l) s.p[i] -= 330 * dt; if (I.d || I.r) s.p[i] += 330 * dt; s.p[i] = clamp(s.p[i], 40, H - 40); }
      const b = s.b; b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < 10 || b.y > H - 10) { b.vy *= -1; b.y = clamp(b.y, 10, H - 10); }
      for (let i = 0; i < 2; i++) { const px = i ? W - 30 : 30; if (Math.abs(b.x - px) < 10 && Math.abs(b.y - s.p[i]) < 44 && Math.sign(b.vx) === (i ? 1 : -1)) { b.vx = -b.vx * 1.06; b.vy += (b.y - s.p[i]) * 6; A.sfx('click'); } }
      if (b.x < -10) { s.sc[1]++; serve(s, -1); } if (b.x > W + 10) { s.sc[0]++; serve(s, 1); } if (s.sc[0] >= 7) return 0; if (s.sc[1] >= 7) return 1; },
    ai(s, me) { const t = s.b.vx > 0 === (me === 1) ? s.b.y : H / 2; return s.p[me] < t - 14 ? { d: 1 } : s.p[me] > t + 14 ? { u: 1 } : {}; },
    draw(x, s) { x.fillStyle = '#14532d'; x.fillRect(0, 0, W, H); x.strokeStyle = '#86efac'; x.lineWidth = 4; x.strokeRect(6, 6, W - 12, H - 12); x.setLineDash([12, 12]); x.beginPath(); x.moveTo(W / 2, 0); x.lineTo(W / 2, H); x.stroke(); x.setLineDash([]);
      for (let i = 0; i < 2; i++) { x.fillStyle = PCOL[i]; x.fillRect(i ? W - 36 : 24, s.p[i] - 40, 12, 80); } x.fillStyle = '#fff'; x.beginPath(); x.arc(s.b.x, s.b.y, 9, 0, 7); x.fill();
      x.font = '900 46px Impact, system-ui'; x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,.35)'; x.fillText(s.sc[0], W / 2 - 60, 60); x.fillText(s.sc[1], W / 2 + 60, 60); x.textAlign = 'left'; } };
  function serve(s, d) { s.b = { x: W / 2, y: H / 2, vx: 300 * d, vy: rnd(-160, 160) }; }

  // ---------- 3. Light Lines: two bikes leaving glowing trails; don't crash ----------
  const lines = { id: 'lines', name: 'Light Lines', icon: '🏍️', col: '#a855f7', desc: 'Steer with the stick. Your bike leaves a wall behind it. Make them crash first. Best of 3.',
    init(s) { s.sc = s.sc || [0, 0]; s.g = new Uint8Array(64 * 36); s.b = [{ x: 12, y: 18, dx: 1, dy: 0 }, { x: 51, y: 18, dx: -1, dy: 0 }]; s.acc = 0; s.round = (s.round || 0) + 1; },
    step(s, dt, inp) { for (let i = 0; i < 2; i++) { const b = s.b[i], I = inp[i]; if (I.l && b.dx === 0) { b.ndx = -1; b.ndy = 0; } if (I.r && b.dx === 0) { b.ndx = 1; b.ndy = 0; } if (I.u && b.dy === 0) { b.ndx = 0; b.ndy = -1; } if (I.d && b.dy === 0) { b.ndx = 0; b.ndy = 1; } }
      s.acc += dt; while (s.acc > 0.06) { s.acc -= 0.06; const dead = [0, 0];
        for (let i = 0; i < 2; i++) { const b = s.b[i]; if (b.ndx !== undefined) { b.dx = b.ndx; b.dy = b.ndy; b.ndx = undefined; } s.g[b.y * 64 + b.x] = i + 1; b.x += b.dx; b.y += b.dy; if (b.x < 0 || b.y < 0 || b.x >= 64 || b.y >= 36 || s.g[b.y * 64 + b.x]) dead[i] = 1; }
        if (s.b[0].x === s.b[1].x && s.b[0].y === s.b[1].y) dead[0] = dead[1] = 1;
        if (dead[0] || dead[1]) { A.sfx('no'); if (dead[0] && !dead[1]) s.sc[1]++; else if (dead[1] && !dead[0]) s.sc[0]++; if (s.sc[0] >= 2) return 0; if (s.sc[1] >= 2) return 1; lines.init(s); return; } } },
    ai(s, me) { const b = s.b[me], free = (x, y) => x >= 0 && y >= 0 && x < 64 && y < 36 && !s.g[y * 64 + x], ahead = free(b.x + b.dx, b.y + b.dy) && free(b.x + 2 * b.dx, b.y + 2 * b.dy); if (ahead && Math.random() > 0.04) return {};
      const opts = [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].filter(o => !(o[1] === -b.dx && o[2] === -b.dy) && free(b.x + o[1], b.y + o[2])); const pick = opts.sort((p, q) => run(s, b, q) - run(s, b, p))[0]; return pick ? { [pick[0]]: 1 } : {}; },
    draw(x, s) { x.fillStyle = '#05010d'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(168,85,247,.15)'; for (let i = 0; i <= 64; i++) { x.beginPath(); x.moveTo(i * 10, 0); x.lineTo(i * 10, H); x.stroke(); } for (let j = 0; j <= 36; j++) { x.beginPath(); x.moveTo(0, j * 10); x.lineTo(W, j * 10); x.stroke(); }
      for (let k = 0; k < s.g.length; k++) if (s.g[k]) { x.fillStyle = PCOL[s.g[k] - 1]; x.fillRect((k % 64) * 10 + 1, Math.floor(k / 64) * 10 + 1, 8, 8); }
      s.b.forEach((b, i) => { x.fillStyle = '#fff'; x.shadowColor = PCOL[i]; x.shadowBlur = 12; x.fillRect(b.x * 10, b.y * 10, 10, 10); x.shadowBlur = 0; });
      x.font = '900 20px Impact, system-ui'; x.fillStyle = '#fff'; x.fillText('ROUND ' + s.round + '   ' + s.sc[0] + ' – ' + s.sc[1], 14, 26); } };
  function run(s, b, o) { let n = 0, x = b.x, y = b.y; while (n < 20) { x += o[1]; y += o[2]; if (x < 0 || y < 0 || x >= 64 || y >= 36 || s.g[y * 64 + x]) break; n++; } return n; }

  // ---------- 4. Dice Dodge: big dice raining down; last one standing ----------
  const dodge = { id: 'dodge', name: 'Dice Dodge', icon: '🎲', col: '#f59e0b', desc: 'Stick left and right to dodge the falling dice. Last one standing wins.',
    init(s) { s.p = [{ x: 220, a: 1 }, { x: 420, a: 1 }]; s.d = []; s.t = 0; s.sp = 1; },
    step(s, dt, inp) { s.t += dt; s.sp = 1 + s.t / 18; if (Math.random() < dt * (1.6 + s.t / 6)) s.d.push({ x: rnd(20, W - 20), y: -30, v: rnd(140, 220) * s.sp, r: rnd(0, 6), f: 1 + Math.floor(Math.random() * 6) });
      s.p.forEach((p, i) => { if (!p.a) return; const I = inp[i]; if (I.l) p.x -= 260 * dt; if (I.r) p.x += 260 * dt; p.x = clamp(p.x, 20, W - 20); });
      s.d.forEach(d => { d.y += d.v * dt; d.r += dt * 4; s.p.forEach(p => { if (p.a && Math.abs(d.x - p.x) < 30 && d.y > 270 && d.y < 330) { p.a = 0; A.sfx('no'); } }); }); s.d = s.d.filter(d => d.y < H + 40);
      const al = s.p.map(p => p.a); if (!al[0] && !al[1]) return -1; if (!al[0]) return 1; if (!al[1]) return 0; },
    ai(s, me) { const p = s.p[me]; let threat = null; for (const d of s.d) if (d.y > 120 && d.y < 320 && Math.abs(d.x - p.x) < 48) threat = d; if (!threat) return p.x < W / 2 - 80 ? { r: 1 } : p.x > W / 2 + 80 ? { l: 1 } : {}; return threat.x > p.x ? { l: 1 } : { r: 1 }; },
    draw(x, s) { x.fillStyle = '#0f172a'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e3a8a'; x.fillRect(0, 300, W, 60);
      s.d.forEach(d => { x.save(); x.translate(d.x, d.y); x.rotate(d.r); x.fillStyle = '#fafafa'; x.fillRect(-16, -16, 32, 32); x.fillStyle = d.f === 1 ? '#dc2626' : '#111'; const P = { 1: [[0, 0]], 2: [[-8, -8], [8, 8]], 3: [[-8, -8], [0, 0], [8, 8]], 4: [[-8, -8], [8, -8], [-8, 8], [8, 8]], 5: [[-8, -8], [8, -8], [0, 0], [-8, 8], [8, 8]], 6: [[-8, -9], [8, -9], [-8, 0], [8, 0], [-8, 9], [8, 9]] }[d.f]; P.forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 3.5, 0, 7); x.fill(); }); x.restore(); });
      s.p.forEach((p, i) => { x.globalAlpha = p.a ? 1 : 0.3; x.fillStyle = PCOL[i]; x.fillRect(p.x - 14, 262, 28, 38); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(p.x, 252, 11, 0, 7); x.fill(); x.globalAlpha = 1; });
      x.font = '900 20px Impact, system-ui'; x.fillStyle = '#fff'; x.fillText(s.t.toFixed(1) + 's', 14, 26); } };

  // ---------- 5. Curb Race: two lanes of traffic, first to the finish ----------
  const race = { id: 'race', name: 'Curb Race', icon: '🏎️', col: '#3b82f6', desc: 'Stick left and right to switch lanes, Boost on the right. Dodge the traffic. First to the finish line wins.',
    init(s) { s.c = [{ lane: 1, dist: 0, sp: 260, hit: 0, boost: 3 }, { lane: 1, dist: 0, sp: 260, hit: 0, boost: 3 }]; s.o = [[], []]; s.goal = 6000; s.k = [{}, {}]; },
    step(s, dt, inp) { for (let i = 0; i < 2; i++) { const c = s.c[i], I = inp[i], K = s.k[i]; if (I.l && !K.l && c.lane > 0) c.lane--; if (I.r && !K.r && c.lane < 2) c.lane++; if (I.a && !K.a && c.boost > 0) { c.boost--; c.bt = 1.2; } s.k[i] = Object.assign({}, I);
        c.hit -= dt; c.bt = (c.bt || 0) - dt; c.sp = clamp(c.sp + (c.hit > 0 ? -400 : 140) * dt, 120, c.bt > 0 ? 620 : 420); c.dist += c.sp * dt;
        if (Math.random() < dt * 1.6) s.o[i].push({ lane: Math.floor(Math.random() * 3), at: c.dist + 700 }); for (const o of s.o[i]) if (!o.done && o.lane === c.lane && Math.abs(o.at - c.dist) < 40) { o.done = 1; c.hit = 0.8; A.sfx('no'); } s.o[i] = s.o[i].filter(o => o.at > c.dist - 200); }
      if (s.c[0].dist >= s.goal || s.c[1].dist >= s.goal) return s.c[0].dist >= s.c[1].dist ? 0 : 1; },
    ai(s, me) { const c = s.c[me], nx = s.o[me].find(o => o.lane === c.lane && o.at - c.dist < 260 && o.at > c.dist); if (nx) return c.lane < 2 && !s.o[me].some(o => o.lane === c.lane + 1 && Math.abs(o.at - c.dist) < 200) ? { r: 1 } : { l: 1 }; return Math.random() < 0.004 ? { a: 1 } : {}; },
    draw(x, s) { for (let i = 0; i < 2; i++) { const ox = i * W / 2, c = s.c[i]; x.fillStyle = '#374151'; x.fillRect(ox, 0, W / 2, H); x.fillStyle = '#4ade80'; x.fillRect(ox, 0, 20, H); x.fillRect(ox + W / 2 - 20, 0, 20, H); x.fillStyle = '#fff';
        for (let l = 1; l < 3; l++) for (let y = -40; y < H; y += 40) x.fillRect(ox + 20 + l * 93, (y + (c.dist % 40) * 1) , 4, 20);
        for (const o of s.o[i]) { const y = 290 - (o.at - c.dist) * 0.45; if (y > -40 && y < H) { x.fillStyle = '#f59e0b'; x.fillRect(ox + 36 + o.lane * 93, y - 22, 48, 44); x.fillStyle = '#111'; x.fillRect(ox + 42 + o.lane * 93, y - 14, 36, 10); } }
        x.fillStyle = c.hit > 0 && Math.floor(c.hit * 10) % 2 ? '#fff' : PCOL[i]; x.fillRect(ox + 38 + c.lane * 93, 270, 44, 56); x.fillStyle = '#111'; x.fillRect(ox + 44 + c.lane * 93, 282, 32, 12);
        x.fillStyle = '#111'; x.fillRect(ox + 24, 8, W / 2 - 48, 10); x.fillStyle = PCOL[i]; x.fillRect(ox + 24, 8, (W / 2 - 48) * Math.min(1, c.dist / s.goal), 10); x.fillStyle = '#fff'; x.font = '800 14px system-ui'; x.fillText('🚀×' + c.boost, ox + 26, 36); }
      x.fillStyle = '#000'; x.fillRect(W / 2 - 2, 0, 4, H); } };

  // ---------- 6. Hoop Shot: time your shot on the meter; most buckets in 45 seconds ----------
  const hoops = { id: 'hoops', name: 'Hoop Shot', icon: '🏀', col: '#ea580c', desc: 'Watch the meter. Hit Shoot when it’s in the green to drain it. Most buckets in 45 seconds wins.',
    init(s) { s.t = 45; s.p = [{ m: 0, d: 1, sc: 0, cd: 0, ball: null, k: 0 }, { m: 0.5, d: 1, sc: 0, cd: 0, ball: null, k: 0 }]; },
    step(s, dt, inp) { s.t -= dt; s.p.forEach((p, i) => { const I = inp[i]; p.m += p.d * dt * (1.1 + p.sc * 0.04); if (p.m > 1) { p.m = 1; p.d = -1; } if (p.m < 0) { p.m = 0; p.d = 1; } p.cd -= dt;
        if (I.a && !p.k && p.cd <= 0) { const good = Math.abs(p.m - 0.5) < 0.1; p.ball = { t: 0, good }; p.cd = 0.8; if (good) { p.sc++; A.sfx('win'); } else A.sfx('click'); } p.k = I.a; if (p.ball) { p.ball.t += dt; if (p.ball.t > 0.8) p.ball = null; } });
      if (s.t <= 0) return s.p[0].sc === s.p[1].sc ? -1 : s.p[0].sc > s.p[1].sc ? 0 : 1; },
    ai(s, me) { const p = s.p[me]; return Math.abs(p.m - 0.5) < (Math.random() < 0.7 ? 0.07 : 0.2) ? { a: 1 } : {}; },
    draw(x, s) { x.fillStyle = '#7c2d12'; x.fillRect(0, 0, W, H); x.fillStyle = '#c2410c'; x.fillRect(0, 250, W, 110);
      s.p.forEach((p, i) => { const ox = i * W / 2 + W / 4; x.fillStyle = '#fff'; x.fillRect(ox - 40, 40, 80, 54); x.strokeStyle = '#ea580c'; x.lineWidth = 4; x.beginPath(); x.moveTo(ox - 20, 100); x.lineTo(ox + 20, 100); x.stroke();
        x.fillStyle = '#111'; x.fillRect(ox - 90, 300, 180, 16); x.fillStyle = '#22c55e'; x.fillRect(ox - 18, 300, 36, 16); x.fillStyle = PCOL[i]; x.fillRect(ox - 90 + p.m * 180 - 3, 294, 6, 28);
        if (p.ball) { const t = p.ball.t / 0.8, bx = ox + (p.ball.good ? 0 : 40) * t, by = 270 - Math.sin(t * Math.PI) * 200 + (p.ball.good ? -170 * t + 170 * t : 0); x.fillStyle = '#f97316'; x.beginPath(); x.arc(bx, Math.min(by, 270), 12, 0, 7); x.fill(); }
        x.fillStyle = '#fff'; x.font = '900 40px Impact, system-ui'; x.textAlign = 'center'; x.fillText(p.sc, ox, 180); x.textAlign = 'left'; });
      x.fillStyle = '#fff'; x.font = '900 22px Impact, system-ui'; x.textAlign = 'center'; x.fillText(Math.ceil(s.t), W / 2, 30); x.textAlign = 'left'; } };

  // ---------- 7. Roof Hop: run the rooftops, jump the gaps; whoever falls first loses ----------
  const roofs = { id: 'roofs', name: 'Roof Hop', icon: '🏙️', col: '#14b8a6', desc: 'Hit Jump. Don’t fall between the roofs. Last one running wins.',
    init(s) { s.sp = 230; s.t = 0; s.r = [mkRoofs(), mkRoofs()]; s.p = [{ y: 0, vy: 0, a: 1, k: 0 }, { y: 0, vy: 0, a: 1, k: 0 }]; s.x = 0; },
    step(s, dt, inp) { s.t += dt; s.sp = 230 + s.t * 9; s.x += s.sp * dt;
      s.p.forEach((p, i) => { if (!p.a) return; const I = inp[i], j = I.a || I.u, floor = roofAt(s.r[i], s.x + 80); if (j && !p.k && p.y === 0 && floor) p.vy = 430; p.k = j; p.vy -= 1300 * dt; p.y += p.vy * dt; if (p.y <= 0) { if (floor) { p.y = 0; p.vy = 0; } else if (p.y < -60) { p.a = 0; A.sfx('no'); } } });
      for (const R of s.r) { while (R[R.length - 1].x < s.x + W + 200) { const l = R[R.length - 1]; R.push({ x: l.x + l.w + rnd(50, 90 + s.t * 2), w: rnd(150, 320), h: rnd(0, 26) }); } while (R[0].x + R[0].w < s.x - 100) R.shift(); }
      const al = s.p.map(p => p.a); if (!al[0] && !al[1]) return -1; if (!al[0]) return 1; if (!al[1]) return 0; },
    ai(s, me) { const R = s.r[me], here = roofAt(R, s.x + 80), ahead = roofAt(R, s.x + 80 + 46); return here && !ahead ? { a: 1 } : {}; },
    draw(x, s) { for (let i = 0; i < 2; i++) { const oy = i * H / 2, g = x.createLinearGradient(0, oy, 0, oy + H / 2); g.addColorStop(0, '#312e81'); g.addColorStop(1, '#f97316'); x.fillStyle = g; x.fillRect(0, oy, W, H / 2);
        for (const r of s.r[i]) { const rx = r.x - s.x; x.fillStyle = '#1f2937'; x.fillRect(rx, oy + 130 - r.h * 0, r.w, H / 2); x.fillStyle = '#fde68a'; for (let k = 10; k < r.w - 10; k += 26) x.fillRect(rx + k, oy + 146, 10, 10); }
        const p = s.p[i]; x.globalAlpha = p.a ? 1 : 0.3; x.fillStyle = PCOL[i]; x.fillRect(70, oy + 100 - p.y, 20, 30); x.fillStyle = '#7a4a2a'; x.beginPath(); x.arc(80, oy + 92 - p.y, 8, 0, 7); x.fill(); x.globalAlpha = 1; }
      x.fillStyle = '#000'; x.fillRect(0, H / 2 - 2, W, 4); x.fillStyle = '#fff'; x.font = '900 18px Impact, system-ui'; x.fillText(Math.floor(s.x / 10) + 'm', 14, 24); } };
  function mkRoofs() { return [{ x: -100, w: 700, h: 0 }]; }
  function roofAt(R, px) { return R.some(r => px >= r.x && px <= r.x + r.w); }

  const GAMES = [brawl, pong, lines, dodge, race, hoops, roofs];

  // ---------- the cabinet: the frame, the screen, the buttons ----------
  const G = { run: null, keys: {}, pads: [{}, {}] };
  const KEYMAP = { a: [0, 'l'], d: [0, 'r'], w: [0, 'u'], s: [0, 'd'], f: [0, 'a'], g: [0, 'b'], arrowleft: [1, 'l'], arrowright: [1, 'r'], arrowup: [1, 'u'], arrowdown: [1, 'd'], k: [1, 'a'], l: [1, 'b'] };
  addEventListener('keydown', e => { const k = KEYMAP[e.key.toLowerCase()]; if (k && G.run) { G.keys[k[0] + k[1]] = 1; e.preventDefault(); } });
  addEventListener('keyup', e => { const k = KEYMAP[e.key.toLowerCase()]; if (k) G.keys[k[0] + k[1]] = 0; });
  async function play(id) { const g = GAMES.find(q => q.id === id); if (!g) return; A.sfx('click'); COST = GC('arcadeCost', 100); PRIZE = GC('arcadePrize', 140);
    const i = await A.dialog('<h3>' + g.icon + ' ' + g.name + '</h3><p>' + g.desc + '</p><p class="sub">🪙' + COST + ' a play. Beat the computer and win 🪙' + PRIZE + '.</p>', [['🤖 Me vs the computer', 'btn green'], ['👥 Two players (same phone)', 'btn purple'], ['‹ Back', 'btn ghost']]); if (i !== 0 && i !== 1) return;
    const S = A.state(); if (!A.isOwner()) { if ((S.coins || 0) < COST) { A.toast('You need 🪙' + COST + ' to play.'); return; } S.coins -= COST; A.save(); A.paintCoins(); }
    start(g, i === 1); }
  function start(g, two) { stop(); const s = {}; g.init(s); G.run = { g, s, two, done: null, t0: performance.now() }; G.keys = {}; G.pads = [{}, {}];
    const el = document.createElement('div'); el.id = 'arcUI'; el.style.cssText = 'position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 30%,#2a1240,#05020a 75%);display:flex;align-items:center;justify-content:center;font-family:system-ui;color:#fff;touch-action:none;user-select:none';
    const ACT = { brawl: [['a', 'Punch'], ['b', 'Kick']], race: [['a', 'Boost']], hoops: [['a', 'Shoot']], roofs: [['a', 'Jump']] }[g.id] || [], STICK = !{ hoops: 1, roofs: 1 }[g.id];
    const pad = (p) => { if (p && !two) return ''; const top = !!p, edge = top ? 'top:calc(max(12px,env(safe-area-inset-top)) + 46px)' : 'bottom:max(12px,env(safe-area-inset-bottom))'; // left thumb moves, right thumb hits the buttons (P2 gets the same layout up top)
      return (STICK ? '<div class="arcStick" data-p="' + p + '" style="position:absolute;' + edge + ';left:max(14px,env(safe-area-inset-left));width:124px;height:124px;border-radius:50%;background:' + PCOL[p] + '22;box-shadow:inset 0 0 0 3px ' + PCOL[p] + '88;touch-action:none"><div class="arcKnob" style="position:absolute;left:37px;top:37px;width:50px;height:50px;border-radius:50%;background:' + PCOL[p] + ';box-shadow:0 3px 10px #000;pointer-events:none"></div></div>' : '') +
        (ACT.length ? '<div class="arcPad" data-p="' + p + '" style="position:absolute;' + edge + ';right:max(14px,env(safe-area-inset-right));display:flex;gap:10px;align-items:flex-end">' + ACT.map(([k, t], i) => '<button data-k="' + k + '" style="width:' + (i ? 74 : 86) + 'px;height:' + (i ? 74 : 86) + 'px;border:0;border-radius:50%;background:' + PCOL[p] + (i ? 'bb' : '') + ';color:#000;font:900 15px system-ui;box-shadow:0 4px 12px #000">' + t + '</button>').join('') + '</div>' : ''); };
    el.innerHTML = '<div style="position:relative;padding:18px 18px 26px;border-radius:26px 26px 10px 10px;background:linear-gradient(#2b1b3d,#120a1c);box-shadow:0 0 0 4px ' + g.col + ',0 0 40px ' + g.col + '88;max-width:min(92vw,140vh)">' +
      '<div style="text-align:center;font:900 22px Impact,system-ui;letter-spacing:2px;color:' + g.col + ';text-shadow:0 0 12px ' + g.col + ';margin-bottom:8px">' + g.icon + ' ' + g.name.toUpperCase() + '</div>' +
      '<canvas id="arcC" width="' + W + '" height="' + H + '" style="display:block;width:min(' + W + 'px,calc(100vw - 400px),118vh);min-width:260px;aspect-ratio:16/9;border-radius:10px;background:#000;box-shadow:inset 0 0 30px #000"></canvas>' +
      '<div style="display:flex;justify-content:space-between;margin-top:6px;font:800 13px system-ui"><span style="color:' + PCOL[0] + '">P1 · You</span><span style="color:' + PCOL[1] + '">' + (two ? 'P2' : '🤖 Computer') + '</span></div></div>' +
      '<button class="btn ghost" id="arcQuit" style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));padding:6px 12px;width:auto">‹ Back</button>' + pad(0) + pad(1);
    document.body.appendChild(el);
    document.getElementById('arcQuit').onclick = async () => { const i = await A.dialog('<h3>Are you sure you want to leave?</h3><p>The game ends.</p>', [['Leave', 'btn'], ['Keep playing', 'btn green']]); if (i === 0) stop(true); };
    for (const st of el.querySelectorAll('.arcStick')) { const p = +st.dataset.p, kn = st.firstChild; let id = null; const set = e => { const r = st.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, d = Math.hypot(dx, dy), mx = 40, k = d > mx ? mx / d : 1, P = G.pads[p], dz = 14; kn.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)'; P.l = dx < -dz && Math.abs(dx) > Math.abs(dy) * 0.5 ? 1 : 0; P.r = dx > dz && Math.abs(dx) > Math.abs(dy) * 0.5 ? 1 : 0; P.u = dy < -dz && Math.abs(dy) > Math.abs(dx) * 0.5 ? 1 : 0; P.d = dy > dz && Math.abs(dy) > Math.abs(dx) * 0.5 ? 1 : 0; };
      const end = e => { if (e.pointerId !== id) return; id = null; kn.style.transform = ''; const P = G.pads[p]; P.l = P.r = P.u = P.d = 0; };
      st.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { st.setPointerCapture(id); } catch (x) {} set(e); }); st.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); }); st.addEventListener('pointerup', end); st.addEventListener('pointercancel', end); }
    for (const b of el.querySelectorAll('.arcPad [data-k]')) { const p = +b.closest('.arcPad').dataset.p, k = b.dataset.k; const on = e => { e.preventDefault(); G.pads[p][k] = 1; }, off = () => { G.pads[p][k] = 0; }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off); }
    let last = performance.now(); const loop = now => { const R = G.run; if (!R || R.g !== g) return; const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!R.done) { const inp = [0, 1].map(p => { const o = {}; for (const k of ['l', 'r', 'u', 'd', 'a', 'b']) o[k] = !!(G.pads[p][k] || G.keys[p + k]); return o; }); if (!R.two) inp[1] = g.ai(R.s, 1) || {};
        const res = g.step(R.s, dt, inp); if (res !== undefined) { R.done = { res }; finish(R); } }
      const c = document.getElementById('arcC'); if (c) { const x = c.getContext('2d'); x.save(); g.draw(x, R.s); x.restore(); if (R.done) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '900 46px Impact, system-ui'; x.textAlign = 'center'; x.fillText(R.done.res === -1 ? 'DRAW' : (R.done.res === 0 ? (R.two ? 'P1' : 'YOU') : (R.two ? 'P2' : 'COMPUTER')) + ' WIN' + (R.done.res === 0 && !R.two ? '!' : 'S'), W / 2, H / 2); x.textAlign = 'left'; } }
      requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  async function finish(R) { const win = R.done.res === 0 && !R.two; if (win && !A.isOwner()) { const S = A.state(); S.coins = (S.coins || 0) + PRIZE; A.save(); A.paintCoins(); } A.sfx(win ? 'win' : 'no');
    setTimeout(async () => { if (G.run !== R) return; const i = await A.dialog('<h3>' + R.g.icon + ' ' + (R.done.res === -1 ? 'Draw' : R.two ? (R.done.res === 0 ? 'Player 1 wins!' : 'Player 2 wins!') : win ? 'You won 🪙' + PRIZE + '!' : 'The computer got you') + '</h3>', [['🔁 Again (🪙' + COST + ')', 'btn green'], ['Done', 'btn ghost']]);
      if (i === 0) { const S = A.state(); if (!A.isOwner()) { if ((S.coins || 0) < COST) { A.toast('You need 🪙' + COST + '.'); stop(); return; } S.coins -= COST; A.save(); A.paintCoins(); } start(R.g, R.two); } else stop(); }, 1400); }
  function stop() { G.run = null; const el = document.getElementById('arcUI'); if (el) el.remove(); }
  root.ARCADE = { attach(a) { A = a; }, GAMES, play, stop };
})(window);
