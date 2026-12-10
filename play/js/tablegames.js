/* More games at the same table: Uno, Street Dominoes, Poker (Texas Hold'em, Omaha, Five-Card Draw, Hood Triple Draw (6 cards), 2-7 Triple Draw,
   Seven-Card Stud, Five-Card Stud), Tunk and Pitty Pat. You (seat 0) play the computer players in seats 1–3;
   your partner sits across in Dominoes. Everything is drawn over the 3D table. */
(function (root) {
  'use strict';
  let A = null, RUNID = 0;
  const SU = ['S', 'H', 'D', 'C'], RN = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }, SYM = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const deck52 = () => { const d = []; for (const s of SU) for (let r = 2; r <= 14; r++) d.push({ s, r, id: (RN[r] || r) + s }); return d; };
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cname = c => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[c.r] || c.r) + SYM[c.s];
  function alive(run) { if (run !== RUNID || !A.inGame()) throw new Error('quit'); }
  const sleep = (ms, run) => new Promise(r => setTimeout(r, ms * A.speed())).then(() => alive(run));

  // ---------- the screen ----------
  function css() {
    if (document.getElementById('tgCss')) return;
    const st = document.createElement('style'); st.id = 'tgCss';
    st.textContent = '#tg{position:absolute;inset:0;pointer-events:none;z-index:4}#tg *{box-sizing:border-box}' +
      '#tgCenter{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:78vw;pointer-events:auto}' +
      '#tgInfo{position:absolute;left:12px;top:10px;background:rgba(10,8,20,.72);color:#fff;border-radius:12px;padding:6px 14px;font-weight:700;font-size:14px;text-align:left;max-width:min(46vw,420px)}' +
      '#tgHand{position:absolute;left:0;right:0;bottom:6px;display:flex;justify-content:center;align-items:flex-end;pointer-events:auto;padding:0 140px}' +
      '#tgHand .it{margin:0 -10px;transition:transform .15s;cursor:pointer;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5))}#tgHand .it.sel{transform:translateY(-22px)}#tgHand .it.dim{filter:brightness(.5)}' +
      '#tgDock{position:absolute;left:50%;bottom:calc(var(--tgh,120px) + 14px);transform:translateX(-50%);display:flex;gap:8px;pointer-events:auto;flex-wrap:wrap;justify-content:center}' +
      '#tgDock button{border:0;border-radius:12px;padding:10px 16px;font:700 15px system-ui,sans-serif;background:#ffd35a;color:#1b1030;box-shadow:0 4px 10px rgba(0,0,0,.4)}#tgDock button.g{background:rgba(255,255,255,.16);color:#fff}#tgDock button.r{background:#ef4444;color:#fff}' +
      '.tgCard{border-radius:8px;display:block}.tgPile{display:flex;flex-direction:column;align-items:center;color:#fff;font:700 12px system-ui;gap:4px}' +
      '.tgBoard{display:flex;flex-wrap:wrap;gap:2px;align-items:center;justify-content:center;max-width:76vw;background:rgba(0,0,0,.18);padding:8px;border-radius:14px}' +
      '.tgPileBox{position:relative;width:min(70vw,560px);height:min(42vh,260px);background:rgba(0,0,0,.18);border-radius:18px}.tgPileBox img{position:absolute;height:44px;cursor:pointer;transition:left .15s,top .15s,transform .15s;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}' +
      '.tgCross{flex-direction:column;flex-wrap:nowrap;gap:0;max-width:94vw}.tgCross .cM{display:flex;align-items:center}.tgCross .cL,.tgCross .cR{display:flex;align-items:center}.tgCross .cU,.tgCross .cD{display:flex;flex-direction:column;align-items:center}' +
      '#tgHand.dom{padding:0 150px 0 110px}#tgHand.dom .it{margin:0 3px}' +
      '.tgChips{color:#ffe08a;font:800 15px system-ui;text-shadow:0 2px 4px #000}' +
      '.tgPot{display:flex;flex-direction:column;align-items:center;gap:4px;transition:transform .9s cubic-bezier(.3,.7,.3,1),opacity .9s}.tgPot .stk{display:flex;gap:3px;align-items:flex-end}.tgPot .col{display:flex;flex-direction:column-reverse}.tgPot .chp{width:26px;height:7px;border-radius:50%;margin-top:-3px;border:2px solid rgba(255,255,255,.8);box-shadow:0 1px 2px rgba(0,0,0,.6)}' +
      '.tgPot .amt{background:rgba(0,0,0,.72);border:2px solid #facc15;color:#fde68a;border-radius:14px;padding:4px 14px;font:900 19px system-ui;text-shadow:0 2px 3px #000}' +
      '#tgMine{position:absolute;left:max(96px,env(safe-area-inset-left));bottom:calc(var(--tgh,120px) + 12px);background:rgba(0,0,0,.72);border:2px solid #86efac;color:#dcfce7;border-radius:14px;padding:5px 12px;font:900 15px system-ui;pointer-events:none}' +
      '.tgWin{position:fixed;z-index:60;transform:translate(-50%,-50%);color:#4ade80;font:900 30px system-ui;text-shadow:0 0 10px #000,0 3px 0 #052e16;pointer-events:none;animation:tgUp 2.6s ease-out forwards}@keyframes tgUp{0%{opacity:0;margin-top:20px}15%{opacity:1}80%{opacity:1}100%{opacity:0;margin-top:-50px}}.tgSpread{display:flex;gap:2px;background:rgba(0,0,0,.25);padding:4px;border-radius:8px;cursor:pointer}';
    document.head.appendChild(st);
  }
  function screen() {
    css(); let el = document.getElementById('tg');
    if (!el) { el = document.createElement('div'); el.id = 'tg'; el.innerHTML = '<div id="tgInfo"></div><div id="tgCenter"></div><div id="tgDock"></div><div id="tgHand"></div>'; document.getElementById('game').appendChild(el); }
    el.style.display = ''; return el;
  }
  const $ = id => document.getElementById(id);
  function info(t) { $('tgInfo').innerHTML = t; }
  // the middle of the table uses the "Cards on the table" size, your hand uses "Cards in your hand" (📐 Sizes)
  function center(h) { const ce = $('tgCenter'); ce.innerHTML = h; const k = (root.ZCARD || 1) / zHand(); if (Math.abs(k - 1) > 0.01) ce.querySelectorAll('img[data-c]').forEach(im => { const hh = parseFloat(im.style.height); if (hh) im.style.height = (hh * k) + 'px'; }); }
  function plate(l, t) { A.plateText(l, t); }
  const zHand = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--zHand')) || 1; // the card size setting
  const cardH = () => Math.min(innerHeight * 0.24, 130) * zHand();
  // the pot as real chip stacks: the more that's in, the taller and wider it gets
  const potHtml = (n, id) => { const C = ['#ef4444', '#22c55e', '#3b82f6', '#111827', '#a855f7', '#f59e0b'], stacks = Math.max(1, Math.min(6, Math.ceil(Math.log10(Math.max(10, n)) - 0.5))), per = Math.max(2, Math.min(14, Math.round(Math.log2(Math.max(2, n)) * 0.9)));
    let h = '<div class="tgPot" id="' + (id || 'tgPot') + '"><div class="stk">'; for (let s2 = 0; s2 < stacks; s2++) { h += '<div class="col">'; const cnt = Math.max(1, per - ((s2 * 3) % 5)); for (let k = 0; k < cnt; k++) h += '<div class="chp" style="background:' + C[(s2 + k) % C.length] + '"></div>'; h += '</div>'; } return h + '</div><div class="amt">POT 🪙' + Math.round(n).toLocaleString() + '</div></div>'; };
  const mine = n => { let m = document.getElementById('tgMine'); if (!m) { const tg = document.getElementById('tg'); if (!tg) return; m = document.createElement('div'); m.id = 'tgMine'; tg.appendChild(m); } m.style.display = n == null ? 'none' : ''; if (n == null) return; m.textContent = '🪙 ' + Math.round(n).toLocaleString(); requestAnimationFrame(() => { const it = document.querySelector('#tgHand .it'), r = it && it.getBoundingClientRect(); if (r && r.width) { m.style.left = Math.max(8, r.left - m.offsetWidth - 14) + 'px'; m.style.bottom = '14px'; } else { m.style.left = ''; m.style.bottom = ''; } }); }; // your chips, right next to your cards
  // what you've got right now, shown just to the right of your cards
  const handLabel = t => { let m = document.getElementById('tgHandName'); if (!m) { const tg = document.getElementById('tg'); if (!tg) return; m = document.createElement('div'); m.id = 'tgHandName'; m.style.cssText = 'position:absolute;bottom:14px;background:rgba(0,0,0,.72);border:2px solid #facc15;color:#fde68a;border-radius:14px;padding:5px 12px;font:900 15px system-ui;pointer-events:none;white-space:nowrap'; tg.appendChild(m); }
    m.style.display = t ? '' : 'none'; if (!t) return; m.textContent = '🃏 ' + t; requestAnimationFrame(() => { const its = document.querySelectorAll('#tgHand .it'), r = its.length && its[its.length - 1].getBoundingClientRect(); if (r && r.width) m.style.left = Math.min(innerWidth - m.offsetWidth - 8, r.right + 14) + 'px'; }); };
  const cardImg = (c, h) => '<img class="tgCard" data-c="1" src="' + DECKS.cardURL(A.deck(), c) + '" style="height:' + (h || cardH()) + 'px">';
  const backImg = h => '<img class="tgCard" data-c="1" src="' + DECKS.cardURL(A.deck(), null) + '" style="height:' + (h || cardH() * 0.7) + 'px">';
  // shows my hand; resolves with {i} (a hand item) or {b} (a dock button)
  function ask(items, render, opts) {
    opts = opts || {}; const legal = opts.legal || (() => true), multi = !!opts.multi, sel = new Set(opts.sel || []);
    return new Promise(res => {
      let over = false;
      const paint = () => {
        $('tgHand').innerHTML = items.map((x, i) => '<div class="it' + (sel.has(i) ? ' sel' : '') + (opts.dim !== false && !legal(x, i) ? ' dim' : '') + '" data-i="' + i + '">' + render(x) + '</div>').join('');
        document.documentElement.style.setProperty('--tgh', ($('tgHand').offsetHeight || 120) + 'px');
        $('tgDock').innerHTML = (opts.buttons || []).map((b, k) => '<button data-b="' + k + '" class="' + (b[2] || '') + '">' + b[1] + '</button>').join('');
        for (const d of $('tgHand').querySelectorAll('[data-i]')) d.onclick = () => { if (over) return; const i = +d.dataset.i; if (!items[i] || !legal(items[i], i)) { A.sfx('no'); return; } A.sfx('click'); if (multi) { sel.has(i) ? sel.delete(i) : sel.add(i); paint(); if (opts.onSel) opts.onSel(sel); } else { done({ i }); } };
        for (const d of $('tgDock').querySelectorAll('[data-b]')) d.onclick = () => { if (over) return; A.sfx('click'); done({ b: opts.buttons[+d.dataset.b][0], sel: [...sel] }); };
      };
      const done = r => { over = true; $('tgDock').innerHTML = ''; for (const d of $('tgHand').querySelectorAll('[data-i]')) d.onclick = null; res(r); };
      paint(); if (opts.onPaint) opts.onPaint(paint);
    });
  }
  function showHand(items, render) { $('tgHand').innerHTML = items.map(x => '<div class="it">' + render(x) + '</div>').join(''); $('tgDock').innerHTML = ''; }
  // payouts for table games: a win pays well, a loss pays a little, an instant win takes the pot
  const WIN = 250, LOSS = 50, POT = 2500;
  let RECD = false; // the record for this game is already kept (cash-out games keep it by how much you're up or down)
  const recNow = (r, net) => { try { if (root.PROFILE) root.PROFILE.rec((root.__BW && root.__BW.S && root.__BW.S.game) || '', r, net); } catch (e) {} };
  async function endDialog(text, win, run, lost) {
    if (!RECD) recNow(win ? 'w' : lost ? 'l' : 'p', win || 0); RECD = false;
    if (win) { A.sfx('win'); A.coins(win); } else if (lost) A.coins(LOSS);
    const again = await A.dialog('<h3>' + text + '</h3>' + (win ? '<p>💰 +' + win.toLocaleString() + ' coins</p>' : lost ? '<p>+' + LOSS + ' coins for playing</p>' : ''), [['Play again', 'btn green'], ['Leave the table', 'btn ghost']]);
    alive(run); return again === 0;
  }

  /* =========================== UNO =========================== */
  const UCOL = { R: '#e53935', G: '#43a047', B: '#1e88e5', Y: '#fdd835', P: '#8e24aa', W: '#222' }, UNAME = { R: 'Red', G: 'Green', B: 'Blue', Y: 'Yellow', P: 'Purple' }; // 5 colors, numbers 0-13: its own game, not a copy
  const unoCache = {};
  function unoURL(c) {
    const k = c.c + c.v; if (unoCache[k]) return unoCache[k];
    const W = 120, H = 180, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(0, 0, W, H, 14); x.fill(); x.fillStyle = UCOL[c.c]; x.beginPath(); x.roundRect(7, 7, W - 14, H - 14, 10); x.fill();
    x.save(); x.beginPath(); x.roundRect(7, 7, W - 14, H - 14, 10); x.clip(); x.strokeStyle = 'rgba(255,255,255,.14)'; x.lineWidth = 6; for (let i = -H; i < W + H; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i - H, H); x.stroke(); } x.restore(); // Last Card's own look: stripes and a diamond badge
    x.save(); x.translate(W / 2, H / 2); x.fillStyle = c.c === 'W' ? '#111' : '#fff'; x.beginPath(); x.moveTo(0, -56); x.lineTo(46, 0); x.lineTo(0, 56); x.lineTo(-46, 0); x.closePath(); x.fill(); x.strokeStyle = c.c === 'W' ? '#fff' : 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.stroke(); x.restore();
    if (c.c === 'W') { 'RBYGP'.split('').forEach((cc, i) => { const a0 = -Math.PI / 2 + i * 2 * Math.PI / 5; x.fillStyle = UCOL[cc]; x.beginPath(); x.moveTo(W / 2, H / 2); x.arc(W / 2, H / 2, 32, a0, a0 + 2 * Math.PI / 5); x.fill(); }); }
    const lab = { S: '⊘', V: '⇄', D: '+2', W: '', F: '+4' }[c.v] !== undefined ? { S: '⊘', V: '⇄', D: '+2', W: '', F: '+4' }[c.v] : c.v;
    x.fillStyle = c.c === 'W' ? '#fff' : UCOL[c.c]; x.font = '900 ' + (lab.length > 1 ? 40 : 54) + 'px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (lab) { x.strokeStyle = '#000'; x.lineWidth = 3; x.strokeText(lab, W / 2, H / 2); x.fillText(lab, W / 2, H / 2); }
    x.fillStyle = '#fff'; x.font = '900 22px system-ui'; x.fillText(lab || 'W', 20, 24); x.save(); x.translate(W - 20, H - 24); x.rotate(Math.PI); x.fillText(lab || 'W', 0, 0); x.restore();
    return (unoCache[k] = cv.toDataURL());
  }
  const unoImg = (c, h) => '<img class="tgCard" data-c="1" src="' + unoURL(c) + '" style="height:' + (h || cardH()) + 'px">';
  const unoPts = c => /\d/.test(c.v) ? +c.v : c.c === 'W' ? 50 : 20;
  async function uno(run, mode) {
    const hood = mode !== 'regular'; let stack = 0;
    const deck = []; let id = 0;
    for (const c of 'RGBYP') { deck.push({ c, v: '0', id: id++ }); for (let k = 0; k < 2; k++) for (const v of ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', 'S', 'V', 'D']) deck.push({ c, v, id: id++ }); }
    for (let k = 0; k < 5; k++) deck.push({ c: 'W', v: 'W', id: id++ }, { c: 'W', v: 'F', id: id++ });
    shuffle(deck); const H = [[], [], [], []]; for (let k = 0; k < 7; k++) for (let p = 0; p < 4; p++) H[p].push(deck.pop());
    let top = deck.pop(); while (top.c === 'W') { deck.unshift(top); top = deck.pop(); } const pile = [top]; let color = top.c, dir = 1, turn = 0;
    const draw = n => { const out = []; for (let k = 0; k < n; k++) { if (!deck.length) { const t = pile.pop(); deck.push(...shuffle(pile.splice(0))); pile.push(t); } if (deck.length) out.push(deck.pop()); } return out; };
    const ok = c => c.c === 'W' || c.c === color || c.v === top.v;
    const paint = () => { center('<div class="tgPile">' + backImg() + '<span>' + deck.length + ' left</span></div><div class="tgPile">' + unoImg(top) + '<span style="color:' + UCOL[color] + ';background:#0008;padding:2px 8px;border-radius:8px">' + UNAME[color] + '</span></div>'); for (let l = 1; l < 4; l++) plate(l, H[l].length + (H[l].length === 1 ? ' card · LAST CARD!' : ' cards')); };
    const next = (t, k) => (t + dir * (k || 1) + 8) % 4;
    if (top.v === 'V') dir = -1;
    while (true) {
      alive(run); paint(); A.turn(turn);
      let card = null;
      if (stack) { // hood rules: stack +2 on +2 (or a +4 on anything) to pass it on, or eat the whole stack
        const canStack = c => c.v === 'F' || (c.v === 'D' && top.v === 'D');
        if (turn === 0) { info('😬 Draw ' + stack + '! Stack a ' + (top.v === 'D' ? '+2 or +4' : '+4') + ' to pass it on, or eat it.'); const r = await ask(H[0], c => unoImg(c), { legal: canStack, buttons: [['eat', '😩 Take ' + stack, 'g']] }); alive(run); if (r.b !== 'eat') card = H[0][r.i]; }
        else { await sleep(600, run); card = H[turn].find(canStack) || null; }
        if (!card) { H[turn].push(...draw(stack)); A.bubble(turn, '😩 +' + stack, 1300); A.sfx('deal'); stack = 0; showHand(H[0], c => unoImg(c)); turn = next(turn); continue; }
      } else if (turn === 0) {
        info('Your turn: match <b style="color:' + UCOL[color] + '">' + UNAME[color] + '</b> or ' + (/\d/.test(top.v) ? top.v : 'the symbol'));
        const r = await ask(H[0], c => unoImg(c), { legal: ok, buttons: [['draw', '🂠 Draw a card', 'g']] }); alive(run);
        if (r.b === 'draw') { let [d] = draw(1); if (hood) { let n = 1; while (d && !ok(d) && n < 30) { H[0].push(d); d = draw(1)[0]; n++; } if (n > 1) A.bubble(0, '🂠 Drew ' + n, 1200); } if (d) { H[0].push(d); A.sfx('deal'); if (ok(d)) { const q = await ask(H[0], c => unoImg(c), { legal: c => c === d, buttons: [['keep', 'Keep it', 'g']] }); alive(run); if (q.i !== undefined) card = d; } } }
        else card = H[0][r.i];
      } else {
        await sleep(650, run); const L = H[turn].filter(ok);
        if (L.length) { const nextLow = H[next(turn)].length <= 2; L.sort((a, b) => (b.c !== 'W') - (a.c !== 'W') || (nextLow ? (/\d/.test(a.v) - /\d/.test(b.v)) : (/\d/.test(b.v) - /\d/.test(a.v))) || unoPts(b) - unoPts(a)); card = L[0]; }
        else { let [d] = draw(1), n = 1; if (hood) while (d && !ok(d) && n < 30) { H[turn].push(d); d = draw(1)[0]; n++; } if (d) { H[turn].push(d); A.bubble(turn, '🂠 Draws' + (n > 1 ? ' ' + n : ''), 900); if (ok(d)) card = d; } }
      }
      if (card) {
        H[turn].splice(H[turn].indexOf(card), 1); pile.push(card); top = card; A.sfx('card'); A.reach(turn);
        if (card.c === 'W') {
          if (turn === 0) { const k = await A.dialog('<h3>Pick a color</h3>', ['R', 'G', 'B', 'Y', 'P'].map(c => ['<span style="color:' + UCOL[c] + '">⬤</span> ' + UNAME[c], 'btn'])); alive(run); color = 'RGBYP'[k] || 'R'; }
          else { const n = { R: 0, G: 0, B: 0, Y: 0, P: 0 }; H[turn].forEach(c => { if (c.c !== 'W') n[c.c]++; }); color = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; A.bubble(turn, '🎨 ' + UNAME[color] + '!', 1400); }
        } else color = card.c;
        if (H[turn].length === 1) A.bubble(turn, '🗣️ LAST CARD!', 1500);
        if (!H[turn].length) {
          const pts = H.reduce((s, h) => s + h.reduce((a, c) => a + unoPts(c), 0), 0); paint(); A.hop(turn);
          showHand(H[0], c => unoImg(c));
          return endDialog(turn === 0 ? '🎉 You win! (' + pts + ' points)' : esc(A.name(turn)) + ' wins this round.', turn === 0 ? WIN + Math.min(150, pts) : 0, run, turn !== 0);
        }
        if (card.v === 'V') { dir = -dir; A.bubble(turn, '⇄ Reverse', 1000); }
        if (card.v === 'S') { turn = next(turn); A.bubble(turn, '⊘ Skipped', 1100); }
        if (card.v === 'D' || card.v === 'F') { const v = next(turn); if (hood) { stack += card.v === 'D' ? 2 : 4; A.bubble(turn, '🔥 +' + stack + ' on you!', 1200); } else { H[v].push(...draw(card.v === 'D' ? 2 : 4)); A.bubble(v, card.v === 'D' ? '😩 +2' : '😱 +4', 1300); turn = v; } }
      }
      showHand(H[0], c => unoImg(c));
      turn = next(turn);
    }
  }

  /* =========================== STREET DOMINOES (partners, All Fives, to 150) =========================== */
  const domCache = {};
  function domURL(a, b, vert) {
    const L = A && A.gear ? A.gear('g_dom') : { bg: '#f7f3ea', pip: '#111', edge: '#222' };
    const k = a + '' + b + (vert ? 'v' : 'h') + (L.bg || ''); if (domCache[k]) return domCache[k];
    const S = 40, W = vert ? S : S * 2, Hh = vert ? S * 2 : S, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = Hh * 2; const x = cv.getContext('2d'); x.scale(2, 2);
    x.fillStyle = L.bg || '#f7f3ea'; x.strokeStyle = L.edge || '#222'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(1, 1, W - 2, Hh - 2, 6); x.fill(); x.stroke(); if (L.shine) { const g = x.createLinearGradient(0, 0, W, Hh); g.addColorStop(0, 'rgba(255,255,255,.6)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fill(); } if (L.dirt) { x.fillStyle = 'rgba(70,50,20,.25)'; for (let q = 0; q < 5; q++) { x.beginPath(); x.arc(4 + Math.random() * (W - 8), 4 + Math.random() * (Hh - 8), 1.5 + Math.random() * 3, 0, 7); x.fill(); } } x.strokeStyle = L.edge || '#222';
    x.beginPath(); vert ? (x.moveTo(5, S), x.lineTo(S - 5, S)) : (x.moveTo(S, 5), x.lineTo(S, S - 5)); x.stroke();
    const P = { 1: [[.5, .5]], 2: [[.25, .25], [.75, .75]], 3: [[.25, .25], [.5, .5], [.75, .75]], 4: [[.25, .25], [.75, .25], [.25, .75], [.75, .75]], 5: [[.25, .25], [.75, .25], [.5, .5], [.25, .75], [.75, .75]], 6: [[.25, .22], [.75, .22], [.25, .5], [.75, .5], [.25, .78], [.75, .78]] };
    [[a, 0], [b, 1]].forEach(([n, h]) => { (P[n] || []).forEach(([px, py]) => { x.fillStyle = L.pip || '#111'; x.beginPath(); x.arc((vert ? 0 : h * S) + px * S, (vert ? h * S : 0) + py * S, 3.6, 0, 7); x.fill(); }); });
    return (domCache[k] = cv.toDataURL());
  }
  const domImg = (t, vert, h) => { h = h || 40; return '<img class="tgCard" src="' + domURL(t[0], t[1], vert) + '" style="height:' + (vert ? h * 2 : h) + 'px">'; };
  // slam the domino: the whole board jumps and wiggles in the air, then everything lands back where it was
  let slamNext = false;
  function slamBoard(who) {
    A.sfx('slam'); A.bubble(who, '💥 SLAM!', 1200); A.hop(who); try { if (navigator.vibrate) navigator.vibrate([70, 30, 50]); } catch (e) {}
    const b = document.querySelector('#tgCenter .tgBoard'); if (!b) return;
    if (!document.getElementById('slamCss')) { const st = document.createElement('style'); st.id = 'slamCss'; st.textContent = '@keyframes domJump{0%{transform:translate(0,0) rotate(0)}30%{transform:translate(var(--dx),var(--dy)) rotate(var(--dr))}55%{transform:translate(calc(var(--dx)*-.4),calc(var(--dy)*.15)) rotate(calc(var(--dr)*-.5))}75%{transform:translate(0,calc(var(--dy)*.25)) rotate(calc(var(--dr)*.2))}100%{transform:translate(0,0) rotate(0)}}@keyframes boardShake{0%,100%{transform:translate(0,0)}20%{transform:translate(-6px,4px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}}.slamming img{animation:domJump .7s cubic-bezier(.2,.8,.3,1) both}.slamming{animation:boardShake .4s}'; document.head.appendChild(st); }
    [...b.querySelectorAll('img')].forEach(c => { c.style.setProperty('--dx', ((Math.random() - 0.5) * 18) + 'px'); c.style.setProperty('--dy', (-18 - Math.random() * 34) + 'px'); c.style.setProperty('--dr', ((Math.random() - 0.5) * 50) + 'deg'); c.style.animationDelay = (Math.random() * 0.08) + 's'; });
    b.classList.remove('slamming'); void b.offsetWidth; b.classList.add('slamming'); setTimeout(() => b.classList.remove('slamming'), 900);
  }
  // a face-down domino for the pile
  let domBackURL = null;
  function domBack() { if (domBackURL) return domBackURL; const cv = document.createElement('canvas'); cv.width = 80; cv.height = 160; const x = cv.getContext('2d'); x.scale(2, 2);
    x.fillStyle = '#1b1b1f'; x.strokeStyle = '#000'; x.lineWidth = 1.5; x.beginPath(); x.roundRect(1, 1, 38, 78, 6); x.fill(); x.stroke(); x.fillStyle = '#d4a017'; x.beginPath(); x.arc(20, 40, 3, 0, 7); x.fill();
    return (domBackURL = cv.toDataURL()); }
  /* Street dominoes, the hood way: mix them all face down, everybody pulls 7 with their finger, the double six goes first and
     becomes the spinner (you play off all 4 sides of it: left and right first, then up and down). Whenever the open ends add up to
     5, 10, 15, 20… your team scores that much. Domino out and you get the other team's pips (to the nearest 5). First team to 150. */
  const DOMS = { prison: 'Prison / Street (double six, 4 sides)', muggins: 'Muggins (All Fives)', fivesthrees: 'Fives & Threes', draw: 'Draw Dominoes', block: 'Block Dominoes' };
  const DOM_RULES = { // hand size, spinner, scoring while playing, pile to pull from when stuck, what wins
    prison: { hand: 7, spin: true, lead66: true, score: 'fives', pull: false, to: 150 },
    muggins: { hand: 5, spin: false, score: 'fives', pull: true, to: 150 },
    fivesthrees: { hand: 5, spin: false, score: '53', pull: true, to: 61 },
    draw: { hand: 5, spin: false, score: 'none', pull: true, to: 100 },
    block: { hand: 7, spin: false, score: 'none', pull: false, to: 100 } };
  async function dominoes(run, kind) {
    kind = DOM_RULES[kind] ? kind : 'prison'; const RU = DOM_RULES[kind], TO = RU.to;
    const score = [0, 0]; let round = 0;
    const pip = t => t[0] + t[1], dbl = t => t[0] === t[1];
    // my whole hand shows, every domino side by side (smaller when there are more of them)
    let HAND = []; const handImg = t => domImg(t, true, Math.max(18, Math.min(34, Math.floor((innerWidth - 300) / Math.max(7, HAND.length || 7)) - 8)));
    const hit = e => !e ? 0 : RU.score === 'fives' ? (e % 5 === 0 ? e : 0) : RU.score === '53' ? (e % 5 === 0 ? e / 5 : 0) + (e % 3 === 0 ? e / 3 : 0) : 0;
    while (score[0] < TO && score[1] < TO) {
      round++; const tiles = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) tiles.push([a, b]); shuffle(tiles);
      const H = [[], [], [], []]; HAND = H[0];
      // ---- the pile: mix, then everybody pulls their own 7 ----
      const spots = tiles.map((t, k) => ({ t, x: 8 + Math.random() * 84, y: 10 + Math.random() * 72, r: Math.random() * 360, gone: false }));
      const paintPile = () => center('<div class="tgPileBox">' + spots.map((p, k) => p.gone ? '' : '<img src="' + domBack() + '" data-p="' + k + '" style="left:' + p.x + '%;top:' + p.y + '%;transform:translate(-50%,-50%) rotate(' + p.r + 'deg)">').join('') + '</div>');
      info('🁫 Round ' + round + ' · Us <b>' + score[0] + '</b> · Them <b>' + score[1] + '</b> · Mixing the bones…'); showHand([], () => '');
      paintPile(); A.sfx('deal');
      for (let k = 0; k < 6; k++) { await sleep(160, run); spots.forEach(p => { p.x = Math.max(6, Math.min(94, p.x + (Math.random() - 0.5) * 16)); p.y = Math.max(8, Math.min(86, p.y + (Math.random() - 0.5) * 16)); p.r += (Math.random() - 0.5) * 70; }); paintPile(); }
      const take = (who, k) => { const p = spots[k]; p.gone = true; H[who].push(p.t); };
      const left = () => spots.map((p, k) => p.gone ? -1 : k).filter(k => k >= 0);
      // the other three pull theirs while you pull yours
      const HN = RU.hand; info('👆 Pull your ' + HN + ' dominoes from the pile');
      await new Promise(res => {
        const bots = setInterval(() => { for (const w of [1, 2, 3]) if (H[w].length < HN) { const L = left(); take(w, L[Math.floor(Math.random() * L.length)]); A.reach(w); } paintPile(); hook(); }, 520);
        const hook = () => { for (const im of document.querySelectorAll('#tgCenter [data-p]')) im.onclick = () => { if (H[0].length >= HN) return; take(0, +im.dataset.p); A.sfx('card'); A.reach(0); paintPile(); hook(); showHand(H[0], handImg); if (H[0].length >= HN && H.every(h => h.length >= HN)) { clearInterval(bots); res(); } }; };
        const wait = setInterval(() => { try { alive(run); } catch (e) { clearInterval(wait); clearInterval(bots); res(); return; } if (H.every(h => h.length >= HN)) { clearInterval(wait); clearInterval(bots); res(); } }, 200);
        hook();
      });
      alive(run); const yard = spots.filter(p => !p.gone).map(p => p.t);
      // ---- the board: the double six is the spinner in the middle, with four arms ----
      const arms = { L: [], R: [], U: [], D: [] }; let spin = null;
      const end = a => arms[a].length ? arms[a][arms[a].length - 1][1] : a === 'R' ? spin[1] : spin[0];
      const open = () => !spin ? [] : RU.spin && dbl(spin) && arms.L.length && arms.R.length ? ['L', 'R', 'U', 'D'] : ['L', 'R'];
      const ends = () => { if (!spin) return 0; let e = 0;
        for (const a of ['L', 'R']) { const A2 = arms[a]; e += A2.length ? (dbl(A2[A2.length - 1]) ? 2 : 1) * A2[A2.length - 1][1] : (a === 'R' ? spin[1] : spin[0]); }
        for (const a of ['U', 'D']) { const A2 = arms[a]; if (A2.length) e += (dbl(A2[A2.length - 1]) ? 2 : 1) * A2[A2.length - 1][1]; }
        return e; };
      let lead = null; // prison: the double six; the others: the highest double (or the heaviest bone)
      if (RU.lead66) lead = [6, 6]; else { let b = null; H.forEach(h => h.forEach(t => { const v = (dbl(t) ? 100 : 0) + pip(t); if (!b || v > b[0]) b = [v, t]; })); lead = b[1]; }
      const moves = t => { if (!spin) return t[0] === lead[0] && t[1] === lead[1] ? [['S']] : []; const seen = {}, out = []; for (const a of open()) { const v = end(a); if ((t[0] === v || t[1] === v) && !seen[v]) { seen[v] = 1; out.push([a]); } } return out; };
      const place = (t, a) => { if (a === 'S') { spin = t.slice(); return; } const v = end(a); arms[a].push(t[0] === v ? [t[0], t[1]] : [t[1], t[0]]); };
      const unplace = a => { if (a === 'S') spin = null; else arms[a].pop(); };
      const paint = () => {
        const nH = arms.L.length + arms.R.length + 1, nV = arms.U.length + arms.D.length + 1;
        // the more dominoes down, the smaller they get, so the whole board still fits
        const h = Math.max(13, Math.min(30, Math.floor(Math.min(innerWidth * 0.74 / (nH * 2 + 1), innerHeight * 0.42 / (nV * 2 + 1)))));
        const im = (a, b, vert) => '<img class="tgCard" src="' + domURL(a, b, vert) + '" style="height:' + (vert ? h * 2 : h) + 'px;border-radius:' + Math.max(3, h / 5) + 'px">';
        const L = arms.L.slice().reverse().map(t => dbl(t) ? im(t[0], t[1], true) : im(t[1], t[0], false)).join(''), R = arms.R.map(t => dbl(t) ? im(t[0], t[1], true) : im(t[0], t[1], false)).join('');
        const U = arms.U.slice().reverse().map(t => dbl(t) ? im(t[0], t[1], false) : im(t[1], t[0], true)).join(''), D = arms.D.map(t => dbl(t) ? im(t[0], t[1], false) : im(t[0], t[1], true)).join('');
        center('<div class="tgBoard tgCross">' + (spin ? '<div class="cU">' + U + '</div><div class="cM"><div class="cL">' + L + '</div>' + im(spin[0], spin[1], dbl(spin)) + '<div class="cR">' + R + '</div></div><div class="cD">' + D + '</div>' : '<span style="color:#fff">Whoever has the ' + lead[0] + '-' + lead[1] + ' goes first</span>') + '</div>');
        info(DOMS[kind].split(' (')[0] + ' · Us <b>' + score[0] + '</b> · Them <b>' + score[1] + '</b> · to ' + TO + (RU.score !== 'none' ? ' · Ends <b>' + ends() + '</b>' + (hit(ends()) ? ' 🔥' : '') : '') + (RU.pull ? ' · Pile <b>' + yard.length + '</b>' : '')); for (let l = 1; l < 4; l++) plate(l, H[l].length + ' left');
      };
      let turn = H.findIndex(h => h.some(t => t[0] === lead[0] && t[1] === lead[1])), passes = 0, out = -1;
      A.bubble(turn, '🁫 I got the ' + (lead[0] === 6 && lead[1] === 6 ? 'double six' : lead[0] + '-' + lead[1]) + '!', 1600); showHand(H[0], handImg);
      while (true) {
        alive(run); paint(); A.turn(turn);
        let play = null, arm = null;
        if (turn === 0) {
          while (RU.pull && yard.length && !H[0].some(t => moves(t).length)) { await ask(H[0], handImg, { legal: () => false, buttons: [['pull', '👆 Pull one from the pile (' + yard.length + ')', '']] }); alive(run); H[0].push(yard.pop()); A.sfx('card'); A.reach(0); paint(); }
          const can = H[0].filter(t => moves(t).length);
          if (!can.length) { await ask(H[0], handImg, { legal: () => false, buttons: [['pass', '✊ Knock (pass)', 'g']] }); }
          else { let r; while (true) { r = await ask(H[0], handImg, { legal: t => moves(t).length > 0, buttons: [['slam', slamNext ? '💥 SLAMMING IT' : '💥 Slam it', slamNext ? '' : 'g']] }); if (r.b === 'slam') { slamNext = !slamNext; A.sfx('click'); continue; } break; }
            play = H[0][r.i]; const m = moves(play);
            if (m.length > 1) { const NM = { L: '⬅ Left', R: 'Right ➡', U: '⬆ Top', D: '⬇ Bottom' }; const k = await A.dialog('<h3>Where does it go?</h3>', m.map(x => { place(play, x[0]); const e = ends(); unplace(x[0]); return [NM[x[0]] + ' (' + end(x[0]) + ')' + (hit(e) ? ' · scores ' + hit(e) + ' 🔥' : ''), 'btn']; })); arm = (m[k] || m[0])[0]; }
            else arm = m[0][0]; }
          alive(run);
        } else {
          await sleep(700, run); let pulled = 0; while (RU.pull && yard.length && !H[turn].some(t => moves(t).length)) { H[turn].push(yard.pop()); pulled++; A.reach(turn); paint(); await sleep(260, run); } if (pulled) A.bubble(turn, '👆 Pulled ' + pulled, 900);
          let best = null, bv = -1;
          for (const t of H[turn]) for (const [a] of moves(t)) { place(t, a); const e = ends(); unplace(a); const v = hit(e) * 10 + pip(t) + (dbl(t) ? 3 : 0); if (v > bv) { bv = v; best = [t, a]; } }
          if (best) { play = best[0]; arm = best[1]; }
        }
        if (!play) { passes++; A.bubble(turn, '✊ Knock', 1000); A.sfx('click'); if (passes >= 4) break; turn = (turn + 1) % 4; continue; }
        passes = 0; H[turn].splice(H[turn].indexOf(play), 1); place(play, arm); A.reach(turn);
        const big = hit(ends()) >= (RU.score === '53' ? 6 : 15) || !H[turn].length, slam = big && (turn === 0 ? slamNext : Math.random() < 0.9); if (turn === 0 && slamNext && !big) A.toast('💥 Save the slam for a big score or your last bone.'); if (turn === 0) slamNext = false; // you only slam it when it scores big paint(); if (slam) slamBoard(turn); else A.sfx('card');
        const e = ends(), got = hit(e); if (got) { score[turn % 2] += got; A.bubble(turn, ['💥 Gimme ', '🔥 Write down ', '💰 That’s '][Math.floor(Math.random() * 3)] + got + '!', 1400); A.hop(turn); }
        if (!H[turn].length) { out = turn; break; }
        showHand(H[0], handImg); turn = (turn + 1) % 4;
      }
      paint(); showHand(H[0], handImg);
      if (out >= 0) { const p = H.reduce((s, h, q) => s + (q % 2 !== out % 2 ? h.reduce((a, t) => a + pip(t), 0) : 0), 0), pts = RU.score === '53' ? 1 : RU.score === 'none' ? p : Math.round(p / 5) * 5; score[out % 2] += pts; A.bubble(out, '🁫 Domino! +' + pts, 1800); A.hop(out); await sleep(1800, run); }
      else { const p = [0, 1].map(tm => H.reduce((s, h, q) => s + (q % 2 === tm ? h.reduce((a, t) => a + pip(t), 0) : 0), 0)); const w = p[0] <= p[1] ? 0 : 1, pts = RU.score === '53' ? 0 : RU.score === 'none' ? p[1 - w] : Math.round(p[1 - w] / 5) * 5; score[w] += pts; info('Locked up! ' + (w === 0 ? 'You and your partner' : 'They') + ' had fewer pips: +' + pts); await sleep(2200, run); }
    }
    return endDialog(score[0] >= TO ? '🎉 You and your partner win ' + score[0] + ' to ' + score[1] + '!' : 'They win ' + score[1] + ' to ' + score[0] + '.', score[0] >= TO ? WIN + 50 : 0, run, score[0] < TO);
  }

  /* =========================== POKER =========================== */
  function rank5(cs, noWheel) { // higher array = better hand (noWheel: 2-7 lowball, ace is only high)
    const r = cs.map(c => c.r).sort((a, b) => b - a), s = cs.map(c => c.s), flush = s.every(x => x === s[0]);
    const u = [...new Set(r)]; let straight = 0; if (u.length === 5) { if (r[0] - r[4] === 4) straight = r[0]; else if (!noWheel && r.join() === '14,5,4,3,2') straight = 5; }
    const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const g = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a), c = g.map(x => cnt[x]);
    if (straight && flush) return [8, straight]; if (c[0] === 4) return [7, ...g]; if (c[0] === 3 && c[1] === 2) return [6, ...g]; if (flush) return [5, ...r]; if (straight) return [4, straight];
    if (c[0] === 3) return [3, ...g]; if (c[0] === 2 && c[1] === 2) return [2, ...g]; if (c[0] === 2) return [1, ...g]; return [0, ...r];
  }
  const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
  const combos = (a, k) => { const out = []; const f = (i, cur) => { if (cur.length === k) { out.push(cur.slice()); return; } for (let j = i; j < a.length; j++) { cur.push(a[j]); f(j + 1, cur); cur.pop(); } }; f(0, []); return out; };
  function best(hole, board, omaha) { let b = null; const all = omaha ? combos(hole, 2).flatMap(h => combos(board, 3).map(x => h.concat(x))) : combos(hole.concat(board), 5); for (const c of all) { const v = rank5(c); if (!b || cmp(v, b) > 0) b = v; } return b || [0]; }
  // 2-7 lowball: the LOWEST hand wins, aces high, straights and flushes count against you. Best low 5 out of the cards you hold.
  function lowVal(cs) { let b = null; for (const c of combos(cs, Math.min(5, cs.length))) { const v = rank5(c, true).map(x => -x); if (!b || cmp(v, b) > 0) b = v; } return b || [0]; }
  // Badugi: 4 cards, one of each suit with no pairs. Aces are LOW. Only cards with different suits AND ranks count; more counting cards wins, then the lowest.
  const bLow = c => c.r === 14 ? 1 : c.r;
  function badugiSet(cs) { let bs = null, bv = null; for (let m = 1; m < (1 << cs.length); m++) { const sub = cs.filter((_, i) => m >> i & 1); if (new Set(sub.map(c => c.s)).size !== sub.length || new Set(sub.map(c => c.r)).size !== sub.length) continue; const v = [sub.length, ...sub.map(bLow).sort((a, b) => b - a).map(x => -x)]; if (!bv || cmp(v, bv) > 0) { bv = v; bs = sub; } } return [bv || [0], bs || []]; }
  const badugiVal = cs => badugiSet(cs)[0];
  const badugiName = v => { const n = v[0], r = v.slice(1).map(x => { x = -x; return x === 1 ? 'A' : RNM(x); }).join('-'); return n === 4 ? r + ' BADUGI' : n + '-card ' + r; };
  const RNM = r => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' })[r] || String(r);
  const HAND_NAME = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush'];
  const POKERS = { holdem: 'Texas Hold’em', omaha: 'Omaha', draw: 'Five-Card Draw', triple6: 'Hood Triple Draw (6 cards, low)', triple6hi: 'Hood Triple Draw (6 cards, high)', triple5: '2-7 Triple Draw', dookie: 'Dookie (hood Badugi)', badugi: 'Badugi', stud7: 'Seven-Card Stud', stud5: 'Five-Card Stud' };
  const lowName = v => { const r = v.map(x => -x); return r[0] === 0 ? r.slice(1).map(RNM).join('-') + ' low' : HAND_NAME[r[0]] + ' (bad for low)'; };
  async function poker(run, kind) {
    // poker is played with your real coins: you buy in, and cash out what's in front of you
    const HS = !!root.HIGHSTAKES, MIN = 100000; // sit down with 100,000; the big blind is 25,000, so every hand costs at least 25,000 to play // Uptown high stakes: every hand starts with at least 25,000 in front of you
    let buy = A.buyIn(HS ? MIN : 5000); if (HS && buy < MIN) { if (buy > 0) A.coins(buy); await A.dialog('<h3>💎 High stakes only</h3><p>You need <b>🪙100,000</b> to sit down at this table. The big blind is 🪙25,000.</p>'); A.leave(); throw new Error('quit'); }
    if (buy <= 0) { await A.dialog('<h3>No coins to play with</h3><p>Win a game to get coins, or buy some.</p>'); A.leave(); throw new Error('quit'); }
    const chips = HS ? [buy, MIN * 3, MIN * 3, MIN * 3] : [buy, 5000, 5000, 5000]; let dealer = Math.floor(Math.random() * 4), paid = false;
    try {
    while (true) {
      if (HS) { for (const p of [1, 2, 3]) if (chips[p] < MIN) chips[p] = MIN * 3; // a busted baller leaves, a fresh one sits down
        if (chips[0] < MIN) { const need = MIN - chips[0], k = await A.dialog('<h3>💎 Under 25,000</h3><p>You got <b>🪙' + chips[0].toLocaleString() + '</b> in front of you. You need at least <b>🪙100,000</b> in front of you here (the big blind is 🪙25,000).</p><p>Top up <b>🪙' + need.toLocaleString() + '</b> to keep playing, or cash out.</p>', [['💰 Top up', 'btn green'], ['Cash out', 'btn ghost']]);
          if (k !== 0) break; const t = A.buyIn(need); if (t < need) { if (t > 0) A.coins(t); await A.dialog('<h3>Not enough coins</h3><p>You need 🪙' + need.toLocaleString() + ' more to stay at this table.</p>'); break; } chips[0] += t; buy += t; } }
      const live = [0, 1, 2, 3].filter(p => chips[p] > 0); if (chips[0] <= 0 || live.length < 2) break;
      dealer = (dealer + 1) % 4; while (chips[dealer] <= 0) dealer = (dealer + 1) % 4;
      const BAD = kind === 'badugi' || kind === 'dookie', LIM = d => kind === 'dookie' ? [3, 2, 1][d] : 4, TD = BAD || kind.startsWith('triple'), LOW = TD && kind !== 'triple6hi', NC = BAD ? 4 : kind === 'triple5' ? 5 : 6, muck = []; let drawsLeft = 3;
      const D = shuffle(deck52()), hole = [[], [], [], []], up = [[], [], [], []], board = [], put = [0, 0, 0, 0], folded = [0, 1, 2, 3].map(p => chips[p] <= 0);
      let toCall = 0; const SB = HS ? 12500 : 10, BB = HS ? 25000 : 20, ANTE = HS ? 2500 : 5;
      const pot = () => put.reduce((a, b) => a + b, 0);
      const pay = (p, n) => { n = Math.min(n, chips[p]); chips[p] -= n; put[p] += n; return n; };
      const order = from => [0, 1, 2, 3].map(k => (from + k) % 4);
      const pull = () => { if (!D.length) D.push(...shuffle(muck.splice(0))); return D.pop(); };
      const tdStrength = p => { if (BAD) { const v = badugiVal(hole[p]), top = -v[1] || 13; return v[0] === 4 ? 1.05 - top * 0.05 + drawsLeft * 0.03 : v[0] === 3 ? 0.3 + drawsLeft * 0.1 - top * 0.01 : 0.1 + drawsLeft * 0.06; } if (!LOW) return best(hole[p], [])[0] / 5 + 0.2 + drawsLeft * 0.04; const r = lowVal(hole[p]).map(x => -x); if (r[0] > 0) return 0.12 + drawsLeft * 0.08; const t = { 7: 0.98, 8: 0.86, 9: 0.72, 10: 0.58, 11: 0.46, 12: 0.36, 13: 0.28, 14: 0.22 }[r[1]] || 0.2; return t + (t < 0.7 ? drawsLeft * 0.06 : 0); };
      const handTxt = p => BAD ? badugiName(badugiVal(hole[p])) : TD ? (LOW ? lowName(lowVal(hole[p])) : HAND_NAME[best(hole[p], [])[0]]) : '';
      const strength = p => { if (TD) return tdStrength(p); const h = hole[p].concat(up[p]); if (kind === 'holdem' || kind === 'omaha') { if (!board.length) { const r = h.map(c => c.r).sort((a, b) => b - a); return (r[0] + r[1]) / 28 + (r[0] === r[1] ? 0.3 : 0) + (h[0].s === h[1].s ? 0.05 : 0); } return best(hole[p], board, kind === 'omaha')[0] / 5 + 0.15; } return rank5(h.length >= 5 ? h.slice(0, 5) : h.concat(D.slice(0, 5 - h.length)))[0] / 5 + (h.length < 5 ? 0.1 : 0.2); };
      const showC = c => cardImg(c, cardH() * 0.62);
      const paint = (reveal) => {
        let mid = potHtml(pot());
        if (board.length) mid += '<div style="display:flex;gap:4px">' + board.map(showC).join('') + '</div>';
        if (kind.startsWith('stud')) mid += '<div style="display:flex;flex-direction:column;gap:4px">' + [1, 2, 3].map(p => '<div style="display:flex;gap:2px;align-items:center"><span style="color:#fff;font:700 12px system-ui;width:60px">' + esc(A.name(p)) + '</span>' + (reveal && !folded[p] ? hole[p].map(showC).join('') : hole[p].map(() => backImg(cardH() * 0.45)).join('')) + up[p].map(c => cardImg(c, cardH() * 0.45)).join('') + '</div>').join('') + '</div>';
        else if (reveal) mid += '<div style="display:flex;flex-direction:column;gap:4px">' + [1, 2, 3].filter(p => !folded[p]).map(p => '<div style="display:flex;gap:2px;align-items:center"><span style="color:#fff;font:700 12px system-ui;width:60px">' + esc(A.name(p)) + '</span>' + hole[p].map(c => cardImg(c, cardH() * 0.45)).join('') + '</div>').join('') + '</div>';
        center(mid); mine(chips[0]); try { if (folded[0]) handLabel('Folded'); else if (TD) handLabel(handTxt(0)); else { const mineC = hole[0].concat(up[0]); let v; if (kind === 'holdem' || kind === 'omaha') v = board.length ? best(hole[0], board, kind === 'omaha') : null; else v = mineC.length >= 5 ? best(mineC, []) : null;
          if (!v) { const cnt = {}; (kind === 'holdem' || kind === 'omaha' ? hole[0].concat(board) : mineC).forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); const n = Object.values(cnt).sort((a, b) => b - a); handLabel(n[0] >= 4 ? 'Four of a kind' : n[0] === 3 ? 'Three of a kind' : n[0] === 2 && n[1] === 2 ? 'Two pair' : n[0] === 2 ? 'Pair' : 'High card'); } else handLabel(HAND_NAME[v[0]]); } } catch (e) {} info(POKERS[kind] + (TD && !folded[0] ? ' · You have <b>' + handTxt(0) + '</b>' + (drawsLeft ? ' · ' + drawsLeft + ' draw' + (drawsLeft > 1 ? 's' : '') + ' left' : '') : '') + (toCall - put[0] > 0 ? ' · To call <b>' + (toCall - put[0]) + '</b>' : ''));
        for (let l = 1; l < 4; l++) plate(l, folded[l] ? (chips[l] ? 'folded · 🪙' + chips[l].toLocaleString() : 'out') : '🪙' + chips[l].toLocaleString() + (put[l] ? ' · bet ' + put[l].toLocaleString() : ''));
        showHand(hole[0].concat(up[0]), c => cardImg(c));
      };
      async function bettingRound(first) {
        let last = -1, acted = new Set(), p = first, minRaise = BB;
        const active = () => [0, 1, 2, 3].filter(x => !folded[x]);
        while (true) {
          alive(run); if (active().length < 2) return;
          if (!folded[p] && chips[p] > 0 && !(acted.has(p) && put[p] === toCall)) {
            paint(); A.turn(p); const need = toCall - put[p];
            if (p === 0) {
              const btn = need > 0 ? [['call', 'Call ' + Math.min(need, chips[0])], ['raise', 'Raise ' + (need + minRaise)], ['all', 'All in ' + chips[0], 'r'], ['fold', 'Fold', 'g']] : [['check', 'Check'], ['raise', 'Bet ' + minRaise], ['all', 'All in ' + chips[0], 'r'], ['fold', 'Fold', 'g']];
              const r = await ask(hole[0].concat(up[0]), c => cardImg(c), { buttons: btn, dim: false }); alive(run);
              if (r.b === 'fold') { folded[0] = true; A.bubble(0, '🙅 Fold', 900); }
              else if (r.b === 'call' || r.b === 'check') pay(0, need);
              else { const amt = r.b === 'all' ? chips[0] : need + minRaise; pay(0, amt); if (put[0] > toCall) { minRaise = Math.max(minRaise, put[0] - toCall); toCall = put[0]; acted = new Set(); } }
            } else {
              await sleep(600, run); const st = strength(p) + (Math.random() - 0.5) * 0.25, potOdds = need / (pot() + need + 1);
              if (need > 0 && st < potOdds + 0.15 && st < 0.55) { folded[p] = true; A.bubble(p, '🙅 Fold', 900); }
              else if (st > 0.75 && Math.random() < 0.6) { const amt = Math.min(chips[p], need + minRaise * (st > 0.95 ? 3 : 1)); pay(p, amt); if (put[p] > toCall) { minRaise = Math.max(minRaise, put[p] - toCall); toCall = put[p]; acted = new Set(); A.bubble(p, '⬆️ Raise ' + (put[p]), 1100); } else A.bubble(p, need ? 'Call' : 'Check', 800); }
              else { pay(p, need); A.bubble(p, need ? 'Call ' + need : 'Check', 800); }
            }
            acted.add(p); A.sfx('chip');
          }
          if (active().every(x => chips[x] === 0 || (acted.has(x) && put[x] === toCall)) ) return;
          p = (p + 1) % 4;
        }
      }
      // blinds or antes, then the deal
      if (TD) { const sb = order(dealer + 1).find(p => chips[p] > 0), bb = order(sb + 1).find(p => chips[p] > 0); pay(sb, SB); pay(bb, BB); toCall = BB;
        for (let k = 0; k < NC; k++) for (const p of order(dealer + 1)) if (!folded[p]) hole[p].push(pull()); A.sfx('deal'); await bettingRound((bb + 1) % 4);
        for (let d = 0; d < 3; d++) { if ([0, 1, 2, 3].filter(x => !folded[x]).length < 2) break;
          if (!folded[0]) { paint(); info('Draw ' + (d + 1) + ' of 3 · You have <b>' + handTxt(0) + '</b> · ' + (BAD ? 'Throw away up to <b>' + LIM(d) + '</b> (pairs, same suits, high cards)' : LOW ? 'Tap the cards to throw away (high cards and pairs)' : 'Tap the cards to throw away')); const r = await ask(hole[0], c => cardImg(c), { multi: true, buttons: [['go', 'Draw'], ['keep', 'Stand pat', 'g']], dim: false }); alive(run);
            const sel = r.b === 'go' ? (r.sel || []).slice(0, BAD ? LIM(d) : 9) : []; sel.sort((a, b) => b - a).forEach(i => { muck.push(hole[0][i]); hole[0].splice(i, 1, pull()); }); A.bubble(0, sel.length ? '🔄 ' + sel.length : '✋ Pat', 900); }
          for (let p = 1; p < 4; p++) if (!folded[p]) { let keep;
            if (BAD) { const lim = d < 2 ? 8 : 10, [v, set] = badugiSet(hole[p]); keep = v[0] === 4 && -v[1] <= (d < 2 ? 10 : 13) ? hole[p].slice() : set.filter(c => bLow(c) <= lim); }
            else if (LOW) { const lim = d < 2 ? 8 : 9, seen = new Set(); keep = hole[p].slice().sort((a, b) => a.r - b.r).filter(c => { if (c.r > lim || seen.has(c.r)) return false; seen.add(c.r); return true; });
              const r0 = lowVal(hole[p]).map(x => -x); if (r0[0] === 0 && r0[1] <= (d < 2 ? 9 : 10)) keep = hole[p].slice(); }
            else { const cnt = {}; hole[p].forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); keep = hole[p].filter(c => cnt[c.r] > 1); if (best(hole[p], [])[0] >= 4) keep = hole[p].slice(); if (!keep.length) keep = hole[p].slice().sort((a, b) => b.r - a.r).slice(0, 2); }
            let toss = hole[p].filter(c => !keep.includes(c)); if (BAD) { const inSet = badugiSet(hole[p])[1]; toss = toss.sort((a, b) => (inSet.includes(a) - inSet.includes(b)) || bLow(b) - bLow(a)).slice(0, LIM(d)); } toss.forEach(c => { muck.push(c); hole[p].splice(hole[p].indexOf(c), 1, pull()); }); A.bubble(p, toss.length ? '🔄 ' + toss.length : '✋ Pat', 900); }
          drawsLeft--; A.sfx('deal'); await sleep(700, run); toCall = Math.max(...put); await bettingRound((dealer + 1) % 4); } }
      else if (kind === 'holdem' || kind === 'omaha') { const sb = order(dealer + 1).find(p => chips[p] > 0), bb = order(sb + 1).find(p => chips[p] > 0); pay(sb, SB); pay(bb, BB); toCall = BB; for (let k = 0; k < (kind === 'omaha' ? 4 : 2); k++) for (const p of order(dealer + 1)) if (!folded[p]) hole[p].push(D.pop()); await bettingRound((bb + 1) % 4);
        for (const n of [3, 1, 1]) { if ([0, 1, 2, 3].filter(x => !folded[x]).length < 2) break; for (let k = 0; k < n; k++) board.push(D.pop()); A.sfx('deal'); toCall = Math.max(...put); await bettingRound((dealer + 1) % 4); } }
      else {
        for (const p of [0, 1, 2, 3]) if (!folded[p]) pay(p, ANTE); toCall = Math.max(...put);
        if (kind === 'draw') { for (let k = 0; k < 5; k++) for (const p of order(dealer + 1)) if (!folded[p]) hole[p].push(D.pop()); await bettingRound((dealer + 1) % 4);
          if (!folded[0]) { paint(); info('Pick up to 3 cards to swap (4 if you keep an Ace)'); const r = await ask(hole[0], c => cardImg(c), { multi: true, buttons: [['go', 'Swap'], ['keep', 'Keep all', 'g']], dim: false }); alive(run); const sel = r.b === 'go' ? r.sel.slice(0, hole[0].some(c => c.r === 14) ? 4 : 3) : []; sel.sort((a, b) => b - a).forEach(i => hole[0].splice(i, 1, D.pop())); }
          for (let p = 1; p < 4; p++) if (!folded[p]) { const cnt = {}; hole[p].forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); const keep = hole[p].filter(c => cnt[c.r] > 1 || c.r >= 13); const n = Math.min(3, 5 - keep.length); const throwIt = hole[p].filter(c => !keep.includes(c)).slice(0, n); throwIt.forEach(c => hole[p].splice(hole[p].indexOf(c), 1, D.pop())); A.bubble(p, '🔄 ' + n, 900); }
          toCall = Math.max(...put); await bettingRound((dealer + 1) % 4); }
        else { const seven = kind === 'stud7', streets = seven ? [[2, 1], [0, 1], [0, 1], [0, 1], [1, 0]] : [[1, 1], [0, 1], [0, 1], [0, 1]];
          for (const [down, upn] of streets) { if ([0, 1, 2, 3].filter(x => !folded[x]).length < 2) break; for (const p of order(dealer + 1)) if (!folded[p]) { for (let k = 0; k < down; k++) hole[p].push(D.pop()); for (let k = 0; k < upn; k++) up[p].push(D.pop()); } A.sfx('deal'); toCall = Math.max(...put); await bettingRound((dealer + 1) % 4); } }
      }
      // showdown with side pots
      const inHand = [0, 1, 2, 3].filter(p => !folded[p]), val = {};
      inHand.forEach(p => { val[p] = BAD ? badugiVal(hole[p]) : TD ? (LOW ? lowVal(hole[p]) : best(hole[p], [])) : kind === 'holdem' ? best(hole[p], board) : kind === 'omaha' ? best(hole[p], board, true) : best(hole[p].concat(up[p]), []); });
      const levels = [...new Set(put.filter(x => x > 0))].sort((a, b) => a - b); let prev = 0; const won = [0, 0, 0, 0];
      for (const lv of levels) { const potPart = put.reduce((s, x) => s + Math.max(0, Math.min(x, lv) - prev), 0); const elig = inHand.filter(p => put[p] >= lv); if (elig.length) { elig.sort((a, b) => cmp(val[b], val[a])); const top = elig.filter(p => cmp(val[p], val[elig[0]]) === 0); top.forEach(p => won[p] += Math.floor(potPart / top.length)); } prev = lv; }
      const potWas = pot(); won.forEach((w, p) => chips[p] += w);
      paint(true); const champ = won.indexOf(Math.max(...won));
      try { const pe = document.getElementById('tgPot'); if (pe) pe.querySelector('.amt').textContent = 'POT 🪙' + potWas.toLocaleString(); const xyOf = p => { if (p === 0) { const m = document.getElementById('tgMine'), r = m && m.getBoundingClientRect(); if (r && r.width) return [r.left + r.width / 2, r.top]; } return A.plateXY ? A.plateXY(p) : null; }, xy = xyOf(champ); if (pe && xy) { const r0 = pe.getBoundingClientRect(); setTimeout(() => { pe.style.transform = 'translate(' + (xy[0] - (r0.left + r0.width / 2)) + 'px,' + (xy[1] - (r0.top + r0.height / 2)) + 'px) scale(.85)'; pe.querySelector('.amt').textContent = '🏆 ' + (champ === 0 ? 'YOU take' : A.name(champ) + ' takes') + ' 🪙' + potWas.toLocaleString(); pe.querySelector('.amt').style.borderColor = '#4ade80'; }, 300); }
        [0, 1, 2, 3].forEach(p => { const profit = won[p] - put[p]; if (won[p] > 0 && profit > 0 && xy) { const q = xyOf(p), d = document.createElement('div'); d.className = 'tgWin'; d.textContent = '+🪙' + profit.toLocaleString(); d.style.left = q[0] + 'px'; d.style.top = (q[1] - 40) + 'px'; setTimeout(() => { document.body.appendChild(d); setTimeout(() => d.remove(), 2700); }, 1100); } }); } catch (e) {} // the pot slides to the winner, and they see how much they really came up
      info((champ === 0 ? '🎉 You win ' : esc(A.name(champ)) + ' wins ') + Math.max(...won) + (inHand.length > 1 ? ' with ' + (TD ? handTxt(champ) : HAND_NAME[val[champ][0]]) : ''));
      A.hop(champ); if (champ === 0) A.sfx('win');
      const r = await ask(hole[0].concat(up[0]), c => cardImg(c), { buttons: [['next', 'Next hand'], ['leave', 'Cash out', 'g']], dim: false }); alive(run);
      if (r.b === 'leave') break;
    }
    } catch (e) { if (!paid && chips[0] > 0) { paid = true; A.coins(chips[0]); } throw e; }  // leaving mid-hand: you keep what's in front of you
    paid = true; if (chips[0] > 0) A.coins(chips[0]); const net = chips[0] - buy;
    return endDialog(chips[0] <= 0 ? 'You’re out of chips. You lost ' + buy.toLocaleString() + ' coins.' : 'You cashed out ' + chips[0] + ' coins (' + (net >= 0 ? 'up ' + net : 'down ' + (-net)) + ').', 0, run);
  }

  /* =========================== TUNK =========================== */
  const tval = c => c.r === 14 ? 1 : Math.min(10, c.r);
  const total = h => h.reduce((s, c) => s + tval(c), 0);
  const isSet = cs => cs.length >= 3 && cs.every(c => c.r === cs[0].r);
  const isRun = cs => { if (cs.length < 3 || !cs.every(c => c.s === cs[0].s)) return false; const r = cs.map(c => c.r === 14 ? 1 : c.r).sort((a, b) => a - b); return r.every((x, i) => !i || x === r[i - 1] + 1); };
  const canHit = (sp, c) => isSet(sp.concat([c])) || isRun(sp.concat([c]));
  function findMeld(h) { for (const k of combos(h, 4).concat(combos(h, 3))) if (isSet(k) || isRun(k)) return k; return null; }
  async function tunk(run, mode) {
    const hood = mode !== 'regular';
    const D = shuffle(deck52()), H = [[], [], [], []]; for (let k = 0; k < 5; k++) for (let p = 0; p < 4; p++) H[p].push(D.pop());
    const disc = [D.pop()], spreads = []; let turn = 0;
    const paint = () => { center('<div class="tgPile">' + backImg() + '<span>' + D.length + ' left</span></div><div class="tgPile">' + cardImg(disc[disc.length - 1]) + '<span>Discard</span></div>' + spreads.map((sp, i) => '<div class="tgSpread" data-sp="' + i + '">' + sp.cards.map(c => cardImg(c, cardH() * 0.42)).join('') + '</div>').join('')); info('Tunk · Your hand counts <b>' + total(H[0]) + '</b>'); for (let l = 1; l < 4; l++) plate(l, H[l].length + ' cards'); };
    if (hood) for (let p = 0; p < 4; p++) { const t = total(H[p]); if (t === 49 || t === 50) { paint(); showHand(H[0], c => cardImg(c)); return endDialog(p === 0 ? '🔥 TUNK! Your hand is ' + t + ': instant win!' : esc(A.name(p)) + ' has ' + t + ': instant Tunk.', p === 0 ? POT : 0, run, p !== 0); } }
    const finish = async (w, how) => { paint(); showHand(H[0], c => cardImg(c)); A.hop(w); return endDialog(w === 0 ? '🎉 You win! ' + how : esc(A.name(w)) + ' wins. ' + how, w === 0 ? WIN : 0, run, w !== 0); };
    const drop = async p => { const t = [0, 1, 2, 3].map(x => total(H[x])), lo = Math.min(...t), w = t[p] === lo ? p : t.indexOf(lo); A.bubble(p, '✋ Drop! (' + t[p] + ')', 1500); await sleep(1200, run); return finish(w, w === p ? 'Lowest hand on the drop (' + t[p] + ').' : (p === 0 ? 'You' : esc(A.name(p))) + ' dropped but ' + (w === 0 ? 'you' : esc(A.name(w))) + ' had less (' + lo + ').'); };
    while (true) {
      alive(run); paint(); A.turn(turn);
      if (!D.length) { const t = [0, 1, 2, 3].map(x => total(H[x])); return finish(t.indexOf(Math.min(...t)), 'The deck ran out: lowest hand wins.'); }
      if (turn === 0) {
        info('Your turn: drop, or draw from the deck or the discard · hand counts <b>' + total(H[0]) + '</b>');
        const r = await ask(H[0], c => cardImg(c), { dim: false, buttons: [['deck', '🂠 Draw'], ['disc', '⬆ Take ' + cname(disc[disc.length - 1])], ['drop', '✋ Drop', 'r']] }); alive(run);
        if (r.b === 'drop') return drop(0);
        H[0].push(r.b === 'deck' ? D.pop() : disc.pop()); A.sfx('deal');
        while (true) { // spread, hit, then discard
          paint(); info('Spread 3+ of a kind or a run, hit a spread, then pick a card to throw away');
          let pickedSpread = -1;
          const q = await ask(H[0], c => cardImg(c), { multi: true, dim: false, buttons: [['spread', '📥 Spread'], ['hit', '➕ Hit a spread'], ['throw', '🗑 Throw away']], onPaint: () => { for (const d of document.querySelectorAll('[data-sp]')) d.onclick = () => { pickedSpread = +d.dataset.sp; document.querySelectorAll('[data-sp]').forEach(x => x.style.outline = x === d ? '3px solid #ffd35a' : ''); }; } }); alive(run);
          const sel = q.sel.map(i => H[0][i]);
          if (q.b === 'spread') { if (isSet(sel) || isRun(sel)) { sel.forEach(c => H[0].splice(H[0].indexOf(c), 1)); spreads.push({ cards: sel, by: 0 }); A.sfx('card'); if (!H[0].length) return finish(0, 'You went out!'); } else A.toast('That’s not 3+ of a kind or a run in one suit.'); continue; }
          if (q.b === 'hit') { const sp = spreads[pickedSpread] || spreads.find(s => sel.length === 1 && canHit(s.cards, sel[0])); if (sel.length === 1 && sp && canHit(sp.cards, sel[0])) { sp.cards.push(sel[0]); sp.cards.sort((a, b) => a.r - b.r); H[0].splice(H[0].indexOf(sel[0]), 1); A.sfx('card'); if (!H[0].length) return finish(0, 'You went out!'); } else A.toast('Pick one card that fits a spread (tap the spread too).'); continue; }
          if (q.b === 'throw') { if (sel.length !== 1) { A.toast('Pick one card to throw away.'); continue; } H[0].splice(H[0].indexOf(sel[0]), 1); disc.push(sel[0]); A.sfx('card'); if (!H[0].length) return finish(0, 'You went out!'); break; }
        }
      } else {
        await sleep(650, run); const h = H[turn];
        if (total(h) <= 6 + Math.floor(Math.random() * 4)) return drop(turn);
        const top = disc[disc.length - 1], takeDisc = !!findMeld(h.concat([top])) || spreads.some(s => canHit(s.cards, top)) || tval(top) <= 2;
        h.push(takeDisc ? disc.pop() : D.pop()); A.bubble(turn, takeDisc ? '⬆ Takes ' + cname(top) : '🂠 Draws', 800);
        let m; while ((m = findMeld(h))) { m.forEach(c => h.splice(h.indexOf(c), 1)); spreads.push({ cards: m, by: turn }); A.bubble(turn, '📥 Spread!', 900); A.sfx('card'); await sleep(500, run); }
        for (const c of h.slice()) { const sp = spreads.find(s => canHit(s.cards, c)); if (sp) { sp.cards.push(c); h.splice(h.indexOf(c), 1); A.bubble(turn, '➕ Hit!', 800); } }
        if (!h.length) return finish(turn, 'Went out.');
        h.sort((a, b) => tval(b) - tval(a)); disc.push(h.shift()); A.sfx('card');
        if (!h.length) return finish(turn, 'Went out.');
      }
      showHand(H[0], c => cardImg(c)); turn = (turn + 1) % 4;
    }
  }

  /* =========================== PITTY PAT =========================== */
  async function pittypat(run) {
    let D = shuffle(deck52()); const H = [[], [], [], []], pairs = [0, 0, 0, 0]; for (let k = 0; k < 5; k++) for (let p = 0; p < 4; p++) H[p].push(D.pop());
    const disc = [D.pop()]; let turn = 0;
    const paint = () => { center('<div class="tgPile">' + backImg() + '<span>' + D.length + ' left</span></div><div class="tgPile">' + cardImg(disc[disc.length - 1]) + '<span>Up card</span></div>'); info('Pitty Pat · pair everything to win · your pairs: <b>' + pairs[0] + '</b>'); for (let l = 1; l < 4; l++) plate(l, H[l].length + ' cards · ' + pairs[l] + ' pairs'); };
    const pairWith = (h, c) => h.find(x => x.r === c.r);
    while (true) {
      alive(run); paint(); A.turn(turn);
      if (!D.length) { const t = disc.pop(); D = shuffle(disc.splice(0)); disc.push(t); }
      let got = null;
      if (turn === 0) {
        const up = disc[disc.length - 1], can = !!pairWith(H[0], up);
        const r = await ask(H[0], c => cardImg(c), { dim: false, buttons: (can ? [['take', '🤝 Pat! Take the ' + cname(up)]] : []).concat([['draw', '🂠 Draw']]) }); alive(run);
        got = r.b === 'take' ? disc.pop() : D.pop(); A.sfx('deal');
      } else {
        await sleep(650, run); const up = disc[disc.length - 1];
        if (pairWith(H[turn], up)) { got = disc.pop(); A.bubble(turn, '🤝 Pat!', 900); } else { got = D.pop(); A.bubble(turn, '🂠 Draws', 700); }
      }
      const mate = pairWith(H[turn], got);
      if (mate) { H[turn].splice(H[turn].indexOf(mate), 1); pairs[turn]++; A.sfx('card'); A.reach(turn); if (!H[turn].length) { paint(); showHand(H[0], c => cardImg(c)); A.hop(turn); return endDialog(turn === 0 ? '🎉 Pitty Pat! You paired them all!' : esc(A.name(turn)) + ' paired everything: Pitty Pat!', turn === 0 ? WIN : 0, run, turn !== 0); } }
      else H[turn].push(got);
      // throw one away
      if (turn === 0) { paint(); info('Pick a card to throw away'); const r = await ask(H[0], c => cardImg(c), { dim: false }); alive(run); disc.push(H[0].splice(r.i, 1)[0]); }
      else { const cnt = {}; H.flat().forEach(c => cnt[c.r] = (cnt[c.r] || 0) + 1); H[turn].sort((a, b) => (cnt[a.r] || 0) - (cnt[b.r] || 0)); disc.push(H[turn].shift()); }
      A.sfx('card'); showHand(H[0], c => cardImg(c)); turn = (turn + 1) % 4;
    }
  }


  /* =========================== DICE & HOUSE GAMES (real coins) =========================== */
  const dieCache = {};
  function dieURL(n, col) {
    const L = !col && A && A.gear ? A.gear('g_dice') : null;
    const k = n + (col || '') + (L ? JSON.stringify(L) : ''); if (dieCache[k]) return dieCache[k];
    const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d');
    x.fillStyle = L ? L.bg : col || '#f7f7f7'; x.strokeStyle = L ? L.edge : '#222'; x.lineWidth = 2; x.beginPath(); x.roundRect(2, 2, S - 4, S - 4, 12); x.fill(); x.stroke();
    if (L) { if (L.dirt) { x.fillStyle = 'rgba(70,50,20,.35)'; for (let q = 0; q < 7; q++) { x.beginPath(); x.arc(8 + Math.random() * 48, 8 + Math.random() * 48, 2 + Math.random() * 5, 0, 7); x.fill(); } x.strokeStyle = 'rgba(60,40,10,.5)'; x.beginPath(); x.moveTo(10, 50); x.lineTo(20, 44); x.lineTo(26, 52); x.stroke(); }
      if (L.shine) { const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.roundRect(2, 2, S - 4, S - 4, 12); x.fill(); }
      if (L.ice) { x.fillStyle = '#fff'; for (let q = 0; q < 6; q++) { const a = 6 + Math.random() * 52, b = 6 + Math.random() * 52; x.beginPath(); x.moveTo(a, b - 4); x.lineTo(a + 1.2, b); x.lineTo(a, b + 4); x.lineTo(a - 1.2, b); x.fill(); } }
      if (L.glass) { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(10, 6, 8, 52); }
      if (L.leaf) { const lp = window.PARTY && PARTY.leafD ? new Path2D(PARTY.leafD) : null; if (lp) for (const [lx, ly, ls] of [[44, 50, 0.2], [6, 4, 0.16]]) { x.save(); x.globalAlpha = .4; x.translate(lx, ly); x.scale(ls, ls); x.fillStyle = '#9be36b'; x.fill(lp); x.restore(); } }
      if (L.bill) { x.font = 'bold 11px serif'; x.fillStyle = 'rgba(30,86,49,.45)'; x.fillText('100', 20, 60); } }
    const P = { 1: [[.5, .5]], 2: [[.27, .27], [.73, .73]], 3: [[.27, .27], [.5, .5], [.73, .73]], 4: [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], 5: [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], 6: [[.27, .25], [.73, .25], [.27, .5], [.73, .5], [.27, .75], [.73, .75]] };
    x.fillStyle = L ? L.pip : col ? '#fff' : '#c0182a'; for (const [a, b] of P[n]) { x.beginPath(); x.arc(a * S, b * S, 6, 0, 7); x.fill(); }
    return (dieCache[k] = cv.toDataURL());
  }
  const dieImg = (n, col, h) => '<img class="tgCard" src="' + dieURL(n, col) + '" style="height:' + (h || 54) + 'px;margin:2px">';
  const roll = () => 1 + Math.floor(Math.random() * 6);
  // real dice: little 3D cubes that tumble across and land on the number (1 front, 6 back, 3 right, 4 left, 5 top, 2 bottom)
  const D3 = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 5: [-90, 0], 2: [90, 0] };
  function die3d(size, face) { const w = document.createElement('div'); w.style.cssText = 'width:' + size + 'px;height:' + size + 'px;perspective:' + size * 5 + 'px;display:inline-block';
    const c = document.createElement('div'); c.style.cssText = 'position:relative;width:100%;height:100%;transform-style:preserve-3d'; w.appendChild(c); const h = size / 2;
    const T = { 1: 'translateZ(' + h + 'px)', 6: 'rotateY(180deg) translateZ(' + h + 'px)', 3: 'rotateY(90deg) translateZ(' + h + 'px)', 4: 'rotateY(-90deg) translateZ(' + h + 'px)', 5: 'rotateX(90deg) translateZ(' + h + 'px)', 2: 'rotateX(-90deg) translateZ(' + h + 'px)' };
    for (let v = 1; v <= 6; v++) { const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;backface-visibility:hidden;transform:' + T[v]; f.innerHTML = face(v); c.appendChild(f); }
    w.roll = (v, ms) => { const [fx, fy] = D3[v], sx = (Math.random() < 0.5 ? -1 : 1), sy = (Math.random() < 0.5 ? -1 : 1), X = fx + sx * 360 * (2 + Math.floor(Math.random() * 2)), Y = fy + sy * 360 * (2 + Math.floor(Math.random() * 2)), Z = (Math.random() - 0.5) * 30;
      const an = c.animate([{ transform: 'rotateX(' + X + 'deg) rotateY(' + Y + 'deg) rotateZ(' + Z + 'deg)' }, { transform: 'rotateX(' + (fx + sx * 40) + 'deg) rotateY(' + (fy - sy * 30) + 'deg) rotateZ(' + Z * 0.3 + 'deg)', offset: 0.82 }, { transform: 'rotateX(' + fx + 'deg) rotateY(' + fy + 'deg) rotateZ(0deg)' }], { duration: ms || 1100, easing: 'cubic-bezier(.33,.5,.45,1)', fill: 'forwards' });
      return an.finished.catch(() => {}); };
    w.show = v => { const [fx, fy] = D3[v]; c.getAnimations().forEach(a => a.cancel()); c.style.transform = 'rotateX(' + fx + 'deg) rotateY(' + fy + 'deg)'; }; return w; }
  root.DICE3D = { make: die3d };
  async function shake(run, d, col) { const vals = Array.isArray(d) ? d : Array.from({ length: d }, roll), n = vals.length; center('<div id="tgRoll" style="display:flex;gap:14px;align-items:center;justify-content:center;height:90px"></div>'); const box = document.getElementById('tgRoll'); if (!box) return;
    const dice = vals.map((v, i) => { const el = die3d(Math.round(58 * (root.ZDICE || 1)), f => '<img src="' + dieURL(f, col) + '" style="width:100%;height:100%;display:block;border-radius:12px">'); box.appendChild(el); el.animate([{ transform: 'translate(' + (-160 - i * 30) + 'px,-50px)' }, { transform: 'translate(' + (-50 - i * 10) + 'px,10px)', offset: 0.45 }, { transform: 'translate(-12px,-14px)', offset: 0.7 }, { transform: 'translate(0,0)' }], { duration: 1150, easing: 'cubic-bezier(.3,.6,.4,1)' }); return el; });
    A.sfx('click'); setTimeout(() => A.sfx('click'), 420); await Promise.all(dice.map((el, i) => el.roll(vals[i], 1150 + i * 80))); alive(run); await sleep(200, run); }
  // on the curb the dice really get thrown: out of the hand, off the curb and back; the numbers show once they stop
  async function toss(run, seat, d, col) { if (seat === 0 && root.HUSTLE && HUSTLE.loadedDice) { const f = HUSTLE.loadedDice(d.length); if (f) f.forEach((v, i) => d[i] = v); } // a cheater's loaded dice
    root.__diceLook = A && A.gear ? A.gear('g_dice') : null; if (root.HOOD && HOOD.isCurb && HOOD.isCurb() && HOOD.throwDice) { center(''); await HOOD.throwDice(seat, d, col); alive(run); } else await shake(run, d, col); }
  // a table bankroll in front of you, paid out when you get up
  async function bankroll(run, want) { const b = A.buyIn(want); if (b <= 0) { await A.dialog('<h3>No coins to play with</h3><p>Win a game to get coins, or buy some.</p>'); A.leave(); throw new Error('quit'); } return b; }
  let CUR = null; root.TG_CUR = () => CUR; // the money on the table right now (for the car trunk)
  async function cashOut(run, start, have) { CUR = null; A.coins(have); const net = have - start; recNow(net > 0 ? 'w' : net < 0 ? 'l' : 'p', net); RECD = true; try { if (root.HUSTLE) HUSTLE.onCashOut(root.__BW && root.__BW.S ? root.__BW.S.game : '', net); if (root.HUSTLE) HUSTLE.onGameEnd(0); } catch (e) {} return endDialog('You get up with ' + have + ' coins (' + (net >= 0 ? 'up ' + net : 'down ' + (-net)) + ').', 0, run); }
  async function betSize(run, bank, label) { const opts = [25, 100, 500, 1000, 2500, 5000].filter(v => v <= bank); if (!opts.length) return 0; const r = await ask([], x => x, { buttons: opts.map(v => ['b' + v, label + ' ' + v]).concat([['leave', 'Get up', 'g']]) }); alive(run); return r.b === 'leave' ? -1 : +r.b.slice(1); }

  async function craps(run, mode) {
    const hood = mode !== 'regular';
    const start = await bankroll(run, 5000); let bank = start, point = 0; CUR = { get: () => bank, take: x => { x = Math.max(0, Math.min(Math.floor(x), bank)); bank -= x; return x; } }; // the trunk can take from this
    const bets = { pass: 0, dont: 0, field: 0, seven: 0 };
    try {
      while (true) {
        alive(run); info('Craps · Bankroll <b>' + bank + '</b>' + (point ? ' · Point is <b>' + point + '</b>' : ' · Come-out roll') + ' · On the table: ' + (Object.keys(bets).filter(k => bets[k]).map(k => ({ pass: 'Pass', dont: 'Don’t Pass', field: 'Field', seven: 'Any 7' }[k]) + ' ' + bets[k]).join(', ') || 'nothing'));
        const btn = [];
        if (!point && !bets.pass && !bets.dont) btn.push(['pass', '✅ Pass Line'], ['dont', '🚫 Don’t Pass']);
        if (!hood) btn.push(['field', '🎯 Field (2,3,4,9,10,11,12)'], ['seven', '7️⃣ Any Seven (4 to 1)']);
        if (bets.pass || bets.dont || bets.field || bets.seven) btn.push(['roll', '🎲 Roll']);
        btn.push(['leave', 'Get up', 'g']);
        const r = await ask([], x => x, { buttons: btn }); alive(run);
        if (r.b === 'leave') { if (!point) { bank += bets.pass + bets.dont; } bank += bets.field + bets.seven; break; }
        if (r.b !== 'roll') { const amt = await betSize(run, bank, 'Bet'); if (amt > 0) { bets[r.b] += amt; bank -= amt; A.sfx('chip'); } continue; }
        const ab = [roll(), roll()]; await toss(run, 0, ab); const [a, b] = ab, t = a + b; center('<div style="display:flex;align-items:center;gap:8px">' + dieImg(a) + dieImg(b) + '<span class="tgChips" style="font-size:26px">' + t + '</span></div>'); A.sfx('card');
        const pay = (k, mult) => { if (bets[k]) { bank += bets[k] * (1 + mult); A.bubble(0, '💰 +' + bets[k] * mult, 1200); } bets[k] = 0; }, lose = k => { if (bets[k]) A.bubble(0, '💸 −' + bets[k], 1000); bets[k] = 0; };
        if (bets.field) { if ([3, 4, 9, 10, 11].includes(t)) pay('field', 1); else if (t === 2 || t === 12) pay('field', 2); else lose('field'); }
        if (bets.seven) { if (t === 7) pay('seven', 4); else lose('seven'); }
        if (!point) { if (t === 7 || t === 11) { if (bets.pass) A.bubble(0, '🔥 Natural ' + t + '! You take the pot +' + bets.pass, 1500); pay('pass', 1); lose('dont'); } else if ([2, 3, 12].includes(t)) { lose('pass'); if (t === 12) { bank += bets.dont; bets.dont = 0; } else pay('dont', 1); } else { point = t; A.bubble(0, '📍 Point ' + t, 1200); } }
        else if (t === point) { pay('pass', 1); lose('dont'); point = 0; } else if (t === 7) { lose('pass'); pay('dont', 1); point = 0; }
        await sleep(1800, run); // time to see the roll
        if (bank <= 0 && !Object.values(bets).some(Boolean)) break;
      }
    } catch (e) { CUR = null; if (e.message === 'quit') A.coins(bank + Object.values(bets).reduce((a, b) => a + b, 0)); throw e; }
    return cashOut(run, start, bank);
  }

  async function sicbo(run) {
    const start = await bankroll(run, 5000); let bank = start; CUR = { get: () => bank, take: x => { x = Math.max(0, Math.min(Math.floor(x), bank)); bank -= x; return x; } }; // the trunk can take from this
    try {
      while (true) {
        alive(run); info('Sic Bo · Bankroll <b>' + bank + '</b> · three dice');
        const r = await ask([], x => x, { buttons: [['small', 'Small 4–10 (1 to 1)'], ['big', 'Big 11–17 (1 to 1)'], ['odd', 'Odd (1 to 1)'], ['even', 'Even (1 to 1)'], ['triple', 'Any Triple (30 to 1)'], ['num', 'A number shows (1–3 to 1)'], ['leave', 'Get up', 'g']] }); alive(run);
        if (r.b === 'leave') break;
        let pick = 0; if (r.b === 'num') { const k = await ask([], x => x, { buttons: [1, 2, 3, 4, 5, 6].map(n => ['n' + n, '⚀⚁⚂⚃⚄⚅'[n - 1] + ' ' + n]) }); alive(run); pick = +k.b.slice(1); }
        const amt = await betSize(run, bank, 'Bet'); if (amt <= 0) { if (amt < 0) break; continue; } bank -= amt; A.sfx('chip');
        const d = [roll(), roll(), roll()]; await toss(run, 0, d, '#c0182a'); const t = d[0] + d[1] + d[2], trip = d[0] === d[1] && d[1] === d[2];
        center('<div style="display:flex;align-items:center;gap:6px">' + d.map(n => dieImg(n, '#c0182a')).join('') + '<span class="tgChips" style="font-size:26px">' + t + '</span></div>');
        let win = 0;
        if (r.b === 'small' && !trip && t <= 10) win = amt * 2; if (r.b === 'big' && !trip && t >= 11) win = amt * 2;
        if (r.b === 'odd' && !trip && t % 2) win = amt * 2; if (r.b === 'even' && !trip && !(t % 2)) win = amt * 2;
        if (r.b === 'triple' && trip) win = amt * 31; if (r.b === 'num') { const c = d.filter(x => x === pick).length; if (c) win = amt * (1 + c); }
        bank += win; A.bubble(0, win ? '💰 +' + (win - amt) : '💸 −' + amt, 1300); A.sfx(win ? 'win' : 'no'); await sleep(1800, run);
        if (bank <= 0) break;
      }
    } catch (e) { CUR = null; if (e.message === 'quit') A.coins(bank); throw e; }
    return cashOut(run, start, bank);
  }

  // Cee-lo: everyone puts in, everyone rolls three dice until they hit something; best roll takes the pot
  function ceeloScore(d) { const s = d.slice().sort((a, b) => a - b), k = s.join('');
    if (k === '456') return [5, 0, '4-5-6!']; if (k === '123') return [0, 0, '1-2-3, auto lose'];
    if (s[0] === s[2]) return [4, s[0], 'Trip ' + s[0] + 's'];
    if (s[0] === s[1]) return s[2] === 6 ? [5, 0, 'Head crack 6!'] : s[2] === 1 ? [0, 0, 'Point 1, lose'] : [2, s[2], 'Point ' + s[2]];
    if (s[1] === s[2]) return s[0] === 6 ? [5, 0, 'Head crack 6!'] : s[0] === 1 ? [0, 0, 'Point 1, lose'] : [2, s[0], 'Point ' + s[0]];
    return null; }
  async function ceelo(run) {
    const start = await bankroll(run, 5000); let bank = start; CUR = { get: () => bank, take: x => { x = Math.max(0, Math.min(Math.floor(x), bank)); bank -= x; return x; } }; // the trunk can take from this
    try {
      while (true) {
        alive(run); info('Cee-lo · Bankroll <b>' + bank + '</b> · everyone puts in, best roll takes it');
        const amt = await betSize(run, bank, 'Put in'); if (amt <= 0) break; bank -= amt; let pot = amt * 4; A.sfx('chip');
        const res = [], board = (R, cur, sc) => '<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;font:700 13px system-ui">' + [0, 1, 2, 3].map(q => { const r = q < R.length ? R[q] : q === cur && sc ? sc : null; return '<span style="padding:3px 8px;border-radius:9px;background:' + (q === cur ? 'rgba(255,204,51,.35)' : 'rgba(0,0,0,.45)') + '">' + esc(A.name(q)) + ': ' + (r ? esc(r[2]) : q === cur ? '🎲…' : '—') + '</span>'; }).join('') + '</div>'; // everybody's roll so far
        for (let p = 0; p < 4; p++) { A.turn(p); let sc = null, tries = 0;
          if (p === 0) { await ask([], x => x, { buttons: [['roll', '🎲 Shoot']] }); alive(run); }
          while (!sc && tries++ < 12) { const d = [roll(), roll(), roll()]; await toss(run, p, d); sc = ceeloScore(d); center('<div style="display:flex;align-items:center;gap:6px">' + d.map(n => dieImg(n)).join('') + '<span class="tgChips">' + esc(A.name(p)) + (sc ? ': ' + sc[2] : ': nothing, roll again') + '</span></div>' + board(res, p, sc)); await sleep(sc ? 2200 : 1300, run); } // long enough to actually see what everybody rolled
          sc = sc || [1, 0, 'nothing']; res.push(sc); A.bubble(p, '🎲 ' + sc[2], 1300);
          if (sc[0] === 5) break; }
        let w = 0; res.forEach((r, p) => { if (r[0] > res[w][0] || (r[0] === res[w][0] && r[1] > res[w][1])) w = p; });
        A.hop(w); if (w === 0) { bank += pot; A.sfx('win'); } info((w === 0 ? '🎉 You take the pot of ' : esc(A.name(w)) + ' takes the pot of ') + pot);
        await sleep(1400, run); if (bank <= 0) break;
      }
    } catch (e) { CUR = null; if (e.message === 'quit') A.coins(bank); throw e; }
    return cashOut(run, start, bank);
  }

  async function blackjack(run, mode) {
    const hood = mode !== 'regular';
    const start = await bankroll(run, 5000); let bank = start, D = shuffle([].concat(deck52(), deck52(), deck52(), deck52())); CUR = { get: () => bank, take: x => { x = Math.max(0, Math.min(Math.floor(x), bank)); bank -= x; return x; } }; // the trunk can take from this
    const val = h => { let t = 0, a = 0; for (const c of h) { t += c.r === 14 ? 11 : Math.min(10, c.r); if (c.r === 14) a++; } while (t > 21 && a) { t -= 10; a--; } return t; };
    try {
      while (true) {
        alive(run); if (D.length < 30) D = shuffle([].concat(deck52(), deck52(), deck52(), deck52()));
        info('Blackjack · Bankroll <b>' + bank + '</b>'); center(''); showHand([], x => x);
        let amt = await betSize(run, bank, 'Bet'); if (amt <= 0) break; bank -= amt; A.sfx('chip');
        const me = [D.pop(), D.pop()], dl = [D.pop(), D.pop()]; let done = false;
        const paint = hide => { center('<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="display:flex;gap:4px">' + dl.map((c, i) => i === 1 && hide ? backImg(cardH() * 0.7) : cardImg(c, cardH() * 0.7)).join('') + '</div><span class="tgChips">Dealer ' + (hide ? '?' : val(dl)) + ' · You ' + val(me) + '</span></div>'); showHand(me, c => cardImg(c)); };
        paint(true);
        if (val(me) === 21) { paint(false); const win = val(dl) === 21 ? amt : Math.floor(amt * (hood ? 3 : 2.5)); bank += win; A.bubble(0, win > amt ? '🃏 Blackjack! +' + (win - amt) : 'Push', 1400); await sleep(1300, run); continue; }
        while (!done) { const r = await ask(me, c => cardImg(c), { dim: false, buttons: [['hit', 'Hit'], ['stand', 'Stand']].concat(me.length === 2 && bank >= amt ? [['double', 'Double']] : []) }); alive(run);
          if (r.b === 'hit' || r.b === 'double') { if (r.b === 'double') { bank -= amt; amt *= 2; } me.push(D.pop()); A.sfx('deal'); paint(true); if (val(me) > 21 || r.b === 'double') done = true; if (hood && me.length >= 5 && val(me) <= 21) done = true; } else done = true; }
        paint(false); await sleep(600, run);
        if (val(me) <= 21) while (val(dl) < 17) { dl.push(D.pop()); paint(false); A.sfx('deal'); await sleep(500, run); }
        const m = val(me), d = val(dl); let win = 0, msg = '';
        if (hood && me.length >= 5 && m <= 21) { win = amt * 2; msg = '🖐️ Five-card Charlie! +' + amt; } else if (m > 21) msg = 'Bust 💸'; else if (d > 21 || m > d) { win = amt * 2; msg = 'You win +' + amt; } else if (m === d) { win = amt; msg = 'Push'; } else msg = 'Dealer wins 💸';
        bank += win; A.bubble(0, msg, 1400); A.sfx(win > amt ? 'win' : 'no'); await sleep(1300, run); if (bank <= 0) break;
      }
    } catch (e) { CUR = null; if (e.message === 'quit') A.coins(bank); throw e; }
    return cashOut(run, start, bank);
  }

  /* ======================= DOMINO 21 (prison blackjack with bones) ======================= */
  // A tile counts its pips. Double blank [0|0] is wild: 0, 7 or 14, whatever helps you. Regular rules also let a double count
  // full or half and a blank half count 0 or 7. You vs the banker; the banker hits under 17; the house wins ties.
  async function dom21(run, mode) {
    const hood = mode !== 'regular';
    const set = () => { const d = []; for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) d.push([a, b]); return shuffle(d); };
    const opts = t => { if (t[0] === 0 && t[1] === 0) return [0, 7, 14]; if (hood) return [t[0] + t[1]]; const o = new Set(); const half = x => x === 0 ? [0, 7] : [x]; for (const a of half(t[0])) for (const b of half(t[1])) { o.add(a + b); if (t[0] === t[1]) o.add((a + b) / 2); } return [...o]; };
    const val = h => { let tot = [0]; for (const t of h) { const n = new Set(); for (const x of tot) for (const y of opts(t)) n.add(x + y); tot = [...n]; } const ok = tot.filter(x => x <= 21); return ok.length ? Math.max(...ok) : Math.min(...tot); };
    const isBig = h => h.length === 3 && val(h) === 21 && h.some(t => t[0] === 0 && t[1] === 0);
    const start = await bankroll(run, 5000); let bank = start; CUR = { get: () => bank, take: x => { x = Math.max(0, Math.min(Math.floor(x), bank)); bank -= x; return x; } }; // the trunk can take from this
    const back = h => '<span class="tgCard" style="display:inline-block;width:' + h + 'px;height:' + h * 2 + 'px;border-radius:6px;background:#1f2937;border:2px solid #9ca3af"></span>';
    try {
      while (true) {
        alive(run); const D = set();
        info('Domino 21 · Bankroll <b>' + bank + '</b>'); center(''); showHand([], x => x);
        let amt = await betSize(run, bank, 'Bet'); if (amt <= 0) break; bank -= amt; A.sfx('chip');
        const me = [D.pop(), D.pop()], dl = [D.pop(), D.pop()]; let done = false;
        const paint = hide => { center('<div style="display:flex;flex-direction:column;align-items:center;gap:6px"><div style="display:flex;gap:4px">' + dl.map((t, i) => i === 1 && hide ? back(22) : domImg(t, true, 22)).join('') + '</div><span class="tgChips">Banker ' + (hide ? '?' : val(dl)) + ' · You ' + val(me) + '</span></div>'); showHand(me, t => domImg(t, true, 30)); };
        paint(true);
        while (!done) { const r = await ask(me, t => domImg(t, true, 30), { dim: false, buttons: [['hit', 'Hit'], ['stand', 'Stand']] }); alive(run);
          if (r.b === 'hit') { me.push(D.pop()); A.sfx('deal'); paint(true); if (val(me) >= 21 || (hood && me.length >= 5)) done = true; } else done = true; }
        paint(false); await sleep(600, run);
        if (val(me) <= 21 && !isBig(me)) while (val(dl) < 17 && dl.length < 9) { dl.push(D.pop()); paint(false); A.sfx('deal'); await sleep(500, run); }
        const m = val(me), d = val(dl); let win = 0, msg = '';
        if (isBig(me)) { win = amt * (hood ? 4 : 3); msg = '🀱 Big 21 with the double blank! +' + (win - amt); }
        else if (m > 21) msg = 'Bust 💸';
        else if (hood && me.length >= 5) { win = amt * 2; msg = '🖐️ Five bones, no bust! +' + amt; }
        else if (isBig(dl)) msg = 'Banker hit the big 21 💸';
        else if (d > 21 || m > d) { win = amt * 2; msg = 'You win +' + amt; }
        else msg = m === d ? 'Tie goes to the house 💸' : 'Banker wins 💸';
        bank += win; A.bubble(0, msg, 1500); A.sfx(win > amt ? 'win' : 'no'); await sleep(1400, run); if (bank <= 0) break;
      }
    } catch (e) { CUR = null; if (e.message === 'quit') A.coins(bank); throw e; }
    return cashOut(run, start, bank);
  }

  // ---------- the list ----------
  const GAMES = [
    { id: 'uno', rules: { hood: 'Stack it: a +2 can go on a +2 and a +4 on anything, so the draw keeps piling up until somebody can’t stack and eats it all. Can’t play? Keep drawing until you can.', regular: 'Regular rules: a +2 or +4 makes the next player draw and lose their turn. No stacking. Can’t play? Draw one card.' }, cat: 'cards', name: 'Last Card', icon: '🃏', run: uno, how: 'Five colors (red, green, blue, yellow and purple), numbers 0 to 13. Match the color or the number/symbol on the pile. Skip ⊘, Reverse ⇄ and +2 hit the next player. Wild picks the color; Wild +4 makes the next player draw 4. Can’t play? Draw one. First to empty their hand wins.' },
    { id: 'dominoes', cat: 'dominoes', name: 'Dominoes', icon: '🁫', run: dominoes, sub: DOMS, hows: { muggins: 'Mix them face down and pull 5 each; the rest is the pile. Highest double goes first. Match an end. When the two open ends add up to 5, 10, 15… your team scores that. Can’t play? Pull from the pile until you can. Domino out and get the other team’s pips. First to 150.', fivesthrees: 'Like Muggins, but the ends score when they make a multiple of 5 or 3: 1 point for every 5 and 1 for every 3 (15 is 5+3 = 8 points). Pull from the pile when stuck. First to 61.', draw: 'Pull 5 each; the rest is the pile. Highest double goes first. Match an end; when stuck, pull until you can play. No points while playing: domino out and your team gets the other team’s pips. First to 100.', block: 'Pull 7 each and there’s no pile: can’t play, you knock. Highest double goes first. Domino out (or have the fewest pips when it locks up) and your team gets the other team’s pips. First to 100.' }, how: 'Street rules. All 28 get mixed face down and everybody pulls 7 with their finger. Whoever has the double six puts it down first: that’s the spinner, so you play off all 4 sides (left and right first, then top and bottom). Match a number on an open end. When all the open ends add up to 5, 10, 15, 20… your team scores that. Can’t play? Knock. Domino out first and you get the other team’s pips. You and your partner (across) against the other two. First team to 150.' },
    { id: 'poker', cat: 'poker', name: 'Poker', icon: '♠️', sub: POKERS, hows: { triple6: 'Hood Triple Draw: everybody gets 6 cards. Bet, draw, bet, draw, bet, draw, bet: three draws, and you can throw away as many cards as you want each time (or stand pat). LOWEST hand wins, and you play your best 5 out of the 6. Aces are high, straights and flushes count against you, pairs are bad. Best hand: 7-5-4-3-2. Compare the highest card first: 8-6-5-3-2 beats 8-7-4-3-2.', triple6hi: 'Hood Triple Draw, played high: everybody gets 6 cards and three draws (throw away as many as you want each time, or stand pat), with a bet before and after every draw. Best regular poker hand out of your 6 cards wins.', dookie: 'Dookie (hood Badugi): everybody gets 4 cards. Bet, draw, bet, draw, bet, draw, bet, taking turns. First draw you can swap up to 3 cards, second draw up to 2, last draw just 1 (or stand pat). Goal: one card of every suit with no pairs. Aces are LOW and straights don’t matter. Only cards with different suits and ranks count, so 4 counting cards (a Badugi) beats any 3-card hand, 3 beats 2. Same count: the lowest high card wins. Best hand: A-2-3-4, all different suits.', badugi: 'Badugi: everybody gets 4 cards. Bet, draw, bet, draw, bet, draw, bet. Each draw you can swap 0 to 4 cards. Goal: one card of every suit with no pairs. Aces are LOW and straights don’t matter. Only cards with different suits and ranks count, so 4 counting cards (a Badugi) beats any 3-card hand, 3 beats 2. Same count: the lowest high card wins. Best hand: A-2-3-4, all different suits.', triple5: '2-7 Triple Draw (Kansas City lowball): 5 cards, three draws, four betting rounds. LOWEST hand wins. Aces are high, straights and flushes count against you, pairs are bad. Best hand: 7-5-4-3-2.' }, how: 'Bet, call, raise or fold. Best five-card hand wins the pot. Hands, best first: straight flush, four of a kind, full house, flush, straight, three of a kind, two pair, pair, high card.' },
    { id: 'dom21', rules: { hood: 'Prison style: every bone counts its dots. The double blank is wild (0, 7 or 14, whatever helps). Ties go to the house. Five bones without busting wins no matter what. 21 with exactly 3 bones including the double blank is the Big 21: pays 3 to 1 and beats everything.', regular: 'Pagat rules: a double can count full or half, a blank half can count 0 or 7, the double blank 0, 7 or 14. Ties go to the banker. The 3-bone 21 with the double blank pays 2 to 1 and beats everything.' }, cat: 'dominoes', name: 'Domino 21', icon: '🁫', run: dom21, how: 'Blackjack with dominoes. You and the banker each pull 2 bones. Hit or stand to get as close to 21 as you can without going over. The banker hits under 17. Beat the banker to double your bet. You play with your own coins.' },
    { id: 'tunk', rules: { hood: 'A 49 or 50 on the deal is an instant Tunk: you win right there.', regular: 'No instant win on the deal. You win by going out or by dropping with the lowest hand.' }, cat: 'cards', name: 'Tunk', icon: '✋', run: tunk, how: 'Five cards each. Aces 1, faces 10. Draw from the deck or the discard, spread 3+ of a kind or a run in one suit, hit spreads, then throw one away. Drop when you think your hand counts the lowest. 49 or 50 on the deal is an instant Tunk. Go out to win.' },
    { id: 'ceelo', cat: 'dice', name: 'Cee-lo', icon: '🎲', run: ceelo, how: 'Everyone puts in and shoots three dice until they hit something. 4-5-6 wins, 1-2-3 loses. Trips beat a point (higher trips win). A pair plus another die is a point: the odd die is your point (6 is a head crack win, 1 loses). Best roll takes the pot. You play with your own coins.' },
    { id: 'craps', rules: { hood: 'Street craps: just the shooter and the fader. Pass or Don’t Pass only. 7 or 11 on the first roll takes the money, 2, 3 or 12 craps out, anything else is the point.', regular: 'Casino craps: Pass, Don’t Pass, plus the Field and Any Seven side bets.' }, cat: 'dice', name: 'Craps', icon: '🎲', run: craps, how: 'Bet the Pass Line or Don’t Pass, then roll two dice. On the come-out, 7 or 11 wins for Pass, 2, 3 or 12 is craps. Any other number becomes the point: hit it again before a 7 to win Pass. Field and Any Seven are one-roll bets. You play with your own coins.' },
    { id: 'sicbo', cat: 'dice', name: 'Sic Bo', icon: '🎲', run: sicbo, how: 'Three dice. Bet Small (4–10), Big (11–17), Odd, Even, Any Triple or a number. Triples lose Small, Big, Odd and Even. You play with your own coins.' },
    { id: 'blackjack', rules: { hood: 'Blackjack pays 2 to 1 (not 3 to 2). Five cards without busting is a Five-card Charlie: you win no matter what the dealer has.', regular: 'Casino blackjack: blackjack pays 3 to 2, no Five-card Charlie.' }, cat: 'cards', name: 'Blackjack', icon: '🂡', run: blackjack, how: 'Get closer to 21 than the dealer without going over. Face cards are 10, Aces 1 or 11. Hit, stand or double. The dealer draws to 17. Blackjack pays 3 to 2. You play with your own coins.' },
    { id: 'pittypat', cat: 'cards', name: 'Pitty Pat', icon: '🤝', run: pittypat, how: 'Five cards each. If the up card pairs one of yours, take it (Pat!) and lay the pair; otherwise draw. Then throw a card away. Pair off every card to win.' }
  ];
  async function play(id, sub) {
    const g = GAMES.find(x => x.id === id); if (!g) return;
    const run = ++RUNID; screen(); $('tgHand').classList.toggle('dom', id === 'dominoes' || id === 'dom21');
    try { let mode = 'hood'; if (g.rules && root.BOARDGAMES) { mode = await root.BOARDGAMES.rulesPick(g); alive(run); if (!mode) { A.leave(); return; } }
      let again = true; while (again) { again = await (g.id === 'poker' ? poker(run, POKERS[sub] ? sub : 'holdem') : g.id === 'dominoes' ? dominoes(run, sub || 'prison') : g.run(run, mode)); } A.leave(); }
    catch (e) { if (e.message !== 'quit') { console.error(e); A.toast('Something went wrong: ' + esc(e.message)); A.leave(); } }
  }
  function stop() { mine(null); handLabel(null); { const ce = document.getElementById('tgCenter'); if (ce) { ce.style.top = ''; ce.style.transform = ''; } } RUNID++; if (root.BOARDGAMES) root.BOARDGAMES.closePanel(); const el = document.getElementById('tg'); if (el) { el.style.display = 'none'; $('tgHand').innerHTML = ''; $('tgDock').innerHTML = ''; $('tgCenter').innerHTML = ''; } }
  root.TABLEGAMES = { GAMES, POKERS, DOMS, attach(a) { A = a; }, play, stop, rank5, best, _h: { A: () => A, alive, sleep, endDialog, screen, info, center } };
})(window);
