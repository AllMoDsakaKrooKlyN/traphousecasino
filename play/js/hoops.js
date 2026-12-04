/* Hood Hoops: street basketball. The hoop is a milk crate nailed to a telephone pole. 1-on-1, 2-on-2 or 3-on-3,
   a few spots around the hood, and crackheads wander by while you play. */
(function (root) {
  'use strict';
  const TG = root.TABLEGAMES, BG = root.BOARDGAMES; if (!TG || !BG) return;
  const H = TG._h, A = () => H.A(), $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const SPOTS = {
    projects: { name: 'The Projects', sky: ['#2b3a55', '#a86a4a'], ground: '#5a5a5e', build: '#7a3e2e' },
    alley: { name: 'Back Alley', sky: ['#1a1f2b', '#3d4352'], ground: '#3e3a36', build: '#4a4a4a' },
    lot: { name: 'Corner Lot', sky: ['#3d6ea8', '#e8b37a'], ground: '#6b5a44', build: '#8a6a4a' },
    bridge: { name: 'Under the Bridge', sky: ['#22262e', '#575d68'], ground: '#4a4d52', build: '#3a3d44' } };
  const SAY = ['Ay lemme get a dollar…', 'Y’all got a cigarette?', 'I used to hoop, for real', 'Pass it to me, I’m open!', 'Anybody seen my cart?', 'I’ll hold that ball for ya', 'Shoot it!! SHOOT IT!'];
  const NAMES = ['Big Mike', 'Pooh', 'Lil Ray', 'Dre', 'Tank', 'Smoke', 'Juice', 'Peanut'];

  async function hoops(run, mode) {
    const hood = mode !== 'regular';
    const sz = await A().dialog('<h3>🏀 How many on a side?</h3>', [['1 on 1', 'btn'], ['2 on 2', 'btn'], ['3 on 3', 'btn green']]); H.alive(run);
    const per = [1, 2, 3][sz] || 3;
    const sp = await A().dialog('<h3>📍 Where you hooping?</h3>', Object.keys(SPOTS).map(k => [SPOTS[k].name, 'btn'])); H.alive(run);
    const SPOT = SPOTS[Object.keys(SPOTS)[sp] || 'projects'];
    const target = hood ? 11 : 21, BALL = Object.assign({ c: '#d35400', line: '#3a1a00' }, A().gear ? A().gear('g_ball') : {}), CRATE = Object.assign({ c: '#e53935' }, A().gear ? A().gear('g_crate') : {});
    BG.panel('<div style="position:relative;width:100%;height:100%"><canvas id="hpC" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
      '<div id="hpScore" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);background:rgba(0,0,0,.65);border-radius:10px;padding:4px 14px;font:800 16px system-ui"></div>' +
      // touch controls: left half = slide your thumb to move (no arrows), tap the man with the ball to steal, tap anywhere on the right half to shoot (or jump to block on defense)
      '<div id="hpTouch" style="position:absolute;inset:0;touch-action:none"></div>' +
      '<div id="hpHelp" style="position:absolute;z-index:6;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(0,0,0,.6);border-radius:10px;padding:5px 12px;font:700 13px system-ui;pointer-events:none;white-space:nowrap;transition:opacity .6s">👈 Slide your thumb on the left to move · tap the man with the ball to steal · tap the right side to shoot 👉</div>' +
      '<button class="bb g" id="hpPass" style="position:absolute;left:10px;top:8px">↪ Pass</button>' +
      '<button class="bb g" id="hpQuit" style="position:absolute;right:10px;top:8px">Get up</button></div>');
    const cv = $('hpC'), x = cv.getContext('2d'); let W = 0, Ht = 0;
    const fit = () => { const r = cv.getBoundingClientRect(); W = cv.width = r.width * 2; Ht = cv.height = r.height * 2; }; fit();
    // bird's-eye half court: the crate hoop on the right, the 3-point arc, the lane and the foul line all show
    const CX0 = () => W * 0.03, CX1 = () => W * 0.97, CY0 = () => Ht * 0.12, CY1 = () => Ht * 0.97, CYM = () => (CY0() + CY1()) / 2, CH = () => CY1() - CY0();
    const HX = () => CX1() - CH() * 0.1, HY = CYM, ARC = () => CH() * 0.42, KEYL = () => CH() * 0.36, KEYW = () => CH() * 0.3, U = () => CH();
    const HOOP = () => ({ x: HX(), y: HY() });
    const clampP = p => { p.x = Math.max(CX0() + U() * 0.03, Math.min(HX() - U() * 0.02, p.x)); p.y = Math.max(CY0() + U() * 0.03, Math.min(CY1() - U() * 0.03, p.y)); };
    // players: team 0 = you (+ teammates), team 1 = them
    const P = []; for (let t = 0; t < 2; t++) for (let k = 0; k < per; k++) P.push({ t, k, you: t === 0 && k === 0, x: 0, y: 0, vx: 0, vy: 0, jy: 0, jv: 0, name: t === 0 && k === 0 ? 'You' : pick(NAMES), skin: pick(['#8d5524', '#6b3e1f', '#a0662f', '#4a2a14', '#c68642']) });
    const score = [0, 0]; let ball = { held: P[0], x: 0, y: 0, h: 0, fly: null }, cleared = true, offense = 0, msg = '', msgT = 0, quit = false, over = false, lastT = performance.now(), shotClock = 0;
    const walkers = []; let walkT = 2;
    // the trash lands somewhere different every game
    const TRASH = []; for (let i = 0, n = 8 + rnd(10); i < n; i++) TRASH.push({ fx: Math.random(), fy: Math.random(), k: rnd(4), r: Math.random() * 6.28 });
    const say = (t, s) => { msg = t; msgT = s || 1.8; };
    let joy = [0, 0], joyId = null, joyX0 = 0, joyY0 = 0, joyCur = null; setTimeout(() => { const h = $('hpHelp'); if (h) h.style.opacity = 0; }, 7000);
    $('hpHelp').textContent = '👈 Slide your thumb on the left to move · tap the right side: SHOOT with the ball, STEAL without it 👉';
    $('hpQuit').onclick = () => { quit = true; };
    const you = P[0], mates = t => P.filter(p => p.t === t), foes = t => P.filter(p => p.t !== t);
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), dHoop = p => dist(p, HOOP());
    const outside = p => dHoop(p) > ARC() || (Math.abs(p.y - HY()) > ARC() * 0.92 && p.x > HX() - ARC() * 0.2); // past the arc (or out in the corners)
    function shoot(p) { if (ball.held !== p) return; const d = dHoop(p), far = outside(p), def = foes(p.t).some(o => dist(o, p) < U() * 0.1);
      let chance = d < U() * 0.16 ? 0.62 : !far ? 0.47 : 0.33; if (def) chance -= 0.17; if (!p.you) chance += ({ easy: -0.1, normal: 0, hard: 0.05, expert: 0.1 }[A().difficulty ? A().difficulty() : 'normal'] || 0);
      const pts = hood ? (far ? 2 : 1) : (far ? 3 : 2), make = Math.random() < chance;
      ball.held = null; ball.fly = { t: 0, dur: 0.8 + d / U() * 0.7, x0: p.x, y0: p.y, make, pts, by: p, ok: cleared, miss: [(Math.random() - 0.5) * U() * 0.12, (Math.random() - 0.5) * U() * 0.12] };
      p.jv = 1; A().sfx('card'); shotClock = 0; }
    function pass(p) { if (ball.held !== p) return; const M = mates(p.t).filter(m => m !== p); if (!M.length) return; const to = M.sort((a, b) => dHoop(a) - dHoop(b))[0];
      const lane = o => { const vx = to.x - p.x, vy = to.y - p.y, L = vx * vx + vy * vy || 1, k = Math.max(0, Math.min(1, ((o.x - p.x) * vx + (o.y - p.y) * vy) / L)); return Math.hypot(p.x + vx * k - o.x, p.y + vy * k - o.y); };
      const o = foes(p.t).find(o => lane(o) < U() * 0.06); if (o && Math.random() < 0.35) { give(o, 'Picked off! 😤'); return; }
      ball.held = to; A().sfx('click'); }
    function give(p, t) { const turnover = p.t !== offense; ball.held = p; ball.fly = null; if (turnover) { offense = p.t; cleared = !hood; if (hood) say((t ? t + ' ' : '') + (p.t === 0 ? 'Take it back past the arc! ⬅️' : 'They gotta take it back')); else if (t) say(t); } }
    function steal(p) { const h = ball.held; if (!h || h.t === p.t || dist(h, p) > U() * 0.1) { if (p.you) say(h && h.t === p.t ? 'Your team got it' : 'Too far to steal'); return; } if (Math.random() < (p.you ? 0.33 : 0.12)) give(p, p.you ? 'You picked his pocket! 🔥' : 'They stole it 😤'); else if (p.you) say('Nah, he held on'); }
    $('hpPass').onclick = () => pass(you);
    { const T = $('hpTouch'), R0 = () => Math.max(36, T.getBoundingClientRect().width * 0.07);
      T.onpointerdown = e => { e.preventDefault(); const r = T.getBoundingClientRect();
        if (e.clientX - r.left < r.width / 2) { if (joyId === null) { joyId = e.pointerId; joyX0 = e.clientX; joyY0 = e.clientY; joyCur = [e.clientX - r.left, e.clientY - r.top, e.clientX - r.left, e.clientY - r.top]; try { T.setPointerCapture(e.pointerId); } catch (x) {} } return; }
        // the right side is one button: shoot when you have the ball, steal when you don't (or jump to block a shot going up)
        if (ball.held === you) shoot(you);
        else if (ball.fly && ball.fly.t < ball.fly.dur * 0.25 && ball.fly.by.t !== you.t) { if (!you.jy) you.jv = 1; }
        else steal(you); };
      T.onpointermove = e => { if (e.pointerId !== joyId) return; const dx = e.clientX - joyX0, dy = e.clientY - joyY0, L = Math.hypot(dx, dy), m = Math.min(1, L / R0()); joy = L < R0() * 0.12 ? [0, 0] : [dx / L * m, dy / L * m];
        const r = T.getBoundingClientRect(); joyCur[2] = e.clientX - r.left; joyCur[3] = e.clientY - r.top; };
      T.onpointerup = T.onpointercancel = e => { if (e.pointerId === joyId) { joyId = null; joy = [0, 0]; joyCur = null; } }; }
    function checkBall(t) { offense = t; cleared = true; ball.fly = null; const h = mates(t)[0]; ball.held = h;
      P.forEach(p => { const a = Math.PI + (p.k - (per - 1) / 2) * 0.6, off = p.t === t; const r = off ? ARC() + U() * (p === h ? 0.12 : 0.06) : ARC() * 0.75; p.x = HX() + Math.cos(a) * r; p.y = HY() + Math.sin(a) * r; clampP(p); }); }
    function ai(p, dt) {
      if (p.you) return; let g = { x: p.x, y: p.y };
      const h = ball.held, H0 = HOOP();
      if (h === p) { // got the ball
        shotClock += dt;
        if (!cleared) { const a = Math.atan2(p.y - H0.y, p.x - H0.x); g = { x: H0.x + Math.cos(a) * (ARC() + U() * 0.1), y: H0.y + Math.sin(a) * (ARC() + U() * 0.1) }; if (outside(p) && dHoop(p) > ARC() + U() * 0.03) cleared = true; }
        else { if (!p.spot) { const a = Math.PI + (Math.random() - 0.5) * 2.4, r = U() * (0.08 + Math.random() * 0.42); p.spot = { x: H0.x + Math.cos(a) * r, y: H0.y + Math.sin(a) * r }; } g = p.spot;
          if (dist(p, g) < U() * 0.04 && (shotClock > 0.8 || Math.random() < dt * 0.9)) { if (Math.random() < 0.22 && mates(p.t).length > 1) pass(p); else shoot(p); p.spot = null; } }
      } else if (h && h.t === p.t) { const a = Math.PI + (p.k - 1) * 0.9; g = { x: H0.x + Math.cos(a) * ARC() * 0.8, y: H0.y + Math.sin(a) * ARC() * 0.8 }; } // spread out
      else if (h) { const mark = foes(p.t)[p.k] || h; g = { x: mark.x + (H0.x - mark.x) * 0.18, y: mark.y + (H0.y - mark.y) * 0.18 }; if (mark === h && dist(p, h) < U() * 0.1 && Math.random() < dt * 0.6) steal(p); }
      else if (ball.fly) g = { x: H0.x - U() * 0.12, y: H0.y + (p.k - 1) * U() * 0.1 }; else g = { x: ball.x, y: ball.y };
      const sp = U() * 0.55, dx = g.x - p.x, dy = g.y - p.y, L = Math.hypot(dx, dy) || 1, v = Math.min(sp, L * 3); p.vx = dx / L * v; p.vy = dy / L * v;
    }
    function step(dt) {
      if (msgT > 0) msgT -= dt;
      you.vx = joy[0] * U() * 0.6; you.vy = joy[1] * U() * 0.6;
      if (ball.held === you && !cleared && outside(you) && dHoop(you) > ARC() + U() * 0.03) { cleared = true; say('Cleared ✔️'); }
      P.forEach(p => { ai(p, dt); p.x += p.vx * dt; p.y += p.vy * dt; clampP(p); if (p.jv || p.jy) { p.jy += p.jv * dt * 2.2; p.jv -= 6 * dt; if (p.jy <= 0) { p.jy = 0; p.jv = 0; } } });
      if (ball.held) { const b = Math.abs(Math.sin(performance.now() / 160)); ball.x = ball.held.x + U() * 0.035; ball.y = ball.held.y + U() * 0.01; ball.h = b * 0.15 + ball.held.jy; }
      else if (ball.fly) { const f = ball.fly; f.t += dt; const k = Math.min(1, f.t / f.dur), tx = HX() + (f.make ? 0 : f.miss[0] * (k > 0.8 ? 1 : 0)), ty = HY() + (f.make ? 0 : f.miss[1] * (k > 0.8 ? 1 : 0));
        ball.x = f.x0 + (tx - f.x0) * k; ball.y = f.y0 + (ty - f.y0) * k; ball.h = 0.4 + Math.sin(k * Math.PI) * 1.4;
        // a defender who jumped right on him can block it early
        if (k > 0.1 && k < 0.3 && !f.blk) { const d = foes(f.by.t).find(o => o.jy > 0.12 && dist(o, f.by) < U() * 0.1); if (d) { f.blk = 1; if (Math.random() < 0.45) { say('🚫 BLOCKED by ' + d.name + '!'); A().sfx('slap'); ball.fly = null; give(d); return; } } }
        if (!f.blkAi && k < 0.2) { f.blkAi = 1; const d = foes(f.by.t).find(o => !o.you && dist(o, f.by) < U() * 0.08); if (d && Math.random() < 0.5) d.jv = 1; }
        if (k >= 1) { ball.fly = null;
          if (f.make) { if (!f.ok) { say('Didn’t take it back! No bucket 🙅'); give(foes(f.by.t)[0]); return; }
            score[f.by.t] += f.pts; A().sfx(f.by.t === 0 ? 'win' : 'no'); say((f.by.you ? 'Cash! ' : f.by.name + ' scores. ') + '+' + f.pts + (f.pts === (hood ? 2 : 3) ? ' from deep 🔥' : ''));
            if (score[f.by.t] >= target) { over = true; return; }
            checkBall(hood ? f.by.t : 1 - f.by.t); if (hood) say((f.by.t === 0 ? 'Make it, take it. Your ball.' : 'Make it, take it. Their ball.'), 1.6); }
          else { // rebound: closest player, a little luck
            const all = P.slice().sort((a, b) => dHoop(a) - dHoop(b)); const r = Math.random() < 0.65 ? all[0] : pick(all); say('Off the crate… ' + (r.t === 0 ? (r.you ? 'your board' : 'your team’s board') : 'their board')); A().sfx('chip'); give(r); } } }
      // crackheads walking by along the top, off the court
      walkT -= dt; if (walkT <= 0) { walkT = 6 + Math.random() * 10; const dir = Math.random() < 0.5 ? 1 : -1; walkers.push({ x: dir > 0 ? -60 : W + 60, dir, sp: W * (0.03 + Math.random() * 0.04), cart: Math.random() < 0.5, said: 0, t: 0 }); }
      walkers.forEach(w => { w.t += dt; w.x += w.dir * w.sp * dt; if (!w.said && w.x > W * 0.3 && w.x < W * 0.7) { w.said = 1; w.line = pick(SAY); w.lt = 3; } if (w.lt) w.lt -= dt; });
      for (let i = walkers.length - 1; i >= 0; i--) if (walkers[i].x < -100 || walkers[i].x > W + 100) walkers.splice(i, 1);
    }
    // a player from above: shoulders, arms, head (with hair), jersey letter; jumping makes him look bigger
    function person(px, py, col, skin, name, crack, jy, face) {
      const s = U() / 400 * (1 + (jy || 0) * 0.5);
      x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(px + (jy || 0) * 10, py + 6 * s + (jy || 0) * 10, 18 * s, 9 * s, 0, 0, 7); x.fill();
      x.save(); x.translate(px, py); x.rotate(face || 0);
      x.fillStyle = skin; x.beginPath(); x.ellipse(4 * s, -19 * s, 7 * s, 4.5 * s, 0, 0, 7); x.ellipse(4 * s, 19 * s, 7 * s, 4.5 * s, 0, 0, 7); x.fill(); // hands out front
      x.fillStyle = crack ? '#9c9478' : col; x.beginPath(); x.ellipse(0, 0, 10 * s, 19 * s, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 1.5 * s; x.stroke();
      x.fillStyle = skin; x.beginPath(); x.arc(0, 0, 8.5 * s, 0, 7); x.fill(); x.fillStyle = crack ? '#3b3127' : '#141414'; x.beginPath(); x.arc(-1.5 * s, 0, 7 * s, Math.PI * 0.55, Math.PI * 1.45); x.fill();
      x.restore();
      if (!crack && name) { x.fillStyle = '#fff'; x.font = 'bold ' + 11 * s + 'px system-ui'; x.textAlign = 'center'; x.fillText(String(name).slice(0, 1), px, py - 22 * s); }
    }
    function draw() {
      const s = U() / 400, H0 = HOOP();
      x.fillStyle = SPOT.ground; x.fillRect(0, 0, W, Ht);
      x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 60; i++) x.fillRect((i * 173) % W, (i * 97) % Ht, 3 * s, 3 * s);
      // the sidewalk and the buildings' edge along the top
      x.fillStyle = SPOT.build; x.fillRect(0, 0, W, CY0() - U() * 0.05); x.fillStyle = '#8a8c90'; x.fillRect(0, CY0() - U() * 0.05, W, U() * 0.04);
      // the court: lighter asphalt, faded white lines
      x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(CX0(), CY0(), CX1() - CX0(), CH());
      x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 4 * s; x.strokeRect(CX0(), CY0(), CX1() - CX0(), CH());
      // the 3-point arc with straight corner lines
      const ca = Math.asin(Math.min(0.99, (CH() / 2 - U() * 0.06) / ARC())), cxp = H0.x - Math.cos(ca) * ARC();
      x.beginPath(); x.moveTo(CX1(), H0.y - Math.sin(ca) * ARC()); x.lineTo(cxp, H0.y - Math.sin(ca) * ARC()); x.arc(H0.x, H0.y, ARC(), Math.PI + ca, Math.PI - ca, true); x.lineTo(CX1(), H0.y + Math.sin(ca) * ARC()); x.stroke();
      // the lane (painted), the foul line and its circle
      x.fillStyle = 'rgba(198,40,40,.28)'; x.fillRect(CX1() - KEYL(), H0.y - KEYW() / 2, KEYL(), KEYW()); x.strokeRect(CX1() - KEYL(), H0.y - KEYW() / 2, KEYL(), KEYW());
      x.beginPath(); x.arc(CX1() - KEYL(), H0.y, KEYW() / 2, Math.PI / 2, Math.PI * 1.5); x.stroke(); x.setLineDash([10 * s, 8 * s]); x.beginPath(); x.arc(CX1() - KEYL(), H0.y, KEYW() / 2, -Math.PI / 2, Math.PI / 2); x.stroke(); x.setLineDash([]);
      x.beginPath(); x.arc(CX0(), H0.y, U() * 0.12, -Math.PI / 2, Math.PI / 2); x.stroke(); // half-court circle
      x.fillStyle = 'rgba(255,255,255,.7)'; x.font = 'bold ' + 12 * s + 'px system-ui'; x.textAlign = 'center';
      x.fillText(hood ? '2s from out here' : '3-point line', H0.x - ARC() - U() * 0.14, CY1() - U() * 0.1); x.fillText('foul line', CX1() - KEYL() - U() * 0.05, H0.y - KEYW() / 2 - 6 * s); if (hood) x.fillText('take it back past the arc', H0.x - ARC() - U() * 0.14, CY1() - U() * 0.06);
      // trash on the court
      TRASH.forEach(t => { const tx = CX0() + t.fx * (CX1() - CX0()), ty = CY0() + t.fy * CH(); x.save(); x.translate(tx, ty); x.rotate(t.r);
        if (t.k === 0) { x.fillStyle = '#6b3a12'; x.fillRect(-12 * s, -4 * s, 24 * s, 8 * s); x.fillRect(12 * s, -2 * s, 8 * s, 4 * s); x.fillStyle = '#e8d9a8'; x.fillRect(-4 * s, -4 * s, 7 * s, 8 * s); }
        else if (t.k === 1) { x.fillStyle = '#c62828'; x.fillRect(-5 * s, -3 * s, 10 * s, 6 * s); }
        else { x.fillStyle = t.k === 2 ? 'rgba(220,235,245,.75)' : 'rgba(63,125,58,.8)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(8 * s, 3 * s); x.lineTo(3 * s, 7 * s); x.fill(); } x.restore(); });
      // the telephone pole behind the baseline, the board nailed on and the crate (from above)
      x.fillStyle = '#5b3a1e'; x.beginPath(); x.arc(CX1() + U() * 0.0, H0.y, 12 * s, 0, 7); x.fill(); x.fillStyle = '#8a5a2a'; x.fillRect(H0.x + 14 * s, H0.y - 30 * s, 8 * s, 60 * s);
      if (CRATE.rim) { x.strokeStyle = CRATE.c; x.lineWidth = 5 * s; x.beginPath(); x.arc(H0.x, H0.y, 15 * s, 0, 7); x.stroke(); }
      else { x.fillStyle = CRATE.c; x.fillRect(H0.x - 15 * s, H0.y - 15 * s, 30 * s, 30 * s); x.fillStyle = '#111'; x.fillRect(H0.x - 10 * s, H0.y - 10 * s, 20 * s, 20 * s); x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 2 * s; for (let i = -1; i <= 1; i++) { x.beginPath(); x.moveTo(H0.x + i * 7 * s, H0.y - 15 * s); x.lineTo(H0.x + i * 7 * s, H0.y + 15 * s); x.stroke(); } }
      // walkers on the sidewalk
      walkers.forEach(w => { const wy = CY0() - U() * 0.03; person(w.x, wy, '#555', '#6b4a2a', '', true, 0, w.dir > 0 ? 0 : Math.PI); if (w.cart) { x.strokeStyle = '#aaa'; x.lineWidth = 2 * s; x.strokeRect(w.x + w.dir * 30 * s - 12 * s, wy - 10 * s, 24 * s, 20 * s); }
        if (w.lt > 0) { x.font = 'bold ' + 13 * s + 'px system-ui'; const tw = x.measureText(w.line).width; x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(w.x - tw / 2 - 6, wy + 22 * s, tw + 12, 22 * s); x.fillStyle = '#111'; x.textAlign = 'center'; x.fillText(w.line, w.x, wy + 38 * s); } });
      // players (facing the ball), the ball with its shadow
      P.forEach(p => { const face = Math.atan2(ball.y - p.y, ball.x - p.x); person(p.x, p.y, p.t === 0 ? '#c62828' : '#1565c0', p.skin, p.you ? 'Y' : p.name, false, p.jy, face); if (p.you) { x.strokeStyle = '#ffd35a'; x.lineWidth = 3 * s; x.beginPath(); x.arc(p.x, p.y, 24 * s, 0, 7); x.stroke(); } });
      const br = 8 * s * (1 + ball.h * 0.45); x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(ball.x + ball.h * 14 * s, ball.y + ball.h * 14 * s, 8 * s, 5 * s, 0, 0, 7); x.fill();
      x.fillStyle = BALL.c; x.beginPath(); x.arc(ball.x, ball.y, br, 0, 7); x.fill(); x.strokeStyle = BALL.line; x.lineWidth = 1.6 * s; x.beginPath(); x.arc(ball.x, ball.y, br, 0, 7); x.moveTo(ball.x - br, ball.y); x.lineTo(ball.x + br, ball.y); x.moveTo(ball.x, ball.y - br); x.lineTo(ball.x, ball.y + br); x.stroke();
      if (BALL.flat) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(ball.x - br, ball.y + br * 0.4, br * 2, br * 0.6); }
      if (joyCur) { const k = cv.width / cv.getBoundingClientRect().width, R = 46; x.globalAlpha = 0.35; x.fillStyle = '#fff'; x.beginPath(); x.arc(joyCur[0] * k, joyCur[1] * k, R * k, 0, 7); x.fill(); x.globalAlpha = 0.7; const dx = joyCur[2] - joyCur[0], dy = joyCur[3] - joyCur[1], L = Math.hypot(dx, dy) || 1, m = Math.min(L, R); x.beginPath(); x.arc((joyCur[0] + dx / L * m) * k, (joyCur[1] + dy / L * m) * k, 22 * k, 0, 7); x.fill(); x.globalAlpha = 1; }
      // the right-side button label: SHOOT or STEAL
      { const lbl = ball.held === you ? '🏀 SHOOT' : ball.held && ball.held.t !== you.t ? '✋ STEAL' : ball.fly && ball.fly.by.t !== you.t ? '⬆️ BLOCK' : ''; if (lbl) { x.globalAlpha = 0.3; x.fillStyle = '#000'; x.beginPath(); x.arc(W * 0.93, Ht * 0.86, 38 * s, 0, 7); x.fill(); x.globalAlpha = 0.85; x.fillStyle = '#fff'; x.font = 'bold ' + 12 * s + 'px system-ui'; x.textAlign = 'center'; x.fillText(lbl, W * 0.93, Ht * 0.86 + 4 * s); x.globalAlpha = 1; } }
      if (msgT > 0) { x.font = 'bold ' + 20 * s + 'px system-ui'; x.textAlign = 'center'; x.fillStyle = 'rgba(0,0,0,.6)'; const tw = x.measureText(msg).width; x.fillRect(W / 2 - tw / 2 - 12, Ht * 0.14, tw + 24, 34 * s); x.fillStyle = '#ffd35a'; x.fillText(msg, W / 2, Ht * 0.14 + 24 * s); }
      $('hpScore').innerHTML = '🔴 You ' + score[0] + ' – ' + score[1] + ' Them 🔵 <span style="opacity:.7;font-size:12px">· to ' + target + ' · ' + esc(SPOT.name) + ' · ' + per + 'v' + per + (hood ? ' · hood rules' : '') + '</span>';
      $('hpPass').style.display = ball.held === you && per > 1 ? '' : 'none';
    }
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    say(hood ? 'Street rules: 1s and 2s, make it take it, game to 11' : 'Regular: 2s and 3s, game to 21', 2.5);
    checkBall(0);
    await new Promise(res => { const loop = t => { try { H.alive(run); } catch (e) { res(); return; } if (quit || over) { res(); return; } const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t; step(dt); draw(); requestAnimationFrame(loop); }; requestAnimationFrame(loop); });
    BG.closePanel(); H.alive(run); if (quit) return false;
    const win = score[0] > score[1];
    return H.endDialog(win ? '🏆 You ran the court ' + score[0] + '–' + score[1] + '!' : 'They got you ' + score[1] + '–' + score[0] + '. Run it back?', win ? 300 : 0, run, !win);
  }
  TG.GAMES.push({ id: 'hoops', cat: 'sports', name: 'Hood Hoops', icon: '🏀', run: hoops,
    rules: { hood: 'Street ball: 1s and 2s (2 from behind the line), game to 11. Make it, take it: whoever scores keeps the ball. After a steal or a rebound you have to take it back past the take-back line before you can score.', regular: 'Regular: 2s and 3s, game to 21, the ball changes sides after every bucket, no take-back.' },
    how: 'Bird’s-eye view of the court. Slide your thumb on the left side to move anywhere. Tap the right side: with the ball it shoots, without it it steals (get right on the man with the ball), and right when they shoot it jumps to block. Pass is top left. The hoop is a milk crate nailed to a telephone pole. Pick 1-on-1, 2-on-2 or 3-on-3 and where you’re playing.' });
})(window);
