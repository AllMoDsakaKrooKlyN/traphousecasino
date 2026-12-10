/* Bid Whist: screens, game flow, coins and the shop. */
(function () {
  const $ = id => document.getElementById(id);
  const { Game, bidText, MODE_NAME, SUIT_NAME, teamOf } = BW;
  const { World, CAT, NAMES, randomLook, DEFAULT_LOOK } = WORLD;
  const SYM = { S: '♠', H: '♥', D: '♦', C: '♣' };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const coinHtml = (n, sm) => '<span class="coin' + (sm ? ' sm' : '') + '">$</span>' + n.toLocaleString();

  // ---------- saved progress ----------
  const DEF_SET = { proxOff: false, proxAuto: true, crewRoll: false, terrPush: false, noFR: false, highFx: true, difficulty: 'normal', speed: 'normal', target: 7, minBid: 3, dealerStuck: true, ntDouble: true, boston: 'win', setRule: 'minus', sound: true, vibrate: true, quality: 'high', tapPlay: 'two', hints: true, name: 'You' };
  let S;
  // the save is locked on the phone (secure key store): nobody can read it or edit coins in it
  const LOCK = window.BWApp && BWApp.seal ? BWApp : null;
  try { let raw = localStorage.getItem('bidwhist') || (window.BWApp && BWApp.kept ? BWApp.kept() : '') || 'null'; if (raw.startsWith('bwv1:')) { const o = LOCK ? LOCK.open(raw.slice(5)) : ''; if (!o) localStorage.setItem('bidwhist_locked_' + Date.now(), raw); raw = o || 'null'; } S = JSON.parse(raw); } catch (e) { S = null; }
  if (!S) S = { coins: 20000, start20k: 1, own: {}, look: Object.assign({}, DEFAULT_LOOK), items: ['mug', 'none'], deck: 0, felt: '#0f6b3f', room: 'lounge', stats: { games: 0, wins: 0, hands: 0, bids: 0, made: 0, bostons: 0 }, lastDaily: '' };
  S.set = Object.assign({}, DEF_SET, S.set || {});
  if (!S.set.hfx2) { S.set.highFx = true; S.set.hfx2 = 1; } // smoke effects on for everybody once (they can still turn it off)
  // the first person you see: braids, gold grill, gold chain, iced watch, smoking a joint
  const HOOD_LOOK = { anime: 1, g: 'boy', skin: 28, hair: 'boxbraids', hairColor: 0, eyes: 0, eyeStyle: 0, outfit: 'track~plain', color: 0, color2: 5, hat: 'none', earrings: 'e2_0', necklace: 'n9_18', face: 'f1_0', face2: 'f5_0', wrist: 'r5_3', mouth: 1, eyeItem: '', eyeSize: 'normal' };
  const plainDefault = L => { const D = ANIME.DEFAULT; return Object.keys(D).every(k => L[k] === D[k]) && !L.necklace2 && (!L.face || L.face === 'none'); };
  if (!S.look || !S.look.anime || plainDefault(S.look)) { S.look = Object.assign({}, HOOD_LOOK); S.hoodLook = 1; }
  if (S.look.face === 'f1_0' && /braids/.test(S.look.hair || '') && !S.look.face2) S.look.face2 = 'f5_0'; // people who dressed themselves keep their look
  if (!S.game) S.game = 'whist'; if (!Array.isArray(S.gad)) S.gad = ['watergun', 'laser']; S.gad = S.gad.map((id, k) => GADGETS.byId(id) ? id : (k ? 'laser' : 'watergun')); if (!S.dev) S.dev = Math.random().toString(36).slice(2, 12); if (!S.set.spTarget) S.set.spTarget = 500;
  if (!S.start20k) { S.start20k = 1; if (S.coins < 20000) S.coins = 20000; }  // everyone starts with $20,000
  const save = () => { try { const j = JSON.stringify(S), sealed = LOCK ? LOCK.seal(j) : ''; localStorage.setItem('bidwhist', sealed ? 'bwv1:' + sealed : j); if (sealed && window.BWApp && BWApp.keep) BWApp.keep('bwv1:' + sealed); } catch (e) {} };

  // ---------- prices ----------
  const PRICES = {
    hair: { bald: 0, buzz: 0, waves: 0, fade: 0, afro: 250, puffs: 250, locs: 400, braids: 400, bun: 200, ponytail: 200, long: 300, curly: 300 },
    beard: { none: 0, stubble: 0, goatee: 150, mustache: 150, full: 250 },
    top: { tee: 0, hoodie: 0, polo: 250, tank: 150, sweater: 300, jersey: 450, jacket: 650, suit: 900 },
    hat: { none: 0, cap: 0, capback: 100, beanie: 250, headband: 200, bucket: 350, durag: 300, fedora: 600, crown: 2500 },
    glasses: { none: 0, round: 200, square: 200, shades: 400, aviators: 650 },
    chain: { none: 0, silver: 400, gold: 750, cuban: 1300, pendant: 1700 },
    earrings: { none: 0, hoops: 400, studs: 600 },
    watch: { none: 0, black: 300, silver: 550, gold: 900 },
    items: { ashtray: 150, cigs: 120, cigar: 400, joint: 300, blunt: 350, weed: 250, bong: 600, hookah: 900, tobacco: 150, beer: 100, beercan: 80, forty: 150, whiskey: 450, vodka: 400, tequila: 450, cognac: 700, champagne: 800, shot: 120, rocks: 180, wineglass: 150, lighter: 60, none: 0, mug: 0, soda: 0, water: 0, redcup: 100, lemonade: 150, chips: 200, phone: 150, candle: 250, plant: 300, pizza: 250, wings: 350, donuts: 300, dice: 200, pokerchips: 450, headphones: 500, speaker: 600, money: 1200, trophy: 2000 },
    felt: { '#0f6b3f': 0, '#164e9a': 300, '#8b1a2b': 300, '#4b2a7a': 400, '#1b1d22': 400, '#0e6f74': 300, '#7a5a12': 800, '#5a3a22': 600 },
    room: { lounge: 0, club: 900, porch: 700, penthouse: 1500 },
    hairColor: i => i < 5 ? 0 : 150
  };
  const ANI_PRICE = { hair: { spiky: 0, messy: 0, bob: 0, long: 0, buzz: 0, short: 0, undercut: 300, slick: 250, wolf: 400, tied: 350, curtain: 300, twin: 400, pony: 250, hime: 450, side: 300, buns: 400 },
    outfit: { tee: 0, hoodie: 0, school: 300, track: 300, tech: 600, leather: 700, sailor: 450, kimono: 900, suit: 900, armor: 1500 } };
  const accPrice = (L, v) => { const a = L.find(x => x[0] === v); return a ? a[5] : 0; };
  // everything in the shop costs 10x the base price (players start with $20,000)
  // game payouts: win pays well, a loss pays a little, an instant win (Boston) takes the whole pot
  const WIN_PAY = 250, LOSE_PAY = 50, TABLE_POT = 2500;
  const PRICE_X = 10, price = (cat, v) => { const bg = window.BAGS ? BAGS.cost(cat, v) : 0; if (bg) return -bg; if (/^d_/.test(cat)) return v === 'none' ? 0 : window.HOUSE3D ? HOUSE3D.price(cat, v) : 0; if (window.BOOTLEG && BOOTLEG.is(cat, v)) { const bp = BOOTLEG.price(cat, v); if (bp) return bp; let h = 7; for (const ch of String(v)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 20000 + (h % 13) * 5000; } if (/^g_/.test(cat)) return window.GEAR ? GEAR.price(cat, v) : 0; if (/^c_/.test(cat)) return window.CARS ? CARS.price(cat, v) : 0; if (/^p_/.test(cat)) return window.PETS ? PETS.price(cat, v) : 0; const p = price0(cat, v); if (!p) return 0; if (cat === 'room' && window.PLACES && (PLACES.byId(v) || {}).home) return p; return hoodPriced(cat, v) ? Math.max(25000, Math.round((25000 + p * 30) / 500) * 500) : Math.round(p * PRICE_X / 50) * 50; };
  // hood stuff (drugs, alcohol, money, jewelry, grills, piercings, watches, hood hangouts) costs $25,000 and up; simple stuff stays cheap
  const CHEAP_ITEMS = { mug: 1, soda: 1, water: 1, lemonade: 1, chips: 1, pizza: 1, wings: 1, donuts: 1, plant: 1, candle: 1, headphones: 1, speaker: 1, dice: 1, pokerchips: 1, phone: 1, trophy: 1, wineglass: 1, redcup: 1, lighter: 1 };
  const LIGHT_BUSTERS = { rock: 1, slingshot: 1, bbgun: 1 };
  const HOOD_GADS = { rock: 1, slingshot: 1, bbgun: 1 }; 'champspray beerspray beerthrow beershower shotslide fortyslide cupslide wineslide margslide popbottle blowsmoke smokering hotbox hookahhaze cigflick cigar leaves leaf money coins stack dollar diamond ring jackpot tipsy faded'.split(' ').forEach(k => HOOD_GADS[k] = 1);
  function hoodPriced(cat, v) {
    if (cat === 'room' && window.PLACES && (PLACES.byId(v) || {}).home) return false; // houses carry their own prices
    if (cat === 'necklace' || cat === 'earrings' || cat === 'wrist' || cat === 'face' || cat === 'pierce' || cat === 'chain' || cat === 'watch') return true;
    if (cat === 'items') { const k = String(v); if (/^x:/.test(k)) return !/^x:(chips|phone|tray):/.test(k); return !CHEAP_ITEMS[k]; }
    if (cat === 'gad') return HOOD_GADS[v] === 1;
  if (cat === 'room') { try { const pl = PLACES.byId(v); return !!(pl && pl.hood); } catch (e) { return false; } }
    return false;
  }
  const price0 = (cat, v) => cat === 'deck' ? DECKS.DECKS[v].price : cat === 'hat' ? accPrice(ANIME.HATS, v) : cat === 'earrings' ? accPrice(ANIME.EARRINGS, v) : cat === 'necklace' ? accPrice(ANIME.NECKLACES, v)
    : cat === 'song' ? ((window.MUSIC && MUSIC.SONGS[+v]) || {}).price || 0 : cat === 'room' ? PLACES.byId(v).price : cat === 'gad' ? ((GADGETS.byId(v) || {}).price || 0) : cat === 'outfit' ? (ANI_PRICE.outfit[v] !== undefined ? ANI_PRICE.outfit[v] : ((window.WARDROBE && WARDROBE.OUT_PRICE[v]) || 0)) : cat === 'face' ? accPrice(WARDROBE.FACE, v) : cat === 'wrist' ? accPrice(WARDROBE.WRIST, v) : cat === 'glasses' ? accPrice(ANIME.GLASSES, v) : cat === 'pierce' ? accPrice(ANIME.PIERCINGS, v) : cat === 'eyeItem' ? ((WARDROBE.EYES.find(e => e[0] === v) || [])[4] || 0) : cat === 'hair' ? (ANI_PRICE[cat][v] || 0)
    : cat === 'hairColor' ? (v < 6 ? 0 : 150) : cat === 'eyes' ? (v < 4 ? 0 : 120)
    : cat === 'items' && /^x:/.test(String(v)) ? ((window.ITEM_PRICES || {})[v] || 300)
    : (typeof PRICES[cat] === 'function' ? PRICES[cat](v) : (PRICES[cat] && PRICES[cat][v]) || 0);
  if (window.GEARSTAT) GEARSTAT.setPrice((c, v) => price(c, v)); // fight stats come from what things cost
  const owned = (cat, v) => (window.BOOTLEG && BOOTLEG.isSecret && BOOTLEG.isSecret(cat, v)) ? isOwner() : isOwner() || !!S.vip || inSnap(cat, v) || !!(S.allCat && S.allCat[cat]) || price(cat, v) === 0 || !!S.own[cat + ':' + v];
  // "unlock everything in the game right now": how many items each category had at that moment. Items are only ever added at the end
  // of a list, so anything in front of that count existed then; anything added later still has to be bought.
  let CATIX = null;
  function inSnap(cat, v) { const N = S.vipNow && S.vipNow[cat]; if (!N) return false; if (!CATIX) { CATIX = {}; try { for (const c of fullCatalog()) { const m = new Map(); c[2].forEach((it, i) => m.set(String(it[0]), i)); CATIX[c[0]] = m; } } catch (e) {} }
    const m = CATIX[cat], i = m ? m.get(String(v)) : undefined; return i !== undefined && i < N; }
  function unlockAll(kind) { if (kind === 'all') S.vip = 1; else { const snap = {}; try { for (const c of fullCatalog()) snap[c[0]] = c[2].length; } catch (e) {} S.vipNow = Object.assign(S.vipNow || {}, snap); CATIX = null; } save(); try { paintCoins(); cloudSave(false); } catch (e) {} }
  // the owner (only the owner) sees how many people have the game open right now, on the main menu and in the lobby
  const ONLINE = { n: null, at: 0 };
  window.__bwFast = () => { try { return fastSrv(); } catch (e) { return ''; } };
  /* live rooms go to the free helper servers first (Railway, then Render); Cloudflare only if they're all down */
  const ROOMSRV = { list: ['https://traphousecasino-production.up.railway.app'], ok: {}, bad: {}, at: 0 };
  async function roomsProbe() { if (document.hidden) return; ROOMSRV.at = Date.now(); for (const u of ROOMSRV.list) { try { const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000); const j = await fetch(u + '/health', { signal: c.signal, cache: 'no-store' }).then(r => r.json()); clearTimeout(t); ROOMSRV.ok[u] = !!(j && j.ok && j.rooms); if (ROOMSRV.ok[u]) delete ROOMSRV.bad[u]; } catch (e) { ROOMSRV.ok[u] = false; } } }
  window.__bwRooms = () => { const now = Date.now(); for (const u of ROOMSRV.list) if (ROOMSRV.ok[u] !== false && !(ROOMSRV.bad[u] > now)) return u; try { return fastSrv(); } catch (e) { return ''; } };
  window.__bwWS = room => { const u = window.__bwRooms(); if (!u) throw new Error('offline'); const ws = new WebSocket(u.replace(/^http/, 'ws') + '?room=' + room); let open = false; ws.addEventListener('open', () => { open = true; }); ws.addEventListener('error', () => { if (!open && ROOMSRV.list.includes(u)) ROOMSRV.bad[u] = Date.now() + 120000; }); return ws; };
  setTimeout(roomsProbe, 1500); setInterval(roomsProbe, 5 * 60000); // also keeps a sleepy free server awake
  /* owner only: Cloudflare spending cap. Warns at 75%; at 90% the server pauses itself (players go to the free Google server) until next month */
  function capWarn(c) { const top = Math.max(c.pw || 0, c.pd || 0, c.pg || 0), lvl = c.off ? 2 : top >= 0.75 ? 1 : 0; S.capSeen = S.capSeen || {}; if (!lvl || (S.capSeen[c.m] || 0) >= lvl) return; S.capSeen = { [c.m]: lvl }; save();
    const pc = x => Math.round((x || 0) * 100) + '%', rows = '<p class="sub">This month: requests ' + pc(c.pw) + ' · server calls ' + pc(c.pd) + ' · server time ' + pc(c.pg) + ' of what the $5 plan covers.</p>';
    if (lvl === 2) dialog('<h3>🛑 Cloudflare paused</h3><p>It reached the monthly cap, so I turned it off to keep your bill at $5. Players are on the free Google server, and live rooms stay on Railway. It turns back on by itself on the 1st.</p>' + rows, [['OK', 'btn green']]);
    else dialog('<h3>⚠️ Cloudflare at ' + pc(top) + '</h3><p>Cloudflare has used most of what your $5 plan covers this month. At 90% it pauses itself so you never pay more.</p>' + rows, [['OK', 'btn green']]); }
  async function onlineTick() { if (!isOwner()) { const b = $('ownOnline'); if (b) b.remove(); return; } try { const u = fastSrv() || SRV.list.find(x => !isG(x)) || ''; if (!u) return; const j = await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'srvStat' }) }).then(r => r.json()); if (j && j.ok) { ONLINE.n = Math.max(0, (+j.online || 0)); ONLINE.today = +j.today || 0; ONLINE.ever = +j.ever || 0; ONLINE.at = Date.now(); } if (j && j.cap) capWarn(j.cap);
      /* don't count the owner: count from the who's-on list, leaving yourself out */ try { const w = await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'srvWho', tok: S.acct.tok }) }).then(r => r.json()); if (w && w.ok) { const me = myPid(), t = Date.now(); ONLINE.n = (w.list || []).filter(x => x.pid !== me && t - (x.at || 0) < 4 * 60000).length; } } catch (e) {} } catch (e) {}
    if (S.acct && S.acct.tok && Date.now() - (ONLINE.accAt || 0) > 5 * 60000) { ONLINE.accAt = Date.now(); try { const a = await callAt((() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL, 'acctN', { tok: S.acct.tok }); ONLINE.accts = +a.n || 0; } catch (e) {} } paintOnline(); }
  function paintOnline() { let b = $('ownOnline'); if (!isOwner() || ONLINE.n === null || mode !== 'home') { if (b) b.style.display = 'none'; return; }
    // a small chip that sits in the row of top buttons (it takes its own space, so it never covers anything)
    const row = document.querySelector('#home .topbar > div:last-child'); if (!row) return;
    if (!b || b.parentNode !== row) { if (b) b.remove(); b = document.createElement('div'); b.id = 'ownOnline'; b.className = 'iconBtn'; b.title = 'Tap: online now, today, ever'; b.style.cssText = 'width:auto;padding:0 9px;font:800 13px system-ui;color:#7cff9a;border-color:#2bd66b;white-space:nowrap;cursor:pointer'; b.onclick = () => (window.DEV && DEV.onlineList) ? DEV.onlineList('') : dialog('<h3>👥 Players</h3><p><b>' + ONLINE.n + '</b> accounts online right now<br><b>' + (ONLINE.today || 0) + '</b> accounts played today</p><p>👤 <b>' + (ONLINE.accts || 0) + '</b> accounts made in all (Google sign-ins and game usernames)</p><p class="sub">Only signed-in accounts count, and an account can only be open on one phone at a time, so nobody counts twice.</p>', [['OK', 'btn']]); row.insertBefore(b, row.firstChild); }
    b.style.display = ''; b.textContent = '🟢 ' + ONLINE.n; }
  setInterval(() => { if (!document.hidden && (mode === 'home' || $('dlg').classList.contains('on'))) onlineTick(); else paintOnline(); }, 30000); setTimeout(onlineTick, 4000);
  // every open game tells the fast server it's still here (every 3 minutes, only while the game is on screen)
  // where you are, for your crew's house list: at your house, or hosting a hangout (and how many are there)
  const whereAt = () => { try { if (window.HANG && HANG.active() && HANG.isHost && HANG.isHost()) return { hw: 'g', hn: HANG.count() }; if (window.HOUSEIN && HOUSEIN.active()) return { hw: 'h', hn: 1 }; } catch (e) {} return { hw: '', hn: 0 }; };
  const herePing = () => { try { const u = fastSrv(); if (u && !document.hidden && S.acct && S.acct.tok && SESS.mine && !isOwner()) fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ op: 'here', pid: myPid(), name: S.set.name || 'Player' }, whereAt())) }).then(r => r.json()).then(j => { if (j && j.dv && j.dv.length && window.DEV && DEV.remote) j.dv.forEach(b => DEV.remote(b)); }).catch(() => {}); } catch (e) {} };
  setTimeout(herePing, 2500); setInterval(() => { herePing(); if (window.CREW) CREW.act(); }, 180000); document.addEventListener('visibilitychange', () => { if (!document.hidden) herePing(); });
  function myLookJson() { const o = Object.assign({}, S.look); if (window.CARS) o.car = CARS.pack(S.car); if (window.PETS) o.pet = PETS.pack(S.pet); if (window.PROFILE) try { o.pf = PROFILE.packed(); } catch (e) {} if (S.decor) o.dc = S.decor; if (S.set.noFR) o.nf = 1; try { o.lv = window.LVL ? LVL.st().l : 1; o.fw = S.fw || 0; o.fl = S.fl || 0; } catch (e) {} return JSON.stringify(o); }
  // computer players never show up in bag-only stuff (that's for the people who paid)
  if (window.BAGS && ANIME.randomLook) { const r0 = ANIME.randomLook; ANIME.randomLook = function () { const L = r0.apply(this, arguments);
    for (const k of ['hat', 'earrings', 'necklace', 'face', 'wrist', 'glasses', 'pierce']) if (L[k] && BAGS.is(k, L[k])) L[k] = 'none'; if (L.shoes) delete L.shoes;
    if (L.eyeItem && BAGS.is('eyeItem', L.eyeItem)) L.eyeItem = ''; if (L.outfit && BAGS.is('outfit', L.outfit)) L.outfit = 'hoodie~plain'; if (BAGS.is('hairColor', L.hairColor)) L.hairColor = 0; return L; }; }
  function isOwner() { return !!(S.acct && S.acct.owner); }
  // the owner's dev account owns everything in every store (cars, bikes, parts, jewelry, decor...), now and anything added later
  function ownerOwns() { try { if (!isOwner()) return; if ((S.bags || 0) < 9999) S.bags = 99999; if (!S.own || S.own.__all) return; const T = Object.assign({}, S.own); S.own = new Proxy(T, { get: (t, k) => k === '__all' ? true : (k in t ? t[k] : (typeof k === 'string' && k.indexOf(':') > 0 ? 1 : undefined)) }); } catch (e) {} }
  setInterval(ownerOwns, 3000); setTimeout(ownerOwns, 500);
  const OWNER_COINS = 99999999; function ownerCoins() { if ((isOwner() || S.rich) && S.coins < OWNER_COINS) { S.coins = OWNER_COINS; save(); } }
  // Suspicious Bags: only bought with real money; top-tier stuff costs bags (price() gives minus the number of bags)
  const bagHtml = (n, small) => window.BAGS ? BAGS.html(n, small) : n + ' bags';
  const costHtml = (p, small) => p < 0 ? bagHtml(-p, small) : coinHtml(p, small);
  function buyBag(cat, v, label, done) {
    const n = -price(cat, v); S.bags = S.bags || 0;
    if (S.bags < n) { dialog('<h3>' + bagHtml('') + ' Needs Suspicious Bags</h3><p>' + esc(label) + ' costs ' + bagHtml(n, 1) + '. You have ' + bagHtml(S.bags, 1) + '.</p><p class="sub">Top-tier stuff only takes Suspicious Bags. You can only get bags by buying them.</p>', [['Not now', 'btn ghost'], ['Get bags', 'btn green', () => setTimeout(() => PAY.bagShop(), 60)]]); sfx('no'); return false; }
    dialog('<h3>Buy ' + esc(label) + '?</h3><p>It costs ' + bagHtml(n, 1) + '. You have ' + bagHtml(S.bags, 1) + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => { S.bags -= n; S.own[cat + ':' + v] = 1; save(); cloudSave(false); sfx('coin'); toast('Bought ' + esc(label) + '!'); paintCoins(); done && done(); }]]);
    return true;
  }
  function buyAt(cat, v, label, p, done) { if (p < 0) return buyBag(cat, v, label, done); if (S.coins < p) { dialog('<h3>Not enough coins</h3><p>' + esc(label) + ' costs ' + coinHtml(p, 1) + '.</p>', [['OK', 'btn']]); sfx('no'); return; }
    dialog('<h3>Buy ' + esc(label) + '?</h3><p>Bootleg price: ' + coinHtml(p, 1) + '. You have ' + coinHtml(S.coins, 1) + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => { S.coins -= p; S.own[cat + ':' + v] = 1; save(); sfx('coin'); toast('Bought ' + esc(label) + '!'); paintCoins(); done && done(); }]]); }
  function buy(cat, v, label, done) {
    if (price(cat, v) < 0) return buyBag(cat, v, label, done);
    const p = price(cat, v);
    if (S.coins < p) { dialog('<h3>Not enough coins</h3><p>' + esc(label) + ' costs ' + coinHtml(p, 1) + '. You have ' + coinHtml(S.coins, 1) + '.<br>Win games to earn more coins.</p>', [['OK', 'btn']]); sfx('no'); return; }
    dialog('<h3>Buy ' + esc(label) + '?</h3><p>It costs ' + coinHtml(p, 1) + '. You have ' + coinHtml(S.coins, 1) + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => { S.coins -= p; S.own[cat + ':' + v] = 1; save(); sfx('coin'); toast('Bought ' + label + '!'); paintCoins(); done && done(); }]]);
  }

  // ---------- sound & buzz ----------
  let AC = null, FXD = null; /* FXD: copy of game sounds for the TV when casting */
  function sfxStream() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); FXD = FXD || AC.createMediaStreamDestination(); return FXD.stream; } catch (e) { return null; } }
  function sfx(kind) {
    if (S.set.vibrate && navigator.vibrate) { if (kind === 'card') navigator.vibrate(8); if (kind === 'win') navigator.vibrate([20, 40, 30]); if (kind === 'no') navigator.vibrate(40); }
    if (!S.set.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime;
      const tone = (f, d, type, v, at) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + (at || 0)); g.gain.exponentialRampToValueAtTime(v || 0.15, t + (at || 0) + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + (at || 0) + d); o.connect(g); g.connect(AC.destination); if (FXD) g.connect(FXD); o.start(t + (at || 0)); o.stop(t + (at || 0) + d + 0.05); };
      const noise = (d, v, f) => { const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 3); const s = AC.createBufferSource(); s.buffer = b; const fl = AC.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = f || 2500; const g = AC.createGain(); g.gain.value = v || 0.5; s.connect(fl); fl.connect(g); g.connect(AC.destination); if (FXD) g.connect(FXD); s.start(); };
      if (kind === 'card') noise(0.09, 0.6, 3000);
      if (kind === 'deal') noise(0.05, 0.35, 4000);
      if (kind === 'click') tone(660, 0.06, 'triangle', 0.08);
      if (kind === 'coin') { tone(988, 0.12, 'square', 0.06); tone(1319, 0.25, 'square', 0.06, 0.08); }
      if (kind === 'trick') { tone(523, 0.12, 'triangle', 0.1); tone(784, 0.18, 'triangle', 0.1, 0.07); }
      if (kind === 'win') [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.11));
      if (kind === 'lose') [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sawtooth', 0.05, i * 0.16));
      if (kind === 'no') tone(180, 0.15, 'square', 0.06);
      if (kind === 'bid') tone(880, 0.08, 'sine', 0.08);
      if (kind === 'slam') { noise(0.2, 1.0, 700); tone(62, 0.3, 'sine', 0.5); tone(110, 0.12, 'square', 0.12); }
    } catch (e) {}
  }

  // ---------- small UI helpers ----------
  let toastT;
  function toast(m, ms) { const t = $('toast'); t.innerHTML = m; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', ms || 2200); }
  // the same menu opening again (you bought or applied something) comes back scrolled to where you were
  let DLGMEM = null; const dlgKey = h => (/<h3[^>]*>([\s\S]*?)<\/h3>/.exec(h) || [])[1] || '';
  const dlgScrolls = () => [$('dlgBox')].concat([...$('dlgBox').querySelectorAll('*')]).filter(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY));
  function dialog(html, buttons) {
    try { const open = $('dlg').classList.contains('on'), k0 = $('dlgBox').dataset.k; if (k0 != null && (open || (DLGMEM && DLGMEM.k === k0))) { const ys = dlgScrolls().map(e => e.scrollTop); if (ys.some(y => y > 0)) DLGMEM = { k: k0, ys, at: Date.now() }; } } catch (e) {}
    $('dlgBox').innerHTML = html + '<div class="btns">' + (buttons || [['OK', 'btn']]).map((b, i) => '<button class="' + b[1] + '" data-i="' + i + '">' + b[0] + '</button>').join('') + '</div>';
    $('dlg').classList.add('on'); { const k = dlgKey(html); $('dlgBox').dataset.k = k; if (DLGMEM && DLGMEM.k === k && Date.now() - DLGMEM.at < 120000) { const ys = DLGMEM.ys; requestAnimationFrame(() => dlgScrolls().forEach((e, i) => { if (ys[i]) e.scrollTop = ys[i]; })); } else DLGMEM = null; }
    // a back/close button on every menu: it does what the menu's Cancel/Back/Close does
    { const bs = [...$('dlgBox').querySelectorAll('[data-i]')], back = bs.reverse().find(b => /ghost/.test(b.className) && /cancel|back|close|not now|later|leave|no\b|keep/i.test(b.textContent)) || (buttons && buttons.length === 1 ? $('dlgBox').querySelector('[data-i]') : null);
      if (back) { const x = document.createElement('button'); x.className = 'dlgX'; x.setAttribute('aria-label', 'Back'); x.textContent = '‹ Back'; x.onclick = () => back.click(); $('dlgBox').prepend(x); } }
    return new Promise(res => { for (const el of $('dlgBox').querySelectorAll('[data-i]')) el.onclick = () => { try { const ys = dlgScrolls().map(e => e.scrollTop); if (ys.some(y => y > 0)) DLGMEM = { k: $('dlgBox').dataset.k, ys, at: Date.now() }; } catch (e) {} sfx('click'); $('dlg').classList.remove('on'); const b = buttons ? buttons[+el.dataset.i] : null; if (b && b[2]) b[2](); res(+el.dataset.i); }; });
  }
  const closeDialog = () => $('dlg').classList.remove('on');
  function show(id) { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); }
  function paintCoins() { setTimeout(() => { try { if (window.LVL) LVL.paint(); } catch (e) {} }, 0); ownerCoins(); for (const id of ['hCoins', 'eCoins']) if ($(id)) $(id).innerHTML = (isOwner() || S.rich ? '<span class="coin">$</span>∞' : coinHtml(S.coins)) + ' <span style="font-size:12px;opacity:.85;margin-left:4px">＋</span>';
    for (const id of ['hCoins', 'eCoins']) { const c = $(id); if (!c) continue; let b = $(id + 'Bag'); if (!b) { b = document.createElement('div'); b.id = id + 'Bag'; b.className = 'coins bagPill'; b.title = 'Suspicious Bags'; b.onclick = e => { e.stopPropagation(); sfx('click'); PAY.bagShop(); }; if (id === 'hCoins' && !c.parentNode.classList.contains('cashRow')) { const w = document.createElement('div'); w.className = 'cashRow'; w.style.cssText = 'display:flex;align-items:center'; c.parentNode.insertBefore(w, c); w.appendChild(c); } c.after(b); if (id === 'eCoins') { b.style.position = 'absolute'; b.style.top = c.style.top; } }
      if (id === 'eCoins') b.style.left = (c.offsetLeft + c.offsetWidth + 8) + 'px'; b.innerHTML = bagHtml(isOwner() ? '∞' : (S.bags || 0)) + ' <span style="font-size:12px;opacity:.85;margin-left:2px">＋</span>'; } }

  // ---------- 3D ----------
  let FRONTON = 0, YARD = 0, HPAGE = 0, R, W3, scene, seats = [], players = [], itemNodes = [], camTarget = null, mode = 'home', lastT = 0;
  const SEAT = [ // seat position and the way it faces (players face the middle of the table)
    { pos: [0, 0, 4.25], ry: Math.PI }, { pos: [-5.9, 0, 0.15], ry: Math.PI / 2 }, { pos: [0, 0, -4.3], ry: 0 }, { pos: [5.9, 0, 0.15], ry: -Math.PI / 2 }
  ];
  const SPOT = [[0, 1.02, 1.25], [-2.0, 1.02, 0.05], [0, 1.02, -1.25], [2.0, 1.02, 0.05]]; const CARD_SC0 = 1.45; let CARD_SC = 1.45; setInterval(() => { CARD_SC = CARD_SC0 * (window.ZCARD || 1); }, 500); // bigger cards on the table, easy to read // where each seat's card lands
  const CAMS = {
    home: { pos: [0.7, 3.05, -0.4], at: [0.7, 2.7, -4.3], fov: 36 },
    homeL: { pos: [0.7, 3.1, -0.4], at: [-3.6, 2.55, -2.9], fov: 40 }, homeR: { pos: [0.7, 3.1, -0.4], at: [5.0, 2.55, -2.9], fov: 40 },
    closet: { pos: [1.4, 2.95, -0.9], at: [1.4, 2.6, -4.3], fov: 40 },
    garage: { pos: [3.6, 4.4, 12.8], at: [3.6, 1.0, 0], fov: 40 },
    pets: { pos: [1.9, 2.6, 6.0], at: [1.9, 1.15, 0], fov: 40 },
    hang: { pos: [0, 10.5, 12.5], at: [0, 1.4, -2.6], fov: 52 },
    table: { pos: [5.6, 9.8, 8.4], at: [5.6, 0.3, -0.4], fov: 44 },
    game: { pos: [0, 7.6, 9.2], at: [0, 1.15, -0.7], fov: 44 }
  };
  function init3D() {
    const ratio = S.set.quality === 'low' ? 1 : Math.min(2, window.devicePixelRatio || 1);
    R = new G3.Renderer($('gl'), { ratio, antialias: S.set.quality !== 'low' });
    W3 = new World(R);
    if (window.PARTY) PARTY.attach({ R: () => R, W3: () => W3, itemLayer: () => W3.itemLayer, players: () => players, SEAT, tween, sfx, bubble, dialog, esc, toast, names: () => names, mode: () => mode, seatXY: l => seatXY(l), plateXY: l => plateXY(l), lc: g => lc(g), url: () => NET_URL, net: () => ({ on: !!NET.on, code: NET.code, tok: NET.tok, seat: NET.seat, seats: (NET.table && NET.table.seats) || [] }), online: () => !!NET.on, paint: () => PARTY.paint(),
      send: txt => { if (!NET.on) return; const [a, to] = txt.split(':'); netCall('chat', { text: FX + 'party.' + a + ':' + gl(+to), chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); } });
    if (window.VOICE) VOICE.attach(PARTY.api());
    rebuildScene();
    requestAnimationFrame(frame);
  }
  const texCache = {};
  const cardTex = (card) => { const k = S.deck + ':' + (card ? card.id : 'back'); return texCache[k] || (texCache[k] = R.texture(DECKS.cardCanvas(S.deck, card), { clamp: true })); };
  let looks = [null, null, null, null], names = ['You', '', '', ''], aiItems = [[], [], [], []];
  function newOpponents() {
    const used = new Set();
    for (let i = 1; i < 4; i++) { looks[i] = ANIME.randomLook(); let nm; do { nm = ANIME.nameFor(looks[i]); } while (used.has(nm)); used.add(nm); names[i] = nm; const its = CAT.items.map(x => x[0]); aiItems[i] = [its[Math.floor(Math.random() * its.length)], Math.random() < 0.6 ? its[Math.floor(Math.random() * its.length)] : 'none']; }
  }
  newOpponents();
  let CARINFO = null, PETNODES = [];
  function carInfo() { if (!window.CARS) return null; const seed = s => { let h = 7; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
    return { mine: CARS.cfgOf(S.car), seats: [0, 1, 2, 3].map(i => i === 0 ? CARS.cfgOf(S.car) : looks[i] && looks[i].car ? CARS.unpack(looks[i].car) : CARS.randomCar(seed(names[i] + i))), names: names.slice() }; }
  function decorFull() { return Object.assign({}, S.decor || {}, { _pos: S.decorPos || {} }); } // what's in your room and where you dragged it
  function rebuildScene() {
    PETNODES = []; if (mode !== 'home' && mode !== 'closet') { FRONTON = 0; YARD = 0; if (window.HOUSEIN) HOUSEIN.yardOff(); } // the main-menu and yard cameras never follow you into other places
    if (mode === 'garage' && window.CARS) { scene = CARS.garageScene(W3, S.car); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'hang' && window.HANG) { scene = W3.buildRoom({ felt: S.felt, room: 'h_det' }); players = []; CARINFO = null; W3.itemLayer.kids = []; W3.cardLayer.kids = []; HANG.populate(W3, scene); if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'housein') { YARD = 0; FRONTON = 0; if (window.HOUSEIN) HOUSEIN.yardOff(); scene = W3.buildRoom({ felt: S.felt, room: S.room, house3d: decorFull() }); scene.kids = scene.kids.filter(k => k !== W3.table); players = []; CARINFO = null; W3.itemLayer.kids = []; W3.cardLayer.kids = [];
      try { const P = W3.buildPlayer(S.look); if (P.parts && P.parts.legs) { P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); } P.pos = [0, P.standY || 2.62, 0]; const g = W3.group([0, 0, 1.2], [0, 0, 0]); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); scene.kids.push(g); } catch (e) {}
      if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'city' && window.CITY) { scene = CITY.build(W3); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'strip' && window.STRIP) { scene = STRIP.build(W3); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'block' && window.BLOCK) { scene = BLOCK.build(W3); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'profile' && window.PROFILE) { scene = PROFILE.build(W3); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'theater' && window.THEATER) { scene = THEATER.build(W3); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    if (mode === 'pets' && window.PETS) { scene = PETS.petScene(W3, S.pet); players = []; CARINFO = null; if (window.PARTY) PARTY.reset(scene); return; }
    CARINFO = mode === 'game' ? carInfo() : null;
    if (window.HOUSEIN) HOUSEIN.yardOff(); FRONTON = 0;
    if (window.FRONT && mode === 'home' && (HPAGE !== 1 || !(window.HOUSEIN && HOUSEIN.yardOn()))) { scene = FRONT.build(W3, HPAGE); players = []; CARINFO = null; FRONTON = 1; YARD = 0; if (window.PARTY) PARTY.reset(scene); return; } // the main menu: out front of the casino, the lot on the left
    if (window.HOUSEIN && HOUSEIN.yardOn() && ((mode === 'home' && HPAGE === 1) || (mode === 'closet' && (edKind === 'closet' || edKind === 'decor')))) { // your stuff: the whole house from out front, you, your car, your pet
      scene = W3.buildRoom({ felt: S.felt, room: S.room, house3d: decorFull() }); players = []; CARINFO = null; W3.itemLayer.kids = []; W3.cardLayer.kids = []; HOUSEIN.yard(W3, scene); if (window.PARTY) PARTY.reset(scene); YARD = 1; return; }
    YARD = 0;
    scene = W3.buildRoom({ felt: S.felt, room: window.HOOD ? HOOD.roomFor(S, mode) : S.room, house3d: mode === 'home' || mode === 'closet' ? decorFull() : null }); // at home your real house is around you
    players = [];
    for (let i = 0; i < 4; i++) {
      const seat = W3.group(SEAT[i].pos, [0, SEAT[i].ry, 0]);
      // chair
      // (anime players sit on an unseen stool: no chair back to block them)
      seat.kids.push(W3.blob(1.7, 1.4, 0.7));
      const look = i === 0 || mode !== 'game' ? null : looks[i];
      let P = null;
      if (mode === 'game' ? i !== 0 : i === 2) { P = W3.buildPlayer(mode === 'game' ? look : S.look); seat.kids.push(P); }
      scene.kids.push(seat);
      players.push({ seat, P, look: 0, lookT: [0, 2, 0], reach: 0, hop: 0, blinkAt: 1 + Math.random() * 3 });
    }
    placeItems();
    if (mode === 'game' && window.PETS) { // everybody's pet sits by their seat
      const seed = s2 => { let h = 7; for (const ch of String(s2 || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
      const SPOTP = [[-4.3, 3.0, 0.9], [-5.3, -1.75, 2.2], [1.85, -4.15, 3.6], [5.3, 1.9, -1.0]];
      for (let i = 0; i < 4; i++) { const cfg = i === 0 ? PETS.cfgOf(S.pet) : looks[i] && looks[i].pet ? PETS.unpack(looks[i].pet) : PETS.randomPet(seed(names[i] + 'pet' + i)); if (cfg.p_pet === 'none') continue;
        const g = PETS.build(W3, cfg); g.pos = [SPOTP[i][0], 0, SPOTP[i][1]]; g.rot = [0, SPOTP[i][2], 0]; g.scl = [1.35, 1.35, 1.35]; scene.kids.push(g); PETNODES.push(g); } }
    W3.cardLayer.kids = [];
    if (window.PARTY) PARTY.reset(scene);
  }
  function placeItems() {
    W3.itemLayer.kids = [];
    const put = (seatI, kind, side) => {
      if (!kind || kind === 'none') return;
      const s = SEAT[seatI], it = W3.buildItem(kind);
      // two spots near each seat's edge of the table
      const local = seatI === 0 ? (mode === 'game' ? [side * 2.7, 1.0, 1.85] : [side * 1.35, 1.0, 1.05]) : [side * 0.95, 1.0, (seatI === 2 ? 1.05 : 1.12)];
      const c = Math.cos(s.ry), sn = Math.sin(s.ry);
      it.pos = [s.pos[0] + local[0] * c + local[2] * sn, local[1], s.pos[2] - local[0] * sn + local[2] * c];
      it.rot = [0, s.ry + side * 0.4, 0]; it.kind = kind; it.seat = seatI;
      W3.itemLayer.kids.push(it);
    };
    const mySeat = mode === 'game' || mode === 'table' ? 0 : 2;
    put(mySeat, S.items[0], -1); put(mySeat, S.items[1], 1);
    if (mode === 'game') for (let i = 1; i < 4; i++) { put(i, aiItems[i][0], -1); put(i, aiItems[i][1], 1); }
    if (window.HOOD) HOOD.fixItems(W3.itemLayer.kids);
  }
  function zoomedGameCam() { const zr = S.set.zoom || 0; if (zr < 0 && !(window.HOOD && HOOD.isCurb())) { const f = Math.min(1, -zr / 3), a0 = CAMS.game, c = { pos: [0, 12.5, 15.5], at: [0, 1.4, 0.2], fov: 50 }; return { pos: a0.pos.map((v, i) => v + (c.pos[i] - v) * f), at: a0.at.map((v, i) => v + (c.at[i] - v) * f), fov: a0.fov + (c.fov - a0.fov) * f }; } // zoomed way out: the whole table and everybody at it, you included
    const z = Math.max(0, Math.min(1, zr / 4)), a = window.HOOD && HOOD.isCurb() ? { pos: [0, 9.6, 13.0], at: [0, 2.6, -1.5], fov: 46 } : CAMS.game, b = { pos: [0, 4.4, 4.6], at: [0, 1.0, 0.1], fov: 40 }; return { pos: a.pos.map((v, i) => v + (b.pos[i] - v) * z), at: a.at.map((v, i) => v + (b.at[i] - v) * z), fov: a.fov + (b.fov - a.fov) * z }; }
  function zoomBy(d) { S.set.zoom = Math.max(-3, Math.min(4, (S.set.zoom || 0) + d)); save(); if (mode === 'game') setCam('game'); }
  function setCam(name) { const c = name === 'game' ? zoomedGameCam() : CAMS[name]; camTarget = { pos: c.pos.slice(), at: c.at.slice(), fov: c.fov * Math.PI / 180 }; }

  // ---------- tweens & animation ----------
  const tweens = [];
  function tween(dur, fn) { return new Promise(res => tweens.push({ t0: performance.now(), dur, fn, res })); }
  const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const lerp = (a, b, k) => a + (b - a) * k;
  let turnSeat = -1;
  function frame(now) {
    requestAnimationFrame(frame);
    if (S.set.quality === 'low' && now - lastT < 30) return;
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016); lastT = now; const t = now / 1000;
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i], k = Math.min(1, (now - w.t0) / w.dur); w.fn(k); if (k >= 1) { tweens.splice(i, 1); w.res(); } }
    if (window.PARTY) PARTY.frame(dt);
    if (PETNODES.length && window.PETS) for (const pg of PETNODES) PETS.tick(pg, dt);
    if (mode === 'hang' && window.HANG) HANG.frame(dt, R);
    if (mode === 'theater' && window.THEATER) THEATER.frame(dt, R);
    if (mode === 'profile' && window.PROFILE) PROFILE.frame(dt);
    if (mode === 'block' && window.BLOCK) BLOCK.frame(dt);
    if (mode === 'strip' && window.STRIP) STRIP.frame(dt);
    if (mode === 'city' && window.CITY) CITY.frame(dt);
    if (mode === 'housein' && window.HOUSEIN) HOUSEIN.frame();
    try { bootFrame(dt); } catch (e) {}
    if (FRONTON && window.FRONT) { FRONT.frame(dt, R, HPAGE); const c = FRONT.cam(HPAGE === 1 ? 0 : HPAGE); if (c) camTarget = { pos: c.pos, at: c.at, fov: c.fov * Math.PI / 180 }; R.cam.far = 260; } else if (R && R.cam.far === 260) delete R.cam.far;
    if (YARD && window.HOUSEIN) { HOUSEIN.yardFrame(dt); const c = HOUSEIN.yardCam(mode === 'closet' ? (edKind === 'decor' ? 'decor' : true) : false, edTab); if (c) camTarget = { pos: c.pos, at: c.at, fov: c.fov * Math.PI / 180 }; }
    if (mode === 'pets') { if (scene && scene.spin) { scene.spin.rot = [0, scene.spin.rot[1] + dt * 0.35, 0]; PETS.tick(scene.pet, dt); } }
    else if (mode === 'garage') { if (scene && scene.spin) { scene.spin.rot = [0, scene.spin.rot[1] + dt * 0.35, 0]; CARS.tick(scene.car, t, dt); } }
    else if (window.HOOD && mode !== 'theater' && mode !== 'profile' && mode !== 'housein' && !YARD && !FRONTON && !(scene && scene.house3d)) HOOD.frame(dt, { R, W3, scene, mode, players, cars: CARINFO, sfx });
    // camera glide
    if (camTarget) { const c = R.cam, f = 1 - Math.pow(0.02, dt); for (let j = 0; j < 3; j++) { c.pos[j] = lerp(c.pos[j], camTarget.pos[j], f); c.at[j] = lerp(c.at[j], camTarget.at[j], f); } c.fov = lerp(c.fov, camTarget.fov, f); }
    // players come alive
    players.forEach((pl, i) => {
      const P = pl.P; if (!P) return;
      const b = P.parts.body;
      b.scl = [1, 1 + Math.sin(t * 1.6 + i) * 0.012, 1];
      b.pos = [0, Math.max(0, Math.sin(Math.min(1, pl.hop) * Math.PI)) * 0.25, 0]; if (pl.hop > 0) pl.hop = Math.max(0, pl.hop - dt * 1.6);
      // look at someone
      const s = SEAT[i]; let tgt = turnSeat >= 0 && turnSeat !== i ? [SEAT[turnSeat].pos[0], 2, SEAT[turnSeat].pos[2]] : (mode === 'game' ? [0, 1, 0] : R.cam.pos);
      if (mode === 'closet' || mode === 'home') tgt = R.cam.pos;
      const dx = tgt[0] - s.pos[0], dz = tgt[2] - s.pos[2], c = Math.cos(-s.ry), sn = Math.sin(-s.ry);
      const lx = dx * c + dz * sn, lz = -dx * sn + dz * c;
      let yaw = Math.max(-0.8, Math.min(0.8, Math.atan2(lx, lz))) + Math.sin(t * 0.5 + i * 2) * 0.06;
      const pitch = mode === 'game' && turnSeat < 0 ? 0.25 : (mode === 'closet' ? -0.05 : 0.05);
      const h = P.parts.head; h.rot = [lerp(h.rot[0], pitch + Math.sin(t * 0.8 + i) * 0.03, 0.08), lerp(h.rot[1], yaw, 0.06), Math.sin(t * 0.7 + i) * 0.035];
      for (const e of P.parts.eyes) { e.pupil.pos = [Math.max(-0.018, Math.min(0.018, yaw * 0.02)), 0, 0.032]; }
      // blink
      pl.blinkAt -= dt; const blink = pl.blinkAt < 0 && !window.__noBlink ? 0.1 : 1; if (pl.blinkAt < -0.12) pl.blinkAt = 2 + Math.random() * 4;
      for (const e of P.parts.eyes) e.scl = [1, blink, 1];
      if (P.setBlink) P.setBlink(blink < 1); else if (P.anime3d) { const fc = P.parts.face; fc.mat.tex = blink < 1 ? fc.texB : fc.tex; }
      if (P.anime) { const sp = P.parts.sprite, cp = R.cam.pos, sx = s.pos[0], sz = s.pos[2]; sp.mat.tex = blink < 1 ? sp.texB : sp.tex; P.parts.spin.rot = [0, Math.atan2(cp[0] - sx, cp[2] - sz) - pl.seat.rot[1], 0]; }
      W3.pose(P, pl.reach, t, mode !== 'game');
      if (window.EMOTES) EMOTES.animate(pl, i, t, dt);
      if (mode === 'closet' || mode === 'home') pl.seat.rot = [0, SEAT[i].ry + Math.sin(t * 0.45) * 0.35, 0]; else pl.seat.rot = [0, SEAT[i].ry, 0];
    });
    R.render(scene); if (mode === 'housein' && window.HOUSEIN) HOUSEIN.after(R);
    if (mode === 'game') paintPlates();
  }

  // ---------- HOME ----------
  // Uptown high stakes poker: its own table, nobody sits down with less than 25,000
  function playHigh() { if (!isOwner() && (S.coins || 0) < 100000) { dialog('<h3>💎 High stakes only</h3><p>You need at least <b>🪙100,000</b> to sit down (the big blind is 🪙25,000). You got 🪙' + (S.coins || 0).toLocaleString() + '.</p>'); return; }
    if (!S.hsPrev) S.hsPrev = [S.game, S.gameSub || '']; S.game = 'poker'; const K = Object.keys((TG() && TG().POKERS) || {}); if (K.length && !K.includes(S.gameSub)) S.gameSub = K[0]; window.HIGHSTAKES = 1; save();
    if (window.CITY) CITY.close(); startTableGame(); }
  function hsDone() { window.HIGHSTAKES = 0; if (S.hsPrev) { S.game = S.hsPrev[0]; S.gameSub = S.hsPrev[1]; delete S.hsPrev; save(); } }
  setTimeout(() => { if (!window.HIGHSTAKES && S.hsPrev) hsDone(); }, 0);
  function goHome() { hsDone(); try { if (window.WEED && WEED.sober && mode === 'game') WEED.sober(); } catch (e) {} { const ci = window.CITY && CITY._C ? CITY._C.inCity : null; if (ci != null) setTimeout(() => { if (window.CITY && CITY._C.inCity === ci && !CITY.active() && mode !== 'game') CITY.open(ci); }, 120); } // left a game while you were Uptown: back to Uptown, not the main screen
    if (window.HANG && HANG.active() && mode === 'hang') { HANG.leave(true); }
    if (window.THEATER && THEATER.active()) { THEATER.leave(true); }
    if (window.PROFILE && PROFILE.active()) PROFILE.close(); if (window.BLOCK && BLOCK.active()) BLOCK.close(); if (window.STRIP && STRIP.active()) STRIP.close(); if (window.CITY && CITY.active()) CITY.close();
    if (window.HOUSEIN && HOUSEIN.active()) HOUSEIN.leave(true);
    presenceOff(); try { if (window.DJ) DJ.reset(); } catch (e) {} try { endTry(false); } catch (e) {} RUN++; if (window.VOICE) VOICE.leave(true); if (TG()) TG().stop(); for (const id of ['gScore', 'gContract', 'gDock', 'hand']) { const e = $(id); if (e) e.style.display = ''; } mode = 'home'; rebuildScene(); setCam('home'); try { homePage(HPAGE); } catch (e) {} show('home'); paintCoins(); turnSeat = -1;
    const st = S.stats; $('hStats').innerHTML = '<div class="statChip"><b>' + st.wins + '</b>Wins</div><div class="statChip"><b>' + st.games + '</b>Games</div><div class="statChip"><b>' + (st.bids ? Math.round(st.made / st.bids * 100) : 0) + '%</b>Bids made</div><div class="statChip"><b>' + st.bostons + '</b>Bostons</div>';
    const today = new Date().toDateString();
    if (false && S.lastDaily !== today) { S.lastDaily = today; S.coins += 150; save(); paintCoins(); setTimeout(() => { sfx('coin'); dialog('<h3>Daily bonus!</h3><p>Here’s ' + coinHtml(150, 1) + ' for showing up today.<br>Come back tomorrow for more.</p>', [['Thanks!', 'btn']]); }, 600); }
  }
  // every game at the table: Bid Whist and Spades, plus the ones in tablegames.js (Poker opens its own list)
  const TG = () => window.TABLEGAMES;
  function gameLabel() { if (S.game === 'whist') return ['🂡 Bid Whist', 'BID<br>WHIST']; if (S.game === 'spades') return [S.gameSub === 'jokers' ? '🃏 Spades · Jokers' : '♠ Spades', 'SPADES']; const g = TG() && TG().GAMES.find(x => x.id === S.game); if (!g) return ['🂡 Bid Whist', 'BID<br>WHIST']; const nm = g.id === 'poker' ? (TG().POKERS[S.gameSub] || 'Poker') : g.id === 'dominoes' ? ((TG().DOMS || {})[S.gameSub] || TG().DOMS.prison).split(' (')[0] + ' Dominoes' : g.name; return [g.icon + ' ' + nm, esc(nm).toUpperCase().replace(' ', '<br>')]; }
  // the game list: a Hood side and a Standard side (the side you pick from decides the rules, so nobody gets asked again),
  // every game once in its group, a colored panel behind it, and a preview box for whatever game you tap
  const GP_GROUPS = [['🃏 Cards', ['whist', 'spades', 'tunk', 'pittypat', 'uno']], ['♠️ Poker', ['poker']], ['🎰 Casino', ['blackjack', 'dom21', 'sicbo']], ['🎲 Dice', ['ceelo', 'craps']], ['🁫 Dominoes', ['dominoes']], ['♟️ Board games', ['chess', 'checkers', 'hoodopoly', 'scrabble']], ['🏀 Street', ['hoops', 'pitch']]];
  function chooseGame(then) { const T = TG() ? TG().GAMES : [], old = $('gPick'); if (old) old.remove();
    let side = S.gameMode === 'regular' ? 'regular' : 'hood', sel = null;
    const entries = () => { const out = []; for (const [gname, ids] of GP_GROUPS) { const L = []; for (const id of ids) {
        if (id === 'whist') L.push({ id, sub: '', icon: '🂡', name: 'Bid Whist', how: 'Partners, books and bids: bid how many books your team takes, call trump (Uptown, Downtown or No Trump), and run the table to 7.' });
        else if (id === 'spades') { L.push({ id, sub: '', icon: '♠', name: 'Spades', how: 'Partners bid how many books they’ll take; spades are always trump. Make your bid, don’t get set, first to the target wins.' }); if (side === 'hood' && side === 'hood') L.push({ id, sub: 'jokers', icon: '🃏', name: 'Spades · Jokers & kitty', how: 'Hood spades: both jokers are in and they’re spades. Big Joker, Little Joker, Deuce of spades, then Ace, King, Queen. 54 cards: 13 each and a 2-card kitty. Whoever has the 2 of clubs swaps 2 cards with the kitty.' }); }
        else { const g = T.find(x => x.id === id); if (!g) continue; const nm = side === 'regular' ? String(g.name).replace(/^Hood /, '') : g.name;
          if (g.sub && id === 'poker') for (const k of Object.keys(g.sub)) L.push({ id, sub: k, icon: g.icon, name: g.sub[k], how: (g.hows && g.hows[k]) || g.how || '' });
          else if (id === 'dominoes') for (const k of Object.keys(TG().DOMS)) L.push({ id, sub: k, icon: g.icon, name: TG().DOMS[k], how: (g.hows && g.hows[k]) || '' });
          else L.push({ id, sub: '', icon: g.icon, name: nm, how: (g.rules ? (side === 'hood' ? g.rules.hood : g.rules.regular) + ' ' : '') + (g.how || '') }); } }
        if (L.length) out.push([gname, L]); } return out; };
    const el = document.createElement('div'); el.id = 'gPick'; document.body.appendChild(el);
    el.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:max(10px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left))';
    const close = () => el.remove();
    const paint = () => { const E = entries(), cur = sel || (() => { for (const [, L] of E) for (const e of L) if (e.id === S.game && (!e.sub || e.sub === (S.gameSub || (e.id === 'dominoes' ? 'prison' : '')))) return e; return E[0][1][0]; })(); sel = cur;
      el.innerHTML = '<div style="width:min(980px,100%);max-height:100%;display:flex;flex-direction:column;background:linear-gradient(160deg,#3b1d6e,#16324f 60%,#0f3d33);border:3px solid #ffcc33;border-radius:18px;box-shadow:0 10px 40px rgba(0,0,0,.6);overflow:hidden;font-family:system-ui;color:#fff">' +
        '<div style="display:flex;align-items:center;gap:8px;padding:10px 12px 6px"><button id="gpBack" class="btn ghost" style="width:auto;padding:6px 12px">‹ Back</button><b style="font:900 19px system-ui;color:#ffcc33;flex:1">Pick a game</b>' +
        ['hood', 'regular'].map(k => '<button data-side="' + k + '" style="border:2px solid #ffcc33;border-radius:20px;padding:7px 14px;font:900 14px system-ui;cursor:pointer;' + (side === k ? 'background:#ffcc33;color:#1a1033' : 'background:rgba(0,0,0,.35);color:#ffcc33') + '">' + (k === 'hood' ? '🏚️ Hood' : '📘 Standard') + '</button>').join('') + '</div>' +
        '<div style="display:flex;gap:10px;padding:0 12px 12px;min-height:0;flex:1">' +
        '<div style="flex:1.4;overflow-y:auto;min-width:0;padding-right:4px">' + E.map(([gname, L]) => '<div style="font:900 14px system-ui;color:#ffe08a;margin:8px 0 5px">' + gname + '</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:9px">' +
          L.map(e => { const on = e === cur, pk = e.id + (e.sub ? '_' + e.sub : ''); return '<button data-g="' + e.id + '" data-s="' + e.sub + '" style="position:relative;padding:0;overflow:hidden;text-align:left;border-radius:14px;cursor:pointer;color:#fff;aspect-ratio:16/10;border:2px solid ' + (on ? '#ffcc33' : 'rgba(255,255,255,.14)') + ';box-shadow:' + (on ? '0 0 0 3px rgba(255,204,51,.35),0 6px 16px rgba(0,0,0,.5)' : '0 4px 12px rgba(0,0,0,.45)') + ';background:#1b1430 url(previews/' + pk + '.jpg) center/cover no-repeat;transform:' + (on ? 'translateY(-2px)' : 'none') + ';transition:transform .15s">' +
            '<span style="position:absolute;inset:auto 0 0 0;padding:16px 8px 6px;background:linear-gradient(transparent,rgba(0,0,0,.88));font:900 13px system-ui;line-height:1.15;text-shadow:0 1px 3px #000">' + e.icon + ' ' + esc(e.name) + '</span></button>'; }).join('') + '</div>').join('') + '</div>' +
        '<div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;background:rgba(0,0,0,.35);border-radius:14px;padding:10px">' +
          '<div id="gpPrev" style="position:relative;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#0b0b14;display:flex;align-items:center;justify-content:center;font-size:64px">' + cur.icon + '</div>' +
          '<b style="font:900 17px system-ui;color:#ffcc33">' + cur.icon + ' ' + esc(cur.name) + ' <small style="font:800 11px system-ui;opacity:.85;color:#fff;background:rgba(255,255,255,.12);border-radius:8px;padding:2px 6px;vertical-align:middle">' + (side === 'hood' ? '🏚️ Hood rules' : '📘 Standard rules') + '</small></b>' +
          '<div style="font-size:13px;line-height:1.35;opacity:.92;overflow-y:auto;flex:1">' + esc(cur.how || '') + '</div>' +
          '<button id="gpPlay" class="btn green" style="font-size:17px">▶ Play ' + esc(cur.name) + '</button></div></div></div>';
      el.querySelector('#gpBack').onclick = () => { sfx('click'); close(); };
      el.querySelectorAll('[data-side]').forEach(b => b.onclick = () => { sfx('click'); side = b.dataset.side; sel = null; paint(); });
      el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { sfx('click'); const E2 = entries(); for (const [, L] of E2) for (const e of L) if (e.id === b.dataset.g && e.sub === b.dataset.s) sel = e; const sc = b.closest('div[style*="overflow-y:auto"]'), y = sc ? sc.scrollTop : 0; paint(); const sc2 = el.querySelector('div[style*="flex:1.4"]'); if (sc2) sc2.scrollTop = y; });
      el.querySelector('#gpPlay').onclick = () => { sfx('click'); S.game = cur.id; if (cur.sub || cur.id === 'spades') S.gameSub = cur.sub; S.gameMode = side; save(); paintHomeGame(); close(); then && then(); };
      previewClip(el.querySelector('#gpPrev'), cur); };
    paint(); }
  // a short clip of the game in the preview box (if there is one for it yet)
  function previewClip(box, e) { if (!box) return; const key = e.id + (e.sub ? '_' + e.sub : ''), u = 'previews/' + key + '.mp4'; box.style.background = '#0b0b14 url(previews/' + key + '.jpg) center/cover no-repeat'; { const im = new Image(); im.onload = () => { for (const n of [...box.childNodes]) if (n.nodeType === 3) n.textContent = ''; }; im.src = 'previews/' + key + '.jpg'; }
    const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.setAttribute('playsinline', ''); v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s';
    v.onloadeddata = () => { v.style.opacity = '1'; try { v.play(); } catch (er) {} }; v.onerror = () => v.remove(); v.src = u; box.appendChild(v); }
  function chooseGameOld(then) {
    const pick = (g, sub) => { S.game = g; if (sub) S.gameSub = sub; save(); paintHomeGame(); then && then(); };
    const T = TG() ? TG().GAMES : [], G0 = id => id === 'whist' ? ['🂡 Bid Whist', 'whist'] : id === 'spades' ? ['♠ Spades', 'spades'] : (g => g ? [g.icon + ' ' + g.name, g.id] : null)(T.find(x => x.id === id));
    const on = id => 'btn' + (S.game === id ? '' : ' ghost');
    const menu = (title, ids) => setTimeout(() => dialog('<h3>' + title + '</h3>', ids.map(G0).filter(Boolean).map(([l, id]) => [l, on(id), () => pick(id)]).concat([['‹ Back', 'btn ghost', () => chooseGame(then)]])), 40);
    dialog('<h3>Which game?</h3><p class="sub">You can switch any time.</p>', [
      ['🏚️ Hood games ▾', 'btn', () => menu('🏚️ Hood games', ['whist', 'spades', 'tunk', 'pittypat', 'ceelo', 'dominoes', 'dom21', 'craps', 'chess', 'checkers', 'hoodopoly', 'scrabble', 'hoops', 'pitch'])],
      ['♠️ Poker ▾', 'btn', () => { const g = T.find(x => x.id === 'poker'); setTimeout(() => dialog('<h3>♠️ Which poker?</h3>', Object.keys(g.sub).map(k => [g.sub[k], 'btn' + (S.game === 'poker' && S.gameSub === k ? '' : ' ghost'), () => pick('poker', k)]).concat([['‹ Back', 'btn ghost', () => chooseGame(then)]])), 40); }],
      ['♟️ Board games ▾', 'btn', () => menu('♟️ Board games', ['chess', 'checkers', 'hoodopoly', 'scrabble'])],
      ['🏀 Hood Hoops', 'btn', () => pick('hoops')],
      ['🪙 Pitchin’ Quarters', 'btn', () => pick('pitch')],
      ['🎰 Casino ▾', 'btn', () => menu('🎰 Casino', ['blackjack', 'dom21', 'craps', 'sicbo'])],
      ['🃏 Card games ▾', 'btn', () => menu('🃏 Card games', ['whist', 'spades', 'uno', 'tunk', 'pittypat', 'blackjack'])],
      ['🎲 Dice games ▾', 'btn', () => menu('🎲 Dice games', ['ceelo', 'craps', 'sicbo'])],
      ['🁫 Dominoes ▾', 'btn', () => { const D = TG().DOMS; setTimeout(() => dialog('<h3>🁫 Which dominoes?</h3><p class="sub">Prison / Street is the main one: double six goes first and you play off all 4 sides.</p>', Object.keys(D).map(k => [(k === 'prison' ? '⭐ ' : '') + D[k], 'btn' + (S.game === 'dominoes' && (S.gameSub || 'prison') === k ? '' : ' ghost'), () => pick('dominoes', k)]).concat([['🁫 Domino 21 (prison blackjack)', 'btn' + (S.game === 'dom21' ? '' : ' ghost'), () => pick('dom21')], ['‹ Back', 'btn ghost', () => chooseGame(then)]])), 40); }],
      ['Cancel', 'btn ghost']]);
  }
  // the computer players talk trash now and then
  setInterval(() => { if (mode !== 'game' || NET.on || document.hidden || Math.random() > 0.35) return; const who = 1 + Math.floor(Math.random() * 3); bubble(who, '💬 ' + esc(trashLine()), 3200); }, 9000);
  function paintHomeGame() { let [lab] = gameLabel(); if (S.gameMode === 'regular') lab = lab.replace(/Hood /, ''); const g = $('hGame'); if (g) g.textContent = lab + (S.gameMode === 'regular' ? ' · standard' : '') + ' · switch'; }
  // the other games: same table, same people, drawn over the 3D scene
  // Every game shows in the public lobby: who's playing what. (Bid Whist and Spades are full online tables people can join;
  // the other games list as live, with watching and joining added game by game.)
  const PRES = { srv: null, info: null };
  function presenceOn() {
    presenceOff(); if (S.set.openSolo === false || !window.P2P) return;
    const nm = S.set.name || 'Player', label = (() => { try { return gameLabel()[0]; } catch (e) { return S.game; } })();
    PRES.info = { ok: true, presence: true, code: 'P' + myPid().slice(0, 10), host: nm, game: S.game, gameName: label, started: true, solo: true, live: 1, bots: 0, open: 0,
      names: [nm, names[1] || '', names[2] || '', names[3] || ''], pids: [myPid(), '', '', ''], seats: ['live', 'bot', 'bot', 'bot'], at: Date.now() };
    const go = () => { if (!PRES.info || PRES.srv) return; try { PRES.srv = P2P.serve('lobby', C => { setTimeout(() => C.close(), 75000); C.onrequest = (op, p) => op === 'info' ? PRES.info : op === 'ask' ? askedToPlay(p) : { ok: false }; }); } catch (e) {} };
    if (P2P.readyNow()) go(); else P2P.ready(15000).then(ok => { if (ok && mode === 'game') go(); });
  }
  /* somebody in the lobby tapped "Ask to play" on your game: say yes and an online table opens with them in it */
  let ASKING = false;
  async function askedToPlay(p) { if (ASKING) return { ok: false, error: 'They’re answering somebody else right now. Try again in a minute.' }; ASKING = true;
    try { const who = esc(String((p && p.name) || 'Somebody').slice(0, 20)); sfx('win');
      const i = await Promise.race([dialog('<h3>🤝 ' + who + ' wants to play with you</h3><p>Start an online table and they jump right in. Empty seats get a computer player.</p>', [['Not now', 'btn ghost'], ['🂡 Bid Whist', 'btn green'], ['♠ Spades', 'btn blue']]), new Promise(r => setTimeout(() => r(-9), 55000))]);
      if (i === -9) { closeDialog(); return { ok: false, error: 'They didn’t answer. Try again or invite them from your friends list.' }; }
      if (i !== 1 && i !== 2) return { ok: false, error: 'They said not right now.' };
      S.game = i === 2 ? 'spades' : 'whist'; save(); paintHomeGame(); goHome(); await new Promise(r => setTimeout(r, 300)); await netCreate();
      for (let k = 0; k < 40 && !NET.code; k++) await new Promise(r => setTimeout(r, 250));
      return NET.code ? { ok: true, code: NET.code } : { ok: false, error: 'Their table didn’t open. Try again.' }; }
    finally { ASKING = false; } }
  async function askToPlay(code, host) { toast('🤝 Asking ' + esc(host || 'them') + ' to play…', 60000); let got = null, found = false;
    try { await P2P.scan('lobby', async C => { try { const x = await C.call('info', {}, 5000); if (x && x.code === code && !found) { found = true; got = await C.call('ask', { name: S.set.name || 'Player', pid: myPid() }, 70000); } } catch (e) { if (found && !got) got = { ok: false, error: 'Lost them. Try again.' }; } finally { C.close(); } }, 8000); } catch (e) { toast('', 1); dialog('<h3>🤝 Ask to play</h3><p>' + esc(e.message) + '</p>'); return; }
    for (let k = 0; k < 280 && found && !got; k++) await new Promise(r => setTimeout(r, 250));
    toast('', 1); if (!found) return dialog('<h3>🤝 Ask to play</h3><p>Couldn’t reach ' + esc(host || 'them') + '. They may have left the game. Tap ↻ Refresh in the Lobby and try again.</p>');
    if (!got || !got.ok) return dialog('<h3>🤝 ' + esc(host || 'They') + '</h3><p>' + esc((got && got.error) || 'No answer.') + '</p>');
    toast('✅ ' + esc(host || 'They') + ' said yes. Pulling up…', 4000); if (NET.code) netLeave(); setTimeout(() => netJoin(got.code), 1500); }
  function presenceOff() { PRES.info = null; if (PRES.srv) { try { PRES.srv.stop(); } catch (e) {} PRES.srv = null; } }
  function startTableGame() {
    RUN++; if (NET.code) netLeave(); newOpponents(); names[0] = S.set.name || 'You';
    mode = 'game'; rebuildScene(); setCam('game'); show('game'); turnSeat = -1;
    for (const id of ['gScore', 'gContract', 'gDock', 'hand']) { const e = $(id); if (e) { e.style.display = 'none'; if (id === 'hand' || id === 'gDock') e.innerHTML = ''; } }
    $('plates').innerHTML = [1, 2, 3].map(i => '<div class="plate" id="pl' + i + '"><span class="nm">' + esc(names[i]) + '</span><span class="tm">' + (S.game === 'dominoes' ? (i === 2 ? 'Partner' : 'Opponent') : '') + (NET.on ? '' : ' · BOT') + '</span></div>').join(''); setTimeout(markBots, 0);
    paintPlates(); paintGadBox();
    TG().play(S.game, S.gameSub); setTimeout(presenceOn, 300);
  }
  const tgApi = {
    inGame: () => mode === 'game', speed: () => SPEED(), difficulty: () => S.set.difficulty, gear: c => window.GEAR ? GEAR.look(c, (S.gear || {})[c]) : {}, deck: () => S.deck, name: l => names[l], bubble: (l, t, ms) => bubble(l, t, ms), sfx, toast, dialog,
    plateText: (l, t) => { const e = document.querySelector('#pl' + l + ' .tm'); if (e) e.textContent = t; }, plateXY: l => l === 0 ? [innerWidth / 2, innerHeight * 0.62] : plateXY(l),
    turn: l => { turnSeat = l; }, hop: l => { if (players[l] && players[l].P) players[l].hop = 1; }, reach: l => { const pl = players[l]; if (pl && pl.P) tween(240, k => pl.reach = Math.sin(k * Math.PI)); },
    state: () => S, save: () => { save(); try { cloudSave(false); } catch (e) {} paintCoins(); }, coinHtml: (n, s2) => coinHtml(n, s2), owner: () => isOwner(),
    coins: n => { S.coins += n; save(); paintCoins(); }, buyIn: n => { if (isOwner() || S.rich) return n; const t = Math.min(n, Math.max(0, S.coins)); S.coins -= t; save(); paintCoins(); return t; }, leave: () => goHome()
  };
  if (TG()) TG().attach(tgApi);
  if (window.PAY) PAY.attach({ url: () => (() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL, owner: () => isOwner(), tok: () => (S.acct && S.acct.tok) || '', who: () => S.acct && S.acct.tok ? 'g' + S.acct.tok.slice(0, 12) : 'd' + S.dev, name: () => S.set.name || 'Player',
    state: () => S, save: () => save(), addCoins: n => { S.coins += n; save(); paintCoins(); }, addBags: n => { S.bags = (S.bags || 0) + n; save(); paintCoins(); cloudSave(true); }, bagHtml: (n, sm) => bagHtml(n, sm), dialog, toast, sfx, openUrl: u => { try { if (window.BWApp && BWApp.openUrl) BWApp.openUrl(u); else window.open(u, '_blank'); } catch (e) { window.open(u, '_blank'); } } });
  const isTableGame = () => TG() && TG().GAMES.some(g => g.id === S.game);
  // Bid Whist and Spades: Hood rules or Regular rules before each game
  const CARD_RULES = {
    whist: { hood: 'Boston (all 13 books) wins the whole game on the spot. If everybody passes, the dealer is stuck and has to bid. Go set and the other team gets your bid. No Trump counts double. Lowest bid is 4.', regular: 'A Boston counts double points instead of winning the game. If everybody passes, deal again. Go set and you lose your bid. No Trump counts double. Lowest bid is 3.',
      set: { hood: { boston: 'win', dealerStuck: true, setRule: 'others', ntDouble: true, minBid: 4 }, regular: { boston: 'double', dealerStuck: false, setRule: 'minus', ntDouble: true, minBid: 3 } } },
    spades: { hood: 'Run a Boston (all 13 books) and you win the whole game right there. Nil is on. 10 bags costs you 100.', regular: 'Standard Spades: no Boston win, just points. Nil is on. 10 bags costs you 100.', set: { hood: { spBoston: true }, regular: { spBoston: false } } } };
  async function pickCardRules() {
    const R = CARD_RULES[S.game]; if (!R) return; const last = S.set['rules_' + S.game] || 'hood';
    if (S.gameMode === 'hood' || S.gameMode === 'regular') { S.set['rules_' + S.game] = S.gameMode; Object.assign(S.set, R.set[S.gameMode]); save(); return true; } // picked from the Hood or Standard side: no asking
    const i = await dialog('<h3>' + (S.game === 'spades' ? '♠ Spades' : '🂡 Bid Whist') + '</h3><p class="sub" style="margin-bottom:6px">Pick the rules for this game.</p><div style="text-align:left;font-size:14px;line-height:1.4"><p><b>🏚️ Hood rules</b><br>' + R.hood + '</p><p><b>📘 Regular rules</b><br>' + R.regular + '</p></div>',
      (last === 'regular' ? [['📘 Regular rules', 'btn'], ['🏚️ Hood rules', 'btn green']] : [['🏚️ Hood rules', 'btn green'], ['📘 Regular rules', 'btn']]).concat([['‹ Back', 'btn ghost']]));
    if (i !== 0 && i !== 1) return false; // Back: picked the wrong game, don't start it
    const m = (last === 'regular' ? ['regular', 'hood'] : ['hood', 'regular'])[i]; S.set['rules_' + S.game] = m; Object.assign(S.set, R.set[m]); save(); return true;
  }
  const NEED = fn => (window.JAIL && JAIL.inJail()) ? toast('⛓️ You’re locked up. Pay bail, make a call, or wait it out.', 3000) : window.TERMS ? TERMS.need(fn) : fn(); // signed in + agreed before anything you play
  $('hPlay').onclick = async () => { sfx('click'); if (window.TERMS && !(TERMS.agreed() && TERMS.signedIn())) { NEED(() => $('hPlay').click()); return; } if (window.DEV && (DEV.banned() || DEV.muted())) { dialog('<p>' + esc(DEV.why()) + '</p>'); return; } if (!(await updateGate())) return; if (isTableGame()) startTableGame(); else { if ((await pickCardRules()) === false) return; if (!(await soloHosted())) startGame(); } };
  // A solo Bid Whist / Spades game runs as an open table on your phone: people in the public lobby can take a computer's seat.
  async function soloHosted() {
    if (S.set.openSolo === false || !window.P2P || !(S.game === 'whist' || S.game === 'spades')) return false;
    if (!P2P.readyNow()) { toast('🌍 Getting your table online…', 7000); if (!(await P2P.ready(7000))) { toast('Couldn’t get online right now, so this game is just you and the computer.', 4000); return false; } toast('', 1); }
    try { if (NET.code) netLeave();
      const r = P2P.hostNew({ pid: myPid(), name: S.set.name || 'You', look: myLookJson(), rules: JSON.stringify(tableRules()), solo: true });
      netReset(r.table.code, r.tok, 0, true, r.table); NET.p2p = true; NET.hostObj = r.H; NET.conn = null;
      const j = await netCall('start'); netTake(j.table); netBegin(); setTimeout(() => toast('🌍 Your table is in the Lobby: people can take a computer’s seat.', 3500), 1500); return true;
    } catch (e) { p2pDrop(); NET.code = ''; return false; }
  }
  function tableRules() { return S.game === 'spades' ? { game: 'spades', target: S.set.spTarget, spBoston: !!S.set.spBoston, mode: S.set.rules_spades || 'hood' } : { minBid: S.set.minBid, dealerStuck: S.set.dealerStuck, ntDouble: S.set.ntDouble, boston: S.set.boston, setRule: S.set.setRule, target: S.set.target, mode: S.set.rules_whist || 'hood' }; }
  if ($('hGame')) $('hGame').onclick = () => { sfx('click'); chooseGame(); };
  // the cast: a real picture of the 3D people from the game (snapped once with the game's own camera), not drawings
  let CASTPIC = '';
  function castShot() { if (CASTPIC || !R || !W3 || !window.MAYA || !MAYA.ready) return CASTPIC; try {
      const sc = W3.group([0, 0, 0], [0, 0, 0], []), m = W3.m, G = G3, rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(4242);
      const wall = W3.canvasTex('castWall', 512, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#2a0f2e'); g.addColorStop(1, '#0b1a2a'); x.fillStyle = g; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,204,51,' + Math.random() * 0.12 + ')'; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 30, 0, 7); x.fill(); } });
      sc.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: wall, unlit: true }), [0, 6, -4], [0, 0, 0], [40, 16, 0.2])); sc.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat('#1a1424'), [0, -0.05, 2], [0, 0, 0], [40, 0.1, 14]));
      for (let i = 0; i < 6; i++) { const look = ANIME.randomLook(rnd); look.g = i % 2 ? 'boy' : 'girl'; ANIME.fixLook && ANIME.fixLook(look); const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0]; const g = W3.group([-6.25 + i * 2.5, 0, (i % 2) * 0.8], [0, (i - 2.5) * -0.12, 0]); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); sc.kids.push(g); }
      const keep = { pos: R.cam.pos.slice(), at: R.cam.at.slice(), fov: R.cam.fov }; R.cam.pos = [0, 4, 15]; R.cam.at = [0, 3, 0]; R.cam.fov = 38 * Math.PI / 180; R.render(sc);
      const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'), src = R.canvas, sw = src.width, sh = src.height, ar = 2, cw = Math.min(sw, sh * ar), ch = cw / ar; x.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 0, 1024, 512);
      x.font = '900 64px Impact, sans-serif'; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = '#000'; x.strokeText('HOOD LEGENDS', 512, 76); x.fillStyle = '#ffcc33'; x.fillText('HOOD LEGENDS', 512, 76);
      R.cam.pos = keep.pos; R.cam.at = keep.at; R.cam.fov = keep.fov; R.render(scene); CASTPIC = c.toDataURL('image/jpeg', 0.86);
      const img = new Image(); img.onload = () => { try { W3.texCache.poster = R.texture(img); rebuildScene(); } catch (e) {} }; img.src = CASTPIC; } catch (e) { console.log('cast', e); } return CASTPIC; }
  setTimeout(castShot, 7000);
  if ($('hCast')) $('hCast').onclick = () => { sfx('click'); const pic = castShot(); dialog('<h3>The cast</h3>' + (pic ? '<img src="' + pic + '" style="width:min(86vw,640px);border-radius:12px">' : '<p>The cast is getting ready. Try again in a few seconds.</p>') + '<p class="sub">This is how everybody looks in the game. Make your own look in the Closet.</p>', [['Cool', 'btn']]); };
  if ($('hAcct')) $('hAcct').onclick = () => { sfx('click'); acctMenu(); };
  $('hFriends').onclick = () => { sfx('click'); NEED(friendsMenu); };
  $('hLobby').onclick = () => { sfx('click'); NEED(publicLobby); };
  // sharing a link: just the link, or the link with a picture or video the player picks from their phone
  function shareOut(text, copied) {
    const plain = () => { try { if (window.BWApp && BWApp.share) { BWApp.share(text); return; } } catch (e) {} if (navigator.share) { navigator.share({ text }).catch(() => {}); return; } try { navigator.clipboard.writeText(text); toast(copied || 'Link copied. Paste it anywhere.'); } catch (e) { dialog('<h3>Share</h3><p style="word-break:break-all">' + esc(text) + '</p>', [['OK', 'btn']]); } };
    const app = !!(window.BWApp && BWApp.sharePick), web = !app && !!(navigator.canShare && window.File && (() => { try { return navigator.canShare({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch (e) { return false; } })());
    if (!app && !web) return plain();
    dialog('<h3>Share</h3><p class="sub">Send just the link, or put your own picture or video with it.</p>', [['🔗 Just the link', 'btn', plain], ['📷 Add my picture or video', 'btn green', () => {
      if (app) { try { BWApp.sharePick(text); } catch (e) { plain(); } return; }
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*,video/*';
      inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const d = { files: [f], text }; try { if (navigator.canShare(d)) navigator.share(d).catch(() => {}); else { toast('Your phone can’t share that file here. Sending just the link.'); plain(); } } catch (e) { plain(); } };
      inp.click(); }], ['Cancel', 'btn ghost']]);
  }
  window.__bwShareOut = shareOut;
  // share the game anywhere: the link opens the app if they have it, or downloads it on Android
  if ($('hShare')) $('hShare').onclick = () => { sfx('click'); const link = 'https://allmodsakakrooklyn.github.io/traphousecasino/', text = 'Come play Trap House Casino with me 🃏🎲 Spades, Bid Whist, Tunk, poker, Cee-lo & more. Tap to get it: ' + link;
    shareOut(text); };
  $('hCloset').onclick = () => { sfx('click'); openEditor('closet'); };
  $('hTable').onclick = () => { sfx('click'); edTab = 'item1'; TABPICK = false; openEditor('table'); };
  $('hDecks').onclick = () => { sfx('click'); openEditor('decks'); };
  if ($('hGarage')) $('hGarage').onclick = () => { sfx('click'); openEditor('garage'); };
  if ($('hPets')) $('hPets').onclick = () => { sfx('click'); openEditor('pets'); };
  if ($('hHang')) $('hHang').onclick = () => { sfx('click'); NEED(() => HANG.menu()); };
  if ($('hPools')) $('hPools').onclick = () => { sfx('click'); NEED(() => THEATER.poolMenu()); };
  if ($('hMovies')) $('hMovies').onclick = () => { sfx('click'); NEED(() => THEATER.menu()); };
  // the main menu has three sides: hang-out spots on the left, playing in the middle, your stuff on the right (the camera turns)
  // (HPAGE lives up top with the scene)
  function homePage(n) { HPAGE = n; const show2 = (id, on) => { const e = $(id); if (e) e.style.display = on ? '' : 'none'; };
    show2('hPageL', n === -1); show2('hPageLL', n === -1); show2('hPageR', n === 1); show2('hBlocks', false); try { if (window.CITY && CITY.homePage) CITY.homePage(n); } catch (e) {} const mid = document.querySelector('#home .menu:not(.hPage):not(#hPageLL)'); if (mid) mid.style.display = n === 0 ? '' : 'none';
    const L = $('hArrL'), Rr = $('hArrR'); if (L) { L.style.display = n === -1 ? 'none' : ''; L.querySelector('small').textContent = n === 1 ? 'Play' : 'Hang out'; }
    if (Rr) { Rr.style.display = n === 1 ? 'none' : ''; Rr.querySelector('small').textContent = n === -1 ? 'Play' : 'Your stuff'; }
    for (const sel of ['#home .lvl', '#home .logo', '#hFr']) { const e = document.querySelector(sel); if (e) e.style.display = n === 0 ? '' : 'none'; } // the friends box, the logo and the stats only live on the middle page
    if (window.FRONT) FRONT.lotOn(mode === 'home' && n === -1);
    if (n === 1 && window.HOUSEIN && !HOUSEIN.yardOn()) { S.room = 'hs_crack0'; S.own = S.own || {}; S.own['room:hs_crack0'] = 1; save(); YARD = 0; } // everybody starts with a spot
    if (mode === 'home') { const was = YARD; if ((n === 1) !== !!was && window.HOUSEIN && HOUSEIN.yardOn()) rebuildScene(); if (n === 1 && window.HOUSEIN) HOUSEIN.paintCard(); setCam(n === -1 ? 'homeL' : n === 1 ? 'homeR' : 'home'); } }
  if ($('hArrL')) $('hArrL').onclick = () => { sfx('click'); homePage(Math.max(-1, HPAGE - 1)); };
  if ($('hArrR')) $('hArrR').onclick = () => { sfx('click'); homePage(Math.min(1, HPAGE + 1)); };
  for (const b of document.querySelectorAll('#hPageL [data-spot]')) b.onclick = () => { sfx('click'); NEED(() => { if (window.THEATER) THEATER.enter(b.dataset.spot); }); };
  if (window.FRONT) FRONT.attach({ state: () => S, pid: () => myPid(), name: () => S.set.name || 'Player', lookJson: () => myLookJson(), carPack: () => window.CARS ? CARS.pack(S.car) : {}, fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, signedIn: () => !!(S.acct && S.acct.tok), rebuild: () => { if (FRONTON) rebuildScene(); } });
  // tap somebody in the lot: their card (record, add friend, mute, block, report)
  { const cv = document; if (cv) { let dn = null; cv.addEventListener('pointerdown', e => { dn = e.target && (e.target.id === 'gl' || e.target.id === 'home') ? [e.clientX, e.clientY] : null; }); cv.addEventListener('pointerup', e => { if (!dn || Math.hypot(e.clientX - dn[0], e.clientY - dn[1]) > 10 || !FRONTON || HPAGE !== -1 || !window.FRONT) return; const p = FRONT.picks(e.clientX, e.clientY, R); if (p && window.PROFILE) PROFILE.mini({ pid: p.pid, name: p.name, look: (() => { try { return JSON.parse(p.look); } catch (x) { return null; } })(), game: S.game }); }); } }
  if (window.HOUSEIN) HOUSEIN.attach({ state: () => S, save: () => save(), toast, sfx, R: () => R, goHome: () => goHome(), openEditor: k => openEditor(k), camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; },
    scene: () => scene, W3: () => W3, decorOpen: () => mode === 'closet' && edKind === 'decor', yardHome: () => mode === 'home' && HPAGE === 1 && !$('dlg').classList.contains('on'), fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '',
    enterHouse: () => { endTry(false); closeDialog(); mode = 'housein'; show('hangScr'); rebuildScene(); } });
  if ($('hHouse')) $('hHouse').onclick = () => { sfx('click'); openEditor('house'); };
  if ($('hLegal')) $('hLegal').onclick = () => { sfx('click'); legalPage(); };
  if ($('hCast2')) $('hCast2').onclick = () => { if ($('hCast')) $('hCast').click(); };
  { let sx = null; const h = $('home'); if (h) { h.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true }); h.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 90) homePage(Math.max(-1, Math.min(1, HPAGE + (dx > 0 ? -1 : 1)))); }, { passive: true }); } }
  $('hSet').onclick = () => { sfx('click'); openSettings(); };
  $('hRules').onclick = () => { sfx('click'); showRules(); };

  // ---------- CLOSET / TABLE / DECKS ----------
  let edKind = 'closet', edTab = 'hair';
  const CLOSET_TABS = [['g', 'Boy / girl'], ['skin', 'Skin (40)'], ['hair', 'Hair'], ['hairColor', 'Hair color'], ['eyes', 'Eye color'], ['eyeStyle', 'Eye shape'], ['eyeItem', 'Eyes (500)'], ['eyeSize', 'Eye size'], ['nose', 'Nose'], ['lips', 'Lips'], ['glasses', 'Shades (96)'], ['tats', 'Face tats'], ['mouth', 'Smile'], ['face', 'Mouth & face (500)'], ['outfit', 'Outfit (500)'], ['shoes', '👟 Shoes (100)'], ['color', 'Color'], ['color2', 'Accent'], ['hat', 'Hats (500)'], ['earrings', 'Earrings (500)'], ['earSide', 'Earring side'], ['pierce', 'Piercings (100)'], ['necklace', 'Chains (500)'], ['wrist', 'Watches & wrist (500)']];
  const TABLE_TABS = [['item1', '🌿🥃 Table stuff'], ['gad1', '🎒 Gadget 1'], ['gad2', '🎒 Gadget 2'], ['room', 'Place (50)'], ['felt', 'Table color'], ['extras', '🛒 Extras']].concat(window.GEAR ? GEAR.ORDER.map(k => [k, GEAR.G[k].name]) : []);
  const PET_TABS = window.PETS ? PETS.ORDER.map(k => [k, PETS.G[k].name]) : [];
  const GARAGE_TABS = window.CARS ? (CARS.CLASSES || []).map(([c, nm]) => ['c_car:' + c, nm + ' (' + CARS.G.c_car.list.filter(x => (x[3].cls || 'sedan') === c && !(window.BOOTLEG && BOOTLEG.is('c_car', x[0]))).length + ')'])
    .concat(CARS.ORDER.filter(k => k !== 'c_car' && !CARS.G[k].mod).map(k => [k, CARS.G[k].name + ' (' + CARS.G[k].list.filter(x => !(window.BOOTLEG && BOOTLEG.is(k, x[0]))).length + ')'])).concat([['mods', '🔧 Mods']]) : [];
  const HOUSE_TABS = (window.PLACES && PLACES.RUNGS || []).map(([k, n]) => ['room:' + k, n]);
  const gKey = t => t === 'mods' ? 'mods' : String(t).split(':')[0], gCls = t => String(t).split(':')[1] || '';
  // the closet and the garage are split in sections so the tabs aren't one long jumble: pick a section, then its tabs
  const ED_GROUPS = {
    closet: [['👤 Basics', ['g', 'skin', 'hair', 'hairColor', 'eyes', 'eyeStyle', 'eyeSize', 'nose', 'lips', 'mouth', 'tats']], ['👕 Clothes', ['outfit', 'shoes', 'color', 'color2', 'hat']], ['💎 Jewelry & extras', ['necklace', 'earrings', 'earSide', 'wrist', 'pierce', 'face', 'glasses', 'eyeItem']]],
    garage: [['🚗 Cars', t => t.indexOf('c_car:') === 0], ['🎨 Paint & look', ['c_paint', 'c_tint', 'c_decal', 'c_plate', 'c_lights', 'c_grill', 'c_mirror', 'c_spoiler']], ['🛞 Wheels & ride', ['c_rims', 'c_tires', 'c_ride', 'c_exhaust']], ['✨ Glow, sound & mods', ['c_glow', 'c_spk', 'c_amp', 'c_extra', 'mods']]] };
  const inGroup = (G, t) => typeof G[1] === 'function' ? G[1](t) : G[1].includes(t);
  let edGroup = { closet: 0, garage: 0 }, TABPICK = false;
  // when you pick a car: a little card on the left with what that car does (just the trunk for now)
  function carCard(v) {
    let c = $('carCard'); const it = window.CARS && CARS.byId('c_car', v); if (!it) { if (c) c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'carCard'; c.style.cssText = 'position:fixed;left:12px;top:30%;z-index:30;width:190px;background:rgba(14,10,22,.94);border:1px solid rgba(255,211,90,.55);border-radius:14px;padding:10px 12px;color:#fff;font:600 13px system-ui;box-shadow:0 8px 24px rgba(0,0,0,.5);pointer-events:none'; document.body.appendChild(c); clearInterval(carCard.t); carCard.t = setInterval(() => { if (mode !== 'garage') { const x = $('carCard'); if (x) x.remove(); clearInterval(carCard.t); } }, 500); }
    const cls = (CARS.CLASSES.find(x => x[0] === (it[3].cls || 'sedan')) || ['', ''])[1];
    c.innerHTML = '<div style="font-weight:900;color:#ffd35a;margin-bottom:4px">' + esc(it[1]) + '</div><div style="opacity:.8;font-size:12px;margin-bottom:6px">' + esc(cls) + '</div><div style="font-weight:800">What it does</div><div>🧳 Trunk holds <b>' + coinHtml(CARS.trunkOf({ c_car: v }), 1) + '</b></div><div style="opacity:.75;font-size:11px;margin-top:4px">Money in the trunk is safe from stickup kids.</div>';
  }
  function openEditor(kind) {
    endTry(false); edKind = kind; if (kind === 'decor' && window.HOUSEIN) HOUSEIN.hideUI(true); mode = kind === 'decor' ? (window.HOUSEIN && HOUSEIN.yardOn() ? 'closet' : 'housein') : kind === 'house' ? 'closet' : kind === 'table' ? 'table' : kind === 'garage' ? 'garage' : kind === 'pets' ? 'pets' : 'closet';
    if (kind === 'garage') setTimeout(() => carCard(CARS.cfgOf(S.car).c_car), 50);
    rebuildScene(); setCam(kind === 'table' ? 'table' : kind === 'garage' ? 'garage' : kind === 'pets' ? 'pets' : 'closet');
    show('edit'); paintCoins();
    $('eTitle').textContent = { decor: '🛋️ Decorate', house: '🏠 Houses', closet: 'Closet', table: 'Your table', decks: 'Card decks', garage: '🚗 Garage', pets: '🐶 Pets' }[kind];
    const tabs = kind === 'decor' ? (window.HOUSE3D ? HOUSE3D.KINDS.map(k => [k[0], k[1]]) : []) : kind === 'house' ? HOUSE_TABS : kind === 'closet' ? CLOSET_TABS : kind === 'table' ? TABLE_TABS : kind === 'garage' ? GARAGE_TABS : kind === 'pets' ? PET_TABS : [];
    if (!tabs.some(t => t[0] === edTab)) edTab = tabs.length ? tabs[0][0] : '';
    $('eTabs').style.display = tabs.length ? '' : 'none';
    const GR = ED_GROUPS[kind]; let shown = tabs;
    if (GR) { let gi = GR.findIndex(G => inGroup(G, edTab)); if (gi < 0) gi = edGroup[kind] || 0; edGroup[kind] = gi; shown = typeof GR[gi][1] === 'function' ? tabs.filter(t => GR[gi][1](t[0])) : GR[gi][1].map(k => tabs.find(t => t[0] === k)).filter(Boolean); const left = tabs.filter(t => !GR.some(G => inGroup(G, t[0]))); if (gi === GR.length - 1) shown = shown.concat(left); }
    let eg = $('eGroups'); if (!eg) { eg = document.createElement('div'); eg.id = 'eGroups'; eg.className = 'edGroups'; $('eTabs').parentNode.insertBefore(eg, $('eTabs')); }
    eg.style.display = GR ? '' : 'none'; eg.innerHTML = GR ? GR.map((G, i) => '<button class="edGrp' + (i === edGroup[kind] ? ' on' : '') + '" data-g="' + i + '">' + G[0] + '</button>').join('') : '';
    // lots of tabs: one button with the tab you're on; tap it and every tab opens in a neat grid (no sliding sideways)
    if (shown.length > 6 && !TABPICK) { const cur = shown.find(t => t[0] === edTab) || shown[0]; $('eTabs').innerHTML = '<button class="tab on tabPick" data-pick="1">' + cur[1] + ' <b style="margin-left:4px">▾</b> <small style="opacity:.75;font-weight:600">' + (shown.length - 1) + ' more</small></button>'; }
    else $('eTabs').innerHTML = shown.map(t => '<button class="tab' + (t[0] === edTab ? ' on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>').join('');
    $('eGrid').style.display = TABPICK ? 'none' : ''; { const pk = $('eTabs').querySelector('[data-pick]'); if (pk) pk.onclick = () => { sfx('click'); TABPICK = true; openEditor(kind); }; }
    for (const b of $('eTabs').querySelectorAll('[data-t]')) b.onclick = () => { sfx('click'); edTab = b.dataset.t; TABPICK = false; openEditor(kind); };
    for (const b of eg.querySelectorAll('[data-g]')) b.onclick = () => { sfx('click'); TABPICK = false; const gi = +b.dataset.g; edGroup[kind] = gi; const first = tabs.find(t => inGroup(GR[gi], t[0])); if (first) edTab = first[0]; openEditor(kind); };
    paintGrid();
  }
  let LOOKS = null;
  const lookKey = a => String(a[2] || a[0]).replace(/:\d+$/, '') + (window.BAGS && BAGS.is && BAGS.is(gridCat, a[0]) ? '|bag' : window.BOOTLEG && BOOTLEG.is && BOOTLEG.is(gridCat, a[0]) ? '|boot' : ''); // bag stuff never comes free with coin stuff
  const COLORWORDS = /^(Gold|Silver|Iced-out|Iced|Rose gold|Platinum|Black|Big gold|Tiny silver|Double gold|Double iced|Two-tone|White gold|Brown|Red|Purple|Pink|Blue|Green|Rose|Iced-out gold|Iced-out silver|Gold & \w+|[\w-]+ & \w+(?: \w+)?)\s+/i;
  const lookName = (n, many) => { n = String(n).replace(/\s*\((right|both wrists|left)\)$/, ''); if (!many) return n; const m = n.replace(COLORWORDS, '').replace(/^&\s*\S+\s*/, '').trim() || n; return m.charAt(0).toUpperCase() + m.slice(1); };
  const ICONS = { cross: '✝️', dollar: '💲', mic: '🎤', crown: '👑', crown2: '👑', crowns: '👑', moneybag: '💰', ankh: '☥', spade: '♠️', dice: '🎲', leaf: '🍃', lion: '🦁', heart: '❤️', star: '⭐', lock: '🔒', key: '🔑', skull: '💀', bolt: '⚡', moon: '🌙', sun: '☀️', eye: '👁️', hand: '✋', fist: '✊', rose: '🌹', diamond: '💎', gem: '💎', medallion: '🏅', bullet: '🔫', nameplate: '🔤', piece: '🧩', dagger: '🗡️', feather: '🪶', snake: '🐍', flower: '🌸', clover: '🍀', pearl: '🦪', pearls2: '🦪', tassel: '🎐', wings: '🪽', spike: '📌', spikes: '📌', horns2: '😈', halo2: '😇', tiara2: '👸', fitted: '🧢', snap: '🧢', trucker: '🧢', beanie2: '🧶', pombeanie: '🧶', bucket: '👒', durag: '🧣', wave: '🧣', fedora: '🎩', tophat2: '🎩', kangol: '🧢', cowboy: '🤠', visor2: '🧢', skimask: '🥷', turban: '👳', beret2: '🎨', headband2: '🎀', bandana2: '🧣', hardhat: '⛑️', sailorcap: '⚓', viking: '🪖', flowercrown: '💐', bunny2: '🐰', catears: '🐱',
    grillz: '😬', grillzfull: '😬', grillzdia: '😬', grillzfulldia: '😬', pavegrillz: '😬', fangs: '🧛', fangsdia: '🧛', goldtooth: '🦷', goldtoothdia: '🦷', diamondtooth: '🦷', cig: '🚬', joint: '🍃', blunt: '🍃', cigar: '🚬', toothpick: '🪥', straw: '🥤', tongue: '👅', lipring: '💍', icedlipring: '💍', lipstick: '💄', gloss: '💋', mustache: '🥸', goatee: '🧔', beard: '🧔', stubble: '🧔', scar: '🩹', bandaid: '🩹', tear: '💧', septum: '💍', nosestud: '💎', snakebites: '💍',
    pres: '⌚', round: '⌚', diver: '⌚', octa: '⌚', tonneau: '⌚', icedpres: '⌚', icedocta: '⌚', chrono: '⌚', digital: '⌚', smart: '⌚', ladies: '⌚', cuban: '⛓️', icedcuban: '⛓️', tennis: '💎', rope: '🪢', figaro: '⛓️', bangle: '⭕', bangles: '⭕', cuff: '⭕', handchain: '⛓️', charm: '🍀', rosary: '📿', beads: '📿', cord: '➰', chain: '⛓️', chaindrop: '⛓️', tags2: '🏷️', choker2: '🎀',
    stud: '💎', sqstud: '🔷', hoop: '⭕', bighoop: '⭕', huggie: '⭕', chandelier: '✨', drop: '💧', ring: '💍', bar: '➖', triple: '💎' };
  function itemIcon(cat, a) { const sp = String(a[2] || '').split(':'), w = sp[1] || '', extra = sp[2] || ''; const ic = (cat === 'necklace' && ICONS[extra]) || ICONS[w] || ICONS[extra];
    return ic || ({ necklace: '📿', earrings: '💎', wrist: '⌚', face: '😬', hat: '🧢', glasses: '🕶️', pierce: '💍' }[cat] || '✨'); }
  function optHtml(on, locked, inner, p, data) { if (gridCat && window.BOOTLEG && BOOTLEG.isSecret && !isOwner()) { const ms = /data-v="([^"]*)"/.exec(data || ''); if (ms && BOOTLEG.isSecret(gridCat, ms[1].replace(/&amp;/g, '&'))) return ''; } if (gridCat && window.BOOTLEG && locked) { const mv = /data-v="([^"]*)"/.exec(data || ''); if (mv && BOOTLEG.is(gridCat, mv[1].replace(/&amp;/g, '&'))) return ''; } let gs = ''; if (window.GEARSTAT && edKind === 'closet' && GEARSTAT.CATS[gridCat]) { const mv = /data-v="([^"]*)"/.exec(data || ''); if (mv) gs = GEARSTAT.badge(gridCat, mv[1].replace(/&amp;/g, '&')); } const tp = tilePic(data, inner); return '<button class="opt' + (on ? ' on' : '') + (locked ? ' locked' : '') + (p < 0 ? ' bagOpt' : '') + (gs ? ' gsOpt' : '') + '" ' + data + '>' + gs + tp + inner + (locked ? '<span class="price' + (p < 0 ? ' bagPrice' : '') + '">' + costHtml(p, 1) + '</span>' : '') + '</button>'; }
  let gridCat = '';
  // table stuff: smoking, drinking and everything else, each in its own list (blunts and papers first). Every one gets a real picture of the 3D piece.
  let ITEMCAT = 'smoke', ITEMSPOT = 0; const ICATS = [['smoke', '🌿 Smoking'], ['drink', '🥃 Drinking'], ['other', '🎲 Everything else']];
  const SMOKE = ['blunt', 'tobacco', 'joint', 'tray', 'cigarillo', 'cigar', 'weed', 'lighter', 'ashtray', 'cigs', 'cigcarton', 'bong', 'hookah', 'vape', 'dab', 'snuff', 'meth'], DRINK = ['mug', 'soda', 'redcup', 'water', 'lemonade', 'beer', 'beercan', 'forty', 'whiskey', 'vodka', 'tequila', 'cognac', 'champagne', 'shot', 'rocks', 'wineglass', 'lean', 'wine', 'rum', 'gin', 'moonshine', 'sake', 'pitcher', 'cocktail', 'beerpong', 'keg', 'boxwine', 'malt', 'jello', 'flask', 'cooler', 'bottleService'];
  const itemBase = v => String(v).startsWith('x:') ? String(v).split(':')[1] : String(v), itemCat = (v, nm) => SMOKE.includes(itemBase(v)) ? 'smoke' : DRINK.includes(itemBase(v)) ? 'drink' : /cigar|ashtray|blunt|joint|bong|hookah|lighter|pipe|vape|smok|rolling|papers|kush|backwood|swisher/i.test(nm || '') ? 'smoke' : /champagne|cognac|whiskey|whisky|vodka|tequila|bottle|wine|cup|glass|beer|liquor|rum|gin|drink|lean|chalice|goblet|flute|decanter|henny|ice bucket/i.test(nm || '') ? 'drink' : 'other', itemRank = (v, nm) => { const b = itemBase(v), i = SMOKE.indexOf(b), j = DRINK.indexOf(b), n = String(nm || ''), top = /^blunt/i.test(n) ? 0 : /blunt wrap|papers/i.test(n) ? 1 : /rolling tobacco/i.test(n) ? 2 : /^joint/i.test(n) ? 3 : -1; return top >= 0 ? top * 100 + (parseInt((n.match(/#(\d+)/) || [])[1]) || 0) : (i >= 0 ? i : j >= 0 ? j : 60) * 100 + 400 + (parseInt((n.match(/#(\d+)/) || [])[1]) || 0); };
  const IPIC = {}; let camKept = null;
  // pictures for every old item in the closet and the garage: a real render of you wearing it (or the car with that part), made as the tiles scroll into view
  const NOPIC = { g: 1, skin: 1, hairColor: 1, eyes: 1, eyeSize: 1, earSide: 1, color: 1, color2: 1 };
  function tilePic(data, inner) { try { if (edKind !== 'closet' && edKind !== 'garage' && edKind !== 'pets') return ''; if (edKind === 'pets' && (/<img/.test(inner || '') || (edTab !== 'p_pet' && /class="sw"/.test(inner || '')))) return ''; if (edKind === 'closet' && (/<img|font-size:22px/.test(inner || '') || (edTab !== 'shoes' && /class="sw"/.test(inner || '')))) return ''; if (edKind === 'garage' && (/<img/.test(inner || '') || /paint|col|tint|glow|plate|neon|sw$/.test(gKey(edTab)))) return ''; const mv = /data-v="([^"]*)"/.exec(data || ''); if (!mv) return ''; const v = mv[1].replace(/&amp;/g, '&');
      const key = edKind === 'garage' ? (/\|/.test(v) ? '' : gKey(edTab)) : edTab; if (!key || NOPIC[key] || v === 'none') return ''; const pk = (PIC2D(key) ? 'c2d' : edKind) + '|' + key + '|' + v;
      if (PIC2D(key)) { const u = TP2N++ < 40 ? ITEMPIC.url(key, v, S.look, k => ICONS[k] || '') : ''; if (u) IPIC['t_' + pk] = u; } // drawn flat, like the weed pictures: no waiting
      return '<img class="tpic" data-pk="' + esc(pk) + '" src="' + (IPIC['t_' + pk] || 'data:image/gif;base64,R0lGODlhAQABAAAAACw=') + '" style="width:60px;height:60px;display:block;margin:0 auto 3px;border-radius:9px;background:#2a2238">'; } catch (e) { return ''; } }
  // house decor pictures: each piece drawn in its own colors (couch, TV, rug, art, lamp, plant, bar, speaker, wall, floor), five styles each
  function decorPic(k, it) { const ck = 'dc_' + it[0]; if (IPIC[ck]) return IPIC[ck]; try { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), st = it[2], A1 = it[3], A2 = it[4], R = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); }, E = (a, b, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); };
      const bg = x.createLinearGradient(0, 0, 0, 96); bg.addColorStop(0, '#3a2f4f'); bg.addColorStop(1, '#1d1828'); x.fillStyle = bg; x.fillRect(0, 0, 96, 96); R(0, 74, 96, 22, '#2a2238'); E(48, 84, 36, 5, 'rgba(0,0,0,.35)');
      if (k === 'd_couch') { const w = st === 4 ? 76 : st === 2 ? 56 : 66, l = 48 - w / 2; R(l, 44, w, 20, A1); R(l, 34, w, 14, A1); R(l - 5, 40, 8, 24, A2); R(l + w - 3, 40, 8, 24, A2); R(l + 3, 48, w - 6, 6, 'rgba(255,255,255,.12)'); if (st === 0) { x.fillStyle = 'rgba(200,230,255,.25)'; x.fillRect(l - 5, 32, w + 10, 32); } if (st === 4) R(l + w - 18, 44, 22, 26, A1); R(l + 2, 64, 4, 8, '#222'); R(l + w - 6, 64, 4, 8, '#222'); }
      else if (k === 'd_tv') { if (st === 0) { R(26, 54, 44, 18, '#7a5a3a'); R(30, 26, 36, 28, A1); R(34, 30, 28, 20, '#1e3a5f'); } else if (st === 4) { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { R(12 + i * 25, 18 + j * 22, 23, 20, A1); R(14 + i * 25, 20 + j * 22, 19, 16, ['#1e3a8a', '#7c3aed', '#0e7490'][(i + j) % 3]); } } else { const w = st === 3 ? 74 : 62; R(48 - w / 2, 22, w, 38, st === 3 ? '#ddd' : A1); R(48 - w / 2 + 3, 25, w - 6, 32, st === 3 ? '#fafafa' : '#1e3a8a'); x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.moveTo(48 - w / 2 + 6, 28); x.lineTo(48, 28); x.lineTo(48 - w / 2 + 6, 50); x.fill(); R(44, 60, 8, 12, A2); } }
      else if (k === 'd_rug') { x.save(); x.translate(48, 70); x.scale(1, 0.38); if (st === 3) E(0, 0, 42, 42, A1); else R(-42, -38, 84, 76, A1); if (st === 1) { x.strokeStyle = A2; x.lineWidth = 6; x.strokeRect(-34, -30, 68, 60); E(0, 0, 14, 14, A2); } if (st === 2) { for (let i = 0; i < 120; i++) R(-40 + Math.random() * 80, -36 + Math.random() * 72, 2, 4, A2); } if (st === 4) { x.fillStyle = A2; x.font = '900 34px Impact'; x.textAlign = 'center'; x.fillText('$', 0, 12); } if (st === 0) E(10, 6, 14, 9, 'rgba(60,40,20,.5)'); x.restore(); }
      else if (k === 'd_art') { R(18, 14, 60, 46, A2); R(22, 18, 52, 38, A1); if (st === 2) { x.strokeStyle = A2; x.lineWidth = 3; x.shadowColor = A2; x.shadowBlur = 8; x.strokeText ? (x.font = '900 18px system-ui', x.textAlign = 'center', x.fillStyle = A2, x.fillText('OPEN', 48, 44)) : 0; x.shadowBlur = 0; } else if (st === 3) { E(48, 37, 15, 15, '#d4af37'); E(48, 37, 4, 4, '#222'); } else if (st === 4) { x.fillStyle = '#86efac'; x.font = '900 28px Impact'; x.textAlign = 'center'; x.fillText('$', 48, 47); } else { R(28, 40, 40, 12, A2); E(58, 28, 6, 6, '#fde68a'); } }
      else if (k === 'd_lamp') { if (st === 4) { R(47, 6, 2, 16, '#999'); for (let i = 0; i < 7; i++) { E(30 + i * 6, 30 + Math.abs(3 - i) * 2, 3, 6, A1); } E(48, 24, 16, 5, A2); } else if (st === 3) { R(10, 66, 76, 4, A1); x.shadowColor = A1; x.shadowBlur = 12; R(10, 66, 76, 4, A1); x.shadowBlur = 0; } else if (st === 2) { R(40, 62, 16, 10, A2); x.fillStyle = A1; x.beginPath(); x.moveTo(42, 62); x.lineTo(46, 24); x.lineTo(50, 24); x.lineTo(54, 62); x.fill(); E(48, 40, 4, 6, '#fde68a'); E(47, 52, 3, 4, '#fde68a'); } else if (st === 1) { R(47, 26, 3, 46, '#555'); E(48, 72, 12, 3, '#444'); x.fillStyle = A1; x.beginPath(); x.moveTo(36, 30); x.lineTo(42, 12); x.lineTo(54, 12); x.lineTo(60, 30); x.fill(); } else { R(47, 6, 2, 22, '#555'); E(48, 32, 6, 7, '#fff3b0'); x.fillStyle = 'rgba(255,240,170,.25)'; x.beginPath(); x.moveTo(48, 32); x.lineTo(20, 74); x.lineTo(76, 74); x.fill(); } }
      else if (k === 'd_plant') { R(38, 56, 20, 16, A2); if (st === 2) { R(46, 22, 4, 36, '#7a5a3a'); for (let i = 0; i < 6; i++) { x.save(); x.translate(48, 24); x.rotate(-1.4 + i * 0.55); E(0, -14, 4, 14, '#2f7a3a'); x.restore(); } } else if (st === 0) { for (let i = 0; i < 4; i++) { x.save(); x.translate(48, 56); x.rotate(-0.7 + i * 0.45); R(-1, -20, 2, 20, '#7a6a3a'); E(0, -20, 4, 2, '#8a6a3a'); x.restore(); } } else if (st === 4) { for (let i = 0; i < 9; i++) E(36 + (i % 3) * 12, 28 + Math.floor(i / 3) * 9, 6, 4, '#4ade80'); x.fillStyle = '#14532d'; x.font = '900 9px system-ui'; x.fillText('$', 46, 40); } else if (st === 3) { for (let i = 0; i < 7; i++) E(30 + i * 6, 36 + (i % 2) * 8, 5, 5, ['#f472b6', '#facc15', '#f87171'][i % 3]); R(47, 42, 2, 16, '#2f7a3a'); } else { for (let i = 0; i < 6; i++) { x.save(); x.translate(48, 58); x.rotate(-0.45 + i * 0.18); E(0, -20, 3, 20, '#3a7a3a'); x.restore(); } } }
      else if (k === 'd_bar') { if (st === 0) { R(26, 44, 44, 28, A1); R(26, 40, 44, 6, '#eee'); } else if (st === 2) { R(12, 46, 72, 26, A1); R(10, 42, 76, 6, A2); for (let i = 0; i < 6; i++) R(18 + i * 11, 18, 6, 22, ['#7c2d12', '#d4af37', '#065f46', '#7f1d1d', '#1e3a8a', '#e5e7eb'][i]); } else if (st === 4) { R(14, 14, 68, 58, A1); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { R(20 + i * 16, 20 + j * 17, 6, 14, '#1f5130'); R(21 + i * 16, 18 + j * 17, 4, 4, '#d4af37'); } } else { R(30, 24, 36, 48, A1); R(33, 27, 30, st === 3 ? 42 : 18, st === 3 ? 'rgba(186,230,253,.6)' : A2); R(60, 40, 3, 10, '#ccc'); } }
      else if (k === 'd_speaker') { const box = (a, b, w, h) => { R(a, b, w, h, A1); E(a + w / 2, b + h * 0.35, w * 0.3, w * 0.3, '#111'); E(a + w / 2, b + h * 0.75, w * 0.18, w * 0.18, '#111'); E(a + w / 2, b + h * 0.35, w * 0.1, w * 0.1, A2); }; if (st === 0) { R(22, 40, 52, 30, A1); E(34, 55, 9, 9, '#111'); E(62, 55, 9, 9, '#111'); R(36, 30, 24, 4, '#555'); } else if (st === 1) { box(14, 20, 20, 52); box(62, 20, 20, 52); } else if (st === 2) { box(24, 46, 48, 26); box(28, 20, 40, 26); } else if (st === 3) box(32, 18, 32, 54); else { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) box(10 + i * 26, 14 + j * 29, 24, 28); } }
      else if (k === 'd_wall' || k === 'd_floor') { const fl = k === 'd_floor'; if (fl) { x.save(); x.setTransform(1, 0, -0.6, 0.55, 30, 40); } R(fl ? 0 : 6, fl ? 0 : 6, fl ? 120 : 84, fl ? 90 : 84, A1);
        if (st === 1) for (let i = 0; i < 8; i++) R((fl ? 0 : 6) + i * 12, fl ? 0 : 6, 2, fl ? 90 : 84, 'rgba(0,0,0,.25)'); else if (st === 2) for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) E(14 + i * 14, 14 + j * 14, 3, 3, A2); else if (st === 3) for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) R(6 + i * 15 + (j % 2) * 7, 6 + j * 9, 13, 7, j % 3 ? A1 : A2); else if (st === 4) { x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 1.5; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(6 + i * 16, 6); x.bezierCurveTo(30 + i * 9, 40, i * 14, 60, 20 + i * 14, 90); x.stroke(); } } else if (fl && st === 2) {} if (fl) x.restore(); }
      IPIC[ck] = c.toDataURL('image/png'); } catch (e) { IPIC[ck] = ''; } return IPIC[ck]; }
  // the emote menu: tap one and see your character do it in a little box before everybody sees it
  window.EMOPREV = (() => { let raf = 0, sc = null, P = null, cv = null, E = null, t0 = 0, pid = 0;
    function stop() { cancelAnimationFrame(raf); raf = 0; sc = null; P = null; }
    function start(canvas, e) { stop(); if (!R || !W3 || !window.EMOTES) return; cv = canvas; E = { e, t0: performance.now(), strain: null, done: 1 }; t0 = performance.now(); const my = ++pid;
      try { const G = G3; sc = W3.group([0, 0, 0], [0, 0, 0], []); sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#2a2238', { unlit: true }), [0, 2, -6], [0, 0, 0], [40, 40, 0.1])); sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#3a3150'), [0, -0.05, 0], [0, 0, 0], [20, 0.1, 20]));
        sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#5a3a22'), [0, 0.6, -0.15], [0, 0, 0], [1.4, 1.2, 1.2])); P = W3.buildPlayer(S.look); P.pos = [0, 1.35, 0]; sc.kids.push(P); } catch (er) { return; }
      const loop = () => { if (my !== pid || !P || !cv.isConnected) { stop(); return; } const s = (performance.now() - t0) / 1000, dur = E.e.dur || EMOTES.DUR[E.e.move] || 3, u = (s % dur) / dur;
        try { P.parts.body.rot = [0, 0, 0]; for (const k in P.parts.bones || {}) P.parts.bones[k].rot = [0, 0, 0]; const mv = EMOTES.MOVES[E.e.move] || EMOTES.MOVES.nod; mv(P, u, (s % dur) * (E.e.spd || 1), -1, E); P.__legE = null;
          const keep = { pos: R.cam.pos.slice(), at: R.cam.at.slice(), fov: R.cam.fov }; R.cam.pos = [2.2, 3.4, 6.2]; R.cam.at = [0, 2.6, 0]; R.cam.fov = 40 * Math.PI / 180; R.render(sc);
          const src = R.canvas, sw = src.width, sh = src.height, q = Math.min(sw, sh); cv.getContext('2d').drawImage(src, (sw - q) / 2, (sh - q) / 2, q, q, 0, 0, cv.width, cv.height); R.cam.pos = keep.pos; R.cam.at = keep.at; R.cam.fov = keep.fov; R.render(scene); } catch (er) {}
        raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop); }
    return { start, stop }; })();
  const TQ = []; let tqOn = false, tObs = null; { const st = document.createElement('style'); st.textContent = '.opt .tpic ~ .ico,.opt .tpic ~ .sw,.opt .tpic ~ span[style*="font-size:22px"]{display:none!important}'; document.head.appendChild(st); }
  // pictures are saved on the phone, so the closet opens with them already there; a new one is only drawn once
  let TDB = null; const tdb = () => TDB || (TDB = new Promise(res => { try { const q = indexedDB.open('thumbs', 1); q.onupgradeneeded = () => q.result.createObjectStore('t'); q.onsuccess = () => res(q.result); q.onerror = () => res(null); } catch (e) { res(null); } }));
  const lookFp = key => { try { const L = Object.assign({}, S.look); delete L[key]; let h = 0; const t = JSON.stringify(L) + (S.car ? JSON.stringify(S.car) : '') + (S.pet ? JSON.stringify(S.pet) : ''); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h.toString(36); } catch (e) { return '0'; } };
  const STDTH = () => edKind === 'closet' && !S.set.thumbMine; // pre-made pictures: a standard character, so they never need redrawing
  const stdLook = () => ({ anime: 1, g: S.look.g || 'boy', skin: 4, hair: S.look.g === 'girl' ? 'bob' : ((ANIME.BOY_HAIR[0] || [])[0] || 'spiky'), hairColor: 0, eyes: 2, eyeStyle: 0, outfit: 'tee', color: 3, color2: 1, hat: 'none', earrings: 'none', necklace: 'none', mouth: 1 });
  const dbKey = pk => pk + '#' + (pk.indexOf('closet|') === 0 && !S.set.thumbMine ? 'std' + (S.look.g || 'boy') : lookFp(pk.split('|')[1]));
  function dbGetMany(keys) { return tdb().then(db => new Promise(res => { if (!db) return res({}); const out = {}; try { const st = db.transaction('t').objectStore('t'); let n = keys.length; if (!n) return res(out); keys.forEach(k => { const r = st.get(k); r.onsuccess = () => { if (r.result) out[k] = r.result; if (!--n) res(out); }; r.onerror = () => { if (!--n) res(out); }; }); } catch (e) { res(out); } })); }
  function dbPut(k, v) { tdb().then(db => { if (!db) return; try { db.transaction('t', 'readwrite').objectStore('t').put(v, k); } catch (e) {} }); }
  function thumbs(g) { try { if (tObs) tObs.disconnect(); TQ.length = 0; const imgs = [...g.querySelectorAll('img.tpic')].filter(im => !IPIC['t_' + im.dataset.pk]); if (!imgs.length) return; if (PIC2D(imgs[0].dataset.pk.split('|')[1])) { startTQ(g); return; }
    const pks = [...new Set(imgs.map(im => im.dataset.pk))], keys = pks.map(dbKey); dbGetMany(keys).then(got => { pks.forEach((pk, i) => { const v = got[keys[i]]; if (v) { IPIC['t_' + pk] = v; document.querySelectorAll('img.tpic[data-pk="' + CSS.escape(pk) + '"]').forEach(x => x.src = v); } }); startTQ(g); }); } catch (e) {} }
  function startTQ(g) { try { const imgs = [...g.querySelectorAll('img.tpic')].filter(im => !IPIC['t_' + im.dataset.pk]); if (!imgs.length) return;
      tObs = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { TQ.push(e.target); tObs.unobserve(e.target); } if (TQ.length && !tqOn) { tqOn = true; requestAnimationFrame(runTQ); } }, { root: g, rootMargin: '200px' }); imgs.forEach(im => tObs.observe(im)); } catch (e) {} }
  function runTQ() { const g0 = $('eGrid'); if (!g0 || !g0.offsetParent || !['closet', 'garage', 'pets'].includes(edKind)) { TQ.length = 0; tqOn = false; return; } const t0 = performance.now(); while (TQ.length && performance.now() - t0 < 24) { const im = TQ.shift(); if (!im.isConnected) continue; const src = thumbOf(im.dataset.pk); if (src) document.querySelectorAll('img.tpic[data-pk="' + CSS.escape(im.dataset.pk) + '"]').forEach(x => x.src = src); }
    try { R.render(scene); } catch (e) {} if (TQ.length) requestAnimationFrame(runTQ); else tqOn = false; }
  const FRAME = k => (window.__FR && window.__FR[k]) || (/^(hair|eyeStyle|eyeItem|nose|lips|glasses|tats|mouth|face|hat|earrings|pierce|grillz|brows|beard)$/.test(k) ? { pos: [1.0, 5.75, 3.3], at: [0, 5.45, 0], fov: 24 } : /^(necklace|chain|pendant|watch|ring|bracelet)/.test(k) ? { pos: [0.9, 4.85, 3.8], at: [0, 4.55, 0], fov: 28 } : k === 'shoes' ? { pos: [1.5, 0.9, 2.4], at: [0, 0.25, 0.1], fov: 26 } : { pos: [1.0, 3.9, 4.8], at: [0, 3.5, 0], fov: 44 });
  function thumbOf(pk) { const ck = 't_' + pk; if (IPIC[ck]) return IPIC[ck]; { const [k0, key0, v0] = pk.split('|'); if (k0 === 'c2d') { const u = ITEMPIC.url(key0, v0, S.look, k => ICONS[k] || ''); if (u) return (IPIC[ck] = u); } } try { if (!R || !W3) return ''; const [kind, key, v] = pk.split('|'), keep = { pos: R.cam.pos.slice(), at: R.cam.at.slice(), fov: R.cam.fov }, sc = W3.group([0, 0, 0], [0, 0, 0], []), G = G3;
      sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#2a2238', { unlit: true }), [0, 2, -6], [0, 0, 0], [40, 40, 0.1])); let c;
      if (kind === 'closet') { const look = Object.assign({}, STDTH() ? stdLook() : S.look, { [key]: v }); if (window.ANIME && ANIME.fixLook) try { ANIME.fixLook(look); } catch (e) {} const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { if (L[0]) L[0].rot = [0, 0, 0]; if (L[1]) L[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0]; const g = W3.group([0, 0, 0], [0, 0.35, 0]); g.kids.push(P); sc.kids.push(g); c = FRAME(key); }
      else if (kind === 'pets') { const cfg = Object.assign({}, PETS.cfgOf(S.pet), { [key]: v }); if (key !== 'p_pet' && PETS.cfgOf(S.pet).p_pet === 'none') cfg.p_pet = (PETS.G.p_pet.list.find(x => x[3] && x[3].kind === 'dog') || PETS.G.p_pet.list[1])[0]; const pet = PETS.build(W3, cfg); sc.kids.push(W3.group([0, 0, 0], [0, 0.6, 0], [pet])); sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#3a3150'), [0, -0.05, 0], [0, 0, 0], [10, 0.1, 10])); c = { pos: [0.75, 0.75, 1.15], at: [0, 0.42, 0], fov: 34 }; }
      else { const cfg = Object.assign({}, CARS.cfgOf(S.car), { [key]: v }); const car = CARS.build(W3, cfg); sc.kids.push(W3.group([0, 0, 0], [0, 0.7, 0], [car])); sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#3a3150'), [0, -0.05, 0], [0, 0, 0], [30, 0.1, 30])); c = /c_rims|c_tires/.test(key) ? { pos: [5.5, 1.4, 4.2], at: [0, 0.7, 0.8], fov: 30 } : { pos: [4.6, 2.3, 5.4], at: [0, 0.9, 0], fov: 32 }; }
      R.cam.pos = c.pos; R.cam.at = c.at; R.cam.fov = c.fov * Math.PI / 180; R.render(sc); const src = R.canvas, sw = src.width, sh = src.height, q = Math.min(sw, sh), cv = document.createElement('canvas'); cv.width = cv.height = 120; cv.getContext('2d').drawImage(src, (sw - q) / 2, (sh - q) / 2, q, q, 0, 0, 120, 120);
      IPIC[ck] = cv.toDataURL('image/jpeg', 0.8); dbPut(dbKey(pk), IPIC[ck]); R.cam.pos = keep.pos; R.cam.at = keep.at; R.cam.fov = keep.fov; } catch (e) { IPIC[ck] = ''; } return IPIC[ck]; }
  // a little picture of every place: the walls, the floor, the card table, and what kind of spot it is
  function placePic(v) { const k = 'pl_' + v; if (IPIC[k]) return IPIC[k]; try { const P = (window.PLACES && PLACES.byId(v)) || {}, n = String(P.name || v).toLowerCase(), c = document.createElement('canvas'); c.width = 144; c.height = 108; const x = c.getContext('2d');
      const ic = /yacht|boat|water/.test(n) ? '🛥️' : /penthouse|sky|roof/.test(n) ? '🏙️' : /club|vip/.test(n) ? '🪩' : /mansion|estate|kingpin/.test(n) ? '🏰' : /diamond/.test(n) ? '💎' : /gold/.test(n) ? '🪙' : /money|cash|stack/.test(n) ? '💵' : /cigar/.test(n) ? '🚬' : /jewel/.test(n) ? '💍' : /prison|cell|jail/.test(n) ? '🚔' : /basement/.test(n) ? '🕯️' : /kitchen/.test(n) ? '🍳' : /porch|stoop/.test(n) ? '🪜' : /block|street|corner|curb|lot/.test(n) ? '🏚️' : /barber/.test(n) ? '💈' : /church/.test(n) ? '⛪' : /beach|island/.test(n) ? '🏝️' : P.home ? '🏠' : '🃏';
      const out = P.hood === 'street' || /block|porch|stoop|curb|lot|yard|beach|yacht|roof/.test(n), lux = !P.hood && !P.home, wall = out ? ['#1e3a8a', '#f59e0b'] : lux ? ['#3b0764', '#a16207'] : ['#4a3426', '#2a1d16'];
      let g = x.createLinearGradient(0, 0, 0, 60); g.addColorStop(0, wall[0]); g.addColorStop(1, wall[1]); x.fillStyle = g; x.fillRect(0, 0, 144, 62);
      if (out) { x.fillStyle = 'rgba(15,23,42,.85)'; for (let i = 0; i < 6; i++) { const h = 16 + (i * 37 % 26); x.fillRect(i * 25, 62 - h, 21, h); } x.fillStyle = '#fde68a'; for (let i = 0; i < 10; i++) x.fillRect((i * 31) % 140 + 3, 62 - ((i * 13) % 14) - 6, 3, 3); }
      else { x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 144; i += 18) x.fillRect(i, 0, 2, 62); if (lux) { x.fillStyle = '#facc15'; x.fillRect(0, 8, 144, 2); } }
      const FL = { linoleum: '#c7b99a', carpet: '#7f1d1d', asphalt: '#3f3f46', yard: '#3f6b2a', wood: '#8a5a32', marble: '#e7e5e4', concrete: '#71717a', tile: '#cbd5e1', sand: '#e9d4a0', deck: '#a0703c' }; x.fillStyle = FL[P.floor] || (lux ? '#1c1917' : '#5b4636'); x.fillRect(0, 62, 144, 46);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(72, 86, 40, 11, 0, 0, 7); x.fill(); x.fillStyle = '#5a3a22'; x.beginPath(); x.ellipse(72, 80, 40, 12, 0, 0, 7); x.fill(); x.fillStyle = S.felt && S.felt[0] === '#' ? S.felt.split('~')[0] : '#0f6b3f'; x.beginPath(); x.ellipse(72, 79, 35, 9.5, 0, 0, 7); x.fill();
      x.fillStyle = '#fff'; x.fillRect(62, 76, 7, 5); x.fillRect(74, 77, 7, 5); x.font = '30px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ic, 120, 24);
      IPIC[k] = c.toDataURL('image/png'); } catch (e) { IPIC[k] = ''; } return IPIC[k]; }
  function itemPic(v) { if (IPIC[v]) return IPIC[v]; try { if (!R || !W3) return ''; if (!camKept) camKept = { pos: R.cam.pos.slice(), at: R.cam.at.slice(), fov: R.cam.fov };
      const sc = W3.group([0, 0, 0], [0, 0, 0], []), it = W3.buildItem(v), G = G3; sc.kids.push(it); sc.kids.push(W3.node(W3.m('box', G.box(1, 1, 1)), W3.mat('#3a2d52', { unlit: true }), [-1.6, 0, -1.6], [0, Math.PI / 4, 0], [8, 8, 0.1])); sc.kids.push(W3.node(W3.m('cyl', G.cylinder(1, 1, 1, 40)), W3.mat('#6b5a86', { spec: 0.3 }), [0, -0.02, 0], [0, 0, 0], [0.55, 0.02, 0.55])); R.cam.pos = [0.62, 0.62, 1.15]; R.cam.at = [0, 0.15, 0]; R.cam.fov = 30 * Math.PI / 180; R.render(sc);
      const src = R.canvas, sw = src.width, sh = src.height, q = Math.min(sw, sh), c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(src, (sw - q) / 2, (sh - q) / 2, q, q, 0, 0, 128, 128); IPIC[v] = c.toDataURL('image/jpeg', 0.85); } catch (e) { IPIC[v] = ''; } return IPIC[v]; }
  function restoreCam() { if (!camKept || !R) return; R.cam.pos = camKept.pos; R.cam.at = camKept.at; R.cam.fov = camKept.fov; camKept = null; try { R.render(scene); } catch (e) {} }
  // the little window by the closet: your fight stats right now, and what the piece you have on in this tab gives you
  function myStats() { return window.GEARSTAT ? GEARSTAT.total(S.look, window.LVL ? LVL.st().l : 1) : { a: 0, p: 0, s: 0, pw: 0 }; }
  function paintStats() { const e = $('eStats'); if (!e) return; const on = window.GEARSTAT && edKind === 'closet' && GEARSTAT.CATS[edTab]; e.style.display = on ? '' : 'none'; if (!on) return; const t = myStats(), g = GEARSTAT.of(edTab, S.look[edTab]);
    e.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;background:rgba(10,6,16,.78);border:1px solid rgba(253,230,138,.35);border-radius:10px;padding:4px 8px;margin:4px 0 6px;font:700 11.5px system-ui;color:#fff';
    e.innerHTML = '<span>🥊 ' + GEARSTAT.line(t) + ' · ' + GEARSTAT.body(t) + '</span><span style="opacity:.85;font-size:10.5px">This piece: ' + (GEARSTAT.none(g) ? 'nothing' : GEARSTAT.line(g)) + '</span>'; }
  // big closet tabs split into smaller groups (chips at the top), so nobody scrolls one giant list
  const SUBG = {
    outfit: [['👕 Tees', /t-shirt|tee\b|tank|crop top|sailor/i], ['🧥 Hoodies & jackets', /hoodie|sweat|jacket|coat|parka|puffer|bomber|windbreaker|vest|fur|mink|techwear/i], ['🏀 Tracksuits & sports', /track|jersey|athletic|armor|sport(?! coat)/i], ['👔 Suits & dressy', /suit|tux|blazer|sport coat|dress|gown|uniform|kimono|button/i]],
    hat: [['🧢 Caps', /cap\b|snapback|fitted|trucker|visor|kangol|aviator/i], ['🧣 Durags, beanies & wraps', /durag|du-rag|beanie|skully|wave cap|wrap|bandana|bonnet|ski mask|sweatband|bucket/i], ['🎩 Fancy & crowns', /fedora|top hat|beret|crown|tiara|halo|cowboy|helmet|hard hat/i]],
    necklace: [['⛓️ Cuban & rope', /cuban|rope|figaro|franco/i], ['💎 Tennis & iced', /tennis|iced|diamond/i], ['📿 Cords, pearls & beads', /cord|pearl|bead|choker|dog tags|rosary/i]],
    earrings: [['💎 Studs', /stud|solitaire/i], ['⭕ Hoops & huggies', /hoop|huggie|cuff/i], ['✨ Dangles & shapes', /drop|chandelier|dangl|tassel|feather|dagger|cross|skull|star|moon|heart|bolt|spike|leaf|die|dollar|spade|chain/i]],
    wrist: [['⌚ Watches', /watch/i], ['📿 Bracelets & bangles', /bracelet|bangle|cuff|band|chain|beads?|rosary/i]],
    face: [['😬 Grillz & teeth', /grill|tooth|teeth|fang/i], ['🚬 In your mouth', /cigar|cigarette|joint|blunt|toothpick|straw|tongue/i], ['🧔 Beards & hair', /beard|stubble|goatee|mustache|chinstrap/i], ['💍 Rings, lips & marks', /ring|stud|lip|gloss|mark|scar|bandaid|bites|septum/i]] };
  let SUBF = {}; const subOk = (tab, nm) => { const G = SUBG[tab], f = SUBF[tab]; if (!G || f == null || f < 0) return true; if (f < G.length) return G[f][1].test(nm || ''); return !G.some(g => g[1].test(nm || '')); };
  const subBar = tab => { const G = SUBG[tab]; if (!G) return ''; const f = SUBF[tab] == null ? -1 : SUBF[tab], b = (i, t) => '<button class="tab' + (f === i ? ' on' : '') + '" data-sub="' + i + '" style="flex:none">' + t + '</button>';
    return '<div style="grid-column:1/-1;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:4px;margin-bottom:4px">' + b(-1, '⭐ All') + G.map((g, i) => b(i, g[0])).join('') + b(G.length, '✨ Everything else') + '</div>'; };
  let TP2N = 0; const PIC2D = key => edKind === 'closet' && !S.set.thumbMine && window.ITEMPIC && ITEMPIC.has(key);
  function paintGrid() { TP2N = 0; try { paintStats(); } catch (e) {}
    gridCat = edKind === 'decor' ? edTab : edKind === 'house' ? 'room' : edKind === 'decks' ? 'deck' : edKind === 'garage' ? gKey(edTab) : edKind === 'closet' ? edTab : edKind === 'pets' ? edTab : (edTab.startsWith('item') ? 'items' : edTab.startsWith('gad') ? 'gad' : edTab);
    const g = $('eGrid'); g.className = 'grid' + (edKind === 'decks' ? ' deckGrid' : '');
    let html = '';
    if (edKind === 'decks') {
      html = DECKS.DECKS.filter(d => !(window.BOOTLEG && BOOTLEG.is('deck', d.id) && !owned('deck', d.id))).map(d => { const own = owned('deck', d.id); return '<button class="opt deckOpt' + (S.deck === d.id ? ' on' : '') + (own ? '' : ' locked') + '" data-v="' + d.id + '"><div class="pair"><img src="' + DECKS.cardURL(d.id, null) + '"><img src="' + DECKS.cardURL(d.id, { s: 'S', r: 14, id: 'AS' }) + '"></div>' + esc(d.name) + (own ? '' : '<span class="price">' + costHtml(price('deck', d.id), 1) + '</span>') + '</button>'; }).join('');
    } else if (edKind === 'closet') {
      const L = S.look, A = ANIME, sw = c => '<span class="sw" style="background:' + c + '"></span>';
      // one tile per look (a picture of what it is, the name small); the same look in other colors goes in 🎨 Colors at the bottom, free once you own it
      const acc = (list) => { const fit = list.filter(a => A.fits(edTab, a[0], L.g) && (L[edTab] === a[0] || a[0] === 'none' || subOk(edTab, a[1]))), G = new Map();
        for (const a of fit) { const k = lookKey(a); if (!G.has(k)) G.set(k, []); G.get(k).push(a); } LOOKS = { cat: edTab, G, of: new Map() }; for (const [k, v] of G) for (const a of v) LOOKS.of.set(a[0], k);
        let h = ''; for (const [k, v] of G) { const worn = v.find(a => L[edTab] === a[0]), own = v.find(a => owned(edTab, a[0])), cheap = v.slice().sort((x, y) => price(edTab, x[0]) - price(edTab, y[0]))[0], rep = worn || own || cheap;
          h += optHtml(!!worn, !own, '<span class="ico" style="background:radial-gradient(circle at 35% 30%,' + (rep[3] || '#666') + ',' + (rep[4] || rep[3] || '#222') + ')">' + itemIcon(edTab, rep) + '</span><small class="nm">' + esc(lookName(rep[1], v.length > 1)) + (v.length > 1 ? ' <span style="opacity:.75">· ' + v.length + ' colors</span>' : '') + '</small>', own ? 0 : price(edTab, cheap[0]), 'data-v="' + rep[0] + '"'); }
        const wk = LOOKS.of.get(L[edTab]), wv = wk && G.get(wk); if (wv && wv.length > 1) { const ownG = wv.some(a => owned(edTab, a[0]));
          h += '<p class="sub" style="grid-column:1/-1;margin:10px 0 4px;font-weight:800;color:#ffd35a">🎨 Colors for your ' + esc(lookName(wv[0][1], true)) + (ownG ? ' (free, you own it)' : '') + '</p><div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px">' +
            wv.map(a => '<button data-v="' + a[0] + '" title="' + esc(a[1]) + '" style="width:40px;height:40px;border-radius:50%;border:3px solid ' + (L[edTab] === a[0] ? '#fff' : '#333') + ';background:linear-gradient(135deg,' + (a[3] || '#888') + ' 55%,' + (a[4] || a[3] || '#444') + ' 55%)"></button>').join('') + '</div>'; }
        return h; };
      if (edTab === 'g') html = [['boy', '👦 Boy'], ['girl', '👧 Girl']].map(([v, nm]) => optHtml(L.g === v, false, nm, 0, 'data-v="' + v + '"')).join('');
      else if (edTab === 'skin') html = A.SKIN.map((c, i) => optHtml(L.skin === i, false, sw(c), 0, 'data-v="' + i + '"')).join('');
      else if (edTab === 'hair') html = (L.g === 'boy' ? A.BOY_HAIR : A.GIRL_HAIR).map(([v, nm]) => optHtml(L.hair === v, !owned('hair', v), esc(nm), price('hair', v), 'data-v="' + v + '"')).join('');
      else if (edTab === 'hairColor') html = A.HAIRC.map((c, i) => optHtml(L.hairColor === i, !owned('hairColor', i), sw(c) + ((window.HAIR_NAMES || {})[i] ? '<small style="display:block;font-size:11px">' + esc(HAIR_NAMES[i]) + '</small>' : ''), price('hairColor', i), 'data-v="' + i + '"')).join('');
      else if (edTab === 'eyes') html = A.EYEC.map((c, i) => optHtml(L.eyes === i, !owned('eyes', i), '<span class="sw" style="background:radial-gradient(circle,#111 25%,' + c + ' 30%)"></span>', price('eyes', i), 'data-v="' + i + '"')).join('');
      else if (edTab === 'eyeStyle') html = ['Sharp', 'Round', 'Sleepy'].map((nm, i) => optHtml((L.eyeStyle || 0) === i, false, nm, 0, 'data-v="' + i + '"')).join('');
      else if (edTab === 'mouth') html = ['Cool', 'Smile', 'Happy'].map((nm, i) => optHtml((L.mouth || 0) === i, false, nm, 0, 'data-v="' + i + '"')).join('');
      else if (edTab === 'eyeItem') { const W = WARDROBE; html = W.EYES.map(e => { const [, c1, c2] = W.EYE_COLS[e[3]]; return optHtml(L.eyeItem === e[0], !owned('eyeItem', e[0]), '<span class="sw" style="background:radial-gradient(circle,#05050a 22%,' + c1 + ' 26%,' + c2 + ' 70%)"></span>' + esc(e[1]), price('eyeItem', e[0]), 'data-v="' + e[0] + '"'); }).join(''); }
      else if (edTab === 'eyeSize') html = WARDROBE.EYE_SIZES.map(([v, nm]) => optHtml((L.eyeSize || 'normal') === v, false, nm, 0, 'data-v="' + v + '"')).join('');
      else if (edTab === 'face') html = acc(WARDROBE.FACE);
      else if (edTab === 'glasses') html = acc(A.GLASSES);
      else if (edTab === 'pierce') html = acc(A.PIERCINGS);
      else if (edTab === 'earSide') html = (L.g === 'boy' ? [['left', 'Left ear'], ['right', 'Right ear'], ['both', 'Both ears']] : [['both', 'Both ears (girls always wear both)']]).map(([v, nm]) => optHtml((L.earSide || (L.g === 'boy' ? 'left' : 'both')) === v, false, esc(nm), 0, 'data-v="' + v + '"')).join('');
      else if (edTab === 'tats') html = A.TATS.map(([v, nm]) => optHtml((L.tats || 'none') === v, false, esc(nm), 0, 'data-v="' + v + '"')).join('');
      else if (edTab === 'nose' || edTab === 'lips') html = (edTab === 'nose' ? A.NOSES : A.LIPS).map(([v, nm]) => optHtml((L[edTab] || 'none') === v, false, esc(nm), 0, 'data-v="' + v + '"')).join('');
      else if (edTab === 'wrist') html = acc(WARDROBE.WRIST);
      else if (edTab === 'outfit') html = A.OUTFITS.filter(o => A.fits('outfit', o[0], L.g) && (L.outfit === o[0] || subOk('outfit', o[1]))).map(([v, nm]) => optHtml(L.outfit === v, !owned('outfit', v), esc(nm), price('outfit', v), 'data-v="' + v + '"')).join('');
      else if (edTab === 'color' || edTab === 'color2') html = A.OUTC.map((c, i) => optHtml(L[edTab] === i, false, sw(c), 0, 'data-v="' + i + '"')).join('');
      else if (edTab === 'shoes' && window.WARDROBE && WARDROBE.SHOES) html = '<p class="sub" style="grid-column:1/-1;margin:2px 0 6px">👟 Sneakers. Every pair takes Suspicious Bags.</p>' + WARDROBE.SHOES.map(a => optHtml((L.shoes || 'none') === a[0], a[0] !== 'none' && !owned('shoes', a[0]), '<span class="sw" style="background:linear-gradient(135deg,' + a[3] + ' 50%,' + a[4] + ' 50%);border-bottom:5px solid ' + a[5] + '"></span>' + esc(a[1]), a[0] === 'none' ? 0 : price('shoes', a[0]), 'data-v="' + a[0] + '"')).join('');
      else if (edTab === 'hat') html = acc(A.HATS); else if (edTab === 'earrings') html = acc(A.EARRINGS); else if (edTab === 'necklace') html = acc(A.NECKLACES);
      if (SUBG[edTab]) html = subBar(edTab) + html;
    } else if (edKind === 'pets') {
      const G = PETS.G[edTab], cur = PETS.cfgOf(S.pet)[edTab], em = L => edTab !== 'p_pet' ? (L.c ? '<span class="sw" style="background:' + L.c + (L.ice ? ';border:3px solid ' + L.ice + ';box-shadow:0 0 8px #fff' : '') + '"></span>' : '') : '<span style="font-size:22px">' + ({ dog: '🐕', cat: '🐈', bird: L.breed === 'rooster' ? '🐓' : L.breed === 'pigeon' ? '🕊️' : '🦜', snake: '🐍', lizard: '🦎', none: '🚫' }[L.kind] || '🐾') + '</span>';
      html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">' + (edTab === 'p_pet' ? 'Your pet comes with you to every game and sits right by your seat. Everybody at the table sees them.' : esc(G.name) + ' for your pet. Buy it once, it fits any pet.') + '</p>' + G.list.map(([v, nm, p, L]) => optHtml(cur === v, !owned(edTab, v), em(L) + esc(nm), p, 'data-v="' + v + '"')).join('');
    } else if (edKind === 'garage' && edTab === 'mods') {
      const cfg = CARS.cfgOf(S.car);
      html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">' + bagHtml('') + ' Mods only take Suspicious Bags. Tap one you own to turn it on or off.</p>' + CARS.MODS.map(k => '<p class="sub" style="grid-column:1/-1;margin:8px 0 2px;font-weight:800;color:#ffd35a">' + esc(CARS.G[k].name) + '</p>' + CARS.G[k].list.slice(1).map(([v, nm, p]) => optHtml(cfg[k] === v, !owned(k, v), esc(nm), price(k, v), 'data-v="' + k + '|' + v + '"')).join('')).join('');
    } else if (edKind === 'garage') {
      const cls = gCls(edTab), edK = gKey(edTab), G = CARS.G[edK], cur = CARS.cfgOf(S.car)[edK];
      const sw = L => edK === 'c_car' ? '<span style="font-size:22px">' + ((L.junk || 0) > 1 ? '🚙' : L.body === 'truck' ? '🛻' : L.body === 'van' ? '🚐' : L.body === 'limo' ? '🚘' : L.body === 'super' || L.body === 'sports' ? '🏎️' : '🚗') + '</span>' : edK === 'c_plate' ? '<span class="sw" style="background:' + L.bg + ';border:2px solid ' + L.fg + ';border-radius:4px"></span>' : L.c ? '<span class="sw" style="background:' + L.c + (edK === 'c_rims' ? ';border-radius:50%;border:4px solid #111' : '') + '"></span>' : '';
      const tip = { c_tires: ' Big mud and Monster tires make your car bigger and let the Lifted and Donk-lift stances go all the way up.', c_ride: ' Lifted and Donk-lift only go all the way up on Big mud or Monster tires (or a donk).' }[edK] || '';
      html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">' + (edK === 'c_car' ? 'Your whip. It pulls up outside before you sit down, and everybody sees it on the lot maps. Every car has a trunk to stash money in (a bigger ride holds more).' : esc(G.name) + ' for your car. Buy a part once and it goes on any car you own.' + tip) + ' Cars only show up outside.</p>' + G.list.filter(x => edK !== 'c_car' || (x[3].cls || 'sedan') === cls).map(([v, nm, p, L]) => optHtml(cur === v, !owned(edK, v), sw(L) + esc(nm) + (edK === 'c_car' ? '<small style="display:block;opacity:.75">🧳 trunk ' + coinHtml(CARS.trunkOf({ c_car: v }), 1) + '</small>' : ''), p, 'data-v="' + v + '"')).join('');
    } else {
      if (edTab === 'item1' || edTab === 'item2') { ITEMSPOT = edTab === 'item2' ? 1 : 0; const k = ITEMSPOT, L = CAT.items.filter(x => itemCat(x[0], x[1]) === ITEMCAT).sort((a, b) => itemRank(a[0], a[1]) - itemRank(b[0], b[1])), chip = (on, d, t) => '<button ' + d + ' style="flex:1 1 auto;white-space:nowrap;border:0;border-radius:12px;padding:9px 4px;font:900 13px system-ui;cursor:pointer;background:' + (on ? '#ffd35a;color:#1b1030' : 'rgba(255,255,255,.1);color:#fff') + '">' + t + '</button>';
        html = '<div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px">' + chip(k === 0, 'data-isp="0"', '⬅️ Left spot') + chip(k === 1, 'data-isp="1"', 'Right spot ➡️') + '</div><div style="grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">' + ICATS.map(c => chip(ITEMCAT === c[0], 'data-icat="' + c[0] + '"', c[1])).join('') + '</div>' +
          optHtml(S.items[k] === 'none', false, '<span style="font-size:30px;display:block;line-height:64px">✖</span>Nothing', 0, 'data-v="none"') + L.map(([v, nm]) => optHtml(S.items[k] === v, !owned('items', v), '<img src="' + itemPic(v) + '" style="width:64px;height:64px;display:block;margin:0 auto 2px;border-radius:10px">' + esc(nm), price('items', v), 'data-v="' + v + '"')).join(''); restoreCam(); }
      if (edTab === 'felt') html = CAT.felt.map(([v, nm]) => optHtml(S.felt === v, !owned('felt', v), '<span class="sw" style="background:' + v.split('~')[0] + (v.includes('~') ? ';border:3px solid #ffcc33;box-shadow:0 0 8px #ffe08a' : '') + '"></span>' + esc(nm), price('felt', v), 'data-v="' + v + '"')).join('');
      if (edKind === 'decor') { const cur = (S.decor || {})[edTab], hp = PLACES.byId(S.room) || {}, big = HOUSE3D.BIG[hp.home];
        html = '<p class="sub" style="grid-column:1/-1;margin:2px 0 6px">Tap to try it in your house. Your stuff stays where you put it.</p>' + optHtml(!cur || cur === 'off', false, edTab === 'd_lamp' ? '✖ No light (take the hanging bulb down)' : '✖ Nothing', 0, 'data-v="none"') +
          HOUSE3D.ITEMS[edTab].map(it => it[0] === 'd_tvmega' && !big ? '' : optHtml(cur === it[0], !owned(edTab, it[0]), '<img src="' + decorPic(edTab, it) + '" style="width:64px;height:64px;display:block;margin:0 auto 3px;border-radius:9px">' + esc(it[1]), price(edTab, it[0]), 'data-v="' + it[0] + '"')).join('') + (big ? '' : '<p class="sub" style="grid-column:1/-1">👑 The MEGA wall TV only fits The plug houses and up.</p>'); }
      else if (edKind === 'house') { const rk = String(edTab).split(':')[1], L = PLACES.PLACES.filter(p => p.home === rk), cur = PLACES.byId(S.room);
        html = '<p class="sub" style="grid-column:1/-1;margin:2px 0 6px">Where your spot is. The main menu sits right in it. The bigger the house, the more people fit when you hang out at your place.' + (cur && cur.home ? ' Now: <b>' + esc(cur.name) + '</b>.' : '') + '</p>' + L.map(p => optHtml(S.room === p.id, !owned('room', p.id), '<img src="' + placePic(p.id) + '" style="width:72px;height:54px;display:block;margin:0 auto 3px;border-radius:9px">' + esc(p.name) + '<br><small style="opacity:.75">👥 fits ' + p.cap + '</small>', price('room', p.id), 'data-v="' + p.id + '"')).join(''); }
      else if (edTab === 'room') { const one = ([v, nm]) => optHtml(S.room === v, !owned('room', v), '<img src="' + placePic(v) + '" style="width:72px;height:54px;display:block;margin:0 auto 3px;border-radius:9px">' + esc(nm), price('room', v), 'data-v="' + v + '"'), hd = t => '<p class="sub" style="grid-column:1/-1;margin:8px 0 2px;font-weight:800;color:#ffd35a">' + t + '</p>', isH = v => !!PLACES.byId(v).hood; html = hd('🏚️ Hood shit · card houses & stoops') + CAT.room.filter(([v]) => !PLACES.byId(v).home && PLACES.byId(v).hood && !['curb', 'prison', 'cell', 'lot'].includes(PLACES.byId(v).hood)).map(one).join('') + hd('🚗 Parking lots & car meets · everybody’s whip is parked out there') + CAT.room.filter(([v]) => !PLACES.byId(v).home && PLACES.byId(v).hood === 'lot').map(one).join('') + hd('🔒 Locked up · prison day rooms & the cell') + CAT.room.filter(([v]) => !PLACES.byId(v).home && ['prison', 'cell'].includes(PLACES.byId(v).hood)).map(one).join('') + hd('🎲 The curb (dice games get shot here)') + CAT.room.filter(([v]) => !PLACES.byId(v).home && PLACES.byId(v).hood === 'curb').map(one).join('') + hd('💎 Top tier spots · mansions, the penthouse, the yacht (real casino table)') + CAT.room.filter(([v]) => !PLACES.byId(v).home && PLACES.byId(v).lux).map(one).join('') + hd('🌌 Other places (card & casino games)') + CAT.room.filter(([v]) => !PLACES.byId(v).home && !isH(v) && !PLACES.byId(v).lux).map(one).join(''); }
      if (edTab === 'extras') html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">Extras: you can buy these over and over.</p>' + optHtml(false, true, '<span style="font-size:24px">🪪</span> Name Change Card' + (S.nameCards ? ' (you have ' + S.nameCards + ')' : ''), NAME_CARD_PRICE, 'data-v="namecard"');
      if (/^g_/.test(edTab) && window.GEAR) { const cur = (S.gear || {})[edTab] || GEAR.G[edTab].list[0][0];
        const prev = (L) => { const k = edTab; if (k === 'g_dice' || k === 'g_dom') return '<span class="sw" style="background:' + L.bg + ';border:2px solid ' + L.edge + ';border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:' + L.pip + ';font-weight:900">⁙</span>';
          if (k === 'g_chess') return '<span class="sw" style="background:linear-gradient(135deg,' + L.a + ' 55%,' + L.b + ' 55%)"></span>'; if (k === 'g_ck') return '<span class="sw" style="background:' + L.bg + ';border-radius:50%"></span>';
          if (k === 'g_tok') return '<span style="font-size:22px">' + L.e + '</span>'; if (k === 'g_house') return '<span class="sw" style="background:linear-gradient(' + L.roof + ' 40%,' + L.wall + ' 40%)"></span>';
          if (k === 'g_tile') return '<span class="sw" style="background:' + L.bg + ';color:' + L.fg + ';display:inline-flex;align-items:center;justify-content:center;font-weight:900">A</span>';
          if (k === 'g_ball') return '<span class="sw" style="background:' + L.c + ';border-radius:50%;border:2px solid ' + L.line + '"></span>'; if (k === 'g_crate') return '<span class="sw" style="background:' + L.c + '"></span>'; if (k === 'g_coin') return '<span class="sw" style="background:' + L.c + ';border-radius:50%;border:3px solid ' + L.e + '"></span>'; return ''; };
        html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">' + esc(GEAR.G[edTab].name) + ' for the games. Everybody at your table sees yours.</p>' + GEAR.G[edTab].list.map(([v, nm, , L]) => optHtml(cur === v, !owned(edTab, v), prev(L) + esc(nm), price(edTab, v), 'data-v="' + v + '"')).join(''); }
      if (edTab === 'gad1' || edTab === 'gad2') { const k = edTab === 'gad1' ? 0 : 1; html = '<p class="sub" style="grid-column:1/-1;margin:0 0 6px">Your gadget box holds 2. Use them during a game: everyone at the table sees them.</p>' + GADGETS.GADGETS.map(g => optHtml(S.gad[k] === g.id, !owned('gad', g.id), '<span style="font-size:22px">' + gIcon(g) + '</span> ' + esc(g.name), price('gad', g.id), 'data-v="' + g.id + '"')).join(''); }
    }
    const gk = edKind + '|' + edTab + '|' + ITEMCAT, keepY = g.dataset.gk === gk ? g.scrollTop : 0; g.innerHTML = html; g.dataset.gk = gk; g.querySelectorAll('[data-sub]').forEach(b => b.onclick = e => { e.stopPropagation(); sfx('click'); SUBF[edTab] = +b.dataset.sub; g.dataset.gk = ''; paintGrid(); g.scrollTop = 0; }); if (keepY) { g.scrollTop = keepY; requestAnimationFrame(() => { g.scrollTop = keepY; }); } // applying something keeps you where you were
    { // top-tier (Suspicious Bag) stuff goes first, under its own heading
      const bo = [...g.querySelectorAll('.opt.bagOpt')]; if (bo.length && !g.querySelector('[data-icat]')) { const first = g.querySelector('.opt'); const hd = document.createElement('p'); hd.className = 'sub'; hd.style.cssText = 'grid-column:1/-1;margin:2px 0;font-weight:800;color:#ffe08a'; hd.innerHTML = bagHtml('') + ' Top tier · only Suspicious Bags get these'; const hd2 = document.createElement('p'); hd2.className = 'sub'; hd2.style.cssText = 'grid-column:1/-1;margin:8px 0 2px;font-weight:800'; hd2.textContent = 'Everything else';
        const lead = g.firstElementChild && g.firstElementChild.tagName === 'P' ? g.firstElementChild : null; const at = lead ? lead.nextSibling : g.firstChild; g.insertBefore(hd, at); for (const b of bo) g.insertBefore(b, at); g.insertBefore(hd2, at); } }
    for (const b of g.querySelectorAll('[data-v]')) b.onclick = () => pick(b.dataset.v, b.textContent);
    thumbs(g);
    for (const b of g.querySelectorAll('[data-icat]')) b.onclick = () => { sfx('click'); ITEMCAT = b.dataset.icat; paintGrid(); g.scrollTop = 0; };
    for (const b of g.querySelectorAll('[data-isp]')) b.onclick = () => { sfx('click'); ITEMSPOT = +b.dataset.isp; edTab = ITEMSPOT ? 'item2' : 'item1'; paintGrid(); };
    if (edKind === 'closet' && edTab === 'outfit' && isOwner()) { // the owner's one-of-one fit: saved once, locked for good, one tap puts the whole thing back on
      const mf = document.createElement('button'); mf.className = 'opt' + (S.ownerFit && JSON.stringify(S.ownerFit) === JSON.stringify(S.look) ? ' on' : ''); mf.style.cssText = 'grid-column:1/-1;border:2px solid #ffcc33;background:linear-gradient(135deg,#3a2a05,#1a1206);font-weight:900';
      mf.innerHTML = S.ownerFit ? '👑 My fit <span style="opacity:.85">🔒 locked · tap to wear</span>' : '👑 Lock in my fit <span style="opacity:.85">(saves what you have on, forever)</span>';
      mf.onclick = () => { sfx('click'); if (S.ownerFit) { S.look = JSON.parse(JSON.stringify(S.ownerFit)); save(); try { cloudSave(false); } catch (e) {} rebuildScene(); openEditor('closet'); toast('👑 Your fit is on.'); return; }
        dialog('<h3>👑 Lock in your fit?</h3><p>Everything you have on right now gets saved as your fit. It’s locked: it can’t be changed later. Tap it any time to put it all back on.</p>', [['Cancel', 'btn ghost'], ['🔒 Lock it in', 'btn green', () => { S.ownerFit = JSON.parse(JSON.stringify(S.look)); save(); try { cloudSave(false); } catch (e) {} openEditor('closet'); toast('👑 Fit locked in.'); }]]); };
      g.insertBefore(mf, g.firstChild);
      const DEVF = 'leather~devfit', ad = document.createElement('button'); ad.className = 'opt' + (S.look.outfit === DEVF && S.look.necklace === 'own_big' ? ' on' : ''); ad.style.cssText = 'grid-column:1/-1;border:2px solid #22c55e;background:linear-gradient(135deg,#0b3d2a,#3a2a05);font-weight:900'; // your admin fit: always first, locked, only you see it
      ad.innerHTML = '👑 Admin fit <span style="opacity:.85">🔒 your suit + The Big One + the hand piece · locked</span>'; ad.onclick = () => { sfx('click'); S.look.outfit = DEVF; S.look.necklace = 'own_big'; S.look.wrist = 'own_hand'; save(); try { cloudSave(false); } catch (e) {} rebuildScene(); openEditor('closet'); toast('👑 Admin fit on.'); };
      g.insertBefore(ad, g.firstChild); }
  }
  function pick(v, label) {
    sfx('click');
    if (edTab === 'extras' && edKind === 'table') { dialog('<h3>🪪 Name Change Card</h3><p>Lets you change your display name one more time. Costs ' + coinHtml(NAME_CARD_PRICE, 1) + '.</p>', [['Cancel', 'btn ghost'], ['Buy', 'btn green', () => buyNameCard(() => { paintGrid(); setTimeout(() => changeName(), 80); })]]); return; }
    if (edKind === 'table' && /^gad/.test(edTab) && window.GADGETS) { const g = GADGETS.byId(v); if (g) try { const w = innerWidth, h = innerHeight; GADGETS.play(g, [w * 0.3, h * 0.55], [w * 0.3, h * 0.25], g.name); } catch (e) {} } // show what the gadget does when you tap it
    const apply = (trial) => {
      if (edKind === 'decor') { S.decor = S.decor || {}; if (v === 'none') { if (edTab === 'd_lamp') S.decor[edTab] = 'off'; else delete S.decor[edTab]; } else S.decor[edTab] = v; }
      else if (edKind === 'house') S.room = v;
      else if (edKind === 'decks') { S.deck = +v; for (const k in texCache) delete texCache[k]; }
      else if (edKind === 'closet') { const num = ['skin', 'eyes', 'hairColor', 'color', 'color2', 'eyeStyle', 'mouth'].includes(edTab); S.look[edTab] = num ? +v : v; if (edTab === 'g') { S.look.hair = v === 'boy' ? 'spiky' : 'bob'; ANIME.fixLook(S.look); } }
      else if (edTab === 'gad1') S.gad[0] = v; else if (edTab === 'gad2') S.gad[1] = v;
      else if (/^g_/.test(edTab)) { S.gear = S.gear || {}; S.gear[edTab] = v; }
      else if (/^c_/.test(edTab)) { S.car = S.car || {}; S.car[gKey(edTab)] = v; if (gKey(edTab) === 'c_car') carCard(v); }
      else if (/^p_/.test(edTab)) { S.pet = S.pet || {}; S.pet[edTab] = v; }
      else if (edTab === 'item1' || edTab === 'item2') { S.items[edTab === 'item1' ? 0 : 1] = v; if ((v === 'cigar' || v === 'blunt') && window.WEED) setTimeout(() => WEED.pickCigar(), 300); } else if (edTab === 'felt') S.felt = v; else if (edTab === 'room') S.room = v;
      if (!trial) save(); rebuildScene(); paintGrid();
    };
    if (edKind === 'garage' && edTab === 'mods') { const [mk, mv] = String(v).split('|'); if (!owned(mk, mv)) { const it = CARS.byId(mk, mv); tryOn(mk, mv, it ? it[1] : 'this mod', () => { S.car = S.car || {}; S.car[mk] = mv; rebuildScene(); paintGrid(); }); return; } S.car = S.car || {}; S.car[mk] = CARS.cfgOf(S.car)[mk] === mv ? 'none' : mv; save(); rebuildScene(); paintGrid(); return; }
    const cat = edKind === 'decor' ? edTab : edKind === 'house' ? 'room' : edKind === 'decks' ? 'deck' : edKind === 'closet' ? edTab : edKind === 'garage' ? gKey(edTab) : (edTab.startsWith('item') ? 'items' : edTab.startsWith('gad') ? 'gad' : edTab);
    const val = cat === 'deck' || cat === 'hairColor' || cat === 'eyes' ? +v : v;
    if (edKind === 'closet' && LOOKS && LOOKS.cat === cat && !owned(cat, val)) { const k = LOOKS.of.get(val), g = k && LOOKS.G.get(k); if (g && g.some(a => owned(cat, a[0]))) { S.own[cat + ':' + val] = 1; } } // same look, another color: free
    if (!owned(cat, val)) { tryOn(cat, val, edKind === 'decks' ? DECKS.DECKS[+v].name + ' deck' : label.replace(/👥.*$/, '').replace(/[$\s\d,]+$/, '').trim() || 'this', apply); return; }
    endTry(true); apply();
  }
  // Try it before you buy it: put it on (not saved), show a little bar with Buy / Take it off.
  let TRY = null;
  function endTry(keep) {
    if (!TRY) return; const t = TRY; TRY = null; const bar = $('tryBar'); if (bar) bar.remove();
    if (!keep) { for (const k of ['look', 'gear', 'items', 'gad', 'car', 'pet']) S[k] = JSON.parse(t.snap[k] || 'null') || S[k]; S.felt = t.snap.felt; S.room = t.snap.room; S.decor = JSON.parse(t.snap.decor || '{}'); S.deck = t.snap.deck; for (const k in texCache) delete texCache[k]; rebuildScene(); paintGrid(); }
  }
  function tryOn(cat, val, label, apply) {
    endTry(false);
    TRY = { snap: { look: JSON.stringify(S.look), gear: JSON.stringify(S.gear || {}), car: JSON.stringify(S.car || {}), pet: JSON.stringify(S.pet || {}), items: JSON.stringify(S.items), gad: JSON.stringify(S.gad), decor: JSON.stringify(S.decor || {}), felt: S.felt, room: S.room, deck: S.deck } };
    apply(true);
    const p = price(cat, val), bar = document.createElement('div'); bar.id = 'tryBar';
    bar.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:80;display:flex;align-items:center;gap:10px;background:rgba(12,8,22,.92);border:1px solid rgba(255,211,90,.55);border-radius:14px;padding:8px 12px;box-shadow:0 6px 24px rgba(0,0,0,.5);max-width:94vw';
    bar.innerHTML = '<div style="text-align:left;line-height:1.25"><div style="font-size:11px;opacity:.75">👀 Trying it on</div><b>' + esc(label) + '</b> · ' + costHtml(p, 1) + '</div><button class="btn green" id="tryBuy" style="padding:8px 14px">Buy</button><button class="btn ghost" id="tryOff" style="padding:8px 12px">✕ Take it off</button>';
    document.body.appendChild(bar);
    $('tryOff').onclick = () => { sfx('click'); endTry(false); };
    $('tryBuy').onclick = () => { if (p < 0) { buy(cat, val, label, () => { endTry(true); paintGrid(); }); return; } if (S.coins < p) { buy(cat, val, label); return; } S.coins -= p; S.own[cat + ':' + val] = 1; endTry(true); save(); sfx('coin'); toast('Bought ' + esc(label) + '!'); paintCoins(); paintGrid(); };
  }
  $('eBack').onclick = () => { sfx('click'); endTry(false); if (edKind === 'decor' && window.HOUSEIN && HOUSEIN.active()) { mode = 'housein'; show('hangScr'); HOUSEIN.hideUI(false); rebuildScene(); HOUSEIN.snapSoon(); return; } goHome(); };

  // ---------- SETTINGS ----------
  const SETTINGS = [
    ['difficulty', 'Difficulty', 'How smart the computer players are. Harder games pay more coins.', [['easy', 'Easy'], ['normal', 'Normal'], ['hard', 'Hard'], ['expert', 'Expert']]],
    ['speed', 'Game speed', 'How fast the computer players move.', [['slow', 'Relaxed'], ['normal', 'Normal'], ['fast', 'Fast']]],
    ['tapPlay', 'Playing a card', 'Tap once to play, or tap to pick it up and tap again to play.', [['one', 'One tap'], ['two', 'Tap twice']]],
    ['hints', 'Show cards you can play', 'Cards you can’t play are darker.', [[true, 'On'], [false, 'Off']]],
    ['target', 'Bid Whist: points to win', '', [[7, '7'], [11, '11'], [21, '21']]],
    ['spTarget', 'Spades: points to win', '', [[250, '250'], [500, '500'], [1000, '1000']]],
    ['minBid', 'Lowest bid', 'Books over six.', [[3, '3'], [4, '4'], [5, '5']]],
    ['dealerStuck', 'If everyone passes', '', [[true, 'Dealer must bid'], [false, 'Deal again']]],
    ['ntDouble', 'No Trump scores double', '', [[true, 'Yes'], [false, 'No']]],
    ['boston', 'Boston (all 13 books)', '', [['win', 'Wins the game'], ['double', 'Double points']]],
    ['setRule', 'When a team goes set', '', [['minus', 'They lose the bid'], ['others', 'Other team gets it']]],
    ['sound', 'Sound', '', [[true, 'On'], [false, 'Off']]],
    ['vibrate', 'Vibration', '', [[true, 'On'], [false, 'Off']]],
    ['quality', 'Graphics', 'Battery saver runs smoother on older phones.', [['high', 'Best'], ['low', 'Battery saver']]],
    ['proxOff', 'Voice in the big social spots', 'On by default: in the walk-around spots and out on the blocks you hear the 12 people closest to you (the ones you face, when it’s crowded). Mute anybody from the 🎙️ list.', [[false, 'On'], [true, 'Off']]],
    ['proxAuto', 'Who you hear', 'Auto: you only hear people while they’re talking. Everybody: everybody near you stays on. You can still mute anybody from the 🎙️ list.', [[true, 'Auto'], [false, 'Everybody near me']]],
    ['crewRoll', 'Crew rolls with me (leaders)', 'When you’re a crew leader or co-leader: wherever you go, your crew gets sent there too.', [[false, 'Off'], [true, 'On']]],
    ['terrPush', 'Territory alerts on my phone', 'Crew leaders and co-leaders: get a phone notification when somebody who isn’t allowed rolls onto your block.', [[false, 'Off'], [true, 'On']]],
    ['noFR', 'Friend requests in social spots', 'Off: nobody can send you one in the clubs, the Arena or other social spots. At game tables they still can.', [[false, 'Allow'], [true, 'Off']]],
    ['thumbMine', 'Closet pictures', 'Pre-made pictures are drawn flat, like the weed pictures, so the closet opens right away. My character shows each piece on you in 3D (slower to load).', [[false, 'Pre-made (fast)'], [true, 'My character']]],
    ['highFx', 'Smoke effects', 'When you hit the blunt in a game, your screen gets a little wavy for a while.', [[true, 'On'], [false, 'Off']]]
  ];
  function openSettings(fromGame) {
    show('settings');
    const L = $('sList');
    L.innerHTML = (isOwner() ? '<div class="row" style="background:rgba(255,211,90,.12);border-radius:12px;padding:8px 10px;margin-bottom:6px"><label>⭐ My level<small>Only you see this: set your own level (you’re level ' + ((S.lv && S.lv.l) || 1) + ').</small></label><button class="btn" id="sLvl" style="padding:8px 14px;font-size:14px">Set</button></div>' : '') + (isOwner() ? '<div class="row" style="background:rgba(255,211,90,.12);border-radius:12px;padding:8px 10px"><label>🛠️ Developer settings<small>Only you see this: payment methods, coin packs, payments.</small></label><button class="btn" id="sDev" style="padding:8px 14px;font-size:14px">Open</button></div><div class="row" style="background:rgba(255,211,90,.12);border-radius:12px;padding:8px 10px;margin-top:6px"><label>🖥️ Game servers<small>Only you see this: add as many Google servers as you want so more people can play.</small></label><button class="btn" id="sSrv" style="padding:8px 14px;font-size:14px">Open</button></div>' : '') + (() => { let A = {}; try { A = JSON.parse(localStorage.getItem('bw_age') || '{}'); } catch (e) {} const can = (A.n || 0) >= 3 || A.off; return '<div class="row"><label>🔞 18+ warning when the game opens<small>' + (can ? 'Turn it off if you’ve seen it enough. You can turn it back on here any time.' : 'You can turn this off after you’ve seen it 3 times (' + (A.n || 0) + ' so far).') + '</small></label><button class="btn' + (A.off ? '' : ' ghost') + '" id="sAge" style="padding:8px 12px;font-size:14px"' + (can ? '' : ' disabled') + '>' + (A.off ? 'Off · turn on' : 'On · turn off') + '</button></div><div class="row"><label>🔇 Muted & blocked<small>Who you muted or blocked. Undo anytime.</small></label><button class="btn ghost" id="sMute" style="padding:8px 12px;font-size:14px">Open</button></div><div class="row"><label>🤬 Cuss filter (just for you)<small>Blanks out cuss words in chat on your phone. Nobody else is affected.</small></label><button class="btn ghost" id="sClean" style="padding:8px 12px;font-size:14px">' + (S.set.clean ? 'On · turn off' : 'Off · turn on') + '</button></div><div class="row"><label>🚩 Report<small>Something illegal, private info, or your stuff posted without permission.</small></label><button class="btn ghost" id="sReport" style="padding:8px 12px;font-size:14px">Report</button>' + (isOwner() ? '<button class="btn" id="sReports" style="padding:8px 12px;font-size:14px;margin-left:6px">Inbox</button>' : '') + '</div><div class="row"><label>🐞 Report a bug<small>Something broke or looks wrong? Tell us and it gets fixed.</small></label><button class="btn ghost" id="sBug" style="padding:8px 12px;font-size:14px">Report</button>' + (isOwner() ? '<button class="btn" id="sBugs" style="padding:8px 12px;font-size:14px;margin-left:6px">Bugs</button>' : '') + '</div><div class="row"><label>⚖️ Disclaimer<small>The laws that cover this game and what players post.</small></label><button class="btn ghost" id="sLegal" style="padding:8px 12px;font-size:14px">Open</button></div><div class="row"><label>📜 Credits & legal<small>Who made what, licenses, play-money rules.</small></label><button class="btn ghost" id="sCred" style="padding:8px 12px;font-size:14px">Open</button></div>'; })() + '<div class="row"><label>Display name<small>' + nameLeftText() + '</small></label><b style="margin-right:8px">' + esc(S.set.name || 'You') + '</b><button class="btn ghost" id="sName" style="padding:8px 12px;font-size:14px">✏️ Change</button></div>' +
      SETTINGS.map(([k, label, sub, opts]) => '<div class="row"><label>' + label + (sub ? '<small>' + sub + '</small>' : '') + '</label><div class="seg">' + opts.map(([v, t]) => '<button data-k="' + k + '" data-v="' + JSON.stringify(v).replace(/"/g, '&quot;') + '" class="' + (S.set[k] === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>').join('') +
      '<div class="row"><label>📐 Sizes<small>Buttons, writing, menus, cards and dice.</small></label><button class="btn" id="sSizes" style="padding:8px 14px;font-size:14px">Change</button></div>' +
      '<div class="row"><label>Start over<small>Erase coins, purchases and stats.</small></label><button class="btn red" id="sReset" style="padding:8px 14px;font-size:14px">Reset</button></div>' +
      '<p class="sub" style="text-align:center;margin:14px 0 4px">Rule changes start with your next game.</p>';
    for (const b of L.querySelectorAll('[data-k]')) b.onclick = () => { sfx('click'); const k = b.dataset.k, v = JSON.parse(b.dataset.v), q = k === 'quality' && S.set.quality !== v; S.set[k] = v; save(); if (k === 'terrPush' && v) { try { if (window.BWApp && BWApp.askNotify) BWApp.askNotify(); else if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) {} } if ((k === 'proxOff' || k === 'proxAuto') && window.PROX) PROX.setting(); openSettings(fromGame); if (q) toast('Graphics change takes effect next time the app opens.'); };
    if ($('sSizes')) $('sSizes').onclick = () => { sfx('click'); sizesPanel(); };
    if ($('sDev')) $('sDev').onclick = () => { sfx('click'); PAY.devSettings(); };
    if ($('sLvl')) $('sLvl').onclick = async () => { sfx('click'); const v = window.LVL ? LVL.st() : null; if (!v) return; const i = await dialog('<h3>⭐ My level</h3><p>You’re level <b>' + v.l + '</b>. Type the level you want (1-999):</p><input id="lvIn" type="number" min="1" max="999" value="' + v.l + '" style="width:100%;font:800 20px system-ui;padding:8px;border-radius:10px">', [['⭐ Set it', 'btn green', () => { const n = Math.round(+$('lvIn').value); if (!(n >= 1 && n <= 999)) { toast('Pick 1 to 999.'); return; } v.l = n; v.xp = 0; if (v.a + v.d + v.h + v.u + v.s > 3 * (n - 1)) v.a = v.d = v.h = v.u = v.s = 0; save(); LVL.paint(); cloudSave(true); toast('⭐ You’re level ' + n + ' now.'); openSettings(); }], ['‹ Back', 'btn ghost']]); };
    if ($('sCred')) $('sCred').onclick = () => { sfx('click'); creditsPage(); };
    if ($('sLegal')) $('sLegal').onclick = () => { sfx('click'); legalPage(); };
    if ($('sMute')) $('sMute').onclick = () => { sfx('click'); muteList(); }; if ($('sClean')) $('sClean').onclick = () => { sfx('click'); S.set.clean = !S.set.clean; save(); $('sClean').textContent = S.set.clean ? 'On · turn off' : 'Off · turn on'; toast(S.set.clean ? '🤬 Cuss words get blanked out on your phone.' : 'Cuss filter off.'); };
    if ($('sBug')) $('sBug').onclick = () => { sfx('click'); bugAsk(); }; if ($('sBugs')) $('sBugs').onclick = () => { sfx('click'); bugsInbox(); };
    if ($('sReport')) $('sReport').onclick = () => { sfx('click'); reportAsk(); }; if ($('sReports')) $('sReports').onclick = () => { sfx('click'); reportsInbox(); };
    if ($('sAge')) $('sAge').onclick = () => { sfx('click'); let A = {}; try { A = JSON.parse(localStorage.getItem('bw_age') || '{}'); } catch (e) {} A.off = A.off ? 0 : 1; try { localStorage.setItem('bw_age', JSON.stringify(A)); } catch (e) {} toast(A.off ? '🔞 The 18+ warning won’t show when the game opens. Turn it back on here any time.' : '🔞 The 18+ warning is back on.', 3500); $('sAge').textContent = A.off ? 'Off · turn on' : 'On · turn off'; $('sAge').className = 'btn' + (A.off ? '' : ' ghost'); };
    if ($('sSrv')) $('sSrv').onclick = () => { sfx('click'); openServers(); };
    $('sName').onclick = () => { sfx('click'); changeName(() => openSettings(fromGame)); };
    $('sReset').onclick = () => dialog('<h3>Start over?</h3><p>This erases your coins, everything you bought and your stats. It can’t be undone.</p>', [['Cancel', 'btn ghost'], ['Erase everything', 'btn red', () => { localStorage.removeItem('bidwhist'); location.reload(); }]]);
    $('sBack').onclick = () => { sfx('click'); if (fromGame) { show('game'); } else goHome(); };
    setTabs(L);
  }
  // settings in categories: one row of tabs, one category at a time (phone and PC)
  let SET_TAB = 'play';
  const SET_CATS = [['play', '🎮 Game'], ['social', '👥 Social'], ['display', '📐 Display'], ['sound', '🔊 Sound'], ['acct', '👤 Account'], ['dev', '🛠️ Developer']];
  const SET_OF = { difficulty: 'play', speed: 'play', tapPlay: 'play', hints: 'play', target: 'play', spTarget: 'play', minBid: 'play', dealerStuck: 'play', ntDouble: 'play', boston: 'play', setRule: 'play', proxOff: 'social', proxAuto: 'social', crewRoll: 'social', terrPush: 'social', sound: 'sound', vibrate: 'sound', noFR: 'social', quality: 'display', highFx: 'display', thumbMine: 'display',
    sSizes: 'display', sMute: 'social', sClean: 'social', sReport: 'social', sReports: 'social', sBug: 'acct', sBugs: 'acct', sLegal: 'acct', sCred: 'acct', sName: 'acct', sAge: 'acct', sReset: 'acct', sDev: 'dev', sSrv: 'dev', sLvl: 'dev' };
  function setTabs(L) { const rows = [...L.children], used = new Set();
    for (const r of rows) { let c = ''; const k = r.querySelector('[data-k]'); if (k) c = SET_OF[k.dataset.k]; if (!c) for (const b of r.querySelectorAll('[id]')) if (SET_OF[b.id]) { c = SET_OF[b.id]; break; } if (!c && r.tagName === 'P') c = 'play'; r.dataset.cat = c || 'acct'; used.add(r.dataset.cat); }
    const cats = SET_CATS.filter(c => used.has(c[0])); if (!used.has(SET_TAB)) SET_TAB = cats[0][0];
    const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 10px;position:sticky;top:0;z-index:2;background:inherit';
    bar.innerHTML = cats.map(c => '<button class="tab' + (c[0] === SET_TAB ? ' on' : '') + '" data-st="' + c[0] + '" style="flex:0 0 auto;padding:7px 12px;font-size:13px;white-space:nowrap">' + c[1] + '</button>').join('');
    L.prepend(bar); const show2 = () => { for (const r of rows) r.style.display = r.dataset.cat === SET_TAB ? '' : 'none'; bar.querySelectorAll('[data-st]').forEach(b => b.classList.toggle('on', b.dataset.st === SET_TAB)); };
    bar.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { sfx('click'); SET_TAB = b.dataset.st; show2(); L.scrollTop = 0; }); show2(); }
  function showRules() {
    if (isTableGame()) { const g = TG().GAMES.find(x => x.id === S.game); dialog('<h3>How to play ' + esc(g.id === 'poker' ? TG().POKERS[S.gameSub] || 'Poker' : g.id === 'dominoes' ? (TG().DOMS[S.gameSub] || TG().DOMS.prison) : g.name) + '</h3><div class="rules"><p>' + esc(g.hows && g.hows[S.gameSub] || g.how) + '</p><p><b>Party:</b> 😈 for emotes, 🎒 for gadgets, and anything you put on the table.</p>' + credit() + '</div>', [['Got it', 'btn']]); return; }
    if (S.game === 'spades') { dialog('<h3>How to play Spades</h3><div class="rules"><p><b>Teams:</b> you and your partner (across) against the other two. Everyone gets 13 cards.</p><p><b>Bidding:</b> everyone says how many tricks they think they’ll take. Your bid and your partner’s add up to your team’s bid. <b>Nil</b> means you promise to take no tricks at all (+100 if you do it, −100 if you don’t).</p><p><b>Playing:</b> follow the suit that was led if you can. <b>Spades are always trump.</b> You can’t lead a spade until one has been played (spades are “broken”), unless you have only spades.</p><p><b>Scoring:</b> make your team’s bid and score 10 points per trick you bid, plus 1 for each extra trick (a <b>bag</b>). Every 10 bags costs 100 points. Miss your bid and lose 10 points per trick you bid. First team to ' + S.set.spTarget + ' wins.</p><p><b>Gadgets:</b> tap 🎒 to throw a paper airplane, shine a laser and more. Everyone at the table sees it.</p>' + credit() + '</div>', [['Got it', 'btn']]); return; }
    dialog('<h3>How to play Bid Whist</h3><div class="rules">' +
      '<p><b>Teams:</b> you and your partner (across the table) against the other two. Everyone gets 12 cards. Six cards go face down in the <b>kitty</b>.</p>' +
      '<p><b>Bidding:</b> each player bids once or passes. A bid is how many books <b>over six</b> your team will take (a 4 means 10 books), and how: <b>Uptown</b> (high cards win), <b>Downtown</b> (low cards win, aces are the best), or <b>No Trump</b>. Each bid has to beat the last one.</p>' +
      '<p><b>The kitty:</b> the winner picks up the kitty, throws away 6 cards (they count as your first book) and names trump. In No Trump, you pick Uptown or Downtown instead.</p>' +
      '<p><b>Jokers:</b> with a trump suit, the <b>Big Joker</b> is the best card, then the <b>Little Joker</b>. In No Trump the jokers can’t win.</p>' +
      '<p><b>Playing:</b> follow the suit that was led if you can. If you can’t, you can trump or throw off. The highest trump wins, otherwise the best card of the suit that was led.</p>' +
      '<p><b>Scoring:</b> make your bid and you score every book over six. Miss it and you lose your bid. No Trump counts double. Taking all 13 books is a <b>Boston</b>. First to ' + S.set.target + ' wins. You can change these house rules in Settings.</p>' +
      '<p><b>Coins:</b> win games, make bids and run Bostons to earn coins. Spend them in the Closet, on your Table and on new Decks.</p>' + credit() + '</div>', [['Got it', 'btn']]);
  }

  // ---------- THE GAME ----------
  let G = null, RUN = 0, myResolve = null, selected = null, marks = new Set(), stage = '';
  const SPEED = () => ({ slow: 1.5, normal: 1, fast: 0.55 }[S.set.speed]);
  const tk = (r) => { if (r !== RUN) throw new Error('quit'); };
  function startGame(online) {
    RUN++; const run = RUN;
    if (!online && NET.code) netLeave();
    newOpponents(); names[0] = S.set.name || 'You';
    if (online) {
      const t = NET.table, rnd = mulberry(t.seed), lr = mulberry(t.seed ^ 0x5bd1e995);
      for (let l = 1; l < 4; l++) { const s = t.seats[gl(l)]; names[l] = s.name; const lk = ANIME.randomLook(lr); looks[l] = s.look && !s.ai && s.look.anime ? Object.assign({}, lk, s.look) : lk; }
      G = t.rules && t.rules.game === 'spades' ? new SPADES.Spades(t.rules, rnd) : new Game(t.rules, rnd); G.dealer = lc(G.dealer);
    } else
    G = S.game === 'spades' ? new SPADES.Spades({ target: S.set.spTarget, boston: !!S.set.spBoston, jokers: S.gameSub === 'jokers' }) : new Game({ minBid: S.set.minBid, dealerStuck: S.set.dealerStuck, ntDouble: S.set.ntDouble, boston: S.set.boston, setRule: S.set.setRule, target: S.set.target });
    if ($('gTalk')) $('gTalk').style.display = '';
    mode = 'game'; rebuildScene(); setCam('game'); show('game'); turnSeat = -1;
    $('plates').innerHTML = [1, 2, 3].map(i => '<div class="plate" id="pl' + i + '"><span class="nm">' + esc(names[i]) + '</span><span class="tm">' + (i === 2 ? 'Partner' : 'Opponent') + '</span></div>').join('');
    paintScore(); paintContract(); paintGadBox(); if (online) paintNetPlates(); else { for (let l = 1; l < 4; l++) { const tm = $('pl' + l) && $('pl' + l).querySelector('.tm'); if (tm) tm.textContent += ' · BOT'; } markBots(); }
    (G.kind === 'spades' ? spadesLoop(run) : gameLoop(run)).catch(e => { if (e.message !== 'quit') { console.error(e); toast('Something went wrong: ' + esc(e.message)); } });
  }
  function paintScore() {
    $('gScore').innerHTML = '<div class="t us"><b>' + (G ? G.scores[0] : 0) + '</b><span>Us' + (G && G.kind === 'spades' ? ' · ' + G.bags[0] + ' bags' : '') + '</span></div><div class="tgt">to<br><b style="color:#fff;font-size:15px">' + (G ? G.rules.target : S.set.target) + '</b></div><div class="t them"><b>' + (G ? G.scores[1] : 0) + '</b><span>Them' + (G && G.kind === 'spades' ? ' · ' + G.bags[1] + ' bags' : '') + '</span></div>';
  }
  function paintContract() {
    const el = $('gContract');
    if (G && G.kind === 'spades') {
      if (!G.bids || G.bids.every(b => b === undefined)) { el.style.display = 'none'; return; }
      const bt = p => G.bids[p] === undefined ? '…' : G.bids[p] === 0 ? 'Nil' : G.bids[p];
      el.innerHTML = '<span class="suit">♠</span><div><div>Bids: You ' + bt(0) + ' · ' + esc(names[2]) + ' ' + bt(2) + ' | ' + esc(names[1]) + ' ' + bt(1) + ' · ' + esc(names[3]) + ' ' + bt(3) + '</div><div class="books"><span style="color:#7fd6ff">Us ' + G.books[0] + '</span>·<span style="color:#ff9aa8">Them ' + G.books[1] + '</span>' + (G.broken ? '<span>♠ broken</span>' : '') + '</div></div>';
      el.style.display = 'flex'; return;
    }
    if (!G || !G.contract) { el.style.display = 'none'; return; }
    const c = G.contract, who = c.p === 0 ? 'You' : names[c.p];
    const tr = G.phase === 'play' || G.phase === 'handEnd' ? (G.trump ? '<span class="suit" style="color:' + (G.trump === 'H' || G.trump === 'D' ? '#ff6b7d' : '#fff') + '">' + SYM[G.trump] + '</span>' : '<span class="suit">🚫</span>') : '';
    el.innerHTML = tr + '<div><div>' + esc(who) + ': ' + c.n + ' ' + (G.phase === 'play' && c.mode === 'nt' ? 'No Trump ' + (G.dir === 'up' ? '⬆' : '⬇') : MODE_NAME[c.mode]) + '</div><div class="books"><span style="color:#7fd6ff">Us ' + G.books[0] + '</span>·<span style="color:#ff9aa8">Them ' + G.books[1] + '</span>·<span>need ' + (6 + c.n) + '</span></div></div>';
    el.style.display = 'flex';
  }
  function plateXY(i) { const s = SEAT[i], q = R.project([s.pos[0], 4.95, s.pos[2]]); return [q[0], Math.max(i === 2 ? 58 : 150, q[1])]; }
  function paintPlates() {
    for (let i = 1; i < 4; i++) { const el = $('pl' + i); if (!el) continue; const [x, y] = plateXY(i); el.style.left = x + 'px'; el.style.top = y + 'px'; el.classList.toggle('turn', turnSeat === i); }
  }
  function bubble(i, text, ms) {
    const el = document.createElement('div'); el.className = 'bubble'; el.innerHTML = text;
    const [x, y] = i === 0 ? [window.innerWidth / 2, window.innerHeight * 0.52] : plateXY(i); el.style.left = x + 'px'; el.style.top = (y - 30) + 'px';
    $('bubbles').appendChild(el); setTimeout(() => el.remove(), ms || 1600 * SPEED());
  }
  async function banner(html, ms) { const b = $('gBanner'); b.innerHTML = html; b.style.display = 'block'; await sleep(ms || 1500); b.style.display = 'none'; }

  // ---- my hand on the screen ----
  function paintHand(opts) {
    opts = opts || {};
    const h = G.hands[0].slice(), el = $('hand'), n = h.length;
    const legal = stage === 'play' && G.turn === 0 ? new Set(G.legalPlays(0).map(c => c.id)) : null;
    const vh = window.innerHeight, vw = window.innerWidth, ch = Math.min(vh * 0.3, 160), cw = ch * DECKS.W / DECKS.H;
    el.style.setProperty('--ch', ch + 'px'); el.style.setProperty('--cw', cw + 'px'); document.documentElement.style.setProperty('--ch', ch + 'px');
    const span = Math.min(vw * 0.72, cw * 0.5 * (n - 1) + cw), step = n > 1 ? (span - cw) / (n - 1) : 0, x0 = (vw - span) / 2;
    el.innerHTML = h.map((c, i) => {
      const a = (i - (n - 1) / 2) * (n > 12 ? 2.2 : 3.2), lift = selected === c.id ? 28 : 0, y = Math.abs(i - (n - 1) / 2) * Math.abs(i - (n - 1) / 2) * (n > 12 ? 0.6 : 0.9) - 10;
      const dim = (legal && !legal.has(c.id) && S.set.hints) || (stage === 'wait' && false);
      return '<div class="hc' + (dim ? ' dim' : '') + (selected === c.id ? ' sel' : '') + (marks.has(c.id) ? ' mark' : '') + '" data-id="' + c.id + '" style="left:' + (x0 + i * step) + 'px;transform:translateY(' + (y - lift) + 'px) rotate(' + a + 'deg);z-index:' + i + '"><img src="' + DECKS.cardURL(S.deck, c) + '"></div>';
    }).join('');
    for (const d of el.querySelectorAll('.hc')) d.onclick = () => tapCard(d.dataset.id);
    // the last books: slap the card down on the table
    if (stage === 'play' && G.turn === 0 && n > 0 && n <= 2) { el.insertAdjacentHTML('beforeend', '<button id="slapBtn" style="position:absolute;right:12px;bottom:' + (ch + 18) + 'px;z-index:50;border:0;border-radius:14px;padding:10px 16px;font:900 17px system-ui;background:' + (slapNext ? '#ff3b30;color:#fff;box-shadow:0 0 18px #ff3b30' : '#ffd35a;color:#1b1030') + '">💥 ' + (slapNext ? 'SLAPPING IT' : 'Slap it') + '</button>'); $('slapBtn').onclick = e => { e.stopPropagation(); slapNext = !slapNext; sfx('click'); paintHand(); if (slapNext) toast('Now tap your card to slap it down 💥'); }; }
  }
  let slapNext = false;
  // you only slap a card down when it's the book that gets you there: it takes the trick and that book makes your bid, or it takes the trick (cutting it) and sets the other team
  function slamOK(seat, card) { try { if (!G || G.trick.length || !G.lastTrick || G.lastTrick.winner !== seat || !G.lastTrick.cards.some(t => t.c === card || t.c.id === card.id)) return false;
      const me = seat % 2, them = 1 - me, got = G.books[me]; let need, set;
      if (G.contract && G.contract.n != null) { const bt = G.contract.p % 2; need = 6 + G.contract.n; if (bt === me) return got === need; set = 13 - need + 1; return got === set; }
      const bids = (G.contract && G.contract.bids) || G.bids || []; const myBid = (bids[me] || 0) + (bids[me + 2] || 0), theirBid = (bids[them] || 0) + (bids[them + 2] || 0);
      if (myBid > 0 && got === myBid) return true; return theirBid > 0 && got === 13 - theirBid + 1; } catch (e) { return false; } }
  function slamShake(ms) { const t0 = performance.now(), base = R.cam.pos.slice(); const go = () => { const k = (performance.now() - t0) / ms; if (k >= 1) return; R.cam.pos[1] = base[1] + Math.sin(k * 60) * 0.12 * (1 - k); R.cam.pos[0] = base[0] + Math.cos(k * 47) * 0.08 * (1 - k); requestAnimationFrame(go); }; go(); }
  function tapCard(id) {
    if (stage === 'kitty') { if (marks.has(id)) marks.delete(id); else if (marks.size < 6) marks.add(id); else { toast('You already picked 6. Tap one to put it back.'); return; } sfx('click'); paintHand(); kittyDock(); return; }
    if (stage !== 'play' || G.turn !== 0 || !myResolve) { sfx('no'); return; }
    if (!G.legalPlays(0).some(c => c.id === id)) { sfx('no'); toast(G.ledSuit() ? 'You have to follow suit (' + SUIT_NAME[G.ledSuit()] + ').' : 'Spades aren’t broken yet: lead another suit.'); return; }
    if (S.set.tapPlay === 'two' && selected !== id) { selected = id; sfx('click'); paintHand(); return; }
    selected = null; stage = 'wait'; const r = myResolve; myResolve = null; r && r(id);
  }

  // ---- cards on the table ----
  const tableCards = [];
  async function flyCard(seat, card) {
    const slap = slamOK(seat, card) && (seat === 0 ? slapNext : Math.random() < 0.9); if (seat === 0) slapNext = false;
    if (slap) return slapCard(seat, card);
    const node = W3.tableCard(cardTex(card), cardTex(null)); W3.cardLayer.kids.push(node); tableCards.push(node);
    const s = SEAT[seat], spot = SPOT[seat];
    const from = seat === 0 ? [0, 2.7, 4.6] : [s.pos[0] + Math.sin(s.ry) * 0.7, 2.0, s.pos[2] + Math.cos(s.ry) * 0.7];
    const rotEnd = (Math.random() - 0.5) * 0.35 + (seat % 2 ? Math.PI / 2 : 0);
    const sc = CARD_SC; node.scl = [sc, sc, sc];
    const pl = players[seat];
    if (pl && pl.P) { await tween(220 * SPEED(), k => pl.reach = ease(k)); }
    sfx('card');
    await tween(430 * SPEED(), k => { const e = ease(k); node.pos = [lerp(from[0], spot[0], e), lerp(from[1], spot[1], e) + Math.sin(e * Math.PI) * 0.6, lerp(from[2], spot[2], e)]; node.rot = [seat === 0 ? 0 : (1 - e) * Math.PI, lerp(0, rotEnd, e), 0]; });
    if (pl && pl.P) tween(260 * SPEED(), k => pl.reach = 1 - ease(k));
  }
  async function slapCard(seat, card) {
    const node = W3.tableCard(cardTex(card), cardTex(null)); W3.cardLayer.kids.push(node); tableCards.push(node);
    const s = SEAT[seat], spot = SPOT[seat], sc = CARD_SC * 1.05; node.scl = [sc, sc, sc];
    const from = seat === 0 ? [spot[0], 5.2, spot[2] + 1.2] : [s.pos[0] * 0.7, 5.0, s.pos[2] * 0.7], rotEnd = (Math.random() - 0.5) * 0.25 + (seat % 2 ? Math.PI / 2 : 0);
    const pl = players[seat]; if (pl && pl.P) { await tween(240 * SPEED(), k => pl.reach = ease(k) * 1.2); }
    await tween(150 * SPEED(), k => { const e = k * k; node.pos = [lerp(from[0], spot[0], e), lerp(from[1], spot[1], e), lerp(from[2], spot[2], e)]; node.rot = [seat === 0 ? 0 : (1 - e) * Math.PI, lerp(0, rotEnd, e), 0]; });
    sfx('slam'); if (S.set.vibrate && navigator.vibrate) navigator.vibrate([60, 30, 40]); slamShake(380); bubble(seat, '💥 SLAP!', 1300);
    // everything on the table jumps
    const others = tableCards.filter(n => n !== node).concat(W3.itemLayer.kids), base = others.map(n => n.pos.slice());
    players.forEach(p => { if (p.P) p.hop = 0.5; });
    await tween(420, k => { others.forEach((n, i) => { n.pos = [base[i][0], base[i][1] + Math.abs(Math.sin(k * Math.PI * 2)) * 0.25 * (1 - k), base[i][2]]; }); });
    others.forEach((n, i) => n.pos = base[i]);
    if (pl && pl.P) tween(260 * SPEED(), k => pl.reach = 1 - ease(k));
  }
  async function collectTrick(winner) {
    await sleep(650 * SPEED());
    const s = SEAT[winner], to = [s.pos[0] * 0.55, 1.02, s.pos[2] * 0.6];
    const nodes = tableCards.splice(0, tableCards.length), starts = nodes.map(n => n.pos.slice());
    await tween(380 * SPEED(), k => { const e = ease(k); nodes.forEach((n, i) => { n.pos = [lerp(starts[i][0], to[0], e), starts[i][1] + e * 0.02, lerp(starts[i][2], to[2], e)]; const sc = CARD_SC * (1 - e * 0.5); n.scl = [sc, sc, sc]; n.rot[0] = e * Math.PI; }); });
    nodes.forEach(n => { const i = W3.cardLayer.kids.indexOf(n); if (i >= 0) W3.cardLayer.kids.splice(i, 1); });
    // a little stack of won books near the winner
    const pile = W3.tableCard(cardTex(null), cardTex(null)); const team = teamOf(winner), cnt = G.books[team];
    pile.pos = [to[0] + (cnt % 4) * 0.05, 1.02 + cnt * 0.012, to[2]]; pile.rot = [0, 0.3 * (cnt % 3), 0]; pile.scl = [0.55, 0.55, 0.55]; pile.isPile = true;
    W3.cardLayer.kids.push(pile);
  }
  function setFans() { for (let i = 1; i < 4; i++) if (players[i].P) W3.fanCards(players[i].P, G.hands[i].length, cardTex(null)); }

  // ---- computer players (with difficulty) ----
  const DIFF = { easy: { mistake: 0.42, bidAdj: -0.6 }, normal: { mistake: 0.14, bidAdj: 0 }, hard: { mistake: 0.03, bidAdj: 0.2 }, expert: { mistake: 0, bidAdj: 0.35 } };
  function aiBid(p) {
    const d = DIFF[S.set.difficulty]; let b = G.aiBid(p);
    if (b && d.bidAdj < 0 && Math.random() < 0.35) { const L = G.legalBids(p); if (L.canPass) b = null; }
    if (!b && d.bidAdj > 0 && Math.random() < d.bidAdj) { const plan = G.bestPlan(G.hands[p]); const L = G.legalBids(p); const est = plan.v + 2.3 + d.bidAdj; const ok = L.bids.find(x => x.mode === plan.mode && x.n <= Math.floor(est - 6 + 0.5)); if (ok) b = ok; }
    return b;
  }
  function aiPlay(p) {
    const d = DIFF[S.set.difficulty];
    if (Math.random() < d.mistake) { const L = G.legalPlays(p); return L[Math.floor(Math.random() * L.length)]; }
    return G.aiPlay(p);
  }

  // ---- my turns ----
  function dock(html) { const d = $('gDock'); d.innerHTML = html; d.style.display = html ? 'flex' : 'none'; d.classList.remove('dockWide'); if (html && d.scrollHeight > d.clientHeight + 2) d.classList.add('dockWide'); } // big cards: the bid box spreads out sideways so it stays above the tops of your cards and under the top buttons
  function myBid() {
    return new Promise(res => {
      const L = G.legalBids(0); let n = null, md = null;
      const draw = () => {
        const nums = [3, 4, 5, 6, 7].filter(x => x >= G.rules.minBid);
        const okN = x => L.bids.some(b => b.n === x && (!md || b.mode === md)), okM = m => L.bids.some(b => b.mode === m && (!n || b.n === n));
        dock('<div class="h">Your bid' + (G.high ? ' · to beat: ' + bidText(G.high) + ' (' + esc(G.high.p === 0 ? 'you' : names[G.high.p]) + ')' : '') + '</div>' +
          '<div class="btns">' + nums.map(x => '<button class="num' + (n === x ? ' on' : '') + '" data-n="' + x + '"' + (okN(x) ? '' : ' disabled') + '>' + x + '</button>').join('') + '</div>' +
          '<div class="btns">' + [['up', 'Uptown ⬆'], ['down', 'Downtown ⬇'], ['nt', 'No Trump']].map(([m, t]) => '<button class="btn ' + (md === m ? '' : 'ghost') + '" data-m="' + m + '"' + (okM(m) ? '' : ' disabled') + '>' + t + '</button>').join('') + '</div>' +
          '<div class="btns">' + (L.canPass ? '<button class="btn red" id="bPass">Pass</button>' : '<span class="sub">You’re the dealer and everyone passed, so you have to bid.</span>') + '<button class="btn green" id="bGo"' + (n && md && L.bids.some(b => b.n === n && b.mode === md) ? '' : ' disabled') + '>Bid ' + (n && md ? n + ' ' + MODE_NAME[md] : '') + '</button></div>');
        for (const b of $('gDock').querySelectorAll('[data-n]')) b.onclick = () => { sfx('click'); n = +b.dataset.n; if (md && !L.bids.some(x => x.n === n && x.mode === md)) md = null; draw(); };
        for (const b of $('gDock').querySelectorAll('[data-m]')) b.onclick = () => { sfx('click'); md = b.dataset.m; if (n && !L.bids.some(x => x.n === n && x.mode === md)) n = null; draw(); };
        if ($('bPass')) $('bPass').onclick = () => { dock(''); res(null); };
        $('bGo').onclick = () => { dock(''); res({ n, mode: md }); };
      };
      draw();
    });
  }
  function kittyDock() {
    dock('<div class="h">You won the bid! Pick ' + (6 - marks.size) + ' more card' + (6 - marks.size === 1 ? '' : 's') + ' to throw away</div><div class="btns"><button class="btn ghost" id="kAuto">Pick for me</button><button class="btn green" id="kGo"' + (marks.size === 6 ? '' : ' disabled') + '>Done</button></div>');
    $('kAuto').onclick = () => { sfx('click'); marks = new Set(G.aiKitty(0).discard); paintHand(); kittyDock(); };
    $('kGo').onclick = () => { sfx('click'); const r = myResolve; myResolve = null; r && r([...marks]); };
  }
  function chooseTrump() {
    return new Promise(res => {
      const nt = G.contract.mode === 'nt';
      dock(nt ? '<div class="h">No Trump: play it Uptown or Downtown?</div><div class="btns"><button class="btn" data-c="up">Uptown ⬆ (high cards win)</button><button class="btn blue" data-c="down">Downtown ⬇ (low cards win)</button></div>'
        : '<div class="h">Name trump (' + MODE_NAME[G.contract.mode] + ')</div><div class="btns">' + ['S', 'H', 'D', 'C'].map(s => '<button class="trumpBtn" data-c="' + s + '" style="color:' + (s === 'H' || s === 'D' ? '#c8102e' : '#111') + '">' + SYM[s] + '</button>').join('') + '</div>');
      for (const b of $('gDock').querySelectorAll('[data-c]')) b.onclick = () => { sfx('click'); dock(''); res(b.dataset.c); };
    });
  }

  // ---------- ONLINE: play with friends ----------
  // Every phone runs the same game. A tiny free server keeps the table's list of moves (bids, kitty, cards);
  // the host's phone also plays for any empty seat. Seats are numbered for the whole table; on each phone
  // seat 0 is always "you", so moves are turned around to each player's point of view.
  const NET_URL = 'https://script.google.com/macros/s/AKfycbwkZbTcpEqUPAWh8T-6YZGFpz6HqP8Z7D1oM0Y6rWZ4phENTl8zHyd4YzFzMvGUJVv3/exec';
  const NET = { on: false, code: '', seat: 0, tok: '', host: false, table: null, log: [], next: 0, chatSeen: 0, polling: false, ai: new Set(), lobbyT: null };
  const gl = l => (l + NET.seat) % 4, lc = g => (g - NET.seat + 4) % 4;
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // Online tables run phone-to-phone (see p2p.js). Tables from older versions of the game still use the server.
  let guestDialing = null;
  function guestConnect() {
    if (guestDialing) return guestDialing; const code = NET.code;
    guestDialing = P2P.dial('table:' + code, 15000).then(C => { if (NET.code !== code) { C.close(); throw new Error('Left the table.'); } NET.conn = C; C.onpush = () => { NET.poke = Date.now(); }; C.onclose = () => { if (NET.conn === C) NET.conn = null; }; })
      .finally(() => { guestDialing = null; });
    return guestDialing;
  }
  async function guestCall(op, p) {
    for (let tries = 0; ; tries++) {
      try { if (!NET.conn || NET.conn.closed) await guestConnect(); const r = await NET.conn.call(op, p, 10000); NET.lastOk = Date.now(); return r; }
      catch (e) { if (NET.conn) NET.conn.close(); NET.conn = null; if (tries >= 1) throw new Error(op === 'join' ? 'Couldn’t reach that table. Check the code, and make sure the host still has the game open.' : 'Lost the connection to the host’s phone. Trying again…'); }
    }
  }
  async function netCall(op, params) {
    if (NET.p2p) {
      const p = Object.assign({}, NET.tok ? { tok: NET.tok } : {}, NET.watch ? { watch: 1 } : {}, params || {});
      const j = NET.hostObj ? JSON.parse(JSON.stringify(NET.hostObj.handle(op, p))) : await guestCall(op, p);
      if (!j.ok && !j.stale) throw new Error(j.error || 'Something went wrong.');
      return j;
    }
    const q = new URLSearchParams(Object.assign({ op }, NET.code && op !== 'create' && op !== 'join' ? { code: NET.code } : {}, NET.tok ? { tok: NET.tok } : {}, params || {}));
    let j; try { const r = await fetch(NET_URL + '?' + q.toString(), { redirect: 'follow' }); j = await r.json(); }
    catch (e) { throw new Error('Can’t reach the game server. Check your internet.'); }
    if (!j.ok && !j.stale) throw new Error(j.error || 'Something went wrong.');
    return j;
  }
  function netTake(t) { // merge a table view from the server
    NET.table = t;
    for (const a of t.log || []) if (a.i >= NET.log.length) NET.log[a.i] = a;
    for (const m of t.chat || []) if (m.i >= NET.chatSeen) { NET.chatSeen = m.i + 1; if (String(m.text).indexOf(FX + 'hx.') === 0) { if (window.HUSTLE) try { HUSTLE.onMsg(m.s, String(m.text).slice(FX.length + 3), m.s === NET.seat); } catch (e) {} continue; } if (String(m.text).indexOf(FX + 'sw.') === 0) { if (window.SWITCHES && mode === 'game') try { SWITCHES.onMsg(lc(m.s), String(m.text).slice(FX.length + 3)); } catch (e) {} continue; } if (String(m.text).indexOf(FX + 'dv.') === 0) { if (window.DEV) try { DEV.onMsg(m.s, String(m.text).slice(FX.length + 3)); } catch (e) {} continue; } if (String(m.text).indexOf(FX + 'wd.') === 0) { if (window.WEED && m.s !== NET.seat) try { WEED.onMsg(m.s, String(m.text).slice(FX.length + 3)); } catch (e) {} continue; } if (String(m.text).indexOf(FX + 'dj.') === 0) { if (window.DJ) try { DJ.onMsg(m.s, String(m.text).slice(FX.length + 3), m.s === NET.seat, m.name || names[lc(m.s)] || 'Somebody'); } catch (e) {} continue; } if (String(m.text).indexOf(FX) === 0) { const [id, to] = String(m.text).slice(FX.length).split(':'); if (mode === 'game' && m.s !== NET.seat) { if (id.indexOf('party.') === 0) { if (window.PARTY) PARTY.remote(id.slice(6) + ':' + lc(+to), lc(m.s)); } else fireGadget(id, lc(+to), lc(m.s)); } continue; } if (mode === 'game' && m.s !== NET.seat) { const sp = NET.table && NET.table.seats && NET.table.seats[m.s]; if (!(sp && isMuted(sp.pid))) { const l = lc(m.s); bubble(l, '💬 ' + esc(clean(m.text)), 4000); if (l === 0) toast(esc(m.name) + ': ' + esc(clean(m.text)), 4000); } } NET.chatLog.push(m); NET.chatLog = NET.chatLog.slice(-40); }
    if (t.seats) for (let g = 0; g < 4; g++) { const s = t.seats[g]; if (s && s.ai) NET.ai.add(g);
      const l = lc(g); if (s && l > 0 && NET.on && names[l] !== s.name) { names[l] = s.name; const el = $('pl' + l); if (el && el.querySelector('.nm')) el.querySelector('.nm').textContent = s.name; } }
    if (t.started && t.seats) { const me = myPid(); for (const x of t.seats) { const f = x && x.pid && (S.friends || []).find(y => y.pid === x.pid); if (f && !f.pending) { f.name = x.name; f.last = Date.now(); } } }
  }
  async function netPoll() {
    const t = await netCall('get', { since: NET.log.length, chatSince: NET.chatSeen }); netTake(t.table); return t.table;
  }
  // Wait for the next move in the list (the host plays for computer seats and for anyone who left).
  async function netNext(run, kind, p, aiFn, delay) {
    const g = gl(p);
    while (true) {
      tk(run);
      while (NET.log[NET.next] && (NET.log[NET.next].t === 'ai' || NET.log[NET.next].t === 'human')) { const a = NET.log[NET.next]; if (a.t === 'ai') NET.ai.add(a.s); else NET.ai.delete(a.s); NET.next++; paintNetPlates(); }
      const a = NET.log[NET.next];
      if (a) { if (a.t !== kind || a.s !== g) throw new Error('The table got out of step. Ask the host to start a new table.'); NET.next++; return a.v; }
      if (NET.host && NET.ai.has(g)) { await sleep(delay); tk(run); const v = aiFn(); if (await netPush({ t: kind, s: g, v })) return v; continue; }
      if (NET.host && NET.table && NET.table.seats[g] && NET.table.seats[g].away && !NET.ai.has(g)) { if (await netPush({ t: 'ai', s: g })) { NET.ai.add(g); toast(esc(NET.table.seats[g].name) + ' left, so the computer plays for them.'); paintNetPlates(); } continue; }
      await sleep(900); try { await netPoll(); } catch (e) {}
    }
  }
  async function netPush(a) { // add my move to the list; false if the list moved on first
    for (let k = 0; k < 3; k++) {
      try { const j = await netCall('act', { n: NET.next, a: JSON.stringify(a) }); if (j.ok) { a.i = NET.next; NET.log[NET.next] = a; NET.next++; return true; } netTake(j.table); return false; }
      catch (e) { if (k === 2) { toast(esc(e.message)); throw e; } await sleep(1200); }
    }
  }
  // Decide a move for local seat p: me (tap), the computer (host only) or a friend (wait for their move).
  async function decide(run, kind, p, mine, ai, delay) {
    if (!NET.on) { if (p === 0) return await mine(); await sleep(delay); tk(run); return ai(); }
    const g = gl(p);
    if (NET.watch) return await netNext(run, kind, p, ai, delay); // just watching: every move comes from the table
    if (p === 0 && !NET.ai.has(g)) {
      while (NET.log[NET.next] && (NET.log[NET.next].t === 'ai' || NET.log[NET.next].t === 'human')) { const a = NET.log[NET.next]; if (a.t === 'ai') NET.ai.add(a.s); else NET.ai.delete(a.s); NET.next++; }
      if (NET.log[NET.next] || NET.ai.has(g)) return await netNext(run, kind, p, ai, delay); // already played (catching up after joining)
      const v = await mine(); tk(run);
      while (NET.log[NET.next] && (NET.log[NET.next].t === 'ai' || NET.log[NET.next].t === 'human')) { const a = NET.log[NET.next]; if (a.t === 'ai') NET.ai.add(a.s); else NET.ai.delete(a.s); NET.next++; }
      if (NET.ai.has(g)) return await netNext(run, kind, p, ai, delay); // I was away and the computer took over
      if (await netPush({ t: kind, s: g, v })) return v;
      return await netNext(run, kind, p, ai, delay);
    }
    return await netNext(run, kind, p, ai, delay);
  }
  function paintNetPlates() {
    if (!NET.on || !NET.table) return;
    for (let l = 1; l < 4; l++) { const el = $('pl' + l); if (!el) continue; const s = NET.table.seats[gl(l)]; const pid = s && !s.ai && s.pid && s.pid !== myPid() ? s.pid : '';
      const fr = pid && (S.friends || []).find(f => f.pid === pid); let tag = el.querySelector('.frTag');
      if (pid && !tag) { tag = document.createElement('span'); tag.className = 'frTag'; tag.style.cssText = 'margin-left:4px;font-size:12px'; const nm = el.querySelector('.nm'); (nm || el).appendChild(tag); }
      if (tag) tag.textContent = !pid ? '' : fr ? (fr.pending ? ' ⏳ sent' : ' 👥 friend') : ' ➕ add friend';
      el.style.pointerEvents = 'auto'; el.onclick = !pid ? null : () => { sfx('click'); if (window.PROFILE) PROFILE.mini({ pid, name: s.name, look: s.look, game: S.game }); else if (!fr) friendRequest(pid, s.name).then(paintNetPlates); }; } // tap their name: their record for this game, add them, see their profile
    for (let l = 1; l < 4; l++) { const el = $('pl' + l); if (!el) continue; const g = gl(l), s = NET.table.seats[g]; const tm = el.querySelector('.tm'); if (tm) tm.textContent = (l === 2 ? 'Partner' : 'Opponent') + (s && !s.ai && NET.ai.has(g) ? ' · bot playing for them' : s && s.ai ? ' · BOT' : ' · real person'); }
    markBots();
    const mine = $('gMine'); if (mine) mine.style.display = NET.ai.has(NET.seat) ? 'block' : 'none';
  }
  function markBots() { for (let l = 1; l < 4; l++) { const el = $('pl' + l); if (!el) continue; const g = NET.on ? gl(l) : l, s = NET.on && NET.table ? NET.table.seats[g] : null, bot = !NET.on || (s && (s.ai || NET.ai.has(g)));
    const nm = el.querySelector('.nm'); if (nm) { const t = nm.firstChild && nm.firstChild.nodeType === 3 ? nm.firstChild : null, base = (t ? t.textContent : nm.textContent).replace(/^🤖 /, ''); if (t) t.textContent = (bot ? '🤖 ' : '') + base; }
    el.classList.toggle('botPlate', !!bot); el.title = bot ? 'Computer player (a bot)' : ''; } }
  NET.chatLog = [];
  function p2pDrop() { const H = NET.hostObj, C = NET.conn; NET.hostObj = null; NET.conn = null; NET.p2p = false; if (H) H.stop(); if (C) setTimeout(() => C.close(), 1500); }
  function netLeave() { if (NET.watch) { NET.watch = false; const wb = $('watchBar'); if (wb) wb.remove(); p2pDrop(); clearTimeout(NET.lobbyT); NET.on = false; NET.code = ''; NET.tok = ''; NET.table = null; return; } if (NET.on || NET.code) { netCall('leave').catch(() => {}).finally(p2pDrop); } else p2pDrop(); clearTimeout(NET.lobbyT); NET.on = false; NET.code = ''; NET.tok = ''; NET.table = null; try { delete S.net; save(); } catch (e) {}  const m = $('gMine'); if (m) m.style.display = 'none'; }
  function netReset(code, tok, seat, host, table) {
    Object.assign(NET, { watch: false, on: false, code, tok, seat, host, table, log: [], next: 0, chatSeen: 0, ai: new Set(), chatLog: [] });
    S.net = { code, tok, at: Date.now() }; save();
  }
  function shareInvite() {
    const text = 'Come play with me on Trap House Casino! Tap this to join my table (Android gets the app, iPhone plays right in the browser): https://allmodsakakrooklyn.github.io/traphousecasino/?join=' + NET.code + '  · Table code: ' + NET.code;
    window.__bwShareOut(text, 'Invite copied. Paste it in a text to your friends.');
  }
  // A QR code friends scan with their phone camera: Android phones get the game (stored with the game's server),
  // and with a table code it opens straight to that table.
  // Updates: the newest BidWhist-update-N.apk in the owner's Drive is the latest version. If it's newer than this app, offer it.
  let updSeen = 0;
  async function checkUpdate() {
    try { if (!window.BWApp || !BWApp.versionCode) return; const mine = +BWApp.versionCode() || 0; if (!mine) return;
      const j = await (await fetch(((() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL) + '?get=appver')).json(); if (!j || !j.n || !j.url || j.n <= mine || updSeen === j.n) return; updSeen = j.n;
      const inApp = !!BWApp.installApk;
      const i = await dialog('<h3>⬆️ App update</h3><p class="sub">' + (inApp ? 'The Android part of the game got an upgrade. Tap <b>Update</b>: it downloads right here, then Android asks once. Tap <b>Update</b> there too.' : 'A new Trap House Casino is out (version ' + j.n + '; you have ' + mine + '). Tap <b>Update</b>, let it download, then open it and tap <b>Install</b>.') + ' Your coins, stuff and friends stay.</p>', [['Update', 'btn green'], ['Later', 'btn ghost']]);
      if (i === 0) { if (inApp) { toast('Downloading the update…', 4000); BWApp.installApk(j.url); } else { try { BWApp.openUrl(j.url); } catch (e) { window.open(j.url, '_blank'); } } }
    } catch (e) {}
  }
  // Game files update by themselves: the app downloads them on open and tells us here. Reload when it's safe.
  const HOT = { v: 0 };
  function tryHot() { if (!HOT.v) return; const busy = mode !== 'home' || NET.code || $('dlg').classList.contains('on') || ($('bgp') && $('bgp').style.display === 'flex'); if (busy) return; HOT.v = 0; toast('⬆️ Got the newest version. Loading it…', 2500); setTimeout(() => { const u = window.BWApp && BWApp.startUrl ? BWApp.startUrl() : ''; if (u && u !== location.href.split(/[?#]/)[0]) location.replace(u); else location.reload(); }, 1200); }
  window.__hotReady = v => { HOT.v = v; tryHot(); }; setInterval(tryHot, 3000);
  // the ⬆️ button on the main screen: look for an update right now
  async function checkNow() { sfx('click'); toast('Checking for updates…', 1500); NEWEST.at = 0; const N = await newestFiles(), cur = +RUNV || 0;
    if (!N.v) { toast('Couldn’t reach the update server. Check your internet and try again.', 3500); return; }
    if (N.v > cur) {
      if (window.BWApp && BWApp.checkFiles) { const av = BWApp.versionCode ? +BWApp.versionCode() || 0 : 0; if (N.minApp && av && N.minApp > av) { appDownload(); return; } toast('⬆️ Getting update ' + N.v + '… it loads by itself in a few seconds.', 5000); BWApp.checkFiles(); return; }
      toast('⬆️ Loading update ' + N.v + '…', 2500); setTimeout(() => { location.replace(location.href.split(/[?#]/)[0] + '?v=' + N.v); }, 900); return; }
    updSeen = 0; await checkUpdate(); toast('✅ You’re on the newest version (' + cur + ').', 3000); }
  // Older game files? Before you play, check what's online and offer the update (with a download of the app if the files alone can't do it).
  const NEWEST = { at: 0, v: 0, minApp: 0, asked: 0 };
  async function newestFiles() { if (Date.now() - NEWEST.at < 60000) return NEWEST; try { const j = await (await fetch('https://allmodsakakrooklyn.github.io/traphousecasino/www.json?t=' + Date.now(), { cache: 'no-store' })).json(); NEWEST.v = +j.v || 0; NEWEST.minApp = +j.minApp || 0; NEWEST.at = Date.now(); } catch (e) {} return NEWEST; }
  async function appDownload() { try { const j = await (await fetch(((() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL) + '?get=appver')).json(); if (j && j.url) { if (window.BWApp && BWApp.installApk) { toast('Downloading the update…', 4000); BWApp.installApk(j.url); } else if (window.BWApp && BWApp.openUrl) BWApp.openUrl(j.url); else window.open(j.url, '_blank'); return; } } catch (e) {} toast('Couldn’t reach the update. Try again in a minute.'); }
  async function updateGate() { // true = go ahead and play
    const mine = parseInt(RUNV, 10) || 0, N = await newestFiles(); if (!N.v || !mine || N.v <= mine) return true;
    const app = window.BWApp && BWApp.versionCode ? (+BWApp.versionCode() || 0) : 0, needApp = !!app && N.minApp > app;
    const i = await dialog('<h3>⬆️ Update ' + N.v + ' is out</h3><p class="sub">You’re on ' + mine + '. Get the newest stuff before you play? It only takes a few seconds and you keep all your coins and stuff.</p>', [['⬆️ Update now', 'btn green'], ['Play anyway', 'btn ghost']]);
    if (i !== 0) return true;
    if (!window.BWApp) { location.replace(location.pathname + '?v=' + N.v); return false; } // browser: just load the newest files
    if (needApp || !BWApp.checkFiles) { appDownload(); return false; }
    toast('⬆️ Getting update ' + N.v + '…', 4000); BWApp.checkFiles();
    setTimeout(async () => { if ((parseInt(RUNV, 10) || 0) >= N.v) return; const k = await dialog('<h3>Update is taking a while</h3><p class="sub">Download the whole app instead? It installs right over this one and keeps everything.</p>', [['Download the app', 'btn green'], ['Wait', 'btn ghost']]); if (k === 0) appDownload(); }, 45000);
    return false;
  }
  setTimeout(async () => { const N = await newestFiles(), mine = parseInt(RUNV, 10) || 0; if (N.v > mine && mine && mode === 'home' && !$('dlg').classList.contains('on')) updateGate(); }, 6000);
  window.__apkProg = p => toast('Downloading the update… ' + p + '%', 2500);
  window.__apkNeedAllow = () => dialog('<h3>One-time setting</h3><p>Android needs your OK for the game to update itself. Turn on <b>Allow from this source</b>, come back, and tap Update again.</p>');
  window.__apkFail = m => dialog('<h3>Update didn’t finish</h3><p>' + esc(m || 'Try again in a minute.') + '</p>');
  setInterval(() => { try { if (mode === 'home' && !document.hidden && window.PARTY && PARTY.exhale && S.look && S.look.face2 === 'f5_0') PARTY.exhale(2, false); } catch (e) {} }, 6000); // the joint in his mouth: blow smoke now and then
  setTimeout(checkUpdate, 4000); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(checkUpdate, 1500); });
  function gameQr(code) {
    const link = 'https://allmodsakakrooklyn.github.io/traphousecasino/' + (code ? '?join=' + code : ''); // Android gets the app, iPhone plays in the browser
    let cv = null; try { cv = QR.toCanvas(link, 520); } catch (e) { toast(e.message); return; }
    dialog('<h3>' + (code ? 'Scan to join table ' + esc(code) : 'Scan to get Trap House Casino') + '</h3><p class="sub">Point a phone camera at this. Android phones get the app, iPhones play right in the browser' + (code ? ', and it opens your table' : '') + '.</p><div id="qrBox" style="display:flex;justify-content:center;margin:6px 0"></div>', [['Done', 'btn']]).then(() => { if (code && NET.code === code && !NET.on) lobby(); });
    setTimeout(() => { const b = $('qrBox'); if (b) { cv.style.cssText = 'width:230px;height:230px;background:#fff;border-radius:10px;image-rendering:pixelated'; b.appendChild(cv); } }, 30);
  }
  setTimeout(() => { const f = (location.search.match(/[?&]friend=([a-z0-9]{12,32})/i) || [])[1]; if (f) NEED(() => friendRequest(f.toLowerCase())); }, 4000);
  window.__openFriend = f => { if (f) setTimeout(() => NEED(() => friendRequest(String(f).toLowerCase())), 800); };
  window.__openJoin = code => { code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!code) return; setTimeout(() => netJoin(code), 600); };
  function credit() { return window.MAYA ? '<p class="sub" style="font-size:12px;opacity:.75">' + esc(MAYA.CREDIT) + '</p>' : ''; }
  // everything we use that somebody else made, and the license it's under (shown in Settings → Credits & legal)
  // ---------- ⚖️ Disclaimer & legal (button on the main screen, and in Settings) ----------
  function legalPage() { if (window.TERMS) { dialog('<h3>⚖️ Disclaimer & player agreement</h3><div class="rules" style="max-height:60vh;overflow:auto;text-align:left;font-size:13px;line-height:1.45">' + TERMS.TEXT + '</div>', [['Close', 'btn ghost']]); return; } const sec = (t, b) => '<h4 style="margin:12px 0 4px;color:#ffd35a">' + t + '</h4>' + b;
    dialog('<h3>⚖️ Disclaimer & legal</h3><div class="rules" style="max-height:58vh;overflow:auto;text-align:left;font-size:13px;line-height:1.45">' +
      '<p><b>By playing Trap House Casino you agree to everything on this page.</b> If you don’t agree, don’t play.</p>' +
      '<div style="padding:10px 12px;border:3px solid #ff5a3c;border-radius:12px;background:rgba(255,90,60,.12);margin:6px 0"><b style="font:900 20px system-ui;color:#ff5a3c">🗣️ WE CENSOR NOTHING. FREE SPEECH LIVES HERE.</b><br>Players can say anything, including insults and slurs. What they say is on them, not us. Tap a name → 🔇 Mute or 🚫 Block. Settings → 🤬 Cuss filter blanks cussing on your phone only.</div>' + sec('1. Stuff other people put in the game', '<p>Players post their own names, pictures, banners, crew pictures, chat, wall tags, and links that play on the TVs, the theater screens and the drive-in screens. <b>That content belongs to the player who posted it, and that player alone is responsible for it.</b> We don’t write it, check it ahead of time, host the videos, or endorse any of it. Videos and streams on the screens come straight from YouTube, Twitch, Kick, Vimeo or wherever the link points, and play on each viewer’s own phone.</p>') +
      sec('2. The laws that protect a game like this one', '<ul style="padding-left:18px;margin:4px 0">' +
        '<li><b>Section 230 of the Communications Decency Act (47 U.S.C. § 230).</b> An online service is not treated as the publisher or speaker of what its users post, and isn’t liable for good-faith moderation (removing or limiting content it finds objectionable).</li>' +
        '<li><b>The DMCA safe harbor (17 U.S.C. § 512).</b> A service that hosts or links to user content isn’t liable for copyright infringement by its users if it doesn’t know about the infringement, takes it down when properly notified, and has a policy against repeat infringers. Send takedown notices through the game (Settings → 🚩 Report) and we remove the content.</li>' +
        '<li><b>The First Amendment.</b> Speech in this game, including grown, crude and uncensored language, is protected expression. This is an 18+ game and players are warned before they enter.</li>' +
        '<li><b>No gambling.</b> Coins and Suspicious Bags are play money. Nothing in the game can be cashed out, sold or traded for real money or prizes. Without a real prize, the card, dice and casino games are not gambling under U.S. gambling laws, and the federal online gambling law (UIGEA, 31 U.S.C. §§ 5361–5367) only covers real-money bets. Buying coins or bags is buying game content, not placing a bet.</li>' +
        '<li><b>Adults only.</b> The game is for people 18 and older and doesn’t knowingly collect anything from children, so the children’s privacy law (COPPA, 15 U.S.C. § 6501 and following) doesn’t apply. If we learn a player is under 18, we remove them.</li>' +
        '<li><b>Fiction and parody.</b> Every person, place, car, drink, shoe, store, street and city in the game is made up. Any match to a real one is a coincidence, and nothing in the game is sponsored or endorsed by any real company or person.</li>' +
        '<li><b>No warranty.</b> The game is provided “as is,” with no promises it works all the time or never loses anything. To the fullest extent the law allows, we aren’t liable for indirect, incidental or consequential damages from using it.</li></ul>') +
      sec('3. Streaming and recording the game', '<p>You can stream or record your own gameplay. If you do, <b>you</b> are responsible for what ends up in your stream, including whatever other players put on the screens, in chat, on walls or in pictures. We don’t control what plays on a screen at any moment and aren’t responsible for it showing up in your stream. Mute or hide anything you don’t want shown.</p>') +
      sec('4. Rules for what you post', '<p>Don’t post anything illegal: no sexual content involving minors, no real threats, no doxxing (someone’s real address or private info), no pirated movies or shows, and nothing you don’t have the right to share. Break these and you get removed, and we cooperate with law enforcement when the law requires it. Grown talk, cussing and trash talk are fine.</p>') +
      sec('5. Report something', '<p>See something that’s yours, illegal or way over the line? Tap a player’s name → 🚩 Report, or use Settings → 🚩 Report. We review it and take it down.</p>') +
      '<p class="sub" style="margin-top:12px">Plain-English summary, not legal advice. Laws differ by state and country, and in some places a few of these protections may not apply.</p></div>', [['Close', 'btn ghost']]); }
  function reportAsk(about) { about = about || {};
    dialog('<h3>🚩 Report</h3><p class="sub">' + (about.name ? 'About <b>' + esc(about.name) + '</b>. ' : '') + 'Something illegal, someone’s private info, your stuff posted without permission (copyright takedown), or way over the line. Say what and where.</p><textarea id="rpText" maxlength="600" rows="4" style="width:100%;box-sizing:border-box;font:inherit;padding:9px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff" placeholder="What happened, and where (which screen, which theater, whose wall)…"></textarea>',
      [['Cancel', 'btn ghost'], ['🚩 Send report', 'btn green', async () => { const text = (($('rpText') || {}).value || '').trim(); if (text.length < 5) { toast('Say what happened first.'); return; }
        try { const u = fastSrv(); const j = await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'rpt', pid: myPid(), name: S.set.name || 'Player', about: about.pid || '', aboutName: about.name || '', where: about.where || mode, text }) }).then(r => r.json()); if (!j.ok) throw new Error(j.error || 'Didn’t go through.'); toast('🚩 Got it. We’ll look at it.', 3000); } catch (e) { toast('Couldn’t send it: ' + esc(e.message)); } }]]); }
  function bugAsk() { const where = mode === 'theater' && window.THEATER && THEATER._T.room ? THEATER._T.room[1] : mode;
    dialog('<h3>🐞 Report a bug</h3><p class="sub">What broke, what looks wrong, or what didn’t work? Say where you were and what you tapped. Your game version and phone type get sent with it, nothing else.</p><textarea id="bgText" maxlength="800" rows="4" style="width:100%;box-sizing:border-box;font:inherit;padding:9px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff" placeholder="Example: in the pool hall, Rack ’em up didn’t do anything…"></textarea>',
      [['Cancel', 'btn ghost'], ['🐞 Send', 'btn green', async () => { const text = (($('bgText') || {}).value || '').trim(); if (text.length < 5) { toast('Say what happened first.'); return; }
        const ua = navigator.userAgent, dev = (/Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iPhone' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'Other') + (window.BWApp ? ' app' : ' web') + ' · ' + innerWidth + 'x' + innerHeight + ' · ' + (S.set.quality || 'high');
        try { const j = await fetch(fastSrv(), { method: 'POST', body: JSON.stringify({ op: 'bug', pid: myPid(), name: S.set.name || 'Player', where, ver: String(window.WWW_V || (window.UPDATES && UPDATES[0] && UPDATES[0][0]) || ''), dev, text }) }).then(r => r.json()); if (!j.ok) throw new Error(j.error || 'Didn’t go through.'); toast('🐞 Got it. Thanks, we’ll fix it.', 3000); } catch (e) { toast('Couldn’t send it: ' + esc(e.message)); } }]]); }
  async function bugsInbox() { if (!isOwner()) return; let j; try { j = await fetch(fastSrv(), { method: 'POST', body: JSON.stringify({ op: 'bugGet', tok: (S.acct && S.acct.tok) || '' }) }).then(r => r.json()); } catch (e) { toast('Couldn’t load bugs.'); return; }
    const L = (j && j.list) || [], open = L.filter(b => !b.done).length; dialog('<h3>🐞 Bug reports (' + open + ' open)</h3><div style="max-height:56vh;overflow:auto;text-align:left;font-size:13px">' + (L.length ? L.map(b => '<div style="border-top:1px solid rgba(255,255,255,.15);padding:6px 0;opacity:' + (b.done ? 0.55 : 1) + '">' + (b.done ? '✅ ' : '🐞 ') + '<b>' + esc(b.name) + '</b> · ' + esc(b.where) + ' · v' + esc(b.ver) + ' · <span class="sub">' + esc(b.dev) + ' · ' + new Date(b.at).toLocaleString() + '</span><br>' + esc(b.text) + '</div>').join('') : '<p>No bugs reported.</p>') + '</div>', [['Close', 'btn ghost']]); }
  async function reportsInbox() { if (!isOwner()) return; let j; try { j = await fetch(fastSrv(), { method: 'POST', body: JSON.stringify({ op: 'rptGet', tok: (S.acct && S.acct.tok) || '' }) }).then(r => r.json()); } catch (e) { toast('Couldn’t load reports.'); return; }
    const L = (j && j.list) || []; dialog('<h3>🚩 Reports (' + L.length + ')</h3><div style="max-height:56vh;overflow:auto;text-align:left;font-size:13px">' + (L.length ? L.map(r => '<div style="border-top:1px solid rgba(255,255,255,.15);padding:6px 0"><b>' + esc(r.name) + '</b>' + (r.aboutName ? ' about <b>' + esc(r.aboutName) + '</b>' : '') + ' · ' + esc(r.where) + ' · <span class="sub">' + new Date(r.at).toLocaleString() + '</span><br>' + esc(r.text) + '</div>').join('') : '<p>No reports.</p>') + '</div>', [['Close', 'btn ghost']]); }
  // ---------- mute, block and the optional cuss filter (each player decides for themselves; nothing is censored for anybody else) ----------
  const CUSS = /\b(f+u+c+k+\w*|sh+i+t+\w*|bitch\w*|ass(hole)?s?|damn|n+i+g+g+(a|er)s?|hoes?|pussy|dick\w*|cunt\w*|bastard\w*|motherf\w*|mf)\b/gi;
  const isMuted = pid => !!(pid && S.mute && S.mute[pid]), isBlocked = pid => !!(pid && S.mute && S.mute[pid] === 2);
  const clean = t => S.set.clean ? String(t).replace(CUSS, w => w[0] + '*'.repeat(Math.max(1, w.length - 1))) : String(t);
  function muteSet(pid, name, v) { S.mute = S.mute || {}; S.muteNames = S.muteNames || {}; if (v) { S.mute[pid] = v; S.muteNames[pid] = name || 'Player'; } else { delete S.mute[pid]; delete S.muteNames[pid]; } save(); toast(v === 2 ? '🚫 Blocked ' + esc(name) + '. You won’t see their chat, pictures or posts.' : v ? '🔇 Muted ' + esc(name) + '.' : '✅ ' + esc(name) + ' is back.', 3000); }
  function muteList() { const L = Object.keys(S.mute || {}); dialog('<h3>🔇 Muted & blocked</h3>' + (L.length ? '<div style="max-height:50vh;overflow:auto;text-align:left">' + L.map(p => '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.12)"><b style="flex:1">' + esc((S.muteNames || {})[p] || 'Player') + '</b><span class="sub">' + (S.mute[p] === 2 ? '🚫 blocked' : '🔇 muted') + '</span><button class="btn ghost" data-um="' + p + '" style="padding:5px 10px">Undo</button></div>').join('') + '</div>' : '<p>Nobody. Tap a player’s name to mute or block them.</p>'), [['Close', 'btn ghost']]);
    for (const b of document.querySelectorAll('#dlgBox [data-um]')) b.onclick = () => { muteSet(b.dataset.um, (S.muteNames || {})[b.dataset.um], 0); muteList(); }; }
  function creditsPage() { dialog('<h3>📜 Credits & legal</h3><div class="rules" style="max-height:56vh;overflow:auto;text-align:left;font-size:13px">' +
    '<p><b>Character model:</b> ' + esc(window.MAYA ? MAYA.CREDIT : 'Maya by Dai Yong Xiang (3D Anime Character Store), CC BY 4.0') + ' License: creativecommons.org/licenses/by/4.0</p>' +
    '<p><b>Word list (Hood Word Up):</b> English words from the Hunspell en_US dictionary (open-source word list). Slang from our own list and the Rap Dictionary community list.</p>' +
    '<p><b>Fonts:</b> Anton and Roboto (SIL Open Font License), DejaVu (free license), your phone’s own emoji.</p>' +
    '<p><b>Live streams:</b> hls.js (Apache 2.0). <b>QR scanning:</b> jsQR (Apache 2.0). <b>Videos on the screens</b> are played by YouTube, Twitch, Kick or Vimeo’s own players; they belong to whoever posted them.</p>' +
    '<p><b>Music:</b> every song in the game is generated by the game itself. Songs you play from your phone are your own files and stay on your phone.</p>' +
    '<p><b>Names:</b> every car, drink, shoe, store, street, city and person in this game is made up. Any match to a real brand, product, place or person is a coincidence. None of them sponsor or endorse this game.</p>' +
    '<p><b>Games:</b> card, dice, domino and board games here are traditional games or our own versions with our own names, rules and art.</p>' +
    '<p><b>Coins & Suspicious Bags</b> are play money for fun. They can’t be cashed out or traded for real money or prizes.</p>' +
    '<p><b>Stuff players post</b> (names, pictures, chat, wall tags) belongs to them and is their responsibility. See something that’s yours and shouldn’t be here? Tell us in the game and we take it down.</p></div>', [['Close', 'btn ghost']]); }
  // ---------- public lobby: tables anywhere with a computer player or an open seat ----------
  function rulesText(r) { r = r || {}; const hood = r.mode !== 'regular';
    if (r.game === 'spades') return (hood ? '🏚️ Hood rules' : '📘 Regular rules') + ' · to ' + (r.target || 500) + ' · Boston ' + (r.spBoston ? 'wins the game' : 'is just points') + ' · Nil on · 10 bags −100';
    return (hood ? '🏚️ Hood rules' : '📘 Regular rules') + ' · to ' + (r.target || 7) + ' · lowest bid ' + (r.minBid || 3) + ' · Boston ' + (r.boston === 'win' ? 'wins the game' : r.boston === 'double' ? 'counts double' : 'is regular') + ' · ' + (r.dealerStuck ? 'dealer stuck if all pass' : 'redeal if all pass') + ' · set: ' + (r.setRule === 'others' ? 'other team gets your bid' : 'you lose your bid') + (r.ntDouble ? ' · No Trump double' : ''); }
  async function lobbyScan(onFound, ms) { const seen = new Set();
    await P2P.scan('lobby', async C => { try { const x = await C.call('info', {}, 5000); if (x && x.ok && !seen.has(x.code) && x.code !== NET.code) { seen.add(x.code); onFound(x); } } catch (e) {} finally { C.close(); } }, ms || 8000); }
  async function publicLobby() {
    if (!window.P2P) { dialog('<h3>Lobby</h3><p>Online play isn’t available on this phone.</p>'); return; }
    const L = [];
    const row = x => { if (x.hangout) return '<div style="border-top:1px solid rgba(255,255,255,.12);padding:8px 0;text-align:left;display:flex;align-items:center;gap:8px"><div style="flex:1"><b>🛋️ ' + esc(x.host) + '’s hangout</b><br><small class="sub">' + x.count + '/' + x.max + ' inside · ' + esc((x.names || []).join(', ')) + '</small></div><button class="btn green" data-lh="' + esc(x.code) + '" style="padding:6px 12px"' + (x.count >= x.max ? ' disabled' : '') + '>' + (x.count >= x.max ? 'Full' : 'Join') + '</button></div>'; const g = x.presence ? esc(x.gameName || 'A game') : x.rules && x.rules.game === 'spades' ? '♠ Spades' : '🂡 Bid Whist', spots = x.presence ? 0 : x.bots + x.open;
      return '<div style="border-top:1px solid rgba(255,255,255,.12);padding:8px 0;text-align:left"><div style="display:flex;align-items:center;gap:8px"><div style="flex:1"><b>' + g + '</b> · ' + esc(x.host) + '’s table' + (x.solo ? ' <span class="sub">(playing the computer)</span>' : '') +
        '<br><small class="sub">' + (x.presence ? '🟢 Playing the computer right now · tap 🤝 Ask to play and they can open a table for you both' : '👤 ' + x.live + ' live · 🤖 ' + x.bots + ' bot' + (x.bots === 1 ? '' : 's') + (x.open ? ' · 🪑 ' + x.open + ' open' : '') + ' · ' + (x.started ? 'game going' : 'waiting to start')) + '</small>' +
        '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' + (x.names || []).map((n, i) => { const pid = (x.pids || [])[i]; if (!n || !pid || pid === myPid()) return ''; const fr = (S.friends || []).find(f => f.pid === pid); return '<button class="btn ghost" data-lf="' + pid + '" data-ln="' + esc(n) + '" style="padding:3px 8px;font-size:12px"' + (fr ? ' disabled' : '') + '>' + (fr ? (fr.pending ? '⏳ ' : '👥 ') : '➕ ') + esc(n) + '</button>'; }).join('') + '</div></div>' +
        (x.presence ? '<button class="btn green" data-la="' + x.code + '" data-lan="' + esc(x.host) + '" style="padding:6px 12px">🤝 Ask to play</button>' : '<button class="btn ghost" data-lr="' + x.code + '" style="padding:6px 10px">Rules</button>' + (x.started ? '<button class="btn blue" data-lw="' + x.code + '" style="padding:6px 10px">👀 Watch</button>' : '') + '<button class="btn green" data-lj="' + x.code + '" style="padding:6px 12px"' + (spots ? '' : ' disabled') + '>' + (spots ? 'Join' : 'Full') + '</button>') + '</div></div>'; };
    let scanning = true;
    const draw = () => { if (!$('lbList')) return; $('lbList').innerHTML = L.length ? L.map(row).join('') : '<p class="sub">' + (scanning ? 'Looking for tables…' : 'No open tables right now. Start one with ▶ Play and people can join you.') + '</p>';
      for (const b of document.querySelectorAll('#lbList [data-lj]')) b.onclick = () => { closeDialog(); if (NET.code) netLeave(); netJoin(b.dataset.lj); };
      for (const b of document.querySelectorAll('#lbList [data-lw]')) b.onclick = () => { closeDialog(); netWatch(b.dataset.lw); };
      for (const b of document.querySelectorAll('#lbList [data-la]')) b.onclick = () => { closeDialog(); askToPlay(b.dataset.la, b.dataset.lan); };
      for (const b of document.querySelectorAll('#lbList [data-lh]')) b.onclick = () => { closeDialog(); if (window.HANG) HANG.join(b.dataset.lh, 'voice'); };
      for (const b of document.querySelectorAll('#lbList [data-lf]')) b.onclick = async () => { b.disabled = true; await friendRequest(b.dataset.lf, b.dataset.ln); b.textContent = '⏳ ' + b.dataset.ln; };
      for (const b of document.querySelectorAll('#lbList [data-lr]')) b.onclick = () => { const x = L.find(y => y.code === b.dataset.lr); closeDialog(); setTimeout(() => dialog('<h3>' + (x.rules && x.rules.game === 'spades' ? '♠ Spades' : '🂡 Bid Whist') + ' · ' + esc(x.host) + '’s table</h3><p style="text-align:left;line-height:1.45">' + esc(rulesText(x.rules)).replace(/ · /g, '<br>') + '</p><p class="sub">Seats: ' + x.names.map((n, i) => esc(n || 'open') + ' (' + x.seats[i] + ')').join(', ') + '</p>', [['‹ Back', 'btn ghost', () => setTimeout(publicLobby, 50)], ['Join', 'btn green', () => { if (NET.code) netLeave(); netJoin(x.code); }]]), 50); }; };
    dialog('<h3>🌍 Public lobby</h3>' + (isOwner() && ONLINE.n !== null ? '<p style="margin:0 0 4px;font-weight:800;color:#7cff9a">🟢 ' + ONLINE.n + ' playing right now <small style="opacity:.7">(only you see this)</small></p>' : '') + '<p class="sub">Everybody playing right now shows here. Bid Whist and Spades tables have a seat for you: take a computer’s seat, even mid-game. Full tables: 👀 Watch. Tap ➕ on a name to send a friend request.</p><div id="lbList" style="max-height:50vh;overflow:auto"></div>',
      [['⚡ Quick join', 'btn green', () => setTimeout(quickJoin, 50)], ['↻ Refresh', 'btn blue', () => setTimeout(publicLobby, 50)], ['Close', 'btn ghost']]);
    draw();
    try { await lobbyScan(x => { L.push(x); L.sort((a, b) => (!!a.presence - !!b.presence) || (b.live - a.live) || (b.bots + b.open) - (a.bots + a.open)); draw(); }, 8000); } catch (e) { toast(esc(e.message)); }
    scanning = false; draw();
  }
  async function quickJoin() {
    if (!window.P2P) return; toast('⚡ Finding you a seat…', 9000); const L = [];
    try { await lobbyScan(x => L.push(x), 7000); } catch (e) { toast('', 1); dialog('<h3>Quick join</h3><p>' + esc(e.message) + '</p>'); return; }
    L.sort((a, b) => (b.live - a.live) || (a.started - b.started)); // tables with real people first
    for (const x of L) { if (x.presence || x.bots + x.open < 1) continue; toast('Joining ' + esc(x.host) + '’s table…', 8000); if (NET.code) netLeave(); if (await netJoin(x.code, true)) return; }
    const solo = L.find(x => x.presence); if (solo) { toast('', 1); return askToPlay(solo.code, solo.host); }
    toast('', 1); dialog('<h3>⚡ Quick join</h3><p>No games available right now. Start one with ▶ Play: anyone can jump in and take a computer’s seat.</p>');
  }
  // ---------- display name: 3 free changes, then a Name Change Card from the store ----------
  const NAME_CARD_PRICE = 5000;
  const nameUnset = () => !S.set.name || S.set.name === 'You' || S.set.name === 'Player';
  const nameLeft = () => { if (S.nameLeft === undefined) S.nameLeft = 3; return S.nameLeft; };
  const nameLeftText = () => isOwner() || S.rich ? 'Change it any time.' : nameUnset() ? 'Pick your name (free).' : nameLeft() + ' free change' + (nameLeft() === 1 ? '' : 's') + ' left' + (S.nameCards ? ' · 🪪 ' + S.nameCards + ' name card' + (S.nameCards > 1 ? 's' : '') : '');
  function buyNameCard(then) { if (isOwner()) { S.nameCards = (S.nameCards || 0) + 1; save(); toast('🪪 Got a Name Change Card'); then && then(); return; } if (S.coins < NAME_CARD_PRICE) { dialog('<h3>Not enough coins</h3><p>A 🪪 Name Change Card costs ' + coinHtml(NAME_CARD_PRICE, 1) + '.</p>'); sfx('no'); return; }
    S.coins -= NAME_CARD_PRICE; S.nameCards = (S.nameCards || 0) + 1; save(); paintCoins(); sfx('coin'); toast('🪪 Got a Name Change Card'); then && then(); }
  function changeName(then) {
    const free = isOwner() || S.rich || nameUnset(), left = nameLeft(), cards = S.nameCards || 0;
    if (!free && left <= 0 && cards <= 0) {
      dialog('<h3>🪪 Out of name changes</h3><p>You used your 3 free name changes. Get a <b>Name Change Card</b> from the store (Table → 🛒 Extras) for ' + coinHtml(NAME_CARD_PRICE, 1) + ', one card per change.</p>', [['Not now', 'btn ghost', () => then && setTimeout(then, 50)], ['Buy one now', 'btn green', () => setTimeout(() => buyNameCard(() => changeName(then)), 50)]]); return; }
    const note = free ? (nameUnset() ? 'Pick the name everybody sees.' : 'Change it any time.') : left > 0 ? 'This uses 1 of your ' + left + ' free change' + (left === 1 ? '' : 's') + '.' : 'This uses 1 Name Change Card (you have ' + cards + ').';
    dialog('<h3>✏️ Display name</h3><p class="sub">' + note + '</p><input id="nmIn" maxlength="14" value="' + esc(nameUnset() ? '' : S.set.name) + '" placeholder="Your name" style="font:inherit;font-weight:800;font-size:18px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:#fff;width:100%"><p class="sub" id="nmErr" style="color:#ff9aa8"></p>',
      [['Cancel', 'btn ghost', () => then && setTimeout(then, 50)], ['Save', 'btn green', null]]).then(i => { if (i !== 1) return; });
    setTimeout(() => { const inp = $('nmIn'); if (inp) inp.focus(); const sv = [...document.querySelectorAll('#dlgBox .btns button')].pop(); if (!sv) return;
      sv.onclick = e => { e.stopPropagation(); const v = (inp.value || '').replace(/[<>]/g, '').trim().slice(0, 14);
        if (v.length < 2) { $('nmErr').textContent = 'At least 2 letters.'; return; } if (v === S.set.name) { closeDialog(); then && setTimeout(then, 50); return; }
        if (!free) { if (left > 0) S.nameLeft = left - 1; else S.nameCards = cards - 1; }
        S.set.name = v; names[0] = v; save(); closeDialog(); sfx('coin'); toast('Your name is ' + esc(v) + ' now.'); then && setTimeout(then, 50); }; }, 0);
  }
  /* every signed-in player needs a real name (or friends see "You"): use the login username if they made one, otherwise ask them to pick it */
  let NAMEASK = 0;
  function nameFix() { if (!nameUnset() || !S.acct || !S.acct.tok) return; const u = /^@/.test(S.acct.email || '') ? S.acct.email.slice(1).replace(/[<>]/g, '').trim().slice(0, 14) : '';
    if (u.length >= 2) { S.set.name = u; names[0] = u; save(); cloudSave(false); toast('Your name is ' + esc(u) + '. Change it in ⚙️ Settings.'); return; }
    if (NAMEASK++ || $('dlg').classList.contains('on') || $('termsGate')) { NAMEASK = 0; return; } changeName(() => { if (!nameUnset()) cloudSave(false); }); }
  setInterval(() => { if (!document.hidden && mode === 'home' && !NAMEASK) nameFix(); }, 6000);
  function friendsMenu() {
    const nm = esc(S.set.name || '');
    dialog('<h3>👥 Play with friends</h3><p>Play online with 1, 2 or 3 friends. Empty seats get a computer player.</p>' +
      '<div style="display:flex;flex-direction:column;gap:10px;align-items:stretch;text-align:left"><label class="sub" style="margin:0">Your name at the table</label><div style="display:flex;gap:8px;align-items:center"><b style="flex:1;font-size:18px">' + (nm || 'You') + '</b><button class="btn ghost" id="fName" style="padding:7px 12px;font-size:14px">✏️ Change</button></div>' +
      '<label class="sub" style="margin:6px 0 0">Got a code from a friend?</label><input id="fCode" maxlength="6" placeholder="Table code, like KX7P2" autocapitalize="characters" style="font:inherit;font-weight:800;letter-spacing:3px;text-transform:uppercase;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:#fff"></div><p class="sub" id="fErr" style="color:#ff9aa8"></p>',
      [['Cancel', 'btn ghost'], ['📷 Game QR code', 'btn ghost', null], ['Join with code', 'btn blue', null], ['Start a table', 'btn green', null], ['👥 My friends (' + (S.friends || []).length + ')', 'btn blue', null]]).then(i => { if (i === 1) setTimeout(gameQr, 50); if (i === 2) netJoin(); if (i === 3) netCreate(); if (i === 4) setTimeout(friendsList, 50); });
    setTimeout(() => { const n = $('fName'); if (n) n.onclick = () => { closeDialog(); changeName(() => setTimeout(friendsMenu, 50)); }; }, 0);
  }
  async function netCreate() {
    const rules = tableRules();
    toast('Setting up your table…', 6000);
    try {
      if (window.P2P && await P2P.ready(5000)) { const r = P2P.hostNew({ pid: myPid(), name: S.set.name || 'Host', look: myLookJson(), rules: JSON.stringify(rules) }); netReset(r.table.code, r.tok, 0, true, r.table); NET.p2p = true; NET.hostObj = r.H; NET.conn = null; toast('', 1); lobby(); return; }
      const j = await netCall('create', { pid: myPid(), name: S.set.name || 'Host', look: myLookJson(), rules: JSON.stringify(rules) }); netReset(j.table.code, j.tok, 0, true, j.table); toast('', 1); lobby(); }
    catch (e) { dialog('<h3>Couldn’t start a table</h3><p>' + esc(e.message) + '</p>'); }
  }
  async function netJoin(codeIn, quiet) {
    if (window.DEV && (DEV.banned() || DEV.muted())) { toast(DEV.why(), 4000); return false; }
    const code = String(codeIn || ($('fCode') && $('fCode').value) || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) { setTimeout(() => { friendsMenu(); setTimeout(() => toast('Type the table code your friend sent you.'), 300); }, 50); return; }
    toast('Joining ' + esc(code) + '…', 6000);
    if (window.P2P && P2P.isP2PCode(code)) { // a phone-to-phone table
      p2pDrop(); const H = P2P.hostResume(code);
      try {
        if (H) { const tok = H.t.seats[0].tok, j = H.handle('join', { tok }); netReset(code, tok, 0, true, JSON.parse(JSON.stringify(j.table))); NET.p2p = true; NET.hostObj = H; toast('', 1); if (j.table.started) netBegin(); else lobby(); return; }
        NET.code = code; NET.p2p = true; NET.tok = (S.net && S.net.code === code && S.net.tok) || ''; NET.conn = null;
        const j = await netCall('join', { code, pid: myPid(), name: S.set.name || 'Player', look: myLookJson() }); netReset(code, j.tok, j.table.me, j.table.me === 0, j.table); NET.p2p = true; NET.lastOk = Date.now(); toast('', 1);
        if (j.table.started) netBegin(); else lobby(); return true;
      } catch (e) { p2pDrop(); NET.code = ''; if (!quiet) dialog('<h3>Couldn’t join</h3><p>' + esc(e.message) + '</p>'); }
      return false;
    }
    try { p2pDrop(); NET.code = ''; NET.tok = (S.net && S.net.code === code && S.net.tok) || ''; const j = await netCall('join', { code, pid: myPid(), name: S.set.name || 'Player', look: myLookJson(), tok: NET.tok }); netReset(code, j.tok, j.table.me, j.table.me === 0, j.table); toast('', 1);
      if (j.table.started) netBegin(); else lobby(); }
    catch (e) { dialog('<h3>Couldn’t join</h3><p>' + esc(e.message) + '</p>'); }
  }
  // watch a table (even a full one): you see the game from the host's seat and can't play
  async function netWatch(code) {
    if (!window.P2P) return; if (NET.code) netLeave(); p2pDrop(); toast('👀 Pulling up to watch…', 8000);
    try { NET.code = code; NET.p2p = true; NET.tok = ''; NET.conn = null; NET.watch = true;
      const j = await netCall('watch', {}); const host = j.table.seats[0] ? j.table.seats[0].name : 'the host';
      netReset(code, '', 0, false, j.table); NET.p2p = true; NET.watch = true; toast('', 1);
      const bar = document.createElement('div'); bar.id = 'watchBar'; bar.style.cssText = 'position:fixed;z-index:40;left:50%;bottom:8px;transform:translateX(-50%);background:rgba(0,0,0,.75);color:#fff;border-radius:12px;padding:6px 10px;font:800 13px system-ui;display:flex;gap:10px;align-items:center';
      bar.innerHTML = '👀 Watching ' + esc(host) + '’s table <button class="btn ghost" style="padding:4px 10px;font-size:12px">Stop watching</button>'; document.body.appendChild(bar);
      bar.querySelector('button').onclick = () => { netLeave(); goHome(); };
      if (j.table.started) netBegin(); else { const wait = async () => { if (!NET.watch) return; try { const t = await netPoll(); if (t.started) { netBegin(); return; } } catch (e) {} NET.lobbyT = setTimeout(wait, 2000); }; toast('👀 Waiting for ' + esc(host) + ' to start the game…', 4000); wait(); }
    } catch (e) { NET.watch = false; p2pDrop(); NET.code = ''; dialog('<h3>Couldn’t watch</h3><p>' + esc(e.message) + '</p>'); }
  }
  function lobby() {
    clearTimeout(NET.lobbyT);
    const draw = () => {
      const t = NET.table; if (!t) return;
      const seatName = g => g === 0 ? 'You (bottom)' : ['', 'Left', 'Across (partner)', 'Right'][g];
      const rows = [0, 1, 2, 3].map(g => { const s = t.seats[g], l = lc(g); const label = l === 0 ? 'You' : ['', 'Your left', 'Your partner', 'Your right'][l];
        return '<tr><td class="sub" style="text-align:left">' + label + '</td><td style="text-align:left"><b>' + (s ? esc(s.name) + (g === 0 ? ' 👑' : '') : '<span class="sub">open · computer if no one joins</span>') + '</b></td></tr>'; }).join('');
      $('dlgBox').innerHTML = '<h3>Your table</h3><p>Share this code with your friends:</p><div style="font-size:44px;font-weight:900;letter-spacing:8px;color:#ffd35a">' + esc(NET.code) + '</div>' +
        '<table class="resTbl" style="min-width:260px">' + rows + '</table>' + (NET.host ? '<p class="sub">Start when everyone’s here. Your partner sits across from you.</p>' : '<p class="sub">Waiting for the host to start the game…</p>') +
        '<div class="btns"><button class="btn ghost" id="lbLeave">Leave</button><button class="btn blue" id="lbShare">📤 Invite</button><button class="btn ghost" id="lbQr">📷 QR</button>' + (NET.host ? '<button class="btn green" id="lbGo">▶ Start game</button>' : '') + '</div>';
      $('dlg').classList.add('on');
      $('lbLeave').onclick = () => { sfx('click'); closeDialog(); netLeave(); };
      $('lbShare').onclick = () => { sfx('click'); shareInvite(); };
      $('lbQr').onclick = () => { sfx('click'); const c = NET.code; closeDialog(); setTimeout(() => { gameQr(c); }, 60); };
      if ($('lbGo')) $('lbGo').onclick = async () => { sfx('click'); $('lbGo').disabled = true; try { const j = await netCall('start'); netTake(j.table); closeDialog(); clearTimeout(NET.lobbyT); netBegin(); } catch (e) { $('lbGo').disabled = false; toast(esc(e.message)); } };
    };
    draw();
    const tick = async () => {
      if (!NET.code || NET.on) return;
      try { const t = await netPoll(); if (t.ended) { closeDialog(); netLeave(); dialog('<h3>Table closed</h3><p>The host closed the table.</p>'); return; } if (t.started) { closeDialog(); netBegin(); return; } if ($('dlg').classList.contains('on') && $('lbShare')) draw(); } catch (e) {}
      NET.lobbyT = setTimeout(tick, 1500);
    };
    NET.lobbyT = setTimeout(tick, 1500);
  }
  function netBegin() {
    const t = NET.table; NET.on = true; clearTimeout(NET.lobbyT);
    sfx('win'); startGame(true);
  }
  // ---------- music ----------
  function musicMenu() {
    if (!window.MUSIC) return; const M = MUSIC, now = M.playing;
    const songs = M.SONGS.filter(sg => !(window.BOOTLEG && BOOTLEG.is('song', String(sg.id)) && !owned('song', String(sg.id))) && !sg.stereo).map(sg => '<div class="songRow"><span><b>' + esc(sg.name) + '</b><small>' + esc(sg.style) + '</small></span>' + (owned('song', sg.id) ? '<button class="btn" data-play="' + sg.id + '">▶</button>' : '<button class="btn ghost" data-buy="' + sg.id + '">' + costHtml(price('song', String(sg.id)), 1) + '</button>') + '</div>').join('');
    dialog('<h3>🎵 Music</h3><p class="sub">' + (now ? 'Now playing: <b>' + esc(now.name) + '</b> · ' + esc(now.style) : 'Nothing playing') + '</p>' +
      '<div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:8px"><button class="btn" id="muNext">⏭ Random</button><button class="btn ghost" id="muStop">⏹ Stop</button><button class="btn ghost" id="muOwn">📂 Play my own song</button><button class="btn ghost" id="muDown">🔉</button><button class="btn ghost" id="muUp">🔊</button></div>' +
      '<div style="max-height:44vh;overflow:auto">' + songs + '</div>', [['Close', 'btn ghost']]);
    const q = id => document.getElementById(id);
    q('muNext').onclick = () => { S.set.music = 'on'; save(); M.next(); closeDialog(); };
    q('muStop').onclick = () => { S.set.music = 'off'; save(); M.stop(); closeDialog(); };
    q('muUp').onclick = () => { S.set.vol = Math.min(1, (S.set.vol ?? 0.5) + 0.15); M.setVolume(S.set.vol); save(); toast('Volume ' + Math.round(S.set.vol * 100) + '%'); };
    q('muDown').onclick = () => { S.set.vol = Math.max(0, (S.set.vol ?? 0.5) - 0.15); M.setVolume(S.set.vol); save(); toast('Volume ' + Math.round(S.set.vol * 100) + '%'); };
    q('muOwn').onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'audio/*'; i.onchange = () => { if (i.files[0]) { M.playOwn(i.files[0]); closeDialog(); toast('🎶 ' + esc(i.files[0].name)); } }; i.click(); };
    for (const b of document.querySelectorAll('[data-play]')) b.onclick = () => { S.set.music = 'on'; save(); M.playSong(M.SONGS[+b.dataset.play]); closeDialog(); };
    for (const b of document.querySelectorAll('[data-buy]')) b.onclick = () => { const sg = M.SONGS[+b.dataset.buy]; buy('song', String(sg.id), sg.name, () => setTimeout(musicMenu, 50)); };
  }
  if (window.MUSIC) { MUSIC.setPool(() => MUSIC.SONGS.filter(sg => owned('song', sg.id))); MUSIC.setVolume(S.set.vol ?? 0.5); }
  // music starts with the first tap (phones only allow sound after a touch)
  document.addEventListener('pointerdown', function first() { document.removeEventListener('pointerdown', first); if (window.MUSIC && S.set.music !== 'off' && !MUSIC.playing) MUSIC.next(); }, { once: true });
  const LOCAL_CHAT = [];
  // what people say at this table (grown folks talk)
  const QUICK_SAY = ['Run that shit 🔥', 'Boston, bitch! 🏆', 'Y’all scared 😂', 'Partner, WAKE UP 😤', 'That’s a renege 🚨', 'Sit yo ass down', 'Pass the blunt 🌿', 'Pour me one 🥃', 'Talk is cheap, play 🃏', 'Who taught you? 🤡', 'Cards don’t lie 💯', 'Read ’em and weep 😭', 'Stop stallin’ ⏳', 'We cookin’ 🍳', 'I’m bout to set y’all', 'Bet 🤝', 'Not today, Satan 😈', 'Lord, this hand 🙏', 'Cut the cards, cheater 👀', 'GG, get the fuck up 👋'];
  const TRASH = ['Bitch, play a card 😤', 'Y’all playing checkers, we playing chess ♟️', 'Who dealt this bullshit? 🙄', 'My partner trash fr 😂', 'Put some respect on my name', 'I see you cheatin’ 👀', 'Don’t make me flip this table', 'This hand finna be a movie 🎬', 'Somebody pour me a double 🥃', 'Pass that shit to the left 🌿', 'Y’all about to get Bostoned 🏆', 'Damn, who farted? 💨', 'I ain’t never lost to y’all', 'Hurry yo slow ass up ⏳', 'You bid THAT with THAT? 🤣', 'Run it back, punk', 'Keep talking, I’m bout to cook 🍳', 'Your mama played better 😭', 'Stop counting cards, nerd 🤓', 'I’m too high for this 😵‍💫', 'Pay attention, dummy 🤡', 'Reneging ass 🚨', 'Lemme get a hit first', 'Oh you think you slick 😏', 'Book, book, book… 📚', 'Somebody call the cops, they robbing us 🚔', 'This the worst hand I ever had 🗑️', 'I need a cigarette after this 🚬', 'Ain’t nobody scared of you', 'Y’all want smoke? 💨'];
  // more cussing, and dice-game talk for the curb
  TRASH.push('Shut the fuck up and deal', 'You ain’t shit at this game 😂', 'Damn, that’s some bullshit', 'Fuck outta here with that weak ass card', 'I’m finna whoop yo ass', 'Bitch, I been doing this since diapers', 'Motherfucker reneged AGAIN 🚨', 'Hell nah, run that back', 'You play like a lil bitch', 'Quit bitchin and play', 'Damn y’all broke as hell', 'That card was ass 🗑️', 'Kiss my black ass', 'Y’all some sorry motherfuckers 😭', 'Get yo dumb ass outta here', 'Who the fuck taught you to play?', 'Shit, I needed that 🙏', 'Stop being a hater, damn', 'Ain’t nobody scared of yo bitch ass', 'I swear to God y’all cheatin');
  QUICK_SAY.push('Fuck outta here 🖕', 'You ain’t shit 😂', 'Bullshit! 🚨', 'Kiss my ass 🍑', 'Shut the fuck up', 'Damn! 😤');
  const DICE_TRASH = ['Shoot the dice, bitch 🎲', 'Hit the curb or it don’t count!', 'Head crack! Pay me motherfucker 💰', 'Them dice loaded, I swear', 'Blow on ’em for luck 😮‍💨', 'Hell nah, that’s a 1-2-3 😭', 'Bet $20 he crap out', 'Don’t touch my money 😤', 'Stop sliding them dice, cheater', 'Roll that shit, we ain’t got all night', 'Point is 6, come on 6!', 'Fuck it, double it', 'Seven out, bitch! 😂', 'Y’all broke after this roll', 'Watch out, 12 coming', 'Pick ’em up and shake ’em right', 'Damn, rolled under the car 🚗', 'Somebody watch for the cops 🚔', 'Lemme get my money back', '4-5-6 baby!! 🎲🎲🎲', 'Trips! Run me my shit', 'Who called a ace? Fuck outta here', 'I’m on fire, don’t talk to me 🔥', 'Dice cold as hell tonight 🥶'];
  const trashLine = () => { const L = window.HOOD && HOOD.DICE.includes(S.game) ? (Math.random() < 0.75 ? DICE_TRASH : TRASH) : TRASH; return L[Math.floor(Math.random() * L.length)]; };
  function chatOpen() {
    const LOG = NET.on ? NET.chatLog : LOCAL_CHAT;
    const msgs = LOG.slice(-12).map(m => '<div style="text-align:left;margin:4px 0"><b style="color:' + (teamOf(lc(m.s)) === 0 ? '#7fd6ff' : '#ff9aa8') + '">' + esc(m.s === NET.seat ? 'You' : m.name) + ':</b> ' + esc(m.text) + '</div>').join('') || '<p class="sub">No messages yet. Say hi!</p>';
    const quick = QUICK_SAY;
    $('dlgBox').innerHTML = '<h3>💬 Table chat</h3><div style="max-height:36vh;overflow:auto;min-width:260px">' + msgs + '</div><div class="btns">' + quick.map((q, i) => '<button class="btn ghost" data-q="' + i + '" style="padding:6px 10px;font-size:13px">' + q + '</button>').join('') + '</div>' +
      '<div style="display:flex;gap:8px;margin-top:10px"><input id="cTxt" maxlength="40" placeholder="Say something (40 letters)" style="flex:1;font:inherit;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:#fff"><button class="btn green" id="cSend">Send</button></div><div class="btns"><button class="btn ghost" id="cClose">Close</button></div>';
    $('dlg').classList.add('on');
    const send = async (text) => { text = String(text || '').trim(); if (!text) return; if (window.DEV && DEV.muted()) { toast(DEV.why(), 4000); return; } closeDialog(); bubble(0, '💬 ' + esc(text), 3000);
      if (!NET.on) { LOCAL_CHAT.push({ s: 0, name: 'You', text }); const who = 1 + Math.floor(Math.random() * 3), back = trashLine(); setTimeout(() => { if (mode !== 'game') return; bubble(who, '💬 ' + esc(back), 3000); LOCAL_CHAT.push({ s: who, name: names[who], text: back }); }, 1200 + Math.random() * 1500); return; }
      try { const j = await netCall('chat', { text, chatSince: NET.chatSeen }); netTake(j.table); } catch (e) { toast(esc(e.message)); } };
    for (const b of $('dlgBox').querySelectorAll('[data-q]')) b.onclick = () => { sfx('click'); send(quick[+b.dataset.q]); };
    $('cSend').onclick = () => send($('cTxt').value); $('cTxt').onkeydown = e => { if (e.key === 'Enter') send($('cTxt').value); };
    $('cClose').onclick = () => closeDialog();
  }
  // keep chat and "who's here" fresh while playing
  setInterval(() => { if (NET.on && mode === 'game' && !document.hidden) netPoll().then(paintNetPlates).catch(() => {});
    if (NET.p2p && !NET.hostObj && NET.code && !document.hidden && NET.lastOk && Date.now() - NET.lastOk > 60000) { NET.lastOk = 0; netLeave(); goHome(); dialog('<h3>The table closed</h3><p>We lost the host’s phone (they left or lost signal).</p>'); }
  }, 4000);
  window.__bwNetSig = (to, data) => NET.p2p ? netCall('sig', to !== undefined ? { to, data: JSON.stringify(data) } : {}) : null;

  // ---------- SPADES ----------
  function mySpadesBid() {
    return new Promise(res => {
      let n = null; const sum = [1, 2, 3].reduce((a, p) => a + (G.bids[p] || 0), 0);
      const draw = () => {
        dock('<div class="h">Your bid: how many tricks will you take?' + (G.bids[2] !== undefined ? ' · partner bid ' + (G.bids[2] === 0 ? 'Nil' : G.bids[2]) : '') + '</div>' +
          '<div class="btns">' + Array.from({ length: 14 }, (_, i) => '<button class="num' + (n === i ? ' on' : '') + '" data-n="' + i + '" style="min-width:44px">' + (i === 0 ? 'Nil' : i) + '</button>').join('') + '</div>' +
          '<div class="btns"><button class="btn ghost" id="sbHelp">Help me</button><button class="btn green" id="bGo"' + (n === null ? ' disabled' : '') + '>Bid ' + (n === null ? '' : n === 0 ? 'Nil' : n) + '</button></div>');
        for (const b of $('gDock').querySelectorAll('[data-n]')) b.onclick = () => { sfx('click'); n = +b.dataset.n; draw(); };
        $('sbHelp').onclick = () => { sfx('click'); n = G.aiBid(0); draw(); toast('Suggested: ' + (n === 0 ? 'Nil' : n)); };
        $('bGo').onclick = () => { dock(''); res(n); };
      };
      draw();
    });
  }
  async function spadesLoop(run) {
    while (true) {
      tk(run);
      G.newHand(); stage = 'deal'; selected = null;
      W3.cardLayer.kids = []; tableCards.length = 0; paintContract(); paintScore();
      for (let i = 1; i < 4; i++) if (players[i].P) W3.fanCards(players[i].P, 0, cardTex(null));
      $('hand').innerHTML = '';
      await banner('<div class="sub">Spades · hand ' + G.handNo + '</div><div class="big">' + esc(G.dealer === 0 ? 'You deal' : names[G.dealer] + ' deals') + '</div>', 900 * SPEED());
      for (let k = 1; k <= 13; k += 3) { tk(run); for (let i = 1; i < 4; i++) if (players[i].P) W3.fanCards(players[i].P, Math.min(13, k + 2), cardTex(null)); sfx('deal'); await sleep(120 * SPEED()); }
      paintHand(); tk(run);
      if (G.kitty && G.kittyP >= 0) { const kp = G.kittyP; // hood spades: the 2 of clubs swaps 2 cards with the kitty
        if (kp === 0 && !NET.on) { G.hands[0].push(...G.kitty); G.kitty = []; G.sortHand(G.hands[0]); paintHand(); const out = [];
          for (let k = 0; k < 2; k++) { const h = G.hands[0]; const i = await dialog('<h3>🃏 You got the 2 of clubs</h3><p class="sub">The 2 kitty cards are in your hand. Put back ' + (k ? 'one more' : '2 cards') + ' (' + (k + 1) + ' of 2).</p>', h.map(c => ['<img src="' + DECKS.cardURL(S.deck, c) + '" style="height:52px;border-radius:4px">', 'btn ghost'])); tk(run); const c = h[i] || h[h.length - 1]; out.push(c.id); h.splice(h.indexOf(c), 1); G.kitty.push(c); }
          G.sortHand(G.hands[0]); paintHand(); toast('Kitty swapped.'); }
        else { G.takeKitty(kp, G.aiKitty(kp)); bubble(kp, '🃏 2 of clubs: swapped the kitty', 1600 * SPEED()); await sleep(500 * SPEED()); } }
      stage = 'bid';
      while (G.phase === 'bid') {
        tk(run); const p = G.turn; turnSeat = p;
        const b = await decide(run, 'bid', p, mySpadesBid, () => G.aiBid(p), 900 * SPEED()); tk(run);
        G.placeBid(p, b); sfx('bid'); bubble(p, b === 0 ? 'Nil! 😈' : 'I’ll take ' + b, 1800 * SPEED()); paintContract();
        if (p !== 0) await sleep(400 * SPEED());
      }
      turnSeat = -1; paintContract(); setFans();
      await banner('<div class="big">♠ Spades are trump</div><div class="sub">Us: ' + ((G.bids[0] || 0) + (G.bids[2] || 0)) + ' · Them: ' + ((G.bids[1] || 0) + (G.bids[3] || 0)) + '</div>', 1300 * SPEED());
      stage = 'play';
      while (G.phase === 'play') {
        tk(run); const p = G.turn; turnSeat = p;
        const id = await decide(run, 'play', p, async () => { paintHand(); return await new Promise(r => myResolve = r); }, () => aiPlay(p).id, 650 * SPEED()); tk(run);
        const card = G.hands[p].find(x => x.id === id), wasBroken = G.broken;
        const res = G.playCard(p, id); stage = 'play';
        if (p === 0) paintHand(); else setFans();
        await flyCard(p, card); tk(run);
        if (!wasBroken && G.broken) bubble(p, '♠ Spades are broken!', 1400 * SPEED());
        if (res.done) {
          turnSeat = -1; const w = res.winner;
          bubble(w, w === 0 ? 'Mine! 😎' : ['Got it!', 'That’s mine.', 'Trick!', 'Thank you!'][Math.floor(Math.random() * 4)], 1100 * SPEED());
          if (teamOf(w) === 0) sfx('trick'); if (players[w] && players[w].P) players[w].hop = 1;
          aiGadget(w);
          await collectTrick(w); paintContract(); tk(run);
        }
      }
      turnSeat = -1; paintHand();
      const r = G.handResult, us = r.detail[0], them = r.detail[1];
      S.stats.hands++; const earned = 0; save(); // coins come only from winning the game
      if (r.pts[0] >= r.pts[1]) sfx('win'); else sfx('lose'); paintScore();
      const line = (d) => (d.bid ? 'bid ' + d.bid + ', took ' + d.got : 'went Nil') + (d.nil ? (d.nil > 0 ? ' · Nil made +100' : ' · Nil missed −100') : '') + (d.bagPenalty ? ' · 10 bags −100' : '');
      await dialog('<h3>' + (us.made ? (them.made ? 'Both teams made it' : 'They got set! 🎉') : 'Set! 😩') + '</h3><p><b style="color:#7fd6ff">Us</b>: ' + line(us) + '<br><b style="color:#ff9aa8">Them</b>: ' + line(them) + '</p>' +
        '<table class="resTbl"><tr><td></td><td><b style="color:#7fd6ff">Us</b></td><td><b style="color:#ff9aa8">Them</b></td></tr><tr><td>This hand</td><td>' + (r.pts[0] > 0 ? '+' : '') + r.pts[0] + '</td><td>' + (r.pts[1] > 0 ? '+' : '') + r.pts[1] + '</td></tr><tr><td>Score</td><td><b>' + G.scores[0] + '</b></td><td><b>' + G.scores[1] + '</b></td></tr><tr><td>Bags</td><td>' + G.bags[0] + '</td><td>' + G.bags[1] + '</td></tr></table>' +
        (earned ? '<p>💰 You take the pot: ' + coinHtml(earned, 1) + '</p>' : ''), [[G.phase === 'gameEnd' ? 'See results' : 'Next hand', 'btn']]);
      tk(run);
      if (G.phase === 'gameEnd') { await gameOver(run); return; }
    }
  }

  // ---------- GADGETS: two in your box, everyone sees them ----------
  function seatXY(l) { return l === 0 ? [window.innerWidth / 2, window.innerHeight * 0.62] : (() => { const [x, y] = plateXY(l); return [x, y + 60]; })(); }
  function paintGadBox() {
    let box = $('gGad'); if (!box) { box = document.createElement('div'); box.id = 'gGad'; box.className = 'gadBox panel'; $('game').appendChild(box); }
    box.innerHTML = '<div class="gh">🎒</div>' + S.gad.map((id, k) => { const g = GADGETS.byId(id) || GADGETS.GADGETS[0]; return '<button data-k="' + k + '" title="' + esc(g.name) + '">' + gIcon(g) + '</button>'; }).join('');
    for (const b of box.querySelectorAll('[data-k]')) b.onclick = () => { sfx('click'); aimGadget(S.gad[+b.dataset.k]); };
  }
  function aimGadget(id) {
    const g = GADGETS.byId(id); if (!g) return;
    dialog('<h3>' + gIcon(g) + ' ' + esc(g.name) + '</h3><p class="sub">Who gets it?</p>', [[esc(names[1]) + ' ←', 'btn', () => fireGadget(g.id, 1)], [esc(names[2]) + ' ↑', 'btn', () => fireGadget(g.id, 2)], ['→ ' + esc(names[3]), 'btn', () => fireGadget(g.id, 3)], ['Cancel', 'btn ghost']]);
  }
  function fireGadget(id, to, from) {
    from = from === undefined ? 0 : from; const g = GADGETS.byId(id); if (!g) return;
    GADGETS.play(g, seatXY(from), seatXY(to), from === 0 ? '' : names[from]);
    if (window.HOOD && HOOD.bustLight && (LIGHT_BUSTERS[id] || (id === 'beerthrow' && Math.random() < 0.3))) setTimeout(() => { if (HOOD.bustLight()) { sfx('boom'); bubble(from, '💥 Lights out!', 1600); } }, 650);
    if (from === 0 && NET.on && !(window.DEV && DEV.muted())) netCall('chat', { text: FX + id + ':' + gl(to), chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {});
  }
  // the computer players play with their gadgets now and then
  function aiGadget(w) {
    if (Math.random() > 0.18 || NET.on) return;
    const from = 1 + Math.floor(Math.random() * 3), list = GADGETS.GADGETS, g = list[Math.floor(Math.random() * list.length)];
    let to = w === from ? [0, 1, 2, 3].filter(x => x !== from)[Math.floor(Math.random() * 3)] : w;
    setTimeout(() => { if (mode === 'game') GADGETS.play(g, seatXY(from), seatXY(to), names[from]); }, 300);
  }
  const FX = '⁣fx:';
  function gIcon(g) { return (g.id === 'leaf' || g.id === 'leaves') && window.PARTY ? '<span style="display:inline-block;vertical-align:middle">' + PARTY.leafSvg(26) + '</span>' : g.icon; }

  // ---------- Google sign-in: keep your coins and everything you bought on any phone ----------
  const RELAY = 'https://script.google.com/macros/s/AKfycbxlyAqB-oaa_smm6arYZm3LGl31tfnIRVx_ujgwhjTfMV97Lniij5p-vQLf37UK6toH/exec';
  let gWait = null;
  function acctMenu() {
    if (S.acct && S.acct.tok) {
      dialog('<h3>' + (isOwner() ? '👑 Owner' : 'Signed in') + '</h3><p>' + esc(S.acct.email) + '</p><p class="sub">' + (isOwner() ? 'Everything is unlocked for you and your money is unlimited.' : 'Your coins, stats and everything you bought are saved to your account, so they come back on any phone.') + '</p>', (isOwner() ? [['🔑 Make gift codes', 'btn', codeMaker]] : []).concat([['🎁 Enter a code', 'btn ghost', redeemAsk]]).concat([['Save now', 'btn green', () => cloudSave(true)], ['Load from my account', 'btn ghost', () => cloudLoad(true)], ['Sign out', 'btn red', () => { delete S.acct; save(); paintAcct(); paintCoins(); toast('Signed out. Your progress stays on this phone.'); }], ['Close', 'btn ghost']]));
      return;
    }
    dialog('<h3>Sign in with Google</h3><p class="sub">Keep your coins, stats and everything you bought, and get them back on a new phone. We only see your email address.</p>', [['G  Sign in with Google', 'btn green', googleStart], ['🎁 Enter a code', 'btn ghost', redeemAsk], ['Not now', 'btn ghost']]);
  }

  // ---------- gift codes: the owner makes them, anyone types one in ----------
  function fullCatalog() { // every shop category, for the bootleg man
    const L = [['hat', '🧢 Hats', ANIME.HATS.slice(1)], ['earrings', '💎 Earrings', ANIME.EARRINGS.slice(1)], ['necklace', '⛓️ Chains', ANIME.NECKLACES.slice(1)], ['face', '😬 Grillz & face', WARDROBE.FACE.slice(1)], ['wrist', '⌚ Watches & wrist', WARDROBE.WRIST.slice(1)], ['glasses', '🕶️ Shades', ANIME.GLASSES.slice(1)], ['pierce', '📍 Piercings', ANIME.PIERCINGS.slice(1)], ['eyeItem', '👁️ Eyes', WARDROBE.EYES], ['outfit', '👕 Outfits', ANIME.OUTFITS], ['hairColor', '🎨 Hair dye', ANIME.HAIRC.map((c, i) => [i, (window.HAIR_NAMES || {})[i] || 'Hair color ' + (i + 1)])],
      ['items', '🍾 Table items', CAT.items], ['gad', '🎒 Gadgets', GADGETS.GADGETS.map(g => [g.id, g.name])], ['felt', '🟩 Table felts', CAT.felt], ['room', '🏚️ Places', PLACES.PLACES.map(p => [p.id, p.name])], ['deck', '🃏 Card decks', DECKS.DECKS.map(d => [d.id, d.name])], ['song', '🎵 Songs', (window.MUSIC ? MUSIC.SONGS : []).map(sg => [String(sg.id), sg.name])]];
    if (window.GEAR) GEAR.ORDER.forEach(k => L.push([k, GEAR.G[k].name, GEAR.G[k].list]));
    if (window.CARS) CARS.ORDER.filter(k => !CARS.G[k].north).forEach(k => L.push([k, CARS.G[k].name, CARS.G[k].list]));
    if (window.PETS) PETS.ORDER.forEach(k => L.push([k, PETS.G[k].name, PETS.G[k].list.slice(1)]));
    return L.map(([c, n, list]) => [c, n, list.map(x => [x[0], x[1]])]);
  }
  function giftCatalog() { // every kind of thing a code can give
    const nm = s => String(s).replace(/^./, c => c.toUpperCase());
    return [
      ['items', 'Table items', CAT.items.map(([v, n]) => [v, n])],
      ['gad', 'Gadgets', GADGETS.GADGETS.map(g => [g.id, g.name])],
      ['hat', 'Hats', ANIME.HATS.slice(1).map(a => [a[0], nm(a[1])])],
      ['earrings', 'Earrings', ANIME.EARRINGS.slice(1).map(a => [a[0], nm(a[1])])],
      ['necklace', 'Necklaces', ANIME.NECKLACES.slice(1).map(a => [a[0], nm(a[1])])],
      ['outfit', 'Outfits', Object.keys(ANI_PRICE.outfit).map(v => [v, nm(v)])],
      ['hair', 'Hairstyles', Object.keys(ANI_PRICE.hair).map(v => [v, nm(v)])],
      ['deck', 'Card decks', DECKS.DECKS.map((d, i) => [String(i), d.name || d[0]])],
      ['room', 'Places', PLACES.PLACES.map(p => [p.id, p.name])],
      ['felt', 'Table felt colors', Object.keys(PRICES.felt).map(v => [v.replace('#', 'c'), v])]
    ];
  }
  function rewardName(r) {
    const [k, a, b] = String(r).split(':');
    if (k === 'vip') return 'Everything unlocked';
    if (k === 'vipnow') return 'Everything in the game unlocked';
    if (k === 'rich') return 'Unlimited money';
    if (k === 'coins') return (+a).toLocaleString() + ' coins';
    if (k === 'bags') return (+a) + ' Suspicious Bag' + (+a === 1 ? '' : 's');
    const C = giftCatalog().find(c => c[0] === a);
    if (k === 'cat') return 'All ' + (C ? C[1].toLowerCase() : a);
    if (k === 'item') { const it = C && C[2].find(x => x[0] === b); return (it ? it[1] : b) + (C ? ' (' + C[1].toLowerCase().replace(/s$/, '') + ')' : ''); }
    return String(r);
  }
  function applyReward(r) {
    const [k, a, b] = String(r).split(':');
    if (k === 'vip') S.vip = 1;
    else if (k === 'vipnow') { unlockAll('now'); return; }
    else if (k === 'rich') { S.rich = 1; S.coins = Math.max(S.coins, OWNER_COINS); }
    else if (k === 'coins') S.coins += Math.max(0, Math.floor(+a) || 0);
    else if (k === 'bags') S.bags = (S.bags || 0) + Math.max(0, Math.min(1000, Math.floor(+a) || 0));
    else if (k === 'cat') { S.allCat = S.allCat || {}; S.allCat[a] = 1; }
    else if (k === 'item') S.own[a + ':' + (a === 'felt' ? b.replace(/^c/, '#') : b)] = 1;
    save(); paintCoins(); cloudSave(false);
  }
  function redeemAsk() {
    dialog('<h3>🎁 Enter a code</h3><p class="sub">Got a code from the owner? Type it here.</p><input id="rCode" maxlength="8" autocapitalize="characters" placeholder="ABC123" style="font:inherit;font-size:26px;font-weight:900;letter-spacing:4px;text-align:center;text-transform:uppercase;padding:10px;border-radius:12px;border:1px solid var(--line);background:rgba(255,255,255,.08);color:#fff;width:180px">',
      [['Cancel', 'btn ghost'], ['Get it', 'btn green', async () => { const code = (document.getElementById('rCode') || {}).value || '';
        try { const j = await netCallRaw('redeem', { code, who: S.acct && S.acct.tok ? 'g' + S.acct.tok.slice(0, 12) : 'd' + S.dev }); applyReward(j.reward); sfx('win'); dialog('<h3>🎉 You got it!</h3><p style="font-size:20px;font-weight:800">' + esc(rewardName(j.reward)) + '</p>'); }
        catch (e) { sfx('no'); dialog('<h3>Hmm…</h3><p>' + esc(e.message) + '</p>', [['Try again', 'btn', redeemAsk], ['Close', 'btn ghost']]); } }]]);
    setTimeout(() => { const i = document.getElementById('rCode'); if (i) i.focus(); }, 100);
  }
  function codeMaker() {
    if (!isOwner()) return;
    const C = giftCatalog(), sel = 'font:inherit;font-weight:700;padding:10px;border-radius:10px;border:1px solid var(--line);background:#1d1b2a;color:#fff;width:100%;box-sizing:border-box';
    const kinds = '<option value="vip">👑 Everything unlocked</option><option value="coins">💰 Coins</option>' + C.map(c => '<option value="cat:' + c[0] + '">📦 All ' + esc(c[1].toLowerCase()) + '</option>').join('') + C.map(c => '<option value="item:' + c[0] + '">🎯 One of the ' + esc(c[1].toLowerCase()) + '…</option>').join('');
    dialog('<h3>🔑 Make a gift code</h3><p class="sub">Only you can see this. Pick what the code gives, then send it to a player.</p>' +
      '<div style="display:flex;flex-direction:column;gap:8px;text-align:left"><label class="sub" style="margin:0">The code gives</label><select id="cKind" style="' + sel + '">' + kinds + '</select>' +
      '<select id="cWhat" style="' + sel + ';display:none"></select>' +
      '<div style="display:flex;gap:8px"><label class="sub" style="margin:0;flex:1">How many people can use it<input id="cUses" type="number" min="1" max="1000" value="1" style="' + sel + '"></label><label class="sub" style="margin:0;flex:1">Note (just for you)<input id="cNote" maxlength="60" placeholder="Paid $5" style="' + sel + '"></label></div></div>',
      [['My codes', 'btn ghost', codeList], ['Cancel', 'btn ghost'], ['Make code', 'btn green', () => makeIt()]]);
    const K = document.getElementById('cKind'), Wh = document.getElementById('cWhat');
    let pick = { kind: 'vip', what: '', uses: 1, note: '' };
    const keep = () => { pick = { kind: K.value, what: Wh.value, uses: document.getElementById('cUses').value, note: document.getElementById('cNote').value }; };
    K.onchange = () => { const v = K.value; let opts = '';
      if (v === 'coins') opts = [1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 1000000].map(n => '<option value="coins:' + n + '">' + n.toLocaleString() + ' coins</option>').join('');
      else if (v.indexOf('item:') === 0) { const c = C.find(x => x[0] === v.slice(5)); opts = c[2].map(([id, n]) => '<option value="item:' + c[0] + ':' + esc(id) + '">' + esc(n) + '</option>').join(''); }
      Wh.innerHTML = opts; Wh.style.display = opts ? '' : 'none'; keep(); };
    for (const el of [Wh, document.getElementById('cUses'), document.getElementById('cNote')]) el.oninput = el.onchange = keep;
    async function makeIt() {
      const v = pick.kind, reward = v === 'vip' ? 'vip' : v.indexOf('cat:') === 0 ? v : pick.what;
      try { const j = await netCallRaw('mkcode', { tok: S.acct.tok, reward, uses: pick.uses, note: pick.note });
        dialog('<h3>Here’s the code</h3><div style="font-size:40px;font-weight:900;letter-spacing:6px;margin:6px 0;user-select:all">' + esc(j.code) + '</div><p>' + esc(rewardName(j.reward)) + ' · ' + j.uses + (j.uses > 1 ? ' people' : ' person') + '</p><p class="sub">They tap <b>G</b> on the home screen → <b>Enter a code</b>.</p>',
          [['Copy', 'btn', () => { try { navigator.clipboard.writeText(j.code); } catch (e) {} toast('Copied ' + esc(j.code)); }], ['Share', 'btn ghost', () => { const t = 'Your Trap House Casino code: ' + j.code + ' (tap G → Enter a code)'; if (navigator.share) navigator.share({ text: t }).catch(() => {}); else { try { navigator.clipboard.writeText(t); } catch (e) {} toast('Copied'); } }], ['Make another', 'btn green', codeMaker]]);
      } catch (e) { dialog('<h3>Couldn’t make it</h3><p>' + esc(e.message) + '</p>', [['Back', 'btn', codeMaker]]); }
    }
  }
  async function codeList() {
    try { const j = await netCallRaw('codes', { tok: S.acct.tok });
      dialog('<h3>Your codes</h3><div style="max-height:52vh;overflow:auto;text-align:left;display:flex;flex-direction:column;gap:6px">' + (j.codes.length ? j.codes.map(c => '<div style="display:flex;gap:10px;align-items:center;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.06)"><b style="font-size:18px;letter-spacing:2px;min-width:92px">' + esc(c.code) + '</b><span style="flex:1">' + esc(rewardName(String(c.reward))) + (c.note ? ' <span class="sub">· ' + esc(c.note) + '</span>' : '') + '</span><span class="sub">' + (+c.uses > 0 ? c.uses + ' left' : 'used') + '</span></div>').join('') : '<p class="sub">No codes yet.</p>') + '</div>', [['Make a code', 'btn green', codeMaker], ['Close', 'btn ghost']]);
    } catch (e) { toast(esc(e.message)); }
  }
  async function googleStart() {
    // in a browser (iPhone Safari especially) a sign-in window only opens if it's opened right on the tap, so open it now and fill it in after
    let pre = null; if (!(window.BWApp && BWApp.openUrl)) { try { pre = window.open('', '_blank'); } catch (e) {} }
    let url = '';
    try { const f = (() => { try { return fastSrv(); } catch (e) { return ''; } })(); if (f) { const j = await (await fetch(f + '?op=gUrl')).json(); url = j && j.url || ''; } } catch (e) {} // Trap House's own Google sign-in
    if (!url) { try { const j = await (await fetch(RELAY + '?sso=list')).json(); const g = (j.list || []).find(x => x.id === 'google'); url = g && g.url; } catch (e) {} }
    if (!url) { try { pre && pre.close(); } catch (e) {} dialog('<h3>Google sign-in isn’t available</h3><p>Try again in a minute.</p>'); return; }
    const a = new Uint8Array(16); crypto.getRandomValues(a); const n = [...a].map(b => b.toString(16).padStart(2, '0')).join('');
    const full = url + '&state=' + n + '.google.bw';
    let opened = true;
    try { if (window.BWApp && BWApp.openUrl) BWApp.openUrl(full); else if (pre && !pre.closed) pre.location.href = full; else opened = false; } catch (e) { opened = false; }
    gWait = { n, until: Date.now() + 10 * 60e3 };
    dialog('<h3>Signing in…</h3><p class="sub">' + (opened ? 'Finish in the page that opened, then come back here. This finishes by itself.' : 'Tap the button to sign in with Google, then come back here. This finishes by itself.') + '</p>' + (opened ? '' : '<a class="btn green" href="' + esc(full) + '" target="_blank" rel="noopener" style="display:inline-block;margin:6px 0;text-decoration:none">G  Open Google sign-in</a>'), [['Cancel', 'btn ghost', () => { gWait = null; }]]);
    const tick = async () => {
      if (!gWait || gWait.n !== n) return; if (Date.now() > gWait.until) { gWait = null; closeDialog(); toast('Sign-in took too long. Try again.'); return; }
      try { const j = await netCallRaw('gtake', { n }); if (j.waiting) { setTimeout(tick, 3000); return; }
        gWait = null; closeDialog(); S.acct = { email: j.email, tok: j.tok, owner: !!j.owner }; save(); paintAcct(); paintCoins(); if (j.owner) toast('👑 Welcome, boss. Everything is unlocked and your money is unlimited.', 4000);
        if (j.data) { await dialog('<h3>Welcome back!</h3><p>' + esc(j.email) + ' has saved progress (' + coinHtml(j.data.coins || 0, 1) + '). Use it on this phone?</p>', [['Use my saved progress', 'btn green', () => { const at = j.data.at || Date.now(); applyCloud(j.data); S.cloudAt = at; save(); }], ['Keep this phone’s', 'btn ghost', () => cloudSave(true)]]); }
        else { cloudSave(true); toast('Signed in as ' + esc(j.email)); }
      } catch (e) { setTimeout(tick, 4000); }
    };
    setTimeout(tick, 3000);
  }
  /* ---------- Friends list: anyone you've played a game with online is kept here. When they come on you can join their
     table or invite them to yours. ---------- */
  function myPid() { if (!S.pid) { S.pid = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4); save(); } return S.pid; }
  function friendsFromTable(seats) { const me = myPid(); let added = 0; S.friends = S.friends || [];
    for (const x of seats) { if (!x || x.ai || !x.pid || x.pid === me) continue; const f = S.friends.find(y => y.pid === x.pid);
      if (f) { f.name = x.name; f.look = x.look || f.look; f.last = Date.now(); } else { S.friends.push({ pid: x.pid, name: x.name, look: x.look || null, added: Date.now(), last: Date.now() }); added++; toast('👥 ' + esc(x.name) + ' is in your friends list now.'); } }
    if (added || seats.length) save(); }
  const FR = { st: {}, seenOn: {}, busy: false, hiAt: 0, me: null };
  // Friends: who's on and invites go phone-to-phone. Each open game listens on its own channel ("me:<player id>").
  // The server is only asked about gifts (and invites from older versions) when the game opens and every 20 minutes.
  async function friendsTick(force) {
    if (FR.busy || document.hidden) return; FR.busy = true;
    try {
      if (force === true || Date.now() - FR.hiAt > 20 * 60e3) { FR.hiAt = Date.now();
        try { const open = NET.code && !(NET.table && NET.table.started) ? 1 : 0;
          await srvRefresh(); const FL = S.friends || [], h = await callHome(myPid(), 'hi', Object.assign(whereAt(), { pid: myPid(), name: S.set.name || 'Player', code: NET.code || '', open, o: isOwner() ? 1 : 0, fr: FL.filter(f => !f.pending).map(f => f.pid).join(','), fp: FL.filter(f => f.pending).map(f => f.pid).join(','), fx: (S.frGone || []).join(',') }));
          friendsFromServer(h);
          if (fastSrv() && Date.now() - (FR.gHi || 0) > 10 * 60000) { FR.gHi = Date.now(); try { const g = await callAt(gHomeOf(myPid()), 'hi', { pid: myPid(), name: S.set.name || 'Player', code: NET.code || '', open, o: isOwner() ? 1 : 0 }); h.gifts = (h.gifts || []).concat(g.gifts || []); h.invites = (h.invites || []).concat(g.invites || []); } catch (e) {} } // anything left on the Google server
          if ((h.gifts || []).length) { for (const g of h.gifts) applyReward(g.reward); sfx('win'); dialog('<h3>🎁 Something came in for you!</h3><p style="font-size:18px;font-weight:800">' + h.gifts.map(g => esc(rewardName(g.reward))).join('<br>') + '</p>', [['Bet 🙏', 'btn green']]); }
          for (const inv of h.invites || []) { if (NET.code === inv.code) continue; const i = await dialog('<h3>🃏 ' + esc(inv.name) + ' wants you at their table</h3><p>Table <b>' + esc(inv.code) + '</b>. Pull up?</p>', [['Not now', 'btn ghost'], ['Join them', 'btn green']]); if (i === 1) { if (NET.code) netLeave(); netJoin(inv.code); } }
        } catch (e) {} }
      const F = S.friends || []; if (!F.length) return;
      const st = window.P2P ? await P2P.online(F.map(f => 'me:' + f.pid)) : null;
      if (st) { for (const f of F) { const on = (st['me:' + f.pid] || 0) > 0, was = FR.st[f.pid]; FR.st[f.pid] = { pid: f.pid, on, code: on && was ? was.code : '', ago: -1, p2p: true };
          if (on && f.pending && !(FR.retry || (FR.retry = {}))[f.pid]) { FR.retry[f.pid] = 1; friendTell(f.pid, 'freq'); }
          if (on && was && !was.on && !FR.seenOn[f.pid] && mode !== 'game' && !$('dlg').classList.contains('on')) { FR.seenOn[f.pid] = 1; friendHi(f).then(h => friendCameOn(f, h || {})); } } }
      else if (force === true) { const groups = {}; for (const f of F) (groups[homeOf(f.pid)] = groups[homeOf(f.pid)] || []).push(f.pid); const lists = await Promise.all(Object.keys(groups).map(u => callAt(u, 'fstat', { pids: groups[u].join(',') }).then(j => j.list || [], () => []))); const j = { list: [].concat(...lists) };
        if (fastSrv()) { const off = F.filter(f => !(j.list.find(x => x.pid === f.pid) || {}).on), g2 = {}; for (const f of off) (g2[gHomeOf(f.pid)] = g2[gHomeOf(f.pid)] || []).push(f.pid); const more = [].concat(...await Promise.all(Object.keys(g2).map(u => callAt(u, 'fstat', { pids: g2[u].join(',') }).then(r => r.list || [], () => [])))); for (const x of more) if (x.on) { const k = j.list.findIndex(y => y.pid === x.pid); if (k >= 0) j.list[k] = x; else j.list.push(x); } } // one player pool: also look on the Google servers
        for (const x of j.list || []) { FR.st[x.pid] = x; const f = F.find(y => y.pid === x.pid); if (f && x.name) f.name = x.name; } }
    } catch (e) {} finally { FR.busy = false; }
  }
  function meChannel() {
    if (!window.P2P || FR.me) return;
    FR.me = P2P.serve('me:' + myPid(), C => {
      setTimeout(() => C.close(), 20000);
      C.onrequest = async (op, p) => {
        if (op === 'hi') return { ok: true, name: S.set.name || 'Player', code: NET.code && !(NET.table && NET.table.started) ? NET.code : '' };
        if (op === 'poke') { setTimeout(() => friendsTick(true), 300); return { ok: true }; } // the owner sent something: check the server now (nothing of value comes this way)
        if (op === 'gchk') { FR.gHi = 0; FR.hiAt = 0; setTimeout(() => friendsTick(true), 500); return { ok: true }; }
        if (op === 'freq' || op === 'faccept') return friendEvent(op, p.pid, p.name);
        if (op === 'invite') { const code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), name = String(p.name || 'A friend').replace(/[<>]/g, '').slice(0, 14);
          if (code && NET.code !== code) setTimeout(async () => { sfx('coin'); const i = await dialog('<h3>🃏 ' + esc(name) + ' wants you at their table</h3><p>Table <b>' + esc(code) + '</b>. Pull up?</p>', [['Not now', 'btn ghost'], ['Join them', 'btn green']]); if (i === 1) { if (NET.code) netLeave(); netJoin(code); } }, 20);
          return { ok: true }; }
        return { ok: false, error: 'Unknown request.' };
      };
    });
  }
  setTimeout(meChannel, 2500);
  // tell a friend's phone something (friend request, accepted) over the phone-to-phone channel
  // a friend request or an accept, from their phone or from the server: same handling either way
  function friendEvent(op, pidIn, nameIn) { const pid = String(pidIn || '').toLowerCase(), name = String(nameIn || 'Player').replace(/[<>]/g, '').slice(0, 14); if (!/^[a-z0-9]{12,32}$/.test(pid) || pid === myPid()) return { ok: false };
    S.friends = S.friends || []; const f = S.friends.find(y => y.pid === pid); S.frGone = (S.frGone || []).filter(x => x !== pid);
    if (op === 'faccept') { if (f && !f.pending) return { ok: true, already: true }; if (f) { f.pending = false; f.name = name; f.last = Date.now(); } else S.friends.push({ pid, name, added: Date.now(), last: Date.now() }); friendsSaved(); sfx('coin'); toast('👥 ' + esc(name) + ' accepted your friend request!'); return { ok: true }; }
    if (f && !f.pending) return { ok: true, already: true };
    if (f && f.pending) { f.pending = false; f.name = name; friendsSaved(); friendTell(pid, 'faccept'); toast('👥 You and ' + esc(name) + ' are friends now.'); return { ok: true }; } // we both asked
    if ((FR.asking || (FR.asking = {}))[pid]) return { ok: true }; FR.asking[pid] = 1;
    setTimeout(async () => { sfx('coin'); const i = await dialog('<h3>👥 ' + esc(name) + ' wants to be friends</h3><p class="sub">Friends see when each other are on, and can invite and join each other’s tables.</p>', [['Decline', 'btn ghost'], ['Accept', 'btn green']]); delete FR.asking[pid];
      if (i === 1) { S.friends = S.friends || []; const g = S.friends.find(y => y.pid === pid); if (g) g.pending = false; else S.friends.push({ pid, name, added: Date.now(), last: Date.now() }); S.frGone = (S.frGone || []).filter(x => x !== pid); friendsSaved(); friendTell(pid, 'faccept'); toast('👥 ' + esc(name) + ' is your friend now.'); } }, 20);
    return { ok: true }; }
  // what the server knows: friends this phone lost (another phone saved over it), people who added me, requests that came while I was off
  function friendsFromServer(h) { if (!h) return; S.friends = S.friends || []; let n = 0;
    for (const x of h.fadd || []) { const f = S.friends.find(y => y.pid === x.pid); if (f) { if (f.pending) { f.pending = false; n++; } if (x.name) f.name = x.name; } else { S.friends.push({ pid: x.pid, name: x.name || 'Player ' + x.pid.slice(0, 4).toUpperCase(), added: Date.now(), last: Date.now() }); n++; } }
    for (const x of h.fpend || []) if (!S.friends.find(y => y.pid === x.pid)) { S.friends.push({ pid: x.pid, name: x.name || 'Player ' + x.pid.slice(0, 4).toUpperCase(), added: Date.now(), last: Date.now(), pending: true }); n++; }
    if (n) { save(); paintHomeFriends(); }
    for (const e of h.fev || []) friendEvent(e.kind, e.pid, e.name); }
  function friendsSaved() { save(); paintHomeFriends(); clearTimeout(FR.svT); FR.svT = setTimeout(() => { try { cloudSave(false); } catch (e) {} FR.hiAt = 0; }, 3000); }
  function friendGone(pid) { S.frGone = (S.frGone || []).filter(x => x !== pid).concat(pid).slice(-300); }
  async function friendTell(pid, op) { try { callHome(pid, 'fsend', { pid: myPid(), to: pid, name: S.set.name || 'Player', kind: op }).catch(() => {}); } catch (e) {} if (!window.P2P) return false; try { const C = await P2P.dial('me:' + pid, 12000); try { const r = await C.call(op, { pid: myPid(), name: S.set.name || 'Player' }, 6000); return !!(r && r.ok); } finally { C.close(); } } catch (e) { return false; } }
  async function friendRequest(pidIn, name) {
    const pid = String(pidIn || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!/^[a-z0-9]{12,32}$/.test(pid)) { toast('That friend code doesn’t look right.'); return; } if (pid === myPid()) { toast('That’s your own code 😂'); return; }
    S.friends = S.friends || []; let f = S.friends.find(y => y.pid === pid); if (f && !f.pending) { toast('👥 Y’all are already friends.'); return; }
    S.frGone = (S.frGone || []).filter(x => x !== pid); if (!f) { f = { pid, name: name || 'Player ' + pid.slice(0, 4).toUpperCase(), added: Date.now(), last: Date.now(), pending: true }; S.friends.push(f); friendsSaved(); }
    toast('Sending your friend request…', 8000); const ok = await friendTell(pid, 'freq');
    toast(ok ? '👥 Friend request popped up on their phone.' : '👥 They’re not on right now. Your request goes through when they open the game.', 4000); paintHomeFriends();
  }
  function addFriend() {
    const code = myPid(), link = 'https://allmodsakakrooklyn.github.io/traphousecasino/?friend=' + code;
    dialog('<h3>➕ Add a friend</h3>' +
      '<div style="display:flex;gap:12px;align-items:stretch;justify-content:center;flex-wrap:wrap;margin:4px 0 6px">' +
        '<div style="display:flex;flex-direction:column;align-items:center;gap:4px"><div id="afQr" style="width:150px;height:150px;background:#fff;border-radius:12px;padding:6px;box-sizing:border-box"></div><small class="sub" style="margin:0">They scan this to add you</small></div>' +
        '<button class="btn green" id="afScan" style="width:150px;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;font-size:16px"><span style="font-size:44px">📷</span>Scan their QR</button></div>' +
      '<p class="sub" style="margin:8px 0 2px">Or give them your friend code:</p><div style="font:900 18px ui-monospace,monospace;letter-spacing:2px;color:#ffd35a;word-break:break-all">' + esc(code) + '</div>' +
      '<label class="sub" style="display:block;margin-top:8px">Got somebody’s code? Put it here:</label><input id="afCode" maxlength="32" placeholder="Paste their code" style="width:100%;font-size:16px;padding:8px;border-radius:10px;border:0;margin-top:4px;text-transform:lowercase">' +
      '<p class="sub" style="font-size:12px;margin-top:8px">You can also tap ➕ by anybody’s name in the 🌍 Lobby, or tap a name at an online table.</p>',
      [['‹ Back', 'btn ghost', () => setTimeout(friendsList, 50)], ['📤 Give my code', 'btn blue', null], ['Send request', 'btn green', null]]);
    setTimeout(() => { const b = $('afQr'); if (b && window.QR) { try { const cv = QR.toCanvas(link, 400); cv.style.cssText = 'width:100%;height:100%;image-rendering:pixelated'; b.appendChild(cv); } catch (e) {} }
      const sc = $('afScan'); if (sc) sc.onclick = () => { closeDialog(); scanQr(); }; }, 30);
    const bs = document.querySelectorAll('#dlgBox .btns button, #dlgBox > button');
    const send = [...bs].find(b => /Send request/.test(b.textContent)), share = [...bs].find(b => /Give my code/.test(b.textContent));
    if (share) share.onclick = () => { const text = 'Add me on Trap House Casino 🃏 Tap this: ' + link + ' (or open the game, tap ➕ Add by Friends, and put in my code: ' + code + ')'; window.__bwShareOut(text, 'Your link is copied.'); };
    if (send) send.onclick = () => { const v = ($('afCode') && $('afCode').value) || ''; if (!v) { toast('Put in their friend code first.'); return; } closeDialog(); friendRequest(v); };
  }
  /* 📷 scan a QR code with the phone's camera, right in the game: a friend's QR adds them, a table's QR joins it, a TV's QR casts to it */
  function qrAct(txt) { txt = String(txt || '');
    const f = (txt.match(/[?&]friend=([a-z0-9]{12,32})/i) || [])[1] || (/^[a-z0-9]{12,32}$/i.test(txt.trim()) ? txt.trim() : '');
    if (f) { friendRequest(f.toLowerCase()); return true; }
    const j = (txt.match(/[?&]join=([A-Za-z0-9]{3,8})/) || [])[1]; if (j) { if (NET.code) netLeave(); netJoin(j.toUpperCase()); return true; }
    const c = (txt.match(/[?&]cast=([A-Z2-9]{6})/) || [])[1]; if (c && window.CAST) { CAST.start(c); return true; }
    return false; }
  async function scanQr() {
    /* the phone's own QR reader if it has one; otherwise the game's (jsQR), loaded the first time it's needed */
    let read = null;
    if ('BarcodeDetector' in window) { try { const d = new BarcodeDetector({ formats: ['qr_code'] }); read = async v => { const r = await d.detect(v); return r && r.length ? r[0].rawValue : ''; }; } catch (e) {} }
    if (!read) { if (!window.jsQR) await new Promise(res => { const sc = document.createElement('script'); sc.src = 'js/jsqr.js'; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); });
      if (window.jsQR) { const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true }); read = async v => { const w = v.videoWidth, h = v.videoHeight; if (!w || !h) return ''; const k = Math.min(1, 720 / Math.max(w, h)); cv.width = Math.round(w * k); cv.height = Math.round(h * k); cx.drawImage(v, 0, 0, cv.width, cv.height); const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height, { inversionAttempts: 'dontInvert' }); return r ? r.data : ''; }; } }
    if (!read) { dialog('<h3>📷 Scan a QR</h3><p>The scanner didn’t load. Point your phone’s own camera app at their code instead, or type in their friend code.</p>', [['➕ Type a code', 'btn green', () => setTimeout(addFriend, 50)], ['Close', 'btn ghost']]); return; }
    let st = null; try { st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false }); }
    catch (e) { dialog('<h3>📷 Camera</h3><p>The game needs your camera to scan. Allow the camera for Trap House Casino and try again.</p>'); return; }
    const o = document.createElement('div'); o.id = 'qrScan'; o.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui;color:#fff';
    o.innerHTML = '<video id="qrV" playsinline muted autoplay style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><div style="position:relative;width:min(62vw,62vh);height:min(62vw,62vh);border:4px solid #ffcc33;border-radius:18px;box-shadow:0 0 0 2000px rgba(0,0,0,.45)"></div><div style="position:relative;margin-top:14px;font:800 16px system-ui;text-shadow:0 2px 6px #000">Point at their QR code</div><button class="btn ghost" id="qrX" style="position:absolute;top:max(12px,env(safe-area-inset-top));left:12px;width:auto;padding:8px 16px">‹ Back</button>';
    document.body.appendChild(o); const v = $('qrV'); v.srcObject = st; try { await v.play(); } catch (e) {}
    let done = false; const stop = () => { done = true; try { st.getTracks().forEach(t => t.stop()); } catch (e) {} o.remove(); };
    $('qrX').onclick = () => { sfx('click'); stop(); };
    const tick = async () => { if (done) return; try { const t = await read(v); if (t) { stop(); sfx('click'); if (!qrAct(t)) toast('That QR code isn’t from Trap House Casino.', 3500); return; } } catch (e) {} setTimeout(tick, 250); };
    setTimeout(tick, 400); }
  // the friends list right on the main screen: who's on, tap to open the full list
  function paintHomeFriends() {
    let el = $('hFr'); const home = $('home'); if (!home) return;
    if (!el) { el = document.createElement('div'); el.id = 'hFr'; el.style.cssText = 'position:absolute;right:max(14px,env(safe-area-inset-right));bottom:58px;width:clamp(150px,calc(50vw - 150px),300px);max-height:calc(30vh - 40px);overflow:auto;background:rgba(0,0,0,.45);border-radius:12px;padding:6px 8px;font:700 12px system-ui;color:#fff;z-index:3;text-align:left'; home.appendChild(el); }
    let cb = $('hChatB'); if (!cb) { cb = document.createElement('button'); cb.id = 'hChatB'; cb.textContent = '💬 Chat'; cb.style.cssText = 'position:absolute;right:max(14px,env(safe-area-inset-right));bottom:6px;width:clamp(150px,calc(50vw - 150px),300px);height:44px;background:#7c3aed;color:#fff;border:0;border-radius:12px;font:900 16px system-ui;z-index:3;box-shadow:0 3px 0 #4c1d95'; home.appendChild(cb); cb.onclick = e => { e.stopPropagation(); sfx('click'); NEED(() => window.CREW && CREW.chatOpen()); }; }
    el.style.display = cb.style.display = HPAGE === 0 ? '' : 'none';
    { const mid = document.querySelector('#home .menu:not(.hPage):not(#hPageLL)'), r = mid && mid.getBoundingClientRect(), room = r ? window.innerHeight - 58 - (r.bottom + 6) : 200; // never sit on top of the Play buttons
      let fb = $('hFrB'); if (!fb) { fb = document.createElement('button'); fb.id = 'hFrB'; fb.style.cssText = 'position:absolute;bottom:6px;height:44px;background:#1e3a8a;color:#fff;border:0;border-radius:12px;font:900 15px system-ui;z-index:3;box-shadow:0 3px 0 #172554'; home.appendChild(fb); fb.onclick = e => { e.stopPropagation(); sfx('click'); NEED(() => friendsOpen()); }; }
      const tight = HPAGE === 0, own = isOwner(), W = 'clamp(150px,calc(50vw - 150px),300px)', R0 = 'max(14px,env(safe-area-inset-right))', fr = [0.4, 0.3, 0.3], fr2 = [0.55, 0.45];
      let fb2 = $('hFrB2'); if (!fb2) { fb2 = document.createElement('button'); fb2.id = 'hFrB2'; fb2.style.cssText = 'position:absolute;bottom:6px;height:44px;background:#7e22ce;color:#fff;border:0;border-radius:12px;font:900 15px system-ui;z-index:3;box-shadow:0 3px 0 #3b0764;white-space:nowrap;overflow:hidden'; home.appendChild(fb2); fb2.onclick = e => { e.stopPropagation(); sfx('click'); NEED(() => friendsOpen('all')); }; }
      const P = own ? fr : fr2; fb.style.display = tight ? '' : 'none'; fb2.style.display = tight && own ? '' : 'none'; cb.style.width = tight ? 'calc(' + W + ' * ' + P[0] + ')' : W;
      if (tight) { const on = (S.friends || []).filter(f => (FR.st[f.pid] || {}).on).length; fb.innerHTML = own ? '<div style="line-height:1.1;font-size:12.5px">👥' + (on ? ' ' + on + ' on' : '') + '<br>Friends</div>' : '👥 ' + (on ? on + ' on' : 'Friends'); fb.style.whiteSpace = 'nowrap'; fb.style.overflow = 'hidden'; fb.style.right = 'calc(' + R0 + ' + ' + W + ' * ' + P[0] + ' + 6px)'; fb.style.width = 'calc(' + W + ' * ' + P[1] + ' - 6px)';
        if (own) { const n = (FP.all || []).filter(x => x.on && x.pid !== myPid() && !(S.friends || []).some(f => f.pid === x.pid)).length; fb2.innerHTML = '<div style="line-height:1.1;font-size:12.5px">🎮' + (n ? ' ' + n + ' on' : '') + '<br>In game</div>'; fb2.style.right = 'calc(' + R0 + ' + ' + W + ' * ' + (P[0] + P[1]) + ' + 6px)'; fb2.style.width = 'calc(' + W + ' * ' + P[2] + ' - 6px)'; frAllLoad(); } }
      if (true) { el.style.display = 'none'; } else el.style.maxHeight = Math.min(room, window.innerHeight * 0.3 - 40 > 60 ? window.innerHeight * 0.3 - 40 : room) + 'px'; }
    const F = (S.friends || []).slice().sort((a, b) => ((FR.st[b.pid] || {}).on ? 1 : 0) - ((FR.st[a.pid] || {}).on ? 1 : 0) || (b.last || 0) - (a.last || 0));
    { const on = F.filter(f => !f.pending && (FR.st[f.pid] || {}).on).length; el.style.background = '#1e3a8a'; el.style.boxShadow = '0 3px 0 #172554'; el.style.borderRadius = '12px'; el.style.maxHeight = ''; el.style.height = '44px'; el.style.overflow = 'hidden'; el.style.padding = '0'; el.style.display = 'none'; el.style.alignItems = 'center'; el.style.justifyContent = 'center'; el.style.font = '900 16px system-ui'; el.style.textAlign = 'center';
      const badge = n => n ? ' <span style="background:#22c55e;border-radius:10px;padding:1px 7px;margin-left:5px;font-size:12px">' + n + ' on</span>' : '', allOn = (FP.all || []).filter(x => x.on && x.pid !== myPid() && !(S.friends || []).some(f => f.pid === x.pid)).length;
      el.style.background = 'none'; el.style.boxShadow = 'none'; el.style.gap = '6px';
      const bs = (bg, sh) => 'flex:1;height:44px;border:0;border-radius:12px;color:#fff;font:900 15px system-ui;background:' + bg + ';box-shadow:0 3px 0 ' + sh + ';cursor:pointer;white-space:nowrap;overflow:hidden;padding:0 6px';
      el.innerHTML = '<button id="hFrMine" style="' + bs('#1e3a8a', '#172554') + '">👥 Friends' + badge(on) + '</button>' + (isOwner() ? '<button id="hFrAll" style="' + bs('#7e22ce', '#3b0764') + '">🎮 In game' + badge(allOn) + '</button>' : '');
      $('hFrMine').onclick = e => { e.stopPropagation(); sfx('click'); NEED(() => friendsOpen('fr')); }; if ($('hFrAll')) $('hFrAll').onclick = e => { e.stopPropagation(); sfx('click'); NEED(() => friendsOpen('all')); }; if (isOwner()) frAllLoad(); }
    el.style.cursor = ''; el.onclick = null; /* two buttons: my friends, and (owner) everybody in the game; each opens like the chat */
  }
  setTimeout(paintHomeFriends, 1200); setInterval(() => { if (!document.hidden) paintHomeFriends(); }, 15000);
  async function friendHi(f) { if (!window.P2P) return null; try { const C = await P2P.dial('me:' + f.pid, 12000); try { const h = await C.call('hi', {}, 6000); if (FR.st[f.pid]) FR.st[f.pid].code = h.code || ''; return h; } finally { C.close(); } } catch (e) { return null; } }
  function friendCameOn(f, x) {
    const btns = [['Not now', 'btn ghost'], ['Invite to my game', 'btn blue']]; if (x.code) btns.push(['Join their game', 'btn green']);
    dialog('<h3>🟢 ' + esc(f.name) + ' just came on</h3><p>' + (x.code ? 'They’ve got a table open.' : 'Want to play?') + '</p>', btns).then(i => { if (i === 1) friendInvite(f); if (i === 2) { if (NET.code) netLeave(); netJoin(x.code); } });
  }
  async function friendInvite(f) {
    try { if (!NET.code) { await netCreate(); if (!NET.code) return; }
      let sent = false;
      if (window.P2P) { toast('Sending your invite…', 8000); try { const C = await P2P.dial('me:' + f.pid, 12000); try { const r = await C.call('invite', { name: S.set.name || 'Player', code: NET.code }, 6000); sent = !!(r && r.ok); } finally { C.close(); } } catch (e) {} }
      if (sent) toast('Invite popped up on ' + esc(f.name) + '’s phone.');
      else { await callHome(f.pid, 'finv', { pid: myPid(), to: f.pid, name: S.set.name || 'Player', code: NET.code }); toast(esc(f.name) + ' isn’t on right now. They’ll see your invite when they open the game.'); } }
    catch (e) { toast(esc(e.message)); }
  }
  const FP = { all: null, at: 0, q: '' };
  function frBubble(f, x, isF) { const st = x.on ? (x.code ? 'On now · table open' : 'On now') : f.pending ? 'Request sent' : x.ago >= 0 ? 'Last on ' + (x.ago < 3600e3 ? Math.max(1, Math.round(x.ago / 60000)) + ' min ago' : x.ago < 864e5 ? Math.round(x.ago / 3600e3) + ' h ago' : Math.round(x.ago / 864e5) + ' days ago') : '';
    return '<div data-fp="' + esc(f.pid) + '" data-isf="' + (isF ? 1 : 0) + '" style="display:flex;align-items:center;gap:7px;background:' + (isF ? 'rgba(59,130,246,.22)' : 'rgba(168,85,247,.2)') + ';border:1px solid ' + (isF ? 'rgba(96,165,250,.45)' : 'rgba(192,132,252,.4)') + ';border-radius:16px;padding:7px 10px;margin:5px 0;cursor:pointer"><span style="font-size:11px">' + (f.pending ? '⏳' : x.on ? '🟢' : '⚫') + '</span><div style="flex:1;min-width:0;line-height:1.15"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(f.name || 'Player') + '</b>' + (st ? '<small style="opacity:.7;font-size:11px">' + st + '</small>' : '') + '</div></div>'; }
  async function frAllLoad(force) { if (!isOwner() || !S.acct || !S.acct.tok) return; if (!force && FP.all && Date.now() - FP.at < 60000) return; try { const u = fastSrv(); if (!u) return; const j = await fetch(u, { method: 'POST', body: JSON.stringify({ op: 'acctAll', tok: S.acct.tok }) }).then(r => r.json()); if (j && j.ok) { FP.all = j.list || []; FP.total = +j.total || 0; FP.at = Date.now(); } } catch (e) {} }
  function paintFP() { const el = $('frUI'); if (!el) return; const me = myPid(), q = FP.q.toLowerCase(), ok = f => !q || String(f.name || '').toLowerCase().includes(q);
    const F = (S.friends || []).filter(ok).slice().sort((a, b) => ((FR.st[b.pid] || {}).on ? 1 : 0) - ((FR.st[a.pid] || {}).on ? 1 : 0) || (b.last || 0) - (a.last || 0));
    if ($('frL')) $('frL').innerHTML = F.length ? F.map(f => frBubble(f, FR.st[f.pid] || {}, true)).join('') : '<div style="opacity:.65;padding:8px 2px;font-size:13px">' + (q ? 'No match.' : 'No friends yet. Tap ➕ Add.') + '</div>';
    const R = $('frR'); if (R) { const fr = new Set((S.friends || []).map(f => f.pid)), A2 = (FP.all || []).filter(x => x.pid !== me && !fr.has(x.pid) && ok(x)).sort((a, b) => (b.on ? 1 : 0) - (a.on ? 1 : 0) || (b.last || 0) - (a.last || 0));
      R.innerHTML = FP.all ? (A2.length ? A2.map(x => frBubble({ pid: x.pid, name: x.name || 'Player ' + x.pid.slice(0, 4).toUpperCase() }, { on: x.on, code: x.code, ago: x.on ? 0 : Date.now() - (x.last || x.at || 0) }, false)).join('') : '<div style="opacity:.65;padding:8px 2px;font-size:13px">' + (q ? 'No match.' : 'Nobody else yet.') + '</div>') : '<div style="opacity:.65;padding:8px 2px;font-size:13px">Loading…</div>';
      $('frRn').textContent = FP.all ? '(' + A2.length + (FP.total > FP.all.length ? ' · ' + FP.all.length + ' of ' + FP.total + ' accounts so far, the rest show up when they open the game' : '') + ')' : ''; }
    if ($('frLn')) $('frLn').textContent = '(' + (S.friends || []).filter(f => !f.pending && (FR.st[f.pid] || {}).on).length + ' on)';
    for (const b of el.querySelectorAll('[data-fp]')) b.onclick = () => { sfx('click'); const pid = b.dataset.fp; let f = (S.friends || []).find(y => y.pid === pid); if (!f) { const x = (FP.all || []).find(y => y.pid === pid) || {}; f = { pid, name: x.name || 'Player ' + pid.slice(0, 4).toUpperCase() }; FR.st[pid] = Object.assign(FR.st[pid] || {}, { on: !!x.on, code: x.code || '' }); } friendMenu(f); }; }
  function friendsOpen(which) { let el = $('frUI'); if (!el) { el = document.createElement('div'); el.id = 'frUI'; document.body.appendChild(el); } FP.which = which === 'all' && isOwner() ? 'all' : 'fr'; const own = FP.which === 'all';
    el.style.cssText = 'position:fixed;left:max(8px,env(safe-area-inset-left));bottom:max(8px,env(safe-area-inset-bottom));width:min(420px,calc(100vw - 16px));height:min(72vh,460px);z-index:55;background:rgba(12,8,20,.94);border:1px solid rgba(255,255,255,.15);border-radius:16px;box-shadow:0 8px 30px #000;display:flex;flex-direction:column;color:#fff;font-family:system-ui';
    const col = (id, title, n) => '<div style="flex:1;min-width:0;display:flex;flex-direction:column"><div style="font:900 13px system-ui;opacity:.9;padding:2px 4px">' + title + ' <span id="' + n + '" style="opacity:.7;font-weight:700"></span></div><div id="' + id + '" style="flex:1;overflow:auto;padding:0 4px"></div></div>';
    el.innerHTML = '<div style="display:flex;gap:6px;align-items:center;padding:8px"><b style="font-size:16px;padding-left:4px">' + (own ? '🎮 In game' : '👥 Friends') + '</b><input id="frQ" placeholder="Search" autocomplete="off" style="flex:1;min-width:60px;padding:7px 11px;border-radius:14px;border:1px solid #555;background:#111;color:#fff;font:inherit;font-size:14px"><button class="btn ghost" id="frClose" style="padding:6px 12px;width:auto">‹ Back</button></div>' +
      '<div style="flex:1;min-height:0;display:flex;gap:8px;padding:0 6px">' + (own ? col('frR', '🎮 In the game', 'frRn') : col('frL', '👥 My friends', 'frLn')) + '</div>' +
      '<div style="display:flex;gap:6px;padding:8px"><button class="btn green" id="frAddB" style="flex:1;padding:8px">➕ Add friend</button><button class="btn blue" id="frShareB" style="flex:1;padding:8px">📤 Invite link</button></div>';
    $('frClose').onclick = friendsClose; $('frQ').oninput = () => { FP.q = $('frQ').value.trim(); paintFP(); }; $('frQ').value = FP.q;
    $('frAddB').onclick = () => { sfx('click'); addFriend(); };
    $('frShareB').onclick = async () => { sfx('click'); if (!NET.code) { await netCreate(); if (!NET.code) return; } shareInvite(); };
    paintFP(); friendsTick(true).then(paintFP).catch(() => {}); if (own) frAllLoad(true).then(paintFP);
    clearInterval(FP.timer); FP.timer = setInterval(() => { if (!$('frUI')) return clearInterval(FP.timer); if (!document.hidden) { friendsTick().then(paintFP).catch(() => {}); if (own) frAllLoad().then(paintFP); } }, 15000); }
  function friendsClose() { clearInterval(FP.timer); const el = $('frUI'); if (el) el.remove(); }
  async function friendsList() {
    const F = (S.friends || []).slice().sort((a, b) => ((FR.st[b.pid] || {}).on ? 1 : 0) - ((FR.st[a.pid] || {}).on ? 1 : 0) || (b.last || 0) - (a.last || 0));
    const ago = ms => ms < 0 ? 'a while ago' : ms < 3600e3 ? Math.max(1, Math.round(ms / 60000)) + ' min ago' : ms < 864e5 ? Math.round(ms / 3600e3) + ' h ago' : Math.round(ms / 864e5) + ' days ago';
    const row = f => { const x = FR.st[f.pid] || {}; return '<div class="frRow" style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid rgba(255,255,255,.12)"><span style="font-size:14px">' + (x.on ? '🟢' : '⚫') + '</span><div style="flex:1;text-align:left;cursor:pointer" data-fm="' + f.pid + '"><b>' + esc(f.name) + '</b><br><small class="sub">' + (f.pending ? '⏳ Friend request sent · ' : '') + (x.on ? (x.code ? 'On now · table open' : 'On now') : x.p2p || !(x.ago >= 0) ? 'Not on right now' : 'Last on ' + ago(x.ago)) + '</small></div>' +
      (x.on ? '<button class="btn green" data-fj="' + f.pid + '" style="padding:6px 10px">Join</button>' : '') + (isOwner() ? '<button class="btn green" data-fg="' + f.pid + '" style="padding:6px 10px">🎁</button>' : '') + '<button class="btn blue" data-fi="' + f.pid + '" style="padding:6px 10px">Invite</button><button class="btn ghost" data-fr="' + f.pid + '" style="padding:6px 8px">✕</button></div>'; };
    dialog('<h3>👥 My friends</h3>' + (F.length ? '<div style="max-height:52vh;overflow:auto">' + F.map(row).join('') + '</div>' : '<p>Nobody yet. Tap ➕ by a name in the 🌍 Lobby, or tap somebody’s name at an online table, to send a friend request.</p>'), [['‹ Back', 'btn ghost', () => setTimeout(friendsMenu, 50)], ['➕ Add friend', 'btn green', () => setTimeout(addFriend, 50)], ['Refresh', 'btn blue', () => setTimeout(async () => { await friendsTick(true); friendsList(); }, 50)], ['📤 Share invite link', 'btn green', () => setTimeout(async () => { if (!NET.code) { await netCreate(); if (!NET.code) return; } shareInvite(); }, 50)]]);
    for (const b of document.querySelectorAll('#dlgBox [data-fj]')) b.onclick = async () => { closeDialog(); const f = F.find(y => y.pid === b.dataset.fj); let code = (FR.st[f.pid] || {}).code;
      if (!code) { toast('Checking their table…', 8000); const h = await friendHi(f); code = h && h.code; }
      if (!code) { toast(esc(f.name) + ' doesn’t have a table open. Invite them to yours instead.', 4000); return; } if (NET.code) netLeave(); netJoin(code); };
    for (const b of document.querySelectorAll('#dlgBox [data-fi]')) b.onclick = () => { closeDialog(); friendInvite(F.find(f => f.pid === b.dataset.fi)); };
    for (const b of document.querySelectorAll('#dlgBox [data-fm]')) b.onclick = () => { closeDialog(); setTimeout(() => friendMenu(F.find(f => f.pid === b.dataset.fm)), 50); };
    for (const b of document.querySelectorAll('#dlgBox [data-fg]')) b.onclick = () => { const f = F.find(x => x.pid === b.dataset.fg); closeDialog(); setTimeout(() => giftFriend(f), 60); };
    for (const b of document.querySelectorAll('#dlgBox [data-fr]')) b.onclick = () => { friendGone(b.dataset.fr); S.friends = (S.friends || []).filter(f => f.pid !== b.dataset.fr); friendsSaved(); friendsList(); };
    friendsTick().then(() => { if ($('dlg').classList.contains('on') && $('dlgBox').querySelector('.frRow')) {} });
  }
  // tap a friend: send coins, invite, join, (owner) gifts, remove
  async function sendCoins(f, n) {
    if (!isOwner()) return; n = Math.floor(n); if (!(n > 0)) return;
    toast('Sending ' + n.toLocaleString() + ' coins…', 8000);
    try { await callHome(f.pid, 'fgift', { tok: S.acct.tok, key: S.srvKey || '', to: f.pid, reward: 'coins:' + n }); }
    catch (e) { toast('Couldn’t send: ' + esc(e.message), 4000); return; }
    let now = false; if (window.P2P) { try { const C = await P2P.dial('me:' + f.pid, 10000); try { const r = await C.call('poke', {}, 5000); now = !!(r && r.ok); } finally { C.close(); } } catch (e) {} }
    sfx('coin'); toast(now ? '💰 ' + esc(f.name) + ' is getting ' + n.toLocaleString() + ' coins right now.' : '💰 Sent. ' + esc(f.name) + ' gets ' + n.toLocaleString() + ' coins next time they open the game.', 4000);
  }
  function coinsAsk(f) {
    if (!isOwner()) return; const opts = [1000, 5000, 25000, 100000, 1000000];
    dialog('<h3>💰 Send coins to ' + esc(f.name) + '</h3><p class="sub">Only you (the owner) can send coins.</p><input id="cnAmt" type="number" min="1" inputmode="numeric" placeholder="Or type an amount" style="width:100%;font-size:16px;padding:8px;border-radius:10px;border:0;margin-top:4px">',
      opts.map(v => ['💵 ' + v.toLocaleString(), 'btn', () => sendCoins(f, v)]).concat([['Send', 'btn green', null], ['‹ Back', 'btn ghost', () => setTimeout(() => friendMenu(f), 50)]]));
    const send = [...document.querySelectorAll('#dlgBox [data-i]')].find(b => b.textContent === 'Send');
    if (send) send.onclick = () => { const v = Math.floor(+($('cnAmt').value || 0)); if (!(v > 0)) { toast('Type how many coins.'); return; } closeDialog(); sendCoins(f, v); };
  }
  function friendMenu(f) {
    if (!f) return; const x = FR.st[f.pid] || {};
    if (f.pending) { dialog('<h3>⏳ ' + esc(f.name) + '</h3><p class="sub">Your friend request hasn’t been accepted yet.</p>', [['Cancel request', 'btn ghost', () => { friendGone(f.pid); S.friends = (S.friends || []).filter(y => y.pid !== f.pid); friendsSaved(); }], ['OK', 'btn']]); return; }
    const b = (isOwner() ? [['💰 Send coins', 'btn green', () => setTimeout(() => coinsAsk(f), 50)]] : []).concat([['🃏 Invite to my game', 'btn blue', () => friendInvite(f)]]);
    if (x.on) b.push(['Join their game', 'btn', async () => { let code = x.code; if (!code) { toast('Checking their table…', 8000); const h = await friendHi(f); code = h && h.code; } if (!code) { toast(esc(f.name) + ' doesn’t have a table open. Invite them to yours instead.', 4000); return; } if (NET.code) netLeave(); netJoin(code); }]);
    if (isOwner()) b.push(['🎁 Owner gifts', 'btn', () => setTimeout(() => giftFriend(f), 50)]);
    if ((S.friends || []).some(y => y.pid === f.pid)) b.push(['Remove friend', 'btn ghost', () => { friendGone(f.pid); S.friends = (S.friends || []).filter(y => y.pid !== f.pid); friendsSaved(); paintFP(); }]); else b.push(['➕ Add as friend', 'btn green', () => { friendRequest(f.pid, f.name); setTimeout(paintFP, 600); }]); b.push(['‹ Back', 'btn ghost']);
    dialog('<h3>' + (x.on ? '🟢 ' : '⚫ ') + esc(f.name) + '</h3><p class="sub">' + (x.on ? 'On right now' : 'Not on right now') + '</p>', b);
  }
  // the owner gives a friend money or stuff; they get it the next time their game checks in (within a minute while it's open)
  function giftFriend(f) {
    if (!isOwner() || !f) return;
    const send = async (reward, what) => { try {
      /* the owner's sign-in is the proof: it goes in the body to the main server, which keeps the gift until the friend's game checks in */
      const j = await fetch(gHomeOf(f.pid) || NET_URL, { method: 'POST', body: JSON.stringify({ op: 'fgift', tok: S.acct.tok, key: S.srvKey || '', to: f.pid, reward }) }).then(r => r.json());
      if (!j || !j.ok) throw new Error((j && j.error) || 'The gift didn’t go through. Try again.');
      friendTell(f.pid, 'gchk').then(ok => ok || friendTell(f.pid, 'poke')); sfx('win'); toast('🎁 Sent ' + what + ' to ' + (f.name || 'your friend') + '. They get it next time their game checks in.'); } catch (e) { toast(e.message); } };
    dialog('<h3>🎁 Give ' + esc(f.name || 'your friend') + '…</h3><p class="sub">Only you (the owner) see this. They get it as soon as their game checks in.</p>', [
      ['💰 Unlimited money (like you)', 'btn green', () => send('rich', 'unlimited money')],
      ['🔓♾️ Unlock everything: all time (new stuff later too)', 'btn', () => send('vip', 'everything unlocked')],
      ['🔓📦 Unlock everything: just what’s in the game now', 'btn', () => send('vipnow', 'everything in the game right now')],
      ['💰🔓 Both', 'btn', async () => { await send('rich', 'unlimited money'); await send('vip', 'everything unlocked'); }],
      ['💵 1,000,000 coins', 'btn ghost', () => send('coins:1000000', '1,000,000 coins')],
      ['💵 100,000 coins', 'btn ghost', () => send('coins:100000', '100,000 coins')],
      ['💼 10 Suspicious Bags', 'btn ghost', () => send('bags:10', '10 Suspicious Bags')],
      ['💼 1 Suspicious Bag', 'btn ghost', () => send('bags:1', '1 Suspicious Bag')],
      ['‹ Back', 'btn ghost', () => setTimeout(friendsList, 50)]]);
  }
  setTimeout(friendsTick, 4000); setInterval(friendsTick, 60000);
  /* ---------- more servers: the owner adds extra copies of the server (each in its own Google account) in Settings.
     Each phone sticks to one of them (picked from its player id), so the check-ins, invites and gifts split up between them. ---------- */
  const SRV = { list: (S.srv && S.srv.list) || [], got: 0, down: {} };
  // Google servers split the players by player id. A fast server (Cloudflare) takes everybody first; when it's down or full
  // the app goes back to the player's Google server, and friend lookups check both, so it's one big player pool.
  const isG = u => /^https:\/\/script\.google\.com\//.test(u), fastSrv = () => SRV.list.find(u => !isG(u) && !SRV.down[u]) || '';
  const allSrv = () => [NET_URL].concat(SRV.list.filter(u => u !== NET_URL && isG(u)));
  const gHomeOf = pid => { const A = allSrv(); let h = 7; for (const c of String(pid || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return A[h % A.length]; };
  const homeOf = pid => fastSrv() || gHomeOf(pid);
  async function callAt(url, op, params) { const q = new URLSearchParams(Object.assign({ op }, params || {})); const r = await fetch(url + '?' + q.toString(), { redirect: 'follow' }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j; }
  // friend stuff goes to that player's server; if it doesn't answer, the main one takes it
  async function callHome(pid, op, params) { const f = fastSrv(); if (f) { try { return await callAt(f, op, params); } catch (e) { if (/full/.test(e.message) || /Failed to fetch|NetworkError|JSON/i.test(e.message)) { SRV.down[f] = 1; setTimeout(() => { delete SRV.down[f]; }, 10 * 60000); } else throw e; } }
    const u = gHomeOf(pid); try { return await callAt(u, op, params); } catch (e) { if (u === NET_URL) throw e; return await callAt(NET_URL, op, params); } }
  async function srvRefresh() { if (Date.now() - SRV.got < 6 * 3600e3) return; try { const j = await callAt(NET_URL, 'srvList', {}); SRV.got = Date.now(); SRV.list = (j.servers || []).filter(u => /^https:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\/.-]*)?$/i.test(u)); S.srv = { list: SRV.list }; save(); } catch (e) {} }
  // owner only: the list of extra servers, how busy each one is today, add or take one off
  async function serversMenu() {
    if (!isOwner() || !(S.acct && S.acct.tok)) { toast('Sign in with your owner Google account first (the G button).'); return; }
    SRV.got = 0; await srvRefresh(); const A = allSrv(), hits = await Promise.all(A.map(u => callAt(u, 'srvStat', {}).then(j => j.hits, () => -1)));
    const row = (u, i) => '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.12);text-align:left"><div style="flex:1;min-width:0"><b>' + (i ? 'Server ' + (i + 1) : 'Main server') + '</b> ' + (hits[i] < 0 ? '🔴 not answering' : '🟢 ' + hits[i] + ' check-ins today') + '<br><small class="sub" style="word-break:break-all">' + esc(u.slice(0, 60)) + '…</small></div>' + (i ? '<button class="btn ghost" data-srm="' + i + '" style="padding:6px 10px">✕</button>' : '') + '</div>';
    dialog('<h3>🖥️ Game servers</h3><p class="sub" style="text-align:left">Players split up between these. Each new one should be in a <b>different Google account</b>. About 50,000 check-ins a day each; add another when one gets close.</p><div style="max-height:34vh;overflow:auto">' + A.map(row).join('') + '</div>' +
      '<input id="srvNew" placeholder="Paste a new server link (…/exec)" style="width:100%;font-size:14px;padding:8px;border-radius:10px;border:0;margin-top:8px">', [['Close', 'btn ghost'], ['📄 How to make one', 'btn blue', null], ['➕ Add server', 'btn green', null]]); serversWire();
  }
  async function srvSave(list) { const j = await callAt(NET_URL, 'srvSet', { tok: S.acct.tok, list: JSON.stringify(list) }); SRV.list = j.servers || []; S.srv = { list: SRV.list }; S.srvKey = j.key; save(); return j; }
  function serversWire() {
    const box = $('dlgBox'); if (!box || !$('srvNew')) return; const bs = [...box.querySelectorAll('[data-i]')];
    const how = bs.find(b => /How to make/.test(b.textContent)), add = bs.find(b => /Add server/.test(b.textContent));
    if (how) how.onclick = () => { closeDialog(); setTimeout(() => dialog('<h3>📄 Make a new server</h3><ol style="text-align:left;line-height:1.5;padding-left:20px"><li>Sign in to a <b>different Google account</b> than your other servers.</li><li>Go to <b>script.google.com</b> → <b>New project</b>.</li><li>Delete what’s in the editor and paste in the whole <b>Code.gs</b> file (the same server file as your main one).</li><li>Save (the disk icon).</li><li><b>Deploy → New deployment</b> → gear ⚙️ → <b>Web app</b>. Execute as: <b>Me</b>. Who has access: <b>Anyone</b>. Click <b>Deploy</b> and allow it.</li><li>Copy the <b>Web app URL</b> (ends in /exec) and paste it here with <b>➕ Add server</b>.</li></ol><p class="sub">That’s all it needs. The game picks it up within a few hours on every phone (right away when the game opens).</p>', [['‹ Back', 'btn ghost', () => setTimeout(openServers, 50)]]), 50); };
    if (add) add.onclick = async () => { const u = ($('srvNew').value || '').trim(); if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]{20,120}\/exec$/.test(u) && !/^https:\/\/[\w.-]+\.[a-z]{2,}(\/[\w\/.-]*)?$/i.test(u)) { toast('That link should look like https://script.google.com/macros/s/…/exec or your Cloudflare server (https://…workers.dev)'); return; }
      if (allSrv().includes(u)) { toast('That one’s already on the list.'); return; } add.disabled = true; toast('Checking the new server…', 9000);
      try { await callAt(u, 'ping', {}); } catch (e) { add.disabled = false; toast('That server didn’t answer. Make sure it’s deployed as a Web app with access for Anyone.', 5000); return; }
      try { const k = (await srvSave(SRV.list.filter(x => x !== NET_URL))).key; await callAt(u, 'srvClaim', { key: k }); await srvSave(SRV.list.concat([u]).filter(x => x !== NET_URL)); closeDialog(); toast('🖥️ Server added. Players start splitting onto it.', 4000); setTimeout(openServers, 300); }
      catch (e) { add.disabled = false; toast(esc(e.message), 5000); } };
    for (const b of box.querySelectorAll('[data-srm]')) b.onclick = async () => { const u = allSrv()[+b.dataset.srm]; closeDialog(); try { await srvSave(SRV.list.filter(x => x !== u && x !== NET_URL)); toast('Server taken off. Its players go back to the others.'); } catch (e) { toast(esc(e.message)); } setTimeout(openServers, 300); };
  }
  function openServers() { toast('Checking your servers…', 6000); serversMenu().then(() => toast('', 1)); }
  setTimeout(srvRefresh, 3000);
  async function netCallRaw(op, params) { const q = new URLSearchParams(Object.assign({ op }, params || {})), f = (() => { try { return fastSrv(); } catch (e) { return ''; } })(); // everything goes to the fast server first; Google is the backup
    if (f) { try { const r = await fetch(f + '?' + q.toString(), { redirect: 'follow' }); const j = await r.json(); if (j.ok || !/full|didn’t answer/.test(j.error || '')) { if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j; } } catch (e) { if (!/Failed to fetch|NetworkError|JSON|didn’t answer/i.test(e.message)) throw e; } } // saves come from the fast server; Google is the backup
    const r = await fetch(NET_URL + '?' + q.toString(), { redirect: 'follow' }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Something went wrong.'); return j; }
  const cloudData = () => { const d = JSON.parse(JSON.stringify(S)); delete d.acct; delete d.net; delete d.cloudAt; return d; };
  function applyCloud(d) { const acct = S.acct, keepF = (S.friends || []).slice(), keepG = (S.frGone || []).slice(), keepLv = S.lv ? JSON.parse(JSON.stringify(S.lv)) : null; Object.keys(S).forEach(k => delete S[k]); Object.assign(S, d, { acct });
    { const lvRank = v => v ? (v.l || 1) * 1e6 + (v.xp || 0) : 0; if (keepLv && lvRank(keepLv) > lvRank(S.lv)) S.lv = keepLv; } // your level never goes backward when progress comes in from another phone or the browser
    { const gone = new Set((S.frGone || []).concat(keepG)), F = (S.friends || []).slice(); for (const f of keepF) { const g = F.find(y => y.pid === f.pid); if (!g) F.push(f); else if (g.pending && !f.pending) g.pending = false; } S.frGone = [...gone].slice(-300); S.friends = F.filter(f => !gone.has(f.pid) || keepF.some(k => k.pid === f.pid && !keepG.includes(f.pid))); }
    S.set = Object.assign({}, DEF_SET, S.set || {}); if (!S.look || !S.look.anime) S.look = Object.assign({}, ANIME.DEFAULT); if (!Array.isArray(S.gad)) S.gad = ['watergun', 'laser']; S.gad = S.gad.map((id, k) => GADGETS.byId(id) ? id : (k ? 'laser' : 'watergun')); save(); toast('Your saved progress is back!'); goHome(); }
  let cloudLast = '';
  async function cloudSave(loud) {
    if (!S.acct || !S.acct.tok || !SESS.mine) return;
    const snap = JSON.stringify(cloudData()); if (!loud && snap === cloudLast) return; // nothing changed: don't bother the server
    try { cloudLast = snap; const d = cloudData(), at = Date.now(); d.at = at; const body = JSON.stringify({ op: 'psave', tok: S.acct.tok, data: JSON.stringify(d) }), f = (() => { try { return fastSrv(); } catch (e) { return ''; } })(); let j = null; if (f) { try { j = await (await fetch(f, { method: 'POST', body })).json(); if (!j.ok && /full|didn’t answer/.test(j.error || '')) j = null; } catch (e) { j = null; } } if (!j) { const r = await fetch(NET_URL, { method: 'POST', body }); j = await r.json(); } if (!j.ok) throw new Error(j.error); S.cloudAt = at; save(); if (loud) toast('Saved to ' + esc(S.acct.email)); }
    catch (e) { if (loud) toast('Couldn’t save right now: ' + esc(e.message)); }
  }
  async function cloudLoad(loud) { try { const j = await netCallRaw('pload', { tok: S.acct.tok }); if (j.data) applyCloud(j.data); else if (loud) toast('Nothing saved yet.'); } catch (e) { toast(esc(e.message)); } }
  function paintAcct() { const b = $('hAcct'); if (b) b.textContent = S.acct && S.acct.tok ? '✓' : 'G'; if (S.acct && S.acct.tok && S.acct.tok !== SESS.tok) { SESS.tok = S.acct.tok; setTimeout(() => sessCheck(true), 600); } }
  /* one phone at a time per account: the phone you're using takes the account; any other phone with it open gets locked until it takes it back */
  const DEVID = (() => { let d = ''; try { d = localStorage.getItem('bw_devid') || ''; } catch (e) {} if (!/^[a-z0-9]{12,24}$/.test(d)) { d = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => (x % 36).toString(36)).join(''); try { localStorage.setItem('bw_devid', d); } catch (e) {} } return d; })();
  const SESS = { mine: true, tok: '', busy: false };
  async function sessCheck(take) { if (!S.acct || !S.acct.tok || isOwner() || SESS.busy) return; SESS.busy = true;
    try { const j = await callAt((() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL, 'sess', { tok: S.acct.tok, dev: DEVID, take: take ? 1 : '' }); SESS.mine = !!j.mine; } catch (e) {} SESS.busy = false;
    let L = $('sessLock'); if (SESS.mine) { if (L) { L.remove(); try { if (window.BWhide) BWhide(false); } catch (e) {} } return; }
    if (!L) { L = document.createElement('div'); L.id = 'sessLock'; L.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,3,10,.96);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;font-family:system-ui';
      L.innerHTML = '<div style="font-size:54px">🔒</div><div style="font:900 22px system-ui;color:#ffcc33">Your account is open somewhere else</div><div style="max-width:440px;font-size:15px;opacity:.9">You can only play on one phone or browser at a time. Playing here closes it on the other one.</div><button class="btn green" id="sessTake" style="width:auto;padding:12px 26px">📱 Play here instead</button>';
      document.body.appendChild(L); $('sessTake').onclick = () => { sfx('click'); sessCheck(true); }; }
    try { if (window.BWhide) BWhide(true); } catch (e) {} }
  setInterval(() => { if (!document.hidden) sessCheck(false); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.acct && S.acct.tok) sessCheck(!$('sessLock')); });
  setInterval(() => { if (S.acct && S.acct.tok && !document.hidden) cloudSave(false); }, 600000);
  // the same account in the app and in the browser (or on another phone): whichever one you open picks up the newest progress
  let cloudChecking = false;
  function cloudPull() {
    if (!S.acct || !S.acct.tok || cloudChecking || mode === 'game') return; cloudChecking = true;
    netCallRaw('pload', { tok: S.acct.tok }).then(j => { const was = !!S.acct.owner; S.acct.owner = !!j.owner;
      const d = j.data && typeof j.data === 'object' ? j.data : null;
      if (d && d.at && d.at > (S.cloudAt || 0) + 1000) { const at = d.at; applyCloud(d); S.cloudAt = at; cloudLast = JSON.stringify(cloudData()); save(); paintCoins(); toast('☁️ Picked up your newest progress from your account.'); }
      else { save(); if (was !== S.acct.owner) paintCoins(); } }).catch(() => {}).finally(() => { cloudChecking = false; });
  }
  setTimeout(cloudPull, 1500);
  // Android players can play in the app or in the browser: Google sign-in is what makes them the same account, so ask right away in the browser
  setTimeout(() => { if (!window.BW_WEB || !/android/i.test(navigator.userAgent) || (S.acct && S.acct.tok) || S.webLinkAsked || mode !== 'home' || $('dlg').classList.contains('on')) return;
    S.webLinkAsked = 1; save();
    dialog('<h3>📲 Play in the app too?</h3><p>Sign in with the <b>same Google account</b> you use in the app, and your coins and everything you got come with you. Play here or in the app, it’s the same game.</p><p class="sub">New here? Sign in anyway so you never lose your stuff.</p>', [['G  Sign in with Google', 'btn green', googleStart], ['Not now', 'btn ghost']]); }, 3500);
  setTimeout(() => { if (window.BW_WEB || !window.BWApp || (S.acct && S.acct.tok) || S.appLinkAsked || mode !== 'home' || $('dlg').classList.contains('on')) return;
    S.appLinkAsked = 1; save();
    dialog('<h3>☁️ Keep your stuff safe</h3><p>Sign in with Google and your coins and everything you got are saved to your account. Then you can also play in the browser, or on a new phone, and it’s all there.</p>', [['G  Sign in with Google', 'btn green', googleStart], ['Not now', 'btn ghost']]); }, 6000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) cloudSave(false); else setTimeout(cloudPull, 800); });

  async function gameLoop(run) {
    while (true) {
      tk(run);
      G.newHand(); stage = 'deal'; selected = null; marks = new Set();
      W3.cardLayer.kids = []; tableCards.length = 0; paintContract(); paintScore();
      // deal
      for (let i = 1; i < 4; i++) if (players[i].P) W3.fanCards(players[i].P, 0, cardTex(null));
      $('hand').innerHTML = '';
      await banner('<div class="sub">Hand ' + G.handNo + '</div><div class="big">' + esc(G.dealer === 0 ? 'You deal' : names[G.dealer] + ' deals') + '</div>', 900 * SPEED());
      for (let k = 1; k <= 12; k += 3) { tk(run); for (let i = 1; i < 4; i++) if (players[i].P) W3.fanCards(players[i].P, k + 2, cardTex(null)); sfx('deal'); await sleep(120 * SPEED()); }
      paintHand(); tk(run);
      // bidding
      stage = 'bid';
      while (G.phase === 'bid') {
        tk(run); const p = G.turn; turnSeat = p;
        let b;
        b = await decide(run, 'bid', p, myBid, () => aiBid(p), 900 * SPEED()); tk(run);
        G.placeBid(p, b); sfx('bid');
        bubble(p, b ? bidText(b) : 'Pass', 1800 * SPEED());
        if (p !== 0) await sleep(400 * SPEED());
      }
      turnSeat = -1;
      if (G.phase === 'redeal') { await banner('<div class="big">Everybody passed</div><div class="sub">Dealing again…</div>', 1500); continue; }
      const c = G.contract; paintContract();
      await banner('<div class="sub">' + esc(c.p === 0 ? 'You' : names[c.p]) + ' won the bid</div><div class="big">' + bidText(c) + '</div>', 1400 * SPEED());
      tk(run);
      // kitty
      turnSeat = c.p;
      const kv = await decide(run, 'kitty', c.p, async () => {
        stage = 'kitty'; paintHand(); kittyDock(); toast('The kitty is in your hand now.');
        const discard = await new Promise(r => myResolve = r); tk(run);
        stage = 'trump'; const choice = await chooseTrump(); tk(run); return { discard, choice };
      }, () => G.aiKitty(c.p), 1100 * SPEED()); tk(run);
      G.finishKitty(c.p, kv.discard, kv.choice); if (c.p === 0) { marks = new Set(); dock(''); }
      const trumpTxt = G.trump ? '<span style="font-size:44px;color:' + (G.trump === 'H' || G.trump === 'D' ? '#ff6b7d' : '#fff') + '">' + SYM[G.trump] + '</span><div class="big">' + SUIT_NAME[G.trump] + ' are trump</div><div class="sub">' + MODE_NAME[G.dir] + '</div>' : '<div class="big">No Trump</div><div class="sub">' + MODE_NAME[G.dir] + '</div>';
      paintContract(); paintHand(); setFans();
      await banner(trumpTxt, 1500 * SPEED()); tk(run);
      // play 12 tricks
      stage = 'play';
      while (G.phase === 'play') {
        tk(run); const p = G.turn; turnSeat = p;
        let id;
        id = await decide(run, 'play', p, async () => { paintHand(); return await new Promise(r => myResolve = r); }, () => aiPlay(p).id, 650 * SPEED()); tk(run);
        const card = G.hands[p].find(x => x.id === id);
        const res = G.playCard(p, id); stage = 'play';
        if (p === 0) paintHand(); else setFans();
        await flyCard(p, card); tk(run);
        if (res.done) {
          turnSeat = -1; const w = res.winner;
          bubble(w, w === 0 ? 'Mine! 😎' : ['Got it!', 'That’s mine.', 'Book!', 'Thank you!'][Math.floor(Math.random() * 4)], 1100 * SPEED());
          if (teamOf(w) === 0) sfx('trick'); if (players[w] && players[w].P) players[w].hop = 1; if (w === 0 || w === 2) { if (players[2].P) players[2].hop = w === 2 ? 1 : 0.6; }
          aiGadget(w);
          await collectTrick(w); paintContract(); tk(run);
        }
      }
      turnSeat = -1; paintHand();
      await handSummary(run);
      if (G.phase === 'gameEnd') { await gameOver(run); return; }
    }
  }
  async function handSummary(run) {
    const r = G.handResult, c = G.contract, us = r.team === 0;
    S.stats.hands++;
    let earned = 0;
    if (us && c.p === 0) { S.stats.bids++; if (r.made) S.stats.made++; }
    if (r.boston && us) S.stats.bostons++;
    // a Boston is an instant win: you take the whole table pot ($2,500, more on harder levels)
    if (r.boston && us) earned = Math.round(TABLE_POT * ({ easy: 0.6, normal: 1, hard: 1.5, expert: 2 }[S.set.difficulty] || 1));
    S.coins += earned; save();
    const who = c.p === 0 ? 'You' : names[c.p];
    const title = r.boston ? (us ? 'BOSTON! 🔥' : 'They ran a Boston 😬') : r.made ? (us ? 'Bid made!' : 'They made it') : (us ? 'Set! 😩' : 'They got set! 🎉');
    if ((us && r.made) || (!us && !r.made)) sfx('win'); else sfx('lose');
    paintScore();
    await dialog('<h3>' + title + '</h3><p>' + esc(who) + ' bid ' + bidText(c) + ' and needed ' + r.need + ' books. ' + (r.team === 0 ? 'Your team' : 'They') + ' took ' + r.got + '.</p>' +
      '<table class="resTbl"><tr><td></td><td><b style="color:#7fd6ff">Us</b></td><td><b style="color:#ff9aa8">Them</b></td></tr><tr><td>This hand</td><td>' + (r.pts[0] > 0 ? '+' : '') + r.pts[0] + '</td><td>' + (r.pts[1] > 0 ? '+' : '') + r.pts[1] + '</td></tr><tr><td>Score</td><td><b>' + G.scores[0] + '</b></td><td><b>' + G.scores[1] + '</b></td></tr></table>' +
      (earned ? '<p>💰 You take the pot: ' + coinHtml(earned, 1) + '</p>' : ''), [[G.phase === 'gameEnd' ? 'See results' : 'Next hand', 'btn']]);
    tk(run);
  }
  async function gameOver(run) {
    const won = G.winner === 0, mult = { easy: 0.6, normal: 1, hard: 1.5, expert: 2 }[S.set.difficulty];
    const vip = window.HUSTLE ? HUSTLE.vipMult() : 1, earned = won ? Math.round(WIN_PAY * mult * vip * (G.kind === 'spades' ? 1.2 : 1) / 50) * 50 : LOSE_PAY; // a win pays well, a loss pays a little
    try { if (window.HUSTLE) HUSTLE.onGameEnd(NET.host && NET.table ? (NET.table.seats || []).filter((x, k) => x && !x.ai && k !== NET.seat).length : 0); } catch (e) {}
    S.stats.games++; if (won) S.stats.wins++; S.coins += earned; save(); try { if (window.PROFILE) PROFILE.rec(S.game || 'whist', won ? 'w' : 'l', won ? earned : 0); } catch (e) {}
    if (won) { sfx('win'); players.forEach(p => p.P && (p.hop = 1)); } else sfx('lose');
    if (NET.on) { if (NET.host) netCall('end').catch(() => {}); NET.on = false; }
    const i = await dialog('<h3>' + (won ? '🏆 You won!' : 'You lost this one') + '</h3><p>Final score: Us <b>' + G.scores[0] + '</b> · Them <b>' + G.scores[1] + '</b></p><p style="font-size:20px">' + coinHtml(earned, 1) + (won ? ' earned' : ' for playing') + '</p>', NET.code ? [['Home', 'btn ghost']] : [['Home', 'btn ghost'], ['Play again', 'btn green']]);
    if (NET.code) netLeave();
    if (run !== RUN) return;
    if (i === 1) startGame(); else goHome();
  }
  // phones: only ☰, − and + up top; the rest (music, stereo, chat, last trick) live in the ☰ menu
  const IS_PHONE = (() => { try { return matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600; } catch (e) { return false; } })(); if (IS_PHONE) document.body.classList.add('isPhone');
  const phoneTools = () => !IS_PHONE ? [] : [['gMusic', '🎵 Music'], ['gStereo', '🔊 Car stereo'], ['gTalk', '💬 Table chat'], ['gChat', '🂠 Last trick']].filter(([id]) => { const e = $(id); return e && e.style.display !== 'none' && !e.hidden; }).map(([id, t]) => [t, 'btn ghost', () => setTimeout(() => $(id).click(), 60)]);
  // 📐 sizes: buttons, writing, menus, your hand, the cards on the table, the dice
  const SIZES = [['zBtn', '🔘 Buttons & icons'], ['zText', '🔤 Writing'], ['zMenu', '🪟 Menus & shops'], ['zHand', '🃏 Cards in your hand'], ['zCard', '🂡 Cards on the table'], ['zDice', '🎲 Dice']];
  const sizeOf = k => { const v = S.set[k]; return v ? v / 100 : (IS_PHONE && (k === 'zMenu' || k === 'zText') ? 0.92 : 1); };
  function applySizes() { const r = document.documentElement.style; for (const [k] of SIZES) if (k !== 'zCard' && k !== 'zDice') r.setProperty('--' + k, sizeOf(k)); window.ZCARD = sizeOf('zCard'); window.ZDICE = sizeOf('zDice'); }
  applySizes();
  function sizesPanel(back) { dialog('<h3>📐 Sizes</h3><p class="sub">Slide to make things bigger or smaller. It changes right away.</p>' + SIZES.map(([k, n]) => '<div style="text-align:left;margin:8px 0"><div style="display:flex;justify-content:space-between;font-weight:800"><span>' + n + '</span><b id="zv_' + k + '">' + Math.round(sizeOf(k) * 100) + '%</b></div><input type="range" min="60" max="160" step="5" value="' + Math.round(sizeOf(k) * 100) + '" data-z="' + k + '" style="width:100%"></div>').join(''), [['↩️ Reset', 'btn ghost', () => { for (const [k] of SIZES) delete S.set[k]; save(); applySizes(); setTimeout(() => sizesPanel(back), 60); }], ['Done', 'btn', () => { if (back) setTimeout(back, 60); }]]);
    document.querySelectorAll('#dlgBox [data-z]').forEach(i => i.oninput = () => { S.set[i.dataset.z] = +i.value; $('zv_' + i.dataset.z).textContent = i.value + '%'; applySizes(); clearTimeout(sizesPanel.t); sizesPanel.t = setTimeout(save, 400); }); }
  window.SIZES_PANEL = sizesPanel;
  if ($('gBack')) $('gBack').onclick = async () => { sfx('click'); const i = await dialog('<h3>Are you sure you want to leave?</h3><p>' + (NET.on ? 'You’ll leave the table.' : 'This game ends.') + '</p>', [['Leave', 'btn red'], ['Keep playing', 'btn green']]); if (i === 0) { RUN++; dock(''); $('hand').innerHTML = ''; if (NET.code) netLeave(); goHome(); } };
  $('gMenu').onclick = () => { sfx('click'); dialog('<h3>Paused</h3>', [['Resume', 'btn']].concat(phoneTools()).concat([['📐 Sizes', 'btn ghost', () => setTimeout(() => sizesPanel(), 60)], ['Settings', 'btn ghost', () => openSettings(true)], ['How to play', 'btn ghost', () => setTimeout(showRules, 50)], [NET.on ? 'Leave table' : 'Quit game', 'btn red', () => { RUN++; dock(''); $('hand').innerHTML = ''; if (NET.code) netLeave(); goHome(); }]])); };
  $('gChat').onclick = () => {
    sfx('click'); if (!G || !G.lastTrick) { toast('No books played yet.'); return; }
    const t = G.lastTrick; dialog('<h3>Last book</h3><div style="display:flex;gap:8px;justify-content:center">' + t.cards.map(x => '<div style="text-align:center"><img src="' + DECKS.cardURL(S.deck, x.c) + '" style="width:64px;border-radius:6px;' + (x.p === t.winner ? 'box-shadow:0 0 0 3px #f2c14e' : '') + '"><div class="sub">' + esc(x.p === 0 ? 'You' : names[x.p]) + '</div></div>').join('') + '</div>', [['OK', 'btn']]);
  };
  if ($('gTalk')) $('gTalk').onclick = () => { sfx('click'); chatOpen(); };
  for (const id of ['gMusic', 'hMusic']) if ($(id)) $(id).onclick = () => { sfx('click'); musicMenu(); };
  let RUNV = window.UPDATES ? UPDATES[0][0] : ''; fetch('wv.txt', { cache: 'no-store' }).then(r => r.text()).then(t => { const v = parseInt(t, 10); if (v) { RUNV = v; if (window.HUSTLE) HUSTLE.paint(); } }).catch(() => {});
  function updatesMenu() { const U = window.UPDATES || []; dialog('<h3>📝 Updates</h3><p class="sub">You’re on update <b>' + RUNV + '</b>.</p><div style="max-height:min(56vh,calc(100vh - 210px));overflow:auto;text-align:left">' + U.map(([v, t, L]) => '<div style="margin:6px 0 12px"><b style="color:#ffe08a">Update ' + v + (v === +RUNV ? ' (this one)' : '') + ' · ' + esc(t) + '</b><ul style="margin:4px 0 0 18px;padding:0;font-size:14px;line-height:1.45">' + L.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '</div>', [['⬆️ Check for updates', 'btn green', () => checkNow()], ['Close', 'btn ghost']]); }
  if (window.SWITCHES) SWITCHES.attach({ inGame: () => mode === 'game', online: () => !!NET.on, sfx, send: txt => { if (!NET.on) return; netCall('chat', { text: FX + txt, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); } });
  if (window.DEV) DEV.attach({ pid: () => myPid(), friendRequest: (pid, name) => friendRequest(pid, name), counts: () => ONLINE, unlockAll: k => unlockAll(k), code: () => NET.on && !NET.watch ? NET.code : '', name: () => S.set.name || 'The owner', gameName: () => { try { return gameLabel()[0]; } catch (e) { return S.game || ''; } }, myPid: () => myPid(), join: c => { closeDialog(); if (NET.code) netLeave(); netJoin(c); },
    kickNow: t => { try { if (NET.code) netLeave(); } catch (e) {} goHome(); setTimeout(() => dialog('<h3>🚫 Kicked out</h3><p>' + esc(t) + '</p>'), 400); },
    toWatch: () => { const c = NET.code; if (NET.on && !NET.watch && c) { netLeave(); setTimeout(() => netWatch(c), 800); } },
    isOwner: () => isOwner(), tok: () => (S.acct && S.acct.tok) || '', fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, table: () => NET.table, mySeat: () => NET.seat, online: () => !!NET.on, inGame: () => mode === 'game', game: () => S.game,
    send: txt => { if (!NET.on) return; netCall('chat', { text: FX + txt, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); }, bubble: (seat, t, ms) => bubble(lc(seat), esc(t), ms), sfx, toast, state: () => S, save: () => save(), addCoins: n => { S.coins = Math.max(0, S.coins + n); save(); paintCoins(); }, paintCoins: () => paintCoins(), catalog: () => fullCatalog(), price: (c, v) => price(c, v), owned: (c, v) => owned(c, v) });
  // the bootleg man in 3D: walks across the back of the room, behind you, stops a minute, walks off. Tap him to shop.
  const BOOT = { g: null, t: 0, onTap: null };
  function bootleg3d(onTap) { if (!W3 || !scene || mode !== 'home' || BOOT.g) return false; const zFront = FRONTON;
    const L = ANIME.fixLook(Object.assign(ANIME.randomLook(), { g: 'boy', hair: 'undercut', outfit: 'leather~plain', color: 9, color2: 0, hat: 'h3_0', glasses: 'none', earrings: 'none' }));
    let P; try { P = W3.buildPlayer(L); } catch (e) { return false; } if (P.parts && P.parts.legs) P.parts.legs.forEach(l2 => { l2[0].rot = [0, 0, 0]; l2[1].rot = [0, 0, 0]; }); const k0 = zFront ? 0.55 : 1.22; P.pos = [0, (P.standY || 2.62) / 1.22 * k0, 0]; P.scl = [k0, k0, k0]; // out front everybody is door-sized
    const back = window.HOUSE3D && HOUSE3D.size(S.room) ? -(HOUSE3D.size(S.room).d) + 0.6 : -8.2, z = Math.min(-8.2, Math.max(back + 0.8, -12));
    const g = W3.group([-9, 0, zFront ? -1.4 : z], [0, Math.PI / 2, 0]); g.kids.push(P); const bk = k0 / 1.22, bag = W3.node(W3.m('box', G3.box(1, 1, 1)), W3.mat('#23262d', { toon: 2 }), [0.55 * bk, 1.4 * bk, 0], [0, 0, 0], [0.4 * bk, 0.5 * bk, 0.25 * bk]); g.kids.push(bag);
    scene.kids.push(g); BOOT.g = g; BOOT.t = 0; BOOT.scene = scene; BOOT.onTap = onTap;
    let b = $('bootTalk'); if (!b) { b = document.createElement('div'); b.id = 'bootTalk'; b.style.cssText = 'position:fixed;z-index:12;transform:translate(-50%,-100%);background:#fff;color:#111;font:800 12px system-ui;border-radius:12px;padding:4px 8px;white-space:nowrap;cursor:pointer'; b.textContent = 'Psst… deals! Tap me'; b.onclick = () => { if (BOOT.onTap) { sfx('click'); BOOT.onTap(); BOOT.t = Math.max(BOOT.t, 16); } }; document.body.appendChild(b); }
    return true; }
  function bootFrame(dt) { const g = BOOT.g, b = $('bootTalk'); if (!g) { if (b) b.remove(); return; }
    if (BOOT.scene !== scene || mode !== 'home') { BOOT.g = null; if (b) b.remove(); return; }
    BOOT.t += dt; const t = BOOT.t, x = t < 6 ? -7 + t * 1.67 : t < 16 ? 3.0 : 3.0 + (t - 16) * 1.8; g.pos[0] = x; g.rot = [0, t >= 6 && t < 16 ? 0 : Math.PI / 2, 0];
    if (x > 12) { const k = scene.kids.indexOf(g); if (k >= 0) scene.kids.splice(k, 1); BOOT.g = null; if (b) b.remove(); return; }
    if (b && R) { const q = R.project([x, 3.75, g.pos[2]]); b.style.left = q[0] + 'px'; b.style.top = Math.max(78, q[1]) + 'px'; b.style.display = $('dlg').classList.contains('on') || HPAGE !== 0 ? 'none' : ''; } }
  if (window.HUSTLE) HUSTLE.attach({ bootleg3d, copsHere: () => { if (!window.HOOD) return ''; const out = !!(['street', 'curb', 'lot'].includes((PLACES.byId(HOOD.roomFor(S, mode)) || {}).hood)); if (mode === 'game' && out) { HOOD.copsNow(); return 'outside'; } return 'inside'; }, isOwner: () => isOwner(), version: () => RUNV, updates: () => updatesMenu(), state: () => S, save: () => save(), addCoins: n => { S.coins = Math.max(0, S.coins + n); save(); paintCoins(); }, sfx, toast, dialog, close: () => closeDialog(), owned: (c, v) => owned(c, v), price: (c, v) => price(c, v), costHtml: (p, sm) => costHtml(p, sm),
    buy: (c, v, l, d) => buy(c, v, l, d), buyAt: (c, v, l, p, d) => buyAt(c, v, l, p, d), inGame: () => mode === 'game', mode: () => mode, net: () => ({ on: !!NET.on, seat: NET.seat }), send: txt => { if (!NET.on) return; netCall('chat', { text: FX + txt, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); },
    local: g => lc(g), seatXY: l => seatXY(l), outside: () => !!(window.HOOD && ['street', 'curb', 'lot'].includes((PLACES.byId(HOOD.roomFor(S, 'game')) || {}).hood)), catalog: () => fullCatalog(), rebuild: () => { rebuildScene(); }, paintCoins: () => paintCoins(),
    freePart: () => { if (!window.CARS) return ''; const cats = CARS.ORDER.slice(1, 15), c = cats[Math.floor(Math.random() * cats.length)], L = CARS.G[c].list.filter(x => x[2] > 0 && x[2] < 5000 && !owned(c, x[0])); if (!L.length) return ''; const it = L[Math.floor(Math.random() * L.length)]; S.own[c + ':' + it[0]] = 1; save(); return it[1]; } });
  function gameNameOf(id) { if (id === 'whist') return '🂡 Bid Whist'; if (id === 'spades') return '♠ Spades'; const g = TG() && TG().GAMES.find(x => x.id === id); return g ? g.icon + ' ' + g.name : String(id); }
  if (window.TERMS) TERMS.attach({ state: () => S, save: () => save(), sfx, toast, dialog, pid: () => myPid(), google: () => googleStart(), call: async (op, p) => { const body = JSON.stringify(Object.assign({ op }, p || {})), f = (() => { try { return fastSrv(); } catch (e) { return ''; } })(); if (f) { try { const r = await fetch(f, { method: 'POST', body }); return await r.json(); } catch (e) {} } const r = await fetch(NET_URL, { method: 'POST', body }); return r.json(); }, // passwords go in the body, never in the address
    signedIn: (acct, data) => { S.acct = acct; save(); paintAcct(); paintCoins(); if (data) { applyCloud(data); S.cloudAt = data.at || Date.now(); save(); paintCoins(); } else cloudSave(false); setTimeout(nameFix, 1500); } });
  if (window.LB) LB.attach({ state: () => S, save: () => save(), sfx, dialog, toast, pid: () => myPid(), name: () => S.set.name || 'Player', tok: () => (S.acct && S.acct.tok) || '', isOwner: () => isOwner(), friendRequest: (p, n) => friendRequest(p, n), call: (op, p) => callHome(myPid(), op, p) });
  if (window.PROFILE) PROFILE.attach({ report: o => reportAsk(o), muteSet, isMuted, isBlocked, state: () => S, save: () => save(), pid: () => myPid(), name: () => S.set.name || 'You', lookJson: () => myLookJson(), isFriend: pid => !!(S.friends || []).find(f => f.pid === pid && !f.pending), gameName: gameNameOf,
    friendRequest: (pid, name) => friendRequest(pid, name).then(() => { try { paintNetPlates(); } catch (e) {} }), dialog, toast, camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; }, inGame: () => mode === 'game',
    fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '', enterProfile: () => { const from = mode; if (from === 'game') return false; endTry(false); closeDialog(); mode = 'profile'; show('hangScr'); rebuildScene(); return true; }, back: () => goHome() });
  if ($('hProfile')) $('hProfile').onclick = () => { sfx('click'); PROFILE.open(); };
  // the crew store: what you can sell (anything you own that you're not using right now), taking it away when it sells, handing over what you bought
  const storeKit = { sellables: () => giftCatalog().filter(c => c[0] !== 'felt' || true).map(([cat, nm, L]) => [cat, nm, L.filter(([v]) => { const key = cat === 'felt' ? v.replace(/^c/, '#') : v; return !!S.own[cat + ':' + key] && !(S.look && String(S.look[cat]) === String(key)) && !(cat === 'room' && S.room === key) && !(cat === 'deck' && String(S.deck) === String(key)) && !(cat === 'felt' && S.felt === key); })]).filter(c => c[2].length),
    take: (cat, v) => { const key = cat === 'felt' ? v.replace(/^c/, '#') : v; delete S.own[cat + ':' + key]; save(); cloudSave(false); }, give: r => applyReward(r), coins: () => S.coins || 0, spend: n => { S.coins = Math.max(0, (S.coins || 0) - n); save(); paintCoins(); cloudSave(false); }, isOwner: () => isOwner() };
  if (window.ISLAND) ISLAND.attach({ fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '', pid: () => myPid(), name: () => S.set.name || 'Player', toast, sfx, state: () => S, dialog, save: () => save(), paintCoins: () => paintCoins(), isOwner: () => isOwner(), goHome: () => goHome(), friends: () => (S.friends || []).filter(f => !f.pending) });
  if (window.HOODBLK) HOODBLK.attach({ kit: storeKit, mode: () => mode, save: () => save(), fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '', pid: () => myPid(), name: () => S.set.name || 'Player', toast, sfx, state: () => S, dialog, homePage: n => homePage(n), profile: (pid, name) => { if (window.PROFILE) PROFILE.mini({ pid, name, look: {} }); } });
  if (window.CREW) CREW.attach({ fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '', pid: () => myPid(), name: () => S.set.name || 'Player', toast, sfx, state: () => S, save: () => save(), isMuted, clean, dialog, isOwner: () => isOwner(), addCoins: n => { S.coins = Math.max(0, (S.coins || 0) + n); save(); paintCoins(); } });
  if (window.JAIL) JAIL.attach({ state: () => S, save: () => save(), paintCoins: () => paintCoins(), addCoins: n => { S.coins = Math.max(0, (S.coins || 0) + n); save(); paintCoins(); }, dialog, toast, sfx, isOwner: () => isOwner(), goHome: () => goHome(), fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, pid: () => myPid(), name: () => S.set.name || 'Player' });
  if (window.POOL) POOL.attach({ state: () => S, save: () => save(), paintCoins: () => paintCoins(), dialog, toast, sfx, isOwner: () => isOwner() });
  if (window.BOWL) BOWL.attach({ state: () => S, save: () => save(), paintCoins: () => paintCoins(), dialog, toast, sfx, isOwner: () => isOwner() });
  if (window.HGOLF) HGOLF.attach({ state: () => S, save: () => save(), paintCoins: () => paintCoins(), dialog, toast, sfx, isOwner: () => isOwner() });
  if (window.ARCADE) ARCADE.attach({ state: () => S, save: () => save(), paintCoins: () => paintCoins(), dialog, toast, sfx, isOwner: () => isOwner() });
  if (window.CAST) CAST.attach({ toast, dialog, sfxStream, fast: () => fastSrv(), hd: on => { if (!R) return; if (on) { R._ratio0 = R._ratio0 || R.ratio; R.ratio = Math.max(R._ratio0, Math.min(3, 1920 / Math.max(320, R.canvas.clientWidth))); } else if (R._ratio0) { R.ratio = R._ratio0; R._ratio0 = 0; } } }); // sharp 1080p picture on the TV while casting
  if ($('hCast')) $('hCast').onclick = () => { sfx('click'); CAST.open(); };
  if (window.STRIP) STRIP.attach({ state: () => S, toast, pid: () => myPid(), name: () => S.set.name || 'Player', lookJson: () => myLookJson(), carPack: () => window.CARS ? CARS.pack(S.car) : {}, fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, R: () => R, coinHtml: (n, s2) => coinHtml(n, s2), owned: (c, v) => owned(c, v), buy: (c, v, l, done) => buy(c, v, l, done), wear: (c, v) => { if (/^c_/.test(c)) { S.car = S.car || {}; S.car[c] = v; } else S.look[c] = v; save(); try { cloudSave(false); } catch (e) {} },
    camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; }, enter: () => { endTry(false); closeDialog(); mode = 'strip'; show('hangScr'); rebuildScene(); }, rebuild: () => { if (mode === 'strip') rebuildScene(); }, back: () => goHome() });
  if ($('hStrip')) $('hStrip').onclick = () => { sfx('click'); NEED(() => STRIP.open()); };
  if (window.BLOCK) BLOCK.attach({ state: () => S, toast, pid: () => myPid(), R: () => R, camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; }, enter: () => { endTry(false); closeDialog(); mode = 'block'; show('hangScr'); rebuildScene(); }, rebuild: () => { if (mode === 'block') rebuildScene(); }, back: () => goHome() });
  if ($('hCrew')) $('hCrew').onclick = () => NEED(() => CREW.open());
  /* levels & skills, and the three cities you ride the bus to (crews fight over who runs each one) */
  const srvCall = async (op, p) => { const u = (() => { try { return fastSrv(); } catch (e) { return ''; } })() || NET_URL; const r = await fetch(u, { method: 'POST', body: JSON.stringify(Object.assign({ op, tok: (S.acct && S.acct.tok) || '', pid: myPid(), name: S.set.name || 'Player' }, p || {})) }); return r.json(); };
  if (window.LVL) LVL.attach({ state: () => S, save: () => save(), toast, sfx, dialog, pid: () => myPid(), call: srvCall });
  window.TABLE = () => ({ mode, names: names.slice(), hood: S.set.hood !== false, me: S.set.name || 'You', dialog, toast, sfx, state: () => S, save: () => save() }); // for the cops who walk up
  if (window.CITY) CITY.attach({ openEditor: k => openEditor(k), state: () => S, toast, sfx, dialog, call: srvCall, look: () => S.look, R: () => R, camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; }, enter: () => { endTry(false); closeDialog(); mode = 'city'; show('hangScr'); rebuildScene(); }, rebuild: () => { if (mode === 'city') rebuildScene(); }, back: () => goHome(), crew: () => NEED(() => CREW.open()), save: () => save(), paintCoins: () => paintCoins(), isOwner: () => isOwner(), owned: (c, v) => owned(c, v), addCoins: n => { S.coins = (S.coins || 0) + n; save(); paintCoins(); }, hustle: () => window.HUSTLE && HUSTLE.state ? HUSTLE.state() : null, cloud: () => { try { cloudSave(false); } catch (e) {} }, bagShop: () => { try { if (window.PAY) PAY.bagShop(); } catch (e) {} }, playHigh: () => playHigh() });
  if ($('hBus')) $('hBus').onclick = () => { sfx('click'); NEED(() => CITY.busStop()); };
  if (window.THEATER) THEATER.attach({ sfx, report: o => reportAsk(o), muteSet, isMuted, clean, pid: () => myPid(), name: () => S.set.name || 'Player', lookJson: () => myLookJson(), carPack: () => window.CARS ? CARS.pack(S.car) : {}, fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, isOwner: () => isOwner(), tok: () => (S.acct && S.acct.tok) || '',
    state: () => S, save: () => save(), paintCoins: () => paintCoins(), bagHtml: (n, s2) => bagHtml(n, s2), buyBags: () => { try { if (window.PAY) PAY.bagShop(); } catch (e) {} },
    toast, dialog, closeDialog: () => closeDialog(), goHome: () => goHome(), friendRequest: (pid, name) => friendRequest(pid, name), R: () => R, camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; },
    enter: () => { endTry(false); closeDialog(); mode = 'theater'; show('hangScr'); rebuildScene(); }, rebuild: () => { if (mode === 'theater') rebuildScene(); } });
  if (window.HANG) HANG.attach({ pid: () => myPid(), name: () => S.set.name || 'Player', lookJson: () => myLookJson(), petPack: () => window.PETS ? PETS.pack(S.pet) : {}, toast, dialog, goHome: () => goHome(), enterHang: () => { endTry(false); closeDialog(); mode = 'hang'; show('hangScr'); rebuildScene(); setCam('hang'); }, inHang: () => mode === 'hang', rebuild: () => { if (mode === 'hang') rebuildScene(); } });
  if (window.TOURS) TOURS.attach({ fast: () => { try { return fastSrv(); } catch (e) { return ''; } }, tok: () => (S.acct && S.acct.tok) || '', pid: () => myPid(), name: () => S.set.name || 'Player', owner: () => isOwner(), dialog, toast });
  if (window.WEED) WEED.attach({ state: () => S, save: () => save(), sfx, toast, dialog, close: () => closeDialog(), paintCoins: () => paintCoins(), cloud: () => { try { cloudSave(false); } catch (e) {} }, bagShop: () => { try { if (window.PAY) PAY.bagShop(); } catch (e) {} }, isOwner: () => isOwner(),
    inGame: () => mode === 'game', playing: () => mode === 'game' || mode === 'hang' || (mode === 'city' && !!(window.CITY && CITY._C && CITY._C.sub)), name: l => names[l], bubble: (l, t, ms) => { try { bubble(l, t, ms); } catch (e) {} }, net: () => !!NET.on, gl: l => NET.on ? gl(l) : l, lc: g => NET.on ? lc(g) : g,
    send: txt => { if (!NET.on) return; netCall('chat', { text: FX + txt, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); },
    say: text => { try { bubble(0, '💬 ' + esc(text), 3000); } catch (e) {} if (NET.on) netCall('chat', { text, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); else LOCAL_CHAT.push({ s: 0, name: 'You', text }); } });
  if (window.DJ) DJ.attach({ state: () => S, net: () => window.HANG && HANG.active() ? { on: true, code: 'H' + HANG.code(), seat: HANG.seat() } : ({ on: !!NET.on, code: NET.code, seat: NET.seat }), inGame: () => mode === 'game' || mode === 'hang', send: txt => { if (window.HANG && HANG.active()) { HANG.send(txt); return; } if (!NET.on) return; netCall('chat', { text: FX + txt, chatSince: NET.chatSeen }).then(j => netTake(j.table)).catch(() => {}); },
    toast, dialog, close: () => closeDialog(), garage: () => { goHome(); setTimeout(() => openEditor('garage'), 60); }, owned: (c, v) => owned(c, v), price: (c, v) => price(c, v), costHtml: (p, sm) => costHtml(p, sm), buy: (c, v, l, d) => buy(c, v, l, d) });
  for (const id of ['gStereo', 'hStereo']) if ($(id)) $(id).onclick = () => { sfx('click'); DJ.menu(); };
  // tap your coins to buy more
  for (const id of ['hCoins', 'eCoins']) if ($(id)) { $(id).style.cursor = 'pointer'; $(id).title = 'Get coins'; $(id).onclick = () => { sfx('click'); PAY.shop(); }; }
  // zoom: the + and − buttons, or pinch the table with two fingers
  if ($('gZoomIn')) $('gZoomIn').onclick = () => { sfx('click'); zoomBy(1); };
  if ($('gZoomOut')) $('gZoomOut').onclick = () => { sfx('click'); zoomBy(-1); };
  { let d0 = 0, z0 = 0; const gl = $('gl'), dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    gl.addEventListener('touchstart', e => { if (e.touches.length === 2 && mode === 'game') { d0 = dist(e.touches); z0 = S.set.zoom || 0; } }, { passive: true });
    gl.addEventListener('touchmove', e => { if (e.touches.length === 2 && d0 && mode === 'game') { const z = Math.max(0, Math.min(4, z0 + (dist(e.touches) - d0) / 60)); if (Math.abs(z - (S.set.zoom || 0)) > 0.05) { S.set.zoom = z; setCam('game'); } } }, { passive: true });
    gl.addEventListener('touchend', () => { if (d0) { d0 = 0; save(); } }, { passive: true }); }
  if ($('gMine')) $('gMine').onclick = async () => { sfx('click'); if (await netPush({ t: 'human', s: NET.seat })) { NET.ai.delete(NET.seat); paintNetPlates(); toast('You’re back in! You’ll play from your next turn.'); } };
  window.onBack = () => { // Android back button
    if ($('dlg').classList.contains('on')) { const x = $('dlgBox').querySelector('.dlgX'); if (x) x.click(); else closeDialog(); return true; }
    if ($('game').classList.contains('on')) { $('gMenu').onclick(); return true; }
    if (!$('home').classList.contains('on')) { goHome(); return true; }
    return false;
  };
  window.addEventListener('resize', () => { if (G && mode === 'game' && G.hands) paintHand(); });

  // ---------- start ----------
  // the full character model loads in the background; players switch over to it as soon as it is ready
  function upgradePlayers() { for (const pl of players) { if (!pl.P || pl.P.maya) continue; const seat = pl.seat, k = seat.kids.indexOf(pl.P), NP = W3.buildPlayer(pl.P.look); if (k >= 0) seat.kids[k] = NP; pl.P = NP; } }
  if (window.MAYA) setTimeout(() => MAYA.whenReady(() => { try { upgradePlayers(); } catch (e) { console.log('model', e); } try { if (mode !== 'game' && typeof rebuildScene === 'function') rebuildScene(); } catch (e) { console.log('model2', e); } }), 0); // the real people on every graphics setting (battery saver only lowers resolution)
  try { init3D(); } catch (e) { $('err3d').style.display = 'flex'; $('err3d').innerHTML = '<div><h2>3D isn’t available</h2><p class="sub">' + esc(e.message) + '</p></div>'; }
  setTimeout(() => { $('loading').style.display = 'none'; goHome(); paintHomeGame(); paintAcct(); }, 400);
  window.__BW = { _ask: p => askedToPlay(p), _askTo: (c, h) => askToPlay(c, h), _tab: t => { edTab = t; openEditor(edKind); }, _sc: () => scene, _scene: () => ({ n: scene && scene.kids.length, h3: !!(scene && scene.house3d), mode, YARD, FRONTON, HPAGE }), _online: n => { ONLINE.n = n; paintOnline(); }, headWorld: () => { const P = players.find(x => x.P); const h = P && P.P.parts && P.P.parts.head && P.P.parts.head.world; return h ? [h[12], h[13], h[14]] : null; }, openEditor: k => openEditor(k), carInfo: () => CARINFO, publicLobby: () => publicLobby(), quickJoin: () => quickJoin(), soloHosted: () => soloHosted(), price: (c, v) => price(c, v), fireGadget: (id, to, from) => fireGadget(id, to, from), bubble: (i, t, ms) => bubble(i, t, ms), trashLine: () => trashLine(), friendsTick, friendsList, startTableGame: () => startTableGame(), camTo: (pos, at, fov) => { camTarget = { pos, at, fov: fov * Math.PI / 180 }; }, S, startGame, goHome, openEditor, get G() { return G; }, tapCard, R: () => R, NET, netCreate, netJoin, friendsMenu };
})();
