/* "Hood shit": card houses, stoops, courtyards, corner stores and street curbs in neighborhoods all over the U.S.
   Card games and poker get played at a beat-up folding table; dice get shot on the curb. All painted here (no picture files). */
(function (root) {
  const PL = root.PLACES; if (!PL) return;
  const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const sky = (x, w, h, c1, c2) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, h); };
  const glow = (x, px, py, r, col) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); };
  const TAGS = ['WEST', 'EASTSIDE', 'BLOCC', '5TH WARD', 'RIP LIL MIKE', 'NO SNITCHIN', 'MOB', 'GANG', '$$$', 'TRAP', 'HOOD', 'RIP DRE', 'BANKROLL', 'STAY DOWN', 'OTF', 'DA BLOCK'];
  function graffiti(x, w, y0, y1, r, n) {
    for (let i = 0; i < n; i++) { const t = pick(r, TAGS), gx = r() * w, gy = y0 + r() * (y1 - y0); x.save(); x.translate(gx, gy); x.rotate((r() - 0.5) * 0.3); x.font = 'bold ' + (14 + r() * 18 | 0) + 'px Impact, sans-serif'; x.lineWidth = 4; x.strokeStyle = '#111'; x.strokeText(t, 0, 0); x.fillStyle = pick(r, ['#ff3b6b', '#3bd1ff', '#ffe23b', '#7dff6a', '#c77dff', '#ff8a3b', '#fff']); x.fillText(t, 0, 0); x.restore(); }
  }
  function bricks(x, bx, by, bw, bh, col) {
    x.fillStyle = col; x.fillRect(bx, by, bw, bh); x.fillStyle = 'rgba(0,0,0,.22)';
    for (let yy = by; yy < by + bh; yy += 7) { x.fillRect(bx, yy, bw, 1); for (let xx = bx + ((yy / 7 | 0) % 2) * 8; xx < bx + bw; xx += 16) x.fillRect(xx, yy, 1, 7); }
  }
  function windows(x, bx, by, bw, bh, r, lit, bars) {
    for (let yy = by + 10; yy < by + bh - 22; yy += 30) for (let xx = bx + 8; xx < bx + bw - 16; xx += 22) {
      const on = r() < lit; x.fillStyle = on ? pick(r, ['#ffd98a', '#ffcf6a', '#9fd3ff', '#ffb36a']) : '#14161f'; x.fillRect(xx, yy, 12, 17);
      if (on && r() < 0.3) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(xx + 2, yy + 6, 8, 11); }
      if (bars) { x.fillStyle = '#2b2b2b'; for (let k = 1; k < 4; k++) x.fillRect(xx + k * 3, yy, 1, 17); }
      if (r() < 0.15) { x.fillStyle = '#8a8f98'; x.fillRect(xx, yy + 12, 12, 5); } // window AC
    }
  }
  function streetlight(x, px, base, h) { x.fillStyle = '#2a2d33'; x.fillRect(px, base - h, 4, h); x.fillRect(px, base - h, 26, 4); glow(x, px + 26, base - h + 8, 70, 'rgba(255,190,90,.55)'); x.fillStyle = '#ffd28a'; x.fillRect(px + 20, base - h + 3, 12, 5); }
  function wires(x, w, y, r) { x.strokeStyle = '#111'; x.lineWidth = 1.5; for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(0, y + k * 6); x.quadraticCurveTo(w / 2, y + k * 6 + 26, w, y + k * 6); x.stroke(); } for (let i = 0; i < 3; i++) { const sx = w * (0.2 + r() * 0.6); x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(sx, y + 16); x.lineTo(sx - 4, y + 34); x.moveTo(sx, y + 16); x.lineTo(sx + 5, y + 32); x.stroke(); x.fillStyle = pick(r, ['#fff', '#e11d48', '#111']); x.fillRect(sx - 9, y + 33, 9, 5); x.fillRect(sx + 2, y + 31, 9, 5); } } // sneakers on the power line
  function fence(x, w, y0, y1) { x.strokeStyle = 'rgba(180,186,196,.55)'; x.lineWidth = 1; for (let i = -400; i < w; i += 9) { x.beginPath(); x.moveTo(i, y1); x.lineTo(i + (y1 - y0), y0); x.stroke(); x.beginPath(); x.moveTo(i + (y1 - y0), y1); x.lineTo(i, y0); x.stroke(); } x.fillStyle = '#8b9099'; x.fillRect(0, y0 - 2, w, 3); for (let i = 0; i < w; i += 90) x.fillRect(i, y0, 3, y1 - y0); }
  function car(x, cx, base, col, r) { x.fillStyle = col; x.beginPath(); x.moveTo(cx, base - 12); x.lineTo(cx + 18, base - 26); x.lineTo(cx + 62, base - 26); x.lineTo(cx + 80, base - 12); x.lineTo(cx + 96, base - 10); x.lineTo(cx + 96, base); x.lineTo(cx - 4, base); x.closePath(); x.fill(); x.fillStyle = '#1b2330'; x.fillRect(cx + 22, base - 23, 18, 10); x.fillRect(cx + 44, base - 23, 16, 10); x.fillStyle = '#0a0a0a'; for (const k of [16, 76]) { x.beginPath(); x.arc(cx + k, base, 9, 0, 7); x.fill(); x.fillStyle = '#c9c9c9'; x.beginPath(); x.arc(cx + k, base, 5, 0, 7); x.fill(); x.fillStyle = '#0a0a0a'; } if (r() < 0.4) { x.fillStyle = '#ffe9a8'; x.fillRect(cx + 90, base - 10, 5, 3); } }
  function store(x, sx, base, name, r) {
    bricks(x, sx, base - 150, 230, 150, '#5b3a2e'); x.fillStyle = '#121418'; x.fillRect(sx + 20, base - 90, 190, 90); x.fillStyle = 'rgba(255,240,180,.75)'; x.fillRect(sx + 26, base - 84, 120, 60);
    for (let i = 0; i < 18; i++) { x.fillStyle = pick(r, ['#e11d48', '#facc15', '#22c55e', '#3b82f6', '#f97316']); x.fillRect(sx + 30 + (i % 6) * 19, base - 80 + (i / 6 | 0) * 19, 12, 14); }
    x.fillStyle = '#2b2b2b'; for (let k = 0; k < 14; k++) x.fillRect(sx + 26 + k * 9, base - 84, 2, 60);
    glow(x, sx + 115, base - 118, 120, 'rgba(255,40,80,.35)'); x.font = 'bold 26px Impact, sans-serif'; x.fillStyle = '#ff2b55'; x.textAlign = 'center'; x.fillText(name, sx + 115, base - 108); x.textAlign = 'left';
    x.font = 'bold 11px sans-serif'; x.fillStyle = '#7dff6a'; x.fillText('EBT ✓  LOTTO  ATM', sx + 30, base - 6); x.fillStyle = '#ffe23b'; x.fillText('OPEN', sx + 160, base - 50);
  }

  // ---------- the outside spots ----------
  function street(o) {
    return (x, w, h, r) => {
      sky(x, w, h, o.sky || '#0b0d1a', o.sky2 || '#2a2140'); for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.5 + ')'; x.fillRect(r() * w, r() * h * 0.3, 1.3, 1.3); }
      x.fillStyle = 'rgba(255,240,200,.85)'; x.beginPath(); x.arc(w * 0.83, h * 0.12, 13, 0, 7); x.fill();
      const base = h * 0.86;
      if (o.style === 'projects') { for (let i = 0; i < w; i += 170) { const th = 230 + r() * 110; bricks(x, i, base - th, 140, th, pick(r, ['#7a3b2a', '#8a4a32', '#6e3a2c'])); windows(x, i, base - th, 140, th, r, 0.4, true); } }
      else if (o.style === 'brownstone') { for (let i = 0; i < w; i += 96) { const th = 150 + r() * 40; x.fillStyle = pick(r, ['#5a3b2a', '#4e3326', '#6a4632']); x.fillRect(i, base - th, 92, th); windows(x, i, base - th, 92, th - 30, r, 0.45, false); x.fillStyle = '#3a2a20'; for (let s = 0; s < 6; s++) x.fillRect(i + 30 - s * 2, base - 36 + s * 6, 32 + s * 4, 6); x.fillStyle = '#1a1a1a'; x.fillRect(i + 36, base - 66, 20, 30); } }
      else if (o.style === 'rowhouse') { for (let i = 0; i < w; i += 70) { const th = 110 + r() * 20; bricks(x, i, base - th, 68, th, pick(r, ['#8a3b2a', '#7a2f24', '#93452f'])); windows(x, i, base - th, 68, th - 20, r, 0.4, r() < 0.5); x.fillStyle = '#eaeaea'; x.fillRect(i + 10, base - 18, 40, 4); x.fillRect(i + 14, base - 12, 32, 4); x.fillStyle = pick(r, ['#1d4ed8', '#111', '#7f1d1d']); x.fillRect(i + 22, base - 52, 16, 34); } }
      else if (o.style === 'shotgun') { for (let i = 0; i < w; i += 120) { const col = pick(r, ['#7fb3a5', '#e7c26b', '#c9776a', '#9aa3c9', '#e6e1d3', '#a8c97f']); x.fillStyle = col; x.fillRect(i + 10, base - 110, 100, 110); x.fillStyle = '#3a2a20'; x.beginPath(); x.moveTo(i + 4, base - 110); x.lineTo(i + 60, base - 150); x.lineTo(i + 116, base - 110); x.fill(); x.fillStyle = '#f5f0e6'; for (let k = 0; k < 4; k++) x.fillRect(i + 14 + k * 30, base - 80, 4, 80); x.fillRect(i + 10, base - 84, 100, 4); x.fillStyle = '#20242c'; x.fillRect(i + 26, base - 70, 18, 34); x.fillRect(i + 70, base - 70, 18, 34); glow(x, i + 60, base - 90, 30, 'rgba(255,200,120,.25)'); } }
      else if (o.style === 'bungalow') { for (let i = 0; i < w; i += 150) { x.fillStyle = pick(r, ['#d8c9a8', '#b9cbd8', '#e3b8a0', '#c8d8b0']); x.fillRect(i + 10, base - 80, 130, 80); x.fillStyle = '#5a3a2a'; x.beginPath(); x.moveTo(i, base - 80); x.lineTo(i + 75, base - 112); x.lineTo(i + 150, base - 80); x.fill(); x.fillStyle = '#1b1f28'; x.fillRect(i + 30, base - 60, 26, 22); x.fillRect(i + 94, base - 60, 26, 22); x.fillStyle = '#2b2b2b'; for (let k = 0; k < 6; k++) x.fillRect(i + 30 + k * 5, base - 60, 1, 22); }
        for (let i = 40; i < w; i += 260) { x.fillStyle = '#3a2a1a'; x.fillRect(i, base - 260, 5, 260); for (let k = 0; k < 7; k++) { x.save(); x.translate(i + 2, base - 260); x.rotate(-1.4 + k * 0.45); x.fillStyle = '#1f3d22'; x.beginPath(); x.ellipse(28, 0, 30, 6, 0, 0, 7); x.fill(); x.restore(); } } }
      else { for (let i = 0; i < w; i += 120) { const th = 120 + r() * 120; bricks(x, i, base - th, 116, th, pick(r, ['#6a3a2c', '#4a4a52', '#7a5a3a'])); windows(x, i, base - th, 116, th, r, 0.35, true); } }
      if (o.store) store(x, w * 0.36, base, o.store, r);
      if (o.fence) fence(x, w, base - 70, base);
      graffiti(x, w, base - 90, base - 10, r, o.tags || 8);
      wires(x, w, h * 0.22, r);
      for (let i = 0; i < 3; i++) streetlight(x, w * (0.1 + i * 0.33) + r() * 40, base, 190);
      x.fillStyle = '#6d6f74'; x.fillRect(0, base, w, h - base); x.fillStyle = '#55575c'; for (let i = 0; i < w; i += 40) x.fillRect(i, base, 1, h - base);
      for (let i = 0; i < (o.cars || 3); i++) car(x, r() * (w - 100), h - 4, pick(r, ['#7f1d1d', '#111827', '#1e3a8a', '#e5e7eb', '#4d7c0f', '#6b21a8', '#b45309']), r);
      if (o.extra) o.extra(x, w, h, r, base);
    };
  }

  // the worst blocks: boarded-up houses, fiends peeking out the windows, burnt-out car, trash everywhere
  function boarded(o) {
    return (x, w, h, r) => {
      sky(x, w, h, o.sky || '#07080f', o.sky2 || '#1c1626'); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.4 + ')'; x.fillRect(r() * w, r() * h * 0.25, 1.2, 1.2); }
      const base = h * 0.86;
      for (let i = 0; i < w; i += 128) {
        const col = pick(r, ['#5d4f45', '#6b6157', '#4f4840', '#6e5a4a', '#575d63']), th = 120 + r() * 40, burnt = r() < 0.2;
        x.fillStyle = burnt ? '#2a2522' : col; x.fillRect(i + 6, base - th, 116, th);
        x.fillStyle = '#2b2623'; x.beginPath(); x.moveTo(i, base - th); x.lineTo(i + 64, base - th - 40 - r() * 10); x.lineTo(i + 128, base - th); x.fill();
        if (burnt) { for (let k = 0; k < 6; k++) { x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(i + 20 + r() * 90, base - th + r() * 40, 20, 30, 0, 0, 7); x.fill(); } }
        for (let row = 0; row < 2; row++) for (let c = 0; c < 2; c++) {
          const wx = i + 20 + c * 52, wy = base - th + 18 + row * 52;
          if (r() < 0.55) { x.fillStyle = '#c9a66b'; x.fillRect(wx, wy, 36, 36); x.strokeStyle = '#8a6d3b'; x.lineWidth = 2; x.strokeRect(wx, wy, 36, 36); x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + 36, wy + 36); x.moveTo(wx + 36, wy); x.lineTo(wx, wy + 36); x.stroke(); x.fillStyle = '#333'; for (const [a, b] of [[3, 3], [30, 3], [3, 30], [30, 30]]) x.fillRect(wx + a, wy + b, 3, 3); }
          else { x.fillStyle = '#0b0b0f'; x.fillRect(wx, wy, 36, 36);
            if (r() < 0.6) { // somebody peeking out
              const hx = wx + 10 + r() * 16, hy = wy + 16; x.fillStyle = '#1c1512'; x.beginPath(); x.arc(hx, hy, 9, 0, 7); x.fill(); x.fillRect(hx - 12, hy + 7, 24, 14);
              x.fillStyle = '#f2f2e8'; x.beginPath(); x.arc(hx - 3, hy - 1, 2.2, 0, 7); x.arc(hx + 3, hy - 1, 2.2, 0, 7); x.fill(); x.fillStyle = '#000'; x.fillRect(hx - 3.5, hy - 1.5, 1.2, 1.2); x.fillRect(hx + 2.5, hy - 1.5, 1.2, 1.2);
              if (r() < 0.5) { x.fillStyle = '#d9c9a0'; x.fillRect(hx + 9, wy, 6, 30); } // curtain pulled back
            }
            x.strokeStyle = 'rgba(220,220,220,.5)'; x.lineWidth = 1; x.beginPath(); x.moveTo(wx + 4, wy + 30); x.lineTo(wx + 20, wy + 12); x.lineTo(wx + 32, wy + 26); x.stroke(); }
        }
        x.fillStyle = '#c9a66b'; x.fillRect(i + 52, base - 44, 26, 44); x.fillStyle = '#8a6d3b'; x.fillRect(i + 52, base - 30, 26, 3);
        x.fillStyle = '#e11d48'; x.font = 'bold 9px sans-serif'; x.fillText(pick(r, ['NO TRESPASSING', 'CONDEMNED', 'KEEP OUT', 'FOR SALE', 'CITY OF ' + (o.city || 'DETROIT')]), i + 14, base - th - 4);
      }
      fence(x, w, base - 52, base); graffiti(x, w, base - 70, base - 8, r, 14); wires(x, w, h * 0.2, r);
      streetlight(x, w * 0.3, base, 180); x.fillStyle = 'rgba(0,0,0,.5)'; x.fillRect(w * 0.7, base - 180, 4, 180); // one light busted
      x.fillStyle = '#5f6066'; x.fillRect(0, base, w, h - base);
      // trash, tires, a burnt-out car on blocks
      for (let i = 0; i < 26; i++) { x.fillStyle = pick(r, ['#111', '#2b2b2b', '#e5e7eb', '#7c2d12', '#14532d']); x.beginPath(); x.ellipse(r() * w, base + 6 + r() * (h - base - 10), 6 + r() * 10, 4 + r() * 5, 0, 0, 7); x.fill(); }
      const cx = w * 0.55; x.fillStyle = '#2a2420'; x.beginPath(); x.moveTo(cx, h - 18); x.lineTo(cx + 18, h - 34); x.lineTo(cx + 64, h - 34); x.lineTo(cx + 84, h - 18); x.lineTo(cx + 96, h - 16); x.lineTo(cx + 96, h - 8); x.lineTo(cx - 4, h - 8); x.fill(); x.fillStyle = '#555'; x.fillRect(cx + 8, h - 8, 10, 8); x.fillRect(cx + 70, h - 8, 10, 8);
    };
  }
  // ---------- inside: card houses, basements, kitchens ----------
  function house(o) {
    return (x, w, h, r) => {
      const wall = o.wall || '#8a7a5a'; x.fillStyle = wall; x.fillRect(0, 0, w, h);
      if (o.panel) { for (let i = 0; i < w; i += 18) { x.fillStyle = 'rgba(0,0,0,' + (0.1 + r() * 0.15) + ')'; x.fillRect(i, 0, 2, h); } x.fillStyle = 'rgba(60,30,10,.35)'; x.fillRect(0, 0, w, h); }
      if (o.paper) { for (let i = 0; i < w; i += 24) for (let j = 0; j < h; j += 24) { x.fillStyle = 'rgba(255,255,255,.07)'; x.beginPath(); x.arc(i + 12, j + 12, 5, 0, 7); x.fill(); } for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(80,60,30,.25)'; x.beginPath(); x.ellipse(r() * w, r() * h * 0.5, 30 + r() * 40, 20 + r() * 30, 0, 0, 7); x.fill(); } } // water stains
      for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(r() * w, r() * h * 0.7, 2 + r() * 30, 1 + r() * 3); } // cracks
      // windows with bars, night outside
      for (let k = 0; k < 2; k++) { const wx = w * (0.15 + k * 0.5) + r() * 60, wy = h * 0.22; x.fillStyle = '#0d1020'; x.fillRect(wx, wy, 110, 90); glow(x, wx + 80, wy + 30, 40, 'rgba(255,190,90,.35)'); x.fillStyle = '#20232c'; for (let b = 0; b < 8; b++) x.fillRect(wx + b * 14, wy, 3, 90); x.fillRect(wx, wy + 44, 110, 3); x.fillStyle = 'rgba(240,240,220,.55)'; x.fillRect(wx - 10, wy - 8, 20, 106); x.fillRect(wx + 100, wy - 8, 20, 106); }
      // pictures, a TV, a calendar, a mirror with a crack
      x.fillStyle = '#2a1a12'; x.fillRect(w * 0.42, h * 0.2, 60, 74); x.fillStyle = '#c9b48a'; x.fillRect(w * 0.42 + 5, h * 0.2 + 5, 50, 64); x.fillStyle = '#6b4b2b'; x.beginPath(); x.arc(w * 0.42 + 30, h * 0.2 + 30, 13, 0, 7); x.fill(); x.fillRect(w * 0.42 + 18, h * 0.2 + 44, 24, 22);
      x.fillStyle = '#111'; x.fillRect(w * 0.72, h * 0.5, 120, 80); x.fillStyle = '#2563eb'; x.fillRect(w * 0.72 + 6, h * 0.5 + 6, 108, 62); glow(x, w * 0.72 + 60, h * 0.5 + 40, 110, 'rgba(80,140,255,.25)'); x.fillStyle = '#3a2a1a'; x.fillRect(w * 0.7, h * 0.5 + 80, 160, 60);
      x.fillStyle = '#f5f5f5'; x.fillRect(w * 0.08, h * 0.5, 34, 44); x.fillStyle = '#dc2626'; x.fillRect(w * 0.08, h * 0.5, 34, 9);
      // couch with a sheet on it
      x.fillStyle = o.couch || '#5b3a2a'; x.fillRect(w * 0.3, h * 0.66, 200, 70); x.fillRect(w * 0.3 - 16, h * 0.6, 22, 76); x.fillRect(w * 0.3 + 194, h * 0.6, 22, 76); x.fillStyle = 'rgba(230,220,200,.5)'; x.fillRect(w * 0.3 + 20, h * 0.64, 120, 40);
      // a string of Christmas lights left up all year
      for (let i = 0; i < w; i += 22) { const yy = h * 0.08 + Math.sin(i / 60) * 8; glow(x, i, yy, 10, pick(r, ['rgba(255,60,60,.8)', 'rgba(60,255,90,.8)', 'rgba(80,140,255,.8)', 'rgba(255,220,60,.8)'])); }
      // a bare bulb
      glow(x, w * 0.58, h * 0.06, 80, 'rgba(255,220,150,.35)');
      if (o.sign) { x.font = 'bold 22px Impact, sans-serif'; x.fillStyle = '#ffe23b'; x.fillText(o.sign, w * 0.05, h * 0.16); }
      if (o.extra) o.extra(x, w, h, r);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, h * 0.9, w, h * 0.1); // baseboard shadow
    };
  }
  // ---------- locked up: day rooms (two tiers of cells around a pod) and the cell itself ----------
  function cinder(x, w, y0, y1, col, bh) { x.fillStyle = col; x.fillRect(0, y0, w, y1 - y0); x.fillStyle = 'rgba(0,0,0,.16)'; for (let yy = y0, row = 0; yy < y1; yy += bh, row++) { x.fillRect(0, yy, w, 1.5); for (let xx = (row % 2) * bh; xx < w; xx += bh * 2) x.fillRect(xx, yy, 1.5, bh); } }
  function stencil(x, t, px, py, size, col) { x.font = 'bold ' + size + 'px Impact, sans-serif'; x.fillStyle = col || '#111'; x.fillText(t, px, py); }
  function sign(x, px, py, sw, sh, bg, fg, lines) { x.fillStyle = bg; x.fillRect(px, py, sw, sh); x.strokeStyle = '#111'; x.lineWidth = 2; x.strokeRect(px, py, sw, sh); x.fillStyle = fg; x.textAlign = 'center'; lines.forEach((l, i) => { x.font = 'bold ' + (i ? 9 : 12) + 'px sans-serif'; x.fillText(l, px + sw / 2, py + 15 + i * 12); }); x.textAlign = 'left'; }
  function cellDoor(x, dx, dy, dw, dh, r, num, steel) {
    x.fillStyle = steel; x.fillRect(dx, dy, dw, dh); x.strokeStyle = 'rgba(0,0,0,.55)'; x.lineWidth = 2; x.strokeRect(dx, dy, dw, dh);
    x.fillStyle = '#0b0d12'; x.fillRect(dx + dw * 0.35, dy + dh * 0.12, dw * 0.3, dh * 0.34); // the slit window
    if (r() < 0.45) { const hx = dx + dw * 0.5, hy = dy + dh * 0.3; x.fillStyle = pick(r, ['#2a1b12', '#5a3a24', '#3b2516', '#c08a62']); x.beginPath(); x.arc(hx, hy, dw * 0.1, 0, 7); x.fill(); x.fillStyle = '#eee'; x.fillRect(hx - 3, hy - 1, 2, 2); x.fillRect(hx + 1, hy - 1, 2, 2); } // somebody looking out
    x.fillStyle = '#3a3d44'; x.fillRect(dx + dw * 0.25, dy + dh * 0.62, dw * 0.5, 4); // the tray slot
    stencil(x, num, dx + 3, dy - 3, 10, '#1b1b1b');
  }
  function dayroom(o) {
    return (x, w, h, r) => {
      cinder(x, w, 0, h, o.wall || '#c9c2ad', 18);
      x.save(); x.translate(0, h * 0.4); h = h * 0.6; // the camera only sees the low part of the wall: keep it all down there
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, w, h * 0.05); // ceiling shadow
      const up = h * 0.1, low = h * 0.5, dh = h * 0.28, steel = o.steel || '#7c8a96';
      let n = 100 + (r() * 100 | 0);
      for (let i = 30; i < w - 40; i += 64) { if (o.booth && i > w * 0.42 && i < w * 0.62) continue; cellDoor(x, i, up, 40, dh, r, (o.pod || 'B') + (n++), steel); cellDoor(x, i, low, 40, dh, r, (o.pod || 'B') + (n + 40), steel); }
      // the upper tier walkway and its railing
      x.fillStyle = '#6b7280'; x.fillRect(0, up + dh, w, 6); x.strokeStyle = o.rail || '#e5b800'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, up + dh - 26); x.lineTo(w, up + dh - 26); x.stroke(); x.lineWidth = 1.5; for (let i = 0; i < w; i += 14) { x.beginPath(); x.moveTo(i, up + dh - 26); x.lineTo(i, up + dh); x.stroke(); }
      // the stairs up to the tier
      x.strokeStyle = '#4b5563'; x.lineWidth = 4; for (let k = 0; k < 9; k++) { x.beginPath(); x.moveTo(w * 0.33 + k * 12, low + dh - k * (dh / 9)); x.lineTo(w * 0.33 + k * 12 + 12, low + dh - k * (dh / 9)); x.stroke(); } x.strokeStyle = o.rail || '#e5b800'; x.lineWidth = 2; x.beginPath(); x.moveTo(w * 0.33, low + dh - 22); x.lineTo(w * 0.33 + 108, up + dh - 22); x.stroke();
      // the control booth: tinted glass, a CO in there watching
      if (o.booth) { const bx = w * 0.44, by = h * 0.18, bw = w * 0.16, bh2 = h * 0.4; x.fillStyle = '#2f3640'; x.fillRect(bx - 8, by - 8, bw + 16, bh2 + 16); x.fillStyle = '#16303a'; x.fillRect(bx, by, bw, bh2); x.fillStyle = 'rgba(120,200,230,.18)'; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + bw * 0.4, by); x.lineTo(bx, by + bh2 * 0.6); x.fill();
        x.fillStyle = '#0b0b0b'; x.beginPath(); x.arc(bx + bw * 0.6, by + bh2 * 0.55, 12, 0, 7); x.fill(); x.fillRect(bx + bw * 0.6 - 16, by + bh2 * 0.55 + 10, 32, 30); stencil(x, 'CONTROL', bx + bw * 0.28, by - 14, 16, '#e5e7eb'); for (let k = 0; k < 5; k++) { x.fillStyle = pick(r, ['#ef4444', '#22c55e', '#facc15']); x.fillRect(bx + 8 + k * 10, by + bh2 - 14, 5, 5); } }
      // the TV in a cage, the phones, the rules
      const tx = w * (o.booth ? 0.7 : 0.48), ty = h * 0.04; x.fillStyle = '#111'; x.fillRect(tx, ty, 90, 56); x.fillStyle = pick(r, ['#2563eb', '#16a34a', '#b45309']); x.fillRect(tx + 5, ty + 5, 80, 44); glow(x, tx + 45, ty + 28, 80, 'rgba(90,150,255,.25)'); x.strokeStyle = '#9ca3af'; x.lineWidth = 1.5; for (let k = 0; k <= 90; k += 10) { x.beginPath(); x.moveTo(tx + k, ty - 4); x.lineTo(tx + k, ty + 60); x.stroke(); }
      for (let k = 0; k < 4; k++) { const px = w * 0.06 + k * 34, py = low + dh * 0.35; x.fillStyle = '#9ca3af'; x.fillRect(px, py, 24, 42); x.fillStyle = '#111'; x.fillRect(px + 4, py + 6, 16, 14); x.fillRect(px + 2, py + 24, 6, 16); x.strokeStyle = '#111'; x.beginPath(); x.moveTo(px + 5, py + 40); x.quadraticCurveTo(px + 12, py + 56, px + 18, py + 44); x.stroke(); }
      stencil(x, 'INMATE PHONES · ALL CALLS RECORDED', w * 0.05, low + dh * 0.3, 11, '#111');
      sign(x, w * 0.83, low + 6, 110, 52, '#fff', '#b91c1c', ['NO GAMBLING', 'VIOLATORS WILL BE', 'WRITTEN UP']);
      sign(x, w * 0.24, low + 8, 104, 40, '#facc15', '#111', ['COUNT TIME', '6 · 11 · 4 · 10']);
      sign(x, w * 0.66, low + 12, 96, 40, '#fff', '#1d4ed8', ['STAY OFF', 'THE TIER']);
      if (o.mural) { stencil(x, o.mural, w * 0.86, up + dh * 0.6, 22, o.muralCol || '#1e3a8a'); }
      // scratched-in names and tags, low on the wall
      x.globalAlpha = 0.55; for (let i = 0; i < 12; i++) stencil(x, pick(r, ['FREE BIG MIKE', 'BLOCC', 'DAYS LEFT 312', 'MOB', 'PRAY', 'BIG HOMIE', 'EASTSIDE', '♠ KING', 'FREE ’EM ALL', 'OTF', 'DUKE WAS HERE']), r() * w, low + dh + 8 + r() * (h * 0.1), 9 + r() * 5, '#3a3a3a'); x.globalAlpha = 1;
      // the yellow line nobody is supposed to cross
      x.fillStyle = '#e5b800'; x.fillRect(0, h * 0.93, w, 5);
      for (let i = 0; i < w; i += 200) glow(x, i + 100, h * 0.02, 120, 'rgba(230,245,255,.22)'); // fluorescent lights
      x.restore();
    };
  }
  function cellwall(o) {
    return (x, w, h, r) => {
      cinder(x, w, 0, h, o.wall || '#b9b3a2', 16);
      x.save(); x.translate(0, h * 0.4); h = h * 0.6; // the camera only sees the low part of the wall: keep it all down there
      // the bars: a whole stretch of the wall is the front of the cell, the tier and the cells across from it behind
      const bx0 = w * 0.32, bx1 = w * 0.68; x.fillStyle = '#1c1f26'; x.fillRect(bx0, 0, bx1 - bx0, h);
      x.fillStyle = '#4b5563'; x.fillRect(bx0, h * 0.62, bx1 - bx0, 8); // the tier floor across
      for (let i = bx0 + 10; i < bx1; i += 46) { x.fillStyle = '#2a2f38'; x.fillRect(i, h * 0.18, 34, h * 0.44); x.strokeStyle = '#6b7280'; x.lineWidth = 2; for (let k = 4; k < 34; k += 7) { x.beginPath(); x.moveTo(i + k, h * 0.18); x.lineTo(i + k, h * 0.62); x.stroke(); } if (r() < 0.5) { x.fillStyle = pick(r, ['#2a1b12', '#5a3a24', '#c08a62']); x.beginPath(); x.arc(i + 17, h * 0.34, 7, 0, 7); x.fill(); x.fillStyle = '#c2410c'; x.fillRect(i + 9, h * 0.38, 16, 18); } }
      for (let i = bx0; i < bx1; i += 90) glow(x, i + 45, h * 0.12, 50, 'rgba(255,230,170,.35)');
      x.fillStyle = '#8b9098'; for (let i = bx0; i < bx1; i += 22) x.fillRect(i, 0, 6, h); x.fillRect(bx0, h * 0.3, bx1 - bx0, 7); x.fillRect(bx0, h * 0.75, bx1 - bx0, 7); x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = bx0; i < bx1; i += 22) x.fillRect(i + 1, 0, 1.5, h);
      // the slit window
      const sx = w * 0.12; x.fillStyle = '#2f3640'; x.fillRect(sx - 4, h * 0.12, 26, h * 0.42); x.fillStyle = o.night ? '#0c1526' : '#9fc4e8'; x.fillRect(sx, h * 0.14, 18, h * 0.38);
      // tally marks, pictures taped up, a calendar crossed off, a shelf with soups
      x.strokeStyle = '#2b2b2b'; x.lineWidth = 2; for (let g = 0; g < 9; g++) { const gx = w * 0.18 + (g % 5) * 30, gy = h * 0.2 + (g / 5 | 0) * 34; for (let k = 0; k < 4; k++) { x.beginPath(); x.moveTo(gx + k * 5, gy); x.lineTo(gx + k * 5, gy + 20); x.stroke(); } x.beginPath(); x.moveTo(gx - 3, gy + 16); x.lineTo(gx + 20, gy + 4); x.stroke(); }
      for (let i = 0; i < 6; i++) { const px = w * 0.72 + i * 34 + r() * 8, py = h * 0.22 + r() * 30; x.save(); x.translate(px, py); x.rotate((r() - 0.5) * 0.3); x.fillStyle = '#f5f5f4'; x.fillRect(0, 0, 26, 34); x.fillStyle = pick(r, ['#7c4a2a', '#3b82f6', '#a16207', '#be185d', '#15803d']); x.fillRect(3, 3, 20, 22); x.fillStyle = 'rgba(255,255,200,.7)'; x.fillRect(8, -3, 10, 6); x.restore(); }
      x.fillStyle = '#fff'; x.fillRect(w * 0.88, h * 0.5, 54, 48); x.fillStyle = '#dc2626'; x.fillRect(w * 0.88, h * 0.5, 54, 10); x.strokeStyle = '#dc2626'; x.lineWidth = 1.5; for (let k = 0; k < 20; k++) { const cx = w * 0.88 + 4 + (k % 7) * 7, cy = h * 0.5 + 14 + (k / 7 | 0) * 10; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + 5, cy + 6); x.moveTo(cx + 5, cy); x.lineTo(cx, cy + 6); x.stroke(); }
      x.fillStyle = '#6b7280'; x.fillRect(w * 0.76, h * 0.56, 120, 6); for (let k = 0; k < 6; k++) { x.fillStyle = pick(r, ['#dc2626', '#f97316', '#facc15']); x.fillRect(w * 0.76 + 4 + k * 19, h * 0.56 - 16, 16, 16); }
      stencil(x, o.scratch || 'FREE ME', w * 0.04, h * 0.7, 20, '#3a3a3a'); stencil(x, 'GOD GOT ME', w * 0.8, h * 0.82, 16, '#3a3a3a'); stencil(x, (o.cell || 'C-14'), bx0 + 6, h * 0.08, 18, '#e5e7eb');
      glow(x, w * 0.5, h * 0.03, 160, 'rgba(255,240,200,.18)');
      x.restore();
    };
  }
  // ---------- floors ----------
  const FL = {
    jail: (x, w, h) => { x.fillStyle = '#8d9590'; x.fillRect(0, 0, w, h); const r = R(21); for (let i = 0; i < 3000; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.06 + ')'; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 12; i++) { const g = x.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 60); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < w; i += 64) x.fillRect(i, 0, 2, h); for (let j = 0; j < h; j += 64) x.fillRect(0, j, w, 2); },
    cellfloor: (x, w, h) => { x.fillStyle = '#5f6362'; x.fillRect(0, 0, w, h); const r = R(23); for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.1 + ')'; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(40,30,20,.18)'; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 40, 10 + r() * 20, r() * 3, 0, 7); x.fill(); } x.fillStyle = '#2b2d2f'; x.beginPath(); x.arc(w * 0.5, h * 0.5, 10, 0, 7); x.fill(); x.strokeStyle = '#111'; for (let k = -6; k <= 6; k += 4) { x.beginPath(); x.moveTo(w * 0.5 + k, h * 0.5 - 8); x.lineTo(w * 0.5 + k, h * 0.5 + 8); x.stroke(); } },
    asphalt: (x, w, h) => { x.fillStyle = '#2b2c30'; x.fillRect(0, 0, w, h); const r = R(3); for (let i = 0; i < 6000; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.06 + ')'; x.fillRect(r() * w, r() * h, 2, 2); } x.fillStyle = 'rgba(255,214,0,.55)'; for (let i = 0; i < w; i += 60) x.fillRect(i, h * 0.82, 34, 6); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(r() * w, r() * h); x.lineTo(r() * w, r() * h); x.stroke(); } for (let i = 0; i < 6; i++) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 30, 8 + r() * 12, 0, 0, 7); x.fill(); } },
    concrete: (x, w, h) => { x.fillStyle = '#7b7d80'; x.fillRect(0, 0, w, h); const r = R(9); for (let i = 0; i < 4000; i++) { x.fillStyle = 'rgba(0,0,0,' + r() * 0.08 + ')'; x.fillRect(r() * w, r() * h, 2, 2); } x.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < w; i += 96) { x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.arc(r() * w, r() * h, 3 + r() * 4, 0, 7); x.fill(); } }, // old gum spots
    linoleum: (x, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? '#cfc6b0' : '#4a3f35'; x.fillRect(i * 32, j * 32, 32, 32); } const r = R(5); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(60,40,20,' + (0.1 + r() * 0.2) + ')'; x.beginPath(); x.ellipse(r() * w, r() * h, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); x.fill(); } x.fillStyle = '#3a3026'; x.fillRect(w * 0.6, h * 0.3, 60, 40); },
    carpet: (x, w, h) => { x.fillStyle = '#6b5a45'; x.fillRect(0, 0, w, h); const r = R(7); for (let i = 0; i < 9000; i++) { x.fillStyle = 'rgba(' + (r() < 0.5 ? '0,0,0' : '255,255,255') + ',' + r() * 0.06 + ')'; x.fillRect(r() * w, r() * h, 1, 2); } for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(40,25,10,.3)'; x.beginPath(); x.ellipse(r() * w, r() * h, 14 + r() * 30, 10 + r() * 16, 0, 0, 7); x.fill(); } },
    lot: (x, w, h) => { x.fillStyle = '#2e2f33'; x.fillRect(0, 0, w, h); const r = R(17); for (let i = 0; i < 7000; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.05 + ')'; x.fillRect(r() * w, r() * h, 2, 2); } for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(r() * w, r() * h, 12 + r() * 36, 8 + r() * 18, r() * 3, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(240,240,235,.75)'; for (let i = 0; i < w; i += 64) { x.fillRect(i, 0, 5, h * 0.22); x.fillRect(i, h * 0.78, 5, h * 0.22); } x.fillStyle = 'rgba(255,214,0,.6)'; for (let i = 0; i < 6; i++) x.fillRect(r() * w, h * 0.3 + r() * h * 0.4, 30, 8); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; for (let i = 0; i < 10; i++) { x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); } },
    marble: (x, w, h) => { x.fillStyle = '#efece6'; x.fillRect(0, 0, w, h); const r = R(31); for (let i = 0; i < 60; i++) { x.strokeStyle = i % 6 ? 'rgba(120,120,130,.25)' : 'rgba(201,162,39,.7)'; x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 120; py += (r() - 0.5) * 120; x.lineTo(px, py); } x.stroke(); } x.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < w; i += 128) { x.fillRect(i, 0, 2, h); x.fillRect(0, i, w, 2); } },
    goldtile: (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#0b0b0f' : '#c9a227'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(255,240,180,.6)'; x.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); } },
    yard: (x, w, h) => { x.fillStyle = '#5a4a32'; x.fillRect(0, 0, w, h); const r = R(13); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(60,110,40,' + (0.3 + r() * 0.4) + ')'; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, 0, 0, 7); x.fill(); } }
  };
  const oldFloor = PL.floorPaint; PL.floorPaint = id => { const p = PL.byId(id); return (p.hood || p.lux) && FL[p.floor] ? (x, w, h) => FL[p.floor](x, w, h) : oldFloor(id); };

  // kind: house (inside, folding card table), street (outside, folding table), curb (dice on the curb, no table)
  const H = [
    // card houses
    ['h_det', 'Detroit card house (Eastside)', 0, 'house', 'linoleum', house({ wall: '#7d6b4a', panel: true, sign: 'NO CHEATIN IN MY HOUSE' })],
    ['h_chi', 'Southside Chicago basement', 600, 'house', 'carpet', house({ wall: '#5e5a50', panel: true, couch: '#2a3a5a', sign: 'BYOB' })],
    ['h_atl', 'Atlanta trap house kitchen', 900, 'house', 'linoleum', house({ wall: '#b8a98a', paper: true, sign: 'TRAP OR DIE' })],
    ['h_mem', 'Memphis shotgun house', 700, 'house', 'carpet', house({ wall: '#9a8a6a', paper: true, couch: '#6a2a2a' })],
    ['h_hou', 'Houston Fifth Ward front room', 800, 'house', 'carpet', house({ wall: '#6a6a7a', panel: true, couch: '#3a2a5a', sign: 'SCREWED UP' })],
    ['h_bal', 'Baltimore rowhouse basement', 800, 'house', 'linoleum', house({ wall: '#5a5048', panel: true })],
    ['h_nola', 'New Orleans shotgun kitchen', 900, 'house', 'linoleum', house({ wall: '#c9b07a', paper: true, couch: '#2a5a3a', sign: 'WHO DAT' })],
    ['h_stl', 'St. Louis Northside card house', 700, 'house', 'carpet', house({ wall: '#7a6a5a', paper: true })],
    ['h_cle', 'Cleveland Eastside front room', 600, 'house', 'carpet', house({ wall: '#8a7d6a', panel: true, couch: '#5a3a1a' })],
    ['h_mke', 'Milwaukee Northside basement', 600, 'house', 'linoleum', house({ wall: '#6a6050', panel: true })],
    ['h_bham', 'Birmingham back room', 600, 'house', 'carpet', house({ wall: '#a08a6a', paper: true })],
    ['h_jxn', 'Jackson, MS front room', 600, 'house', 'carpet', house({ wall: '#9a8060', paper: true, couch: '#7a4a2a' })],
    ['h_phl', 'Philly rowhouse living room', 800, 'house', 'carpet', house({ wall: '#7a6a6a', panel: true, sign: 'JAWN' })],
    ['h_nwk', 'Newark apartment', 700, 'house', 'linoleum', house({ wall: '#a0a090', paper: true })],
    ['h_oak', 'Oakland garage card game', 900, 'house', 'concrete', house({ wall: '#6a6a6a', panel: false, sign: 'TOWN BIZNESS' })],
    ['h_bx', 'Bronx project apartment', 900, 'house', 'linoleum', house({ wall: '#c8c0a8', paper: true, sign: 'DON’T TOUCH MY PLANTS' })],
    ['h_flint', 'Flint living room', 500, 'house', 'carpet', house({ wall: '#8a7a6a', paper: true, sign: 'BRING YO OWN WATER' })],
    // outside with a folding table
    ['s_bk', 'Brooklyn stoop (Bed-Stuy)', 0, 'street', 'concrete', street({ style: 'brownstone', store: 'DELI GROCERY', cars: 4 })],
    ['s_harlem', 'Harlem corner', 1000, 'street', 'concrete', street({ style: 'brownstone', store: 'LIQUORS', sky2: '#3a2a50' })],
    ['s_compton', 'Compton backyard', 1200, 'street', 'yard', street({ style: 'bungalow', fence: true, sky: '#1a1030', sky2: '#6a2a50' })],
    ['s_watts', 'Watts courtyard', 1000, 'street', 'concrete', street({ style: 'bungalow', fence: true, store: 'CHECKS CASHED' })],
    ['s_lb', 'Long Beach block party', 1300, 'street', 'asphalt', street({ style: 'bungalow', sky: '#2a1040', sky2: '#a04060', tags: 12 })],
    ['s_mia', 'Miami Liberty City corner store', 1100, 'street', 'concrete', street({ style: 'bungalow', store: 'FOOD STORE', sky: '#0a1a3a', sky2: '#c04a7a' })],
    ['s_dc', 'D.C. go-go block party', 1100, 'street', 'asphalt', street({ style: 'rowhouse', tags: 12 })],
    ['s_phl', 'Philly corner', 900, 'street', 'concrete', street({ style: 'rowhouse', store: 'CHINESE FOOD', cars: 4 })],
    ['s_chiw', 'Chicago West Side porch', 900, 'street', 'concrete', street({ style: 'other', fence: true })],
    ['s_bal', 'Baltimore stoop', 900, 'street', 'concrete', street({ style: 'rowhouse', cars: 2 })],
    ['s_qb', 'Queensbridge courtyard', 1200, 'street', 'concrete', street({ style: 'projects', fence: true })],
    ['s_cam', 'Camden corner', 800, 'street', 'asphalt', street({ style: 'rowhouse', store: 'GROCERY' })],
    ['s_rva', 'Richmond, VA front porch', 700, 'street', 'yard', street({ style: 'shotgun' })],
    ['s_gary', 'Gary, Indiana block', 700, 'street', 'asphalt', street({ style: 'other', cars: 1 })],
    ['s_nola', 'New Orleans 9th Ward porch', 1000, 'street', 'yard', street({ style: 'shotgun', sky2: '#5a2a4a' })],
    ['s_hou', 'Houston Third Ward driveway', 1100, 'street', 'asphalt', street({ style: 'bungalow', cars: 5 })],
    // the worst blocks (boarded-up houses, fiends in the windows, cops roll by)
    ['g_det', 'Boarded-up block (Detroit)', 0, 'curb', 'asphalt', boarded({ city: 'DETROIT' }), 1],
    ['g_bal', 'The bando (Baltimore)', 900, 'curb', 'asphalt', boarded({ city: 'BALTIMORE', sky2: '#2a1a2a' }), 1],
    ['g_chi', 'Trap street (Chicago)', 900, 'street', 'asphalt', boarded({ city: 'CHICAGO' }), 1],
    ['g_gary', 'Abandoned lot (Gary)', 700, 'street', 'yard', boarded({ city: 'GARY' }), 1],
    ['g_stl', 'Dead-end block (St. Louis)', 800, 'curb', 'asphalt', boarded({ city: 'ST. LOUIS', sky2: '#26201a' }), 1],
    ['g_flint', 'Bando porch (Flint)', 700, 'street', 'concrete', boarded({ city: 'FLINT' }), 1],
    // locked up: day rooms (steel tables bolted down) and playing right in the cell
    ['p_cook', 'County jail day room (Cook County)', 1500, 'prison', 'jail', dayroom({ wall: '#cbc4ae', steel: '#7c8a96', pod: 'D', booth: true })],
    ['p_rikers', 'Rikers Island day room', 1800, 'prison', 'jail', dayroom({ wall: '#b7c4b8', steel: '#5f7f8f', pod: 'C', rail: '#d1d5db', mural: 'STAY STRONG', muralCol: '#14532d' })],
    ['p_angola', 'State pen day room (Angola)', 1800, 'prison', 'jail', dayroom({ wall: '#d6cfb8', steel: '#8a6d4b', pod: 'A', booth: true, rail: '#1f2937', mural: 'ANGOLA', muralCol: '#7f1d1d' })],
    ['p_fed', 'Federal pen day room', 2000, 'prison', 'jail', dayroom({ wall: '#c3cbd6', steel: '#475569', pod: 'F', rail: '#e5b800', mural: 'U.S.P.', muralCol: '#1e3a8a' })],
    ['p_cell', 'In the cell (bunks & the toilet)', 1500, 'cell', 'cellfloor', cellwall({ wall: '#b9b3a2', cell: 'C-14', scratch: 'FREE ME' })],
    // parking lots & car meets: everybody's car is parked around the table
    ['l_meet', 'Car meet in the supercenter lot (Atlanta)', 1200, 'lot', 'lot', street({ style: 'bungalow', store: 'SUPERCENTER', cars: 6, sky: '#140a28', sky2: '#7a2a5a' })],
    ['l_gas', 'Gas station at 2 AM (Houston)', 1000, 'lot', 'lot', street({ style: 'other', store: 'GAS · LOTTO · BEER', cars: 3 })],
    ['l_wash', 'Hand car wash (Memphis)', 1000, 'lot', 'lot', street({ style: 'bungalow', store: 'HAND CAR WASH $10', cars: 4 })],
    ['l_rims', 'Rim shop lot (Miami)', 1300, 'lot', 'lot', street({ style: 'bungalow', store: 'RIMS & TIRES', cars: 5, sky2: '#c04a7a' })],
    ['l_chicken', 'Chicken spot parking lot (Detroit)', 900, 'lot', 'lot', street({ style: 'other', store: 'CHICKEN & FISH', cars: 3 })],
    ['l_liquor', 'Liquor store lot (Oakland)', 900, 'lot', 'lot', street({ style: 'bungalow', store: 'LIQUOR & DELI', cars: 4 })],
    ['l_slab', 'Slab parade lot (Houston Southside)', 1500, 'lot', 'lot', street({ style: 'shotgun', store: 'SWANGIN & BANGIN', cars: 6, sky2: '#5a2a7a' })],
    ['l_park', 'Projects parking lot (Chicago)', 900, 'lot', 'lot', street({ style: 'projects', fence: true, cars: 4 })],
    // the curb (dice)
    ['c_bk', 'Curb by the bodega (Brooklyn)', 0, 'curb', 'asphalt', street({ style: 'brownstone', store: 'BODEGA 24HR', cars: 4 })],
    ['c_sc', 'Curb by the liquor store (South Central)', 900, 'curb', 'asphalt', street({ style: 'bungalow', store: 'LIQUOR', sky2: '#7a3050' })],
    ['c_chi', 'Curb outside the projects (Chicago)', 900, 'curb', 'asphalt', street({ style: 'projects', fence: true })],
    ['c_atl', 'Curb on Bankhead (Atlanta)', 1000, 'curb', 'asphalt', street({ style: 'bungalow', store: 'WING SPOT' })],
    ['c_hou', 'Curb in the Third Ward (Houston)', 900, 'curb', 'asphalt', street({ style: 'shotgun', cars: 4 })],
    ['c_bal', 'Curb on the Avenue (Baltimore)', 900, 'curb', 'asphalt', street({ style: 'rowhouse', store: 'CARRY OUT' })],
    ['c_det', 'Curb by the chicken spot (Detroit)', 900, 'curb', 'asphalt', street({ style: 'other', store: 'CHICKEN & FISH' })],
    ['c_nola', 'Curb in the 9th Ward (New Orleans)', 1000, 'curb', 'asphalt', street({ style: 'shotgun', store: 'PO-BOYS' })],
    ['c_oak', 'Curb on East 14th (Oakland)', 1000, 'curb', 'asphalt', street({ style: 'bungalow', store: 'LIQUOR & DELI' })],
    ['c_phl', 'Curb on the block (North Philly)', 900, 'curb', 'asphalt', street({ style: 'rowhouse', store: 'STEAKS' })],
    ['c_mia', 'Curb in Overtown (Miami)', 1000, 'curb', 'asphalt', street({ style: 'bungalow', store: 'CUBAN SANDWICH', sky2: '#c04a7a' })]
  ];
  // ---------- top tier spots (Suspicious Bags) and the bootleg man's spots: mansions, penthouses, the yacht, VIP rooms ----------
  // Inside these you play on the real casino table (so your top-tier felt shows), not the folding table.
  function mansion(o) {
    return (x, w, h, r) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.wall2 || '#1a1208'); g.addColorStop(1, o.wall || '#3a2a10'); x.fillStyle = g; x.fillRect(0, 0, w, h);
      if (o.marble) for (let i = 0; i < 70; i++) { x.strokeStyle = i % 5 ? 'rgba(255,255,255,.12)' : 'rgba(255,204,51,.45)'; x.lineWidth = 1 + r() * 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 140; py += (r() - 0.5) * 90; x.lineTo(px, py); } x.stroke(); }
      for (let i = 0; i < w; i += 128) { x.fillStyle = o.trim || '#ffcc33'; x.fillRect(i, 0, 6, h); } x.fillRect(0, h * 0.62, w, 8); x.fillRect(0, h * 0.06, w, 5);
      // tall windows with the city lit up at night
      for (let k = 0; k < 4; k++) { const wx = 40 + k * 250 + r() * 30, wy = h * 0.12; x.fillStyle = '#0a0f24'; x.fillRect(wx, wy, 150, h * 0.46); for (let b = 0; b < 26; b++) { const bx = wx + r() * 140, bh = 20 + r() * 110; x.fillStyle = '#121a36'; x.fillRect(bx, wy + h * 0.46 - bh, 10 + r() * 18, bh); for (let q = 0; q < 6; q++) { x.fillStyle = r() < 0.5 ? '#ffd98a' : '#9fd3ff'; x.fillRect(bx + 2 + r() * 10, wy + h * 0.46 - bh + r() * bh, 2, 3); } }
        x.strokeStyle = o.trim || '#ffcc33'; x.lineWidth = 6; x.strokeRect(wx, wy, 150, h * 0.46); x.lineWidth = 2; x.beginPath(); x.moveTo(wx + 75, wy); x.lineTo(wx + 75, wy + h * 0.46); x.stroke(); }
      // gold-framed pictures, a chandelier glow, a sign
      for (let k = 0; k < 3; k++) { const px = 200 + k * 260, py = h * 0.66; x.fillStyle = o.trim || '#ffcc33'; x.fillRect(px, py, 70, 54); x.fillStyle = ['#7a0012', '#0f1d3d', '#123524'][k]; x.fillRect(px + 6, py + 6, 58, 42); x.fillStyle = '#ffcc33'; x.font = 'bold 22px Georgia'; x.textAlign = 'center'; x.fillText(['$', '♛', '♠'][k], px + 35, py + 35); }
      glow(x, w * 0.5, 0, 260, 'rgba(255,230,160,.35)');
      if (o.sign) { x.font = 'bold 34px Georgia, serif'; x.textAlign = 'center'; x.fillStyle = 'rgba(0,0,0,.5)'; x.fillText(o.sign, w * 0.5 + 3, h * 0.92 + 3); x.fillStyle = o.trim || '#ffcc33'; x.fillText(o.sign, w * 0.5, h * 0.92); }
      if (o.ice) for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(234,248,255,' + (0.4 + r() * 0.6) + ')'; x.fillRect(r() * w, h * 0.06 + r() * 8 - 4, 2, 2); x.fillRect(r() * w, h * 0.62 + r() * 10 - 5, 2, 2); }
    };
  }
  function yacht(o) {
    return (x, w, h, r) => { sky(x, w, h, o.sky || '#060a1e', o.sky2 || '#3a1a4a'); for (let i = 0; i < 90; i++) { x.fillStyle = 'rgba(255,255,255,' + r() * 0.7 + ')'; x.fillRect(r() * w, r() * h * 0.4, 1.4, 1.4); }
      x.fillStyle = '#0b1a3a'; x.fillRect(0, h * 0.55, w, h * 0.45); for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(255,220,150,' + r() * 0.4 + ')'; x.fillRect(r() * w, h * 0.56 + r() * h * 0.4, 20 + r() * 40, 2); }
      for (let b = 0; b < 40; b++) { const bx = r() * w, bh = 20 + r() * 90; x.fillStyle = '#0d1430'; x.fillRect(bx, h * 0.55 - bh, 14 + r() * 20, bh); for (let q = 0; q < 5; q++) { x.fillStyle = '#ffd98a'; x.fillRect(bx + r() * 14, h * 0.55 - r() * bh, 2, 3); } }
      x.fillStyle = '#f4f4f2'; x.fillRect(0, h * 0.78, w, h * 0.06); x.strokeStyle = '#e5e4e2'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, h * 0.7); x.lineTo(w, h * 0.7); x.stroke(); for (let i = 0; i < w; i += 60) x.fillRect(i, h * 0.7, 4, h * 0.08);
      if (o.sign) { x.font = 'bold 30px Georgia'; x.textAlign = 'center'; x.fillStyle = '#ffcc33'; x.fillText(o.sign, w / 2, h * 0.2); } };
  }
  const LUXR = [['Kingpin mansion card room', { wall: '#3a2a10', wall2: '#140d04', sign: 'KINGPIN', marble: 1 }, 'marble'], ['Penthouse (top floor)', { wall: '#1b1b22', wall2: '#07070a', trim: '#e5e4e2', sign: 'PENTHOUSE', ice: 1 }, 'marble'],
    ['VIP room in the club', { wall: '#2a0a2e', wall2: '#0a020c', trim: '#ffcc33', sign: 'VIP ONLY' }, 'goldtile'], ['Gold room', { wall: '#7a5a12', wall2: '#3a2a05', trim: '#fff0b0', sign: 'CASH RULES', marble: 1 }, 'goldtile'],
    ['Diamond room', { wall: '#1a2230', wall2: '#06080c', trim: '#eaf8ff', sign: 'VVS', ice: 1 }, 'marble'], ['Money room (stacks on the walls)', { wall: '#1f3a1a', wall2: '#0a1408', trim: '#ffcc33', sign: 'MONEY TALKS' }, 'goldtile'],
    ['Plug’s estate', { wall: '#2b1a0a', wall2: '#0e0803', trim: '#ffcc33', sign: 'THE PLUG', marble: 1 }, 'marble'], ['Boss office (top of the tower)', { wall: '#0f1d3d', wall2: '#050a18', trim: '#e5e4e2', sign: 'BOSS' }, 'marble'],
    ['Cigar lounge', { wall: '#3a1a0a', wall2: '#120803', trim: '#c9a227', sign: 'SMOKE ONLY' }, 'goldtile'], ['Jeweler’s back room', { wall: '#16161c', wall2: '#050507', trim: '#eaf8ff', sign: 'NO PHOTOS', ice: 1 }, 'marble']];
  const YACHTS = [['The yacht (night out on the water)', { sign: 'HOOD RICH' }], ['Yacht off Miami', { sky2: '#c04a7a', sign: 'SOUTH BEACH' }], ['Yacht in the harbor', { sky2: '#1a3a6a', sign: 'NO WORRIES' }], ['Yacht party', { sky2: '#6a1a5a', sign: 'BOTTLES UP' }], ['Yacht under the fireworks', { sky2: '#2a1a4a', sign: 'WE MADE IT' }]];
  const CITIES = ['Atlanta', 'Houston', 'Miami', 'Detroit', 'Chicago', 'Harlem', 'L.A.', 'Oakland', 'Memphis', 'New Orleans', 'Philly', 'Baltimore', 'D.C.', 'St. Louis', 'Vegas'];
  const LUXP = [], BG2 = root.BAGS, BL2 = root.BOOTLEG;
  for (let i = 0; i < 40; i++) { const id = 'lx_' + i; if (i % 8 === 7) { const Y = YACHTS[(i >> 3) % 5]; LUXP.push([id, Y[0], 0, yacht(Y[1]), 'marble']); } else { const R0 = LUXR[i % 10], c = CITIES[(i * 7) % 15]; LUXP.push([id, R0[0] + (i >= 10 ? ' (' + c + ')' : ''), 0, mansion(Object.assign({}, R0[1], i >= 10 ? { wall: ['#3a2a10', '#1b1b22', '#2a0a2e', '#0f1d3d', '#1f3a1a', '#3a1a0a'][i % 6] } : {})), R0[2]]); } if (BG2) BG2.add('room', id, BG2.tier(i)); }
  for (let i = 0; i < 100; i++) { const id = 'bl_' + i, bag = i >= 50, c = CITIES[i % 15];
    if (bag) { const R0 = LUXR[(i * 3) % 10]; LUXP.push([id, R0[0] + ' (bootleg, ' + c + ')', 0, i % 5 === 0 ? yacht(YACHTS[i % 5][1]) : mansion(Object.assign({}, R0[1], { trim: ['#ffcc33', '#e5e4e2', '#f0a98f', '#eaf8ff'][i % 4] })), R0[2]]); if (BG2) BG2.add('room', id, BG2.tier(i - 50)); }
    else LUXP.push([id, 'Bootleg spot: ' + ['card house', 'stoop', 'back porch', 'basement', 'corner'][i % 5] + ' in ' + c + ' #' + (i + 1), 0, [house({ wall: '#' + [i * 37 % 160 + 60, i * 53 % 120 + 50, i * 91 % 100 + 40].map(v => v.toString(16).padStart(2, '0')).join(''), panel: i % 2, paper: !(i % 2), sign: ['BOOTLEG HEAVEN', 'NO REFUNDS', 'FELL OFF THE TRUCK', 'CASH ONLY'][i % 4] }), street({ style: ['brownstone', 'bungalow', 'rowhouse', 'projects', 'shotgun'][i % 5], store: ['BOOTLEG DVDS', 'CELL PHONES', 'GOLD BUYER', 'RIMS 4 LESS'][i % 4], cars: i % 5 })][i % 2], i % 2 ? 'concrete' : 'carpet', i % 2 ? 'street' : 'house']);
    if (BL2) BL2.add('room', id, bag ? 0 : 6000 + i * 200); }
  // the wall picture is wrapped inside a cylinder, which shows it turned around: paint it turned so it reads right
  const turned = paint => (x, w, h, r) => { x.save(); x.translate(0, h); x.scale(1, -1); paint(x, w, h, r); x.restore(); };
  // ---------- HOUSES: where your spot is, from nothing to running it worldwide (the main menu sits in whatever you pick) ----------
  // all made-up places. Seven rungs, 18 spots each. The last rungs take Suspicious Bags.
  const TOWNS = ['Brickport', 'East Kessler', 'Low Ridge', 'Cane Hollow', 'South Varrow', 'Mudd Flats', 'Dunmore Heights', 'Westbank Row', 'Gallows Park', 'Old Tannery', 'Rook City', 'Bayside Courts'];
  const RUNGS = [
    ['crack', '🧟 Crackhead', [['Abandoned house, boarded up', 'h', { wall: '#4a4438', paper: 1, sign: 'NO TRESPASSING' }], ['Back alley behind the bodega', 's', { style: 'projects', store: 'BODEGA', cars: 1, tags: 14, sky2: '#2a1a1a' }], ['Under the overpass', 's', { style: 'projects', cars: 0, tags: 20, sky: '#050608', sky2: '#1a1a20' }], ['Burnt-out row house', 'h', { wall: '#2e2a26', panel: 1, sign: 'CONDEMNED' }], ['Vacant lot with a couch', 's', { style: 'bungalow', fence: true, cars: 1, tags: 6, sky2: '#3a2a2a' }], ['Shelter cot, back row', 'h', { wall: '#8a8a80', paper: 1, sign: 'LIGHTS OUT 10PM' }]], 100, 1500],
    ['corner', '🛹 Corner boy', [['Grandma’s porch', 's', { style: 'shotgun', fence: true, cars: 2 }], ['Mama’s basement', 'h', { wall: '#6a5e4a', panel: 1, couch: '#5a3a2a' }], ['Project hallway', 'h', { wall: '#a8a690', paper: 1, sign: 'NO LOITERING' }], ['The corner by the store', 's', { style: 'brownstone', store: 'CORNER STORE', cars: 3 }], ['Cousin’s couch', 'h', { wall: '#7a6a52', paper: 1, couch: '#2a3a5a' }], ['Stoop on the block', 's', { style: 'rowhouse', cars: 3 }]], 2000, 7000],
    ['dope', '💊 Dope boy', [['Trap house front room', 'h', { wall: '#5e5040', panel: 1, sign: 'NO CREDIT', couch: '#3a2a1a' }], ['Spot over the laundromat', 'h', { wall: '#8a7a6a', paper: 1, sign: 'WASH & FOLD' }], ['Two-bedroom in the projects', 'h', { wall: '#b0a888', paper: 1, couch: '#6a2a2a' }], ['Trap kitchen', 'h', { wall: '#b8a98a', paper: 1, sign: 'KITCHEN CLOSED' }], ['Bungalow with the bars on the windows', 's', { style: 'bungalow', fence: true, cars: 3 }], ['Apartment with the big TV', 'h', { wall: '#4a4a5a', panel: 1, couch: '#1a1a2a', sign: 'GAME ON' }]], 8000, 26000],
    ['supplier', '📦 Supplier', [['Stash house', 'h', { wall: '#3a3a3a', steel: 1, sign: 'PRIVATE' }], ['Warehouse office', 'h', { wall: '#4a4a44', steel: 1, panel: 1, sign: 'SHIPPING' }], ['Townhouse with a garage', 's', { style: 'rowhouse', cars: 5, sky2: '#2a2a4a' }], ['Back of the car wash', 's', { style: 'projects', store: 'HAND WASH', cars: 5 }], ['Remodeled duplex', 'h', { wall: '#6a5a7a', panel: 1, couch: '#3a1a4a' }], ['Loft downtown', 'h', { wall: '#5a4a3a', steel: 1, couch: '#1a1a1a', sign: 'LOFT 4C' }]], 30000, 95000],
    ['plug', '🔌 The plug', [['Condo with the view', 'm', { wall: '#1a2a3a', wall2: '#08101a', trim: '#e5e4e2', sign: 'VIEW' }], ['Suburban house, two-car garage', 's', { style: 'bungalow', cars: 6, sky2: '#4a3a6a' }], ['Lake house', 'm', { wall: '#2a3a2a', wall2: '#0a140a', trim: '#c9a227', sign: 'LAKE LIFE' }], ['Gated townhouse', 'm', { wall: '#3a2a1a', wall2: '#140c05', trim: '#ffcc33', sign: 'GATED' }], ['High-rise two-bedroom', 'm', { wall: '#1b1b22', wall2: '#07070a', trim: '#cfd8e3', sign: '27TH FLOOR' }], ['Plug’s ranch', 'm', { wall: '#4a2a10', wall2: '#1a0e04', trim: '#ffcc33', sign: 'THE RANCH', marble: 1 }]], 120000, 420000],
    ['king', '👑 Kingpin', [['Mansion on the hill', 'm', { wall: '#3a2a10', wall2: '#140d04', sign: 'KINGPIN', marble: 1 }], ['Penthouse, whole top floor', 'm', { wall: '#1b1b22', wall2: '#07070a', trim: '#e5e4e2', sign: 'PENTHOUSE', ice: 1 }], ['Estate with the gold gates', 'm', { wall: '#7a5a12', wall2: '#3a2a05', trim: '#fff0b0', sign: 'CASH RULES', marble: 1 }], ['Mega mansion, indoor pool', 'm', { wall: '#0f2a3d', wall2: '#05101a', trim: '#eaf8ff', sign: 'POOL HOUSE', ice: 1 }], ['Hilltop compound', 'm', { wall: '#2b1a0a', wall2: '#0e0803', trim: '#ffcc33', sign: 'COMPOUND' }], ['The yacht', 'y', { sign: 'HOOD RICH' }]], 600000, 2400000],
    ['lord', '🌍 International lord', [['Private island villa', 'm', { wall: '#0f3a3d', wall2: '#041416', trim: '#ffe08a', sign: 'MY ISLAND', marble: 1 }], ['Superyacht', 'y', { sky2: '#c04a7a', sign: 'WORLDWIDE' }], ['Castle overseas', 'm', { wall: '#3a3a40', wall2: '#101014', trim: '#c9a227', sign: 'THE CASTLE', marble: 1 }], ['Desert palace', 'm', { wall: '#6a4a1a', wall2: '#2a1a05', trim: '#fff0b0', sign: 'PALACE', marble: 1 }], ['Mountain fortress', 'm', { wall: '#1a2230', wall2: '#06080c', trim: '#eaf8ff', sign: 'FORTRESS', ice: 1 }], ['Cartel-style hacienda', 'm', { wall: '#5a2a10', wall2: '#1e0c04', trim: '#ffcc33', sign: 'LA CASA' }]], 0, 0]];
  const HOUSES = [];
  RUNGS.forEach(([rk, rname, base, lo, hi], ri) => {
    for (let i = 0; i < 18; i++) { const b = base[i % base.length], town = TOWNS[(i * 5 + ri * 3) % TOWNS.length], id = 'hs_' + rk + i, k = i / 17;
      const tint = i >= base.length ? ['#4a3a2a', '#3a4a5a', '#5a3a4a', '#3a5a3a', '#5a5a3a', '#2a2a3a'][(i + ri) % 6] : null, o = Object.assign({}, b[2], tint && b[1] === 'h' ? { wall: tint } : tint && b[1] === 'm' ? { wall: tint } : {});
      const paint = b[1] === 'h' ? house(o) : b[1] === 's' ? street(o) : b[1] === 'y' ? yacht(o) : mansion(o);
      const floor = b[1] === 'h' ? (ri < 2 ? 'linoleum' : 'carpet') : b[1] === 's' ? 'concrete' : ri >= 5 ? 'marble' : 'goldtile';
      const bags = ri === 6 ? 5 + Math.round(k * 55) : ri === 5 && i >= 12 ? 3 + (i - 12) * 2 : 0, coins = bags ? 0 : Math.round((lo + (hi - lo) * k) / 100) * 100;
      HOUSES.push({ id, name: b[0] + ' · ' + town, price: coins, floor, paint, hood: b[1] === 'h' ? 'house' : b[1] === 's' ? 'street' : '', lux: b[1] === 'm' || b[1] === 'y', sec: rname, home: rk, bags, cap: 4 + ri * 6 + Math.floor(k * 4) }); }
  });
  PL.RUNGS = RUNGS.map(r => [r[0], r[1]]);
  for (const [id, name, price, kind, floor, paint, ghetto] of H.slice().reverse()) PL.PLACES.unshift({ id, name, price, floor, paint: turned(paint), hood: kind, ghetto: !!ghetto, sec: 'Hood shit' });
  for (const [id, name, price, paint, floor, kind] of LUXP) PL.PLACES.push({ id, name, price, floor, paint: turned(paint), hood: kind || '', lux: !kind, sec: 'Top tier' });
  for (const h of HOUSES) { PL.PLACES.push(Object.assign({}, h, { paint: turned(h.paint) })); if (h.bags && BG2) BG2.add('room', h.id, h.bags); }
  // keep the old first place first for anyone who never picked one (old saves say 'lounge')
  PL.HOOD_DEFAULT = { house: 'h_det', street: 's_bk', curb: 'g_det' };
})(window);
