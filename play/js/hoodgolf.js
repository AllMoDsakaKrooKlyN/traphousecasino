/* Hood Golf (two games: Call your shot, where every ball calls a color and only that target scores; and Open range): hit balls from the bay out onto a lit-up field of big targets, the way the big golf-bar places do it.
   Every target is a set of rings around a flag. Farther targets are worth more, and landing closer to the flag multiplies it
   (outer ring x1, middle x2, the bullseye x3). Way out back is the Trench. 10 balls each, and your last ball counts double.
   LEFT pad: slide up and down for how far, left and right to aim (you see where it'll land). RIGHT: tap SWING, the needle runs, tap again in the green to hit it clean. Old note: hit it straight.
   Bet Lil Birdie (the house) for coins, two people on one phone, or practice for free. */
(function (root) {
  'use strict';
  let A = null; const W = 760, H = 430, F = 300, Z0 = 12, CAMH = 13.6, HOR = 70, DZ = 0.45, BALLS = 10;
  const TGT = [['Red', 25, -4, 6, '#ef4444', 5], ['Yellow', 50, 7, 7, '#facc15', 10], ['Green', 75, -9, 8, '#22c55e', 15], ['Blue', 105, 7, 9, '#3b82f6', 20], ['Brown', 135, -7, 10, '#b45309', 25], ['White', 170, 4, 12, '#f8fafc', 30]];
  const TRENCH = { z0: 204, z1: 214, w: 42, pts: 40 };
  const G = { run: null };
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const P = (x, y, z) => { const k = F / (z * DZ + Z0); return [W / 2 + x * k, HOR + (CAMH - y) * k, k]; };

  async function play(spot) { if (G.run) return; A.sfx('click');
    const i = await A.dialog('<h3>⛳ Hood Golf</h3><p>Hit at the targets. Farther is worth more, closer to the flag is worth more. 10 balls, the last one counts double.</p><p class="sub">Left pad: slide up for farther, down for closer, sideways to aim. You see where it’ll land. Right: tap SWING, then tap again when the needle’s in the green.</p>', [['🪙 Bet Lil Birdie', 'btn green'], ['👥 Two players (no bet)', 'btn purple'], ['⛳ Practice (free)', 'btn'], ['Close', 'btn ghost']]);
    if (i < 0 || i > 2) return; let bet = 0;
    const mi = await A.dialog('<h3>⛳ Which game?</h3>', [['🎯 Call your shot<br><small style="font-weight:600;opacity:.8">Every ball calls a color. Only that target scores. Hit the wrong one and you get nothing.</small>', 'btn green'], ['🌐 Open range<br><small style="font-weight:600;opacity:.8">Hit any target you want. Farther and closer to the flag pays more.</small>', 'btn'], ['Close', 'btn ghost']]);
    if (mi !== 0 && mi !== 1) return; const mode = mi === 0 ? 'call' : 'open';
    if (i === 0) { const S = A.state(), BETS = [100, 500, 1000, 5000, 25000, 100000].filter(b => b <= (root.GC ? root.GC('poolMaxBet') : 25000)), j = await A.dialog('<h3>🪙 How much you putting up?</h3><p class="sub">Outscore Lil Birdie and you get double. A tie gives your coins back. You have 🪙' + (S.coins || 0).toLocaleString() + '.</p>', BETS.map(b => ['🪙' + b.toLocaleString(), 'btn']).concat([['Never mind', 'btn ghost']]));
      bet = BETS[j]; if (!bet) return; if (!A.isOwner()) { if ((S.coins || 0) < bet) { A.toast('You don’t have 🪙' + bet.toLocaleString() + '.'); return; } S.coins -= bet; A.save(); A.paintCoins(); } }
    const pl = i === 1 ? [{ name: 'Player 1', shots: [] }, { name: 'Player 2', shots: [] }] : i === 0 ? [{ name: 'You', shots: [] }, { name: 'Lil Birdie', shots: [], cpu: 0.74 }] : [{ name: 'You', shots: [] }];
    start({ pl, bet, spot, mode }); }
  function start(o) { const g = { dist: 50, pl: o.pl, bet: o.bet, spot: o.spot, mode: o.mode || 'call', turn: 0, aim: 0, meter: null, ball: null, marks: [], over: false, cpuT: 0, wind: 0, msg: '' };
    G.run = g; newWind(g); ui(); say(g, (g.pl.length > 1 ? (g.pl[0].name === 'You' ? 'You’re up. ' : g.pl[0].name + ' is up. ') : '') + callText(g) + 'Left: slide to aim. Right: SWING.'); paint(g); requestAnimationFrame(t => loop(g, t)); }
  // Call your shot: every ball calls a target, working out from the close ones; the last ball (counts double) goes for the White
  const CALLS = ['Red', 'Red', 'Yellow', 'Yellow', 'Green', 'Green', 'Blue', 'Blue', 'Brown', 'White'];
  const called = g => g.mode === 'call' ? CALLS[Math.min(BALLS - 1, g.pl[g.turn].shots.length)] : null;
  const callText = g => { const c = called(g), t = c && TGT.find(x => x[0] === c); return t ? '🎯 Hit the ' + c.toUpperCase() + ' (' + t[1] + ' yds). ' : ''; };
  const newWind = g => { g.wind = Math.round((Math.random() - 0.5) * 12); };
  function say(g, t) { g.msg = t; const el = document.getElementById('hgMsg'); if (el) el.textContent = t; }
  const pts = s => s.reduce((a, b) => a + b.pts, 0);

  // ---------- the swing meter: up for power, back down to the line for accuracy ----------
  // the needle runs back and forth; where you stop it is how clean you hit it (green = clean, past it hooks or slices and comes up short)
  const GREEN = 0.16, PERFECT = 0.05;
  function swingTap(g) { if (g.ball || g.over || g.pl[g.turn].cpu) return; const m = g.meter;
    if (!m) { g.meter = { v: -1, dir: 1, sp: 1.55 }; A.sfx('click'); return; }
    const v = m.v, miss = Math.max(0, Math.abs(v) - PERFECT), pow = Math.max(0.05, g.dist / 232 * (1 - Math.min(0.35, miss * 0.45)));
    say(g, Math.abs(v) <= PERFECT ? '💯 Pure!' : Math.abs(v) <= GREEN ? '✅ Clean' : v < 0 ? '↩️ Pulled it' : '↪️ Pushed it'); hit(g, g.aim, pow, Math.abs(v) <= PERFECT ? 0 : v * 0.2); }
  function meterStep(g, dt) { const m = g.meter; if (!m || g.ball) return; m.v += m.dir * dt * m.sp; if (m.v > 1) { m.v = 1; m.dir = -1; } if (m.v < -1) { m.v = -1; m.dir = 1; } }
  // acc: where the meter stopped near the line (0 is perfect). Off the line = it hooks or slices.
  function hit(g, aim, pow, acc) { g.meter = null; const dist = pow * 232 * (0.97 + Math.random() * 0.06) + g.wind * 0.4, curve = acc * 0.32 * dist * (Math.abs(acc) < 0.02 ? 0 : 1);
    g.ball = { aim, dist: Math.max(8, dist), curve, t: 0, dur: 1.1 + dist / 140, roll: dist * 0.06, done: false, trail: [] }; A.sfx('click'); }
  function at(b, g, t) { const z = b.dist * Math.min(1, t), lat = Math.tan(b.aim) * z + b.curve * t * t + g.wind * 0.35 * t, y = t <= 1 ? b.dist * 0.2 * 4 * t * (1 - t) : 0; return [lat, y, z]; }
  function flight(g, dt) { const b = g.ball; if (!b || b.done) return; b.t += dt / b.dur; let x, y, z;
    if (b.t <= 1) { [x, y, z] = at(b, g, b.t); } else { const r = Math.min(1, (b.t - 1) * b.dur / 0.6), e = 1 - (1 - r) * (1 - r), [lx, , lz] = at(b, g, 1), dir = Math.atan2(Math.tan(b.aim) * b.dist + b.curve * 2 + g.wind * 0.35, b.dist); x = lx + Math.sin(dir) * b.roll * e; z = lz + Math.cos(dir) * b.roll * e; y = Math.abs(Math.sin(r * 6)) * (1 - r) * 0.8; if (r >= 1) { b.done = true; land(g, x, z); } }
    b.pos = [x, y, z]; b.trail.push([x, y, z]); if (b.trail.length > 40) b.trail.shift(); }

  // where it stopped: which target, which ring
  function score(x, z) { for (const t of TGT) { const d = Math.hypot(x - t[2], (z - t[1]) * 1); if (d <= t[3]) { const mult = d <= t[3] * 0.3 ? 3 : d <= t[3] * 0.62 ? 2 : 1; return { t: t[0], col: t[4], base: t[5], mult, pts: t[5] * mult }; } }
    if (z >= TRENCH.z0 && z <= TRENCH.z1 && Math.abs(x) <= TRENCH.w) return { t: 'Trench', col: '#a855f7', base: TRENCH.pts, mult: 1, pts: TRENCH.pts }; return null; }
  function land(g, x, z) { const Pl = g.pl[g.turn], n = Pl.shots.length, last = n === BALLS - 1, call = called(g), hit0 = score(x, z), wrong = !!(call && hit0 && hit0.t !== call), s = wrong ? null : hit0, got = s ? s.pts * (last ? 2 : 1) : 0;
    Pl.shots.push({ pts: got, t: s ? s.t : '' }); g.marks.push({ x, z, col: s ? s.col : '#94a3b8', age: 0 }); if (g.marks.length > 14) g.marks.shift();
    const yd = Math.round(Math.hypot(x, z));
    say(g, (g.pl.length > 1 ? Pl.name + ': ' : '') + (wrong ? '❌ Wrong target (' + hit0.t + '). The call was ' + call + '. +0' : s ? (s.mult === 3 ? '🎯 Bullseye! ' : '') + s.t + (s.mult > 1 ? ' ×' + s.mult : '') + ' · +' + got + (last ? ' (last ball, doubled)' : '') : 'Missed · ' + yd + ' yds'));
    if (s && s.mult === 3) A.sfx('win'); else if (s) A.sfx('card'); else A.sfx('no'); paint(g);
    setTimeout(() => { if (G.run !== g) return; g.ball = null; if (g.pl.every(p => p.shots.length >= BALLS)) return end(g);
      let nx = g.turn; do { nx = (nx + 1) % g.pl.length; } while (g.pl[nx].shots.length >= BALLS); g.turn = nx; g.cpuT = 0; newWind(g); paint(g); say(g, (g.pl.length > 1 ? (g.pl[nx].name === 'You' ? 'You’re up · ' : g.pl[nx].name + ' is up · ') : '') + callText(g) + 'Ball ' + (g.pl[nx].shots.length + 1) + ' of ' + BALLS + (g.pl[nx].shots.length === BALLS - 1 ? ' · counts double!' : '')); }, 1700); }

  function end(g) { g.over = true; const S = A.state(), sc = g.pl.map(p => pts(p.shots)); let head = '', tail = '';
    if (g.pl.length === 1) { head = '⛳ You scored ' + sc[0]; tail = sc[0] >= 300 ? 'Pro numbers.' : sc[0] >= 150 ? 'Not bad at all.' : 'Keep swinging.'; }
    else if (g.pl[1].cpu) { if (sc[0] > sc[1]) { head = '🏆 You beat Lil Birdie ' + sc[0] + ' to ' + sc[1]; if (g.bet) { if (!A.isOwner()) { S.coins = (S.coins || 0) + (g.bet + Math.round(g.bet * 0.4)); A.save(); A.paintCoins(); } tail = 'You won 🪙' + ((g.bet + Math.round(g.bet * 0.4))).toLocaleString() + '!'; } A.sfx('win'); try { root.PROFILE && root.PROFILE.rec('golf', 'w', g.bet); } catch (e) {} }
      else if (sc[0] === sc[1]) { head = '🤝 Tie, ' + sc[0] + ' each'; if (g.bet && !A.isOwner()) { S.coins = (S.coins || 0) + g.bet; A.save(); A.paintCoins(); } tail = g.bet ? 'You get your 🪙' + g.bet.toLocaleString() + ' back.' : ''; }
      else { head = '😤 Lil Birdie got you ' + sc[1] + ' to ' + sc[0]; tail = g.bet ? 'She took your 🪙' + g.bet.toLocaleString() + '.' : ''; A.sfx('no'); try { root.PROFILE && root.PROFILE.rec('golf', 'l', -g.bet); } catch (e) {} } }
    else head = sc[0] === sc[1] ? '🤝 Tie, ' + sc[0] + ' each' : '🏆 ' + (sc[0] > sc[1] ? 'Player 1' : 'Player 2') + ' wins ' + Math.max(...sc) + ' to ' + Math.min(...sc);
    try { if (root.LVL) root.LVL.xp(25); } catch (e) {}
    say(g, head); setTimeout(async () => { if (G.run !== g) return; const i = await A.dialog('<h3>' + esc(head) + '</h3>' + (tail ? '<p>' + esc(tail) + '</p>' : ''), [['🔁 Run it back', 'btn green'], ['Done', 'btn ghost']]); stop(); if (i === 0) play(g.spot); }, 1200); }

  // Lil Birdie: picks a target she can reach, aims at the flag, and her hands are pretty steady
  function cpu(g) { const sk = g.pl[g.turn].cpu, last = g.pl[g.turn].shots.length === BALLS - 1, pick = called(g) ? TGT.find(x => x[0] === called(g)) : TGT[Math.min(TGT.length - 1, Math.floor(Math.random() * 3) + (last ? 3 : 2))];
    const want = pick[1] + Math.random() * 2, pow = Math.max(0.05, Math.min(1, (want - g.wind * 0.4) / 232 / 1.06 * (1 + (Math.random() - 0.5) * (1 - sk) * 0.25)));
    const aim = Math.atan2(pick[2] - g.wind * 0.35, want) + (Math.random() - 0.5) * (1 - sk) * 0.12, acc = (Math.random() - 0.5) * (1 - sk) * 0.12; g.aim = aim; hit(g, aim, pow, acc); }

  // ---------- drawing the field from the bay ----------
  function loop(g, now) { if (G.run !== g) return; const dt = Math.min(0.033, (now - (g.last || now)) / 1000); g.last = now;
    meterStep(g, dt); flight(g, dt); if (!g.over && !g.ball && g.pl[g.turn].cpu) { g.cpuT += dt; if (g.cpuT > 1.3) { g.cpuT = -99; cpu(g); } }
    draw(g); requestAnimationFrame(t => loop(g, t)); }
  function ellipse(x, cx, cz, r, fill, stroke, lw) { const c = P(cx, 0, cz), f = P(cx, 0, cz + r), n = P(cx, 0, cz - Math.min(r, cz + Z0 - 1)), rx = r * c[2], ry = Math.max(1, (n[1] - f[1]) / 2), cy = (n[1] + f[1]) / 2;
    x.beginPath(); x.ellipse(c[0], cy, rx, ry, 0, 0, 7); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = lw || 2; x.stroke(); } }
  function draw(g) { const c = document.getElementById('hgC'); if (!c) return; const x = c.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, HOR + 10); sky.addColorStop(0, '#0b0620'); sky.addColorStop(0.7, '#3b1450'); sky.addColorStop(1, '#f97316'); x.fillStyle = sky; x.fillRect(0, 0, W, HOR + 10);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 50; i++) { x.fillStyle = 'rgba(255,255,255,' + rnd() * 0.7 + ')'; x.fillRect(rnd() * W, rnd() * HOR * 0.6, 1.5, 1.5); }
    for (let i = 0; i < 40; i++) { const bw = 12 + rnd() * 26, bh = 10 + rnd() * 40, bx = i * 20 - 10; x.fillStyle = '#0a0612'; x.fillRect(bx, HOR - bh + 2, bw, bh); for (let k = 0; k < bh / 7; k++) for (let q = 0; q < bw / 6; q++) if (rnd() < 0.25) { x.fillStyle = 'rgba(255,214,140,.6)'; x.fillRect(bx + 2 + q * 6, HOR - bh + 4 + k * 7, 3, 3); } }
    for (const px of [130, 380, 630]) { x.fillStyle = '#334155'; x.fillRect(px, HOR - 60, 3, 62); x.fillStyle = '#fff7d6'; x.fillRect(px - 10, HOR - 64, 23, 6); }
    // the field: mowing stripes in perspective
    x.fillStyle = '#14532d'; x.fillRect(0, HOR, W, H - HOR); for (let z = 0; z < 900; z += 12) { const a = P(0, 0, z), b = P(0, 0, z + 12); x.fillStyle = (z / 12) % 2 ? '#15803d' : '#166534'; x.fillRect(0, b[1], W, a[1] - b[1] + 1); }
    
    for (const sx of [-42, 42]) for (let z = 10; z < 230; z += 30) { const b = P(sx, 0, z), t = P(sx, 26, z); x.strokeStyle = 'rgba(148,163,184,.55)'; x.lineWidth = Math.max(1, b[2] * 0.4); x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(t[0], t[1]); x.stroke(); }
    for (const sx of [-42, 42]) { x.fillStyle = 'rgba(148,163,184,.08)'; const a = P(sx, 0, 8), b = P(sx, 26, 8), c2 = P(sx, 26, 230), d = P(sx, 0, 230); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(c2[0], c2[1]); x.lineTo(d[0], d[1]); x.fill(); }
    // the trench and the targets, back to front
    { const a = P(-TRENCH.w, 0, TRENCH.z0), b = P(TRENCH.w, 0, TRENCH.z1); x.fillStyle = '#1a0b2e'; x.fillRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); x.strokeStyle = '#a855f7'; x.lineWidth = 2; x.strokeRect(a[0], b[1], b[0] - a[0], a[1] - b[1]); x.font = '900 13px system-ui'; x.textAlign = 'center'; x.fillStyle = '#e9d5ff'; x.fillText('TRENCH · 40 pts', W / 2, b[1] - 4); }
    const cl = g.ball ? g.callShown : called(g); g.callShown = cl; const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 180);
    for (const t of TGT.slice().reverse()) { x.globalAlpha = cl && t[0] !== cl ? 0.28 : 1; if (cl === t[0]) ellipse(x, t[2], t[1], t[3] * (1.12 + pulse * 0.1), null, '#ffffff', 2 + pulse * 2); ellipse(x, t[2], t[1], t[3], t[4] + '33', t[4], 2); ellipse(x, t[2], t[1], t[3] * 0.62, t[4] + '44', t[4], 2); ellipse(x, t[2], t[1], t[3] * 0.3, t[4] + '88', t[4], 2);
      const b = P(t[2], 0, t[1]), top = P(t[2], 3.5, t[1]); x.strokeStyle = '#e5e7eb'; x.lineWidth = Math.max(1, b[2] * 0.15); x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(top[0], top[1]); x.stroke(); x.fillStyle = t[4]; x.fillRect(top[0], top[1], Math.max(4, b[2] * 1.4), Math.max(3, b[2] * 0.8));
      x.fillStyle = '#fff'; x.font = '900 ' + Math.max(12, Math.min(18, b[2] * 2.6)) + 'px system-ui'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = '#000'; const lab = t[1] + ' yds · ' + t[5] + ' pts', side = t[2] < 0 ? -1 : 1, lx = b[0] + side * (t[3] * b[2] + 8); x.textAlign = side < 0 ? 'right' : 'left'; x.strokeText(lab, lx, b[1] + 4); x.fillStyle = t[4]; x.fillText(lab, lx, b[1] + 4); x.globalAlpha = 1; }
    // where the last balls stopped
    for (const mk of g.marks) { const p = P(mk.x, 0, mk.z); x.fillStyle = mk.col; x.beginPath(); x.arc(p[0], p[1], Math.max(2, p[2] * 0.35), 0, 7); x.fill(); }
    // the aim line on the ground
    if (!g.ball && !g.over && !g.pl[g.turn].cpu) { const D = g.dist + g.wind * 0.4, lx = Math.tan(g.aim) * D + g.wind * 0.35; x.strokeStyle = 'rgba(255,255,255,.55)'; x.setLineDash([6, 8]); x.lineWidth = 2; x.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24, z = Math.max(1, D * t), p = P(Math.tan(g.aim) * z + g.wind * 0.35 * t, D * 0.2 * 4 * t * (1 - t), z); k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); x.setLineDash([]);
      const pl = 0.5 + 0.5 * Math.sin(performance.now() / 160); ellipse(x, lx, D, 3 + pl, 'rgba(255,255,255,.18)', '#ffffff', 2.5); ellipse(x, lx, D, 0.9, '#fde047', '#fde047', 1);
      const q = P(lx, 0, D); x.font = '900 13px system-ui'; x.textAlign = 'center'; x.lineWidth = 3; x.strokeStyle = '#000'; x.strokeText(Math.round(g.dist) + ' yds', q[0], q[1] - 12); x.fillStyle = '#fff'; x.fillText(Math.round(g.dist) + ' yds', q[0], q[1] - 12); }
    // the ball, its shadow and its trail
    const b = g.ball; if (b && b.pos) { for (let i = 1; i < b.trail.length; i++) { const p0 = P(...b.trail[i - 1]), p1 = P(...b.trail[i]); x.strokeStyle = 'rgba(255,255,255,' + i / b.trail.length * 0.6 + ')'; x.lineWidth = 2; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); }
      const sh = P(b.pos[0], 0, b.pos[2]), p = P(...b.pos); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(sh[0], sh[1], Math.max(2, p[2] * 0.5), Math.max(1, p[2] * 0.2), 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p[0], p[1], Math.max(2.2, p[2] * 0.4), 0, 7); x.fill(); }
    else if (!g.over) { x.fillStyle = '#fff'; x.beginPath(); x.arc(W / 2, H - 22, 6, 0, 7); x.fill(); x.fillStyle = '#16a34a'; x.fillRect(W / 2 - 40, H - 14, 80, 14); }
    if (cl && !g.over) { const t = TGT.find(q => q[0] === cl); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(W / 2 - 120, 8, 240, 30); x.fillStyle = t[4]; x.font = '900 18px system-ui'; x.textAlign = 'center'; x.fillText('🎯 HIT THE ' + cl.toUpperCase() + ' · ' + t[1] + ' YDS', W / 2, 29); }
    // wind and the swing meter
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(W - 128, 10, 118, 30); x.fillStyle = '#e0f2fe'; x.font = '800 14px system-ui'; x.textAlign = 'left'; x.fillText('💨 ' + (g.wind === 0 ? 'calm' : (g.wind > 0 ? '→ ' : '← ') + Math.abs(g.wind) + ' mph'), W - 120, 30);
    if (!g.over && !g.pl[g.turn].cpu && !g.ball) { const m = g.meter, mw = 230, mx = W - mw - 18, my = H - 205, mh = 22; x.fillStyle = 'rgba(0,0,0,.65)'; x.fillRect(mx - 8, my - 26, mw + 16, mh + 36); x.fillStyle = '#fde68a'; x.font = '800 12px system-ui'; x.textAlign = 'center'; x.fillText(m ? 'TAP SWING IN THE GREEN' : 'TAP SWING TO START', mx + mw / 2, my - 10);
      const gr = x.createLinearGradient(mx, 0, mx + mw, 0); gr.addColorStop(0, '#ef4444'); gr.addColorStop(0.32, '#facc15'); gr.addColorStop(0.5 - GREEN / 2, '#22c55e'); gr.addColorStop(0.5 + GREEN / 2, '#22c55e'); gr.addColorStop(0.68, '#facc15'); gr.addColorStop(1, '#ef4444'); x.fillStyle = gr; x.fillRect(mx, my, mw, mh);
      x.fillStyle = 'rgba(34,197,94,.9)'; x.fillRect(mx + mw * (0.5 - GREEN / 2), my - 2, mw * GREEN, mh + 4); x.fillStyle = '#fff'; x.fillRect(mx + mw * (0.5 - PERFECT / 2), my - 3, mw * PERFECT, mh + 6);
      if (m) { const nx = mx + mw * (0.5 + m.v / 2); x.fillStyle = '#111'; x.fillRect(nx - 2, my - 6, 4, mh + 12); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(nx, my - 6); x.lineTo(nx - 6, my - 14); x.lineTo(nx + 6, my - 14); x.fill(); } } }
  function paint(g) { const el = document.getElementById('hgCard'); if (!el) return;
    el.innerHTML = g.pl.map((p, pi) => { const on = pi === g.turn && !g.over; return '<div style="display:flex;gap:2px;align-items:stretch;margin:2px 0"><div style="width:76px;font:800 11px system-ui;display:flex;align-items:center;color:' + (on ? '#fde047' : '#e5e7eb') + '">' + (on ? '▶ ' : '') + esc(p.name) + '</div>' +
      Array.from({ length: BALLS }, (_, i) => { const s = p.shots[i]; return '<div style="flex:1;min-width:0;background:' + (i === BALLS - 1 ? '#3b2a05' : '#111827') + ';border:1px solid #334155;border-radius:4px;text-align:center;font:700 11px system-ui;color:' + (s && s.pts ? '#86efac' : '#94a3b8') + ';padding:2px 0">' + (s ? s.pts : i === BALLS - 1 ? '×2' : '') + '</div>'; }).join('') +
      '<div style="width:44px;text-align:center;font:900 14px system-ui;color:#fde047">' + pts(p.shots) + '</div></div>'; }).join('') + (g.bet ? '<div style="font-size:11px;text-align:right;opacity:.8">🪙' + g.bet.toLocaleString() + ' on it</div>' : ''); }

  function ui() { const g = G.run, el = document.createElement('div'); el.id = 'hgUI'; el.style.cssText = 'position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 10%,#1d3b1d,#050805 75%);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;font-family:system-ui;color:#fff;touch-action:none;user-select:none;padding-top:max(8px,env(safe-area-inset-top))';
    el.innerHTML = '<div style="display:flex;align-items:center;gap:8px;width:min(96vw,760px)"><button class="btn ghost" id="hgQuit" style="padding:5px 10px;width:auto">‹ Back</button><div id="hgMsg" style="flex:1;font:800 14px system-ui;color:#fde68a;text-align:center"></div></div>' +
      '<div id="hgCard" style="width:min(96vw,760px)"></div><div style="position:relative"><canvas id="hgC" width="' + W + '" height="' + H + '" style="width:min(96vw,calc((100vh - ' + (g.pl.length * 26 + 80) + 'px) * ' + (W / H).toFixed(3) + '));aspect-ratio:' + W + '/' + H + ';border-radius:10px;box-shadow:0 10px 40px #000;display:block"></canvas><button class="btn green" id="hgSwing" style="position:absolute;right:10px;bottom:10px;width:auto;padding:14px 22px;font:900 20px system-ui;box-shadow:0 0 18px rgba(34,197,94,.6)">🏌️ SWING</button>' +
      '<div id="hgPad" style="position:absolute;left:10px;bottom:10px;width:min(26%,170px);aspect-ratio:1;border-radius:16px;background:rgba(0,0,0,.45);border:2px dashed rgba(255,255,255,.5);touch-action:none;display:flex;align-items:center;justify-content:center"><div style="position:absolute;top:6px;left:0;right:0;text-align:center;font:800 11px system-ui;color:#fde68a">⬆ farther</div><div style="position:absolute;bottom:6px;left:0;right:0;text-align:center;font:800 11px system-ui;color:#fde68a">⬇ closer</div><div style="position:absolute;left:4px;top:50%;font:900 14px system-ui;color:#fde68a">◀</div><div style="position:absolute;right:4px;top:50%;font:900 14px system-ui;color:#fde68a">▶</div><div id="hgKnob" style="width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#a3e635);box-shadow:0 0 12px #a3e635;display:flex;align-items:center;justify-content:center;font-size:20px">☝️</div></div></div>';
    document.body.appendChild(el);
    document.getElementById('hgQuit').onclick = async () => { if (!g.over) { const i = await A.dialog('<h3>Are you sure you want to leave?</h3><p>' + (g.bet && g.pl[1] && g.pl[1].cpu ? 'You lose your 🪙' + g.bet.toLocaleString() + ' bet.' : 'The game ends.') + '</p>', [['Walk away', 'btn'], ['Keep hitting', 'btn green']]); if (i !== 0) return; } stop(); };
    document.getElementById('hgSwing').onclick = () => swingTap(g);
    const pad = document.getElementById('hgPad'), kn = document.getElementById('hgKnob'); let d = null;
    const knob = () => { const r = pad.getBoundingClientRect(), kx = (g.aim / 0.42) * (r.width / 2 - 26), ky = -((g.dist - 20) / 200 - 0.5) * (r.height - 52); kn.style.transform = 'translate(' + kx + 'px,' + ky + 'px)'; };
    pad.addEventListener('pointerdown', e => { if (g.ball || g.over || g.pl[g.turn].cpu) return; d = { x: e.clientX, y: e.clientY, a: g.aim, dd: g.dist, r: pad.getBoundingClientRect() }; pad.setPointerCapture(e.pointerId); e.preventDefault(); });
    pad.addEventListener('pointermove', e => { if (!d) return; g.aim = Math.max(-0.42, Math.min(0.42, d.a + (e.clientX - d.x) / d.r.width * 0.9)); g.dist = Math.max(20, Math.min(220, d.dd - (e.clientY - d.y) / d.r.height * 220)); knob(); });
    const up = () => { d = null; }; pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up); setTimeout(knob, 50); g.knob = knob;
    paint(g); }
  function stop() { G.run = null; const el = document.getElementById('hgUI'); if (el) el.remove(); }
  root.HGOLF = { attach(a) { A = a; }, play, stop, _G: G, _score: score };
})(window);
