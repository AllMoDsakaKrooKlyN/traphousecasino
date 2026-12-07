/* All the way hood: the bootleg man, his closet of full sets, and the side hustles each full set unlocks.
   Turn "All the way hood" off in the main menu and none of this happens (no hustles, no cops, no robberies, no cheating):
   you just play the games and keep your stuff. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const $ = id => document.getElementById(id), now = () => Date.now(), rnd = (a, b) => a + Math.random() * (b - a), money = n => '🪙' + Math.round(n).toLocaleString();
  const BG = root.BAGS, BL = root.BOOTLEG, AN = root.ANIME, WR = root.WARDROBE;
  // ---------- fabrics for the full sets (each set has its own) ----------
  const hx = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const FAB = {
    velvet: (a, b) => (X, Y, Z) => Math.abs((X * 50) % 1) < 0.05 ? hx(b) : mix(hx(a), hx(a).map(v => v * 0.55), (Math.sin(X * 20 + Z * 15) + 1) / 2),
    pin: (a, b) => X => Math.abs((X * 45) % 1) < 0.08 ? hx(b) : hx(a),
    fur: (a, b) => (X, Y) => mix(hx(a), hx(b), (Math.sin(X * 300 + Math.sin(Y * 200) * 2) + 1) / 2 * 0.6),
    croc: (a, b) => (X, Y) => { const u = (X * 30) % 1, v = (Y * 22 + (Math.floor(X * 30) % 2) * 0.5) % 1; return u < 0.07 || v < 0.07 ? hx(b) : hx(a); },
    camo: (a, b) => (X, Y, Z) => Math.sin(X * 37 + Math.sin(Y * 23) * 2) + Math.sin(Y * 41 + Z * 17) > 0.6 ? hx(b) : hx(a),
    stripe: (a, b) => (X, Y, Z, arm) => arm && Math.abs((X * 8) % 1) < 0.18 ? hx(b) : hx(a),
    plain: a => () => hx(a),
    check: (a, b) => (X, Y) => (Math.floor(X * 20) + Math.floor(Y * 20)) % 2 ? hx(b) : hx(a),
    spades: (a, b) => (X, Y) => { const u = (X * 14) % 1 - 0.5, v = (Y * 14) % 1 - 0.5; return Math.hypot(u, v + 0.05) < 0.18 || (v > 0 && Math.abs(u) < 0.25 - v) ? hx(b) : hx(a); },
    hivis: (a, b) => (X, Y) => Math.abs(Y - 1.0) < 0.02 || Math.abs(Y - 0.9) < 0.02 ? hx(b) : hx(a),
    drip: (a, b) => (X, Y) => Y > 1.03 - Math.max(0, Math.sin(X * 70)) * 0.08 ? hx(b) : hx(a),
    smock: (a, b) => (X, Y, Z) => Z > 0 && Y < 1.05 ? hx(b) : hx(a)
  };
  // ---------- the full sets: [id, name, hustle, hat [base, deco, c1, c2], outfit [cut, fabric, a, b], chain [chain, pendant, metal, accent], wrist [type, build], glasses id, earrings id, coin price per piece] ----------
  const SETS = [
    ['pimp1', 'Purple Reign (pimp)', 'pimp', ['fedora', 'feather', '#4b1470', '#ffcc33'], ['suit', 'velvet', '#4b1470', '#ffcc33'], ['rope', 'dollar', '#ffcc33', '#ffcc33'], ['pres', 0], 'g1_1', 'e3_0', 30000],
    ['pimp2', 'Mink Mack (pimp)', 'pimp', ['fedora', 'feather', '#f4f1ea', '#c9a227'], ['leather', 'fur', '#f6f3ee', '#d9d2c5'], ['cuban', 'crown', '#ffcc33', '#eaf8ff'], ['icedpres', 3], 'g0_1', 'e2_0', 40000],
    ['pimp3', 'Gator Daddy (pimp)', 'pimp', ['fedora', 'stripe', '#1f5a2a', '#ffcc33'], ['suit', 'croc', '#1f6a3a', '#0b3a1a'], ['figaro', 'lion', '#ffcc33', '#08965a'], ['round', 12], 'g1_0', 'e1_0', 35000],
    ['pimp4', 'Candy Pimp (pimp)', 'pimp', ['tophat2', 'gem', '#ff5fa2', '#f4f1ea'], ['suit', 'pin', '#ff5fa2', '#ffffff'], ['double', 'heart', '#f0a98f', '#ff5fa2'], ['pres', 6], 'g6_6', 'e14_3', 35000],
    ['dope1', 'Corner Boy (dope boy)', 'dope', ['fitted', '', '#16161a', '#16161a'], ['hoodie', 'plain', '#16161a'], ['rope', 'cross', '#ffcc33', '#ffcc33'], ['digital', 9], 'g3_0', 'e0_0', 15000],
    ['dope2', 'Trap Star (dope boy)', 'dope', ['snap', 'dollar', '#c8102e', '#16161a'], ['track', 'stripe', '#c8102e', '#ffffff'], ['cuban', 'moneybag', '#ffcc33', '#eaf8ff'], ['icedcuban', 3], 'g1_0', 'e2_0', 25000],
    ['dope3', 'Big Dope Boy (dope boy)', 'dope', ['beanie2', 'studs', '#f4f1ea', '#c9a227'], ['tech', 'camo', '#5c6b3d', '#2b3320'], ['tennis', 'diamond', '#f4f6f8', '#eaf8ff'], ['icedpres', 4], 'g4_7', 'e2_0', 35000],
    ['plug', 'The Plug (supplier)', 'supplier', ['fedora', 'chain', '#0b0b0f', '#ffcc33'], ['suit', 'pin', '#0b0b0f', '#5a5a64'], ['cuban', 'medallion', '#ffcc33', '#eaf8ff'], ['skeleton', 3], 'g0_7', 'e2_0', 60000],
    ['shark', 'Loan Shark', 'loan', ['kangol', '', '#3a3d44', '#3a3d44'], ['leather', 'plain', '#2b2b30'], ['figaro', 'ring', '#ffcc33', '#ffcc33'], ['octa', 0], 'g8_0', 'e0_0', 30000],
    ['bookie', 'Bookie', 'bookie', ['visor2', '', '#1f7a3a', '#f4f1ea'], ['tee', 'check', '#1f7a3a', '#f4f1ea'], ['rope', 'dice', '#ffcc33', '#ffffff'], ['chrono', 0], 'g9_2', 'e0_1', 25000],
    ['og', 'Big Homie (OG)', 'og', ['bucket', '', '#f4f1ea', '#16161a'], ['track', 'stripe', '#1e3a8a', '#f4f1ea'], ['cuban', 'piece', '#ffcc33', '#eaf8ff'], ['pres', 15], 'g2_1', 'e0_0', 35000],
    ['chop', 'Chop Shop', 'chop', ['trucker', 'patch', '#f06a14', '#16161a'], ['tech', 'plain', '#3a4a5a'], ['tags2', '', '#9ca3af', '#9ca3af'], ['digital', 9], 'g4_0', 'e9_1', 20000],
    ['rapper', 'Rapper', 'rapper', ['fitted', 'gem', '#16161a', '#eaf8ff'], ['hoodie', 'drip', '#16161a', '#ff5fa2'], ['cuban', 'mic', '#ffcc33', '#eaf8ff'], ['icedpres', 3], 'g0_1', 'e2_0', 35000],
    ['bodega', 'Bodega Owner', 'bodega', ['beanie2', '', '#1e3a8a', '#1e3a8a'], ['tee', 'smock', '#f4f1ea', '#1e3a8a'], ['tags2', '', '#9ca3af', '#9ca3af'], ['round', 7], 'g8_0', 'e0_1', 15000],
    ['barber', 'Barber', 'barber', ['snap', '', '#16161a', '#c8102e'], ['tee', 'smock', '#f4f1ea', '#16161a'], ['rope', 'cross', '#c9ced6', '#c9ced6'], ['smart', 1], 'g3_0', 'e0_1', 15000],
    ['promo', 'Promoter', 'promo', ['kangol', '', '#6a1fb0', '#6a1fb0'], ['leather', 'pin', '#16161a', '#ff2bd6'], ['cuban', 'record', '#ffcc33', '#ff2bd6'], ['icedocta', 3], 'g5_5', 'e2_0', 25000],
    ['lawyer', 'Lawyer', 'lawyer', ['fedora', 'stripe', '#0f1d3d', '#c9a227'], ['suit', 'pin', '#0f1d3d', '#c9ced6'], ['figaro', 'lock', '#ffcc33', '#ffcc33'], ['pres', 8], 'g8_1', 'e0_0', 45000],
    ['muscle', 'Enforcer (muscle)', 'enforcer', ['skimask', '', '#16161a', '#16161a'], ['tech', 'plain', '#16161a'], ['tags2', '', '#2a2d33', '#2a2d33'], ['digital', 9], 'g4_0', 'e0_5', 30000],
    ['repo', 'Repo Man', 'repo', ['trucker', '', '#f06a14', '#f4f1ea'], ['tech', 'hivis', '#f06a14', '#e5e4e2'], ['tags2', '', '#9ca3af', '#9ca3af'], ['digital', 9], 'g3_0', 'e0_1', 15000],
    ['roller', 'High Roller', 'roller', ['tophat2', 'gem', '#0b0b0f', '#ffcc33'], ['suit', 'plain', '#0b0b0f'], ['tennis', 'diamond', '#f4f6f8', '#eaf8ff'], ['icedpres', 4], 'g0_1', 'e2_0', 60000],
    ['shark2', 'Card Shark (cheater)', 'cheater', ['fedora', 'patch', '#2b2b30', '#c8102e'], ['suit', 'spades', '#2b2b30', '#c8102e'], ['rope', 'spade', '#c9ced6', '#16161a'], ['chrono', 1], 'g1_3', 'e21_0', 40000]];
  const HUSTLES = {
    pimp: ['🧥 Pimp', 'Hire hoes. They bring you money all day, even when you’re not playing. Tap Collect when it pops up.'],
    dope: ['💊 Dope boy', 'Re-up on packs from the main screen (never at a table). In a game, people walk up: serve them a pack and they pay you.'],
    supplier: ['🧱 Supplier (the plug)', 'You get bricks on a timer. Sell them to the computer cheap for fast money, or break a brick into packs for yourself.'],
    loan: ['🦈 Loan shark', 'People walk up in games asking to borrow. Most pay you back with interest. Some ghost you.'],
    bookie: ['📒 Bookie', 'Every game played at your table pays you a cut (more with real people at the table).'],
    og: ['👑 Big homie / OG', 'Your runners move your packs for you while you’re gone. Collect what they bring back.'],
    chop: ['🔧 Chop shop', 'Outside, when cars are parked around the table, strip one for cash and a free car part.'],
    rapper: ['🎤 Rapper', 'Drop a mixtape once a day. Streams pay you for three days, and sometimes one goes hot.'],
    bodega: ['🏪 Bodega owner', 'Your corner store makes money on its own, and people walk up in games for loosies.'],
    barber: ['💈 Barber', 'People walk up in games for a cut and tip you.'],
    promo: ['🎉 Promoter', 'Throw block parties: every game you host online pays you for each real person at the table.'],
    lawyer: ['⚖️ Lawyer', 'If the cops bust you, you beat the case: you keep your money and your stash (you just pay a small fee).'],
    enforcer: ['💪 Enforcer', 'Stickup kids can’t rob you when you leave dice on a big streak.'],
    repo: ['🪝 Repo man', 'Outside, hoopties roll up: repo them for cash.'],
    roller: ['🎰 High roller', 'Turn on VIP stakes: wins at the table pay more.'],
    cheater: ['🃏 Cheater', 'Wear the full set in a game to cheat: palm chips, load the dice. Your cheat level goes up every time you get away with it. Get caught and you pay.'] };
  // make the set pieces (only the bootleg man sells them); each set also comes iced out for Suspicious Bags (double the hustle)
  const SETP = {}; // set id -> [[cat, id], …]
  function makeSets() {
    if (!AN || !WR) return;
    for (const iced of [0, 1]) for (const S0 of SETS) {
      const [sid, nm, hu, hat, out, ch, wr, gl, er, price] = S0, id = iced ? sid + 'i' : sid, L = BG ? BG.LUXE[(SETS.indexOf(S0) * 3) % BG.LUXE.length] : null, pieces = [];
      const metal = iced && L ? L[1] : ch[2], ice = iced && L ? L[2] : null, sfx = iced ? ' (iced out)' : '', pre = 'st_' + id + '_';
      if (hat[0] !== 'none') { AN.HATS.push([pre + 'h', nm.replace(/\s*\(.*\)/, '') + ' hat' + sfx, 'w:' + hat[0] + ':' + (iced ? 'pavegem' : hat[1]), hat[2], iced ? ice : hat[3], 0, { metal, ice }, 0]); pieces.push(['hat', pre + 'h']); }
      const pat = 'set' + id; WR.addLux(pat, (FAB[out[1]] || FAB.plain)(out[2], out[3] || out[2])); AN.OUTFITS.push([out[0] + '~' + pat, nm.replace(/\s*\(.*\)/, '') + ' fit' + sfx]); pieces.push(['outfit', out[0] + '~' + pat]);
      AN.NECKLACES.push([pre + 'n', nm.replace(/\s*\(.*\)/, '') + ' chain' + sfx, 'w:' + (iced ? 'icedcuban' : ch[0]) + ':' + ch[1], metal, iced ? ice : ch[3], 0, { metal, ice }, 0]); pieces.push(['necklace', pre + 'n']);
      const WRL = WR.WRIST, b = iced ? WR.WR_BUILDS.length - 4 : wr[1]; WRL.push([pre + 'w', nm.replace(/\s*\(.*\)/, '') + ' watch' + sfx, 'w:' + wr[0] + ':' + b, metal, '#0b0b10', 0, { metal, ice }, 0]); pieces.push(['wrist', pre + 'w']);
      pieces.push(['glasses', gl], ['earrings', er]);
      SETP[id] = pieces;
      for (const [c, pid] of pieces.slice(0, 4)) { if (iced) { BL.add(c, pid); if (BG) BG.add(c, pid, 1 + (price >= 40000 ? 1 : 0)); } else BL.add(c, pid, price); }
    }
  }
  try { makeSets(); } catch (e) { console.log('sets', e); }
  // ---------- the owner's developer fit (one of one: gives every hustle, iced out, plus cheating) ----------
  const DEV = 'leather~devfit';
  function makeDev() {
    if (!AN || !WR || !WR.addLegs) return;
    const GOLD = [1, 0.79, 0.24], GOLD2 = [0.8, 0.58, 0.12], PLAT = [0.9, 0.91, 0.93], PLAT2 = [0.78, 0.8, 0.84], JADE = [0, 0.66, 0.42], JADE2 = [0.02, 0.45, 0.3], ICE = [0.93, 0.98, 1], WHT = [0.97, 0.97, 0.98];
    const spark = (X, Y, Z, d) => { const v = Math.sin(X * 1271.3 + Y * 3117.7 + Z * 733.1) * 43758.5453; return v - Math.floor(v) > 1 - d; };
    const fr = v => v - Math.floor(v), quilt = (a, b, n) => fr((a + b) * n) < 0.06 || fr((a - b) * n) < 0.06; // a clean diamond quilt
    const shine = (c, X, Y) => c.map(v => Math.min(1, v * (0.9 + 0.12 * Math.sin(X * 90 + Y * 55))));
    WR.addLux('devfit', (X, Y, Z, arm) => {
      const ax = Math.abs(X);
      if (arm) {
        if (ax > 0.405) return null;                                                     // hands stay bare
        if (ax > 0.372) return spark(X, Y, Z, 0.14) ? ICE : GOLD;                       // gold cuffs, iced
        const zz = Math.abs(Z); if (zz < 0.008) return JADE; if (zz < 0.012) return GOLD; // jade stripe with gold edges down the sleeve
        if (spark(X, Y, Z, 0.02)) return ICE; return quilt(Y, Z, 26) ? GOLD2 : PLAT;
      }
      const front = Z > 0, open = 0.018 + Math.max(0, Y - 0.85) * 0.07;
      if (front && Y > 0.82 && ax < open) return Y > 1.075 ? GOLD2 : shine(GOLD, X, Y); // the gold tee under the open jacket
      if (front && Y > 0.82 && ax < open + 0.004) return GOLD;                           // gold edge
      if (front && Y > 0.9 && ax < open + 0.02) return spark(X, Y, Z, 0.08) ? ICE : JADE; // jade lapels with stones
      if (Y < 0.81) return spark(X, Y, Z, 0.1) ? ICE : GOLD;                             // gold hem
      if (!front && Math.abs(ax - Math.abs(Y - 0.98) * 0.9) < 0.007 && Y > 0.88 && Y < 1.08) return JADE; // jade diamond on the back
      if (spark(X, Y, Z, 0.018)) return ICE; return quilt(X, Y, 26) ? GOLD2 : PLAT;
    });
    WR.addLegs('devfit', { full: true,
      pants: (X, Y, Z) => { if (Y < 0.11) return spark(X, Y, Z, 0.12) ? ICE : GOLD; const zz = Math.abs(Z); if (zz < 0.005) return JADE; if (zz < 0.011) return GOLD; return spark(X, Y, Z, 0.01) ? ICE : PLAT2; },
      shoe: (X, Y, Z) => { if (Y < 0.018) return GOLD; if (Y < 0.024) return GOLD2; const sw = Y - (0.03 + Math.max(-0.04, Math.min(0.06, Z - 0.02)) * 0.45); if (Math.abs(Z) < 0.11 && Math.abs(sw) < 0.006) return GOLD; return spark(X, Y, Z, 0.18) ? ICE : WHT; } });
    AN.OUTFITS.push([DEV, 'Developer fit (one of one)']); if (BL.hide) BL.hide('outfit', DEV);
  }
  const DEV_READY = true; // the owner's custom suit: on (the Admin fit button in the closet puts it on)
  if (DEV_READY) try { makeDev(); } catch (e) { console.log('dev fit', e); }
  const isBoss = () => !!(A && A.isOwner && A.isOwner());
  const devOn = () => isBoss() && (A.state().look || {}).outfit === DEV;
  const setsFor = hu => SETS.filter(s => s[2] === hu).flatMap(s => [s[0], s[0] + 'i']);
  const ownsSet = id => (SETP[id] || []).every(([c, v]) => A.owned(c, v));
  const wearsSet = id => { const L = A.state().look || {}; return (SETP[id] || []).slice(0, 4).every(([c, v]) => L[c] === v); };
  const unlocked = hu => devOn() || setsFor(hu).some(ownsSet), iced = hu => devOn() || setsFor(hu).filter(x => /i$/.test(x)).some(ownsSet);
  const hood = () => !A || A.state().set.hood !== false;
  // ---------- saved hustle state ----------
  const H = () => { const S = A.state(); S.hx = S.hx || { bank: {}, last: now(), heat: 0, packs: 0, hoes: 0, bricks: 0, brickAt: now(), cheat: { xp: 0, sus: 0 }, mix: null, loans: [], vip: false }; return S.hx; };
  const heat = () => hood() && A ? Math.round(H().heat) : 0;
  // passive earnings tick (also catches up on the time you were away, capped)
  function tick() {
    if (!A || !hood()) return; const h = H(), dt = Math.min(12 * 3600e3, now() - (h.last || now())) / 3600e3; h.last = now();
    const add = (k, v) => { if (k !== 'loan') v *= 0.4; if (v > 0) h.bank[k] = Math.round((h.bank[k] || 0) + v); }; // street money is slow: the casino is where you get rich
    if (unlocked('pimp')) add('pimp', h.hoes * (iced('pimp') ? 600 : 300) * dt);
    if (unlocked('bodega')) add('bodega', (iced('bodega') ? 900 : 450) * dt);
    if (unlocked('rapper') && h.mix && now() < h.mix.until) add('rapper', (h.mix.hot ? 2400 : 600) * (iced('rapper') ? 2 : 1) * dt);
    if (unlocked('og') && h.packs > 0) { const sold = Math.min(h.packs, Math.floor(dt * 3 + (h.ogFrac || 0))); h.ogFrac = (dt * 3 + (h.ogFrac || 0)) % 1; if (sold > 0) { h.packs -= sold; add('og', sold * 1300 * (iced('og') ? 1.5 : 1)); } }
    if (unlocked('supplier')) { const per = (iced('supplier') ? 1 : 2) * 3600e3, cap = iced('supplier') ? 10 : 5; while (h.bricks < cap && now() - h.brickAt >= per) { h.bricks++; h.brickAt += per; } if (h.bricks >= cap) h.brickAt = now(); }
    h.loans = (h.loans || []).filter(l => { if (now() < l.due) return true; if (l.ok) add('loan', l.back); else A.toast('🦈 ' + esc(l.who) + ' ghosted on your ' + money(l.amt) + ' loan.', 4000); return false; });
    h.heat = Math.max(0, h.heat - dt * 30); // heat cools off over time (30 an hour)
    h.cheat.sus = Math.max(0, h.cheat.sus - dt * 40);
    if (autoBank()) bankIt(h);
    A.save(); paint();
  }
  // level 5 and up: hustle money goes straight in, no button. Your profile shows what got banked and where it came from
  const autoBank = () => { try { return root.LVL && root.LVL.st().l >= 5; } catch (e) { return false; } };
  function bankIt(h) { const S = A.state(), parts = Object.entries(h.bank).filter(([, v]) => v > 0); if (!parts.length) return; const mul = 1 + (root.LVL ? root.LVL.bonus('u') : 0); let tot = 0; S.hxBanked = S.hxBanked || {};
    for (const [k, v] of parts) { const n = Math.round(v * mul); tot += n; S.hxBanked[k] = (S.hxBanked[k] || 0) + n; } S.hxBankedAt = Date.now(); h.bank = {}; A.addCoins(tot); }
  function banked() { const S = A ? A.state() : {}, B = S.hxBanked || {}; return { on: autoBank(), total: Object.values(B).reduce((a, v) => a + v, 0), parts: Object.entries(B).sort((a, b) => b[1] - a[1]).map(([k, v]) => [HUSTLES[k] ? HUSTLES[k][0] : k, v]), at: S.hxBankedAt || 0 }; }
  // ---------- the Collect button (pops up anywhere) ----------
  function paint() {
    let b = $('hxCollect'); const h = A ? H() : null, tot = h ? Object.values(h.bank).reduce((a, v) => a + v, 0) : 0;
    if (!A || !hood() || tot < 50 || autoBank()) { if (b) b.remove(); paintHub(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'hxCollect'; b.className = 'btn green'; b.style.cssText = 'position:fixed;left:50%;top:calc(max(12px,env(safe-area-inset-top)) + 58px);margin-left:-90px;z-index:40;padding:10px 16px;font-weight:900;box-shadow:0 0 18px rgba(34,197,94,.7);animation:hxPulse 1.2s infinite'; b.onclick = collect; document.body.appendChild(b);
      const st = document.createElement('style'); st.textContent = '@keyframes hxPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}'; document.head.appendChild(st); }
    b.textContent = '💰 Collect ' + money(tot); paintHub();
  }
  // only out on the main menu: never on top of the bus stop, the games or the walk-around spots
  setInterval(() => { const b = $('hxCollect'); if (!b || !A) return; const busy = (A.inGame && A.inGame()) || !!document.querySelector('#ctUI,#thUI,#wkUI,#hiUI,#pfUI,#blkUI') || !(document.getElementById('home') && document.getElementById('home').offsetParent); b.style.display = busy ? 'none' : ''; }, 500);
  function collect() {
    const h = H(), parts = Object.entries(h.bank).filter(([, v]) => v > 0), tot0 = parts.reduce((a, [, v]) => a + v, 0); if (!tot0) return; const tot = Math.round(tot0 * (1 + (root.LVL ? root.LVL.bonus('u') : 0)));
    h.bank = {}; A.addCoins(tot); try { if (root.LVL) root.LVL.xp(5); } catch (e) {} A.sfx('coin'); A.toast('💰 Collected ' + money(tot) + ' (' + parts.map(([k, v]) => (HUSTLES[k] ? HUSTLES[k][0].split(' ')[0] : k) + ' ' + money(v)).join(', ') + ')', 4500);
    suspicious(tot > 25000 ? 10 : tot > 8000 ? 4 : 1, tot); paint();
  }
  // ---------- heat, cops and busts ----------
  function suspicious(amt, cash) {
    if (!hood()) return; const h = H(); h.heat = Math.min(100, h.heat + amt); A.save();
    if (Math.random() < h.heat / 90) copsRoll(); // the hotter you are, the more the cops roll by
    if (Math.random() < Math.max(0, h.heat - 25) / 450) bust();
  }
  let copT = 0;
  function copsRoll() { if (now() - copT < 15000) return; copT = now(); if (A.copsHere) { const r = A.copsHere(); if (r) { try { siren(); } catch (e) {} if (r === 'inside') A.toast('🚨 Cops rolling past outside…', 2500); return; } } const c = document.createElement('div'); c.style.cssText = 'position:fixed;bottom:calc(env(safe-area-inset-bottom) + 90px);left:-180px;z-index:45;font-size:58px;transition:left 5s linear;pointer-events:none;filter:drop-shadow(0 0 10px rgba(255,0,0,.8))'; c.innerHTML = '🚓<span style="font-size:22px;vertical-align:top">🚨</span>'; document.body.appendChild(c); requestAnimationFrame(() => c.style.left = (innerWidth + 60) + 'px'); setTimeout(() => c.remove(), 5400); try { siren(); } catch (e) {} }
  function siren() { const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; const a = siren.ac || (siren.ac = new AC()), o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; g.gain.value = 0.02; o.connect(g); g.connect(a.destination); const t = a.currentTime; for (let i = 0; i < 5; i++) { o.frequency.setValueAtTime(700, t + i * 0.6); o.frequency.linearRampToValueAtTime(1300, t + i * 0.6 + 0.3); o.frequency.linearRampToValueAtTime(700, t + i * 0.6 + 0.6); } g.gain.setValueAtTime(0.02, t + 2.6); g.gain.linearRampToValueAtTime(0, t + 3); o.start(t); o.stop(t + 3.1); }
  function bust() {
    const h = H(), S = A.state(); copsRoll();
    if (unlocked('lawyer')) { const fee = Math.min(20000, Math.round(S.coins * 0.02)); A.addCoins(-fee); h.heat = Math.max(0, h.heat - 40); A.save(); A.dialog('<h3>🚔 The cops ran up on you…</h3><p>…but your lawyer beat the case. You kept everything. Lawyer fee: ' + money(fee) + '.</p>'); return; }
    const fine = Math.round(Math.min(250000, Math.round(S.coins * 0.2)) * (1 - (root.LVL ? root.LVL.bonus('s') : 0))), lost = h.packs + h.bricks; A.addCoins(-fine); h.packs = 0; h.bricks = 0; h.heat = 10; A.save(); A.sfx('lose');
    if (root.JAIL && hood()) setTimeout(() => root.JAIL.lock('caught dirty on the street', 8, Math.max(2000, fine)), 2500); // locked up for a little while too
    A.dialog('<h3>🚔 BUSTED</h3><p>The cops caught you dirty. They took ' + money(fine) + (lost ? ' and your whole stash (' + lost + ' packs & bricks)' : '') + '.</p><p class="sub">Get the full Lawyer set from the bootleg man and you beat the case next time.</p>');
  }
  // ---------- robbery: only when you leave dice on a big winning streak ----------
  const DICE = ['ceelo', 'craps', 'sicbo'];
  function onCashOut(game, net) {
    if (!hood() || !DICE.includes(game) || net < 15000) return 0;
    if (Math.random() > Math.min(0.45, 0.15 + net / 200000)) return 0;
    if (unlocked('enforcer')) { setTimeout(() => A.dialog('<h3>🔫 A stickup kid ran up on you…</h3><p>…and your muscle handled it. He ran off with nothing.</p>'), 600); return 0; }
    const took = Math.round(net * 0.4); setTimeout(() => { A.addCoins(-took); A.sfx('lose'); A.dialog('<h3>🔫 You got robbed</h3><p>You were hot on the dice and a stickup kid ran up on you on the way out. He took ' + money(took) + '.' + ((A.state().trunk || 0) > 0 ? ' The ' + money(A.state().trunk) + ' in your trunk is safe.' : '') + '</p><p class="sub">Stash money in your car’s trunk (💼 menu, outside tables) before you get up, or get the full Enforcer set from the bootleg man.</p>'); }, 600); return took;
  }
  // ---------- walk-ups during a game ----------
  let walkT = 0;
  function gameTick() {
    if (!A || !hood() || !A.inGame() || $('hxWalk')) return; if (now() < walkT) return; walkT = now() + rnd(35000, 80000);
    const h = H(), opts = [];
    if (unlocked('dope') && h.packs > 0) opts.push('dope', 'dope');
    if (unlocked('loan')) opts.push('loan'); if (unlocked('barber')) opts.push('barber'); if (unlocked('bodega')) opts.push('bodega');
    if (unlocked('chop') && A.outside()) opts.push('chop'); if (unlocked('repo') && A.outside()) opts.push('repo');
    if (!opts.length) return; walkUp(opts[Math.floor(Math.random() * opts.length)]);
  }
  const PEOPLE = ['Lil Mike', 'Tasha', 'Big Rob', 'Keisha', 'Dre', 'Unc', 'Shorty', 'Pooh', 'Nae Nae', 'Cuzzo', 'Boobie', 'Black'], FACES = ['🧔🏾', '👩🏾', '👨🏿', '🧑🏾‍🦱', '👱🏾‍♀️', '👴🏿', '🧑🏿', '👩🏿‍🦱'];
  function walkUp(kind) {
    const h = H(), who = PEOPLE[Math.floor(Math.random() * PEOPLE.length)], face = FACES[Math.floor(Math.random() * FACES.length)], ic = (k) => (iced(k) ? 1.5 : 1) * (k === 'loan' ? 1 : 0.4);
    const T = { dope: [who + ': “Ay, you got that? I got ' + money(1500 * ic('dope')) + '.”', [['🤝 Serve', () => { h.packs--; A.addCoins(Math.round(1500 * ic('dope'))); A.sfx('coin'); suspicious(6); }]]],
      loan: [who + ': “Lemme borrow ' + money(5000) + ', I’ll give you ' + money(7500 * ic('loan')) + ' back.”', [['💵 Lend it', () => { if (A.state().coins < 5000) { A.toast('You don’t have it to lend.'); return; } A.addCoins(-5000); h.loans.push({ who, amt: 5000, back: Math.round(7500 * ic('loan')), due: now() + rnd(6, 14) * 60000, ok: Math.random() < 0.8 }); suspicious(3); A.toast('🦈 You lent ' + who + ' ' + money(5000) + '. Collect when they pay.'); }]]],
      barber: [who + ': “You cutting today? Line me up.”', [['💈 Cut', () => { const tip = Math.round(rnd(800, 2500) * ic('barber')); A.addCoins(tip); A.sfx('coin'); A.toast('💈 Fresh. ' + who + ' tipped you ' + money(tip) + '.'); }]]],
      bodega: [who + ': “Lemme get two loosies and a juice.”', [['🏪 Sell', () => { const p = Math.round(rnd(300, 900) * ic('bodega')); A.addCoins(p); A.sfx('coin'); }]]],
      chop: ['A car out here been sitting all night…', [['🔧 Strip it', () => { const p = Math.round(rnd(3000, 8000) * ic('chop')); A.addCoins(p); const part = A.freePart && A.freePart(); A.sfx('coin'); A.toast('🔧 You got ' + money(p) + (part ? ' and ' + esc(part) : '') + '.', 4000); suspicious(8); }]]],
      pimp: [who + ' slides you an envelope: “Here go your cut. Business been good.”', [['💸 Take it', () => { const p = Math.round(rnd(2000, 6000) * ic('pimp')); A.addCoins(p); A.sfx('coin'); A.toast('💸 ' + money(p) + '. Business is business.'); suspicious(5); }]]],
      supplier: ['Your runner walks up: “Re-up came in. You want the packs?”', [['📦 Take 3 packs', () => { h.packs = (h.packs || 0) + 3; A.sfx('coin'); A.toast('📦 +3 packs.'); suspicious(6); }]]],
      og: [who + ': “Big homie! Let me holler at you real quick.” They hand you some respect money.', [['🤝 Dap ’em up', () => { const p = Math.round(rnd(800, 2500) * ic('og')); A.addCoins(p); A.sfx('coin'); }]]],
      rapper: [who + ': “Yo, you that rapper? Sign my shirt! Here, take this for a pic.”', [['✍️ Sign it', () => { const p = Math.round(rnd(500, 3000) * ic('rapper')); A.addCoins(p); A.sfx('coin'); A.toast('📸 ' + money(p) + ' for a pic.'); }]]],
      promo: [who + ': “You throwing the party this weekend? Put me on the list.”', [['🎟️ Sell a ticket', () => { const p = Math.round(rnd(1000, 3000) * ic('promo')); A.addCoins(p); A.sfx('coin'); }]]],
      lawyer: [who + ': “I got a court date. You take my case?”', [['⚖️ Take the retainer', () => { const p = Math.round(rnd(3000, 9000) * ic('lawyer')); A.addCoins(p); A.sfx('coin'); }]]],
      bookie: [who + ': “Put me down for the game tonight. ' + money(2000) + ' on the home team.”', [['📒 Book it', () => { const p = Math.round(rnd(600, 2600) * ic('bookie')); A.addCoins(p); A.sfx('coin'); A.toast('📒 You kept the vig: ' + money(p) + '.'); }]]],
      enforcer: [who + ': “Somebody owe my boss money. He said you the one to collect.”', [['💪 Go collect', () => { const p = Math.round(rnd(2500, 7000) * ic('enforcer')); A.addCoins(p); A.sfx('coin'); suspicious(7); }]]],
      repo: ['A hooptie behind on payments just pulled up…', [['🪝 Repo it', () => { const p = Math.round(rnd(4000, 10000) * ic('repo')); A.addCoins(p); A.sfx('coin'); A.toast('🪝 Repo’d. ' + money(p) + '.'); }]]] }[kind];
    if (!T) return; const d = document.createElement('div'); d.id = 'hxWalk';
    d.style.cssText = 'position:fixed;right:-320px;top:30%;z-index:46;width:min(300px,80vw);background:rgba(12,8,22,.94);border:1px solid rgba(255,211,90,.55);border-radius:16px;padding:10px 12px;color:#fff;font:600 14px system-ui;transition:right .5s;box-shadow:0 8px 30px rgba(0,0,0,.6)';
    d.innerHTML = '<div style="display:flex;gap:10px;align-items:center"><span style="font-size:40px">' + face + '</span><span>' + esc(T[0]) + '</span></div><div style="display:flex;gap:8px;margin-top:8px">' + T[1].map((b, i) => '<button class="btn green" data-w="' + i + '" style="padding:6px 12px">' + b[0] + '</button>').join('') + '<button class="btn ghost" data-w="x" style="padding:6px 12px">Nah</button></div>';
    document.body.appendChild(d); requestAnimationFrame(() => d.style.right = '12px');
    const go = () => { d.style.right = '-340px'; setTimeout(() => d.remove(), 600); };
    d.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { if (b.dataset.w !== 'x') T[1][+b.dataset.w][1](); A.save(); paint(); go(); });
    setTimeout(go, 14000); // they walk up and walk away
  }
  // ---------- cheating (wear the full Card Shark set) ----------
  const cheatLvl = () => 1 + Math.floor(Math.sqrt((H().cheat.xp || 0) / 3));
  const cheating = () => hood() && A.inGame() && (devOn() || wearsSet('shark2') || wearsSet('shark2i'));
  let loaded = 0;
  function cheat(kind) {
    const h = H(), lv = cheatLvl(), c = h.cheat; if (!cheating()) return;
    const catchP = Math.max(0.04, 0.32 - lv * 0.03 + c.sus / 250) * (devOn() ? 0.5 : wearsSet('shark2i') ? 0.7 : 1);
    c.sus = Math.min(100, c.sus + 18); if (A.net().on) A.send('hx.cheat|' + A.net().seat + '|' + (now() + Math.max(2500, 6000 - lv * 400)));
    if (Math.random() < catchP) { caught('The table caught you cheating'); return; }
    c.xp++; if (kind === 'palm') { const g = Math.round(rnd(800, 2500) * (1 + lv * 0.25)); A.addCoins(g); A.sfx('coin'); A.toast('🃏 Palmed ' + money(g) + ' off the table. Smooth. (Cheat level ' + cheatLvl() + ')', 3500); }
    if (kind === 'dice') { loaded = 2; A.toast('🎲 Dice loaded for your next 2 rolls. (Cheat level ' + cheatLvl() + ')', 3500); }
    A.save(); paintCheat();
  }
  function caught(why) { const h = H(), fine = Math.min(50000, Math.round(A.state().coins * 0.08) + 2000); A.addCoins(-fine); h.cheat.xp = Math.max(0, h.cheat.xp - 3); h.cheat.sus = 100; A.save(); A.sfx('lose'); A.dialog('<h3>🚨 CAUGHT CHEATING</h3><p>' + esc(why) + '. You got slapped and paid ' + money(fine) + '. Your cheat level dropped.</p>'); paintCheat(); }
  function paintCheat() {
    let b = $('hxCheat'); if (!cheating()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'hxCheat'; b.className = 'btn'; b.style.cssText = 'position:fixed;left:14px;top:40%;z-index:40;padding:8px 12px;font-weight:900;background:#2b0a14;border:1px solid #c8102e'; b.onclick = cheatMenu; document.body.appendChild(b); }
    const c = H().cheat; b.innerHTML = '🃏 Cheat<br><small style="font-weight:600">Lv ' + cheatLvl() + ' · heat ' + Math.round(c.sus) + '%</small>';
  }
  function cheatMenu() { const dice = DICE.includes(A.state().game); A.dialog('<h3>🃏 Cheat (level ' + cheatLvl() + ')</h3><p class="sub">The more you get away with it, the better you get. The cheat meter is how much the table is watching you (' + Math.round(H().cheat.sus) + '%). Real people at the table see you acting shifty for a few seconds and can call you out.</p>', [['💰 Palm some chips', 'btn green', () => cheat('palm')]].concat(dice ? [['🎲 Load the dice', 'btn', () => cheat('dice')]] : []).concat([['Not now', 'btn ghost']])); }
  // online: everybody else sees the tell and can call it
  const TELL = {};
  function onMsg(seat, body, mine) {
    const [op, a1, a2] = body.split('|');
    if (op === 'cheat' && !mine) { TELL[a1] = +a2; showTell(+a1, +a2); }
    if (op === 'call') { const tgt = +a1; if (tgt === A.net().seat && TELL.me && now() < TELL.me + 1500) { TELL.me = 0; caught('Somebody at the table called you out'); } }
    if (op === 'cheat' && mine) TELL.me = +a2;
  }
  function showTell(seat, until) {
    const l = A.local(seat); if (l == null || l === 0) return; const [x, y] = A.seatXY(l); const b = document.createElement('button');
    b.style.cssText = 'position:fixed;z-index:47;left:' + (x - 60) + 'px;top:' + (y - 120) + 'px;width:120px;padding:6px;border-radius:14px;border:2px solid #c8102e;background:rgba(43,10,20,.92);color:#fff;font:800 13px system-ui;animation:hxPulse .5s infinite';
    b.innerHTML = '👀 acting shifty…<br>🚨 CALL CHEAT'; b.onclick = () => { b.remove(); if (now() < until) { A.send('hx.call|' + seat + '|' + A.net().seat); A.toast('🚨 You called them out. They pay.', 3000); A.addCoins(1000); } else { A.toast('Too late. Pay attention.'); } };
    document.body.appendChild(b); setTimeout(() => b.remove(), Math.max(500, until - now()));
  }
  // ---------- the bootleg man ----------
  let bmT = 0;
  function bootlegMaybe() {
    if (!A || A.mode() !== 'home' || $('bootMan') || $('dlg').classList.contains('on')) return; if (now() < bmT) return;
    bmT = now() + rnd(60000, 240000); if (Math.random() > 0.55) return; // he doesn't come by every time
    showBootleg();
  }
  function showBootleg() { if ($('bootMan')) return; if (A.bootleg3d && A.bootleg3d(() => shop())) return;
    const m = document.createElement('div'); m.id = 'bootMan';
    m.style.cssText = 'position:fixed;bottom:calc(env(safe-area-inset-bottom) + 70px);left:-140px;z-index:35;width:110px;height:170px;cursor:pointer;transition:left 7s linear';
    m.innerHTML = '<svg viewBox="0 0 110 170" width="110" height="170"><ellipse cx="55" cy="165" rx="34" ry="5" fill="rgba(0,0,0,.35)"/><g class="bmBob"><rect x="38" y="118" width="12" height="44" rx="5" fill="#1f2937"/><rect x="60" y="118" width="12" height="44" rx="5" fill="#1f2937"/><rect x="34" y="158" width="18" height="8" rx="3" fill="#f4f4f2"/><rect x="58" y="158" width="18" height="8" rx="3" fill="#f4f4f2"/>' +
      '<path d="M28 60 Q55 50 82 60 L90 128 Q55 136 20 128 Z" fill="#5b4a35" stroke="#2a2016" stroke-width="2"/><path d="M48 60 L55 128 L62 60 Z" fill="#c8102e"/><g fill="#ffcc33"><circle cx="34" cy="82" r="4"/><circle cx="34" cy="96" r="4"/><circle cx="76" cy="82" r="4"/><circle cx="76" cy="96" r="4"/><rect x="28" y="104" width="12" height="5" rx="2"/><rect x="70" y="104" width="12" height="5" rx="2"/></g>' +
      '<circle cx="55" cy="40" r="17" fill="#6b4226"/><rect x="36" y="20" width="38" height="9" rx="3" fill="#16161a"/><rect x="42" y="10" width="26" height="14" rx="3" fill="#16161a"/><rect x="40" y="36" width="30" height="7" rx="3" fill="#0b0b10"/><path d="M48 50 Q55 54 62 50" stroke="#2a1a10" stroke-width="2" fill="none"/>' +
      '<rect x="82" y="96" width="26" height="30" rx="6" fill="#23262d" stroke="#0d0e11" stroke-width="2"/><path d="M86 96 q9 -10 18 0" stroke="#2b2b2b" stroke-width="3" fill="none"/></g></svg>' +
      '<div style="position:absolute;top:-34px;left:-20px;width:160px;text-align:center;background:#fff;color:#111;font:800 12px system-ui;border-radius:12px;padding:4px 6px">Psst… deals! Tap me</div>';
    document.body.appendChild(m); const st = document.createElement('style'); st.textContent = '@keyframes bmBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}.bmBob{animation:bmBob .45s infinite}'; document.head.appendChild(st);
    requestAnimationFrame(() => m.style.left = (innerWidth * 0.42) + 'px');
    let gone = false; const leave = () => { if (gone) return; gone = true; m.style.transition = 'left 6s linear'; m.style.left = (innerWidth + 160) + 'px'; setTimeout(() => m.remove(), 6200); };
    setTimeout(() => { if (!gone) setTimeout(leave, 9000); }, 7000); // walks in, stands around a bit, walks off
    m.onclick = () => { A.sfx('click'); shop(); setTimeout(leave, 400); };
  }
  // what he's carrying today: deals from every category, plus his own exclusives and his closet of full sets
  function deals() {
    const S = A.state(), day = new Date().toDateString(); if (S.bmDeals && S.bmDeals.day === day) return S.bmDeals.list;
    const cats = A.catalog(), list = [];
    for (let i = 0; i < 14; i++) { const c = cats[Math.floor(Math.random() * cats.length)], it = c[2][Math.floor(Math.random() * c[2].length)]; if (!it || (BL.isSecret && BL.isSecret(c[0], it[0])) || (root.EXCLUSIVE && EXCLUSIVE.is(c[0], it[0]))) continue; const p = A.price(c[0], it[0]); if (!p || A.owned(c[0], it[0]) || list.some(x => x.cat === c[0] && x.id === it[0])) continue; list.push({ cat: c[0], id: it[0], name: it[1], cname: c[1], p, off: p < 0 ? 0 : Math.round(rnd(35, 65)) }); }
    S.bmDeals = { day, list }; A.save(); return list;
  }
  function shop(tab) {
    tab = tab || 'deals'; const tabs = [['deals', '🔥 Deals'], ['sets', '🧥 Full sets'], ['his', '📦 Only from me']];
    let body = '';
    if (tab === 'deals') body = deals().map((d, i) => '<div class="hxRow"><span><b>' + esc(d.name) + '</b><small>' + esc(d.cname) + (d.off ? ' · <s>' + money(d.p) + '</s> ' + d.off + '% off' : '') + '</small></span><button class="btn green" data-bd="' + i + '">' + (d.p < 0 ? A.costHtml(d.p, 1) : A.costHtml(Math.round(d.p * (100 - d.off) / 100), 1)) + '</button></div>').join('');
    if (tab === 'sets') body = SETS.flatMap(S0 => [S0[0], S0[0] + 'i']).map(id => { const S0 = SETS.find(s => s[0] === id.replace(/i$/, '')), ic = /i$/.test(id), own = ownsSet(id), pcs = SETP[id] || [], left = pcs.filter(([c, v]) => !A.owned(c, v)), co = left.reduce((a, [c, v]) => a + Math.max(0, A.price(c, v)), 0), bg = left.reduce((a, [c, v]) => a + Math.max(0, -A.price(c, v)), 0), costH = (co ? A.costHtml(co, 1) : '') + (bg ? ' ' + A.costHtml(-bg, 1) : '');
      return '<div class="hxRow"><span><b>' + esc(S0[1]) + (ic ? ' · iced out' : '') + '</b><small>' + esc(HUSTLES[S0[2]][0]) + ' · ' + (own ? '✅ You own the full set' : (pcs.length - left.length) + '/' + pcs.length + ' pieces') + (ic ? ' · double the hustle' : '') + '</small></span><span style="display:flex;gap:4px"><button class="btn ghost" data-st="' + id + '">👀</button>' + (own ? '<button class="btn" data-sw="' + id + '">Wear</button>' : '<button class="btn green" data-sb="' + id + '">' + costH + '</button>') + '</span></div>'; }).join('');
    if (tab === 'his') body = '<p class="sub">Stuff you can’t get anywhere else. Pick what you want to see; once you own it, it shows in your closet, garage or table like everything else.</p>' + A.catalog().filter(c => BL.list[c[0]]).map(c => '<button class="btn ghost" data-hc="' + c[0] + '" style="margin:3px;padding:6px 10px">' + esc(c[1]) + '</button>').join('');
    A.dialog('<h3>🧥 The bootleg man</h3><p class="sub">“Everything fell off the truck. Cash only. No refunds.”</p><div style="display:flex;gap:6px;margin-bottom:6px">' + tabs.map(t => '<button class="tab' + (t[0] === tab ? ' on' : '') + '" data-bt="' + t[0] + '" style="padding:6px 10px;font-size:13px">' + t[1] + '</button>').join('') + '</div><div style="max-height:48vh;overflow:auto;text-align:left">' + body + '</div>', [['Close', 'btn ghost']]);
    const q = s => document.querySelectorAll('#dlgBox ' + s);
    q('[data-bt]').forEach(b => b.onclick = () => { A.close(); setTimeout(() => shop(b.dataset.bt), 30); });
    q('[data-bd]').forEach(b => b.onclick = () => { const d = deals()[+b.dataset.bd]; A.close(); A.buyAt(d.cat, d.id, d.name, d.p < 0 ? d.p : Math.round(d.p * (100 - d.off) / 100), () => setTimeout(() => shop('deals'), 80)); });
    q('[data-hc]').forEach(b => b.onclick = () => { A.close(); setTimeout(() => hisList(b.dataset.hc), 30); });
    q('[data-st]').forEach(b => b.onclick = () => { A.close(); tryOn(b.dataset.st); });
    q('[data-sw]').forEach(b => b.onclick = () => { A.close(); wear(b.dataset.st || b.dataset.sw); A.toast('🧥 Wearing it. ' + esc(HUSTLES[SETS.find(s => s[0] === b.dataset.sw.replace(/i$/, ''))[2]][0]) + ' is unlocked.'); });
    q('[data-sb]').forEach(b => b.onclick = () => { A.close(); buySet(b.dataset.sb); });
  }
  function hisList(cat) {
    const c = A.catalog().find(x => x[0] === cat); if (!c) return; const L = c[2].filter(it => BL.is(cat, it[0]) && !(BL.isSecret && BL.isSecret(cat, it[0])) && !(root.EXCLUSIVE && EXCLUSIVE.is(cat, it[0])));
    A.dialog('<h3>📦 ' + esc(c[1]) + '</h3><div style="max-height:52vh;overflow:auto;text-align:left">' + L.map((it, i) => '<div class="hxRow"><span><b>' + esc(it[1]) + '</b></span>' + (A.owned(cat, it[0]) ? '<b>✅</b>' : '<button class="btn green" data-hi="' + i + '">' + A.costHtml(A.price(cat, it[0]), 1) + '</button>') + '</div>').join('') + '</div>', [['‹ Back', 'btn ghost', () => setTimeout(() => shop('his'), 30)]]);
    document.querySelectorAll('#dlgBox [data-hi]').forEach(b => b.onclick = () => { const it = L[+b.dataset.hi]; A.close(); A.buy(cat, it[0], it[1], () => setTimeout(() => hisList(cat), 80)); });
  }
  function wear(id) { const S = A.state(), S0 = SETS.find(s => s[0] === id.replace(/i$/, '')); for (const [c, v] of SETP[id] || []) if (A.owned(c, v)) S.look[c] = v; if (S0) { S.look.color = 0; S.look.color2 = 5; } if (AN.fixLook) AN.fixLook(S.look); A.save(); A.rebuild(); }
  function tryOn(id) { const S = A.state(), snap = JSON.stringify(S.look); for (const [c, v] of SETP[id] || []) S.look[c] = v; A.rebuild(); const S0 = SETS.find(s => s[0] === id.replace(/i$/, ''));
    A.dialog('<h3>👀 ' + esc(S0[1]) + (/i$/.test(id) ? ' · iced out' : '') + '</h3><p>' + esc(HUSTLES[S0[2]][1]) + '</p>', [['Take it off', 'btn ghost', () => { S.look = JSON.parse(snap); A.rebuild(); setTimeout(() => shop('sets'), 60); }], ['Buy the set', 'btn green', () => { S.look = JSON.parse(snap); A.rebuild(); buySet(id); }]]); }
  function buySet(id) {
    const left = (SETP[id] || []).filter(([c, v]) => !A.owned(c, v)); if (!left.length) return;
    const coins = left.reduce((a, [c, v]) => a + Math.max(0, A.price(c, v)), 0), bags = left.reduce((a, [c, v]) => a + Math.max(0, -A.price(c, v)), 0), S = A.state(); S.bags = S.bags || 0;
    if (S.coins < coins || S.bags < bags) { A.dialog('<h3>Not enough</h3><p>The rest of this set costs ' + (coins ? A.costHtml(coins, 1) : '') + (bags ? ' ' + A.costHtml(-bags, 1) : '') + '.</p>', bags ? [['Get bags', 'btn green', () => setTimeout(() => root.PAY && PAY.bagShop(), 60)], ['OK', 'btn ghost']] : [['OK', 'btn']]); return; }
    A.dialog('<h3>Buy the whole set?</h3><p>' + left.length + ' pieces for ' + (coins ? A.costHtml(coins, 1) : '') + (bags ? ' ' + A.costHtml(-bags, 1) : '') + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => { S.coins -= coins; S.bags -= bags; for (const [c, v] of left) S.own[c + ':' + v] = 1; A.save(); A.sfx('win'); A.paintCoins(); wear(id); const S0 = SETS.find(s => s[0] === id.replace(/i$/, '')); A.dialog('<h3>🔓 ' + esc(HUSTLES[S0[2]][0]) + ' unlocked</h3><p>' + esc(HUSTLES[S0[2]][1]) + '</p><p class="sub">Open 💼 My hustles on the main screen.</p>'); paint(); }]]);
  }
  // the hustle buttons (used by My hustles and the in-game quick menu)
  function doAct(k) { const h = H(), S2 = A.state();
      if (k === 'hire') { const cap = iced('pimp') ? 16 : 8; if (h.hoes >= cap) A.toast('You got ' + cap + ' working. That’s the max.'); else if (S2.coins < 10000) A.toast('Not enough money.'); else { A.addCoins(-10000); h.hoes++; suspicious(4); A.toast('🧥 Hired one. ' + h.hoes + ' working now.'); } }
      if (k === 'reup') { if (A.inGame()) A.toast('You can’t re-up at a table.'); else if (S2.coins < 8000) A.toast('Not enough money.'); else { A.addCoins(-8000); h.packs += 10; suspicious(7); A.toast('💊 Re-upped: ' + h.packs + ' packs on you.'); } }
      if (k === 'brick') { if (h.bricks < 1) A.toast('No bricks right now. They come in on the timer.'); else { h.bricks--; A.addCoins(Math.round(10000 * (iced('supplier') ? 1.4 : 1))); suspicious(12); A.toast('🧱 Sold a brick to the computer (cheap, but fast).'); } }
      if (k === 'break') { if (h.bricks < 1) A.toast('No bricks right now.'); else { h.bricks--; h.packs += 20; suspicious(5); A.toast('🧱 Broke it down: ' + h.packs + ' packs on you.'); } }
      if (k === 'mix') { if (S2.coins < 5000) A.toast('Not enough money.'); else { A.addCoins(-5000); h.mix = { until: now() + 3 * 86400e3, hot: Math.random() < 0.2 }; A.toast(h.mix.hot ? '🔥 Your tape went HOT!' : '🎤 Tape’s out. Streams pay for three days.'); } }
      if (k === 'vip') { h.vip = !h.vip; }
      A.save(); paint(); }
  // ---------- My hustles (main screen) ----------
  function hub() {
    const h = H(), on = Object.keys(HUSTLES).filter(unlocked), S = A.state();
    const row = (k, inner) => '<div class="hxRow"><span><b>' + HUSTLES[k][0] + (iced(k) ? ' 💎' : '') + '</b><small>' + inner + '</small></span><span style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end">' + (ACT[k] ? ACT[k]() : '') + '</span></div>';
    const ACT = {
      pimp: () => '<button class="btn green" data-hx="hire">Hire (' + money(10000) + ')</button>',
      dope: () => A.inGame() ? '<small>Re-up from the main screen</small>' : '<button class="btn green" data-hx="reup">Re-up 10 (' + money(8000) + ')</button>',
      supplier: () => '<button class="btn" data-hx="brick">Sell a brick (' + money(25000) + ')</button>' + (unlocked('dope') ? '<button class="btn ghost" data-hx="break">Break into 20 packs</button>' : ''),
      rapper: () => h.mix && now() < h.mix.until ? '' : '<button class="btn green" data-hx="mix">Drop a tape (' + money(5000) + ')</button>',
      roller: () => '<button class="btn" data-hx="vip">VIP stakes: ' + (h.vip ? 'ON' : 'off') + '</button>' };
    const inner = { pimp: h.hoes + ' working · ' + money(h.hoes * (iced('pimp') ? 600 : 300)) + '/hr', dope: h.packs + ' packs on you', supplier: h.bricks + ' bricks (' + (iced('supplier') ? 10 : 5) + ' max, one every ' + (iced('supplier') ? '1' : '2') + ' hr)', loan: (h.loans || []).length + ' loans out', og: 'Runners move ~3 packs an hour for you', rapper: h.mix && now() < h.mix.until ? (h.mix.hot ? '🔥 Your tape is HOT' : 'Your tape is streaming') : 'No tape out', bodega: 'Making money on its own', lawyer: 'You beat busts', enforcer: 'Nobody can rob you', cheater: 'Wear the full set in a game · level ' + cheatLvl(), roller: 'Wins pay more with VIP on' };
    A.dialog('<h3>💼 My hustles</h3><p class="sub">🌡️ Heat: <b>' + heat() + '%</b> · the hotter you are, the more the cops roll by and the bigger the chance you get busted. It cools off over time.</p><div style="max-height:46vh;overflow:auto;text-align:left">' + (on.length ? on.map(k => row(k, inner[k] || HUSTLES[k][1])).join('') : '<p>No hustles yet. Catch the bootleg man on the main screen and get a full set: each one unlocks a hustle. Tap ❓ for the full rundown.</p>') + '</div>', ((A.state().trunk || 0) > 0 ? [['🚗 Trunk: take out ' + money(A.state().trunk), 'btn', () => { const S = A.state(); A.addCoins(S.trunk); A.toast('🚗 Took ' + money(S.trunk) + ' out of the trunk.'); S.trunk = 0; A.save(); }]] : []).concat(DEV_READY && isBoss() ? [[devOn() ? '👑 Dev fit is on' : '👑 Wear my dev fit', 'btn green', () => { if (!devOn()) { A.state().look.outfit = DEV; A.save(); A.rebuild(); A.toast('👑 Developer fit on. Everything’s unlocked and iced out.', 3500); } }]] : []).concat([['🧥 Bootleg man’s sets', 'btn', () => setTimeout(() => shop('sets'), 40)], ['Close', 'btn ghost']]));
    const q = s => document.querySelectorAll('#dlgBox ' + s);
    q('[data-hx]').forEach(b => b.onclick = () => { A.close(); doAct(b.dataset.hx); setTimeout(hub, 300); });
  }
  // ---------- the main-menu spot: switch, ❓, My hustles ----------
  function paintHub() {
    const home = $('home'); if (!home || !A) return; let w = $('hxHub');
    if (!w) { w = document.createElement('div'); w.id = 'hxHub'; w.style.cssText = 'margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:nowrap'; const lg = home.querySelector('.logo'); (lg || home).appendChild(w); }
    const on = hood();
    w.innerHTML = '<label style="display:flex;align-items:center;gap:6px;background:rgba(0,0,0,.55);border:1px solid rgba(255,211,90,.45);border-radius:18px;padding:4px 9px;font:800 12px system-ui;color:#ffe08a;cursor:pointer;white-space:nowrap"><input type="checkbox" id="hxSw"' + (on ? ' checked' : '') + ' style="width:16px;height:16px;margin:0"> All the way hood</label>' +
      '<button class="iconBtn" id="hxInfo" aria-label="What’s all this" style="width:32px;height:32px;font-size:15px">❓</button>' + (on ? '<button class="iconBtn" id="hxHubBtn" aria-label="My hustles" style="width:32px;height:32px;font-size:15px">💼</button>' : '') + '<button class="iconBtn" id="hxSlots" aria-label="Outfit slots" style="width:32px;height:32px;font-size:15px">👕</button>';
    $('hxSlots').onclick = () => { A.sfx('click'); slots(); }; if ($('hxVer')) $('hxVer').textContent = A.version ? A.version() : ''; if ($('hxUpdTop')) $('hxUpdTop').onclick = () => { A.sfx('click'); A.updates && A.updates(); };
    $('hxSw').onchange = () => { A.state().set.hood = $('hxSw').checked; A.save(); A.sfx('click'); A.toast($('hxSw').checked ? '🏚️ All the way hood: hustles, cops, robberies and cheating are on.' : 'Just the games: no hustles, cops, robberies or cheating.', 3500); paint(); paintCheat(); };
    $('hxInfo').onclick = info; if ($('hxHubBtn')) $('hxHubBtn').onclick = () => { A.sfx('click'); hub(); };
  }
  function info() {
    A.dialog('<h3>❓ What’s all this</h3><div style="max-height:56vh;overflow:auto;text-align:left;font-size:14px;line-height:1.45">' +
      '<p><b>🏚️ All the way hood (the switch)</b><br>On: full sets unlock side hustles, Collect pops up when your money’s ready, people walk up to you in games, cops roll by more when you do dirt, you can get busted, robbed (leaving dice on a big streak) and cheat or get cheated on. Off: you just play the games. You keep everything you own, and your hustles wait for you.</p>' +
      '<p><b>' + (BG ? BG.html('') : '💼') + ' Suspicious Bags</b><br>The second money. You only get bags by buying them. The top-tier stuff in every category (diamonds, platinum, gold, jewels) only takes bags.</p>' +
      '<p><b>🧥 The bootleg man</b><br>He walks across the main screen now and then (not every time). Tap him: daily deals on everything, stuff only he sells, and his closet of full sets.</p>' +
      '<p><b>Full sets</b> (own every piece to unlock; the iced-out version costs bags and doubles the hustle):</p>' + Object.keys(HUSTLES).map(k => '<p style="margin:4px 0"><b>' + HUSTLES[k][0] + '</b> · ' + esc(SETS.filter(s => s[2] === k).map(s => s[1].replace(/\s*\(.*\)/, '')).join(', ')) + '<br>' + esc(HUSTLES[k][1]) + '</p>').join('') +
      '<p><b>🌡️ Heat & cops</b><br>Selling, collecting big, moving bricks and loans raise your heat. The hotter you are, the more cop cars roll by, wherever you are in the game, and the bigger the chance you get busted (you lose money and your stash). The Lawyer set beats the case.</p>' +
      '<p><b>🔫 Robbery</b><br>Only when you leave dice up big. The Enforcer set stops it.</p>' +
      '<p><b>🃏 Cheating</b><br>Wear the full Card Shark set at a table: palm chips or load the dice. Your cheat level goes up every time you get away with it. Real people at the table see you acting shifty for a few seconds and can tap 🚨 CALL CHEAT: if they catch you, you get slapped and pay. Call it on nothing and you pay.</p>' +
      '<p><b>🚗 🐶 🔊 Cars, pets and the stereo</b><br>Garage: cars and 200+ of every part. Pets come to your games with you. Put speakers and an amp on your car and play music out of it at the table. Everybody there hears it, one person at a time.</p>' +
      '<p><b>👕 Outfit slots</b><br>Save everything you have on to a slot, and put it all back on with one tap. 3 are free; more cost bags.</p></div>', [['Got it', 'btn']]);
  }
  // ---------- outfit slots ----------
  const SLOT_KEYS = ['g', 'hair', 'hairColor', 'eyes', 'eyeStyle', 'eyeItem', 'eyeSize', 'nose', 'lips', 'glasses', 'tats', 'mouth', 'face', 'face2', 'outfit', 'color', 'color2', 'hat', 'earrings', 'earSide', 'pierce', 'necklace', 'wrist'];
  function slots() {
    const S = A.state(); S.slots = S.slots || []; const max = 3 + (S.slotsExtra || 0);
    A.dialog('<h3>👕 Outfit slots</h3><p class="sub">Save what you have on, then put it all back on with one tap. You get 3; more cost ' + A.costHtml(-1, 1) + ' each.</p><div style="text-align:left">' + Array.from({ length: max }, (_, i) => { const s = S.slots[i]; return '<div class="hxRow"><span><b>Slot ' + (i + 1) + '</b><small>' + (s ? esc(s.name) + ' · ' + new Date(s.at).toLocaleDateString() : 'Empty') + '</small></span><span style="display:flex;gap:4px">' + (s ? '<button class="btn green" data-sl="' + i + '">Wear</button>' : '') + '<button class="btn ghost" data-ss="' + i + '">Save here</button></span></div>'; }).join('') + '</div>', [['➕ New slot', 'btn', () => buySlot()], ['Close', 'btn ghost']]);
    document.querySelectorAll('#dlgBox [data-sl]').forEach(b => b.onclick = () => { const s = S.slots[+b.dataset.sl]; A.close(); for (const k of SLOT_KEYS) if (s.look[k] !== undefined) { const cat = k; if (['hat', 'earrings', 'necklace', 'face', 'wrist', 'glasses', 'pierce', 'outfit', 'eyeItem', 'hair', 'hairColor'].includes(cat) && s.look[k] && s.look[k] !== 'none' && !A.owned(cat, s.look[k])) continue; S.look[k] = s.look[k]; } if (s.car) S.car = Object.assign({}, s.car); if (s.pet) S.pet = Object.assign({}, s.pet); A.save(); A.rebuild(); A.toast('👕 Back on.'); });
    document.querySelectorAll('#dlgBox [data-ss]').forEach(b => b.onclick = () => { const i = +b.dataset.ss; A.close(); setTimeout(() => { A.dialog('<h3>Save to slot ' + (i + 1) + '</h3><input id="hxSlotNm" maxlength="24" value="' + esc((S.slots[i] && S.slots[i].name) || 'Fit ' + (i + 1)) + '" style="font:inherit;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff;width:100%;box-sizing:border-box">', [['Cancel', 'btn ghost'], ['💾 Save', 'btn green', () => { const nm = (document.getElementById('hxSlotNm') || {}).value || ''; S.slots[i] = { name: String(nm).slice(0, 24) || 'Fit ' + (i + 1), at: now(), look: Object.fromEntries(SLOT_KEYS.map(k => [k, S.look[k]])), car: Object.assign({}, S.car || {}), pet: Object.assign({}, S.pet || {}) }; A.save(); A.toast('👕 Saved.'); setTimeout(slots, 100); }]]); }, 60); });
  }
  function buySlot() { const S = A.state(); S.bags = S.bags || 0; if (A.isOwner && A.isOwner()) S.bags = Math.max(S.bags, 1); if (S.bags < 1) { A.dialog('<h3>Needs a Suspicious Bag</h3><p>A new outfit slot costs ' + A.costHtml(-1, 1) + '.</p>', [['Get bags', 'btn green', () => setTimeout(() => root.PAY && PAY.bagShop(), 60)], ['OK', 'btn ghost']]); return; } A.dialog('<h3>New outfit slot?</h3><p>Costs ' + A.costHtml(-1, 1) + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => { S.bags -= 1; S.slotsExtra = (S.slotsExtra || 0) + 1; A.save(); A.paintCoins(); setTimeout(slots, 80); }]]); }

  // ---------- the car trunk: money in the trunk can't be taken in a robbery (you have to put it there first) ----------
  const hasCar = () => { const c = A && A.state().car; return !!(c && c.c_car); };
  function trunk() {
    const S = A.state(); S.trunk = S.trunk || 0; const T = root.TG_CUR && root.TG_CUR(), atTable = !!(T && A.inGame()), have = atTable ? T.get() : S.coins;
    const cap = root.CARS && CARS.trunkOf ? CARS.trunkOf(S.car) : 100000, room = Math.max(0, cap - S.trunk);
    const put = n => { n = Math.floor(Math.min(n, room, atTable ? T.get() : S.coins)); if (room <= 0) { A.toast('Your trunk is full (' + money(cap) + '). A bigger ride holds more.'); return; } if (n <= 0) { A.toast('Nothing to put in.'); return; } if (atTable) T.take(n); else A.addCoins(-n); S.trunk += n; A.save(); A.sfx('chip'); A.toast('🚗 Put ' + money(n) + ' in the trunk. ' + money(S.trunk) + ' in there now.', 3000); };
    const opts = [['25%', 0.25], ['Half', 0.5], ['All of it', 1]].map(([l, f]) => [l + ' (' + money(have * f) + ')', 'btn green', () => put(have * f)]);
    A.dialog('<h3>🚗 Your trunk</h3><p class="sub">Money in the trunk can’t be taken when a stickup kid runs up on you. It has to be in there <b>before</b> he comes. ' + (atTable ? 'This comes off your money on the table.' : 'This comes out of your pocket.') + '</p><p style="font-size:20px;font-weight:900">In the trunk: ' + money(S.trunk) + ' <small style="opacity:.7">of ' + money(cap) + '</small></p>',
      opts.concat(S.trunk > 0 && !atTable ? [['Take it all out', 'btn', () => { A.addCoins(S.trunk); A.toast('🚗 Took ' + money(S.trunk) + ' out of the trunk.'); S.trunk = 0; A.save(); }]] : []).concat([['Close', 'btn ghost']]));
  }
  // ---------- the in-game quick menu: a 💼 button at the table that drops down what you can do right here ----------
  let callT = 0;
  function walkOpts() { const h = H(), o = []; if (unlocked('dope') && h.packs > 0) o.push('dope'); if (unlocked('loan')) o.push('loan'); if (unlocked('barber')) o.push('barber'); if (unlocked('bodega')) o.push('bodega'); if (unlocked('chop') && A.outside()) o.push('chop'); if (unlocked('repo') && A.outside()) o.push('repo'); return o; }
  function paintQuick() {
    let b = $('hxQuick'); const show = A && hood() && A.inGame() && (isBoss() || Object.keys(HUSTLES).some(unlocked) || (hasCar() && A.outside()));
    if (!show) { if (b) b.remove(); const p = $('hxQuickP'); if (p) p.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'hxQuick'; b.className = 'btn'; b.style.cssText = 'position:fixed;left:14px;top:calc(40% - 64px);z-index:41;padding:7px 11px;font-weight:900;background:rgba(20,12,30,.92);border:1px solid rgba(255,211,90,.6);color:#ffe08a'; b.onclick = () => { A.sfx('click'); const p = $('hxQuickP'); if (p) p.remove(); else quick(); }; document.body.appendChild(b); }
    b.innerHTML = '💼 ▾<small style="display:block;font-weight:700;font-size:10px">heat ' + heat() + '%</small>';
  }
  function quick() {
    const h = H(), tot = Object.values(h.bank).reduce((a, v) => a + v, 0), out = A.outside(), rows = [];
    const r = (k, label, note) => rows.push('<button class="btn' + (k ? '' : ' ghost') + '" ' + (k ? 'data-q="' + k + '"' : 'disabled') + ' style="display:block;width:100%;text-align:left;margin:3px 0;padding:6px 9px;font-size:13px">' + label + (note ? '<small style="display:block;opacity:.75;font-weight:600">' + note + '</small>' : '') + '</button>');
    if (DEV_READY && isBoss() && !devOn()) r('dev', '👑 Put on my developer fit', 'Every hustle, iced out, plus cheating');
    if (tot >= 50) r('collect', '💰 Collect ' + money(tot));
    if (hasCar() && out) r('trunk', '🚗 Trunk: ' + money(A.state().trunk || 0), 'Stash money before a stickup kid comes');
    const wo = walkOpts(); if (wo.length) r(now() < callT ? '' : 'call', '🤝 Call somebody over', wo.map(k => HUSTLES[k][0].split(' ')[0]).join(' ') + (now() < callT ? ' · wait ' + Math.ceil((callT - now()) / 1000) + 's' : ''));
    if (cheating()) r('cheat', '🃏 Cheat · level ' + cheatLvl(), 'Table is watching ' + Math.round(h.cheat.sus) + '%');
    if (unlocked('pimp')) r('hire', '🧥 Hire one (' + money(10000) + ')', h.hoes + ' working');
    if (unlocked('supplier')) { r(h.bricks ? 'brick' : '', '🧱 Sell a brick', h.bricks + ' bricks'); if (unlocked('dope')) r(h.bricks ? 'break' : '', '🧱 Break a brick into 20 packs'); }
    if (unlocked('dope')) r('', '💊 Re-up', 'Main screen only · ' + h.packs + ' packs on you');
    if (unlocked('rapper') && !(h.mix && now() < h.mix.until)) r('mix', '🎤 Drop a tape (' + money(5000) + ')');
    if (unlocked('roller')) r('vip', '🎰 VIP stakes: ' + (h.vip ? 'ON' : 'off'));
    if (unlocked('chop') || unlocked('repo')) r('', out ? '🔧 Outside: cars roll up for chop & repo' : '🔧 Chop & repo work at outside tables');
    const p = document.createElement('div'); p.id = 'hxQuickP';
    p.style.cssText = 'position:fixed;left:14px;top:calc(40% - 14px);z-index:42;width:min(250px,70vw);max-height:52vh;overflow:auto;background:rgba(12,8,22,.96);border:1px solid rgba(255,211,90,.55);border-radius:14px;padding:8px;box-shadow:0 8px 30px rgba(0,0,0,.6)';
    p.innerHTML = '<div style="font:800 12px system-ui;color:#ffe08a;margin:0 2px 4px">🌡️ Heat ' + heat() + '% · 💊 ' + h.packs + ' · 🧱 ' + h.bricks + '</div>' + (rows.join('') || '<small>No hustles here yet.</small>');
    document.body.appendChild(p);
    p.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const k = b.dataset.q; p.remove(); A.sfx('click');
      if (k === 'dev') { const S = A.state(); S.look.outfit = DEV; A.save(); A.rebuild(); A.toast('👑 Developer fit on. Everything’s unlocked and iced out.', 3500); }
      else if (k === 'collect') collect();
      else if (k === 'call') { callT = now() + 25000; const o = walkOpts(); if (!$('hxWalk') && o.length) walkUp(o[Math.floor(Math.random() * o.length)]); }
      else if (k === 'cheat') cheatMenu();
      else if (k === 'trunk') trunk();
      else doAct(k);
      paintQuick(); });
    setTimeout(() => { const off = e => { if (!p.contains(e.target) && e.target.id !== 'hxQuick') { p.remove(); document.removeEventListener('pointerdown', off, true); } }; document.addEventListener('pointerdown', off, true); }, 50);
  }
  // ---------- hooks the game calls ----------
  setInterval(() => { try { if (A) { tick(); gameTick(); bootlegMaybe(); paintCheat(); paintQuick(); if (hood() && heat() > 30 && Math.random() < heat() / 900) copsRoll(); } } catch (e) { console.log('hustle', e); } }, 5000);
  root.HUSTLE = { banked,
    _walkUp: k => walkUp(k), _bootleg: () => showBootleg(), // for testing (and the trailer)
    attach(a) { A = a; setTimeout(() => { tick(); paint(); }, 800); }, heat, paint, hub, info, slots, shop, onMsg, onCashOut, suspicious,
    onGameEnd(hostingLive) { if (!A || !hood()) return; const h = H(); if (unlocked('bookie')) { h.bank.bookie = (h.bank.bookie || 0) + Math.round((500 + hostingLive * 700) * (iced('bookie') ? 2 : 1)); } if (unlocked('promo') && hostingLive > 0) h.bank.promo = (h.bank.promo || 0) + hostingLive * 2000 * (iced('promo') ? 2 : 1); A.save(); paint(); },
    vipMult() { return A && hood() && unlocked('roller') && H().vip ? (iced('roller') ? 2.5 : 1.75) : 1; },
    loadedDice(n) { if (!A || !cheating() || loaded <= 0) return null; loaded--; return n === 3 ? [4, 5, 6] : n === 2 ? [3, 4] : Array.from({ length: n }, () => 6); },
    // the hustle you have on right now (a full set), so the people in the social spots know who to walk up to
    worn() { if (!A || !hood()) return ''; const S0 = SETS.find(s => wearsSet(s[0]) || wearsSet(s[0] + 'i')); return S0 ? S0[2] : ''; }, walkUpTo: k => walkUp(k),
    SETS, SETP, HUSTLES, unlocked, copsRoll, showBootleg, siren, state: () => H(),
    // the owner's gifts and pranks (see devmenu.js)
    giveSet() { const ids = SETS.map(x => x[0]).filter(id => !ownsSet(id)); if (!ids.length) return ''; const id = ids[Math.floor(Math.random() * ids.length)], S = A.state(); for (const [c, v] of SETP[id]) S.own[c + ':' + v] = 1; A.save(); return SETS.find(x => x[0] === id)[1]; },
    heatUp(n) { if (A) { H().heat = Math.min(100, H().heat + n); A.save(); } },
    enforced() { return !!A && unlocked('enforcer'); }
  };
})(window);
