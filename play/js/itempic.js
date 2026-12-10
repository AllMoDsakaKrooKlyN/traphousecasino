/* Closet pictures drawn the same way as the weed flower pictures: a flat little painting of each piece, made right away
   in a 2D canvas (no 3D, nothing to wait for), kept in memory once it's drawn. */
(function (root) {
  const PIC = {}, SZ = 96;
  const shade = (h, k) => { try { const n = parseInt(String(h).replace('#', '').padEnd(6, '0').slice(0, 6), 16); const f = c => Math.max(0, Math.min(255, Math.round(c * k))); return 'rgb(' + f(n >> 16 & 255) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; } catch (e) { return h; } };
  const MAT = { platinum: '#e5e4e2', 'white gold': '#f1f1ea', gold: '#d4af37', 'rose gold': '#e8a08a', silver: '#d9dde3', black: '#16161c', white: '#f4f4f4', pink: '#f9a8d4', emerald: '#0f7a4a', ruby: '#b0102b', sapphire: '#1e40af', camel: '#c19a6b', navy: '#1e2a5a', red: '#d62839', blue: '#2463eb', green: '#16a34a', purple: '#7c3aed', brown: '#6b4226', gray: '#6b7280', grey: '#6b7280', orange: '#f97316', yellow: '#facc15', teal: '#0f766e', charcoal: '#333842', cream: '#f3e9d2', wine: '#5a0b16', tan: '#c8a27a', olive: '#556b2f', lavender: '#b9a3e3', mint: '#8fe3c4', burgundy: '#6d0f24', copper: '#b87333' };
  const matOf = nm => { const s = String(nm || '').toLowerCase(); for (const k of Object.keys(MAT).sort((a, b) => b.length - a.length)) if (s.includes(k)) return MAT[k]; return null; };
  function canvas() { const c = document.createElement('canvas'); c.width = c.height = SZ; const x = c.getContext('2d'); const bg = x.createLinearGradient(0, 0, 0, SZ); bg.addColorStop(0, '#3a2f4f'); bg.addColorStop(1, '#1d1828'); x.fillStyle = bg; x.fillRect(0, 0, SZ, SZ); return [c, x]; }
  const P = (x, pts, col, stroke) => { x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fillStyle = col; x.fill(); if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1.5; x.stroke(); } };
  const E = (x, a, b, rx, ry, col) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fillStyle = col; x.fill(); };
  const R = (x, a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  function sparkle(x, n, col, area) { const [a, b, w, h] = area || [10, 10, 76, 76]; x.fillStyle = col || '#fff'; for (let i = 0; i < n; i++) { const px = a + ((i * 37) % w), py = b + ((i * 53) % h); x.beginPath(); x.moveTo(px, py - 3); x.lineTo(px + 1, py); x.lineTo(px, py + 3); x.lineTo(px - 1, py); x.fill(); x.fillRect(px - 3, py - 0.5, 6, 1); } }
  // a pattern over a shape (the shape is the clip)
  function pattern(x, pat, c1, c2) { x.save(); x.clip(); const w = SZ; x.fillStyle = c2; x.globalAlpha = 0.85; pat = String(pat || '');
    if (/stripe|track|racing|sleeves|panel/.test(pat)) for (let i = 0; i < w; i += 14) x.fillRect(0, i, w, 5);
    else if (/zebra|tiger/.test(pat)) for (let i = -w; i < w; i += 12) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 6, 0); x.lineTo(i + 36, w); x.lineTo(i + 30, w); x.fill(); }
    else if (/camo|splatter|tiedye|marble|leaves|snake|python/.test(pat)) for (let i = 0; i < 16; i++) E(x, (i * 29) % w, (i * 41) % w, 9, 6, i % 2 ? c2 : shade(c1, 0.7));
    else if (/check|plaid|houndstooth|argyle|honeycomb|chevron/.test(pat)) for (let i = 0; i < w; i += 12) for (let j = 0; j < w; j += 12) if ((i + j) / 12 % 2 === 0) x.fillRect(i, j, 12, 12);
    else if (/polka|dots|bubble/.test(pat)) for (let i = 6; i < w; i += 14) for (let j = 6; j < w; j += 14) E(x, i + (j % 28 ? 7 : 0), j, 3, 3, c2);
    else if (/grad|ombre|glitch|halftone/.test(pat)) { const g = x.createLinearGradient(0, 0, 0, w); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, w, w); }
    else if (/star|lightning|cross|dice|number|circuit|triangle|wave|drip/.test(pat)) { x.font = '900 13px system-ui'; x.textAlign = 'center'; const ch = /star/.test(pat) ? '★' : /lightning/.test(pat) ? '⚡' : /cross/.test(pat) ? '✚' : /dice/.test(pat) ? '⚄' : /number/.test(pat) ? '23' : /triangle/.test(pat) ? '▲' : /wave/.test(pat) ? '〰' : /drip/.test(pat) ? '💧' : '▦'; for (let i = 12; i < w; i += 22) for (let j = 16; j < w; j += 22) x.fillText(ch, i, j); }
    else if (/iced|stones|chainmail|diamond/.test(pat)) { x.globalAlpha = 1; sparkle(x, 40, '#fff'); }
    else if (/mink|fur|fox|velvet|cashmere/.test(pat)) { for (let i = 0; i < 300; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,0,.18)'; x.fillRect((i * 31) % w, (i * 17) % w, 2, 4); } }
    x.restore(); x.globalAlpha = 1; }
  // ---------- tops ----------
  function outfit(x, id, nm, L) { const A = root.ANIME, OC = (A && A.OUTC) || ['#1c1f2b', '#f4f5f8']; let c1 = matOf(nm) || OC[L.color || 0] || '#2463eb', c2 = OC[L.color2 || 0] || '#f4f5f8'; if (c2 === c1) c2 = shade(c1, 1.5);
    const [base, pat] = String(id).split('~'), b = (base || '').toLowerCase();
    const body = [[24, 30], [38, 24], [58, 24], [72, 30], [86, 52], [74, 58], [70, 46], [70, 88], [26, 88], [26, 46], [22, 58], [10, 52]];
    P(x, body, c1, shade(c1, 0.6)); x.beginPath(); body.forEach(([a, bb], i) => i ? x.lineTo(a, bb) : x.moveTo(a, bb)); x.closePath(); pattern(x, pat, c1, c2);
    x.lineWidth = 2; x.strokeStyle = shade(c1, 0.55);
    if (/hoodie/.test(b)) { E(x, 48, 26, 13, 7, shade(c1, 0.8)); R(x, 36, 60, 24, 12, shade(c1, 0.8)); R(x, 44, 32, 1.5, 12, '#fff'); R(x, 51, 32, 1.5, 12, '#fff'); }
    else if (/suit|sport|blazer|tux/.test(b)) { P(x, [[40, 24], [48, 44], [56, 24]], '#f4f4f4'); P(x, [[46, 30], [50, 30], [51, 50], [48, 54], [45, 50]], c2); P(x, [[38, 24], [48, 52], [42, 54], [34, 30]], shade(c1, 0.75)); P(x, [[58, 24], [48, 52], [54, 54], [62, 30]], shade(c1, 0.75)); }
    else if (/track|tech|leather|jacket|bomber/.test(b)) { R(x, 47, 26, 2, 62, /leather/.test(b) ? '#c0c0c0' : c2); if (/track/.test(b)) { R(x, 14, 46, 6, 3, c2); R(x, 76, 46, 6, 3, c2); } if (/tech/.test(b)) { P(x, [[30, 34], [66, 70], [62, 74], [26, 38]], shade(c1, 0.6)); } if (/leather/.test(b)) { P(x, [[38, 24], [46, 40], [40, 42]], shade(c1, 1.3)); P(x, [[58, 24], [50, 40], [56, 42]], shade(c1, 1.3)); } }
    else if (/school|sailor|uniform/.test(b)) { P(x, [[36, 24], [48, 40], [60, 24], [66, 34], [48, 46], [30, 34]], '#f4f4f4'); P(x, [[46, 40], [50, 40], [52, 52], [44, 52]], c2); }
    else if (/armor/.test(b)) { for (let i = 0; i < 4; i++) R(x, 30, 34 + i * 13, 36, 9, shade(c1, 0.8 + i * 0.1)); }
    else if (/kimono/.test(b)) { P(x, [[38, 24], [60, 70], [54, 72], [36, 30]], c2); R(x, 26, 62, 44, 6, shade(c2, 0.7)); }
    else { E(x, 48, 25, 9, 4, shade(c1, 0.7)); }
    if (/iced|stones/.test(String(pat) + nm.toLowerCase())) sparkle(x, 18, '#fff', [26, 28, 44, 56]); }
  // ---------- hats ----------
  function hat(x, w, nm, c1, c2, ice) { w = String(w || '').toLowerCase().replace(/\d+$/, '');
    E(x, 48, 74, 22, 14, '#6b4a3a'); E(x, 48, 64, 20, 18, '#7a5444'); // the head it sits on
    if (/cap|fitted|snapback|trucker|kangol|aviator|visor/.test(w) && !/wave/.test(w)) { x.beginPath(); x.ellipse(48, 52, 24, 18, 0, Math.PI, 0); x.fillStyle = c1; x.fill(); if (/visor/.test(w)) { x.clearRect(0, 0, 0, 0); E(x, 48, 50, 24, 5, c1); } P(x, [[24, 52], [72, 52], /snapback/.test(nm.toLowerCase()) ? [78, 50] : [82, 58], [26, 56]], shade(c1, 0.75)); E(x, 48, 34, 3, 2, c2); R(x, 38, 42, 20, 5, c2); }
    else if (/beanie|skully|pom/.test(w)) { x.beginPath(); x.ellipse(48, 54, 23, 26, 0, Math.PI, 0); x.fillStyle = c1; x.fill(); R(x, 25, 48, 46, 9, c2); for (let i = 28; i < 70; i += 4) R(x, i, 30, 1, 18, shade(c1, 0.8)); if (/pom/.test(w + nm.toLowerCase())) E(x, 48, 26, 7, 7, c2); }
    else if (/durag|wave|wrap|bandana|bonnet|ski|mask/.test(w)) { x.beginPath(); x.ellipse(48, 56, 24, 24, 0, Math.PI, 0); x.fillStyle = c1; x.fill(); P(x, [[66, 52], [84, 76], [78, 80], [62, 58]], shade(c1, 0.8)); P(x, [[70, 52], [90, 70], [86, 74], [66, 58]], shade(c1, 0.9)); R(x, 24, 50, 48, 5, shade(c1, 0.7)); }
    else if (/fedora|top|bucket|cowboy|beret|bowler/.test(w)) { if (/beret/.test(w)) { E(x, 50, 44, 26, 12, c1); E(x, 48, 34, 2, 3, c2); } else { E(x, 48, 54, /bucket/.test(w) ? 30 : 36, 7, shade(c1, 0.8)); R(x, 30, /top/.test(w) ? 16 : 30, 36, /top/.test(w) ? 38 : 24, c1); R(x, 30, 44, 36, 5, c2); } }
    else if (/crown|tiara|halo/.test(w)) { if (/halo/.test(w)) { x.strokeStyle = c1; x.lineWidth = 5; x.beginPath(); x.ellipse(48, 28, 22, 6, 0, 0, 7); x.stroke(); } else { const t = /tiara/.test(w); P(x, [[26, 52], [26, t ? 44 : 30], [36, t ? 38 : 40], [48, t ? 30 : 22], [60, t ? 38 : 40], [70, t ? 44 : 30], [70, 52]], c1, shade(c1, 0.6)); E(x, 48, 42, 4, 4, c2); E(x, 34, 46, 3, 3, c2); E(x, 62, 46, 3, 3, c2); } }
    else if (/ears|bunny|cat|devil|horn/.test(w)) { const tall = /bunny/.test(w); P(x, [[30, 48], [26, tall ? 8 : 26], [40, 44]], c1); P(x, [[66, 48], [70, tall ? 8 : 26], [56, 44]], c1); R(x, 28, 46, 40, 4, c2); }
    else if (/helmet|hard|viking/.test(w)) { x.beginPath(); x.ellipse(48, 52, 26, 24, 0, Math.PI, 0); x.fillStyle = c1; x.fill(); R(x, 20, 50, 56, 5, shade(c1, 0.7)); if (/viking/.test(w)) { P(x, [[22, 40], [10, 22], [26, 34]], '#f3e9d2'); P(x, [[74, 40], [86, 22], [70, 34]], '#f3e9d2'); } }
    else if (/sweatband|band/.test(w)) { R(x, 26, 44, 44, 9, c1); R(x, 26, 47, 44, 2, c2); }
    else if (/flower|bow|ribbon/.test(w)) { E(x, 40, 38, 9, 7, c1); E(x, 56, 38, 9, 7, c1); E(x, 48, 38, 4, 4, c2); }
    else { x.beginPath(); x.ellipse(48, 52, 24, 20, 0, Math.PI, 0); x.fillStyle = c1; x.fill(); R(x, 24, 48, 48, 5, c2); }
    if (ice || /iced|pav|diamond|stud|stone/.test(nm.toLowerCase())) sparkle(x, 12, '#fff', [26, 24, 44, 26]); }
  // ---------- chains ----------
  function chain(x, w, nm, c1, c2, icon, ice) { w = String(w || '').toLowerCase(); x.lineCap = 'round';
    E(x, 48, 22, 18, 10, '#7a5444'); P(x, [[34, 22], [62, 22], [76, 96], [20, 96]], '#7a5444'); // neck and chest
    const thick = /cuban|rope|double|figaro/.test(w) ? 5 : /pearl|bead/.test(w) ? 6 : /cord/.test(w) ? 2 : 3, drop = /choker/.test(w) ? 34 : 62;
    const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; pts.push([48 - Math.cos(t) * 22, 26 + Math.sin(t) * (drop - 26)]); }
    const metal = /cord/.test(w) ? '#2b1d14' : c1;
    if (/pearl|bead/.test(w)) pts.forEach(([a, b], i) => E(x, a, b, thick / 2 + 0.5, thick / 2 + 0.5, /pearl/.test(w) ? '#f8f5ee' : (i % 2 ? c1 : c2)));
    else { x.strokeStyle = metal; x.lineWidth = thick; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); x.strokeStyle = shade(metal, 0.6); x.lineWidth = 1; x.setLineDash(/rope/.test(w) ? [2, 2] : [3, 3]); x.stroke(); x.setLineDash([]);
      if (/double/.test(w)) { x.strokeStyle = metal; x.lineWidth = 3; x.beginPath(); pts.forEach(([a, b], i) => i ? x.lineTo(a, b + 8) : x.moveTo(a, b + 8)); x.stroke(); } }
    if (/tags/.test(w)) { R(x, 41, drop - 2, 9, 14, '#c0c0c0'); R(x, 47, drop + 1, 9, 14, '#d9dde3'); }
    else if (icon) { E(x, 48, drop + 10, 11, 11, c2 || c1); x.font = '15px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(icon, 48, drop + 11); }
    if (ice || /iced|tennis|diamond/.test(w + nm.toLowerCase())) sparkle(x, 16, '#fff', [26, 30, 44, 40]); }
  // ---------- earrings (on an ear) ----------
  function ear(x, w, nm, c1, c2, ice) { w = String(w || '').toLowerCase().replace(/\d+$/, '');
    E(x, 46, 44, 20, 30, '#8a5c48'); E(x, 48, 42, 12, 20, '#6b4a3a'); E(x, 48, 66, 8, 9, '#8a5c48'); // the ear
    if (/hoop|huggie|cuff/.test(w)) { x.strokeStyle = c1; x.lineWidth = /big/.test(w) ? 4 : 3; x.beginPath(); x.arc(48, /huggie/.test(w) ? 74 : 82, /big/.test(w) ? 16 : /huggie/.test(w) ? 6 : 11, 0, 7); x.stroke(); }
    else if (/drop|chandelier|dangl|chain|tassel|pearl/.test(w + nm.toLowerCase())) { R(x, 47, 68, 2, 14, c1); if (/chandelier/.test(w)) P(x, [[48, 78], [60, 92], [36, 92]], c2); else E(x, 48, 86, 5, 7, /pearl/.test(nm.toLowerCase()) ? '#f8f5ee' : c2); }
    else if (/stud|square|solitaire/.test(w)) { if (/square/.test(w)) R(x, 43, 64, 10, 10, c2 === c1 ? c1 : c2); else E(x, 48, 68, /big|huge/.test(nm.toLowerCase()) ? 7 : 5, /big|huge/.test(nm.toLowerCase()) ? 7 : 5, c2 === c1 ? c1 : c2); E(x, 46, 66, 1.5, 1.5, '#fff'); }
    else { const ic = { leaf: '🍃', star: '⭐', moon: '🌙', heart: '❤️', bolt: '⚡', lightning: '⚡', skull: '💀', cross: '✝️', dagger: '🗡️', feather: '🪶', spike: '🔺', die: '🎲', dollar: '💲', spade: '♠️', bar: '➖' }[(w.match(/[a-z]+/) || [''])[0]] || '💎'; R(x, 47, 66, 2, 8, c1); x.font = '16px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ic, 48, 82); }
    if (ice || /iced|ice|diamond/.test(nm.toLowerCase())) sparkle(x, 5, '#fff', [36, 60, 24, 30]); }
  // ---------- wrist: watches and bracelets ----------
  function wrist(x, w, nm, c1, c2, ice) { w = String(w || '').toLowerCase().replace(/\d+$/, '');
    R(x, 0, 36, 96, 26, '#7a5444'); // the arm
    if (/watch|pres|diver|round|octa|tonneau|digital|smart|ladies|chrono|skeleton|barrel/.test(w + nm.toLowerCase())) { R(x, 30, 33, 36, 32, shade(c1, 0.85)); const sq = /digital|smart|tonneau|barrel/.test(w + nm.toLowerCase()), oc = /octa/.test(w); if (sq) { R(x, 34, 28, 28, 42, c1); R(x, 38, 33, 20, 32, c2); } else if (oc) { P(x, [[40, 26], [56, 26], [64, 36], [64, 60], [56, 70], [40, 70], [32, 60], [32, 36]], c1); E(x, 48, 48, 11, 11, c2); } else { E(x, 48, 48, 17, 17, c1); E(x, 48, 48, 12, 12, c2); }
      x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(48, 48); x.lineTo(48, 40); x.moveTo(48, 48); x.lineTo(54, 50); x.stroke(); if (/digital|smart/.test(w)) { x.fillStyle = '#7CFC9A'; x.font = '700 9px monospace'; x.textAlign = 'center'; x.fillText('12:00', 48, 52); } }
    else { const bead = /bead|rosary|pearl/.test(w), n = /bangles|stack/.test(w + nm.toLowerCase()) ? 3 : 1; for (let k = 0; k < n; k++) { const xx = 48 + (k - (n - 1) / 2) * 10; if (bead) for (let i = 0; i < 9; i++) E(x, xx, 32 + i * 4, 3, 3, i % 2 ? c1 : c2); else { x.strokeStyle = c1; x.lineWidth = /cuff/.test(w) ? 9 : /cuban|rope|figaro|chain/.test(w) ? 5 : 3; x.beginPath(); x.ellipse(xx, 49, 5, 16, 0, 0, 7); x.stroke(); if (/cuban|rope|figaro|chain/.test(w)) { x.strokeStyle = shade(c1, 0.6); x.lineWidth = 1; x.setLineDash([2, 2]); x.stroke(); x.setLineDash([]); } } } if (/charm/.test(w)) E(x, 54, 66, 4, 4, c2); }
    if (ice || /iced|bust|diamond|tennis|stones/.test(w + nm.toLowerCase())) sparkle(x, 12, '#fff', [28, 28, 40, 42]); }
  // ---------- mouth & face ----------
  function mouth(x, w, nm, c1, c2, skin) { w = String(w || '').toLowerCase(); const n = nm.toLowerCase();
    E(x, 48, 54, 40, 44, skin); const lip = shade(skin, 0.72);
    const lips = (open) => { E(x, 48, 58, 20, open ? 10 : 6, lip); if (open) E(x, 48, 58, 16, 6, '#2a0f10'); };
    if (/grill|tooth|teeth|fang|pave/.test(w)) { lips(true); const full = /full|set|bottom/.test(w + n); for (let i = 0; i < 6; i++) { const one = /tooth/.test(w) && !/teeth/.test(w); const col = one ? (i === 2 ? c1 : '#f4f4f4') : c1; R(x, 36 + i * 4.2, 53, 3.6, 5, col); if (full) R(x, 36 + i * 4.2, 59, 3.6, 4, col); } if (/fang/.test(w)) { P(x, [[37, 57], [40, 57], [38.5, 64]], '#fff'); P(x, [[56, 57], [59, 57], [57.5, 64]], '#fff'); } if (/dia|ice|pave|pearl/.test(w + n)) sparkle(x, 6, '#fff', [36, 52, 24, 10]); }
    else if (/cig|joint|blunt|cigar|toothpick|straw/.test(w)) { lips(false); const len = /cigar|blunt/.test(w) ? 30 : 26, th = /cigar|blunt/.test(w) ? 5 : /toothpick/.test(w) ? 1.5 : 3; x.save(); x.translate(58, 58); x.rotate(-0.25); R(x, 0, -th / 2, len, th, /toothpick/.test(w) ? '#e8c995' : /straw/.test(w) ? c1 : /cig\b|cigarette/.test(n) ? '#f4f4f4' : /joint/.test(w) ? '#efe6cf' : '#6b4226'); if (/cig|joint|blunt|cigar/.test(w)) { R(x, len - 3, -th / 2, 3, th, '#ff6b2b'); x.fillStyle = 'rgba(220,220,220,.5)'; x.beginPath(); x.arc(len + 4, -10, 5, 0, 7); x.arc(len + 9, -18, 6, 0, 7); x.fill(); } x.restore(); }
    else if (/beard|stubble|goatee|mustache|chinstrap/.test(w)) { lips(false); const hc = c1; if (/mustache/.test(w)) E(x, 48, 50, 16, 4, hc); else if (/goatee/.test(w)) { E(x, 48, 50, 14, 3, hc); E(x, 48, 74, 9, 9, hc); } else if (/chinstrap/.test(w)) { x.strokeStyle = hc; x.lineWidth = 4; x.beginPath(); x.arc(48, 46, 36, 0.3, Math.PI - 0.3); x.stroke(); } else { x.globalAlpha = /stubble/.test(w) ? 0.45 : 1; x.beginPath(); x.arc(48, 48, 38, 0.15, Math.PI - 0.15); x.lineTo(34, 66); x.quadraticCurveTo(48, 72, 62, 66); x.closePath(); x.fillStyle = hc; x.fill(); x.globalAlpha = 1; E(x, 48, 58, 14, 4, lip); } }
    else if (/lipstick|gloss/.test(w)) { E(x, 48, 58, 20, 7, c1); if (/gloss/.test(w)) E(x, 44, 55, 6, 2, 'rgba(255,255,255,.6)'); }
    else if (/tongue/.test(w)) { lips(true); E(x, 48, 66, 8, 10, c1 === '#6b4226' ? '#e0607e' : c1); }
    else if (/ring|bites|stud|septum/.test(w)) { lips(false); x.strokeStyle = c1; x.lineWidth = 2.5; x.beginPath(); x.arc(48, 66, 4, 0, 7); x.stroke(); if (/bites/.test(w)) { E(x, 38, 66, 2, 2, c1); E(x, 58, 66, 2, 2, c1); } }
    else if (/mark|scar|bandaid/.test(w)) { lips(false); if (/scar/.test(w)) { x.strokeStyle = '#4a2a20'; x.lineWidth = 2; x.beginPath(); x.moveTo(26, 30); x.lineTo(38, 46); x.stroke(); } else if (/bandaid/.test(w)) { x.save(); x.translate(32, 36); x.rotate(-0.5); R(x, -9, -3, 18, 7, '#e8c4a0'); x.restore(); } else E(x, 62, 46, 2, 2, '#2a1510'); }
    else lips(false); }
  // ---------- shades, piercings, sneakers ----------
  function shades(x, w, c1, c2, skin) { w = String(w || '').toLowerCase(); E(x, 48, 56, 44, 40, skin); const lens = c2;
    if (/shield|visor/.test(w)) { P(x, [[14, 40], [82, 40], [78, 60], [56, 62], [48, 56], [40, 62], [18, 60]], lens, c1); return; }
    const sq = /cartier|square|rect|buff/.test(w), cat = /cat/.test(w), star = /star/.test(w);
    [[32, 50], [64, 50]].forEach(([a, b]) => { if (star) { x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = lens; x.fillText('★', a, b); } else if (sq) { R(x, a - 13, b - 9, 26, 18, c1); R(x, a - 11, b - 7, 22, 14, lens); } else if (cat) { P(x, [[a - 14, b - 6], [a + 14, b - 10], [a + 10, b + 8], [a - 10, b + 8]], c1); P(x, [[a - 11, b - 4], [a + 11, b - 7], [a + 8, b + 5], [a - 8, b + 5]], lens); } else { E(x, a, b, 13, 11, c1); E(x, a, b, 11, 9, lens); } });
    R(x, 44, 47, 8, 3, c1); E(x, 26, 46, 6, 2, 'rgba(255,255,255,.35)'); }
  function pierce(x, w, c1, c2, skin) { w = String(w || '').toLowerCase(); E(x, 48, 60, 40, 44, skin); P(x, [[48, 22], [58, 60], [48, 66], [38, 60]], shade(skin, 0.9)); E(x, 42, 62, 4, 3, shade(skin, 0.6)); E(x, 54, 62, 4, 3, shade(skin, 0.6));
    if (/septum/.test(w)) { x.strokeStyle = c1; x.lineWidth = 2.5; x.beginPath(); x.arc(48, 68, 5, 0.1, Math.PI - 0.1); x.stroke(); }
    if (/ring/.test(w) && !/septum/.test(w)) { x.strokeStyle = c1; x.lineWidth = 2.5; x.beginPath(); x.arc(40, 62, 5, 0, 7); x.stroke(); }
    if (/nostril|stud/.test(w)) E(x, 40, 60, 2.5, 2.5, c1);
    if (/bridge/.test(w)) { E(x, 42, 30, 2.5, 2.5, c1); E(x, 54, 30, 2.5, 2.5, c1); R(x, 42, 29.5, 12, 1, c2); }
    if (/snake/.test(w)) { E(x, 40, 84, 2, 2, c1); E(x, 56, 84, 2, 2, c1); }
    if (/eyebrow|brow/.test(w)) { R(x, 62, 26, 1.5, 6, c1); } }
  function shoe(x, a) { const [, , , up, acc, sole] = a; E(x, 50, 80, 38, 4, 'rgba(0,0,0,.35)'); P(x, [[12, 72], [84, 72], [86, 78], [10, 78]], sole || '#f2f2f2'); P(x, [[14, 72], [18, 46], [38, 40], [52, 52], [78, 58], [84, 72]], up || '#111', shade(up || '#111', 0.6)); P(x, [[40, 52], [62, 56], [58, 66], [38, 62]], acc || '#c8102e'); R(x, 18, 44, 12, 4, acc || '#c8102e'); for (let i = 0; i < 4; i++) R(x, 34 + i * 4, 42 + i * 3, 6, 1.5, '#fff'); }
  // ---------- the one call ----------
  function url(cat, v, look, iconOf) { const L = look || {}, k = cat + '|' + v + '|' + (cat === 'outfit' ? (L.color | 0) + '.' + (L.color2 | 0) : /face|glasses|pierce/.test(cat) ? (L.skin | 0) : ''); if (PIC[k]) return PIC[k];
    try { const A = root.ANIME, W = root.WARDROBE, list = { outfit: A && A.OUTFITS, hat: A && A.HATS, necklace: A && A.NECKLACES, earrings: A && A.EARRINGS, wrist: W && W.WRIST, face: W && W.FACE, glasses: A && A.GLASSES, pierce: A && A.PIERCINGS, shoes: W && W.SHOES }[cat]; if (!list) return '';
      const a = list.find(o => String(o[0]) === String(v)); if (!a) return ''; const [c, x] = canvas(), nm = String(a[1] || ''), sp = String(a[2] || '').split(':'), word = sp[1] || sp[0] || '', extra = sp[2] || '', c1 = a[3] || '#d4af37', c2 = a[4] || c1, ice = a[6] && typeof a[6] === 'object' && a[6].ice;
      const skin = ((A && A.SKIN) || [])[L.skin | 0] || '#a86b45';
      if (cat === 'outfit') outfit(x, a[0], nm, L); else if (cat === 'hat') hat(x, word, nm, c1, c2, ice); else if (cat === 'necklace') chain(x, word, nm, c1, c2, iconOf ? iconOf(extra) : '', ice); else if (cat === 'earrings') ear(x, word, nm, c1, c2, ice);
      else if (cat === 'wrist') wrist(x, word, nm, c1, c2, ice); else if (cat === 'face') mouth(x, word, nm, c1, c2, skin); else if (cat === 'glasses') shades(x, word, c1, c2, skin); else if (cat === 'pierce') pierce(x, word, c1, c2, skin); else if (cat === 'shoes') shoe(x, a);
      PIC[k] = c.toDataURL('image/png'); } catch (e) { PIC[k] = ''; } return PIC[k]; }
  root.ITEMPIC = { url, has: cat => /^(outfit|hat|necklace|earrings|wrist|face|glasses|pierce|shoes)$/.test(cat) };
})(window);
