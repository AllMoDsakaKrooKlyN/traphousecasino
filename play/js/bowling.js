/* Bowling at Strike City Lanes: a real lane with real pins. Slide the ball left or right to line up, then swipe up to roll it.
   Curve your swipe and the ball hooks late, the way a real ball does when it leaves the oil. Pins fly, bounce off each other and
   fall into the gutters. Full 10 frames with strikes, spares and the 10th-frame bonus balls.
   Bet Big Earl (the house) for coins (win and you get double, a tie gives your coins back), two people on one phone, or practice for free. */
(function (root) {
  'use strict';
  let A = null; const W = 420, H = 820, LX0 = 105, LX1 = 315, MID = 210, FOUL = 740, BR = 21, PR = 11, SP = 60.7;
  const HEAD = 210, PIT = 30, ARROWS = 540;
  const B = { run: null };
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const HOUSE = { bw1: ['Big Earl', 0.78] };

  function rack(keep) { const P = []; let n = 0; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) { const x = MID + (k - r / 2) * SP, y = HEAD - r * SP * 0.866; n++; P.push({ n, hx: x, hy: y, x, y, vx: 0, vy: 0, down: keep ? !keep.includes(n) : false, gone: keep ? !keep.includes(n) : false, a: 0 }); } return P; }

  // ---------- scoring ----------
  function frames(rolls) { const out = []; let i = 0; for (let f = 0; f < 10 && i < rolls.length; f++) { const a = rolls[i], b = rolls[i + 1], c = rolls[i + 2];
      if (f === 9) { out.push({ marks: [a, b, c], tot: (a || 0) + (b || 0) + (c || 0), done: b !== undefined && (a + b < 10 || c !== undefined) }); i = rolls.length; break; }
      if (a === 10) { out.push({ marks: [10], tot: b !== undefined && c !== undefined ? 10 + b + c : null, done: true }); i += 1; }
      else { const done = b !== undefined; out.push({ marks: [a, b], tot: done ? (a + b === 10 ? (c !== undefined ? 10 + c : null) : a + b) : null, done }); i += 2; } }
    let run = 0; for (const f of out) { if (f.tot === null || (out.indexOf(f) === 9 && !f.done)) { f.cum = null; run = null; } else if (run !== null) { run += f.tot; f.cum = run; } else f.cum = null; } return out; }
  const total = rolls => { const fr = frames(rolls); let t = 0; for (const f of fr) if (f.cum != null) t = f.cum; return t; };
  function markText(f, k) { const m = f.marks, v = m[k]; if (v === undefined) return '';
    if (k === 0 && v === 10) return 'X'; if (k === 0) return v ? String(v) : '–';
    if (m.length === 3) { // 10th frame
      if (k === 1) return m[0] === 10 ? (v === 10 ? 'X' : v ? String(v) : '–') : (m[0] + v === 10 ? '/' : v ? String(v) : '–');
      const prevFresh = m[0] === 10 ? m[1] === 10 : m[0] + m[1] === 10; return prevFresh ? (v === 10 ? 'X' : v ? String(v) : '–') : (m[1] + v === 10 ? '/' : v ? String(v) : '–'); }
    return m[0] + v === 10 ? '/' : v ? String(v) : '–'; }
  // where a bowler is: frame number, ball in that frame, and whether the rack resets before the next ball
  function where(rolls) { let i = 0, f = 0; while (f < 9 && i < rolls.length) { if (rolls[i] === 10) i += 1; else if (i + 1 < rolls.length) i += 2; else return { f, ball: 1, fresh: false }; f++; }
    if (f < 9) return { f, ball: 0, fresh: true };
    const t = rolls.slice(i); if (t.length === 0) return { f: 9, ball: 0, fresh: true }; if (t.length === 1) return { f: 9, ball: 1, fresh: t[0] === 10 };
    if (t.length === 2) { if (t[0] + t[1] < 10 && t[0] !== 10) return { f: 10 }; return { f: 9, ball: 2, fresh: t[0] === 10 ? t[1] === 10 : true }; } return { f: 10 }; }

  // ---------- starting a game ----------
  async function play(spot) { if (B.run) return; A.sfx('click'); const house = HOUSE[spot] || HOUSE.bw1;
    const i = await A.dialog('<h3>🎳 Strike City Lanes</h3><p>Bowl <b>' + house[0] + '</b> for coins, two people on this phone, or just practice.</p><p class="sub">Slide the ball left or right to line up. Swipe up to roll it. Curve your swipe to hook it.</p>', [['🪙 Bet ' + house[0], 'btn green'], ['👥 Two players (no bet)', 'btn purple'], ['🎳 Practice (free)', 'btn'], ['Close', 'btn ghost']]);
    if (i < 0 || i > 2) return; let bet = 0;
    if (i === 0) { const S = A.state(), BETS = [100, 500, 1000, 5000, 25000, 100000].filter(b => b <= (root.GC ? root.GC('poolMaxBet') : 25000)), j = await A.dialog('<h3>🪙 How much you putting up?</h3><p class="sub">Beat ' + house[0] + ' and you get double. A tie gives your coins back. You have 🪙' + (S.coins || 0).toLocaleString() + '.</p>', BETS.map(b => ['🪙' + b.toLocaleString(), 'btn']).concat([['Never mind', 'btn ghost']]));
      bet = BETS[j]; if (!bet) return; if (!A.isOwner()) { if ((S.coins || 0) < bet) { A.toast('You don’t have 🪙' + bet.toLocaleString() + '.'); return; } S.coins -= bet; A.save(); A.paintCoins(); } }
    const pl = i === 1 ? [{ name: 'Player 1', rolls: [] }, { name: 'Player 2', rolls: [] }] : i === 0 ? [{ name: 'You', rolls: [] }, { name: house[0], rolls: [], cpu: house[1] }] : [{ name: 'You', rolls: [] }];
    start({ pl, bet, spot }); }
  function start(o) { const TT = root.THEATER && root.THEATER._T; const g = { three: !!(TT && TT.on && TT.room && TT.room[0] === 'bw1' && TT.scene && root.G3), pl: o.pl, bet: o.bet, spot: o.spot, turn: 0, pins: rack(), ball: null, bx: MID + 30, rolling: false, standBefore: 10, msg: '', over: false, cpuT: 0, t: 0 };
    B.run = g; ui(); say(g, g.pl.length > 1 ? (g.pl[0].name === 'You' ? 'You’re up.' : g.pl[0].name + ' is up.') : 'Line it up and let it roll.'); paint(g); requestAnimationFrame(t => loop(g, t)); }
  function say(g, t) { g.msg = t; const el = document.getElementById('bwMsg'); if (el) el.textContent = t; }

  // ---------- rolling ----------
  function roll(g, x0, ang, speed, spin) { g.ball = { x: x0, y: FOUL + 30, vx: Math.sin(ang) * speed, vy: -Math.cos(ang) * speed, spin, gut: false, rot: 0 }; g.rolling = true; g.t = 0; g.standBefore = g.pins.filter(p => !p.down).length; A.sfx('click'); }
  function step(g, dt) { const b = g.ball; g.t += dt;
    if (b && b.y > -60) { b.x += b.vx * dt; b.y += b.vy * dt; b.rot += dt * 9;
      if (!b.gut) { const prog = Math.max(0, Math.min(1, (FOUL - b.y) / (FOUL - HEAD))); if (prog > 0.45) b.vx += b.spin * 330 * Math.min(1, (prog - 0.45) / 0.35) * dt; // the hook: it bites once it leaves the oil
        if (b.x - BR < LX0 - 6 || b.x + BR > LX1 + 6) { b.gut = true; b.x = b.x < MID ? LX0 - 11 : LX1 + 11; b.vx = 0; A.sfx('no'); } } }
    // pins: the ball knocks them, they knock each other, they slide and fall off the deck
    const ps = g.pins.filter(p => !p.gone);
    for (let s = 0; s < 3; s++) { const h = dt / 3;
      if (b && !b.gut) for (const p of ps) { const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy); if (d > 0 && d < BR + PR) { const nx = dx / d, ny = dy / d, rel = (b.vx - p.vx) * nx + (b.vy - p.vy) * ny;
          p.x = b.x + nx * (BR + PR); p.y = b.y + ny * (BR + PR); if (rel > 0) { const imp = rel * 1.65; p.vx += nx * imp * 1.15 + (Math.random() - 0.5) * 60; p.vy += ny * imp * 1.15; b.vx -= nx * imp * 0.22; b.vy -= ny * imp * 0.22; if (!p.down) { p.down = true; A.sfx('card'); } } } }
      for (const p of ps) { p.x += p.vx * h; p.y += p.vy * h; const sp = Math.hypot(p.vx, p.vy); if (sp > 0) { const f = Math.max(0, sp - 420 * h) / sp; p.vx *= f; p.vy *= f; } if (sp > 40) p.a = Math.atan2(p.vy, p.vx);
        if (p.x < LX0 - 4 || p.x > LX1 + 4 || p.y < PIT - 10 || p.y > HEAD + 90) { p.down = true; if (p.x < LX0 - 14 || p.x > LX1 + 14 || p.y < PIT - 20) p.gone = true; } }
      for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i], c = ps[j]; if (a.gone || c.gone) continue; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d > 0 && d < PR * 2) {
        const nx = dx / d, ny = dy / d, ov = (PR * 2 - d) / 2; a.x -= nx * ov; a.y -= ny * ov; c.x += nx * ov; c.y += ny * ov; const rel = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny;
        if (rel > 0) { a.vx -= rel * nx * 0.92; a.vy -= rel * ny * 0.92; c.vx += rel * nx * 0.92; c.vy += rel * ny * 0.92; if (rel > 25) { if (!a.down || !c.down) A.sfx('card'); a.down = true; c.down = true; } } } } }
    for (const p of ps) if (!p.down && Math.hypot(p.x - p.hx, p.y - p.hy) > 7) p.down = true;
    const still = ps.every(p => Math.hypot(p.vx, p.vy) < 8); if ((!b || b.y < -40) && (still || g.t > 6)) { g.rolling = false; settle(g); } }

  // after the ball: count what fell, sweep, next ball or next bowler
  function settle(g) { const P = g.pl[g.turn], down = g.standBefore - g.pins.filter(p => !p.down).length; P.rolls.push(down); g.ball = null;
    const w = where(P.rolls), strike = down === 10 && g.standBefore === 10, spare = !strike && g.standBefore < 10 && g.pins.every(p => p.down);
    say(g, (P.name === 'You' ? '' : P.name + ': ') + (strike ? '💥 STRIKE!' : spare ? '✨ Spare!' : down === 0 ? (g.standBefore === 10 ? 'Gutter ball.' : 'Missed ’em.') : down + ' down.')); if (strike || spare) { A.sfx('win'); boom(strike ? 'STRIKE!' : 'SPARE!', strike ? '#facc15' : '#22d3ee'); }
    paint(g);
    setTimeout(() => { if (B.run !== g) return;
      if (w.f >= 10 || w.ball === 0) { // that bowler's frame is done: next bowler
        const done = g.pl.every(p => where(p.rolls).f >= 10); if (done) return end(g);
        let nx = g.turn; do { nx = (nx + 1) % g.pl.length; } while (where(g.pl[nx].rolls).f >= 10 && nx !== g.turn); g.turn = nx; g.pins = rack(); say(g, g.pl.length > 1 ? (g.pl[nx].name === 'You' ? 'You’re up' : g.pl[nx].name + ' is up') + ' · frame ' + (where(g.pl[nx].rolls).f + 1) + '.' : 'Frame ' + (where(P.rolls).f + 1) + '.'); }
      else { g.pins = w.fresh ? rack() : rack(g.pins.filter(p => !p.down).map(p => p.n)); }
      g.bx = MID + 30; g.cpuT = 0; paint(g); }, strike || spare ? 1400 : 900); }

  function end(g) { g.over = true; const S = A.state(), sc = g.pl.map(p => total(p.rolls)); let head = '', tail = '';
    if (g.pl.length === 1) { head = '🎳 You bowled ' + sc[0]; tail = sc[0] >= 200 ? 'That’s a big game.' : sc[0] >= 150 ? 'Solid.' : 'Keep rolling.'; }
    else if (g.pl[1].cpu) { if (sc[0] > sc[1]) { head = '🏆 You beat ' + g.pl[1].name + ' ' + sc[0] + ' to ' + sc[1]; if (g.bet) { if (!A.isOwner()) { S.coins = (S.coins || 0) + (g.bet + Math.round(g.bet * 0.4)); A.save(); A.paintCoins(); } tail = 'You won 🪙' + ((g.bet + Math.round(g.bet * 0.4))).toLocaleString() + '!'; } A.sfx('win'); try { root.PROFILE && root.PROFILE.rec('bowl', 'w', g.bet); } catch (e) {} }
      else if (sc[0] === sc[1]) { head = '🤝 Tie game, ' + sc[0] + ' each'; if (g.bet && !A.isOwner()) { S.coins = (S.coins || 0) + g.bet; A.save(); A.paintCoins(); } tail = g.bet ? 'You get your 🪙' + g.bet.toLocaleString() + ' back.' : ''; }
      else { head = '😤 ' + g.pl[1].name + ' got you ' + sc[1] + ' to ' + sc[0]; tail = g.bet ? 'He took your 🪙' + g.bet.toLocaleString() + '.' : ''; A.sfx('no'); try { root.PROFILE && root.PROFILE.rec('bowl', 'l', -g.bet); } catch (e) {} } }
    else { head = sc[0] === sc[1] ? '🤝 Tie game, ' + sc[0] + ' each' : '🏆 ' + (sc[0] > sc[1] ? 'Player 1' : 'Player 2') + ' wins ' + Math.max(...sc) + ' to ' + Math.min(...sc); }
    try { if (root.LVL) root.LVL.xp(25); } catch (e) {}
    say(g, head); setTimeout(async () => { if (B.run !== g) return; const i = await A.dialog('<h3>' + esc(head) + '</h3>' + (tail ? '<p>' + esc(tail) + '</p>' : ''), [['🔁 Run it back', 'btn green'], ['Done', 'btn ghost']]); stop(); if (i === 0) play(g.spot); }, 1200); }

  // Big Earl: lines up, aims for the pocket (or the middle of what's left), hooks it a little, misses some
  function cpuRoll(g) { const P = g.pl[g.turn], skill = P.cpu, up = g.pins.filter(p => !p.down), full = up.length === 10;
    const tx = full ? MID + 13 : up.reduce((s, p) => s + p.hx, 0) / up.length, ty = full ? HEAD : up.reduce((s, p) => s + p.hy, 0) / up.length;
    const x0 = Math.max(LX0 + 30, Math.min(LX1 - 30, tx + (Math.random() - 0.5) * 50)), miss = (1 - skill) * 70 * (Math.random() - 0.5) * 2, speed = 560 + Math.random() * 120;
    const dy = FOUL + 30 - ty, ang = Math.atan2(tx + miss - x0, dy); g.bx = x0; roll(g, x0, ang, speed, 0); }

  // ---------- drawing ----------
  function loop(g, now) { if (B.run !== g) return; const dt = Math.min(0.033, (now - (g.last || now)) / 1000); g.last = now;
    if (g.rolling) step(g, dt); else if (!g.over && g.pl[g.turn].cpu) { g.cpuT += dt; if (g.cpuT > 1.2) { g.cpuT = -99; cpuRoll(g); } }
    draw(g); requestAnimationFrame(t => loop(g, t)); }
  function draw(g) { if (g.three) return; const c = document.getElementById('bwC'); if (!c) return; const x = c.getContext('2d');
    x.fillStyle = '#0b0718'; x.fillRect(0, 0, W, H);
    // gutters, the lane, the boards, the arrows, the foul line, the deck
    x.fillStyle = '#1f2430'; x.fillRect(LX0 - 22, 0, 22, H); x.fillRect(LX1, 0, 22, H); x.fillStyle = '#2c3240'; x.fillRect(LX0 - 20, 0, 3, H); x.fillRect(LX1 + 17, 0, 3, H);
    const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#b98a4c'); gr.addColorStop(0.35, '#d9a866'); gr.addColorStop(1, '#e8bd7c'); x.fillStyle = gr; x.fillRect(LX0, 0, LX1 - LX0, H);
    for (let i = 0; i <= 39; i++) { x.fillStyle = 'rgba(110,60,20,' + (i % 5 === 0 ? 0.28 : 0.12) + ')'; x.fillRect(LX0 + i * (LX1 - LX0) / 39, 0, 1, H); }
    const sh = x.createLinearGradient(0, FOUL, 0, ARROWS - 120); sh.addColorStop(0, 'rgba(255,255,255,.16)'); sh.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(LX0, ARROWS - 120, LX1 - LX0, FOUL - ARROWS + 120); // the oil shine
    x.fillStyle = '#5a2e10'; for (let k = 0; k < 7; k++) { const ax = LX0 + (5 + k * 5) * (LX1 - LX0) / 39, ay = ARROWS - Math.abs(k - 3) * 14; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax - 6, ay + 20); x.lineTo(ax + 6, ay + 20); x.fill(); }
    for (let k = 0; k < 7; k++) { x.beginPath(); x.arc(LX0 + (5 + k * 5) * (LX1 - LX0) / 39, FOUL - 70, 2.5, 0, 7); x.fill(); }
    x.fillStyle = '#b91c1c'; x.fillRect(LX0 - 22, FOUL, LX1 - LX0 + 44, 4);
    x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(LX0, PIT, LX1 - LX0, HEAD + 40 - PIT); x.fillStyle = '#05030a'; x.fillRect(LX0 - 22, 0, LX1 - LX0 + 44, PIT);
    x.fillStyle = 'rgba(0,0,0,.5)'; for (const p of g.pins) { if (p.gone) continue; x.beginPath(); x.arc(p.hx, p.hy, 3, 0, 7); x.fill(); }
    // pins: standing ones from the top (white with the red neck), down ones lying on their side
    for (const p of g.pins) { if (p.gone) continue;
      if (!p.down) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(p.x + 2, p.y + 4, PR, 0, 7); x.fill(); x.fillStyle = '#f8fafc'; x.beginPath(); x.arc(p.x, p.y, PR, 0, 7); x.fill(); x.strokeStyle = '#dc2626'; x.lineWidth = 3; x.beginPath(); x.arc(p.x, p.y, PR * 0.55, 0, 7); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, PR * 0.3, 0, 7); x.fill(); }
      else { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = '#e5e7eb'; x.beginPath(); x.ellipse(0, 0, PR * 1.9, PR * 0.75, 0, 0, 7); x.fill(); x.fillStyle = '#dc2626'; x.fillRect(PR * 0.6, -PR * 0.5, 4, PR); x.restore(); } }
    // the ball (or the ball waiting on the approach)
    const b = g.ball, bx = b ? b.x : g.bx, by = b ? b.y : FOUL + 30, rot = b ? b.rot : 0;
    if (b || !g.over) { x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(bx + 3, by + 5, BR, 0, 7); x.fill(); const bg = x.createRadialGradient(bx - 7, by - 8, 3, bx, by, BR); bg.addColorStop(0, '#c084fc'); bg.addColorStop(1, '#4c1d95'); x.fillStyle = bg; x.beginPath(); x.arc(bx, by, BR, 0, 7); x.fill();
      x.fillStyle = '#1e1033'; for (let k = 0; k < 3; k++) { const a = rot + [0, 0.5, -0.5][k], r = k ? 8 : 5; x.beginPath(); x.arc(bx + Math.cos(a) * r * (k ? 1 : 0) + (k ? 0 : 0), by - 6 + Math.sin(a) * 3 * (k ? 1 : 0) + (k ? 0 : 10), 3, 0, 7); x.fill(); } }
    if (g.aim && !b) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.setLineDash([6, 8]); x.beginPath(); x.moveTo(g.bx, FOUL + 30); x.lineTo(g.bx + Math.sin(g.aim.ang) * 900, FOUL + 30 - Math.cos(g.aim.ang) * 900); x.stroke(); x.setLineDash([]); } }

  function paint(g) { const el = document.getElementById('bwCard'); if (!el) return;
    el.innerHTML = g.pl.map((p, pi) => { const fr = frames(p.rolls), on = pi === g.turn && !g.over;
      return '<div style="display:flex;align-items:stretch;gap:2px;margin:3px 0"><div style="width:64px;font:800 13px system-ui;display:flex;align-items:center;color:' + (on ? '#fde047' : '#e5e7eb') + '">' + (on ? '▶ ' : '') + esc(p.name) + '</div>' +
        Array.from({ length: 10 }, (_, f) => { const F = fr[f], n = f === 9 ? 3 : 2; return '<div style="flex:' + (f === 9 ? 1.4 : 1) + ';min-width:0;border:1px solid #334155;border-radius:4px;font:800 13px system-ui;text-align:center;background:#f8fafc;color:#111"><div style="display:flex;justify-content:flex-end;gap:1px;height:16px;border-bottom:1px solid #cbd5e1">' + Array.from({ length: n }, (_, k) => '<span style="min-width:11px;border-left:1px solid #cbd5e1;color:' + (F && /X|\//.test(markText(F, k)) ? '#dc2626' : '#111') + '">' + (F ? markText(F, k) : '') + '</span>').join('') + '</div><div style="height:17px;line-height:17px;font:900 14px system-ui;color:#111">' + (F && F.cum != null ? F.cum : '') + '</div></div>'; }).join('') + '</div>'; }).join('') + (g.bet ? '<div style="font-size:11px;text-align:right;opacity:.8">🪙' + g.bet.toLocaleString() + ' on it</div>' : ''); }

  function ui() { const g = B.run, el = document.createElement('div'); el.id = 'bwUI'; el.style.cssText = 'position:fixed;inset:0;z-index:70;background:radial-gradient(circle at 50% 10%,#2a1050,#07040f 75%);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:4px;font-family:system-ui;color:#fff;touch-action:none;user-select:none;padding-top:max(8px,env(safe-area-inset-top))';
    if (g.three) el.style.background = 'transparent';
    el.innerHTML = (g.three ? '<canvas id="bwC" width="' + W + '" height="' + H + '" style="position:absolute;inset:0;width:100%;height:100%;opacity:0"></canvas>' : '') +
      '<div style="position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;width:min(96vw,520px);' + (g.three ? 'background:rgba(8,6,18,.82);border-radius:14px;padding:6px 8px;pointer-events:auto' : '') + '"><div style="display:flex;align-items:center;gap:8px;width:100%"><button class="btn ghost" id="bwQuit" style="padding:5px 10px;width:auto">‹ Back</button><div id="bwMsg" style="flex:1;font:800 14px system-ui;color:#fde68a;text-align:center"></div></div>' +
      '<div id="bwCard" style="width:100%"></div></div>' + (g.three ? '<div style="position:absolute;left:50%;bottom:max(16px,env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(0,0,0,.6);border-radius:20px;padding:6px 14px;font:700 13px system-ui;color:#e0f2fe;pointer-events:none;white-space:nowrap">↔ slide to line up · ↑ swipe up to roll · curve it to hook</div>' :
      '<canvas id="bwC" width="' + W + '" height="' + H + '" style="height:calc(100vh - ' + (g.pl.length * 40 + 72) + 'px);max-width:96vw;aspect-ratio:' + W + '/' + H + ';border-radius:10px;box-shadow:0 10px 40px #000"></canvas>');
    document.body.appendChild(el);
    document.getElementById('bwQuit').onclick = async () => { if (!g.over) { const i = await A.dialog('<h3>Are you sure you want to leave?</h3><p>' + (g.bet && g.pl[1] && g.pl[1].cpu ? 'You lose your 🪙' + g.bet.toLocaleString() + ' bet.' : 'The game ends.') + '</p>', [['Walk away', 'btn'], ['Keep bowling', 'btn green']]); if (i !== 0) return; } stop(); };
    const c = document.getElementById('bwC'), pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height, performance.now()]; }; let d = null;
    c.addEventListener('pointerdown', e => { if (g.rolling || g.over || g.pl[g.turn].cpu || g.ball) return; const p = pt(e); d = { pts: [p], x0: g.bx, mode: 'line' }; c.setPointerCapture(e.pointerId); });
    c.addEventListener('pointermove', e => { if (!d) return; const p = pt(e), s = d.pts[0]; d.pts.push(p); if (d.pts.length > 60) d.pts.splice(1, 1);
      if (d.mode === 'line' && s[1] - p[1] > 28) d.mode = 'throw';
      if (d.mode === 'line') g.bx = Math.max(LX0 + BR, Math.min(LX1 - BR, d.x0 + (p[0] - s[0])));
      else { const a = d.pts.find(q => s[1] - q[1] > 28) || s; g.aim = { ang: Math.max(-0.12, Math.min(0.12, Math.atan2(p[0] - a[0], a[1] - p[1]) * 0.35)) }; } });
    c.addEventListener('pointerup', () => { if (!d) return; const D = d; d = null; g.aim = null; if (D.mode !== 'throw') return; const P = D.pts, s = P.find(q => P[0][1] - q[1] > 28) || P[0], e2 = P[P.length - 1];
      const dy = s[1] - e2[1]; if (dy < 60) { say(g, 'Swipe further up to roll it.'); return; }
      const recent = P.filter(q => e2[2] - q[2] < 140), r0 = recent[0] || s, vy = (r0[1] - e2[1]) / Math.max(16, e2[2] - r0[2]) * 1000;
      const speed = Math.max(380, Math.min(900, 300 + vy * 0.35)), ang = Math.max(-0.12, Math.min(0.12, Math.atan2(e2[0] - s[0], dy) * 0.35));
      const third = Math.max(2, Math.floor(P.length / 3)), a1 = Math.atan2(P[third][0] - P[0][0], P[0][1] - P[third][1] || 1), a2 = Math.atan2(e2[0] - P[P.length - third][0], P[P.length - third][1] - e2[1] || 1);
      const spin = Math.max(-1, Math.min(1, (a2 - a1) * 1.4)); roll(g, g.bx, ang, speed, spin); });
    paint(g); }
  function stop() { B.run = null; const el = document.getElementById('bwUI'); if (el) el.remove(); { const h = document.getElementById('bwPins'); if (h) h.remove(); } { const tu = document.getElementById('thUI'); if (tu) tu.style.display = ''; } try { const T = root.THEATER._T; (T.bwPins || []).forEach(n => n.hidden = false); if (B.g3 && T.scene) T.scene.kids = T.scene.kids.filter(k => k !== B.g3.root); } catch (e) {} B.g3 = null; }

  // ---------- in the alley: your lane (lane 3), real pins and the ball, seen from behind the foul line ----------
  const LX = -2.1, KX = 2.6 / (LX1 - LX0), ZH = -7.6, ZF = 4.2, KL = (ZF - ZH) / (FOUL - HEAD), SY = 0.06;
  const X3 = x => LX + (x - MID) * KX, Z3 = y => y <= HEAD ? ZH - (HEAD - y) * KX : ZH + (y - HEAD) * KL;
  function g3build(T) { const W3 = T.W3, G = root.G3, m = W3.m, toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 2, shin: 120, outline: 0.008 }, o || {}));
    const rootG = W3.group([0, 0, 0], [0, 0, 0], []), white = toon('#f8fafc'), red = toon('#dc2626'), pins = [];
    const PIN = m('bwPinL', G.lathe([[0.001, 0], [0.052, 0.002], [0.072, 0.012], [0.094, 0.06], [0.112, 0.13], [0.122, 0.2], [0.124, 0.26], [0.118, 0.32], [0.104, 0.38], [0.085, 0.44], [0.066, 0.5], [0.055, 0.56], [0.054, 0.6], [0.06, 0.645], [0.07, 0.69], [0.074, 0.725], [0.071, 0.755], [0.06, 0.783], [0.042, 0.8], [0.02, 0.808], [0.001, 0.81]], 32));
    const cyl = m('bwPinCyl', (() => { const c = G.cylinder(1, 1, 1, 14); c.P = c.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return c; })());
    for (let i = 0; i < 10; i++) { const yaw = W3.group([0, 0, 0]), lay = W3.group([0, 0, 0]); yaw.kids.push(lay);
      lay.kids.push(W3.node(PIN, white, [0, 0, 0], [0, 0, 0], [1, 1, 1])); lay.kids.push(W3.node(cyl, red, [0, 0.555, 0], [0, 0, 0], [0.068, 0.028, 0.068])); lay.kids.push(W3.node(cyl, red, [0, 0.505, 0], [0, 0, 0], [0.064, 0.022, 0.064]));
      rootG.kids.push(yaw); pins.push({ yaw, lay }); }
    const ball = W3.group([0, 0, 0]), bm = toon('#7c3aed', { spec: 3.2, shin: 220 }); ball.kids.push(W3.node(m('sph32', G.sphere(32)), bm, [0, 0, 0], [0, 0, 0], [0.26, 0.26, 0.26])); ball.kids.push(W3.node(m('sph32', G.sphere(32)), W3.mat('#c4b5fd', { unlit: true, alpha: 0.25, blend: true }), [0.03, 0.03, 0.03], [0, 0, 0], [0.24, 0.12, 0.25]));
    for (const [dx, dy] of [[0, 0.16], [-0.07, 0.1], [0.07, 0.1]]) ball.kids.push(W3.node(m('sph', G.sphere(12)), toon('#111'), [dx, dy, 0.21], [0, 0, 0], [0.035, 0.035, 0.035]));
    rootG.kids.push(ball); const dots = []; for (let i = 0; i < 16; i++) { const d = W3.node(m('sph', G.sphere(8)), W3.mat(i % 4 ? '#fde68a' : '#22d3ee', { unlit: true }), [0, -9, 0], [0, 0, 0], [0.05, 0.012, 0.05]); rootG.kids.push(d); dots.push(d); }
    T.scene.kids.push(rootG); return { root: rootG, pins, ball, dots, scene: T.scene, cz: 8.6 }; }
  // the pin chart (which ones are still standing) and the big STRIKE / SPARE
  const PINXY = [[1.5, 3], [1, 2], [2, 2], [0.5, 1], [1.5, 1], [2.5, 1], [0, 0], [1, 0], [2, 0], [3, 0]];
  function hud(g) { let h = document.getElementById('bwPins'); if (!h) { h = document.createElement('div'); h.id = 'bwPins'; h.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));top:calc(max(10px,env(safe-area-inset-top)) + 4px);z-index:71;background:rgba(8,6,18,.82);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:8px;width:84px;height:74px;pointer-events:none'; document.body.appendChild(h); }
    const key = g.pins.map(p => p.down || p.gone ? 0 : 1).join(''); if (h.dataset.k === key) return; h.dataset.k = key;
    h.innerHTML = g.pins.map((p, i) => { const [cx, cy] = PINXY[i], up = !(p.down || p.gone); return '<div style="position:absolute;left:' + (8 + cx * 20) + 'px;top:' + (8 + cy * 17) + 'px;width:14px;height:14px;border-radius:50%;' + (up ? 'background:#fff;box-shadow:0 0 6px #fff' : 'background:transparent;border:2px solid rgba(255,255,255,.25)') + '"></div>'; }).join(''); }
  function boom(t, col) { const b = document.createElement('div'); b.textContent = t; b.style.cssText = 'position:fixed;left:50%;top:42%;transform:translate(-50%,-50%) scale(.4);z-index:72;font:italic 900 64px Impact,system-ui;color:' + col + ';text-shadow:0 0 24px ' + col + ',0 4px 0 #000;pointer-events:none;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .4s';
    document.body.appendChild(b); requestAnimationFrame(() => { b.style.transform = 'translate(-50%,-50%) scale(1)'; }); setTimeout(() => { b.style.opacity = 0; }, 1300); setTimeout(() => b.remove(), 1800); }
  function cam(dt, T) { const g = B.run; if (!g || !g.three || !T || !T.on || !T.scene) return null;
    if (!B.g3 || B.g3.scene !== T.scene) B.g3 = g3build(T); const q = B.g3; (T.bwPins || []).forEach(n => n.hidden = true);
    g.pins.forEach((p, i) => { const n = q.pins[i]; n.yaw.hidden = !!p.gone; if (p.gone) return; n.yaw.pos = [X3(p.x), SY + (p.down ? 0.13 : 0), Z3(p.y)];
      if (p.down) { n.yaw.rot = [0, -(p.a || 0), 0]; n.lay.rot = [0, 0, Math.PI / 2]; n.lay.pos = [-0.4, 0, 0]; } else { n.yaw.rot = [0, 0, 0]; n.lay.rot = [0, 0, 0]; n.lay.pos = [0, 0, 0]; } });
    const b = g.ball, bx = b ? b.x : g.bx, by = b ? b.y : FOUL + 30; q.ball.hidden = !!(b && b.y < PIT - 20); q.ball.pos = [X3(bx), SY + 0.26 - (b && b.gut ? 0.12 : 0), Z3(by)]; q.ball.rot = [b ? -b.rot : 0, 0, 0];
    { const show = !b && g.aim && !g.pl[g.turn].cpu; q.dots.forEach((d, i) => { if (!show) { d.pos = [0, -9, 0]; return; } const yy = FOUL + 30 - (i + 1) * 34, xx = g.bx + Math.sin(g.aim.ang) * (FOUL + 30 - yy); d.pos = [X3(xx), SY + 0.012, Z3(yy)]; }); }
    hud(g);
    // the camera stays behind the ball, slides down the lane with it, and stops short of the pins so you see them fall
    const want = b ? Math.max(0.8, Z3(by) + 4.2) : 8.6; q.cz += (want - q.cz) * Math.min(1, dt * (b ? 3 : 2));
    const tu = document.getElementById('thUI'); if (tu && tu.style.display !== 'none') tu.style.display = 'none'; // the room's chat and buttons step aside while you bowl
    return { pos: [LX + (b ? (X3(bx) - LX) * 0.25 : (X3(g.bx) - LX) * 0.35), 2.3 - (8.6 - q.cz) * 0.06, q.cz], at: [LX, -0.2, -7.4], fov: 46 }; }
  root.BOWL = { attach(a) { A = a; }, play, stop, cam, _B: B, _frames: frames, _total: total, _where: where, _paint: paint };
})(window);
