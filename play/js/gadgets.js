/* 100 grown-folks gadgets for the card table: water guns, champagne spray, sliding a shot over, blowing smoke, making it rain and more.
   Everyone at the table sees them (in online games too). Effects are drawn on a see-through layer over the 3D table. */
(function (root) {
  // [id, name, icon, how it moves, color, price]
  //  squirt = a stream from your seat that soaks them · fly = flies over to the player · laser = a laser dot dances on them · drive = drives across the table · throw = lobbed, then splats
  //  burst = bursts around them · float = floats up from them · orbit = circles their head · pop = pops up over them · rain = a little cloud over them · shake = rattles them
  const L = [
    ['watergun', 'Water gun', '🔫', 'squirt', '#38bdf8', 0],
    ['laser', 'Red laser pen', '🔴', 'laser', '#ff2a2a', 0],
    ['soaker', 'Super soaker', '🔫', 'squirt', '#22d3ee', 400],
    ['champspray', 'Champagne spray', '🍾', 'squirt', '#fde68a', 600],
    ['hotsauce', 'Hot sauce squirt', '🌶️', 'squirt', '#dc2626', 250],
    ['beerspray', 'Beer spray', '🍺', 'squirt', '#f59e0b', 300],
    ['beerthrow', 'Toss a beer', '🍺', 'throw', '#f59e0b', 150],
    ['beershower', 'Beer shower', '🍻', 'rain', '#fbbf24', 350],
    ['shotslide', 'Slide a shot', '🥃', 'drive', '#b8732a', 200],
    ['fortyslide', 'Slide a 40', '🍾', 'drive', '#d9b25a', 250],
    ['cupslide', 'Slide a red cup', '🥤', 'drive', '#d71e28', 100],
    ['wineslide', 'Slide a glass of wine', '🍷', 'drive', '#7f1d1d', 250],
    ['margslide', 'Slide a margarita', '🍹', 'drive', '#a3e635', 300],
    ['cheers', 'Cheers!', '🥂', 'burst', '#fde68a', 0],
    ['popbottle', 'Pop a bottle', '🍾', 'burst', '#f2c14e', 500],
    ['lime', 'Lime to the face', '🍋', 'throw', '#84cc16', 120],
    ['icecube', 'Ice down the shirt', '🧊', 'throw', '#7dd3fc', 150],
    ['icebucket', 'Ice bucket dump', '🪣', 'rain', '#e0f2fe', 450],
    ['blowsmoke', 'Blow smoke at them', '💨', 'fly', '#e5e7eb', 100],
    ['smokering', 'Smoke rings', '⭕', 'float', '#e5e7eb', 250],
    ['hotbox', 'Hotbox them', '🌫️', 'rain', '#d1d5db', 500],
    ['hookahhaze', 'Hookah haze', '🌫️', 'orbit', '#c4b5fd', 400],
    ['cigflick', 'Flick a cigarette', '🚬', 'throw', '#f97316', 150],
    ['cigar', 'Cuban cigar', '🚬', 'fly', '#6b3d1f', 500],
    ['leaves', 'Weed leaf rain', '🍁', 'rain', '#3f9a2f', 300],
    ['leaf', 'Toss a leaf', '🍁', 'fly', '#3f9a2f', 150],
    ['money', 'Make it rain', '💵', 'rain', '#4ade80', 900],
    ['coins', 'Coin shower', '🪙', 'rain', '#f2c14e', 800],
    ['stack', 'Throw a stack', '💰', 'throw', '#16a34a', 600],
    ['dollar', 'Dollar bill', '💸', 'fly', '#4ade80', 200],
    ['card', 'Credit card swipe', '💳', 'fly', '#3b82f6', 250],
    ['diamond', 'Throw ice', '💎', 'throw', '#67e8f9', 700],
    ['ring', 'Put a ring on it', '💍', 'fly', '#fde68a', 800],
    ['jackpot', 'Jackpot', '🎰', 'burst', '#f2c14e', 450],
    ['dice', 'Roll the dice', '🎲', 'throw', '#ffffff', 200],
    ['cardface', 'Card in the face', '🃏', 'throw', '#ffffff', 150],
    ['eightball', '8-ball', '🎱', 'throw', '#111827', 200],
    ['renege', 'RENEGE!', '🚫', 'shake', '#ef4444', 200],
    ['boston', 'BOSTON!', '💯', 'pop', '#ef4444', 300],
    ['runboston', 'Run a Boston', '🏃', 'drive', '#f97316', 350],
    ['slap', 'Slap the table', '👋', 'shake', '#fbbf24', 0],
    ['boot', 'Get the boot', '🥾', 'throw', '#92400e', 250],
    ['trash', 'Trash talk', '🗑️', 'pop', '#94a3b8', 100],
    ['mic', 'Mic drop', '🎤', 'pop', '#a855f7', 300],
    ['crown', 'Crown them', '👑', 'pop', '#f2c14e', 600],
    ['clown', 'Clown them', '🤡', 'pop', '#ef4444', 150],
    ['cap', 'Cap!', '🧢', 'pop', '#2563eb', 100],
    ['sideeye', 'Side eye', '👀', 'pop', '#f8fafc', 0],
    ['facepalm', 'Facepalm', '🤦', 'pop', '#fbbf24', 100],
    ['skull', 'Dead!', '💀', 'pop', '#e5e7eb', 150],
    ['laugh', 'LOL', '😂', 'pop', '#fbbf24', 0],
    ['fire', 'On fire', '🔥', 'pop', '#f97316', 300],
    ['cold', 'Ice cold', '🥶', 'pop', '#7dd3fc', 250],
    ['cool', 'Deal with it', '😎', 'pop', '#111827', 200],
    ['greedy', 'Money hungry', '🤑', 'pop', '#16a34a', 200],
    ['tipsy', 'Tipsy', '🥴', 'pop', '#fbbf24', 150],
    ['faded', 'Faded', '😵‍💫', 'pop', '#a78bfa', 200],
    ['middle', 'Flip them off', '🖕', 'pop', '#fbbf24', 200],
    ['kiss', 'Blow a kiss', '💋', 'fly', '#e11d48', 150],
    ['wink', 'Wink', '😉', 'pop', '#fbbf24', 100],
    ['lovefire', 'Hot love', '❤️‍🔥', 'burst', '#ef4444', 250],
    ['peach', 'Peach', '🍑', 'throw', '#fb923c', 200],
    ['eggplant', 'Eggplant', '🍆', 'throw', '#7c3aed', 200],
    ['sweat', 'Sweating bullets', '💦', 'burst', '#38bdf8', 150],
    ['munchies', 'Munchies', '🍔', 'throw', '#d97706', 150],
    ['pizza', 'Pizza slice', '🍕', 'throw', '#f59e0b', 150],
    ['wings', 'Hot wing', '🍗', 'throw', '#b45309', 150],
    ['taco', 'Taco', '🌮', 'throw', '#f59e0b', 150],
    ['pie', 'Pie in the face', '🥧', 'throw', '#fde68a', 250],
    ['rock', 'Bust the streetlight (rock)', '🪨', 'throw', '#9ca3af', 300],
    ['slingshot', 'Slingshot the streetlight', '🪃', 'throw', '#a16207', 500],
    ['bbgun', 'BB gun the streetlight', '🎯', 'throw', '#4b5563', 900],
    ['tomato', 'Tomato', '🍅', 'throw', '#ef4444', 120],
    ['egg', 'Egg them', '🥚', 'throw', '#fef9c3', 120],
    ['bomb', 'Smoke bomb', '💣', 'throw', '#6b7280', 450],
    ['stink', 'Stink bomb', '🤢', 'burst', '#84cc16', 250],
    ['poop', 'Silent but deadly', '💩', 'burst', '#92400e', 250],
    ['cops', 'Call the cops', '🚔', 'drive', '#1d4ed8', 400],
    ['siren', 'Siren', '🚨', 'shake', '#ef4444', 250],
    ['horn', 'Air horn', '📯', 'shake', '#f59e0b', 300],
    ['bass', 'Bass drop', '🔊', 'shake', '#a855f7', 350],
    ['dj', 'DJ scratch', '🎧', 'shake', '#ec4899', 350],
    ['dance', 'Dance on them', '💃', 'pop', '#e11d48', 200],
    ['twostep', 'Two-step', '🕺', 'pop', '#7c3aed', 200],
    ['paparazzi', 'Paparazzi', '📸', 'burst', '#f8fafc', 300],
    ['heli', 'Helicopter', '🚁', 'fly', '#ffd000', 300],
    ['jet', 'Fighter jet', '🛩️', 'fly', '#94a3b8', 700],
    ['rocket', 'Firework rocket', '🚀', 'fly', '#ff6a00', 400],
    ['fireworks', 'Fireworks', '🎆', 'burst', '#ff2bd6', 500],
    ['sparkler', 'Sparkler', '✨', 'burst', '#fff3a3', 200],
    ['storm', 'Thunder cloud', '⛈️', 'rain', '#94a3b8', 450],
    ['lightning', 'Lightning', '⚡', 'pop', '#facc15', 250],
    ['tornado', 'Tornado', '🌪️', 'orbit', '#94a3b8', 500],
    ['quake', 'Table quake', '🌋', 'shake', '#ef4444', 600],
    ['boom', 'BOOM!', '💥', 'pop', '#f97316', 250],
    ['football', 'Hail Mary', '🏈', 'fly', '#92400e', 250],
    ['swish', 'Swish', '🏀', 'throw', '#f97316', 250],
    ['strike', 'Strike!', '🎳', 'drive', '#f8fafc', 250],
    ['dragon', 'Dragon', '🐉', 'fly', '#16a34a', 1200],
    ['phoenix', 'Phoenix', '🐦‍🔥', 'fly', '#f97316', 1500],
    ['alarm', 'Wake up!', '⏰', 'shake', '#f43f5e', 200],
    ['phone', 'Prank call', '📱', 'shake', '#3b82f6', 200],
    ['glaser', 'Green laser pen', '🟢', 'laser', '#39ff14', 200]
  ];
  const GADGETS = L.map(([id, name, icon, kind, color, price]) => ({ id, name, icon, kind, color, price }));
  const byId = id => GADGETS.find(g => g.id === id);

  // ---------- the effect layer ----------
  let cv = null, cx = null, fx = [], running = false;
  function layer() {
    if (cv) return cv;
    cv = document.createElement('canvas'); cv.id = 'fxLayer'; cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:7';
    document.body.appendChild(cv); cx = cv.getContext('2d'); return cv;
  }
  function loop(now) {
    const r = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * r)) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
    cx.setTransform(r, 0, 0, r, 0, 0); cx.clearRect(0, 0, W, H);
    fx = fx.filter(e => { const k = (now - e.t0) / e.dur; if (k >= 1) return false; e.draw(cx, Math.max(0, k), now); return true; });
    if (fx.length) requestAnimationFrame(loop); else { running = false; cx.clearRect(0, 0, W, H); }
  }
  function add(e) { layer(); e.t0 = performance.now(); fx.push(e); if (!running) { running = true; requestAnimationFrame(loop); } }
  const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  function icon(x, g, px, py, size, rot) {
    x.save(); x.translate(px, py); if (rot) x.rotate(rot);
    if (g.id === 'plane') { x.fillStyle = '#fff'; x.strokeStyle = '#64748b'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(size * 0.6, 0); x.lineTo(-size * 0.5, -size * 0.4); x.lineTo(-size * 0.2, 0); x.lineTo(-size * 0.5, size * 0.4); x.closePath(); x.fill(); x.stroke(); x.beginPath(); x.moveTo(size * 0.6, 0); x.lineTo(-size * 0.2, 0); x.stroke(); }
    else if ((g.id === 'leaf' || g.id === 'leaves') && root.PARTY && root.PARTY.leafD) { const p = new Path2D(root.PARTY.leafD), k = size / 100; x.scale(k, k); x.translate(-50, -55); x.fillStyle = '#3f9a2f'; x.strokeStyle = '#1f5e17'; x.lineWidth = 2; x.fill(p); x.stroke(p); }
    else { x.font = size + 'px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(g.icon, 0, 0); }
    x.restore();
  }
  function particles(n, col, spread, up) { const P = []; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = (0.4 + Math.random()) * spread; P.push({ vx: Math.cos(a) * s, vy: Math.sin(a) * s - (up || 0), c: Array.isArray(col) ? col[i % col.length] : col, r: 2 + Math.random() * 4 }); } return P; }
  // play gadget g from screen point A to screen point B (B = the player it's aimed at)
  function play(g, A, B, label) {
    if (typeof g === 'string') g = byId(g); if (!g) return;
    const sz = 38, dx = B[0] - A[0], dy = B[1] - A[1];
    if (label) add({ dur: 1600, draw(x, k) { x.globalAlpha = 1 - k; x.font = 'bold 15px system-ui,sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 4; x.strokeText(label, A[0], A[1] - 40 - k * 20); x.fillText(label, A[0], A[1] - 40 - k * 20); x.globalAlpha = 1; } });
    switch (g.kind) {
      case 'fly': add({ dur: 1800, draw(x, k) { const e = ease(k), px = A[0] + dx * e + Math.sin(k * 12) * 18, py = A[1] + dy * e - Math.sin(e * Math.PI) * 120; icon(x, g, px, py, sz, Math.atan2(dy - Math.cos(e * Math.PI) * 240, dx) * (g.id === 'plane' ? 1 : 0.15)); } }); setTimeout(() => burst(g, B, 14), 1700); break;
      case 'laser': add({ dur: 2600, draw(x, k) { const t = k * 30, px = B[0] + Math.sin(t) * 30 + Math.sin(t * 2.3) * 14, py = B[1] + Math.cos(t * 1.3) * 22; x.strokeStyle = g.color; x.globalAlpha = 0.35; x.lineWidth = 2; x.beginPath(); x.moveTo(A[0], A[1]); x.lineTo(px, py); x.stroke(); x.globalAlpha = 1; const gr = x.createRadialGradient(px, py, 0, px, py, 14); gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, g.color); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(px, py, 14, 0, 7); x.fill(); } }); break;
      case 'drive': { const mid = [(A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 40]; add({ dur: 2400, draw(x, k) { const e = ease(k), u = 1 - e, px = u * u * A[0] + 2 * u * e * mid[0] + e * e * B[0], py = u * u * A[1] + 2 * u * e * mid[1] + e * e * B[1] + Math.abs(Math.sin(k * 40)) * -4; x.save(); x.translate(px, py); if (dx < 0) x.scale(-1, 1); icon(x, g, 0, 0, sz, 0); x.restore(); for (let i = 1; i < 4; i++) { x.globalAlpha = 0.2 / i; x.fillStyle = '#ccc'; x.beginPath(); x.arc(px - i * 10 * Math.sign(dx || 1), py + 12, 4, 0, 7); x.fill(); } x.globalAlpha = 1; } }); setTimeout(() => shake(g, B), 2300); break; }
      case 'throw': add({ dur: 900, draw(x, k) { const px = A[0] + dx * k, py = A[1] + dy * k - Math.sin(k * Math.PI) * 160; icon(x, g, px, py, sz, k * 10); } }); setTimeout(() => splat(g, B), 880); break;
      case 'burst': burst(g, B, 40); add({ dur: 1600, draw(x, k) { icon(x, g, B[0], B[1] - 30 - k * 20, sz * (1 + k * 0.3), 0); } }); break;
      case 'float': add({ dur: 2600, draw(x, k) { icon(x, g, B[0] + Math.sin(k * 9) * 16, B[1] - k * 220, sz, Math.sin(k * 6) * 0.2); } }); break;
      case 'orbit': add({ dur: 3000, draw(x, k) { const a = k * Math.PI * 6; icon(x, g, B[0] + Math.cos(a) * 60, B[1] - 30 + Math.sin(a) * 22, sz * (0.8 + 0.2 * Math.sin(a)), 0); } }); break;
      case 'pop': add({ dur: 1900, draw(x, k) { const s = k < 0.15 ? k / 0.15 * 1.4 : k < 0.25 ? 1.4 - (k - 0.15) * 4 : 1; x.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1; icon(x, g, B[0], B[1] - 50, sz * 1.6 * s, 0); x.globalAlpha = 1; } }); break;
      case 'rain': add({ dur: 2800, draw(x, k) { x.globalAlpha = k > 0.85 ? (1 - k) * 6 : 1; x.fillStyle = 'rgba(148,163,184,.9)'; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(B[0] - 36 + i * 24, B[1] - 90 + (i % 2) * 6, 22, 0, 7); x.fill(); } for (let i = 0; i < 14; i++) { const px = B[0] - 50 + ((i * 37) % 100), py = B[1] - 70 + ((k * 900 + i * 47) % 120); if (['rain', 'storm', 'snow'].includes(g.id)) { x.fillStyle = g.id === 'snow' ? '#fff' : '#60a5fa'; x.fillRect(px, py, g.id === 'snow' ? 5 : 2, g.id === 'snow' ? 5 : 10); } else icon(x, g, px, py, 18, i); } if (g.id === 'storm' && Math.floor(k * 10) % 3 === 0) { x.strokeStyle = '#ffe600'; x.lineWidth = 3; x.beginPath(); x.moveTo(B[0], B[1] - 70); x.lineTo(B[0] - 10, B[1] - 40); x.lineTo(B[0] + 6, B[1] - 36); x.lineTo(B[0] - 6, B[1]); x.stroke(); } x.globalAlpha = 1; } }); break;
      case 'shake': shake(g, B); break;
      case 'squirt': { // the gun/bottle sits at your seat and soaks them with a stream, then a splash
        const ang = Math.atan2(dy, dx), drops = [];
        add({ dur: 2000, draw(x, k, now) {
          x.save(); x.translate(A[0], A[1] - 20); if (dx > 0) { x.scale(-1, 1); x.rotate(-ang); } else x.rotate(ang - Math.PI); icon(x, g, 0, 0, sz * 1.1, 0); x.restore();
          if (k < 0.75) for (let i = 0; i < 3; i++) drops.push({ t0: now, j: (Math.random() - 0.5) * 18, r: 2 + Math.random() * 3 });
          x.fillStyle = g.color;
          for (const d of drops) { const u = (now - d.t0) / 450; if (u > 1 || u < 0) continue; x.globalAlpha = 0.85; x.beginPath(); x.arc(A[0] + dx * u + d.j * u, A[1] - 20 + dy * u - Math.sin(u * Math.PI) * 50 + d.j, d.r, 0, 7); x.fill(); }
          x.globalAlpha = 1;
        } });
        setTimeout(() => splat(g, B), 600); setTimeout(() => burst(g, B, 18), 1300); break;
      }
    }
  }
  function burst(g, B, n) { const P = particles(n, [g.color, '#fff', '#ffe066'], 5, 2); add({ dur: 1300, draw(x, k) { P.forEach(p => { x.globalAlpha = 1 - k; x.fillStyle = p.c; x.beginPath(); x.arc(B[0] + p.vx * k * 40, B[1] + p.vy * k * 40 + k * k * 60, p.r, 0, 7); x.fill(); }); x.globalAlpha = 1; } }); }
  function splat(g, B) { const P = particles(24, g.color, 4); add({ dur: 1500, draw(x, k) { x.globalAlpha = 1 - k * 0.8; x.fillStyle = g.color; x.beginPath(); x.ellipse(B[0], B[1], 30 + k * 10, 20 + k * 6, 0, 0, 7); x.fill(); P.forEach(p => { x.beginPath(); x.arc(B[0] + p.vx * k * 30, B[1] + p.vy * k * 30 + k * 40, p.r, 0, 7); x.fill(); }); icon(x, g, B[0], B[1], 30, 0); x.globalAlpha = 1; } }); }
  function shake(g, B) { add({ dur: 1500, draw(x, k) { const j = (1 - k) * 8; icon(x, g, B[0] + (Math.random() - 0.5) * j * 2, B[1] - 50 + (Math.random() - 0.5) * j, 44, (Math.random() - 0.5) * 0.4); x.strokeStyle = g.color; x.globalAlpha = 1 - k; x.lineWidth = 3; for (let i = 1; i <= 3; i++) { x.beginPath(); x.arc(B[0], B[1] - 50, 30 + i * 12 + k * 30, -0.6, 0.6); x.stroke(); x.beginPath(); x.arc(B[0], B[1] - 50, 30 + i * 12 + k * 30, Math.PI - 0.6, Math.PI + 0.6); x.stroke(); } x.globalAlpha = 1; } }); }
  root.GADGETS = { GADGETS, byId, play };
})(window);
