/* 50 card decks. Every card is drawn here (no picture files). */
(function (root) {
  const W = 256, H = 358;
  const RED = '#c8102e', BLK = '#15171c';
  const SYM = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const RNAME = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  function rr(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }

  // ---------- card backs ----------
  const pattern = {
    diamonds(x, c) { for (let i = -10; i < 20; i++) for (let j = -10; j < 20; j++) { x.fillStyle = (i + j) % 2 ? c[1] : c[2]; x.beginPath(); const cx = i * 26 + (j % 2) * 13, cy = j * 18; x.moveTo(cx, cy - 18); x.lineTo(cx + 13, cy); x.lineTo(cx, cy + 18); x.lineTo(cx - 13, cy); x.fill(); } },
    stripes(x, c) { x.save(); x.rotate(-Math.PI / 4); for (let i = -40; i < 40; i++) { x.fillStyle = i % 2 ? c[1] : c[2]; x.fillRect(i * 14, -600, 14, 1400); } x.restore(); },
    chevron(x, c) { for (let j = -1; j < 24; j++) { x.strokeStyle = j % 2 ? c[1] : c[2]; x.lineWidth = 9; x.beginPath(); for (let i = -1; i < 12; i++) x.lineTo(i * 26, j * 18 + (i % 2 ? 12 : 0)); x.stroke(); } },
    dots(x, c) { for (let i = 0; i < 14; i++) for (let j = 0; j < 20; j++) { x.fillStyle = (i + j) % 3 ? c[1] : c[2]; x.beginPath(); x.arc(i * 20 + (j % 2) * 10, j * 19, 6, 0, 7); x.fill(); } },
    honeycomb(x, c) { x.strokeStyle = c[1]; x.lineWidth = 3; for (let j = 0; j < 24; j++) for (let i = 0; i < 12; i++) { const cx = i * 26 + (j % 2) * 13, cy = j * 15; x.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; x.lineTo(cx + Math.cos(a) * 9, cy + Math.sin(a) * 9); } x.stroke(); } },
    waves(x, c) { for (let j = 0; j < 30; j++) { x.strokeStyle = j % 2 ? c[1] : c[2]; x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= W; i += 4) x.lineTo(i, j * 13 + Math.sin(i / 14 + j) * 5); x.stroke(); } },
    sunburst(x, c) { x.save(); x.translate(W / 2, H / 2); for (let i = 0; i < 36; i++) { x.fillStyle = i % 2 ? c[1] : c[2]; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 400, i / 36 * Math.PI * 2, (i + 1) / 36 * Math.PI * 2); x.fill(); } x.restore(); },
    checker(x, c) { for (let i = 0; i < 12; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? c[1] : c[2]; x.fillRect(i * 24, j * 24, 24, 24); } },
    plaid(x, c) { for (let i = 0; i < 12; i++) { x.fillStyle = c[1] + '88'; x.fillRect(i * 28, 0, 10, H); x.fillRect(0, i * 34, W, 10); x.fillStyle = c[2] + '55'; x.fillRect(i * 28 + 16, 0, 3, H); x.fillRect(0, i * 34 + 18, W, 3); } },
    carbon(x, c) { for (let i = 0; i < 32; i++) for (let j = 0; j < 45; j++) { x.fillStyle = (i + j) % 2 ? c[1] : c[2]; x.fillRect(i * 8, j * 8, 8, 4); x.fillStyle = (i + j) % 2 ? c[2] : c[1]; x.fillRect(i * 8, j * 8 + 4, 8, 4); } },
    marble(x, c) { for (let k = 0; k < 40; k++) { x.strokeStyle = k % 3 ? c[1] + '55' : c[2] + '88'; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); let px = Math.random() * W, py = 0; x.moveTo(px, py); for (let s = 0; s < 20; s++) { px += Math.random() * 30 - 15; py += 20; x.lineTo(px, py); } x.stroke(); } },
    galaxy(x, c) { const g = x.createRadialGradient(W * 0.6, H * 0.4, 10, W / 2, H / 2, 260); g.addColorStop(0, c[2]); g.addColorStop(0.5, c[1]); g.addColorStop(1, c[0]); x.fillStyle = g; x.fillRect(0, 0, W, H); for (let i = 0; i < 220; i++) { x.fillStyle = `rgba(255,255,255,${Math.random()})`; x.fillRect(Math.random() * W, Math.random() * H, Math.random() * 2 + 0.5, Math.random() * 2 + 0.5); } },
    camo(x, c) { for (let i = 0; i < 70; i++) { x.fillStyle = [c[1], c[2], c[0]][i % 3]; x.beginPath(); const cx = Math.random() * W, cy = Math.random() * H; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, r = 14 + Math.random() * 22; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); } },
    kente(x, c) { const cols = [c[1], c[2], '#1a7a3a', '#c8102e', '#111']; for (let j = 0; j < 12; j++) for (let i = 0; i < 8; i++) { const X = i * 32, Y = j * 30; x.fillStyle = cols[(i + j) % cols.length]; x.fillRect(X, Y, 32, 30); x.fillStyle = cols[(i + j + 2) % cols.length]; if ((i + j) % 2) { for (let k = 0; k < 4; k++) x.fillRect(X + 4, Y + 3 + k * 7, 24, 3); } else { for (let k = 0; k < 4; k++) x.fillRect(X + 3 + k * 7, Y + 4, 3, 22); } } },
    deco(x, c) { x.strokeStyle = c[1]; x.lineWidth = 2.5; for (let j = 0; j < 14; j++) for (let i = 0; i < 6; i++) { const cx = i * 48 + (j % 2) * 24, cy = j * 28; for (let r = 6; r < 30; r += 6) { x.beginPath(); x.arc(cx, cy + 28, r, Math.PI, 0); x.stroke(); } } },
    wood(x, c) { for (let i = 0; i < 70; i++) { x.strokeStyle = i % 2 ? c[1] + 'aa' : c[2] + '66'; x.lineWidth = 1 + Math.random() * 4; x.beginPath(); const X0 = Math.random() * W; x.moveTo(X0, 0); x.bezierCurveTo(X0 + Math.random() * 40 - 20, H / 3, X0 + Math.random() * 40 - 20, H * 2 / 3, X0, H); x.stroke(); } },
    paisley(x, c) { for (let i = 0; i < 26; i++) { const cx = (i * 61) % W, cy = (i * 97) % H, r = 16 + (i % 3) * 6; x.fillStyle = i % 2 ? c[1] : c[2]; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill(); x.beginPath(); x.moveTo(cx + r, cy); x.quadraticCurveTo(cx + r * 1.6, cy - r * 2, cx + r * 0.4, cy - r * 2.3); x.quadraticCurveTo(cx + r * 0.4, cy - r, cx, cy - r); x.fill(); x.fillStyle = c[0]; x.beginPath(); x.arc(cx, cy, r * 0.45, 0, Math.PI * 2); x.fill(); } },
    neon(x, c) { x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.strokeStyle = [c[1], c[2]][i % 2]; x.shadowColor = x.strokeStyle; x.shadowBlur = 10; rr(x, 12 + i * 9, 12 + i * 12, W - 24 - i * 18, H - 24 - i * 24, 14); x.stroke(); } x.shadowBlur = 0; },
    scales(x, c) { for (let j = 0; j < 26; j++) for (let i = 0; i < 12; i++) { x.fillStyle = (j % 2) ? c[1] : c[2]; x.beginPath(); x.arc(i * 24 + (j % 2) * 12, j * 15, 12, 0, Math.PI); x.fill(); x.strokeStyle = c[0]; x.lineWidth = 1.5; x.stroke(); } },
    crown(x, c) { pattern.diamonds(x, [c[0], c[0], c[1]]); }
  };
  // name, price (coins), back pattern, back colors [bg, a, b], frame/accent color, face style
  const DECKS = [
    ['Classic Red', 0, 'diamonds', ['#8f0d1f', '#a51226', '#7a0b1a'], '#f3d38a', 'classic'],
    ['Classic Blue', 0, 'diamonds', ['#13306e', '#1b3f8f', '#102a5e'], '#e9eef8', 'classic'],
    ['Midnight Gold', 600, 'deco', ['#0d0d12', '#d9a93a', '#000'], '#e8c25a', 'gold'],
    ['Royal Purple', 400, 'scales', ['#2a0f4a', '#5b2a95', '#3d1a6b'], '#f2c14e', 'classic'],
    ['Emerald Club', 400, 'honeycomb', ['#0b3d2a', '#1f7a52', '#0b3d2a'], '#c5f0d8', 'classic'],
    ['Street Graffiti', 800, 'paisley', ['#111', '#ff2e88', '#29d3ff'], '#ffe600', 'bold'],
    ['Neon Nights', 900, 'neon', ['#07040f', '#ff2bd6', '#22e5ff'], '#ff2bd6', 'neon'],
    ['Galaxy', 1000, 'galaxy', ['#05030f', '#3b1a7a', '#c03ad8'], '#e6d6ff', 'neon'],
    ['Carbon Fiber', 700, 'carbon', ['#0e0f12', '#1d2026', '#121418'], '#ff4d2e', 'bold'],
    ['Marble', 800, 'marble', ['#f3f1ee', '#7d7a77', '#c9a45c'], '#c9a45c', 'gold'],
    ['Kente', 900, 'kente', ['#111', '#f5c518', '#e07b00'], '#f5c518', 'classic'],
    ['Camo', 500, 'camo', ['#3d4a2c', '#5c6b3d', '#2a2f1e'], '#d8d2b0', 'bold'],
    ['Plaid Porch', 400, 'plaid', ['#8b1a1a', '#1d1d1d', '#e9c46a'], '#fff1d0', 'classic'],
    ['Ocean Waves', 500, 'waves', ['#063d5c', '#0e7490', '#22a5c9'], '#e0f7ff', 'classic'],
    ['Sunburst', 600, 'sunburst', ['#e85d04', '#f48c06', '#dc2f02'], '#fff3c4', 'bold'],
    ['Checkmate', 300, 'checker', ['#111', '#1a1a1a', '#e6e6e6'], '#e6e6e6', 'bold'],
    ['Polka Party', 300, 'dots', ['#ffd1dc', '#ff5d8f', '#ffa3c0'], '#ffffff', 'classic'],
    ['Woodgrain', 500, 'wood', ['#6b3e1f', '#3a2010', '#a0663a'], '#f4e1c1', 'classic'],
    ['Chevron Gold', 700, 'chevron', ['#101010', '#d4af37', '#1c1c1c'], '#d4af37', 'gold'],
    ['Diamond Crown', 1500, 'crown', ['#0a1a3a', '#d4af37', '#0a1a3a'], '#d4af37', 'gold'],
    ['Sakura Petals', 700, 'dots', ['#ffe4ec', '#ff8fb1', '#ffc2d4'], '#d6336c', 'classic'],
    ['Cyber Grid', 900, 'checker', ['#05060f', '#0ff0fc', '#120a2a'], '#0ff0fc', 'neon'],
    ['Mars Dust', 800, 'waves', ['#5a1a0c', '#c1440e', '#8a2c0d'], '#ffb38a', 'bold'],
    ['Moonlight', 700, 'sunburst', ['#0b1026', '#2a3a6e', '#121a3a'], '#e8ecff', 'classic'],
    ['Lava Flow', 900, 'marble', ['#1a0500', '#ff4500', '#ffb000'], '#ffb000', 'bold'],
    ['Ice Palace', 800, 'honeycomb', ['#e6f7ff', '#7cc7ff', '#b8e3ff'], '#1e6fa8', 'classic'],
    ['Dragon Scale', 1100, 'scales', ['#0b2b1a', '#1fa35b', '#0f3d26'], '#f5c518', 'gold'],
    ['Thunder Strike', 800, 'chevron', ['#141414', '#ffe600', '#2a2a2a'], '#ffe600', 'bold'],
    ['Cotton Candy', 500, 'stripes', ['#ffd6f5', '#a0e7ff', '#ffc4ec'], '#ff5dc8', 'classic'],
    ['Royal Velvet', 900, 'deco', ['#3a0a1e', '#d4af37', '#24040f'], '#d4af37', 'gold'],
    ['Jungle Night', 700, 'camo', ['#0c2412', '#1f5a2a', '#08150a'], '#a3e635', 'bold'],
    ['Desert Sun', 600, 'sunburst', ['#c2793a', '#f2b56b', '#a85f24'], '#fff0d6', 'classic'],
    ['Deep Sea', 800, 'waves', ['#02132b', '#0a3d62', '#041f3a'], '#5fe0c8', 'neon'],
    ['Retro Arcade', 900, 'checker', ['#1a0033', '#ff2bd6', '#2b0a4a'], '#ffe600', 'neon'],
    ['Ink Wash', 600, 'marble', ['#f5f1e8', '#1b1b1b', '#9a9a9a'], '#c8102e', 'classic'],
    ['Phoenix Fire', 1200, 'crown', ['#3a0a00', '#ff6a00', '#3a0a00'], '#ffd000', 'gold'],
    ['Starfield', 1000, 'galaxy', ['#000008', '#1a2a6e', '#5f2ad8'], '#ffffff', 'neon'],
    ['Bamboo', 500, 'stripes', ['#cfe8b0', '#7ab55c', '#a6d17e'], '#2f5e1a', 'classic'],
    ['Tokyo Neon', 1000, 'neon', ['#0a0614', '#ff3c6e', '#3cc8ff'], '#ff3c6e', 'neon'],
    ['Midnight Rose', 800, 'paisley', ['#12060c', '#b0123c', '#4a0a20'], '#ff9ab8', 'gold'],
    ['Steel Plate', 700, 'carbon', ['#2b2f36', '#4a515c', '#1d2026'], '#c0c7d1', 'bold'],
    ['Golden Hour', 900, 'sunburst', ['#7a3e00', '#f2a33a', '#b35c00'], '#fff1c1', 'gold'],
    ['Aurora', 1100, 'waves', ['#04121f', '#1fd18b', '#7b3fe4'], '#c6fff0', 'neon'],
    ['Candy Stripe', 400, 'stripes', ['#ffffff', '#e0115f', '#ffe3ec'], '#e0115f', 'classic'],
    ['Obsidian', 800, 'honeycomb', ['#050507', '#2a2a33', '#0c0c10'], '#9b5cff', 'bold'],
    ['Comic Pop', 700, 'dots', ['#ffe600', '#ff2e2e', '#ffd000'], '#111111', 'bold'],
    ['Mint Chip', 500, 'dots', ['#c9f7e4', '#3d2b1f', '#a6eed2'], '#2a7a5a', 'classic'],
    ['Pharaoh', 1300, 'deco', ['#0a1a3a', '#e0b84f', '#081430'], '#e0b84f', 'gold'],
    ['Ninja Shadow', 900, 'plaid', ['#0b0b0e', '#2a2a2e', '#d62839'], '#d62839', 'bold'],
    ['Rainbow Road', 1200, 'chevron', ['#1a1a1a', '#ff3b30', '#34c759'], '#ffcc00', 'neon']
  ].map(([name, price, pat, cols, accent, face], i) => ({ id: i, name, price, pat, cols, accent, face }));

  function drawBack(x, d) {
    x.save(); rr(x, 0, 0, W, H, 18); x.clip();
    x.fillStyle = d.cols[0]; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); rr(x, 14, 14, W - 28, H - 28, 12); x.clip(); x.fillStyle = d.cols[0]; x.fillRect(0, 0, W, H); pattern[d.pat](x, d.cols); x.restore();
    x.strokeStyle = d.accent; x.lineWidth = 5; rr(x, 12, 12, W - 24, H - 24, 12); x.stroke();
    x.lineWidth = 1.5; rr(x, 20, 20, W - 40, H - 40, 9); x.stroke();
    // emblem
    x.fillStyle = d.cols[0]; x.beginPath(); x.ellipse(W / 2, H / 2, 46, 56, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = d.accent; x.lineWidth = 4; x.stroke();
    x.fillStyle = d.accent; x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (d.pat === 'crown') { x.beginPath(); const cx = W / 2, cy = H / 2 + 6; x.moveTo(cx - 28, cy + 14); x.lineTo(cx - 30, cy - 16); x.lineTo(cx - 14, cy - 2); x.lineTo(cx, cy - 22); x.lineTo(cx + 14, cy - 2); x.lineTo(cx + 30, cy - 16); x.lineTo(cx + 28, cy + 14); x.closePath(); x.fill(); }
    else { x.fillText('B', W / 2 - 13, H / 2 - 6); x.font = 'bold 26px Georgia, serif'; x.fillText('W', W / 2 + 14, H / 2 + 14); }
    // shine
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.restore();
  }

  // ---------- card faces ----------
  const PIPS = { // [x,y] in 0..1 inside the pip box; flip = drawn upside down
    1: [[.5, .5]], 2: [[.5, 0], [.5, 1]], 3: [[.5, 0], [.5, .5], [.5, 1]], 4: [[0, 0], [1, 0], [0, 1], [1, 1]], 5: [[0, 0], [1, 0], [.5, .5], [0, 1], [1, 1]],
    6: [[0, 0], [1, 0], [0, .5], [1, .5], [0, 1], [1, 1]], 7: [[0, 0], [1, 0], [.5, .25], [0, .5], [1, .5], [0, 1], [1, 1]], 8: [[0, 0], [1, 0], [.5, .25], [0, .5], [1, .5], [.5, .75], [0, 1], [1, 1]],
    9: [[0, 0], [1, 0], [0, 1 / 3], [1, 1 / 3], [.5, .5], [0, 2 / 3], [1, 2 / 3], [0, 1], [1, 1]], 10: [[0, 0], [1, 0], [.5, 1 / 6], [0, 1 / 3], [1, 1 / 3], [0, 2 / 3], [1, 2 / 3], [.5, 5 / 6], [0, 1], [1, 1]]
  };
  function faceColors(d) {
    switch (d.face) {
      case 'neon': return { bg: '#0b0a14', bg2: '#16122a', S: '#22e5ff', C: '#7CFF6B', H: '#ff2bd6', D: '#ffb020', edge: d.accent, ink: '#e8e6ff' };
      case 'gold': return { bg: '#fbf7ee', bg2: '#efe6cf', S: '#111', C: '#111', H: '#b3121f', D: '#b3121f', edge: d.accent, ink: '#111' };
      case 'bold': return { bg: '#ffffff', bg2: '#f1f2f4', S: '#111', C: '#1f7a3a', H: RED, D: '#1d4ed8', edge: d.accent, ink: '#111' };
      default: return { bg: '#ffffff', bg2: '#f4f1ea', S: BLK, C: BLK, H: RED, D: RED, edge: '#d9d4c7', ink: BLK };
    }
  }
  function drawFace(x, d, c) {
    const F = faceColors(d);
    x.save(); rr(x, 0, 0, W, H, 18); x.clip();
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, F.bg); g.addColorStop(1, F.bg2); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = F.edge; x.lineWidth = 3; rr(x, 2, 2, W - 4, H - 4, 16); x.stroke();
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (c.j) {
      const big = c.j === 'B', col = big ? (d.face === 'neon' ? '#ff2bd6' : RED) : F.ink;
      x.fillStyle = col; x.font = 'bold 28px Arial'; for (const [px, py, rot] of [[28, 30, 0], [W - 28, H - 30, Math.PI]]) { x.save(); x.translate(px, py); x.rotate(rot); x.fillText('★', 0, 0); x.font = 'bold 13px Arial'; x.fillText('JOKER', 0, 26); x.restore(); }
      // jester hat emblem
      x.save(); x.translate(W / 2, H / 2 - 10);
      const hatC = big ? [col, '#f2c14e', '#1d4ed8'] : [F.ink, '#9ca3af', F.ink];
      for (let i = 0; i < 3; i++) { x.fillStyle = hatC[i]; x.beginPath(); x.moveTo(-40 + i * 28, 30); x.quadraticCurveTo(-60 + i * 50, -40, -70 + i * 70, -46); x.quadraticCurveTo(-20 + i * 24, -10, -12 + i * 28, 30); x.fill(); x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(-70 + i * 70, -50, 9, 0, 7); x.fill(); }
      x.fillStyle = hatC[0]; rr(x, -50, 26, 100, 20, 6); x.fill();
      x.restore();
      x.fillStyle = col; x.font = 'bold 30px Georgia, serif'; x.fillText(big ? 'BIG' : 'LITTLE', W / 2, H / 2 + 74); x.font = 'bold 20px Georgia, serif'; x.fillText('JOKER', W / 2, H / 2 + 104);
      x.restore(); return;
    }
    const col = F[c.s], sym = SYM[c.s], rk = RNAME[c.r] || String(c.r);
    // corners
    for (const rot of [0, Math.PI]) {
      x.save(); x.translate(W / 2, H / 2); x.rotate(rot); x.translate(-W / 2, -H / 2);
      x.fillStyle = col; x.font = (d.face === 'bold' ? 'bold 46px Arial Black, Arial' : 'bold 42px Georgia, serif'); x.fillText(rk, 30, 34);
      x.font = '34px Arial'; x.fillText(sym, 30, 72);
      x.restore();
    }
    if (c.r <= 10) {
      const box = { x: 72, y: 62, w: W - 144, h: H - 124 }, pts = PIPS[c.r];
      const fs = c.r === 1 ? 110 : (c.r >= 9 ? 46 : 52);
      for (const [px, py] of pts) { x.save(); x.translate(box.x + px * box.w, box.y + py * box.h); if (py > 0.5) x.rotate(Math.PI); x.fillStyle = col; x.font = fs + 'px Arial'; x.fillText(sym, 0, 2); x.restore(); }
    } else if (c.r === 14) {
      x.fillStyle = col; x.font = '150px Arial'; x.fillText(sym, W / 2, H / 2 + 6);
      if (d.face === 'gold' || d.face === 'neon') { x.strokeStyle = d.accent; x.lineWidth = 3; x.beginPath(); x.arc(W / 2, H / 2, 92, 0, 7); x.stroke(); }
    } else {
      // court card: framed panel with crown/letter design
      const px = 58, py = 58, pw = W - 116, ph = H - 116;
      const g2 = x.createLinearGradient(0, py, 0, py + ph); g2.addColorStop(0, d.face === 'neon' ? '#1b1640' : '#fdf6e3'); g2.addColorStop(1, d.face === 'neon' ? '#0f0c24' : '#f1e2bd'); x.fillStyle = g2; rr(x, px, py, pw, ph, 10); x.fill();
      x.strokeStyle = col; x.lineWidth = 3; rr(x, px, py, pw, ph, 10); x.stroke(); x.lineWidth = 1; rr(x, px + 6, py + 6, pw - 12, ph - 12, 7); x.stroke();
      for (const rot of [0, Math.PI]) {
        x.save(); x.translate(W / 2, H / 2); x.rotate(rot);
        x.fillStyle = col; x.globalAlpha = 0.95;
        if (c.r === 13) { x.beginPath(); x.moveTo(-34, -20); x.lineTo(-38, -64); x.lineTo(-18, -42); x.lineTo(0, -72); x.lineTo(18, -42); x.lineTo(38, -64); x.lineTo(34, -20); x.closePath(); x.fill(); }
        else if (c.r === 12) { x.beginPath(); x.moveTo(-30, -22); x.quadraticCurveTo(-36, -56, -16, -50); x.quadraticCurveTo(0, -74, 16, -50); x.quadraticCurveTo(36, -56, 30, -22); x.closePath(); x.fill(); x.fillStyle = '#f2c14e'; x.beginPath(); x.arc(0, -62, 6, 0, 7); x.fill(); }
        else { x.beginPath(); x.moveTo(-30, -22); x.lineTo(-24, -56); x.lineTo(24, -56); x.lineTo(30, -22); x.closePath(); x.fill(); x.fillStyle = '#f2c14e'; x.fillRect(-24, -60, 48, 6); }
        x.globalAlpha = 1; x.fillStyle = col; x.font = '26px Arial'; x.fillText(sym, 0, -6);
        x.restore();
      }
      x.fillStyle = col; x.font = 'bold 58px Georgia, serif'; x.fillText(rk, W / 2, H / 2 + 2);
      x.strokeStyle = '#f2c14e'; x.lineWidth = 2; x.strokeText(rk, W / 2, H / 2 + 2);
    }
    const sh = x.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,255,255,.22)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); x.fillStyle = sh; x.fillRect(0, 0, W, H);
    x.restore();
  }
  const cache = {};
  function cardCanvas(deckId, card) { // card = null → back
    const d = DECKS[deckId] || DECKS[0], key = deckId + ':' + (card ? card.id : 'back');
    if (cache[key]) return cache[key];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    card ? drawFace(x, d, card) : drawBack(x, d);
    return (cache[key] = c);
  }
  function cardURL(deckId, card) { const c = cardCanvas(deckId, card); return c._url || (c._url = c.toDataURL('image/png')); }
  root.DECKS = { DECKS, cardCanvas, cardURL, W, H, SYM };
})(window);
