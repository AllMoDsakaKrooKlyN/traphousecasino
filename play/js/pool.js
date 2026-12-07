/* Pool: real 8-ball on a real table (balls roll, bank off the rails and drop in the pockets).
   Drag back from anywhere to aim and pull the cue, let go to shoot. Play the house shark for coins (you put up your bet,
   win and you get double), or two people on one phone. Rules: break, first ball in picks your group (solids or stripes),
   clear your group then sink the 8. Scratch and the other player gets ball in hand. 8 in early = you lose. */
(function (root) {
  let A = null; const W = 760, H = 420, R = 10, M = 46, PK = 19; // table size, ball radius, rail width, pocket radius
  const L = M, T = M, Rt = W - M, B = H - M;
  const POCKETS = [[L, T], [W / 2, T - 4], [Rt, T], [L, B], [W / 2, B + 4], [Rt, B]];
  const COLS = ['#f8fafc', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#7f1d1d', '#111111', '#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#7f1d1d'];
  const SHARKS = { ph1: ['Slim Jimmy', 0.55], ph2: ['Miss Velvet', 0.7], ph3: ['Old Man Pockets', 0.85] };
  const P = { run: null };

  function rack() { const b = [{ n: 0, x: L + (Rt - L) * 0.25, y: H / 2, vx: 0, vy: 0, in: 0 }], order = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15], x0 = L + (Rt - L) * 0.7; let k = 0;
    for (let row = 0; row < 5; row++) for (let i = 0; i <= row; i++) { b.push({ n: order[k++], x: x0 + row * R * 1.75, y: H / 2 + (i - row / 2) * R * 2.02, vx: 0, vy: 0, in: 0 }); } return b; }
  const kind = n => n === 0 ? 'cue' : n === 8 ? 'eight' : n < 8 ? 'solids' : 'stripes';

  async function play(hall) { A.sfx('click'); const shark = SHARKS[hall] || SHARKS.ph1;
    const i = await A.dialog('<h3>🎱 8-ball</h3><p>Play <b>' + shark[0] + '</b> for coins, or two people on this phone.</p><p class="sub">Drag back from anywhere to aim and pull the cue. Let go to shoot.</p>', [['🪙 Bet ' + shark[0], 'btn green'], ['👥 Two players (no bet)', 'btn purple'], ['‹ Back', 'btn ghost']]); if (i !== 0 && i !== 1) return;
    let bet = 0; if (i === 0) { const mx = root.GC ? root.GC('poolMaxBet') : 25000, BETS = [100, 500, 1000, 5000, 25000, 100000, 500000].filter(b => b <= mx), j = await A.dialog('<h3>🪙 How much you putting up?</h3><p class="sub">Win and you get double. You have 🪙' + (A.state().coins || 0).toLocaleString() + '.</p>', BETS.map(b => ['🪙' + b.toLocaleString(), 'btn']).concat([['‹ Back', 'btn ghost']])); bet = BETS[j]; if (!bet) return;
      const S = A.state(); if (!A.isOwner()) { if ((S.coins || 0) < bet) { A.toast('You don’t have 🪙' + bet.toLocaleString() + '.'); return; } S.coins -= bet; A.save(); A.paintCoins(); } }
    start({ two: i === 1, bet, shark, hall }); }
  function start(o) { stop(); const g = { hall: o.hall, balls: rack(), turn: 0, grp: [null, null], moving: false, aim: null, msg: '', over: null, two: o.two, bet: o.bet, shark: o.shark, hand: false, first: null, potted: [], cpuT: 0, breakShot: true };
    P.run = g; ui(); say(g, o.two ? 'Player 1 breaks.' : 'You break.'); requestAnimationFrame(t => loop(g, t)); }
  function say(g, t) { g.msg = t; const el = document.getElementById('plMsg'); if (el) el.textContent = t; }
  const name = (g, i) => g.two ? 'Player ' + (i + 1) : i ? g.shark[0] : 'You';
  function shoot(g, ang, pow) { const c = g.balls[0]; c.vx = Math.cos(ang) * pow; c.vy = Math.sin(ang) * pow; g.moving = true; g.first = null; g.potted = []; g.hand = false; A.sfx('click'); }
  function physics(g, dt) { const Bs = g.balls.filter(b => !b.in); let moving = false;
    for (let step = 0; step < 4; step++) { const h = dt / 4;
      for (const b of Bs) { b.x += b.vx * h; b.y += b.vy * h; const sp = Math.hypot(b.vx, b.vy); if (sp > 0) { const f = Math.max(0, sp - 150 * h) / sp; b.vx *= f; b.vy *= f; }
        for (const [px, py] of POCKETS) if (Math.hypot(b.x - px, b.y - py) < PK) { b.in = 1; b.vx = b.vy = 0; g.potted.push(b.n); A.sfx('card'); }
        if (b.in) continue; if (b.x < L + R) { b.x = L + R; b.vx = Math.abs(b.vx) * 0.8; } if (b.x > Rt - R) { b.x = Rt - R; b.vx = -Math.abs(b.vx) * 0.8; } if (b.y < T + R) { b.y = T + R; b.vy = Math.abs(b.vy) * 0.8; } if (b.y > B - R) { b.y = B - R; b.vy = -Math.abs(b.vy) * 0.8; } }
      for (let i = 0; i < Bs.length; i++) for (let j = i + 1; j < Bs.length; j++) { const a = Bs[i], c = Bs[j]; if (a.in || c.in) continue; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d > 0 && d < R * 2) {
        const nx = dx / d, ny = dy / d, ov = (R * 2 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov; const p = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny; if (p > 0) { a.vx -= p * nx * 0.97; a.vy -= p * ny * 0.97; c.vx += p * nx * 0.97; c.vy += p * ny * 0.97; }
        if (g.first === null && (a.n === 0 || c.n === 0)) g.first = a.n === 0 ? c.n : a.n; } } }
    for (const b of Bs) if (Math.hypot(b.vx, b.vy) > 2) moving = true; else { b.vx = b.vy = 0; } return moving; }
  // after every shot: who's up, groups, fouls, the 8
  function settle(g) { const me = g.turn, op = 1 - me, P2 = g.potted, mine = g.grp[me], scratch = P2.includes(0), eight = P2.includes(8);
    let foul = scratch || g.first === null || (mine && g.first !== null && kind(g.first) !== mine && !(kind(g.first) === 'eight' && left(g, mine) === 0));
    if (eight) { const ok = mine && left(g, mine) === 0 && !scratch && !g.breakShot; return end(g, ok ? me : op, ok ? name(g, me) + ' sank the 8!' : name(g, me) + ' sank the 8 too early.'); }
    if (!mine && !g.breakShot) { const firstIn = P2.find(n => n !== 0 && n !== 8); if (firstIn && !scratch) { g.grp[me] = kind(firstIn); g.grp[op] = g.grp[me] === 'solids' ? 'stripes' : 'solids'; say(g, name(g, me) + ' is on ' + g.grp[me] + '.'); } }
    g.breakShot = false; const good = !foul && P2.some(n => n !== 0 && (g.grp[me] ? kind(n) === g.grp[me] : true));
    if (scratch) { const c = g.balls[0]; c.in = 0; c.x = L + (Rt - L) * 0.25; c.y = H / 2; c.vx = c.vy = 0; }
    if (foul) { g.turn = op; g.hand = true; say(g, (scratch ? 'Scratch! ' : 'Foul. ') + name(g, op) + ' has ball in hand.'); }
    else if (!good) { g.turn = op; say(g, name(g, op) + '’s shot.'); } else say(g, name(g, me) + ' keeps shooting.');
    paint(g); }
  const left = (g, grp) => g.balls.filter(b => !b.in && kind(b.n) === grp).length;
  function end(g, winner, why) { g.over = { winner, why }; const S = A.state(); let tail = '';
    if (!g.two) { if (winner === 0) { if (!A.isOwner()) { S.coins = (S.coins || 0) + (g.bet + Math.round(g.bet * 0.4)); A.save(); A.paintCoins(); } tail = 'You won 🪙' + ((g.bet + Math.round(g.bet * 0.4))).toLocaleString() + '!'; A.sfx('win'); try { root.PROFILE && root.PROFILE.rec('pool', 'w', g.bet); } catch (e) {} } else { tail = g.shark[0] + ' took your 🪙' + g.bet.toLocaleString() + '.'; A.sfx('no'); try { root.PROFILE && root.PROFILE.rec('pool', 'l', -g.bet); } catch (e) {} } }
    say(g, why + ' ' + tail); setTimeout(async () => { if (P.run !== g) return; const i = await A.dialog('<h3>🎱 ' + esc(why) + '</h3><p>' + esc(tail) + '</p>', [['🔁 Run it back', 'btn green'], ['Done', 'btn ghost']]); if (i === 0) { stop(); play(g.hall || 'ph1'); } else stop(); }, 1500); }
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));

  // the house shark: picks a ball of its group with a clear line to a pocket, aims at the ghost ball, misses a little
  function cpuShot(g) { const c = g.balls[0], skill = g.shark[1], mine = g.grp[1], targets = g.balls.filter(b => !b.in && b.n !== 0 && (mine ? (left(g, mine) ? kind(b.n) === mine : b.n === 8) : b.n !== 8)); let best = null;
    const clear = (x1, y1, x2, y2, skip) => g.balls.every(b => b.in || skip.includes(b.n) || distSeg(b.x, b.y, x1, y1, x2, y2) > R * 2.1);
    for (const t of targets) for (const [px, py] of POCKETS) { const dx = px - t.x, dy = py - t.y, d = Math.hypot(dx, dy), gx = t.x - dx / d * R * 2, gy = t.y - dy / d * R * 2, ax = gx - c.x, ay = gy - c.y, cut = (ax * dx + ay * dy) / (Math.hypot(ax, ay) * d);
      if (cut < 0.35 || !clear(c.x, c.y, gx, gy, [0, t.n]) || !clear(t.x, t.y, px, py, [t.n])) continue; const score = cut * 2 - d / 600 - Math.hypot(ax, ay) / 900; if (!best || score > best.s) best = { s: score, ang: Math.atan2(ay, ax), pow: 260 + Math.hypot(ax, ay) * 0.7 + d * 0.6 }; }
    if (!best) { const t = targets[0] || g.balls.find(b => !b.in && b.n !== 0); best = { ang: Math.atan2(t.y - c.y, t.x - c.x), pow: 520 }; }
    const miss = (1 - skill) * 0.09; shoot(g, best.ang + (Math.random() - 0.5) * miss, Math.min(900, best.pow)); }
  function distSeg(px, py, x1, y1, x2, y2) { const dx = x2 - x1, dy = y2 - y1, l = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l)); return Math.hypot(px - x1 - t * dx, py - y1 - t * dy); }

  function loop(g, now) { if (P.run !== g) return; const dt = Math.min(0.033, (now - (g.last || now)) / 1000); g.last = now;
    if (g.moving) { if (!physics(g, dt)) { g.moving = false; if (!g.over) settle(g); } }
    else if (!g.over && !g.two && g.turn === 1) { g.cpuT += dt; if (g.cpuT > 1.1) { g.cpuT = 0; if (g.hand) { const c = g.balls[0]; c.x = L + (Rt - L) * 0.25; c.y = H / 2; } cpuShot(g); } }
    draw(g); requestAnimationFrame(t => loop(g, t)); }
  function draw(g) { const c = document.getElementById('plC'); if (!c) return; const x = c.getContext('2d');
    x.fillStyle = '#3b1f0e'; x.fillRect(0, 0, W, H); x.fillStyle = '#5a2e14'; x.fillRect(8, 8, W - 16, H - 16); x.fillStyle = '#0f5132'; x.fillRect(L - 10, T - 10, Rt - L + 20, B - T + 20); const gr = x.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W / 2); gr.addColorStop(0, '#15803d'); gr.addColorStop(1, '#0b4a2a'); x.fillStyle = gr; x.fillRect(L, T, Rt - L, B - T);
    x.fillStyle = '#d4af37'; for (let i = 1; i < 8; i++) { if (i === 4) continue; x.beginPath(); x.arc(L + (Rt - L) * i / 8, T - 24, 3, 0, 7); x.fill(); x.beginPath(); x.arc(L + (Rt - L) * i / 8, B + 24, 3, 0, 7); x.fill(); }
    for (const [px, py] of POCKETS) { x.fillStyle = '#050505'; x.beginPath(); x.arc(px, py, PK, 0, 7); x.fill(); }
    for (const b of g.balls) { if (b.in) continue; x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(b.x + 2, b.y + 3, R, 0, 7); x.fill(); x.fillStyle = b.n > 8 ? '#f8fafc' : COLS[b.n]; x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.fill();
      if (b.n > 8) { x.save(); x.beginPath(); x.arc(b.x, b.y, R, 0, 7); x.clip(); x.fillStyle = COLS[b.n]; x.fillRect(b.x - R, b.y - R * 0.55, R * 2, R * 1.1); x.restore(); }
      if (b.n) { x.fillStyle = '#fff'; x.beginPath(); x.arc(b.x, b.y, R * 0.45, 0, 7); x.fill(); x.fillStyle = '#111'; x.font = '800 8px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.n, b.x, b.y + 0.5); }
      x.fillStyle = 'rgba(255,255,255,.45)'; x.beginPath(); x.arc(b.x - 3, b.y - 3, 2.5, 0, 7); x.fill(); }
    const cue = g.balls[0]; if (g.aim && !g.moving && !cue.in) { const { ang, pow } = g.aim; x.strokeStyle = 'rgba(255,255,255,.55)'; x.setLineDash([6, 6]); x.beginPath(); x.moveTo(cue.x, cue.y); x.lineTo(cue.x + Math.cos(ang) * 420, cue.y + Math.sin(ang) * 420); x.stroke(); x.setLineDash([]);
      const back = 18 + pow / 9; x.strokeStyle = '#d6b37a'; x.lineWidth = 7; x.beginPath(); x.moveTo(cue.x - Math.cos(ang) * back, cue.y - Math.sin(ang) * back); x.lineTo(cue.x - Math.cos(ang) * (back + 260), cue.y - Math.sin(ang) * (back + 260)); x.stroke(); x.lineWidth = 1;
      x.fillStyle = '#111'; x.fillRect(W / 2 - 100, H - 16, 200, 8); x.fillStyle = pow > 700 ? '#ef4444' : '#22c55e'; x.fillRect(W / 2 - 100, H - 16, 200 * pow / 950, 8); } }
  function paint(g) { const el = document.getElementById('plInfo'); if (!el) return; const tag = i => g.grp[i] ? (g.grp[i] === 'solids' ? '● solids' : '◐ stripes') + ' (' + left(g, g.grp[i]) + ' left)' : 'open';
    el.innerHTML = [0, 1].map(i => '<span style="' + (g.turn === i ? 'color:#ffcc33;font-weight:900' : 'opacity:.8') + '">' + (g.turn === i ? '▶ ' : '') + esc(name(g, i)) + ' · ' + tag(i) + '</span>').join(' &nbsp; ') + (g.bet ? ' &nbsp; <span>🪙' + g.bet.toLocaleString() + ' on it</span>' : ''); }
  function ui() { const g = P.run, el = document.createElement('div'); el.id = 'poolUI'; el.style.cssText = 'position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 20%,#3a2a12,#0b0703 75%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-family:system-ui;color:#fff;touch-action:none;user-select:none';
    el.innerHTML = '<button class="btn ghost" id="plQuit" style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));padding:6px 12px;width:auto">‹ Back</button><div id="plInfo" style="font-size:13px;max-width:92vw;text-align:center"></div>' +
      '<canvas id="plC" width="' + W + '" height="' + H + '" style="width:min(96vw,calc((100vh - 70px) * ' + (W / H).toFixed(3) + '));aspect-ratio:' + W + '/' + H + ';border-radius:12px;box-shadow:0 10px 40px #000"></canvas><div id="plMsg" style="font:800 14px system-ui;color:#fde68a;min-height:18px"></div>';
    document.body.appendChild(el); document.getElementById('plQuit').onclick = async () => { if (!g.over) { const i = await A.dialog('<h3>Are you sure you want to leave?</h3><p>' + (g.bet && !g.two ? 'You lose your 🪙' + g.bet.toLocaleString() + ' bet.' : 'The game ends.') + '</p>', [['Walk away', 'btn'], ['Keep playing', 'btn green']]); if (i !== 0) return; } stop(); };
    const c = document.getElementById('plC'), pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }; let d0 = null;
    c.addEventListener('pointerdown', e => { if (g.moving || g.over || (!g.two && g.turn === 1)) return; const p = pt(e); const cue = g.balls[0];
      if (g.hand && Math.hypot(p[0] - cue.x, p[1] - cue.y) < 30) { d0 = { place: 1 }; c.setPointerCapture(e.pointerId); return; } d0 = { x: p[0], y: p[1] }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!d0) return; const p = pt(e), cue = g.balls[0]; if (d0.place) { cue.x = Math.max(L + R, Math.min(Rt - R, p[0])); cue.y = Math.max(T + R, Math.min(B - R, p[1])); return; }
      const dx = d0.x - p[0], dy = d0.y - p[1], pull = Math.hypot(dx, dy); if (pull > 6) g.aim = { ang: Math.atan2(dy, dx), pow: Math.min(950, pull * 4) }; }); // pull back like a slingshot: the ball goes the other way
    c.addEventListener('pointerup', () => { if (!d0) return; const was = d0; d0 = null; if (was.place) return; if (g.aim && g.aim.pow > 40) shoot(g, g.aim.ang, g.aim.pow); g.aim = null; });
    paint(g); }
  function stop() { P.run = null; const el = document.getElementById('poolUI'); if (el) el.remove(); }
  root.POOL = { attach(a) { A = a; }, play: hall => play(hall), stop, _P: P };
})(window);
