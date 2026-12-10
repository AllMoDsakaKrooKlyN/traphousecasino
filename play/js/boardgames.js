/* Board games at the table: Hood Chess (the cops or the CIA arrest captured pieces and take them to a jail cell you can see),
   Hood Checkers, Run the Block (our own property-trading board) and Hood Scrabble (slang counts). Every one has Hood rules and Regular rules. */
(function (root) {
  'use strict';
  const TG = root.TABLEGAMES; if (!TG) return;
  const H = TG._h; // alive, sleep, endDialog, A()
  const A = () => H.A(), $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const gear = c => { try { return (A().gear && A().gear(c)) || {}; } catch (e) { return {}; } };
  /* ---------------- the board screen ---------------- */
  function css() {
    if ($('bgCss')) return; const st = document.createElement('style'); st.id = 'bgCss';
    st.textContent = '#bgp{position:absolute;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;gap:10px;background:radial-gradient(ellipse at center,rgba(28,20,40,.94),rgba(6,4,12,.98));font-family:system-ui,sans-serif;color:#fff;padding:6px 8px;box-sizing:border-box}' +
      '#bgp *{box-sizing:border-box}#bgp .bgside{display:flex;flex-direction:column;gap:6px;width:min(25vw,210px);align-self:stretch;justify-content:center}' +
      '#bgp .panel{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:8px 10px;font-size:13px;line-height:1.35}' +
      '#bgp .panel b{color:#ffd35a}#bgp button.bb{border:0;border-radius:10px;padding:9px 12px;font:700 14px system-ui;background:#ffd35a;color:#1b1030;cursor:pointer}#bgp button.bb.g{background:rgba(255,255,255,.14);color:#fff}#bgp button.bb:disabled{opacity:.45}' +
      '#bgp .btns{display:flex;flex-wrap:wrap;gap:6px}' +
      '.cb{position:relative;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);border:6px solid #3b2412;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.6)}' +
      '.cb .sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}.cb .sq.l{background:#c9b28c}.cb .sq.d{background:#5b4632}' +
      '.cb.street .sq.l{background:#8d8a84}.cb.street .sq.d{background:#3a3836}.cb.street .sq.l::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 30% 40%,rgba(0,0,0,.08) 0 6%,transparent 7%),radial-gradient(circle at 70% 75%,rgba(0,0,0,.06) 0 5%,transparent 6%);pointer-events:none}' +
      '.cb .sq.sel{box-shadow:inset 0 0 0 3px #ffd35a}.cb .sq.mv::before{content:"";position:absolute;width:28%;height:28%;border-radius:50%;background:rgba(255,211,90,.75);z-index:2;pointer-events:none}.cb .sq.cap::before{content:"";position:absolute;inset:4%;border-radius:50%;border:3px solid rgba(255,80,80,.85);z-index:2;pointer-events:none}' +
      '.cb .sq.last{background-image:linear-gradient(rgba(255,230,120,.28),rgba(255,230,120,.28))}.cb .sq.chk{background-image:radial-gradient(rgba(255,0,0,.55),transparent 70%)}' +
      '.cb .pc{width:96%;height:96%;position:relative;z-index:1;pointer-events:none;filter:drop-shadow(0 3px 3px rgba(0,0,0,.55))}' +
      '.jail{position:relative;flex:1;min-height:120px;border-radius:12px;background:linear-gradient(#26262b,#15151a);border:3px solid #555;overflow:hidden;padding:20px 6px 6px}' +
      '.jail .bars{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 16px,rgba(170,170,180,.85) 16px 20px);pointer-events:none;z-index:3}' +
      '.jail .lbl{position:absolute;top:2px;left:0;right:0;text-align:center;font:800 12px system-ui;letter-spacing:1px;color:#ff6b6b;z-index:4;text-shadow:0 1px 2px #000}' +
      '.jail .inm{display:flex;flex-wrap:wrap;gap:1px;align-content:flex-start;position:relative;z-index:2}.jail .inm svg{width:38px;height:38px}' +
      '.cop{position:absolute;z-index:20;width:60px;height:60px;transition:left .55s linear,top .55s linear;pointer-events:none;filter:drop-shadow(0 4px 4px rgba(0,0,0,.6))}' +
      '.perp{position:absolute;z-index:19;transition:left .55s linear,top .55s linear;pointer-events:none}' +
      '.ckp{width:84%;height:84%;border-radius:50%;position:relative;z-index:1;pointer-events:none;box-shadow:0 4px 0 rgba(0,0,0,.45),inset 0 -4px 0 rgba(0,0,0,.25)}' +
      '.ckp.k::after{content:"👑";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--sq) * .45)}' +
      '.bgmsg{position:absolute;left:50%;top:8px;transform:translateX(-50%);background:rgba(0,0,0,.75);border-radius:10px;padding:6px 14px;font-weight:800;z-index:30;pointer-events:none;transition:opacity .3s}';
    document.head.appendChild(st);
  }
  // the room around every board game is trashed too: stains, broken glass, empty forties and butts
  const TRASH = (() => { const r = (a, b) => a + Math.random() * (b - a), out = []; const items = ['🍾', '🍺', '🚬', '🥫', '💉', '🧻', '🍗', '🍾', '🍺'];
    for (let i = 0; i < 14; i++) { const left = i % 2 === 0, x = left ? r(0, 9) : r(91, 99), y = r(3, 95); out.push('<span style="position:absolute;left:' + x + '%;top:' + y + '%;font-size:' + r(16, 26) + 'px;transform:rotate(' + r(-80, 80) + 'deg);opacity:.55;filter:grayscale(.4) brightness(.8);pointer-events:none">' + items[i % items.length] + '</span>'); }
    for (let i = 0; i < 10; i++) out.push('<span style="position:absolute;left:' + r(0, 98) + '%;top:' + r(0, 98) + '%;width:' + r(4, 10) + 'px;height:' + r(2, 5) + 'px;background:rgba(220,235,245,.55);transform:rotate(' + r(0, 180) + 'deg);clip-path:polygon(0 0,100% 30%,60% 100%);pointer-events:none"></span>');
    return '<div style="position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(circle at 12% 80%,rgba(90,60,20,.28) 0 7%,transparent 8%),radial-gradient(circle at 88% 20%,rgba(70,50,20,.25) 0 6%,transparent 7%),radial-gradient(circle at 70% 90%,rgba(60,40,10,.22) 0 5%,transparent 6%)">' + out.join('') + '</div>'; })();
  function panel(html) { css(); let el = $('bgp'); if (!el) { el = document.createElement('div'); el.id = 'bgp'; $('game').appendChild(el); } el.style.display = 'flex'; el.innerHTML = TRASH + html; return el; }
  function closePanel() { const el = $('bgp'); if (el) { el.style.display = 'none'; el.innerHTML = ''; } }
  function flash(t, ms) { const p = $('bgp'); if (!p) return; let m = p.querySelector('.bgmsg'); if (!m) { m = document.createElement('div'); m.className = 'bgmsg'; p.appendChild(m); } m.innerHTML = t; m.style.opacity = 1; clearTimeout(m._t); m._t = setTimeout(() => { m.style.opacity = 0; }, ms || 1800); }
  const boardPx = () => Math.floor(Math.min(innerHeight * 0.9, innerWidth * 0.52));

  /* Hood rules or Regular rules: picked before each game, remembered per game */
  async function rulesPick(g) {
    { const st = A() && A().state && A().state(); if (st && (st.gameMode === 'hood' || st.gameMode === 'regular')) return st.gameMode; } // picked from the Hood or Standard side of the game list: no asking again
    const key = 'rules_' + g.id; let last = 'hood'; try { last = localStorage.getItem(key) || 'hood'; } catch (e) {}
    const i = await A().dialog('<h3>' + g.icon + ' ' + esc(g.name) + '</h3><p class="sub" style="margin-bottom:6px">Pick the rules for this game.</p>' +
      '<div style="text-align:left;font-size:14px;line-height:1.4"><p><b>🏚️ Hood rules</b><br>' + g.rules.hood + '</p><p><b>📘 Regular rules</b><br>' + g.rules.regular + '</p></div>',
      (last === 'regular' ? [['📘 Regular rules', 'btn'], ['🏚️ Hood rules', 'btn green']] : [['🏚️ Hood rules', 'btn green'], ['📘 Regular rules', 'btn']]).concat([['‹ Back', 'btn ghost']]));
    if (i !== 0 && i !== 1) return null; // ‹ Back: don't start the game
    const mode = (last === 'regular' ? ['regular', 'hood'] : ['hood', 'regular'])[i];
    try { localStorage.setItem(key, mode); } catch (e) {} return mode;
  }

  /* ---------------- hood chess pieces (drawn) ---------------- */
  let CH_SET = null;
  const SKIN = ['#8d5524', '#6b3e1f', '#a0662f', '#4a2a14'], BADGE = { k: '♚', q: '♛', b: '♝', n: '♞', r: '♜', p: '♟' };
  function pieceSVG(t, white, hood) {
    if (!hood) { const ch = { k: '♚', q: '♛', b: '♝', n: '♞', r: '♜', p: '♟' }[t]; return '<svg class="pc" viewBox="0 0 100 100"><text x="50" y="80" text-anchor="middle" font-size="86" fill="' + (white ? '#fff' : '#111') + '" stroke="' + (white ? '#222' : '#ddd') + '" stroke-width="2.5">' + ch + '</text></svg>'; }
    const W = CH_SET || {}, tm = white ? { a: W.a || '#d32f2f', b: W.b || '#f4f4f4' } : { a: '#1565c0', b: '#1d1d22' }, sk = white ? SKIN[0] : SKIN[3];
    const badge = '<circle cx="82" cy="82" r="15" fill="' + (white ? '#fff' : '#111') + '" stroke="' + tm.a + '" stroke-width="4"/><text x="82" y="91" text-anchor="middle" font-size="22" fill="' + (white ? '#111' : '#fff') + '">' + BADGE[t] + '</text>';
    let g = '';
    if (t === 'p') // crackhead: rail thin, dirty stained tank top, raggedy hair, sunken eyes, one tooth
      g = '<path d="M38 96 L42 66 L58 66 L62 96 Z" fill="#5d5346"/><path d="M40 96l2-6 3 6M56 96l2-6 3 6" stroke="#2b261f" stroke-width="2" fill="none"/>' +
        '<path d="M36 68 Q35 46 42 42 L58 42 Q65 46 64 68 Z" fill="#cfc7a8"/><circle cx="45" cy="52" r="3.5" fill="#8a7a3c" opacity=".8"/><circle cx="56" cy="61" r="4" fill="#6b5a2a" opacity=".7"/><path d="M42 64l4-3 3 4" stroke="#7a6b3a" stroke-width="2" fill="none"/>' +
        '<path d="M36 46 L26 66 M64 46 L74 64" stroke="' + sk + '" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="50" cy="28" rx="12" ry="14" fill="' + sk + '"/><path d="M37 22 l-4 -8 6 4 0 -9 5 7 3 -9 3 8 5 -8 1 9 6 -5 -2 9" fill="#2a2018" stroke="#2a2018" stroke-width="2"/>' +
        '<ellipse cx="45" cy="27" rx="3.5" ry="3" fill="#f3e3a0"/><ellipse cx="55" cy="27" rx="3.5" ry="3" fill="#f3e3a0"/><circle cx="45" cy="27.5" r="1.4" fill="#c62828"/><circle cx="55" cy="27.5" r="1.4" fill="#c62828"/>' +
        '<path d="M41 31 q4 2 8 0 M51 31 q4 2 8 0" stroke="#3b2a1a" stroke-width="1.4" fill="none" opacity=".8"/><path d="M45 36 q5 4 10 0" stroke="#2a1a10" stroke-width="2" fill="#3b1a10"/><rect x="49" y="36" width="2.5" height="3" fill="#e8d36a"/>' +
        '<circle cx="62" cy="20" r="1.2" fill="#222"/><circle cx="66" cy="16" r="1" fill="#222"/><path d="M60 19l3-2M64 15l3-2" stroke="#222" stroke-width=".7"/>' +
        '<path d="M36 34 q-3 3 -1 6" stroke="#5a4a30" stroke-width="1.5" fill="none"/><rect x="34" y="66" width="32" height="5" fill="' + tm.a + '" opacity=".8"/>';
    else if (t === 'r') // a boarded-up trap house
      g = '<path d="M14 50 L50 18 L86 50 Z" fill="#4e3b2a"/><rect x="20" y="48" width="60" height="44" fill="#7b6a58"/><rect x="20" y="48" width="60" height="44" fill="none" stroke="#3a2c1f" stroke-width="2"/>' +
        '<rect x="27" y="56" width="18" height="14" fill="#1b1b1b"/><path d="M25 58 L47 68 M25 68 L47 58" stroke="#b68b52" stroke-width="4"/><rect x="55" y="62" width="17" height="30" fill="#3b2a1a"/><path d="M53 70 h21 M53 80 h21" stroke="#b68b52" stroke-width="4"/>' +
        '<text x="34" y="86" font-size="8" fill="#e0e0e0" font-weight="700">' + (white ? 'E$T' : 'W$T') + '</text><rect x="20" y="88" width="60" height="5" fill="' + tm.a + '"/><path d="M60 30 l4 -10 4 10" fill="' + tm.a + '"/>';
    else if (t === 'n') // pit bull with a spiked collar
      g = '<path d="M30 96 Q28 70 40 60 L64 58 Q74 70 72 96 Z" fill="' + (white ? '#c8b29a' : '#6d6d74') + '"/><rect x="34" y="58" width="36" height="8" rx="3" fill="' + tm.a + '"/><path d="M38 58l3-5 3 5M48 58l3-5 3 5M58 58l3-5 3 5" fill="#ddd"/>' +
        '<ellipse cx="54" cy="40" rx="22" ry="18" fill="' + (white ? '#d9c3a8' : '#7d7d85') + '"/><path d="M34 26 L28 12 L42 22 Z M70 24 L78 12 L72 28 Z" fill="' + (white ? '#b89c7e' : '#5a5a62') + '"/>' +
        '<ellipse cx="66" cy="48" rx="13" ry="9" fill="' + (white ? '#ead7bf' : '#9a9aa2') + '"/><ellipse cx="74" cy="44" rx="4.5" ry="3.5" fill="#1a1a1a"/><circle cx="48" cy="36" r="3.2" fill="#1a1a1a"/><circle cx="60" cy="34" r="3" fill="#1a1a1a"/><path d="M44 31 l8 3 M57 31 l7 -2" stroke="#222" stroke-width="2"/>' +
        '<path d="M60 54 q7 4 14 -2" stroke="#1a1a1a" stroke-width="2" fill="#c0392b"/><path d="M63 54 l1 3 2-3 M69 54 l1 3 2-3" fill="#fff"/>';
    else if (t === 'b') // the dope boy: backwards fitted, shades, chain
      g = '<path d="M28 96 Q30 64 50 60 Q70 64 72 96 Z" fill="' + tm.b + '"/><path d="M28 96 Q30 64 50 60 Q70 64 72 96" fill="none" stroke="' + tm.a + '" stroke-width="3"/><path d="M38 64 Q50 84 62 64" stroke="#f2c94c" stroke-width="3.5" fill="none"/><circle cx="50" cy="80" r="5" fill="#f2c94c"/><text x="50" y="83" text-anchor="middle" font-size="7" font-weight="900" fill="#7a5a00">$</text>' +
        '<ellipse cx="50" cy="38" rx="14" ry="16" fill="' + sk + '"/><path d="M34 32 Q36 16 50 16 Q66 16 66 32 Z" fill="' + tm.a + '"/><path d="M34 31 h-10 q-2 3 2 4 h10" fill="' + tm.a + '"/>' +
        '<rect x="37" y="34" width="12" height="6" rx="2" fill="#111"/><rect x="51" y="34" width="12" height="6" rx="2" fill="#111"/><path d="M49 36h2" stroke="#111" stroke-width="2"/><path d="M44 47 q6 3 12 0" stroke="#3b1a10" stroke-width="2" fill="#f2c94c"/>';
    else if (t === 'q') // trap queen: crown, fur, big hoops
      g = '<path d="M22 96 Q24 62 50 58 Q76 62 78 96 Z" fill="' + tm.b + '"/><path d="M26 74 Q34 58 50 62 Q66 58 74 74 Q66 70 50 72 Q34 70 26 74Z" fill="' + (white ? '#f5f0e6' : '#5b4a6e') + '"/>' +
        '<path d="M30 40 Q28 70 36 76 L64 76 Q72 70 70 40 Z" fill="#1a1110"/><ellipse cx="50" cy="40" rx="14" ry="16" fill="' + sk + '"/>' +
        '<circle cx="35" cy="48" r="5" fill="none" stroke="#f2c94c" stroke-width="2"/><circle cx="65" cy="48" r="5" fill="none" stroke="#f2c94c" stroke-width="2"/>' +
        '<path d="M34 22 L38 10 L44 18 L50 6 L56 18 L62 10 L66 22 Z" fill="#f2c94c" stroke="#a37b00" stroke-width="1.5"/><circle cx="50" cy="13" r="2" fill="' + tm.a + '"/>' +
        '<ellipse cx="45" cy="39" rx="2.2" ry="2.6" fill="#111"/><ellipse cx="55" cy="39" rx="2.2" ry="2.6" fill="#111"/><path d="M42 35l5-1M53 34l5 1" stroke="#111" stroke-width="1.5"/><path d="M45 48 q5 3 10 0" stroke="#8b1a2a" stroke-width="2.5" fill="none"/>';
    else // king: the trap house owner. crown, mink, big chain, gold grill
      g = '<path d="M18 96 Q20 60 50 56 Q80 60 82 96 Z" fill="' + tm.b + '"/><path d="M22 70 Q30 56 50 60 Q70 56 78 70 Q66 66 50 68 Q34 66 22 70Z" fill="' + (white ? '#f5f0e6' : '#3d3d46') + '"/>' +
        '<path d="M34 62 Q50 92 66 62" stroke="#f2c94c" stroke-width="5" fill="none"/><rect x="44" y="78" width="12" height="12" rx="2" fill="#f2c94c"/><text x="50" y="87" text-anchor="middle" font-size="8" font-weight="900" fill="#7a5a00">TH</text>' +
        '<ellipse cx="50" cy="38" rx="16" ry="17" fill="' + sk + '"/><path d="M33 22 L36 6 L43 15 L50 2 L57 15 L64 6 L67 22 Z" fill="#f2c94c" stroke="#a37b00" stroke-width="1.5"/><circle cx="50" cy="10" r="2.5" fill="' + tm.a + '"/>' +
        '<ellipse cx="44" cy="36" rx="2.4" ry="2.4" fill="#111"/><ellipse cx="56" cy="36" rx="2.4" ry="2.4" fill="#111"/><path d="M40 31l7 1M53 32l7-1" stroke="#111" stroke-width="2"/>' +
        '<path d="M42 46 q8 6 16 0 z" fill="#f2c94c" stroke="#a37b00"/><path d="M38 44 q12 14 24 0" stroke="#1a1110" stroke-width="3" fill="none" opacity=".7"/>';
    return '<svg class="pc" viewBox="0 0 100 100">' + g + badge + '</svg>';
  }
  function copSVG(fed) {
    return fed ? '<svg class="cop" viewBox="0 0 100 100"><path d="M26 98 Q28 58 50 54 Q72 58 74 98Z" fill="#111"/><path d="M44 56 L50 74 L56 56" fill="#fff"/><path d="M48 58 L50 76 L52 58" fill="#111"/><text x="50" y="90" text-anchor="middle" font-size="12" font-weight="900" fill="#ffd35a">CIA</text>' +
      '<ellipse cx="50" cy="36" rx="14" ry="16" fill="#c68642"/><path d="M36 30 Q38 18 50 18 Q62 18 64 30" fill="#2a2018"/><rect x="37" y="32" width="11" height="6" rx="2" fill="#000"/><rect x="52" y="32" width="11" height="6" rx="2" fill="#000"/><path d="M48 34h4" stroke="#000" stroke-width="2"/><path d="M64 38 q4 4 0 10" stroke="#ddd" stroke-width="1.5" fill="none"/><path d="M44 46h12" stroke="#5a2a1a" stroke-width="2"/></svg>'
      : '<svg class="cop" viewBox="0 0 100 100"><path d="M26 98 Q28 58 50 54 Q72 58 74 98Z" fill="#1a2c5e"/><path d="M58 66 l6 -2 2 6 -6 2z" fill="#f2c94c"/><path d="M40 72 h20" stroke="#0e1a3a" stroke-width="3"/><text x="50" y="92" text-anchor="middle" font-size="10" font-weight="900" fill="#fff">POLICE</text>' +
      '<ellipse cx="50" cy="38" rx="14" ry="15" fill="#e0ac69"/><path d="M33 28 Q50 10 67 28 L67 32 L33 32 Z" fill="#1a2c5e"/><rect x="31" y="30" width="38" height="4" fill="#0e1a3a"/><circle cx="50" cy="22" r="3" fill="#f2c94c"/>' +
      '<circle cx="44" cy="38" r="2" fill="#111"/><circle cx="56" cy="38" r="2" fill="#111"/><path d="M40 34l7 1M53 35l7-1" stroke="#111" stroke-width="2"/><path d="M44 47 h12" stroke="#5a2a1a" stroke-width="2"/><path d="M42 44 q8 -3 16 0" stroke="#3b2a1a" stroke-width="3" fill="none"/></svg>';
  }

  /* ---------------- chess rules ---------------- */
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const white = p => p && p === p.toUpperCase(), side = p => p ? (white(p) ? 'w' : 'b') : null;
  function chessNew() { const b = Array(64).fill(null), back = 'rnbqkbnr'; for (let i = 0; i < 8; i++) { b[i] = back[i]; b[8 + i] = 'p'; b[48 + i] = 'P'; b[56 + i] = back[i].toUpperCase(); } return { b, turn: 'w', cs: { K: 1, Q: 1, k: 1, q: 1 }, ep: -1, half: 0 }; }
  const rc = i => [i >> 3, i & 7], ix = (r, c) => r * 8 + c, inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
  function attacked(b, sq, by) { // is square sq attacked by side `by`
    const [r, c] = rc(sq), up = by === 'w' ? 1 : -1;
    for (const dc of [-1, 1]) { const rr = r + up, cc = c + dc; if (inb(rr, cc)) { const p = b[ix(rr, cc)]; if (p && side(p) === by && p.toLowerCase() === 'p') return true; } }
    for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) { const rr = r + dr, cc = c + dc; if (inb(rr, cc)) { const p = b[ix(rr, cc)]; if (p && side(p) === by && p.toLowerCase() === 'n') return true; } }
    for (const [dr, dc] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      let rr = r + dr, cc = c + dc, n = 1;
      while (inb(rr, cc)) { const p = b[ix(rr, cc)]; if (p) { if (side(p) === by) { const t = p.toLowerCase(); if (t === 'q' || (t === 'k' && n === 1) || (t === 'r' && (dr === 0 || dc === 0)) || (t === 'b' && dr && dc)) return true; } break; } rr += dr; cc += dc; n++; }
    }
    return false;
  }
  function pseudo(s) {
    const { b, turn } = s, mv = [], fwd = turn === 'w' ? -1 : 1;
    for (let i = 0; i < 64; i++) { const p = b[i]; if (!p || side(p) !== turn) continue; const t = p.toLowerCase(), [r, c] = rc(i);
      const add = (to, extra) => mv.push(Object.assign({ f: i, t: to, p, x: b[to] }, extra || {}));
      if (t === 'p') { const r1 = r + fwd; if (inb(r1, c) && !b[ix(r1, c)]) { if (r1 === 0 || r1 === 7) add(ix(r1, c), { promo: 'q' }); else add(ix(r1, c)); const sr = turn === 'w' ? 6 : 1; if (r === sr && !b[ix(r + 2 * fwd, c)]) add(ix(r + 2 * fwd, c), { dbl: 1 }); }
        for (const dc of [-1, 1]) { const cc = c + dc; if (!inb(r1, cc)) continue; const to = ix(r1, cc); if (b[to] && side(b[to]) !== turn) add(to, (r1 === 0 || r1 === 7) ? { promo: 'q' } : null); else if (to === s.ep) add(to, { epx: ix(r, cc), x: b[ix(r, cc)] }); } }
      else if (t === 'n' || t === 'k') { const D = t === 'n' ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dr, dc] of D) { const rr = r + dr, cc = c + dc; if (inb(rr, cc) && side(b[ix(rr, cc)]) !== turn) add(ix(rr, cc)); }
        if (t === 'k') { const opp = turn === 'w' ? 'b' : 'w', R = turn === 'w' ? 7 : 0, K = turn === 'w' ? 'K' : 'k', Q = turn === 'w' ? 'Q' : 'q';
          if (i === ix(R, 4) && !attacked(b, i, opp)) {
            if (s.cs[K] && !b[ix(R, 5)] && !b[ix(R, 6)] && b[ix(R, 7)] && b[ix(R, 7)].toLowerCase() === 'r' && !attacked(b, ix(R, 5), opp) && !attacked(b, ix(R, 6), opp)) add(ix(R, 6), { castle: [ix(R, 7), ix(R, 5)] });
            if (s.cs[Q] && !b[ix(R, 3)] && !b[ix(R, 2)] && !b[ix(R, 1)] && b[ix(R, 0)] && b[ix(R, 0)].toLowerCase() === 'r' && !attacked(b, ix(R, 3), opp) && !attacked(b, ix(R, 2), opp)) add(ix(R, 2), { castle: [ix(R, 0), ix(R, 3)] }); } } }
      else { const D = t === 'b' ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : t === 'r' ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
        for (const [dr, dc] of D) { let rr = r + dr, cc = c + dc; while (inb(rr, cc)) { const q = b[ix(rr, cc)]; if (q && side(q) === turn) break; add(ix(rr, cc)); if (q) break; rr += dr; cc += dc; } } }
    }
    return mv;
  }
  function make(s, m) {
    const b = s.b.slice(), cs = Object.assign({}, s.cs);
    b[m.t] = m.promo ? (s.turn === 'w' ? m.promo.toUpperCase() : m.promo) : m.p; b[m.f] = null;
    if (m.epx != null) b[m.epx] = null; if (m.castle) { b[m.castle[1]] = b[m.castle[0]]; b[m.castle[0]] = null; }
    const t = m.p.toLowerCase(); if (t === 'k') { if (s.turn === 'w') cs.K = cs.Q = 0; else cs.k = cs.q = 0; }
    for (const [sq, k] of [[63, 'K'], [56, 'Q'], [7, 'k'], [0, 'q']]) if (m.f === sq || m.t === sq) cs[k] = 0;
    return { b, turn: s.turn === 'w' ? 'b' : 'w', cs, ep: m.dbl ? (m.f + m.t) / 2 : -1, half: (t === 'p' || m.x) ? 0 : s.half + 1 };
  }
  const kingSq = (b, sd) => b.findIndex(p => p === (sd === 'w' ? 'K' : 'k'));
  const inCheck = (s, sd) => attacked(s.b, kingSq(s.b, sd), sd === 'w' ? 'b' : 'w');
  function legal(s) { return pseudo(s).filter(m => { const n = make(s, m); return !inCheck(n, s.turn); }); }
  const PST_P = [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0];
  const CEN = i => { const [r, c] = rc(i); return 14 - (Math.abs(3.5 - r) + Math.abs(3.5 - c)) * 4; };
  function evalB(b) { let v = 0; for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const t = p.toLowerCase(), w = white(p); let x = VAL[t]; if (t === 'p') x += PST_P[w ? i : 63 - i]; else if (t === 'n' || t === 'b') x += CEN(i); v += w ? x : -x; } return v; }
  function search(s, d, a, bt) {
    const ms = legal(s); if (!ms.length) return inCheck(s, s.turn) ? -99999 - d : 0; if (d === 0) return (s.turn === 'w' ? 1 : -1) * evalB(s.b);
    ms.sort((x, y) => (y.x ? VAL[y.x.toLowerCase()] : 0) - (x.x ? VAL[x.x.toLowerCase()] : 0));
    for (const m of ms) { const v = -search(make(s, m), d - 1, -bt, -a); if (v >= bt) return v; if (v > a) a = v; } return a;
  }
  function aiMove(s, depth) { let best = null, bv = -Infinity; const ms = shuffle(legal(s)); ms.sort((x, y) => (y.x ? VAL[y.x.toLowerCase()] : 0) - (x.x ? VAL[x.x.toLowerCase()] : 0));
    for (const m of ms) { const v = -search(make(s, m), depth - 1, -Infinity, -bv); if (v > bv) { bv = v; best = m; } } return best; }

  async function chess(run, mode) {
    const hood = mode !== 'regular', diff = (A().difficulty && A().difficulty()) || 'normal', depth = { easy: 1, normal: 2, hard: 3, expert: 3 }[diff] || 2;
    CH_SET = gear('g_chess'); let s = chessNew(), sel = -1, last = null, jail = { w: [], b: [] }, moves = 0;
    const N = boardPx(), SQ = N / 8;
    panel('<div class="bgside"><div class="panel" id="chInfo"></div><div class="btns"><button class="bb g" id="chQuit">Get up</button><button class="bb g" id="chResign">Give up</button></div></div>' +
      '<div class="cb' + (hood ? ' street' : '') + '" id="cb" style="width:' + N + 'px;height:' + N + 'px"></div>' +
      '<div class="bgside">' + (hood ? '<div class="jail"><div class="lbl">🚔 COUNTY JAIL</div><div class="inm" id="jailIn"></div><div class="bars"></div></div>' : '<div class="panel" id="chTaken" style="flex:1"><b>Taken</b><div id="jailIn" style="display:flex;flex-wrap:wrap;gap:2px;margin-top:6px"></div></div>') + '</div>');
    const NAMES = hood ? { k: 'Trap House Owner (King)', q: 'Trap Queen (Queen)', b: 'Dope Boy (Bishop)', n: 'Pit Bull (Knight)', r: 'Trap House (Rook)', p: 'Crackhead (Pawn)' } : { k: 'King', q: 'Queen', b: 'Bishop', n: 'Knight', r: 'Rook', p: 'Pawn' };
    let resolveMove = null, quit = false;
    $('chQuit').onclick = () => { quit = true; if (resolveMove) resolveMove(null); };
    $('chResign').onclick = () => { quit = 'resign'; if (resolveMove) resolveMove(null); };
    const paint = () => {
      const L = sel >= 0 ? legal(s).filter(m => m.f === sel) : [], ck = inCheck(s, s.turn) ? kingSq(s.b, s.turn) : -1;
      $('cb').innerHTML = s.b.map((p, i) => { const [r, c] = rc(i), m = L.find(x => x.t === i);
        return '<div class="sq ' + ((r + c) % 2 ? 'd' : 'l') + (i === sel ? ' sel' : '') + (m ? (m.x ? ' cap' : ' mv') : '') + (last && (last.f === i || last.t === i) ? ' last' : '') + (i === ck ? ' chk' : '') + '" data-q="' + i + '">' + (p ? pieceSVG(p.toLowerCase(), white(p), hood) : '') + '</div>'; }).join('');
      for (const d of $('cb').querySelectorAll('[data-q]')) d.onclick = () => tap(+d.dataset.q);
      $('chInfo').innerHTML = '<b>' + (hood ? '🏚️ Hood Chess' : '♟ Chess') + '</b><br>You: ' + (hood ? '🔴 Eastside (bottom)' : 'White (bottom)') + '<br>' + (s.turn === 'w' ? '👉 Your move' : 'Thinking…') + (ck >= 0 ? '<br><b style="color:#ff6b6b">Check!</b>' : '') +
        (hood ? '<div style="margin-top:6px;font-size:12px;opacity:.85">♟ Crackhead · ♜ Trap house · ♞ Pit bull · ♝ Dope boy · ♛ Trap queen · ♚ Trap house owner</div>' : '');
    };
    const tap = i => { if (s.turn !== 'w' || !resolveMove) return; const p = s.b[i];
      if (sel >= 0) { const m = legal(s).find(x => x.f === sel && x.t === i); if (m) { const r = resolveMove; resolveMove = null; sel = -1; r(m); return; } }
      if (p && white(p)) { sel = i; A().sfx('click'); } else sel = -1; paint(); };
    const sqXY = i => { const [r, c] = rc(i), cb = $('cb').getBoundingClientRect(), pr = $('bgp').getBoundingClientRect(); return [cb.left - pr.left + 6 + c * SQ, cb.top - pr.top + 6 + r * SQ]; };
    async function arrest(m) { // the cops (pawns) or the CIA (anything worth more) come get the captured piece
      const cap = m.x, sqI = m.epx != null ? m.epx : m.t, t = cap.toLowerCase(), wSide = white(cap);
      if (!hood) { jail[wSide ? 'w' : 'b'].push(cap); return; }
      const fed = VAL[t] >= 300, pr = $('bgp'), jb = pr.querySelector('.jail').getBoundingClientRect(), pb = pr.getBoundingClientRect(), [x, y] = sqXY(sqI);
      const perp = document.createElement('div'); perp.className = 'perp'; perp.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + SQ + 'px;height:' + SQ + 'px'; perp.innerHTML = pieceSVG(t, wSide, true) + '<div style="position:absolute;bottom:4px;left:50%;transform:translateX(-50%);font-size:' + (SQ * 0.3) + 'px">⛓️</div>';
      const cop = document.createElement('div'); cop.innerHTML = copSVG(fed); const ce = cop.firstChild; ce.style.width = ce.style.height = SQ * 1.05 + 'px'; ce.style.left = (jb.left - pb.left) + 'px'; ce.style.top = (jb.top - pb.top + 20) + 'px';
      pr.appendChild(ce); flash(fed ? '🕶️ The CIA came for the ' + NAMES[t].split(' (')[0] + '!' : '🚓 Police locked up a crackhead!', 1800); A().sfx(fed ? 'boom' : 'no');
      await wait(30); ce.style.left = (x + SQ * 0.4) + 'px'; ce.style.top = y + 'px'; await wait(600); pr.appendChild(perp);
      const sq = $('cb').querySelector('[data-q="' + sqI + '"] .pc'); if (sq) sq.style.opacity = 0;
      await wait(250); const jx = jb.left - pb.left + 10 + rnd(Math.max(10, jb.width - SQ)), jy = jb.top - pb.top + 30;
      perp.style.left = jx + 'px'; perp.style.top = jy + 'px'; ce.style.left = (jx + SQ * 0.4) + 'px'; ce.style.top = jy + 'px'; await wait(620);
      perp.remove(); ce.remove(); jail[wSide ? 'w' : 'b'].push(cap);
    }
    const paintJail = () => { $('jailIn').innerHTML = jail.w.concat(jail.b).map(p => pieceSVG(p.toLowerCase(), white(p), hood).replace('class="pc"', 'style="width:38px;height:38px"')).join(''); };
    paint(); paintJail();
    let result = null;
    while (!result) {
      H.alive(run);
      const L = legal(s);
      if (!L.length) { result = inCheck(s, s.turn) ? (s.turn === 'w' ? 'lose' : 'win') : 'draw'; break; }
      if (s.half >= 100 || moves > 400) { result = 'draw'; break; }
      if (s.b.filter(Boolean).length === 2) { result = 'draw'; break; }
      let m;
      if (s.turn === 'w') { m = await new Promise(r => { resolveMove = r; }); if (quit) break; }
      else { paint(); await wait(250); m = aiMove(s, depth); await wait(200); }
      H.alive(run);
      if (m.x) { last = m; await arrest(m); }
      s = make(s, m); last = m; moves++; A().sfx(m.x ? 'chip' : 'card'); paintJail(); paint();
      if (m.promo) flash(hood ? (s.turn === 'b' ? 'Your crackhead got clean and became a Trap Queen! 👑' : 'Their crackhead got clean: new Trap Queen!') : 'Pawn promoted to Queen', 2200);
      if (inCheck(s, s.turn)) flash(s.turn === 'w' ? '⚠️ You’re in check' : 'Check!', 1200);
    }
    closePanel();
    if (quit === true) return false;
    if (quit === 'resign') result = 'lose';
    return H.endDialog(result === 'win' ? (hood ? '🏆 Checkmate! You took over the block.' : '🏆 Checkmate! You win.') : result === 'lose' ? (hood ? 'Checkmate. They took your block.' : 'Checkmate. You lost.') : 'It’s a draw.', result === 'win' ? 300 : 0, run, result !== 'win');
  }

  /* ---------------- checkers ---------------- */
  async function checkers(run, mode) {
    const hood = mode !== 'regular', N = boardPx(), SQ = N / 8;
    // board: 0 empty, 1 you (red), 2 you king, -1 them, -2 their king. You move up (row decreasing).
    const B = Array(64).fill(0); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) B[r * 8 + c] = -1; else if (r > 4) B[r * 8 + c] = 1; }
    const mine = v => v > 0, theirs = v => v < 0;
    // hood rules: flying kings slide any number of open squares, and jump a piece from any distance, landing on any open square past it
    function flyJumps(b, i, who) { const [r, c] = rc(i), out = []; for (const dr of [-1, 1]) for (const dc of [-1, 1]) { let r1 = r + dr, c1 = c + dc; while (inb(r1, c1) && !b[ix(r1, c1)]) { r1 += dr; c1 += dc; } if (!inb(r1, c1) || Math.sign(b[ix(r1, c1)]) !== -who) continue; const x = ix(r1, c1); let r2 = r1 + dr, c2 = c1 + dc; while (inb(r2, c2) && !b[ix(r2, c2)]) { out.push({ f: i, t: ix(r2, c2), x }); r2 += dr; c2 += dc; } } return out; }
    function flySteps(b, i) { const [r, c] = rc(i), out = []; for (const dr of [-1, 1]) for (const dc of [-1, 1]) { let r1 = r + dr, c1 = c + dc; while (inb(r1, c1) && !b[ix(r1, c1)]) { out.push({ f: i, t: ix(r1, c1) }); r1 += dr; c1 += dc; } } return out; }
    function jumpsFrom(b, i, who) { if (hood && Math.abs(b[i]) === 2) return flyJumps(b, i, who); const v = b[i], [r, c] = rc(i), dirs = Math.abs(v) === 2 ? [-1, 1] : [who === 1 ? -1 : 1], out = [];
      for (const dr of dirs) for (const dc of [-1, 1]) { const r1 = r + dr, c1 = c + dc, r2 = r + 2 * dr, c2 = c + 2 * dc; if (inb(r2, c2) && b[ix(r1, c1)] && Math.sign(b[ix(r1, c1)]) === -who && !b[ix(r2, c2)]) out.push({ f: i, t: ix(r2, c2), x: ix(r1, c1) }); } return out; }
    function stepsFrom(b, i, who) { if (hood && Math.abs(b[i]) === 2) return flySteps(b, i); const v = b[i], [r, c] = rc(i), dirs = Math.abs(v) === 2 ? [-1, 1] : [who === 1 ? -1 : 1], out = [];
      for (const dr of dirs) for (const dc of [-1, 1]) { const r1 = r + dr, c1 = c + dc; if (inb(r1, c1) && !b[ix(r1, c1)]) out.push({ f: i, t: ix(r1, c1) }); } return out; }
    function allMoves(b, who, forced) { let J = [], S = []; for (let i = 0; i < 64; i++) if (b[i] && Math.sign(b[i]) === who) { J = J.concat(jumpsFrom(b, i, who)); S = S.concat(stepsFrom(b, i, who)); } return forced && J.length ? J : J.concat(S); }
    function apply(b, m) { const n = b.slice(); n[m.t] = n[m.f]; n[m.f] = 0; if (m.x != null) n[m.x] = 0; const r = m.t >> 3; if (n[m.t] === 1 && r === 0) n[m.t] = 2; if (n[m.t] === -1 && r === 7) n[m.t] = -2; return n; }
    const score = b => b.reduce((a, v) => a + (v === 1 ? 10 : v === 2 ? 16 : v === -1 ? -10 : v === -2 ? -16 : 0), 0);
    function best(b, who, d) { const ms = allMoves(b, who, true); if (!ms.length) return { v: who === 1 ? -999 : 999 }; let bm = null, bv = who === 1 ? -Infinity : Infinity;
      for (const m of shuffle(ms)) { let n = apply(b, m); if (m.x != null) { let more = jumpsFrom(n, m.t, who); while (more.length) { n = apply(n, more[0]); more = jumpsFrom(n, more[0].t, who); } }
        const v = d <= 1 ? score(n) : best(n, -who, d - 1).v; if (who === 1 ? v > bv : v < bv) { bv = v; bm = m; } } return { v: bv, m: bm }; }
    let b = B, sel = -1, resolve = null, quit = false, chain = -1, jailN = { me: 0, them: 0 };
    panel('<div class="bgside"><div class="panel" id="ckInfo"></div><div class="btns"><button class="bb g" id="ckQuit">Get up</button><button class="bb g" id="ckEnd" style="display:none">Done jumping</button></div></div>' +
      '<div class="cb' + (hood ? ' street' : '') + '" id="cb" style="width:' + N + 'px;height:' + N + 'px;--sq:' + SQ + 'px"></div><div class="bgside"><div class="panel" id="ckTaken" style="flex:1"></div></div>');
    $('ckQuit').onclick = () => { quit = true; if (resolve) resolve(null); };
    $('ckEnd').onclick = () => { if (resolve) resolve('end'); };
    const CK = gear('g_ck'), cap = (v) => { const me = v > 0, k = Math.abs(v) === 2; return '<div class="ckp' + (k ? ' k' : '') + '" style="background:' + (hood ? (me ? (CK.bg || 'radial-gradient(circle,#ffde59 0 30%,#d4a017 31% 60%,#9b7300 61%)') : 'radial-gradient(circle,#e8e8e8 0 30%,#9aa0a6 31% 60%,#5f6368 61%)') : (me ? '#c62828' : '#212121')) + '">' + (hood ? '<span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 ' + (SQ * 0.22) + 'px system-ui;color:' + (me ? (CK.col || '#5a3d00') : '#333') + ';text-shadow:0 1px 1px rgba(0,0,0,.3)">' + (me ? (CK.txt || 'HENNY') : 'BUD') + '</span>' : '') + '</div>'; };
    const paint = () => { const L = sel >= 0 ? allMoves(b, 1, !hood).filter(m => m.f === sel && (chain < 0 || m.x != null)) : [];
      $('cb').innerHTML = b.map((v, i) => { const [r, c] = rc(i), m = L.find(x => x.t === i); return '<div class="sq ' + ((r + c) % 2 ? 'd' : 'l') + (i === sel ? ' sel' : '') + (m ? (m.x != null ? ' cap' : ' mv') : '') + '" data-q="' + i + '">' + (v ? cap(v) : '') + '</div>'; }).join('');
      for (const d of $('cb').querySelectorAll('[data-q]')) d.onclick = () => tap(+d.dataset.q);
      $('ckInfo').innerHTML = '<b>' + (hood ? '🏚️ Hood Checkers' : '⛀ Checkers') + '</b><br>You: ' + (hood ? 'Cognac caps (bottom)' : 'Red (bottom)') + '<br>' + (resolve ? '👉 Your move' : 'Thinking…') + (hood ? '<div style="font-size:12px;margin-top:6px;opacity:.85">Hood rules: you don’t have to jump. But if you skip a jump, they can <b>huff</b> (take) the piece that should’ve jumped.</div>' : '<div style="font-size:12px;margin-top:6px;opacity:.85">Regular: if you can jump, you must.</div>');
      $('ckTaken').innerHTML = '<b>Taken</b><br>By you: ' + jailN.me + '<br>By them: ' + jailN.them; };
    const tap = i => { if (!resolve) return; if (sel >= 0) { const m = allMoves(b, 1, !hood).find(x => x.f === sel && x.t === i && (chain < 0 || x.x != null)); if (m) { const r = resolve; resolve = null; r(m); return; } }
      if (chain < 0 && b[i] > 0) { sel = i; A().sfx('click'); } paint(); };
    let result = null;
    while (!result) {
      H.alive(run);
      // you
      const mine0 = allMoves(b, 1, false); if (!mine0.length) { result = 'lose'; break; }
      const hadJump = allMoves(b, 1, true).some(m => m.x != null);
      sel = -1; chain = -1; $('ckEnd').style.display = 'none'; let m = await new Promise(r => { resolve = r; paint(); }); if (quit) break; H.alive(run);
      let jumped = false;
      while (m && m !== 'end') { const wasKing = Math.abs(b[m.f]) === 2; b = apply(b, m); A().sfx(m.x != null ? 'chip' : 'card'); if (m.x != null) { jailN.me++; jumped = true; const more = jumpsFrom(b, m.t, 1); if (more.length && !(!wasKing && Math.abs(b[m.t]) === 2)) { chain = m.t; sel = m.t; if (hood) $('ckEnd').style.display = ''; m = await new Promise(r => { resolve = r; paint(); }); if (quit) break; continue; } } break; }
      if (quit) break;
      if (hood && hadJump && !jumped) { // they huff you
        const offenders = []; for (let i = 0; i < 64; i++) if (b[i] > 0 && jumpsFrom(b, i, 1).length) offenders.push(i);
        if (offenders.length) { const h = offenders[0]; b[h] = 0; jailN.them++; paint(); flash('😤 HUFFED! You skipped a jump so they took that piece.', 2200); A().sfx('no'); await wait(900); } }
      paint(); if (!b.some(v => v < 0)) { result = 'win'; break; }
      // them
      await wait(500); H.alive(run);
      const themHad = allMoves(b, -1, true).some(x => x.x != null);
      let r = best(b, -1, 4); if (!r.m) { result = 'win'; break; }
      let tm = r.m; if (hood && themHad && tm.x == null && Math.random() < 0.15) { /* sometimes they skip a jump too */ }
      b = apply(b, tm); if (tm.x != null) { jailN.them++; let more = jumpsFrom(b, tm.t, -1); while (more.length) { await wait(350); paint(); b = apply(b, more[0]); jailN.them++; more = jumpsFrom(b, more[0].t, -1); } }
      A().sfx(tm.x != null ? 'chip' : 'card'); paint(); if (!b.some(v => v > 0)) { result = 'lose'; break; }
    }
    closePanel(); if (quit) return false;
    return H.endDialog(result === 'win' ? '🏆 You cleaned them out!' : 'They took all your pieces.', result === 'win' ? 250 : 0, run, result !== 'win');
  }


  /* ---------------- Run the Block (our own property-trading style) ---------------- */
  // building levels: 1–3 boarded-up trap houses, 4 the dope boy's house, 5 the supplier's house
  const GRP = { br: ['#6d4c2e', 50], lb: ['#7fc8e8', 50], pk: ['#d94c8c', 100], or: ['#ef8a1e', 100], rd: ['#d32f2f', 150], ye: ['#f2d024', 150], gr: ['#2e8b57', 200], db: ['#1e3a8a', 200], tl: ['#14b8a6', 100], pu: ['#7c3aed', 150], gd: ['#b8860b', 200], cn: ['#111111', 250] };
  const P = (n, g, price, r) => ({ k: 'p', n, g, price, r }), BUS = n => ({ k: 'bus', n, price: 200 }), UT = n => ({ k: 'ut', n, price: 150 });
  // 64 squares around an octagon: 8 corners (one every 8) and 7 squares on each side, 11 color sets
  const HBOARD = [
    { k: 'go', n: 'PAYDAY' }, P('Crackhead Alley', 'br', 60, [2, 10, 30, 90, 160, 250]), { k: 'news', n: 'Hood News' }, P('Dumpster Drive', 'br', 60, [4, 20, 60, 180, 320, 450]), { k: 'tax', n: 'Child Support', amt: 200 }, BUS('Bus Stop'), P('Roach Motel Road', 'lb', 100, [6, 30, 90, 270, 400, 550]), { k: 'hustle', n: 'Hustle' },
    { k: 'jail', n: 'COUNTY' }, P('Section 8 Street', 'lb', 100, [6, 30, 90, 270, 400, 550]), P('Busted Hydrant Avenue', 'lb', 120, [8, 40, 100, 300, 450, 600]), UT('Light Bill'), P('Liquor Store Lane', 'pk', 140, [10, 50, 150, 450, 625, 750]), { k: 'news', n: 'Hood News' }, P('Pawn Shop Parkway', 'pk', 140, [10, 50, 150, 450, 625, 750]), P('Check Cashin’ Court', 'pk', 160, [12, 60, 180, 500, 700, 900]),
    { k: 'robbed', n: 'GOT ROBBED' }, BUS('Jitney Stand'), P('Chicken Spot Avenue', 'or', 180, [14, 70, 200, 550, 750, 950]), { k: 'hustle', n: 'Hustle' }, P('Corner Store Circle', 'or', 180, [14, 70, 200, 550, 750, 950]), P('Laundromat Lane', 'or', 200, [16, 80, 220, 600, 800, 1000]), P('Bodega Boulevard', 'tl', 200, [16, 80, 220, 600, 800, 1000]), { k: 'news', n: 'Hood News' },
    { k: 'corner', n: 'THE CORNER' }, P('Wig Shop Way', 'tl', 210, [17, 85, 235, 625, 825, 1025]), P('Nail Shop Strip', 'tl', 220, [18, 90, 250, 650, 850, 1050]), UT('Gas Bill'), P('Dice Game Drive', 'rd', 220, [18, 90, 250, 700, 875, 1050]), { k: 'hustle', n: 'Hustle' }, P('Candy Lady Street', 'rd', 220, [18, 90, 250, 700, 875, 1050]), P('Barbershop Boulevard', 'rd', 240, [20, 100, 300, 750, 925, 1100]),
    { k: 'comeup', n: 'THE COME UP' }, BUS('Gypsy Cab'), P('Tattoo Parlor Place', 'pu', 250, [21, 105, 315, 775, 950, 1125]), { k: 'news', n: 'Hood News' }, P('Smoke Shop Street', 'pu', 250, [21, 105, 315, 775, 950, 1125]), P('Pool Hall Parkway', 'pu', 260, [22, 110, 330, 800, 975, 1150]), P('Car Wash Avenue', 'ye', 260, [22, 110, 330, 800, 975, 1150]), { k: 'tax', n: 'Street Tax', amt: 100 },
    { k: 'gojail', n: 'GOT KNOCKED' }, P('Chop Shop Court', 'ye', 270, [23, 115, 345, 825, 1000, 1175]), UT('Water Bill'), P('Rim Shop Road', 'ye', 280, [24, 120, 360, 850, 1025, 1200]), { k: 'hustle', n: 'Hustle' }, P('Strip Club Street', 'gr', 300, [26, 130, 390, 900, 1100, 1275]), P('Hustler’s Hill Road', 'gr', 300, [26, 130, 390, 900, 1100, 1275]), P('Dealership Drive', 'gr', 320, [28, 150, 450, 1000, 1200, 1400]),
    { k: 'party', n: 'BLOCK PARTY' }, BUS('Greyhound'), P('Jewelry Row', 'gd', 330, [30, 155, 465, 1025, 1225, 1425]), { k: 'news', n: 'Hood News' }, P('Penthouse Place', 'gd', 340, [32, 160, 480, 1050, 1250, 1450]), { k: 'tax', n: 'Lawyer Fees', amt: 150 }, P('Yacht Club Road', 'gd', 350, [34, 170, 500, 1075, 1275, 1475]), { k: 'hustle', n: 'Hustle' },
    { k: 'robbed', n: 'GOT ROBBED' }, P('Trap House Place', 'db', 360, [35, 175, 500, 1100, 1300, 1500]), { k: 'news', n: 'Hood News' }, P('Kingpin Court', 'db', 380, [40, 190, 550, 1250, 1500, 1750]), { k: 'comeup', n: 'THE COME UP' }, P('Plug’s House Boulevard', 'db', 400, [50, 200, 600, 1400, 1700, 2000]), { k: 'hustle', n: 'Hustle' }, { k: 'tax', n: 'Tow Lot', amt: 75 }];
  // THE CORNERS: a property on every bend of the octagon (between the straight sides), the richest set on the board
  const CNR = [['Liquor Store Corner', 400], ['Bus Stop Corner', 410], ['Chicken Spot Corner', 420], ['Pay Phone Corner', 430], ['Gas Station Corner', 440], ['Church Steps Corner', 450], ['Check Cashin’ Corner', 460], ['Trap Corner', 480]];
  { const L = HBOARD.splice(0); for (let k = 0; k < 8; k++) { HBOARD.push(...L.slice(k * 8, k * 8 + 8)); const [n, pr] = CNR[k]; HBOARD.push(P(n, 'cn', pr, [60 + k * 4, 280 + k * 10, 800 + k * 25, 1800 + k * 40, 2200 + k * 50, 2600 + k * 60])); } }
  const NS = HBOARD.length, JAIL = HBOARD.findIndex(q => q.k === 'jail'), SQ = n => HBOARD.findIndex(q => q.n === n);
  const HUSTLE = [['Your cousin paid you back. Collect 🪙150.', 'get', 150], ['Got caught slippin’. Pay 🪙50.', 'pay', 50], ['Hit a lick. Collect 🪙200.', 'get', 200], ['Car got booted. Pay 🪙75.', 'pay', 75], ['Go to Plug’s House Boulevard.', 'to', 'Plug’s House Boulevard'], ['Take the bus to Payday. Collect 🪙200.', 'to', 0],
    ['The feds kicked in the door. Go straight to County.', 'jail'], ['Bail money from your grandma. Keep this to get out of County free.', 'free'], ['Go back 3 spaces. You forgot your stash.', 'back', 3], ['Ride to the Jitney Stand.', 'to', 'Jitney Stand'], ['Won the dice game. Collect 🪙100 from each player.', 'each', 100], ['Paid for everybody’s food. Pay each player 🪙50.', 'eachpay', 50],
    ['Your EBT card reloaded early. Collect 🪙150.', 'get', 150], ['Got jumped walking home. Lose 10% of your cash.', 'robbed', 10], ['Catch the next bus. Go to the nearest stop; if somebody owns it, pay them double.', 'bus'],
    ['The plug fronted you. Collect 🪙250.', 'get', 250], ['Lost your re-up in a raid. Pay 🪙150.', 'pay', 150], ['Ran a block party. Collect 🪙20 for every building you own.', 'perb', 20],
    ['Bootleg DVDs sold out. Collect 🪙60.', 'get', 60], ['Sold fake sneakers and got caught. Go straight to County.', 'jail'], ['Hit the scratch-off. Collect 🪙300.', 'get', 300],
    ['Your homie needs a ride. Go to Gypsy Cab.', 'to', 'Gypsy Cab'], ['Shortcut through the alley. Move up 4 spaces.', 'fwd', 4], ['Trap phone got tapped. Pay 🪙25 per trap house, 🪙100 per dope boy’s or supplier’s house.', 'repair'],
    ['Took a plea deal. Keep this to get out of County free.', 'free'], ['Got caught with no license. Pay 🪙100.', 'pay', 100], ['Made it rain at the strip club. Pay 🪙40 to each player.', 'eachpay', 40]];
  const NEWS = [['Tax refund hit. Collect 🪙100.', 'get', 100], ['Doctor bill. Pay 🪙100.', 'pay', 100], ['Sold a plate at the cookout. Collect 🪙25.', 'get', 25], ['Found 🪙50 in your old jeans.', 'get', 50], ['Phone got cut off. Pay 🪙40 to turn it back on.', 'pay', 40], ['Your block raised your rent. Pay 🪙25 per trap house, 🪙100 per dope boy’s or supplier’s house.', 'repair'],
    ['Somebody snitched. Go to County.', 'jail'], ['Lawyer on retainer. Keep this to get out of County free.', 'free'], ['Payday came early. Go to Payday.', 'to', 0], ['Sold your old kicks. Collect 🪙75.', 'get', 75], ['Birthday money from the whole block. Collect 🪙10 from each player.', 'each', 10], ['Got a stimulus check. Collect 🪙200.', 'get', 200],
    ['Section 8 approved you. Collect 🪙150.', 'get', 150], ['Light bill went up. Pay 🪙60.', 'pay', 60], ['Child support caught up with you. Pay 🪙200.', 'pay', 200],
    ['Water got shut off. Pay 🪙50.', 'pay', 50], ['Pastor took up a second offering. Pay 🪙20.', 'pay', 20], ['Won the church raffle. Collect 🪙100.', 'get', 100],
    ['Landlord did repairs and raised the rent. Pay 🪙40 per trap house, 🪙115 per dope boy’s or supplier’s house.', 'repair2'], ['Neighborhood watch saw you. Go to County.', 'jail'],
    ['Cookout at the park. Everybody pays you 🪙20 for a plate.', 'each', 20], ['Your car got towed. Pay 🪙90.', 'pay', 90], ['Back pay came through. Collect 🪙180.', 'get', 180],
    ['Corner store ran a tab on you. Pay 🪙30.', 'pay', 30], ['Free lunch for the block. Go to The Corner.', 'to', 'THE CORNER'], ['Your grandma’s house paid off. Collect 🪙50 for every building you own.', 'perb', 50],
    ['Repo man is coming. Go back 3 spaces.', 'back', 3], ['Pawned your chain. Collect 🪙120.', 'get', 120]];
  const TOK0 = ['🧢', '💰', '🐕', '🛒'], TNAME = ['You', 'Big Mike', 'Pooh', 'Lil Ray'];
  // the pieces you pick from: all hood
  const PIECES = [['🥾', 'Work boots'], ['🛒', 'Shopping cart'], ['💳', 'EBT card'], ['🎫', 'Bus pass'], ['🚲', 'Stolen bike'], ['🍺', 'Forty in a bag'], ['🐕', 'Pit bull'], ['🧢', 'Fitted cap'], ['👟', 'Fresh kicks'], ['📻', 'Boombox'],
    ['🍗', 'Chicken box'], ['🎲', 'Dice'], ['⛓️', 'Gold chain'], ['💵', 'Knot of cash'], ['📱', 'Burner phone'], ['🚗', 'Old-school coupe'], ['🧃', 'Quarter water'], ['🌶️', 'Hot chips'], ['💈', 'Barber pole'], ['🍬', 'Candy lady bag']];
  // Run the Block's own mascot "Big Homie": fitted cap, gold grill, Cuban link, fan of cash, Timbs
  function bigHomie(h) { return '<svg viewBox="0 0 120 200" style="height:' + h + 'px;width:auto;filter:drop-shadow(3px 4px 0 #000)">' +
    '<ellipse cx="60" cy="194" rx="40" ry="5" fill="rgba(0,0,0,.45)"/>' +
    '<path d="M38 150 L36 186 H54 L57 150 Z M63 150 L66 186 H84 L82 150 Z" fill="#3b5ba8"/>' +            // baggy jeans
    '<path d="M30 184 h26 v10 h-30 q-2-6 4-10Z M64 184 h26 q6 4 4 10 h-30Z" fill="#c8872b"/><path d="M30 192 h26 M64 192 h30" stroke="#5a3a12" stroke-width="2"/>' + // Timbs
    '<path d="M30 92 Q60 82 90 92 L96 152 H24 Z" fill="#f2f2f2"/><path d="M30 92 Q60 82 90 92" stroke="#ddd" stroke-width="2" fill="none"/>' + // long white tee
    '<path d="M30 96 L14 132 L24 138 L38 110 Z" fill="#f2f2f2"/><circle cx="18" cy="136" r="7" fill="#7a4a2a"/>' +   // left arm
    '<path d="M90 96 L108 120 L100 128 L84 110 Z" fill="#f2f2f2"/><circle cx="104" cy="124" r="7" fill="#7a4a2a"/>' + // right arm up
    '<g transform="translate(104,112) rotate(-20)">' + [-30, -15, 0, 15, 30].map(a => '<rect x="-5" y="-26" width="11" height="22" rx="1.5" fill="#5fae5a" stroke="#2e6b2c" stroke-width="1" transform="rotate(' + a + ' 0 0)"/>').join('') + '</g>' + // fan of cash
    '<rect x="16" y="140" width="6" height="4" fill="#d4af37"/>' +                                    // gold watch
    '<rect x="52" y="74" width="16" height="14" fill="#7a4a2a"/>' +                                   // neck
    '<ellipse cx="60" cy="56" rx="22" ry="25" fill="#7a4a2a"/>' +                                     // head
    '<path d="M36 50 Q36 26 60 26 Q84 26 84 50 Z" fill="#1a1a1a"/><rect x="34" y="46" width="52" height="6" rx="3" fill="#111"/><path d="M84 48 h18 q2 4-2 6 h-16Z" fill="#111"/><circle cx="60" cy="27" r="2.5" fill="#d4af37"/>' + // fitted cap
    '<ellipse cx="51" cy="58" rx="3" ry="3.5" fill="#111"/><ellipse cx="69" cy="58" rx="3" ry="3.5" fill="#111"/><path d="M46 52 l9 2 M74 52 l-9 2" stroke="#111" stroke-width="2"/>' + // eyes + brows
    '<path d="M48 68 Q60 78 72 68 Q60 72 48 68Z" fill="#fff"/><path d="M50 69 h20 v3 h-20z" fill="#f2c94c"/><path d="M54 69v3M58 69v3M62 69v3M66 69v3" stroke="#b8860b" stroke-width=".8"/>' + // gold grill smile
    '<path d="M38 88 Q60 112 82 88" stroke="#d4af37" stroke-width="5" fill="none"/><path d="M38 88 Q60 112 82 88" stroke="#a37b00" stroke-width="5" stroke-dasharray="3 3" fill="none"/><circle cx="60" cy="104" r="7" fill="#f2c94c" stroke="#a37b00" stroke-width="1.5"/><text x="60" y="107.5" text-anchor="middle" font-size="9" font-weight="900" fill="#7a5a00">$</text>' + // Cuban link + medallion
    '<circle cx="38" cy="60" r="2.2" fill="#e0f2fe"/><circle cx="82" cy="60" r="2.2" fill="#e0f2fe"/></svg>'; }
  function copCar(dark, flip) { return '<svg viewBox="0 0 60 30" style="width:100%;height:100%"><g' + (flip ? ' transform="translate(60,0) scale(-1,1)"' : '') + '><rect x="20" y="3" width="16" height="5" rx="2" fill="' + (dark ? '#1565c0' : '#e53935') + '"/><rect x="28" y="3" width="8" height="5" rx="2" fill="' + (dark ? '#e53935' : '#1565c0') + '"/>' +
    '<path d="M8 15 L16 8 H42 L50 15 Z" fill="#111"/><path d="M19 9.5 H30 V15 H14 Z M32 9.5 H41 L47 15 H32 Z" fill="#9ad3ff"/><rect x="2" y="15" width="56" height="9" rx="3" fill="#f5f5f5"/><rect x="2" y="15" width="16" height="9" rx="3" fill="#111"/><rect x="42" y="15" width="16" height="9" rx="3" fill="#111"/>' +
    '<circle cx="14" cy="25" r="4.5" fill="#222"/><circle cx="14" cy="25" r="2" fill="#aaa"/><circle cx="46" cy="25" r="4.5" fill="#222"/><circle cx="46" cy="25" r="2" fill="#aaa"/><rect x="55" y="16" width="3" height="3" fill="#ffd35a"/></g><text x="30" y="22" text-anchor="middle" font-size="5.5" font-weight="900" fill="#111">POLICE</text></svg>'; }
  function bldSVG(lv, L, C) { // what sits on a property — everything looks run down
    if (!lv) return ''; L = L || { roof: '#4a3a2a', wall: '#8a7a66', board: '#c9a46a', car: '#5dade2', mansion: '#b8860b' }; const u = (C || 30) / 30;
    if (lv <= 3) return Array.from({ length: lv }, () => '<svg viewBox="0 0 20 20" style="width:' + 11 * u + 'px;height:' + 11 * u + 'px"><path d="M1 9 L10 1 L19 9 Z" fill="' + L.roof + '"/><path d="M6 4 l3 3" stroke="#000" stroke-width="1.2"/><rect x="3" y="9" width="14" height="10" fill="' + L.wall + '"/><path d="M4 11 L16 17 M4 17 L16 11" stroke="' + L.board + '" stroke-width="2.4"/><rect x="12" y="13" width="3" height="6" fill="#2a1a0a"/>' + (L.soot ? '<path d="M5 9 q2-4 4 0 q2-4 4 0" fill="#000" opacity=".6"/>' : '') + (L.tag ? '<path d="M4 18 q3-3 5 0 t5 -1" stroke="#ff2e7e" stroke-width="1" fill="none"/>' : '') + '</svg>').join('');
    if (lv === 4) return '<svg viewBox="0 0 34 22" style="width:' + 30 * u + 'px;height:' + 19 * u + 'px"><path d="M3 9 L17 1 L31 9 Z" fill="' + L.roof + '"/><rect x="5" y="9" width="24" height="12" fill="' + L.wall + '"/>' +
      '<rect x="8" y="11" width="6" height="5" fill="#1b1b1b"/><path d="M9.5 11v5M11 11v5M12.5 11v5" stroke="#999" stroke-width=".8"/><rect x="18" y="13" width="5" height="8" fill="#5a3a12"/><path d="M5 20 q4-2 8 0" stroke="#ff2e7e" stroke-width="1.2" fill="none"/>' +
      '<rect x="0" y="17" width="13" height="4" rx="1.5" fill="' + L.car + '"/><circle cx="3" cy="21" r="2" fill="#f2c94c"/><circle cx="10" cy="21" r="2" fill="#f2c94c"/><path d="M1 17 l3-2 h5 l2 2" fill="' + L.car + '"/></svg>';
    return '<svg viewBox="0 0 40 24" style="width:' + 36 * u + 'px;height:' + 22 * u + 'px"><path d="M2 9 L20 1 L38 9 Z" fill="' + L.mansion + '"/><rect x="3" y="9" width="34" height="13" fill="' + L.wall + '"/>' +
      '<rect x="6" y="11" width="6" height="5" fill="#111"/><rect x="28" y="11" width="6" height="5" fill="#111"/><path d="M7.5 11v5M9 11v5M10.5 11v5M29.5 11v5M31 11v5M32.5 11v5" stroke="#bbb" stroke-width=".8"/><rect x="17" y="13" width="6" height="9" fill="#3a2508"/><text x="20" y="8" text-anchor="middle" font-size="5" font-weight="900" fill="#fff">$$</text>' +
      '<path d="M0 22 V17 M4 22 V17 M8 22 V17 M32 22 V17 M36 22 V17 M40 22 V17 M0 17.5 H40" stroke="#555" stroke-width="1"/><path d="M0 16 q2-1.5 4 0 t4 0 t4 0 M28 16 q2-1.5 4 0 t4 0 t4 0" stroke="#999" stroke-width=".8" fill="none"/>' +
      '<rect x="11" y="19" width="16" height="4" rx="1.5" fill="' + L.car + '"/><circle cx="14" cy="23" r="2" fill="#f2c94c"/><circle cx="24" cy="23" r="2" fill="#f2c94c"/></svg>';
  }
  const BLD_NAME = lv => lv <= 0 ? 'nothing built' : lv <= 3 ? lv + ' boarded-up trap house' + (lv > 1 ? 's' : '') : lv === 4 ? 'the dope boy’s house' : 'the supplier’s house';
  // board looks you can buy: same squares, same names, a whole different board
  const RB_SKINS = [
    ['street', 'Street (free)', 0, { sq: '#d8d0bb', tx: '#1a1a1a', cn: '#3d3a33', ctx: '#ffd35a', bg: '#2b2a26', rim: '#111', line: '#1a1a1a', fx: '' }],
    ['concrete', 'Cracked concrete', 15000, { sq: '#bcbab2', tx: '#1f1f1f', cn: '#4b4b48', ctx: '#f5f5f4', bg: 'repeating-linear-gradient(35deg,#55534e 0 9px,#4a4844 9px 11px)', rim: '#222', line: '#333', fx: 'background-image:linear-gradient(120deg,transparent 46%,rgba(0,0,0,.25) 47%,transparent 49%);' }],
    ['money', 'Money green', 25000, { sq: '#dcebd3', tx: '#0b2e1a', cn: '#0f3d22', ctx: '#a7f3d0', bg: 'radial-gradient(circle,#166534,#052e16)', rim: '#022c16', line: '#14532d', fx: '' }],
    ['neon', 'Neon nights', 40000, { sq: '#161026', tx: '#f5d0fe', cn: '#2a0f3a', ctx: '#22d3ee', bg: '#05020a', rim: '#ff2e9a', line: '#ff2e9a', fx: 'box-shadow:inset 0 0 6px rgba(255,46,154,.55);' }],
    ['graffiti', 'Spray-paint wall', 45000, { sq: '#f1ece0', tx: '#111', cn: '#1f6f3a', ctx: '#fde047', bg: 'repeating-linear-gradient(0deg,#7a3b28 0 14px,#5a2a1c 14px 16px)', rim: '#000', line: '#222', fx: '' }],
    ['gold', '24k gold', 75000, { sq: '#f6e7b8', tx: '#3a2a05', cn: '#3a2a05', ctx: '#ffd35a', bg: 'linear-gradient(135deg,#8a6a10,#f5c542 50%,#8a6a10)', rim: '#5a4508', line: '#8a6a10', fx: 'box-shadow:inset 0 0 0 1px rgba(255,236,170,.7);' }]];
  const rbOwned = id => { if (id === 'street') return true; try { const S = A().state(); return !!(A().owner && A().owner()) || !!S.vip || !!(S.own && S.own['rbskin:' + id]); } catch (e) { return false; } };
  const rbSkin = () => { let id = 'street'; try { id = A().state().rbSkin || 'street'; if (!rbOwned(id)) id = 'street'; } catch (e) {} return (RB_SKINS.find(k => k[0] === id) || RB_SKINS[0])[3]; };
  function rbPicker(done) { const S = A().state(), cur = S.rbSkin || 'street';
    A().dialog('<h3>🎨 Board looks</h3><p class="sub">Same squares, same names, a whole different board. Buy it once, it’s yours.</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + RB_SKINS.map(([id, nm, p, k]) => '<button data-sk="' + id + '" style="border:2px solid ' + (cur === id ? '#ffcc33' : 'rgba(255,255,255,.2)') + ';border-radius:12px;background:rgba(0,0,0,.35);color:#fff;padding:6px;font:700 12px system-ui"><div style="height:46px;border-radius:8px;background:' + k.bg + ';display:flex;align-items:center;justify-content:center;gap:3px;border:2px solid ' + k.rim + '">' + [0, 1, 2].map(j => '<span style="width:16px;height:26px;background:' + (j === 1 ? k.cn : k.sq) + ';border:1px solid ' + k.line + ';' + k.fx + '"></span>').join('') + '</div>' + esc(nm) + '<br><span style="opacity:.85">' + (rbOwned(id) ? (cur === id ? '✅ On' : 'Yours') : '🪙' + p.toLocaleString()) + '</span></button>').join('') + '</div>', [['Close', 'btn ghost']]);
    setTimeout(() => { for (const b of document.querySelectorAll('#dlg [data-sk]')) b.onclick = () => { const id = b.dataset.sk, sk = RB_SKINS.find(k => k[0] === id); if (rbOwned(id)) { S.rbSkin = id; A().save(); A().sfx('click'); rbPicker(done); if (done) done(); return; }
      if (S.coins < sk[2]) { A().toast('That board look costs 🪙' + sk[2].toLocaleString() + '.'); return; } S.coins -= sk[2]; S.own = S.own || {}; S.own['rbskin:' + id] = 1; S.rbSkin = id; A().save(); A().sfx('coin'); A().toast('🎨 ' + sk[1] + ' is yours.'); rbPicker(done); if (done) done(); }; }, 30); }
  async function hoodopoly(run, mode) {
    // as big as the screen allows (the side panels get narrow), and you can zoom in to read every square
    const hood = mode !== 'regular', BASE = Math.floor(Math.min(innerHeight * 0.985, innerWidth - 2 * Math.min(innerWidth * 0.2, 170) - 24)); let ZOOM = 1.7; try { ZOOM = +localStorage.getItem('hp_zoom') || 1.7; } catch (e) {} let N = Math.round(BASE * ZOOM), C = N * 0.0896; // one square's width on the octagon (8 squares a side)
    const HSKIN = gear('g_house'), TOK = TOK0.slice(), shopTok = gear('g_tok').e;
    { // pick your piece
      const opts = (shopTok && shopTok !== '🧢' ? [[shopTok, 'Your shop piece']] : []).concat(PIECES); let prev = ''; try { prev = localStorage.getItem('hp_piece') || ''; } catch (e) {}
      panel('<div style="max-width:min(92vw,760px);text-align:center"><div style="font:900 22px system-ui;color:#ffd35a;margin-bottom:8px">Pick your Run the Block piece</div><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' +
        opts.map(([e, n], i) => '<button class="bb' + (e === prev ? '' : ' g') + '" data-pc="' + i + '" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px;font-size:12px"><span style="font-size:28px;line-height:1">' + e + '</span>' + esc(n) + '</button>').join('') + '</div></div>');
      const k = await new Promise(res => { for (const b of $('bgp').querySelectorAll('[data-pc]')) b.onclick = () => res(+b.dataset.pc); }); H.alive(run); A().sfx('click');
      TOK[0] = (opts[k] || opts.find(o => o[0] === prev) || PIECES[7])[0]; try { localStorage.setItem('hp_piece', TOK[0]); } catch (e) {}
      const rest = shuffle(PIECES.filter(o => o[0] !== TOK[0])); for (let i = 1; i < 4; i++) TOK[i] = rest[i - 1][0]; }
    const pl = [0, 1, 2, 3].map(i => ({ i, cash: 1500, pos: 0, jail: 0, free: 0, out: false, ai: i > 0, dbl: 0 })), own = {}, lvl = {};
    let pot = 0, turn = 0, round = 0, log = [], sel = -1, resolve = null, quit = false, decks = { hustle: shuffle(HUSTLE.slice()), news: shuffle(NEWS.slice()) };
    // where each square sits on the octagon: side k (0 = bottom, going around clockwise), slot j (0 = the corner square)
    const OCT = Math.tan(Math.PI / 8), cellXY = i => { const k = Math.floor(i / 9), jx = i % 9, D = C * 1.5, Li = 2 * (N / 2 - D) * OCT, w = Li / 9, rin = N / 2 - D;
      const side = kk => { const ph = (90 + 45 * kk) * Math.PI / 180; return { nx: Math.cos(ph), ny: Math.sin(ph), tx: Math.cos(ph + Math.PI / 2), ty: Math.sin(ph + Math.PI / 2) }; };
      const S0 = side(k);
      if (jx < 8) { const o = -4 * w + w * (jx + 0.5), r = rin + D / 2; return { x: N / 2 + S0.nx * r + S0.tx * o, y: N / 2 + S0.ny * r + S0.ty * o, rot: 45 * k, w, h: D, nx: S0.nx, ny: S0.ny }; }
      // the bend: its inner edge runs from the last straight square's inner corner to the next side's first one, so they all touch
      const S1 = side((k + 1) % 8), a = [N / 2 + S0.nx * rin + S0.tx * 4 * w, N / 2 + S0.ny * rin + S0.ty * 4 * w], b = [N / 2 + S1.nx * rin - S1.tx * 4 * w, N / 2 + S1.ny * rin - S1.ty * 4 * w];
      const ph = (90 + 45 * k + 22.5) * Math.PI / 180, nx = Math.cos(ph), ny = Math.sin(ph), wb = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return { x: (a[0] + b[0]) / 2 + nx * D / 2, y: (a[1] + b[1]) / 2 + ny * D / 2, rot: 45 * k + 22.5, w: wb, h: D, nx, ny }; };
    const octPath = (inset) => { const a = N / 2 - inset, pts = []; for (let k = 0; k < 8; k++) { const ang = (22.5 + 45 * k) * Math.PI / 180, R = a / Math.cos(Math.PI / 8); pts.push(((N / 2 + R * Math.cos(ang)) / N * 100).toFixed(2) + '% ' + ((N / 2 + R * Math.sin(ang)) / N * 100).toFixed(2) + '%'); } return 'polygon(' + pts.join(',') + ')'; };
    const say = t => { log.unshift(t); log = log.slice(0, 5); const L = $('hpLog'); if (L) L.innerHTML = log.map(x => '<div>' + x + '</div>').join(''); };
    panel('<div class="bgside" style="width:min(20vw,170px)"><div class="panel" id="hpPl"></div><div class="panel" id="hpLog" style="font-size:12px;min-height:70px"></div></div>' +
      '<div style="position:relative;flex:none;width:' + BASE + 'px;height:' + BASE + 'px"><div id="hpWrap" style="position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;border-radius:6px"><div id="hpB" style="position:relative;width:' + N + 'px;height:' + N + 'px;background:transparent"></div></div>' +
      '<button class="bb" id="hpZoom" style="position:absolute;right:8px;bottom:8px;z-index:9;width:44px;height:44px;padding:0;font-size:21px;border-radius:50%;box-shadow:0 2px 8px #000">🔍</button></div>' +
      '<div class="bgside" style="width:min(20vw,170px)"><div class="panel" id="hpSq" style="font-size:12.5px;min-height:90px"></div><div class="btns" id="hpAct"></div><div class="btns"><button class="bb g" id="hpSkin">🎨 Board look</button><button class="bb g" id="hpEnd">End game</button><button class="bb g" id="hpQuit">Get up</button></div></div>');
    $('hpQuit').onclick = () => { quit = true; if (resolve) resolve('quit'); };
    $('hpSkin').onclick = () => rbPicker(() => paint());
    $('hpEnd').onclick = () => { quit = 'end'; if (resolve) resolve('quit'); };
    // 🔍 zoom: 1× → 1.7× → 2.4× (drag to look around); while zoomed it follows whoever is moving
    $('hpZoom').onclick = () => { ZOOM = ZOOM === 1 ? 1.7 : ZOOM === 1.7 ? 2.4 : 1; try { localStorage.setItem('hp_zoom', ZOOM); } catch (e) {} N = Math.round(BASE * ZOOM); C = N * 0.0896; FS.length = 0; const B = $('hpB'); B.querySelectorAll('.hpDie').forEach(d => d.remove()); if ($('hpDL')) $('hpDL').querySelectorAll('.hpDie').forEach(d => d.remove()); if ($('hpDice')) $('hpDice').style.visibility = ''; B.style.width = B.style.height = N + 'px'; paint(); follow(pl[turn]); A().sfx('click'); };
    function follow(p) { const W = $('hpWrap'), B = $('hpB'); if (!W || !B || ZOOM === 1 || !p) return; const el = B.querySelector('[data-sq="' + p.pos + '"]'); if (!el) return; W.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - W.clientWidth / 2, top: el.offsetTop + el.offsetHeight / 2 - W.clientHeight / 2, behavior: 'smooth' }); }
    const groupOwned = (g, who) => HBOARD.every((sq, i) => sq.g !== g || own[i] === who);
    const count = (k, who) => HBOARD.filter((sq, i) => sq.k === k && own[i] === who).length;
    const worth = p => p.cash + HBOARD.reduce((a, sq, i) => a + (own[i] === p.i ? (sq.price || 0) + (lvl[i] || 0) * (sq.g ? GRP[sq.g][1] : 0) : 0), 0);
    const FS = []; // font size that fits each square's name (worked out once, so words never break)
    const sideOf = i => i % 9 === 0 ? -1 : Math.floor(i / 9);
    function paint() {
      const B = $('hpB'), SK = rbSkin(); let h = '';
      HBOARD.forEach((sq, i) => { const X = cellXY(i), corner = i % 9 === 0, col = sq.g ? GRP[sq.g][0] : null, o = own[i], side = sideOf(i);
        const icon = sq.k === 'bus' ? '🚌' : sq.k === 'ut' ? (sq.n === 'Light Bill' ? '💡' : sq.n === 'Gas Bill' ? '🔥' : '🚰') : sq.k === 'hustle' ? '❓' : sq.k === 'news' ? '📰' : sq.k === 'tax' ? '💸' : sq.k === 'go' ? '💵' : sq.k === 'jail' ? '🚔' : sq.k === 'gojail' ? '🚨' : sq.k === 'corner' ? '🛑' : sq.k === 'robbed' ? '🔫' : sq.k === 'comeup' ? '🤑' : sq.k === 'party' ? '🎉' : '';
        const name = sq.k === 'hustle' ? 'HUSTLE' : sq.k === 'news' ? 'HOOD NEWS' : sq.k === 'go' ? 'PAYDAY' : sq.k === 'jail' ? 'COUNTY JAIL' : sq.k === 'gojail' ? 'GOT KNOCKED' : sq.k === 'corner' ? 'THE CORNER' : sq.n.toUpperCase();
        const price = sq.price ? '🪙' + sq.price : sq.k === 'tax' ? 'PAY 🪙' + sq.amt : sq.k === 'go' ? 'COLLECT 🪙200' : sq.k === 'corner' ? (hood && pot ? 'POT 🪙' + pot : hood ? 'POT' : 'FREE') : sq.k === 'jail' ? 'JUST VISITING' : sq.k === 'robbed' ? 'LOSE 15%' : sq.k === 'comeup' ? 'COLLECT $$$' : sq.k === 'party' ? '+🪙25 EACH' : '';
        const w = X.w, ht = X.h, fs = FS[i] || C * 0.2;
        h += '<div data-sq="' + i + '" style="position:absolute;left:' + (X.x - X.w / 2) + 'px;top:' + (X.y - X.h / 2) + 'px;width:' + X.w + 'px;height:' + X.h + 'px;transform:rotate(' + X.rot + 'deg);background:' + (corner ? (sq.k === 'robbed' ? '#5a1a1a' : sq.k === 'comeup' ? '#1a4a2a' : SK.cn) : SK.sq) + ';border:1px solid ' + SK.line + ';overflow:hidden;cursor:pointer;' + (corner ? '' : SK.fx) + (i === sel ? ';outline:2px solid #ffd35a;z-index:2' : '') + '">' +
          '<div style="position:absolute;left:50%;top:50%;width:' + w + 'px;height:' + ht + 'px;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:stretch;color:' + (corner ? SK.ctx : SK.tx) + ';text-align:center">' +
          (col ? '<div style="height:' + (C * 0.4) + 'px;flex:none;background:' + col + ';border-bottom:1px solid #1a1a1a;display:flex;align-items:center;justify-content:center;gap:1px;overflow:hidden">' + bldSVG(lvl[i] || 0, o === 0 ? HSKIN : null, C) + '</div>' : '') +
          (icon ? '<div style="font-size:' + C * (corner ? 0.38 : 0.36) + 'px;line-height:1.1;margin-top:' + (corner ? C * 0.02 : C * 0.05) + 'px">' + icon + '</div>' : '') +
          '<div class="tn" data-fit="' + i + '" style="flex:1;min-height:0;overflow:hidden;padding:1px 2px;font:800 ' + fs + 'px/1.08 system-ui;word-break:keep-all;overflow-wrap:normal;hyphens:none;white-space:normal;display:flex;align-items:' + (col ? 'flex-start' : 'center') + ';justify-content:center;padding-top:' + C * 0.04 + 'px">' + esc(name) + '</div>' +
          (price ? '<div style="flex:none;font:700 ' + Math.max(5, C * (corner ? 0.1 : 0.15)) + 'px system-ui;padding-bottom:' + C * 0.04 + 'px;white-space:nowrap">' + price + '</div>' : '') + '</div>' +
          (o != null ? '<div style="position:absolute;right:1px;bottom:1px;font-size:' + C * 0.24 + 'px;line-height:1">' + TOK[o] + '</div>' : '') + '</div>'; });
      h = '<div style="position:absolute;inset:0;background:' + SK.rim + ';clip-path:' + octPath(-2) + '"></div><div style="position:absolute;inset:0;background:' + SK.bg + ';clip-path:' + octPath(1) + '"></div>' + h; h += '<div style="position:absolute;left:' + (N / 2 - (N / 2 - C * 1.6) * 0.92) + 'px;top:' + (N / 2 - (N / 2 - C * 1.6) * 0.92) + 'px;width:' + (N - C * 3.2) * 0.92 + 'px;height:' + (N - C * 3.2) * 0.92 + 'px;clip-path:' + octPath(0) + ';display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;background:repeating-linear-gradient(45deg,#3a3732 0 10px,#35322d 10px 20px)"><div style="display:flex;align-items:flex-end;gap:' + C * 0.1 + 'px">' + bigHomie(C * 2.6) + '<div style="font:900 ' + C * 0.95 + 'px Impact,system-ui;color:#ffd35a;letter-spacing:2px;text-shadow:3px 3px 0 #000;transform:rotate(-8deg);margin-bottom:' + C * 0.5 + 'px">RUN THE BLOCK</div></div><div id="hpDice" style="font-size:' + C * 0.8 + 'px">🎲🎲</div><div style="color:#ddd;font:700 ' + C * 0.26 + 'px system-ui">' + (hood ? 'Hood rules' : 'Regular rules') + '</div></div>';
      const keep = [...B.querySelectorAll('.hpDie')]; B.innerHTML = h; keep.forEach(d => B.appendChild(d)); if (keep.length && $('hpDice')) $('hpDice').style.visibility = 'hidden';
      // shrink any name whose longest word doesn't fit (done once per square)
      for (const el of B.querySelectorAll('[data-fit]')) { const i = +el.dataset.fit; if (FS[i]) continue; let f = C * 0.2; el.style.fontSize = f + 'px';
        while ((el.scrollWidth > el.clientWidth + 0.5 || el.scrollHeight > el.clientHeight + 0.5) && f > 4) { f -= 0.4; el.style.fontSize = f + 'px'; } FS[i] = f; }
      // tokens
      const cellBox = i => { const el = B.querySelector('[data-sq="' + i + '"]'); return [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight]; };
      const groups = {}; pl.forEach(p => { if (!p.out && !p.riding) (groups[p.pos] = groups[p.pos] || []).push(p); });
      Object.entries(groups).forEach(([pos, L]) => { const [x0, y0, cw, ch] = cellBox(+pos); L.forEach((p, k) => { const t = document.createElement('div'); t.style.cssText = 'position:absolute;z-index:5;font-size:' + C * 0.3 + 'px;line-height:1;left:' + (x0 + cw * (0.08 + (k % 2) * 0.46)) + 'px;top:' + (y0 + ch * (0.22 + Math.floor(k / 2) * 0.36)) + 'px;filter:drop-shadow(0 2px 2px #000);pointer-events:none'; t.textContent = TOK[p.i]; B.appendChild(t); }); });
      for (const d of B.querySelectorAll('[data-sq]')) d.onclick = () => { sel = +d.dataset.sq; paint(); showSq(sel); };
      $('hpPl').innerHTML = pl.map(p => '<div style="' + (p.out ? 'opacity:.4;text-decoration:line-through' : '') + (p.i === turn ? ';color:#ffd35a' : '') + '">' + TOK[p.i] + ' ' + TNAME[p.i] + ': <b>🪙' + p.cash.toLocaleString() + '</b>' + (p.jail ? ' 🚔' : '') + (p.free ? ' 🎟️' : '') + '</div>').join('') + (hood ? '<div style="margin-top:4px;font-size:12px">🛑 The Corner pot: 🪙' + pot + '</div>' : '');
      { // your properties: one stack per color (count on it); tap any card to look at it
        const mine = {}; HBOARD.forEach((sq, i) => { if (own[i] === 0) { const k = sq.g || sq.k; (mine[k] = mine[k] || []).push(i); } });
        const keys = Object.keys(mine); if (keys.length) { let hh = '<div style="margin-top:6px;font:800 11px system-ui;color:#ffd35a">Your spots</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px">';
          for (const k of keys) { const L = mine[k], col = GRP[k] ? GRP[k][0] : k === 'bus' ? '#9ca3af' : k === 'ut' ? '#facc15' : '#6b7280', all = HBOARD.filter(q => (q.g || q.k) === k).length;
            hh += '<div style="position:relative;width:46px;height:' + (30 + (L.length - 1) * 9) + 'px">' + L.map((i, n) => '<div data-mine="' + i + '" title="' + esc(HBOARD[i].n) + '" style="position:absolute;left:0;top:' + n * 9 + 'px;width:46px;height:30px;border-radius:4px;background:#f3eee0;border:1px solid #111;box-shadow:0 1px 3px #000;overflow:hidden;cursor:pointer"><div style="height:8px;background:' + col + '"></div><div style="font:800 6.5px/1.05 system-ui;color:#111;padding:1px 2px;text-align:center">' + esc(HBOARD[i].n) + '</div></div>').join('') +
              '<div style="position:absolute;right:-5px;top:-6px;background:' + (L.length === all ? '#22c55e' : '#111') + ';color:#fff;border:1px solid #fff;border-radius:9px;font:900 10px system-ui;padding:0 4px;z-index:3">' + L.length + '/' + all + '</div></div>'; }
          hh += '</div>'; $('hpPl').insertAdjacentHTML('beforeend', hh); for (const el of $('hpPl').querySelectorAll('[data-mine]')) el.onclick = () => { sel = +el.dataset.mine; paint(); showSq(sel); }; } }
    }
    function showSq(i) { const sq = HBOARD[i], o = own[i]; let t = '<b>' + esc(sq.n) + '</b><br>';
      if (sq.k === 'p') t += 'Price 🪙' + sq.price + ' · ' + (o != null ? 'Owned by ' + TOK[o] + ' ' + TNAME[o] : 'For sale') + '<br>Rent 🪙' + sq.r[0] + ' (×2 with the whole color)<br>1–3 trap houses: 🪙' + sq.r[1] + ' / 🪙' + sq.r[2] + ' / 🪙' + sq.r[3] + '<br>Dope boy’s house: 🪙' + sq.r[4] + '<br>Supplier’s house: 🪙' + sq.r[5] + '<br>Each build: 🪙' + GRP[sq.g][1] + ' · Now: ' + BLD_NAME(lvl[i] || 0);
      else if (sq.k === 'bus') t += 'Price 🪙200 · Rent 🪙25 / 50 / 100 / 200 for 1–4 rides owned' + (o != null ? '<br>Owned by ' + TOK[o] : '');
      else if (sq.k === 'ut') t += 'Price 🪙150 · Rent: 4× the dice (10× if you own both bills)' + (o != null ? '<br>Owned by ' + TOK[o] : '');
      else if (sq.k === 'corner') t += hood ? 'Land here and take the whole pot of taxes and fines.' : 'Free spot. Nothing happens.';
      else if (sq.k === 'go') t += 'Pass it: collect 🪙200.' + (hood ? ' Land right on it: 🪙400.' : '');
      else if (sq.k === 'gojail') t += 'Go straight to County.'; else if (sq.k === 'jail') t += 'Just visiting, unless you got locked up. Pay 🪙50 bail or roll doubles.';
      else if (sq.k === 'robbed') t += 'You got robbed: lose 15% of your cash' + (hood ? ' (it goes in The Corner pot).' : '.'); else if (sq.k === 'comeup') t += 'You made a come up: collect 🪙100 to 🪙300.'; else if (sq.k === 'party') t += 'Block party: every player pays you 🪙25.';
      else if (sq.k === 'tax') t += 'Pay 🪙' + sq.amt + (hood ? ' (it goes in The Corner pot).' : '.'); else t += 'Draw a card.';
      $('hpSq').innerHTML = t; }
    const ask = btns => new Promise(r => { resolve = r; $('hpAct').innerHTML = btns.map(b => '<button class="bb' + (b[2] ? ' g' : '') + '" data-a="' + b[0] + '">' + b[1] + '</button>').join(''); for (const d of $('hpAct').querySelectorAll('[data-a]')) d.onclick = () => { const f = resolve; resolve = null; $('hpAct').innerHTML = ''; f(d.dataset.a); }; });
    // the dice get thrown across the board from whoever's rolling, tumble, bounce and land face up in the middle
    const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
    const dieFace = v => '<svg viewBox="0 0 100 100" width="100%" height="100%"><rect x="3" y="3" width="94" height="94" rx="18" fill="#fbfbf6" stroke="#222" stroke-width="3"/>' + PIPS[v].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="9" fill="' + (v === 1 ? '#c62828' : '#111') + '"/>').join('') + '</svg>';
    async function rollDice() {
      const Wp0 = $('hpWrap'); let B = $('hpDL'); if (!B && Wp0) { B = document.createElement('div'); B.id = 'hpDL'; B.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:8;overflow:hidden'; Wp0.parentNode.appendChild(B); } // the dice sit over the screen, not on the board, so they stay in view while it scrolls
      const Dt = $('hpDice'); if (Dt) Dt.style.visibility = 'hidden'; B.querySelectorAll('.hpDie').forEach(d => d.remove()); $('hpB').querySelectorAll('.hpDie').forEach(d => d.remove());
      const p = pl[turn], XY = cellXY(p.pos); // throw from the side the roller sits on
      const vw = B.clientWidth || N, vh = B.clientHeight || N, sz = Math.min(C * 0.95, vw * 0.12), mid = vw / 2, from = [mid + XY.nx * vw * 0.42, vh / 2 + XY.ny * vh * 0.42], land = [[mid - sz * 1.15, vh * 0.62], [mid + sz * 0.15, vh * 0.64]]; // thrown from the roller's side of the screen, land in the middle of it
      const dice = [0, 1].map(k => { const d = document.createElement('div'); d.className = 'hpDie'; d.style.cssText = 'position:absolute;z-index:8;width:' + sz + 'px;height:' + sz + 'px;left:0;top:0;filter:drop-shadow(0 4px 4px rgba(0,0,0,.6));pointer-events:none'; const cube = root.DICE3D ? root.DICE3D.make(sz, dieFace) : null; if (cube) { d.appendChild(cube); d.cube = cube; } else d.innerHTML = dieFace(1 + rnd(6)); B.appendChild(d); return d; });
      let a = 1 + rnd(6), b = 1 + rnd(6); const T = 900;
      const anims = dice.map((d, k) => { const [x0, y0] = from, [x1, y1] = land[k], sp = (k ? 1 : -1) * sz * 0.5, r = (k ? 1 : -1) * (540 + rnd(360));
        return d.animate([
          { transform: 'translate(' + (x0 + sp - sz / 2) + 'px,' + (y0 - sz / 2) + 'px) rotate(0deg) scale(1.25)' },
          { transform: 'translate(' + ((x0 + x1) / 2 - sz / 2) + 'px,' + ((y0 + y1) / 2 - sz * 1.4) + 'px) rotate(' + r * 0.55 + 'deg) scale(1.5)', offset: 0.45 },
          { transform: 'translate(' + (x1 + (x0 - x1) * 0.12) + 'px,' + (y1 + (y0 - y1) * 0.12) + 'px) rotate(' + r * 0.85 + 'deg) scale(1.05)', offset: 0.75 },
          { transform: 'translate(' + (x1 + (x0 - x1) * 0.04) + 'px,' + (y1 + (y0 - y1) * 0.04 - sz * 0.25) + 'px) rotate(' + r * 0.95 + 'deg) scale(1.1)', offset: 0.88 },
          { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(' + (r - r % 360 + (k ? 8 : -6)) + 'deg) scale(1)' }
        ], { duration: T, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' }); });
      A().sfx('card'); const tumbles = dice.map((d, k) => d.cube ? d.cube.roll(k ? b : a, T + 250 + k * 60) : Promise.resolve()); // they really tumble and land on the number
      if (!dice[0].cube) { dice[0].innerHTML = dieFace(a); dice[1].innerHTML = dieFace(b); } await Promise.all(anims.map(x => x.finished.catch(() => {})).concat(tumbles)); A().sfx('click');
      if (Dt) Dt.textContent = '⚀⚁⚂⚃⚄⚅'[a - 1] + ' ' + '⚀⚁⚂⚃⚄⚅'[b - 1]; setTimeout(() => { for (const d of dice) { d.style.transition = 'opacity .5s'; d.style.opacity = '0'; setTimeout(() => d.remove(), 600); } if (Dt) Dt.style.visibility = ''; }, 2600); await wait(250); return [a, b]; }
    function pay(p, amt, to) { // to: player index, 'bank', or 'pot'
      p.cash -= amt; if (to === 'pot') { if (hood) pot += amt; } else if (typeof to === 'number') pl[to].cash += amt; }
    async function settle(p, to) { // sell buildings, then properties, if they’re in the hole
      while (p.cash < 0) { const i = HBOARD.findIndex((sq, k) => own[k] === p.i && lvl[k]); if (i < 0) break; lvl[i]--; p.cash += GRP[HBOARD[i].g][1] / 2; }
      while (p.cash < 0) { const i = HBOARD.findIndex((sq, k) => own[k] === p.i); if (i < 0) break; delete own[i]; p.cash += Math.floor(HBOARD[i].price / 2); say(TOK[p.i] + ' sold ' + HBOARD[i].n + ' back to the bank'); }
      if (p.cash < 0) { p.out = true; say('💀 ' + TNAME[p.i] + ' went broke and is out!'); if (typeof to === 'number') pl[to].cash += Math.max(0, p.cash + 0); flash(TNAME[p.i] + ' went broke!', 1800); }
    }
    async function copRide(p) { // the cops pull up wherever you are and drive you to County the quickest way around the block
      const from = p.pos, fw = (JAIL - from + NS) % NS, bw = (from - JAIL + NS) % NS, dir = fw <= bw ? 1 : -1, n = Math.min(fw, bw), B = $('hpB');
      A().sfx('no'); p.riding = true; paint();
      const ctr = i => { const el = B.querySelector('[data-sq="' + i + '"]'); return [el.offsetLeft + el.offsetWidth / 2, el.offsetTop + el.offsetHeight / 2]; };
      const W = C * 1.3, Hh = C * 0.65, car = document.createElement('div');
      car.style.cssText = 'position:absolute;z-index:9;width:' + W + 'px;height:' + Hh + 'px;transition:left .14s linear,top .14s linear;pointer-events:none;filter:drop-shadow(0 3px 3px #000)';
      const tok = '<div style="position:absolute;left:30%;top:-30%;font-size:' + C * 0.34 + 'px">' + TOK[p.i] + '</div>';
      let blink = 0; const paintCar = (flip) => { car.innerHTML = copCar(blink % 2, flip) + tok; };
      let flip = false; paintCar(flip); let [x, y] = ctr(from); car.style.left = (x - W / 2) + 'px'; car.style.top = (y - Hh / 2) + 'px'; B.appendChild(car);
      const siren = setInterval(() => { blink++; paintCar(flip); }, 160);
      try { await wait(650);
        for (let k = 1; k <= n; k++) { H.alive(run); const i = (from + dir * k + NS) % NS, [nx, ny] = ctr(i); if (Math.abs(nx - x) > 1) flip = nx < x; x = nx; y = ny; car.style.left = (x - W / 2) + 'px'; car.style.top = (y - Hh / 2) + 'px'; await wait(150); }
        await wait(450); }
      finally { clearInterval(siren); car.remove(); p.riding = false; }
      p.pos = JAIL; p.jail = 1; paint(); }
    async function moveTo(p, dest, passGo) { while (p.pos !== dest) { p.pos = (p.pos + 1) % NS; if (p.pos === 0 && passGo !== false && dest !== 0) { p.cash += 200; say(TOK[p.i] + ' passed Payday +🪙200'); } paint(); follow(p); await wait(110); H.alive(run); } }
    function rentOf(i, dice) { const sq = HBOARD[i], o = own[i]; if (sq.k === 'p') { const l = lvl[i] || 0; return l ? sq.r[l] : sq.r[0] * (groupOwned(sq.g, o) ? 2 : 0) || sq.r[0]; }
      if (sq.k === 'bus') return 25 * Math.pow(2, count('bus', o) - 1); if (sq.k === 'ut') return dice * (count('ut', o) === 2 ? 10 : 4); return 0; }
    async function card(p, kind) { const D = decks[kind]; if (!D.length) decks[kind] = shuffle((kind === 'hustle' ? HUSTLE : NEWS).slice()); const c = decks[kind].pop(); flash((kind === 'hustle' ? '❓ ' : '📰 ') + c[0], 2600); say(TOK[p.i] + ' ' + c[0]); await wait(900);
      if (c[1] === 'get') p.cash += c[2]; else if (c[1] === 'pay') pay(p, c[2], 'pot'); else if (c[1] === 'jail') { flash('🚨 ' + TNAME[p.i] + ' is going to County!', 1600); await copRide(p); }
      else if (c[1] === 'robbed') pay(p, Math.max(20, Math.floor(Math.max(0, p.cash) * c[2] / 100)), 'pot');
      else if (c[1] === 'perb') { let n = 0; HBOARD.forEach((sq, i) => { if (own[i] === p.i) n += lvl[i] || 0; }); p.cash += n * c[2]; }
      else if (c[1] === 'repair2') { let n = 0; HBOARD.forEach((sq, i) => { if (own[i] === p.i && lvl[i]) n += lvl[i] <= 3 ? 40 * lvl[i] : 115; }); if (n) pay(p, n, 'pot'); }
      else if (c[1] === 'fwd') { await moveTo(p, (p.pos + c[2]) % NS); return land(p, 0); }
      else if (c[1] === 'bus') { let d = p.pos; do d = (d + 1) % NS; while (HBOARD[d].k !== 'bus'); await moveTo(p, d); const o = own[d]; if (o != null && o !== p.i && !pl[o].out) { const r = rentOf(d, 0) * 2; pay(p, r, o); say(TOK[p.i] + ' paid ' + TOK[o] + ' double: 🪙' + r); if (p.cash < 0) await settle(p, o); paint(); return; } return land(p, 0); }
      else if (c[1] === 'free') { p.free++; if (p.i === 0) try { if (!A().state().jailCard) A().toast('🎟️ Hold on to it: if you still have it when the game ends, you keep it for real County.', 4500); } catch (e) {} } else if (c[1] === 'to') { const dst = typeof c[2] === 'string' ? Math.max(0, SQ(c[2])) : c[2]; await moveTo(p, dst); if (dst === 0) { p.cash += 200; } return land(p, 0); }
      else if (c[1] === 'back') { p.pos = (p.pos + NS - c[2]) % NS; paint(); return land(p, 0); }
      else if (c[1] === 'each') pl.forEach(q => { if (q !== p && !q.out) { q.cash -= c[2]; p.cash += c[2]; } });
      else if (c[1] === 'eachpay') pl.forEach(q => { if (q !== p && !q.out) { p.cash -= c[2]; q.cash += c[2]; } });
      else if (c[1] === 'repair') { let n = 0; HBOARD.forEach((sq, i) => { if (own[i] === p.i && lvl[i]) n += lvl[i] <= 3 ? 25 * lvl[i] : 100; }); if (n) pay(p, n, 'pot'); }
      pl.forEach(q => { if (q.cash < 0) settle(q); }); }
    async function land(p, dice) { const i = p.pos, sq = HBOARD[i]; paint(); showSq(i);
      if (sq.k === 'go' && hood) { p.cash += 200; say(TOK[p.i] + ' landed right on Payday: double! +🪙400'); }
      if (sq.k === 'tax') { pay(p, sq.amt, 'pot'); say(TOK[p.i] + ' paid ' + sq.n + ' 🪙' + sq.amt); A().sfx('no'); }
      else if (sq.k === 'corner' && hood && pot) { p.cash += pot; say(TOK[p.i] + ' took The Corner pot: 🪙' + pot + '!'); flash('🛑 ' + TNAME[p.i] + ' took the pot: 🪙' + pot, 1800); pot = 0; A().sfx('win'); }
      else if (sq.k === 'robbed') { const amt = Math.max(25, Math.floor(Math.max(0, p.cash) * 0.15)); pay(p, amt, 'pot'); say('🔫 ' + TNAME[p.i] + ' got robbed for 🪙' + amt); flash('🔫 ' + TNAME[p.i] + ' got ROBBED! Lost 15%: 🪙' + amt, 2000); A().sfx('no'); }
      else if (sq.k === 'comeup') { const amt = 100 + rnd(5) * 50; p.cash += amt; say('🤑 ' + TNAME[p.i] + ' made a come up: +🪙' + amt); flash('🤑 ' + TNAME[p.i] + ' made a COME UP! +🪙' + amt, 2000); A().sfx('win'); }
      else if (sq.k === 'party') { let got = 0; pl.forEach(q => { if (q !== p && !q.out) { q.cash -= 25; got += 25; } }); p.cash += got; say('🎉 ' + TNAME[p.i] + ' threw a block party: +🪙' + got); flash('🎉 Block party! Everybody pays ' + TNAME[p.i] + ' 🪙25', 1800); }
      else if (sq.k === 'gojail') { say('🚨 ' + TNAME[p.i] + ' got knocked. Off to County.'); flash('🚨 Got knocked! Off to County.', 1600); await copRide(p); }
      else if (sq.k === 'hustle' || sq.k === 'news') await card(p, sq.k);
      else if (sq.price) { const o = own[i];
        if (o == null) { let buy = false;
          if (p.ai) buy = p.cash - sq.price > (sq.g === 'db' || sq.g === 'gr' ? 50 : 120);
          else if (p.cash >= sq.price) buy = (await ask([['buy', 'Buy ' + esc(sq.n) + ' 🪙' + sq.price], ['pass', 'Pass', 1]])) === 'buy';
          if (buy) { p.cash -= sq.price; own[i] = p.i; say(TOK[p.i] + ' bought ' + sq.n); A().sfx('chip'); } }
        else if (o !== p.i && !pl[o].out) { const r = rentOf(i, dice); pay(p, r, o); say(TOK[p.i] + ' paid ' + TOK[o] + ' 🪙' + r + ' on ' + sq.n); if (p.i === 0) A().sfx('no'); } }
      if (p.cash < 0) await settle(p, own[i]); paint(); }
    function buildable(p) { return HBOARD.map((sq, i) => i).filter(i => { const sq = HBOARD[i]; return sq.k === 'p' && own[i] === p.i && groupOwned(sq.g, p.i) && (lvl[i] || 0) < 5 && p.cash >= GRP[sq.g][1]; }); }
    async function aiBuild(p) { let b = buildable(p).filter(i => p.cash - GRP[HBOARD[i].g][1] > 250).sort((a, c) => (lvl[a] || 0) - (lvl[c] || 0)); let n = 0; while (b.length && n < 3) { const i = b[0]; p.cash -= GRP[HBOARD[i].g][1]; lvl[i] = (lvl[i] || 0) + 1; say(TOK[p.i] + ' put up ' + BLD_NAME(lvl[i]) + ' on ' + HBOARD[i].n); n++; b = buildable(p).filter(k => p.cash - GRP[HBOARD[k].g][1] > 250).sort((a, c) => (lvl[a] || 0) - (lvl[c] || 0)); } }
    if (root.__hpDemo) root.__hpDemo(own, lvl, pl, { copRide, paint });
    paint(); follow(pl[0]); say('Everybody starts with 🪙1,500. You’re ' + TOK[0] + '.'); showSq(0);
    while (!quit) {
      H.alive(run); const p = pl[turn]; if (p.out) { turn = (turn + 1) % 4; continue; }
      if (pl.filter(q => !q.out).length < 2) break; if (round > 80) { quit = 'end'; break; }
      paint(); let again = true; p.dbl = 0;
      while (again && !p.out && !quit) { again = false;
        if (p.jail) { let act = 'roll';
          if (p.ai) act = p.free ? 'card' : (p.cash > 300 || p.jail >= 3) ? 'bail' : 'roll';
          else act = await ask([['roll', '🎲 Try for doubles'], ['bail', 'Pay 🪙50 bail']].concat(p.free ? [['card', '🎟️ Use get-out card']] : []));
          if (act === 'quit') break;
          if (act === 'card') { p.free--; p.jail = 0; say(TOK[p.i] + ' used a get-out card'); }
          else if (act === 'bail') { pay(p, 50, 'pot'); p.jail = 0; say(TOK[p.i] + ' paid 🪙50 bail'); if (p.cash < 0) await settle(p); }
          else { const [a, b] = await rollDice(); if (a === b) { p.jail = 0; say(TOK[p.i] + ' rolled doubles and walked out'); await moveTo(p, (p.pos + a + b) % NS); await land(p, a + b); continue; } p.jail++; say(TOK[p.i] + ' stays in County'); if (p.jail > 3) { pay(p, 50, 'pot'); p.jail = 0; } break; } }
        if (!p.ai) { const r = await ask([['roll', '🎲 Roll']]); if (r === 'quit') break; } else await wait(450);
        const [a, b] = await rollDice(); if (a === b) { p.dbl++; if (p.dbl >= 3) { say('🚨 Three doubles: ' + TNAME[p.i] + ' got knocked'); await copRide(p); break; } again = true; }
        await moveTo(p, (p.pos + a + b) % NS); await land(p, a + b);
        if (p.jail) again = false;
      }
      if (quit) break;
      if (!p.out) { if (p.ai) await aiBuild(p); else { while (true) { const B = buildable(p); const r = await ask((B.length ? [['build', '🏗️ Build']] : []).concat([['end', 'End turn ➡️', 1]])); if (r !== 'build') { if (r === 'quit') quit = quit || true; break; }
            const k = await A().dialog('<h3>🏗️ Build where?</h3><p class="sub">1–3: boarded-up trap houses · 4: the dope boy’s house · 5: the supplier’s house</p>', B.map(i => [esc(HBOARD[i].n) + ' → ' + BLD_NAME((lvl[i] || 0) + 1) + ' (🪙' + GRP[HBOARD[i].g][1] + ')', 'btn']).concat([['Cancel', 'btn ghost']]));
            if (k >= 0 && k < B.length) { const i = B[k]; p.cash -= GRP[HBOARD[i].g][1]; lvl[i] = (lvl[i] || 0) + 1; say('You put up ' + BLD_NAME(lvl[i]) + ' on ' + HBOARD[i].n); A().sfx('chip'); paint(); } } } }
      turn = (turn + 1) % 4; if (turn === 0) round++;
    }
    closePanel(); try { if (root.LVL && !quit) root.LVL.xp(pl[0].out ? 25 : 60); } catch (e) {}
    try { const S = A().state(); if (pl[0].free > 0 && !S.jailCard) { S.jailCard = 1; A().save(); A().toast('🎟️ You kept your Get Out of County Free card. It works in the real game: use it if you ever get locked up. (You can only carry one.)', 6000); } } catch (e) {} // an unused get-out card comes home with you
    if (quit === true) return false;
    const alive = pl.filter(q => !q.out).sort((a, b) => worth(b) - worth(a)), win = alive[0] && alive[0].i === 0;
    return H.endDialog(win ? '🏆 You run the block! Worth 🪙' + worth(pl[0]).toLocaleString() : (alive[0] ? TNAME[alive[0].i] + ' runs the block.' : 'Game over.') + ' You ended with 🪙' + Math.max(0, worth(pl[0])).toLocaleString() + '.', win ? 400 : 0, run, !win);
  }


  /* ---------------- Hood Scrabble ---------------- */
  const TILES = { A: [1, 9], B: [3, 2], C: [3, 2], D: [2, 4], E: [1, 12], F: [4, 2], G: [2, 3], H: [4, 2], I: [1, 9], J: [8, 1], K: [5, 1], L: [1, 4], M: [3, 2], N: [1, 6], O: [1, 8], P: [3, 2], Q: [10, 1], R: [1, 6], S: [1, 4], T: [1, 6], U: [1, 4], V: [4, 2], W: [4, 2], X: [8, 1], Y: [4, 2], Z: [10, 1], '?': [0, 2] };
  const PREM = (() => { const m = {}, set = (L, t) => L.forEach(([r, c]) => { for (const [a, b] of [[r, c], [r, 14 - c], [14 - r, c], [14 - r, 14 - c], [c, r], [c, 14 - r], [14 - c, r], [14 - c, 14 - r]]) m[a * 15 + b] = t; });
    set([[0, 0], [0, 7]], 'TW'); set([[1, 1], [2, 2], [3, 3], [4, 4], [7, 7]], 'DW'); set([[1, 5], [5, 5]], 'TL'); set([[0, 3], [2, 6], [3, 7], [6, 6]], 'DL'); return m; })();
  let DICT = null, SLANG = null;
  function loadWords() { return new Promise(res => { if (DICT) return res(); const go = () => { DICT = new Set(root.WORDS_EN.split(' ')); SLANG = new Set(root.WORDS_SLANG.split(' '));
      // Ebonics spellings of real words count too (how it's said): runnin, feelins, hustla, playas, docta, dolla, tes, befo, flo, han, col, everythang
      const add = x => { if (x.length > 2 && x.length <= 15) SLANG.add(x); };
      for (const w of DICT) { const L = w.length, e = n => w.endsWith(n), v = w[L - 3];
        if (L >= 5 && e('ing')) add(w.slice(0, -1)); if (L >= 6 && e('ings')) add(w.slice(0, -2) + 's');
        if (L >= 4 && e('er')) add(w.slice(0, -2) + 'a'); if (L >= 5 && e('ers')) add(w.slice(0, -3) + 'as');
        if (L >= 5 && (e('or') || e('ar'))) add(w.slice(0, -2) + 'a'); if (L >= 6 && (e('ors') || e('ars'))) add(w.slice(0, -3) + 'as');
        if (L >= 4 && L <= 7 && e('st') && 'aeiou'.includes(v)) add(w.slice(0, -1));
        if (L >= 4 && L <= 6 && e('ore')) add(w.slice(0, -2)); if (L >= 4 && L <= 6 && e('oor')) add(w.slice(0, -1));
        if (L >= 4 && L <= 7 && e('nd') && 'aeiou'.includes(v)) add(w.slice(0, -1)); if (L >= 4 && L <= 6 && e('ld') && 'aeiou'.includes(v)) add(w.slice(0, -1));
        if (L >= 6 && e('thing')) add(w.slice(0, -5) + 'thang'); }
      res(); };
    if (root.WORDS_EN) return go(); const sc = document.createElement('script'); sc.src = 'js/words.js'; sc.onload = go; sc.onerror = () => { DICT = new Set(); SLANG = new Set(); res(); }; document.head.appendChild(sc); }); }
  async function scrabble(run, mode) {
    const hood = mode !== 'regular';
    A().toast('Loading the words…'); await loadWords(); H.alive(run);
    const isWord = w => { w = w.toLowerCase(); return DICT.has(w) || (hood && SLANG.has(w)); }, isSlang = w => hood && SLANG.has(w.toLowerCase()) && !DICT.has(w.toLowerCase());
    const bag = []; Object.entries(TILES).forEach(([l, [, n]]) => { for (let k = 0; k < n; k++) bag.push(l); }); shuffle(bag);
    const B = Array(225).fill(null); // {l, blank}
    const racks = [[], []], score = [0, 0]; let turn = 0, passes = 0, quit = false, temp = [], pickI = -1, resolve = null, lastWords = '';
    const refill = r => { while (racks[r].length < 7 && bag.length) racks[r].push(bag.pop()); }; refill(0); refill(1);
    const N = boardPx(), C = N / 15;
    panel('<div class="bgside"><div class="panel" id="scInfo"></div><div class="panel" id="scLast" style="font-size:12px;min-height:40px"></div><div class="btns"><button class="bb g" id="scQuit">Get up</button></div></div>' +
      '<div id="scB" style="width:' + N + 'px;height:' + N + 'px;display:grid;grid-template-columns:repeat(15,1fr);grid-template-rows:repeat(15,1fr);gap:1px;background:#1b1712;border:4px solid #1b1712;border-radius:6px"></div>' +
      '<div class="bgside"><div class="panel"><b>Your tiles</b><div id="scRack" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px"></div></div><div class="btns" id="scAct"><button class="bb" id="scPlay">Play</button><button class="bb g" id="scBack">Take back</button><button class="bb g" id="scMix">Mix</button><button class="bb g" id="scSwap">Swap all</button><button class="bb g" id="scPass">Pass</button></div></div>');
    const PC = { TW: ['#b3261e', 'TRIPLE<br>WORD'], DW: ['#e07a9a', 'DOUBLE<br>WORD'], TL: ['#1565c0', 'TRIPLE<br>LTR'], DL: ['#7fb3e0', 'DOUBLE<br>LTR'] };
    const TL = Object.assign({ bg: 'linear-gradient(#f3e2b8,#e0c690)', fg: '#2a1a08', sh: '#8a6a35' }, gear('g_tile')), tile = (l, blank, small) => '<div style="width:100%;height:100%;background:' + TL.bg + ';border-radius:3px;display:flex;align-items:center;justify-content:center;position:relative;color:' + TL.fg + ';font:800 ' + (small ? C * 0.55 : 22) + 'px system-ui;box-shadow:0 2px 0 ' + TL.sh + '">' + (blank ? '<span style="color:#b3261e">' + l + '</span>' : l) + '<span style="position:absolute;right:2px;bottom:0;font-size:' + (small ? C * 0.25 : 10) + 'px">' + (blank ? 0 : TILES[l][0]) + '</span></div>';
    function paint() {
      $('scB').innerHTML = B.map((t, i) => { const tp = temp.find(x => x.i === i), pr = PREM[i]; const inner = t ? tile(t.l, t.blank, 1) : tp ? '<div style="width:100%;height:100%;outline:2px solid #ffd35a;border-radius:3px">' + tile(tp.l, tp.blank, 1) + '</div>' : (i === 112 ? '<span style="font-size:' + C * 0.6 + 'px">⭐</span>' : pr ? '<span style="font:800 ' + C * 0.18 + 'px/1 system-ui;color:#fff;text-align:center">' + PC[pr][1] + '</span>' : '');
        return '<div data-c="' + i + '" style="background:' + (pr ? PC[pr][0] : i === 112 ? '#e07a9a' : '#c9c1a8') + ';display:flex;align-items:center;justify-content:center;cursor:pointer">' + inner + '</div>'; }).join('');
      for (const d of $('scB').querySelectorAll('[data-c]')) d.onclick = () => tapCell(+d.dataset.c);
      const used = temp.map(x => x.ri); $('scRack').innerHTML = racks[0].map((l, k) => used.includes(k) ? '' : '<div data-r="' + k + '" style="width:40px;height:40px;cursor:pointer;' + (k === pickI ? 'transform:translateY(-6px);outline:3px solid #ffd35a;border-radius:4px' : '') + '">' + tile(l === '?' ? ' ' : l, l === '?') + '</div>').join('');
      for (const d of $('scRack').querySelectorAll('[data-r]')) d.onclick = () => { pickI = +d.dataset.r === pickI ? -1 : +d.dataset.r; A().sfx('click'); paint(); };
      $('scInfo').innerHTML = '<b>' + (hood ? '🏚️ Hood Word Up' : '🔤 Word Up') + '</b><br>You: <b>' + score[0] + '</b> · Big Mike: <b>' + score[1] + '</b><br>Tiles left: ' + bag.length + '<br>' + (turn === 0 ? '👉 Your turn' : 'Big Mike is thinking…') + (hood ? '<div style="font-size:12px;margin-top:4px;opacity:.85">Any hood slang counts: finna, drip, bussin, deadass, jawn, hella… Slang words get +10.</div>' : '');
    }
    async function tapCell(i) { if (turn !== 0 || !resolve) return; const tp = temp.findIndex(x => x.i === i); if (tp >= 0) { temp.splice(tp, 1); paint(); return; }
      if (B[i] || pickI < 0) return; let l = racks[0][pickI], blank = false;
      if (l === '?') { const k = await A().dialog('<h3>What letter is the blank?</h3>', 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(x => [x, 'btn ghost'])); if (k < 0 || k > 25) return; l = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[k]; blank = true; }
      temp.push({ i, l, blank, ri: pickI }); pickI = -1; A().sfx('card'); paint(); }
    // works out the words a set of new tiles makes, and their score. Returns {err} or {words, pts}
    function evaluate(T) {
      if (!T.length) return { err: 'Put some tiles down first.' };
      const rows = new Set(T.map(t => Math.floor(t.i / 15))), cols = new Set(T.map(t => t.i % 15)); if (rows.size > 1 && cols.size > 1) return { err: 'Tiles have to be in one line.' };
      const at = i => B[i] || T.find(t => t.i === i), across = rows.size === 1 && (T.length > 1 || (at(T[0].i - 1) && T[0].i % 15 > 0) || (at(T[0].i + 1) && T[0].i % 15 < 14)), step = across ? 1 : 15;
      const first = !B.some(Boolean); if (first && !T.some(t => t.i === 112)) return { err: 'The first word has to cover the ⭐.' };
      const lineOf = (i, st) => { let a = i; while (true) { const n = a - st; if (n < 0 || (st === 1 && Math.floor(n / 15) !== Math.floor(i / 15)) || !at(n)) break; a = n; } const cells = []; let b = a; while (b < 225 && at(b) && (st !== 1 || Math.floor(b / 15) === Math.floor(i / 15))) { cells.push(b); b += st; } return cells; };
      const main = lineOf(T[0].i, step); if (!T.every(t => main.includes(t.i))) return { err: 'There’s a gap in your word.' };
      const words = []; if (main.length > 1) words.push(main); T.forEach(t => { const cr = lineOf(t.i, step === 1 ? 15 : 1); if (cr.length > 1) words.push(cr); });
      if (!words.length) return { err: 'Words need at least 2 letters.' };
      if (!first && !words.some(w => w.some(i => B[i]))) return { err: 'Your word has to touch the tiles on the board.' };
      let pts = 0, out = [], bonus = 0;
      for (const w of words) { let sum = 0, mul = 1; const txt = w.map(i => at(i).l).join('');
        if (!isWord(txt)) return { err: '“' + txt + '” isn’t ' + (hood ? 'a word or hood slang' : 'in the dictionary') + '.' };
        for (const i of w) { const t = at(i), nw = T.find(x => x.i === i), v = t.blank ? 0 : TILES[t.l][0], pr = nw ? PREM[i] : null; sum += v * (pr === 'DL' ? 2 : pr === 'TL' ? 3 : 1); if (nw && (pr === 'DW' || (i === 112 && first))) mul *= 2; if (nw && pr === 'TW') mul *= 3; }
        pts += sum * mul; if (isSlang(txt)) bonus += 10; out.push(txt); }
      if (T.length === 7) pts += 50; return { words: out, pts: pts + bonus, bonus };
    }
    function commit(r, T, ev) { T.forEach(t => { B[t.i] = { l: t.l, blank: t.blank }; }); const idx = T.map(t => t.ri).sort((a, b) => b - a); idx.forEach(k => racks[r].splice(k, 1)); refill(r); score[r] += ev.pts; passes = 0;
      lastWords = (r ? 'Big Mike' : 'You') + ' played ' + ev.words.join(', ') + ' for ' + ev.pts + (ev.bonus ? ' (incl. +' + ev.bonus + ' slang)' : '') + (T.length === 7 ? ' — BINGO! +50' : ''); $('scLast').textContent = lastWords; }
    // the computer: tries every word it can make with its tiles plus one tile already on the board
    function aiPlay() {
      const rack = racks[1].filter(l => l !== '?'), cnt = {}; rack.forEach(l => cnt[l] = (cnt[l] || 0) + 1);
      const boardLetters = new Set(B.filter(Boolean).map(t => t.l)), first = !B.some(Boolean);
      const pool = hood ? [...DICT, ...SLANG] : [...DICT]; const cands = [];
      for (const w0 of pool) { if (w0.length < 2 || w0.length > 8) continue; const w = w0.toUpperCase(), c = Object.assign({}, cnt); let extra = null, ok = true;
        for (const ch of w) { if (c[ch]) c[ch]--; else if (!extra && !first && boardLetters.has(ch)) extra = ch; else { ok = false; break; } } if (ok) cands.push(w); }
      cands.sort((a, b) => b.length - a.length); let best = null;
      const tryPlace = (w, start, st) => { const T = [], used = {}; for (let k = 0; k < w.length; k++) { const i = start + k * st; if (i < 0 || i >= 225 || (st === 1 && Math.floor(i / 15) !== Math.floor(start / 15))) return; if (B[i]) { if (B[i].l !== w[k]) return; continue; }
          const ri = racks[1].findIndex((l, x) => l === w[k] && !used[x]); if (ri < 0) return; used[ri] = 1; T.push({ i, l: w[k], blank: false, ri }); }
        const pre = start - st, post = start + w.length * st; if ((pre >= 0 && (st === 15 || Math.floor(pre / 15) === Math.floor(start / 15)) && B[pre]) || (post < 225 && (st === 15 || Math.floor(post / 15) === Math.floor(start / 15)) && B[post])) return;
        if (!T.length) return; const ev = evaluate(T); if (!ev.err && (!best || ev.pts > best.ev.pts)) best = { T, ev }; };
      const t0 = Date.now();
      for (const w of cands.slice(0, 1500)) { if (Date.now() - t0 > 2500) break;
        if (first) { for (let k = 0; k < w.length; k++) { tryPlace(w, 112 - k, 1); } continue; }
        for (let i = 0; i < 225; i++) { if (!B[i]) continue; for (let k = 0; k < w.length; k++) if (w[k] === B[i].l) { tryPlace(w, i - k, 1); tryPlace(w, i - k * 15, 15); } } }
      return best;
    }
    const act = () => new Promise(r => { resolve = r; });
    $('scQuit').onclick = () => { quit = true; if (resolve) resolve('quit'); };
    $('scPlay').onclick = () => { if (!resolve) return; const ev = evaluate(temp); if (ev.err) { flash('❌ ' + ev.err, 2200); A().sfx('no'); return; } const r = resolve; resolve = null; r({ play: ev }); };
    $('scBack').onclick = () => { temp = []; pickI = -1; paint(); };
    $('scMix').onclick = () => { if (temp.length) return; shuffle(racks[0]); paint(); };
    $('scSwap').onclick = () => { if (!resolve || bag.length < 7) { flash('Not enough tiles left to swap.'); return; } const r = resolve; resolve = null; r('swap'); };
    $('scPass').onclick = () => { if (!resolve) return; const r = resolve; resolve = null; r('pass'); };
    paint();
    while (!quit) {
      H.alive(run); paint();
      if (turn === 0) { const a = await act(); if (a === 'quit') break; H.alive(run);
        if (a.play) { commit(0, temp, a.play); temp = []; A().sfx('chip'); flash('✅ ' + a.play.words.join(', ') + ' +' + a.play.pts, 1600); }
        else if (a === 'swap') { temp = []; bag.push(...racks[0]); racks[0] = []; shuffle(bag); refill(0); passes++; $('scLast').textContent = 'You swapped your tiles.'; }
        else { temp = []; passes++; $('scLast').textContent = 'You passed.'; } }
      else { await wait(400); const m = aiPlay(); H.alive(run); if (m) { commit(1, m.T, m.ev); A().sfx('chip'); flash('Big Mike: ' + m.ev.words.join(', ') + ' +' + m.ev.pts, 2000); } else { passes++; if (bag.length >= 7) { bag.push(...racks[1]); racks[1] = []; shuffle(bag); refill(1); $('scLast').textContent = 'Big Mike swapped his tiles.'; } else $('scLast').textContent = 'Big Mike passed.'; } }
      if ((!bag.length && (!racks[0].length || !racks[1].length)) || passes >= 4) break;
      turn = 1 - turn;
    }
    closePanel(); if (quit) return false;
    const left = r => racks[r].reduce((a, l) => a + (l === '?' ? 0 : TILES[l][0]), 0); score[0] -= left(0); score[1] -= left(1);
    const win = score[0] > score[1];
    return H.endDialog((win ? '🏆 You win ' : score[0] === score[1] ? 'Tie game ' : 'Big Mike wins ') + score[0] + ' to ' + score[1] + '.', win ? 300 : 0, run, !win);
  }

  // add them to the game list
  TG.GAMES.push(
    { id: 'chess', cat: 'board', name: 'Hood Chess', icon: '♟️', run: chess, rules: { hood: 'Hood pieces: crackheads are the pawns, trap houses are the rooks, pit bulls are the knights, dope boys are the bishops, the trap queen and the trap house owner are the queen and king (each one has its chess symbol on it). When a piece gets taken, the police come lock it up — or the CIA if it’s a big piece — and walk it to the county jail cell on the side, where it stays all game. A crackhead that makes it across gets clean and becomes a Trap Queen.', regular: 'Classic chess pieces and board. Taken pieces just go to the side.' }, how: 'Regular chess rules: move your pieces, take theirs, and checkmate their king. Castling, en passant and promotion all work. You’re the bottom side and you move first.' },
    { id: 'checkers', cat: 'board', name: 'Hood Checkers', icon: '⛀', run: checkers, rules: { hood: 'Cognac caps vs beer caps. Flying kings: once you get crowned, your king slides as far as it wants on its diagonal, all the way across the board, and can jump a piece from far away and land on any open square behind it. You don’t have to jump, but if you skip a jump, they huff you: the piece that should’ve jumped gets taken. You can stop a jump chain whenever you want.', regular: 'Regular checkers: if you can jump, you must, and you keep jumping while you can.' }, how: 'Move forward on the dark squares. Jump over their piece to take it. Reach the far side to get crowned: kings move both ways. Take all their pieces (or leave them no moves) to win.' },
    { id: 'hoodopoly', cat: 'board', name: 'Run the Block', icon: '🏚️', run: hoodopoly, rules: { hood: 'Every tax, bail and fine goes in the pot on The Corner: land there and it’s yours. Land right on Payday and get 🪙400 instead of 🪙200.', regular: 'Taxes and fines go to the bank. The Corner is just a free spot. Payday is 🪙200 every time you pass it.' }, how: 'Roll and go around the block. Buy the streets you land on and charge rent. Own a whole color and the rent doubles, then build: 1–3 boarded-up trap houses, then the dope boy’s house, then the supplier’s house. The Trap House and The Plug’s House are the top spots. Doubles roll again; three doubles and you get knocked. Last one with money (or the richest when you end it) runs the block.' },
    { id: 'scrabble', cat: 'board', name: 'Hood Word Up', icon: '🔤', run: scrabble, rules: { hood: 'Every hood slang word counts, from all over: finna, bussin, deadass, jawn, hella, yerr, drip, opp… Slang words get +10 points.', regular: 'Dictionary words only.' }, how: 'Make words on the board with your 7 tiles, crossword style. The first word covers the star. Colored squares double or triple a letter or the whole word. Use all 7 tiles for +50. Most points when the tiles run out wins.' });

  root.BOARDGAMES = { panel, closePanel, flash, rulesPick, pieceSVG, chess, checkers, hoodopoly, scrabble, css, wait, esc, rnd, pick, shuffle, boardPx };
})(window);
