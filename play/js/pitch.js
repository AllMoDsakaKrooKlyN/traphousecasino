/* Pitchin' Quarters: the old street game. Everybody pitches a coin at the wall, closest takes the pot.
   Hood rules: you gotta bank it off the wall, a leaner pays double, a stander takes the whole pot,
   and landing on top of somebody's coin takes the round. Also "Flip": odd man out / match or don't. */
(function (root) {
  'use strict';
  const TG = root.TABLEGAMES, BG = root.BOARDGAMES; if (!TG || !BG) return;
  const H = TG._h, A = () => H.A(), $ = id => document.getElementById(id), rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const NAMES = ['Big Mike', 'Pooh', 'Lil Ray', 'Dre', 'Tank', 'Smoke', 'Juice', 'Peanut', 'Unc', 'Boo'];
  const COLS = ['#ffd35a', '#7fd6ff', '#ff9aa8', '#9be38f'];
  const SAY = ['Lemme hold a quarter…', 'I used to be the best at this', 'Y’all pitchin’ for real money?', 'Ay that’s my spot', 'Pitch it soft, soft!', 'Somebody got a cigarette?'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = c => '🪙' + Math.round(c * 25).toLocaleString();
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const noiseFor = () => ({ easy: 0.1, normal: 0.065, hard: 0.045, expert: 0.03 }[A().difficulty ? A().difficulty() : 'normal'] || 0.065);

  async function game(run, mode) {
    const hood = mode !== 'regular';
    const kind = await A().dialog('<h3>🪙 What we playing?</h3><p class="sub">Pitch: closest to the wall takes it. Flip: ' + (hood ? 'odd man out takes the pot.' : 'call match or don’t match.') + '</p>', [['🧱 Pitch to the wall', 'btn green'], ['🪙 Flip', 'btn']]); H.alive(run);
    return kind === 1 ? flip(run, hood) : pitch(run, hood);
  }

  /* ---------------- shared scene ---------------- */
  function scene(id) {
    BG.panel('<div style="position:relative;width:100%;height:100%;touch-action:none"><canvas id="' + id + '" style="position:absolute;inset:0;width:100%;height:100%"></canvas>' +
      '<div id="pqTop" style="position:absolute;left:50%;top:6px;transform:translateX(-50%);background:rgba(0,0,0,.65);border-radius:10px;padding:4px 14px;font:800 15px system-ui;white-space:nowrap"></div>' +
      '<div id="pqBtns" style="position:absolute;left:0;right:0;bottom:10px;display:flex;gap:8px;justify-content:center"></div>' +
      '<button class="bb g" id="pqQuit" style="position:absolute;right:10px;top:8px">Get up</button></div>');
    const cv = $(id), x = cv.getContext('2d'), o = { cv, x, W: 0, Ht: 0, s: 1, quit: false, walker: null, wT: 4 };
    const fit = () => { const r = cv.getBoundingClientRect(); o.W = cv.width = Math.max(200, r.width * 2); o.Ht = cv.height = Math.max(200, r.height * 2); o.s = Math.min(o.W, o.Ht) / 420; }; fit();
    $('pqQuit').onclick = () => { o.quit = true; };
    o.WALL = () => o.Ht * 0.3; o.LINE = () => o.Ht * 0.9;
    o.yOf = d => o.LINE() - (o.LINE() - o.WALL()) * d; o.sc = d => 1 - 0.42 * Math.min(1.05, Math.max(0, d)); o.xOf = (lat, d) => o.W / 2 + lat * o.W * 0.4 * o.sc(d);
    const tags = ['TRAP', 'RIP LIL MAN', 'EAST SIDE', '4EVA', 'NO LOITERING', 'BLOCK BOYZ'];
    o.bg = (t, dt) => {
      const { x, W, Ht, s } = o, wb = o.WALL();
      // brick wall
      x.fillStyle = '#7b3a2a'; x.fillRect(0, 0, W, wb);
      x.strokeStyle = 'rgba(30,10,5,.55)'; x.lineWidth = 2 * s; const bh = 16 * s, bw = 40 * s;
      for (let r = 0, y = 0; y < wb; r++, y += bh) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); for (let c = (r % 2) * bw / 2; c < W; c += bw) { x.beginPath(); x.moveTo(c, y); x.lineTo(c, y + bh); x.stroke(); } }
      for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.08 + (i % 3) * 0.05) + ')'; x.fillRect((i * 173 % 97) / 97 * W, (i * 61 % 43) / 43 * wb * 0.8, 50 * s, 26 * s); }
      x.save(); x.font = '900 ' + 30 * s + 'px Impact, system-ui'; x.textAlign = 'center';
      tags.forEach((g, i) => { x.save(); x.translate(W * (0.14 + i * 0.16), wb * (0.3 + (i % 3) * 0.2)); x.rotate(-0.12 + (i % 3) * 0.08); x.fillStyle = ['#38e', '#e33', '#fd3', '#3c6', '#c4f', '#f80'][i]; x.globalAlpha = 0.75; x.fillText(g, 0, 0); x.restore(); });
      x.restore();
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, wb - 6 * s, W, 6 * s);
      // sidewalk (perspective)
      const g = x.createLinearGradient(0, wb, 0, Ht); g.addColorStop(0, '#6d6a66'); g.addColorStop(1, '#8a8681'); x.fillStyle = g; x.fillRect(0, wb, W, Ht - wb);
      x.strokeStyle = 'rgba(40,38,36,.55)'; x.lineWidth = 2 * s;
      for (let d = 0.25; d < 1; d += 0.25) { x.beginPath(); x.moveTo(0, o.yOf(d)); x.lineTo(W, o.yOf(d)); x.stroke(); }
      for (let l = -1; l <= 1; l += 0.5) { x.beginPath(); x.moveTo(o.xOf(l * 1.3, 0), o.LINE()); x.lineTo(o.xOf(l * 1.3, 1), wb); x.stroke(); }
      x.beginPath(); x.moveTo(W * 0.2, Ht * 0.5); x.lineTo(W * 0.26, Ht * 0.56); x.lineTo(W * 0.24, Ht * 0.63); x.moveTo(W * 0.74, Ht * 0.7); x.lineTo(W * 0.8, Ht * 0.66); x.lineTo(W * 0.86, Ht * 0.72); x.stroke();
      // gum + stains
      for (let i = 0; i < 14; i++) { x.fillStyle = i % 4 ? 'rgba(30,28,26,.35)' : 'rgba(90,60,40,.35)'; x.beginPath(); x.ellipse((i * 211 % 101) / 101 * W, wb + (i * 37 % 29) / 29 * (Ht - wb), (5 + i % 3 * 6) * s, (3 + i % 2 * 3) * s, 0, 0, 7); x.fill(); }
      // trash: broken glass, a 40, butts, a chip bag
      for (let i = 0; i < 12; i++) { const tx = (i * 137 % 97) / 97 * W, ty = wb + 20 * s + (i * 53 % 17) / 17 * (Ht - wb - 40 * s); if (Math.abs(tx - W / 2) < W * 0.22 && ty > wb + 30 * s && ty < o.LINE() - 10 * s) continue; x.fillStyle = i % 3 ? 'rgba(220,235,245,.7)' : 'rgba(63,125,58,.75)'; x.beginPath(); x.moveTo(tx, ty); x.lineTo(tx + 8 * s, ty + 3 * s); x.lineTo(tx + 3 * s, ty + 7 * s); x.fill(); }
      x.save(); x.translate(W * 0.08, Ht * 0.8); x.rotate(1.3); x.fillStyle = '#6b3a12'; x.fillRect(-6 * s, -22 * s, 12 * s, 30 * s); x.fillRect(-3 * s, -33 * s, 6 * s, 12 * s); x.fillStyle = '#e8d9a8'; x.fillRect(-6 * s, -12 * s, 12 * s, 9 * s); x.restore();
      x.save(); x.translate(W * 0.93, Ht * 0.55); x.rotate(-0.5); x.fillStyle = '#c62828'; x.fillRect(-12 * s, -8 * s, 24 * s, 16 * s); x.fillStyle = '#fdd835'; x.fillRect(-8 * s, -3 * s, 16 * s, 5 * s); x.restore();
      for (let i = 0; i < 6; i++) { x.fillStyle = '#eee'; x.fillRect(W * (0.6 + i * 0.05), Ht * (0.93 - (i % 2) * 0.02), 9 * s, 3 * s); x.fillStyle = '#d98b2b'; x.fillRect(W * (0.6 + i * 0.05) + 9 * s, Ht * (0.93 - (i % 2) * 0.02), 3 * s, 3 * s); }
      // a crackhead wanders by now and then
      o.wT -= dt; if (!o.walker && o.wT <= 0) o.walker = { x: Math.random() < 0.5 ? -40 * s : W + 40 * s, d: 0, say: pick(SAY), t: 0 };
      const w = o.walker; if (w) { w.d = w.d || (w.x < 0 ? 1 : -1); w.x += w.d * 60 * s * dt; w.t += dt; const wy = Ht * 0.97, bob = Math.abs(Math.sin(w.t * 5)) * 4 * s;
        x.fillStyle = '#3b2a1e'; x.fillRect(w.x - 7 * s, wy - 52 * s - bob, 14 * s, 30 * s); x.fillStyle = '#5a4636'; x.beginPath(); x.arc(w.x, wy - 60 * s - bob, 9 * s, 0, 7); x.fill(); x.fillStyle = '#3a3a3a'; x.fillRect(w.x - 6 * s, wy - 22 * s - bob, 5 * s, 22 * s); x.fillRect(w.x + 1 * s, wy - 22 * s - bob, 5 * s, 22 * s);
        if (w.t > 1 && w.t < 5) { x.font = 'bold ' + 13 * s + 'px system-ui'; const tw = x.measureText(w.say).width; const bx = Math.min(W - tw - 16, Math.max(6, w.x - tw / 2)); x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(bx - 6, wy - 100 * s, tw + 12, 22 * s); x.fillStyle = '#222'; x.textAlign = 'left'; x.fillText(w.say, bx, wy - 84 * s); }
        if (w.x < -60 * s || w.x > W + 60 * s) { o.walker = null; o.wT = 9 + Math.random() * 10; } }
    };
    o.coin = (cx, cy, r, L, face, tilt, ring) => { // tilt: 0 flat on the ground (ellipse) .. 1 upright
      const { x, s } = o, ry = r * (0.38 + 0.62 * (tilt || 0)) * (face === undefined ? 1 : Math.abs(face) < 0.08 ? 0.08 : Math.abs(face));
      x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(cx + 2 * s, cy + 3 * s, r, Math.max(1, ry * 0.5), 0, 0, 7); x.fill();
      x.fillStyle = L.e; x.beginPath(); x.ellipse(cx, cy + 2 * s, r, Math.max(1, ry), 0, 0, 7); x.fill();
      x.fillStyle = L.c; x.beginPath(); x.ellipse(cx, cy, r, Math.max(1, ry), 0, 0, 7); x.fill();
      if (L.shine) { x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(cx - r * 0.35, cy - ry * 0.3, r * 0.25, Math.max(1, ry * 0.2), -0.4, 0, 7); x.fill(); }
      if (ry > r * 0.3) { x.fillStyle = L.e; x.font = '900 ' + Math.round(r * 0.8) + 'px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(cx, cy); x.scale(1, ry / r); x.fillText(face !== undefined && face < 0 ? 'T' : face !== undefined ? 'H' : L.t, 0, 0); x.restore(); x.textBaseline = 'alphabetic'; }
      if (ring) { x.strokeStyle = ring; x.lineWidth = 3 * s; x.beginPath(); x.ellipse(cx, cy, r + 4 * s, Math.max(3, ry + 4 * s), 0, 0, 7); x.stroke(); }
    };
    o.say = (t, sec) => { o.msg = t; o.msgT = sec || 2; };
    o.msgDraw = dt => { if (!(o.msgT > 0)) return; o.msgT -= dt; const { x, W, Ht, s } = o; x.font = 'bold ' + 19 * s + 'px system-ui'; x.textAlign = 'center'; const tw = x.measureText(o.msg).width; x.fillStyle = 'rgba(0,0,0,.7)'; x.fillRect(W / 2 - tw / 2 - 12, Ht * 0.36, tw + 24, 32 * s); x.fillStyle = '#ffd35a'; x.fillText(o.msg, W / 2, Ht * 0.36 + 23 * s); };
    return o;
  }
  const loop = (run, o, frame) => new Promise(res => { let last = performance.now(); const f = t => { try { H.alive(run); } catch (e) { res(); return; } if (o.quit || o.done) { res(); return; } const dt = Math.min(0.05, (t - last) / 1000); last = t; frame(dt); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const wait = (o, ms) => new Promise(r => setTimeout(r, ms));

  /* ---------------- pitch to the wall ---------------- */
  async function pitch(run, hood) {
    const n = 1 + ((await A().dialog('<h3>🪙 How many pitching?</h3>', [['You + 1', 'btn'], ['You + 2', 'btn'], ['You + 3', 'btn green']])) + 1); H.alive(run);
    const L = Object.assign({ c: '#b5652b', e: '#6e3512', t: '1¢' }, A().gear ? A().gear('g_coin') : {});
    const P = [{ name: 'You', you: true, bank: 0 }]; const used = []; for (let i = 1; i < n; i++) { let nm; do nm = pick(NAMES); while (used.includes(nm)); used.push(nm); P.push({ name: nm, bank: 0 }); }
    P.forEach((p, i) => { p.col = COLS[i]; p.L = p.you ? L : pick([{ c: '#d4d8db', e: '#80878c', t: '25¢' }, { c: '#b5652b', e: '#6e3512', t: '1¢' }, { c: '#bfb9a8', e: '#6f6a5c', t: '5¢' }]); });
    const o = scene('pqC'), ROUNDS = 5; let round = 1, order = P.slice(), coins = [], fly = null, aim = null, turn = 0, stander = null, roundMsg = '', settled = true;
    const noise = noiseFor();
    const top = () => { $('pqTop').innerHTML = 'Round ' + round + '/' + ROUNDS + ' · ' + P.map(p => '<span style="color:' + p.col + '">' + esc(p.name) + ' ' + money(p.bank) + '</span>').join(' · ') + (hood ? ' · <span style="opacity:.7;font-size:12px">hood rules</span>' : ''); };
    const btns = h => { $('pqBtns').innerHTML = h || ''; };
    // aiming: drag up from the bottom of the screen and let go
    o.cv.onpointerdown = e => { if (!aim || !aim.ready) return; const r = o.cv.getBoundingClientRect(); aim.sx = (e.clientX - r.left) * 2; aim.sy = (e.clientY - r.top) * 2; aim.on = true; aim.p = 0; aim.lat = 0; o.cv.setPointerCapture(e.pointerId); };
    o.cv.onpointermove = e => { if (!aim || !aim.on) return; const r = o.cv.getBoundingClientRect(), mx = (e.clientX - r.left) * 2, my = (e.clientY - r.top) * 2; aim.p = Math.max(0, Math.min(1.25, (aim.sy - my) / (o.Ht * 0.55))); aim.lat = Math.max(-0.9, Math.min(0.9, (mx - aim.sx) / (o.W * 0.35))); };
    o.cv.onpointerup = o.cv.onpointercancel = () => { if (!aim || !aim.on) return; aim.on = false; if (aim.p < 0.08) return; aim.ready = false; aim.go(aim.p, aim.lat); };
    function throwCoin(p, pw, lat) { // where it lands, then what the wall does
      const land = pw + gauss() * 0.03, slide = 0.05 * pw + Math.random() * 0.02, lt = lat + gauss() * 0.05; let fin = land + slide, how = 'flat', hitWall = false;
      if (fin >= 1) { hitWall = true; const ex = fin - 1;
        if (hood && ex < 0.03 && Math.random() < 0.1) { how = 'stand'; fin = 1; }
        else if (hood && ex < 0.05 && Math.random() < 0.4) { how = 'lean'; fin = 0.995; }
        else fin = Math.max(0.35, 1 - ex * 0.75 - 0.012); }
      return { p, d: Math.max(0, fin), lat: Math.max(-1, Math.min(1, lt)), how, hitWall, land: Math.min(1, land), t: 0 };
    }
    function resolve() {
      const ok = coins.filter(c => hood ? c.hitWall : !c.hitWall);
      const st = ok.find(c => c.how === 'stand'); if (st) return { w: st, why: '🧍 STANDER! ' + st.p.name + ' takes the whole pot!', x: 'stand' };
      const top = ok.find(c => c.top); const lean = ok.find(c => c.how === 'lean');
      if (hood && top) return { w: top, why: '🔝 ' + top.p.name + ' landed on top! Topper takes it.', x: 'top' };
      if (!ok.length) return { w: null, why: hood ? 'Nobody banked it off the wall. Pot carries over!' : 'Everybody hit the wall. Pot carries over!' };
      const best = ok.slice().sort((a, b) => b.d - a.d)[0];
      if (hood && lean === best) return { w: best, why: '📐 LEANER! ' + best.p.name + ' gets double money!', x: 'lean' };
      return { w: best, why: '🏆 ' + best.p.name + ' is closest to the wall!' };
    }
    let pot = 0, bigWin = false;
    o.say(hood ? 'Hood rules: bank it off the wall. Leaner pays double, stander takes it all!' : 'Regular: don’t touch the wall. Closest wins.', 3.5);
    const frame = dt => {
      const { x, W, Ht, s } = o; x.clearRect(0, 0, W, Ht); o.bg(performance.now() / 1000, dt);
      x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4 * s; x.setLineDash([14 * s, 10 * s]); x.beginPath(); x.moveTo(W * 0.08, o.LINE()); x.lineTo(W * 0.92, o.LINE()); x.stroke(); x.setLineDash([]);
      if (!hood) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2 * s; x.beginPath(); x.moveTo(o.xOf(-1.2, 0.985), o.yOf(0.985)); x.lineTo(o.xOf(1.2, 0.985), o.yOf(0.985)); x.stroke(); }
      for (const c of coins) { const r = 22 * s * o.sc(c.d); const cx = o.xOf(c.lat, c.d), cy = o.yOf(c.d) - (c.how === 'stand' ? r : c.how === 'lean' ? r * 0.6 : 0) - (c.top ? 3 * s : 0);
        o.coin(cx, cy, r, c.p.L, undefined, c.how === 'stand' ? 1 : c.how === 'lean' ? 0.6 : 0, c.win ? '#fff' : c.p.col); }
      if (fly) { fly.t += dt / 0.85; const k = Math.min(1, fly.t), c = fly.c;
        let d, arc; if (k < 0.75) { const q = k / 0.75; d = c.land * q; arc = Math.sin(Math.PI * q) * 90 * s * (0.4 + c.land); }
        else { const q = (k - 0.75) / 0.25; arc = 0; d = c.hitWall ? (q < 0.5 ? c.land + (1 - c.land) * q * 2 : 1 + (c.d - 1) * (q - 0.5) * 2) : c.land + (c.d - c.land) * q; }
        const r = 22 * s * o.sc(d); o.coin(o.xOf(c.lat * k, d), o.yOf(d) - arc, r, c.p.L, k < 0.75 ? Math.cos(k * 40) : undefined, 0, c.p.col);
        if (k >= 1) { const done = fly.done; fly = null; done(); } }
      if (aim && aim.ready && aim.on) { const tgt = Math.min(1.1, aim.p * 1.03); x.strokeStyle = 'rgba(255,211,90,.9)'; x.lineWidth = 3 * s; x.setLineDash([8 * s, 8 * s]); x.beginPath(); x.moveTo(W / 2, o.LINE()); x.lineTo(o.xOf(aim.lat, Math.min(1, tgt)), o.yOf(Math.min(1, tgt))); x.stroke(); x.setLineDash([]);
        const bx = W - 34 * s, by = Ht * 0.45, bh2 = Ht * 0.4; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(bx, by, 18 * s, bh2); x.fillStyle = aim.p > 1.02 ? '#ff6b6b' : '#ffd35a'; const fh = bh2 * Math.min(1, aim.p / 1.25); x.fillRect(bx, by + bh2 - fh, 18 * s, fh); x.fillStyle = '#fff'; x.fillRect(bx - 4 * s, by + bh2 - bh2 / 1.25, 26 * s, 3 * s); }
      if (aim && aim.ready && !aim.on) { x.font = 'bold ' + 16 * s + 'px system-ui'; x.textAlign = 'center'; x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(W / 2 - 150 * s, Ht * 0.8, 300 * s, 28 * s); x.fillStyle = '#fff'; x.fillText('☝️ Drag up to pitch · harder = farther', W / 2, Ht * 0.8 + 20 * s); }
      o.msgDraw(dt);
    };
    const run2 = loop(run, o, frame);
    const throwAnim = c => new Promise(res => { fly = { c, t: 0, done: res }; A().sfx('card'); });
    (async () => {
      try {
        while (round <= ROUNDS && !o.quit) {
          top(); coins = []; pot += n; settled = false;
          for (const p of order) { if (o.quit) return; H.alive(run);
            let c; if (p.you) { o.say('Your pitch', 1.2); c = await new Promise(res => { aim = { ready: true, on: false, p: 0, lat: 0, go: (pw, lat) => res(throwCoin(p, pw, lat)) }; }); aim = null; }
            else { await wait(o, 700); const want = hood ? 1.0 + Math.random() * 0.02 : 0.93 - 0.01; c = throwCoin(p, want - 0.035 + gauss() * noise, (Math.random() - 0.5) * 0.5); }
            await throwAnim(c); if (o.quit) return;
            if (hood && !c.hitWall) o.say(p.name + ' came up short. That don’t count!', 1.6);
            else if (!hood && c.hitWall) o.say(p.name + ' hit the wall. Foul!', 1.6);
            else if (c.how === 'stand') o.say('🧍 IT’S STANDING UP!', 1.8); else if (c.how === 'lean') o.say('📐 Leaner!', 1.6);
            for (const q of coins) if (hood && c.how === 'flat' && Math.abs(q.d - c.d) < 0.022 && Math.abs(q.lat - c.lat) < 0.07 && c.hitWall === q.hitWall) { c.top = true; o.say('🔝 On top of ' + q.p.name + '’s!', 1.6); }
            coins.push(c); A().sfx(c.hitWall ? 'chip' : 'click'); await wait(o, 600); }
          const R = resolve(); if (R.w) R.w.win = true; o.say(R.why, 2.6);
          if (R.w) { const take = R.x === 'lean' ? pot * 2 : R.x === 'stand' ? pot * 3 : pot; R.w.p.bank += take; pot = 0; if (R.w.p.you) { A().sfx('win'); if (R.x === 'stand') bigWin = true; } }
          top(); await wait(o, 2600);
          // winner pitches last next round
          if (R.w) order = order.filter(p => p !== R.w.p).concat([R.w.p]);
          round++;
        }
      } catch (e) {} finally { o.done = true; }
    })();
    await run2; BG.closePanel(); H.alive(run); if (o.quit) return false;
    const best = Math.max.apply(null, P.map(p => p.bank)), mine = P[0].bank, win = mine === best && mine > 0 && P.filter(p => p.bank === best).length === 1;
    const amt = bigWin && win ? 2500 : win ? 250 : 0;
    return H.endDialog(win ? (bigWin ? '🧍 Stander! You took ' + money(mine) + ' off the block!' : '🏆 You cleaned ’em out: ' + money(mine) + '!') : 'You walked off with ' + money(mine) + '. ' + esc(P.find(p => p.bank === best).name) + ' got the most.', amt, run, !win);
  }

  /* ---------------- flip ---------------- */
  async function flip(run, hood) {
    const L = Object.assign({ c: '#b5652b', e: '#6e3512', t: '1¢' }, A().gear ? A().gear('g_coin') : {});
    const n = hood ? 3 : 2, P = [{ name: 'You', you: true, bank: 0, L }]; const used = [];
    for (let i = 1; i < n; i++) { let nm; do nm = pick(NAMES); while (used.includes(nm)); used.push(nm); P.push({ name: nm, bank: 0, L: { c: '#d4d8db', e: '#80878c', t: '25¢' } }); }
    P.forEach((p, i) => { p.col = COLS[i]; p.face = 1; });
    const TO = 5, o = scene('pqC'); let anim = 0, pot = 0, call = null;
    const top = () => { $('pqTop').innerHTML = (hood ? 'Odd man out' : 'Match or don’t') + ' · first to ' + TO + ' · ' + P.map(p => '<span style="color:' + p.col + '">' + esc(p.name) + ' ' + p.bank + '</span>').join(' · '); };
    o.say(hood ? 'Odd man out: whoever’s different takes the pot. All the same? Flip again, pot grows.' : 'Call it: match or don’t match. Right call takes both.', 3.5);
    const frame = dt => {
      const { x, W, Ht, s } = o; x.clearRect(0, 0, W, Ht); o.bg(0, dt);
      anim = Math.max(0, anim - dt);
      P.forEach((p, i) => { const cx = W * (n === 2 ? 0.33 + i * 0.34 : 0.22 + i * 0.28), base = Ht * 0.68, up = anim > 0 ? Math.sin(Math.PI * (1 - anim / 1.2)) * Ht * 0.28 : 0;
        const face = anim > 0 ? Math.cos((1.2 - anim) * 22 + i) : p.face; o.coin(cx, base - up, 30 * s, p.L, face, 1, p.col);
        x.font = 'bold ' + 15 * s + 'px system-ui'; x.textAlign = 'center'; x.fillStyle = p.col; x.fillText(p.name, cx, base + 52 * s);
        if (!anim && p.shown) { x.fillStyle = '#fff'; x.fillText(p.face > 0 ? 'Heads' : 'Tails', cx, base + 72 * s); } });
      if (pot) { x.font = 'bold ' + 15 * s + 'px system-ui'; x.fillStyle = '#ffd35a'; x.textAlign = 'center'; x.fillText('Pot: ' + pot + ' coins', W / 2, Ht * 0.56); }
      o.msgDraw(dt);
    };
    const run2 = loop(run, o, frame);
    (async () => {
      try {
        while (!o.quit && P.every(p => p.bank < TO)) { top(); H.alive(run);
          call = await new Promise(res => { $('pqBtns').innerHTML = hood ? '<button class="bb" id="pqF" style="height:56px;font-size:18px">🪙 Flip</button>' : '<button class="bb" id="pqM" style="height:56px">🟰 Match</button><button class="bb g" id="pqD" style="height:56px">↔️ Don’t match</button>';
            if (hood) $('pqF').onclick = () => res('flip'); else { $('pqM').onclick = () => res('same'); $('pqD').onclick = () => res('diff'); } });
          $('pqBtns').innerHTML = ''; pot += n; P.forEach(p => { p.face = Math.random() < 0.5 ? 1 : -1; p.shown = true; }); anim = 1.2; A().sfx('card');
          await wait(o, 1300); if (o.quit) return;
          if (hood) { const h = P.filter(p => p.face > 0), t = P.filter(p => p.face < 0), odd = h.length === 1 ? h[0] : t.length === 1 ? t[0] : null;
            if (odd) { odd.bank += 1; o.say(odd.you ? '🔥 You the odd man! Pot is yours.' : odd.name + ' is the odd man. He takes it.', 2); if (odd.you) A().sfx('win'); pot = 0; }
            else o.say('All the same! Flip again, pot carries.', 1.8); }
          else { const same = P[0].face === P[1].face, right = (call === 'same') === same; const w = right ? P[0] : P[1]; w.bank += 1; pot = 0;
            o.say((same ? 'They match. ' : 'No match. ') + (right ? 'You called it! 🔥' : P[1].name + ' takes it.'), 2); if (right) A().sfx('win'); }
          top(); await wait(o, 1800);
        }
      } catch (e) {} finally { o.done = true; }
    })();
    await run2; BG.closePanel(); H.alive(run); if (o.quit) return false;
    const win = P[0].bank >= TO;
    return H.endDialog(win ? '🪙 You took all the change!' : esc(P.find(p => p.bank >= TO).name) + ' took all the change.', win ? 250 : 0, run, !win);
  }

  TG.GAMES.push({ id: 'pitch', cat: 'sports', name: 'Pitchin’ Quarters', icon: '🪙', run: game,
    rules: { hood: 'Hood rules: you have to bank it off the wall or it don’t count. Closest to the wall takes the pot. A leaner (coin leaning on the wall) pays double, a stander (standing straight up on the wall) takes triple and the big pot, and landing on top of somebody’s coin takes the round. Winner pitches last. Flip is odd man out with 3: whoever’s different takes the pot; all the same, the pot carries.',
      regular: 'Regular: don’t touch the wall. Closest to the wall without hitting it wins the round. No leaners, standers or toppers. Flip is 1-on-1: call match or don’t match.' },
    how: 'Drag up from the bottom of the screen and let go to pitch. Drag farther to pitch harder, and left or right to aim. Five rounds; whoever ends with the most change wins. Buy fancier coins in the shop under 🪙 Pitchin’ coin.' });
})(window);
