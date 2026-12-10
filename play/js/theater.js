/* The hood theaters: two busted indoor movie houses and two drive-ins. Up to 100 people a room, text chat only (no mic, no camera).
   The owner puts a YouTube link (or a YouTube live stream) on the screen and everybody watches the same spot at the same time.
   At the drive-in everybody is in their own car, the way they built it, with their name on the driver window.
   Drag to look around, pinch to zoom, tap a car or a seat to see who it is and send them a friend request.
   The room runs through the fast server over one websocket per person, so it holds 100 people. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const SITE = 'https://allmodsakakrooklyn.github.io/traphousecasino/';
  const ROOMS = [
    ['in1', '🎬 The Rialto', 'inside', 'Old movie house on the avenue. Half the seats are busted, the floor’s sticky, the exit sign flickers.'],
    ['in2', '🎬 Uptown Twin', 'inside', 'Two-screen joint that’s down to one screen. Bring your own snacks.'],
    ['dr1', '🚗 Lot 41 Drive-In', 'drive', 'Big lot, bedsheet screen, crooked light poles. Pull up in your car.'],
    ['dr2', '🚗 Eastside Drive-In', 'drive', 'Behind the old plant. Chain-link, potholes and a snack shack that’s always out of everything.'],
    ['bb1', '💈 Uncle Rell’s Cuts', 'spot', 'The barbershop. Four chairs, one TV, everybody got an opinion.'],
    ['lm1', '🧺 Suds City 24-Hour Laundromat', 'spot', 'Half the machines eat quarters. Everybody posts up anyway.'],
    ['ck1', '🔥 Pine Street Court Cookout', 'spot', 'Grill going, music up, somebody always on the court.'],
    ['cb1', '🍾 Velvet Rope Gentlemen’s Club', 'spot', 'The big club. Lounge, bar, two stages, and the VIP upstairs. Club pass only.'],
    ['cv1', '💎 Velvet Rope VIP (upstairs)', 'spot', 'Upstairs past the rope: private pole, big screen, bottle service.'],
    ['cb2', '🪩 The Busted Pole', 'spot', 'Sticky floors, one working light, the DJ is somebody’s cousin. Free to walk in.'],
    ['cb3', '🍸 Lil Mike’s After Hours', 'spot', 'Basement spot that opens when everything else closes. Free to walk in.']];
  ROOMS.push(['ar1', '🕹️ Lil Ray’s Arcade', 'spot', 'Seven cabinets, sticky buttons, the change machine works sometimes.'],
    ['ph1', '🎱 Slim Jimmy’s Billiards', 'spot', 'Dive pool hall. Crooked cues, cheap beer, Slim Jimmy takes all bets.'], ['ph2', '🎱 The Velvet Cue Lounge', 'spot', 'Upscale tables, dim lights, Miss Velvet don’t miss much.'], ['ph3', '🎱 Old Man Pockets’ Pool Hall', 'spot', 'Been open since forever. Old Man Pockets has seen every trick.']);
  // the other cities (ride the bus): Eastside has the lanes, a theater and two hangouts; Southside has Hood Golf
  ROOMS.push(['in3', '🎬 Eastside Cinema', 'inside', 'One screen, cracked leather seats, the popcorn machine never turns off.'],
    ['bw1', '🎳 Strike City Lanes', 'spot', 'Eight lanes, neon over the pins, shoe rental smells like it. Big Earl takes bets.'],
    ['es1', '🍗 Big Mama’s Wing Spot', 'spot', 'Open all night. Lemon pepper wet, the TV always on the game, booths by the window.'],
    ['es2', '🌃 The Rooftop on 9th', 'spot', 'Up the back stairs: string lights, couches, the whole city lit up behind you.'],
    ['hg1', '⛳ Hood Golf', 'spot', 'Hitting bays over a lit-up field of targets. Hit ’em close for big points. Lil Birdie takes bets.'],
    ['mr1', '🍾 Make It Rain', 'spot', 'Uptown’s two-floor club. Big stage with three poles downstairs, the bar and the dance floor upstairs. Ballers only.'],
    ['ring1', '🥊 Knockout Gym', 'spot', 'A boxing ring and an MMA cage. Step in and handle it.'],
    ['arena1', '🏟️ Uptown Arena', 'spot', 'A hundred seats around the cage. Watch the fights, see who’s here.']);
  const CITY_ROOMS = { in3: 0, bw1: 0, es1: 0, es2: 0, hg1: 1, mr1: 3, ring1: 3, arena1: 3 }; // which bus city each one is in (CITY.CITIES index)
  const POOLS = { ph1: ['#2a1a10', '#22c55e', 'SLIM JIMMY’S BILLIARDS · CASH GAMES DAILY'], ph2: ['#1a0d20', '#a855f7', 'THE VELVET CUE LOUNGE · DRESS NICE'], ph3: ['#2a2418', '#f59e0b', 'OLD MAN POCKETS’ POOL HALL · EST. LONG AGO'] };
  const CLUBS = { cb1: 1, cv1: 1, cb2: 1, cb3: 1, mr1: 1 }, isClub = () => T.room && CLUBS[T.room[0]];
  const PASS_BAGS = 20, VIP_BAGS = 20; // about $20 of Suspicious Bags each, forever
  const DRINKS = [['🥃', 'Brown liquor on the rocks', 400], ['🍾', 'Bottle of bubbly', 1500], ['🍸', 'Pink Pussycat', 350], ['🍺', 'Cold forty', 120], ['🥤', 'Purple drank (no lean)', 200], ['💧', 'Water (the bartender judges you)', 20]];
  const T = { on: false, room: null, ws: null, me: 0, roster: new Map(), chat: [], lob: {}, nodes: [], picks: [], yaw: 0, pitch: 0.32, dist: 30, focus: [0, 1.5, 0], screen: null, frame: null, retry: 0, drivers: new Map() };
  const roomOf = id => ROOMS.find(r => r[0] === id) || (root.HOODBLK && root.HOODBLK.has(id) ? root.HOODBLK.room(id) : root.ISLAND && root.ISLAND.has(id) ? root.ISLAND.room(id) : null);
  const isDrive = () => T.room && T.room[2] === 'drive', isSpot = () => T.room && T.room[2] === 'spot';
  const BOUNDS = { in1: [19, 11.4, -13, 17.4], in2: [19, 11.4, -13, 17.4], bb1: [13.5, 7.6, -9, 9.5], lm1: [13.5, 7.6, -9, 9.5], cb1: [14, 8.4, -9.4, 10.5], cv1: [14, 8.4, -9.4, 10.5], cb2: [14, 8.4, -9.4, 10.5], cb3: [14, 8.4, -9.4, 10.5], ar1: [14, 7.6, -9.4, 9.5], ph1: [14, 7.6, -9.4, 9.5], ph2: [14, 7.6, -9.4, 9.5], ph3: [14, 7.6, -9.4, 9.5], in3: [19, 11.4, -13, 17.4], bw1: [14, 7.6, -9.4, 9.5], es1: [14, 7.6, -9.4, 9.5], es2: [14, 9, -9.4, 9.5], hg1: [14, 9, -9.4, 9.5], mr1: [19.4, 5.7, -13.4, 13.4], ring1: [19.4, 9, -13.4, 13.4], arena1: [24, 16, -24, 24] };
  const ytId = u => { u = String(u || '').trim(); const m = u.match(/(?:youtu\.be\/|v=|\/live\/|\/shorts\/|\/embed\/)([A-Za-z0-9_\-]{11})/) || u.match(/^([A-Za-z0-9_\-]{11})$/); return m ? m[1] : ''; };

  // ---------- picking a theater ----------
  async function menu() {
    if (root.DEV && root.DEV.banned && root.DEV.banned()) { A.toast(root.DEV.why(), 4000); return; }
    let counts = {}; try { const r = await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'thCount' }) }).then(r => r.json()); counts = r.rooms || {}; } catch (e) {}
    try { const j = await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'bcGet' }) }).then(r => r.json()); if (j.lob) T.lob = j.lob; } catch (e) {}
    const playing = T.lob.movie && T.lob.movie.yt ? '▶️ Now showing: <b>' + esc(T.lob.movie.title || 'something good') + '</b>' : '⬛ Nothing on the screen yet. Hang out and chat till it starts.';
    A.dialog('<h3>🎬 Movies</h3><p class="sub">No mics, no cameras, just the movie and the chat. Up to 100 people in each one. Tap anybody to see who they are and add them.</p><p>' + playing + '</p>',
      ROOMS.filter(r => (r[2] !== 'spot' || r[0] === 'bb1') && !(r[0] in CITY_ROOMS)).map(r => [r[1] + ' <small style="opacity:.8">· ' + (counts[r[0]] || 0) + '/100</small><br><small style="font-weight:600;opacity:.75">' + esc(r[3]) + '</small>', 'btn' + (r[2] === 'drive' ? ' green' : ''), () => setTimeout(() => enter(r[0]), 40)])
        .concat(A.isOwner() ? [['📺 Put something on the screen', 'btn purple', () => setTimeout(ownerScreen, 40)]] : []).concat([['Close', 'btn ghost']]));
  }
  async function poolMenu() { // every pool hall in one place
    if (root.DEV && root.DEV.banned && root.DEV.banned()) { A.toast(root.DEV.why(), 4000); return; }
    let counts = {}; try { const r = await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'thCount' }) }).then(r => r.json()); counts = r.rooms || {}; } catch (e) {}
    A.dialog('<h3>🎱 Pool halls</h3><p class="sub">Real 8-ball for coins. Each hall has its own crowd, its own shark and its own limits.</p>',
      ROOMS.filter(r => /^ph/.test(r[0])).map(r => [r[1] + ' <small style="opacity:.8">· ' + (counts[r[0]] || 0) + ' here</small><br><small style="font-weight:600;opacity:.75">' + esc(r[3]) + '</small>', 'btn', () => setTimeout(() => enter(r[0]), 40)]).concat([['Close', 'btn ghost']]));
  }
  function ownerScreen() {
    if (!A.isOwner()) return;
    const cur = T.lob.movie && T.lob.movie.yt ? 'Now showing: <b>' + esc(T.lob.movie.title || T.lob.movie.yt) + '</b>' : 'The screen is off.';
    A.dialog('<h3>📺 The theater screen</h3><p class="sub">' + cur + '</p><p class="sub">Paste a YouTube link (a video or a live stream). Every theater and drive-in plays it, everybody at the same spot.</p>' +
      '<input id="thUrl" placeholder="https://youtube.com/watch?v=…" style="font:inherit;width:100%;box-sizing:border-box;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff">' +
      '<input id="thTitle" maxlength="60" placeholder="What is it? (shows on the marquee)" style="font:inherit;width:100%;box-sizing:border-box;margin-top:6px;padding:9px 11px;border-radius:10px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff">',
      [['▶️ Play it', 'btn green', async () => { const id = ytId((document.getElementById('thUrl') || {}).value), title = ((document.getElementById('thTitle') || {}).value || '').trim(); if (!id) { A.toast('That doesn’t look like a YouTube link.'); return; } await setMovie(id, title); }],
       ['⏹️ Turn the screen off', 'btn', () => setMovie('', '')], ['Close', 'btn ghost']]);
  }
  async function setMovie(id, title) {
    try { const j = await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'lobSet', tok: A.tok(), movie: id, title }) }).then(r => r.json()); if (!j.ok) throw new Error(j.error); lob(j.lob); A.toast(id ? '📺 It’s on in every theater.' : '📺 Screen off.', 2500); }
    catch (e) { A.toast('Couldn’t change the screen: ' + esc(e.message)); }
  }

  // ---------- joining a room ----------
  // the door: the big club takes a forever pass; the VIP takes a forever pass or one bag for the night
  async function gate(id) { const S = A.state(), own = A.isOwner(), now = Date.now(); if (own) return true; const PASS_BAGS = root.GC ? root.GC('clubPass') : 20, VIP_BAGS = root.GC ? root.GC('vipForever') : 20, NIGHT = root.GC ? root.GC('vipNight') : 1;
    if (id === 'cb1' || id === 'cv1') { if (!S.clubPass) { const i = await A.dialog('<h3>🍾 Velvet Rope · Club pass</h3><p>Members only. One pass gets you in <b>forever</b>.</p><p>' + A.bagHtml(PASS_BAGS, 1) + ' · You have ' + A.bagHtml(S.bags || 0, 1) + '</p><p class="sub">18+ only. Drinks are play money. Dancers are part of the game.</p>', [['Get the pass', 'btn green'], ['Get bags', 'btn'], ['‹ Back', 'btn ghost']]);
        if (i === 1) { A.buyBags(); return false; } if (i !== 0) return false; if ((S.bags || 0) < PASS_BAGS) { A.toast('You need ' + PASS_BAGS + ' Suspicious Bags for the club pass.', 3000); return false; } S.bags -= PASS_BAGS; S.clubPass = now; A.save(); A.paintCoins(); A.toast('🍾 You’re a member. Forever.', 3000); } }
    if (id === 'cv1') { if (S.vipPass || (S.vipUntil || 0) > now) return true; const i = await A.dialog('<h3>💎 VIP upstairs</h3><p>The rope only drops for VIPs.</p><p>• <b>Tonight</b> (12 hours): ' + A.bagHtml(1, 1) + '<br>• <b>Forever</b>: ' + A.bagHtml(VIP_BAGS, 1) + '</p><p class="sub">You have ' + A.bagHtml(S.bags || 0, 1) + '</p>', [['Tonight · ' + NIGHT + ' bag' + (NIGHT === 1 ? '' : 's'), 'btn green'], ['Forever · ' + VIP_BAGS + ' bags', 'btn purple'], ['‹ Back', 'btn ghost']]);
      if (i === 0) { if ((S.bags || 0) < NIGHT) { A.toast('You need ' + NIGHT + ' Suspicious Bag' + (NIGHT === 1 ? '' : 's') + '.', 2500); return false; } S.bags -= NIGHT; S.vipUntil = now + 12 * 3600e3; }
      else if (i === 1) { if ((S.bags || 0) < VIP_BAGS) { A.toast('You need ' + VIP_BAGS + ' Suspicious Bags for the forever VIP pass.', 3000); return false; } S.bags -= VIP_BAGS; S.vipPass = now; }
      else return false; A.save(); A.paintCoins(); A.toast('💎 The rope drops. Welcome upstairs.', 2500); }
    return true; }
  async function enter(id) {
    if (CLUBS[id] && !(await gate(id))) return;
    const r = roomOf(id); if (!r || !(A.fast() || T.testFast)) { A.toast('Movies need the internet.'); return; }
    if (r[2] === 'spot' && root.HOODBLK) root.HOODBLK.rolled(id, r[1]); // the leader's crew follows
    leave(true); T.on = true; T.room = r; T.roster = new Map(); T.chat = []; T.me = 0; T.retry = 0; T.drivers = new Map();
    T.yaw = 0; T.pitch = isDrive() ? 0.3 : id === 'hg1' ? 0.16 : isSpot() ? 0.38 : 0.2; T.dist = isDrive() ? 46 : id === 'hg1' ? 30 : isSpot() ? (id === 'ck1' ? 22 : 15) : 19; T.focus = homeFocus(); T.fit = false; T.clean = false; T.chatOpen = false; if (id === 'arena1') { T.dist = 20; T.pitch = 0.3; T.focus = [0, 2.5, 0]; }
    A.enter(); buildUI(); connect();
  }
  function connect() {
    if (!T.on) return; const u = (A.fast() || T.testFast).replace(/^http/, 'ws') + '?room=' + T.room[0];
    let ws; try { ws = (window.__bwWS && !T.testFast) ? window.__bwWS(T.room[0]) : new WebSocket(u); } catch (e) { A.toast('Couldn’t get in.'); return; } T.ws = ws;
    ws.onopen = () => { T.retry = 0; ws.send(JSON.stringify({ t: 'join', pid: A.pid(), name: A.name(), car: JSON.stringify(A.carPack()), look: A.lookJson() })); };
    ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(m); };
    ws.onclose = () => { if (T.ws !== ws || !T.on) return; T.ws = null; if (++T.retry > 6) { A.toast('Lost the connection to the theater.'); return; } setTimeout(connect, 1500 * T.retry); };
    clearInterval(T.ping); T.ping = setInterval(() => { try { if (T.ws && T.ws.readyState === 1) T.ws.send('{"t":"ping"}'); } catch (e) {} }, 50000);
  }
  function onMsg(m) {
    if (m.t === 'hi') { T.me = m.you; T.roster = new Map((m.roster || []).map(p => [p.i, p])); T.chat = m.chat || []; if (m.lob) lob(m.lob); A.rebuild(); paintChat(); paintInfo(); }
    if (m.t === 'add') { T.roster.set(m.p.i, m.p); A.rebuild(); paintInfo(); }
    if (m.t === 'del') { T.roster.delete(m.i); A.rebuild(); paintInfo(); }
    if (m.t === 'chat') { T.chat.push(m.c); if (T.chat.length > 40) T.chat.shift(); paintChat(); }
    if (m.t === 'lob') lob(m.lob);
    if ((m.t === 'pos' || m.t === 'act') && root.WALK) root.WALK.onMsg(m);
    if (m.t === 'sig' && root.PROX) root.PROX.onSig(m);
    if (root.FIGHTS && (m.t === 'hi' || m.t === 'fight' || m.t === 'paid' || m.t === 'fightErr')) root.FIGHTS.onMsg(m);
    if (m.t === 'look') { const p = T.roster.get(m.i); if (p) { p.look = m.look; A.rebuild(); } }
  }
  // the bar: order a drink with coins; everybody in the room sees you got it
  async function drinks() { const pct = (root.GC ? root.GC('drinkPct') : 100) / 100, DRINKS2 = DRINKS.map(d => [d[0], d[1], Math.round(d[2] * pct)]); const S = A.state(), i = await A.dialog('<h3>🍹 The bar</h3><p class="sub">The bartender nods at you. What you drinking?</p>', DRINKS2.map(d => [d[0] + ' ' + d[1] + ' · 🪙' + d[2].toLocaleString(), 'btn']).concat([['‹ Back', 'btn ghost']]));
    const d = DRINKS2[i]; if (!d) return; if (!A.isOwner()) { if ((S.coins || 0) < d[2]) { A.toast('You need 🪙' + d[2].toLocaleString() + '.'); return; } S.coins -= d[2]; A.save(); A.paintCoins(); }
    const bar = T.bars ? T.bars.slice().sort((a, b) => Math.abs(a[1] - 2 - (root.WALK._W.me.y || 0)) - Math.abs(b[1] - 2 - (root.WALK._W.me.y || 0)))[0] : T.bar; if (root.WALK && root.WALK.walkable() && bar) root.WALK.serve(bar, d[0] + ' ' + d[1]); else A.toast(d[0] + ' ' + d[1] + '. Cheers.', 2500); try { if (T.ws && T.ws.readyState === 1) T.ws.send(JSON.stringify({ t: 'say', text: d[0] + ' got a ' + d[1] })); } catch (e) {} }
  function homeFocus() { return isDrive() ? [0, 2, 10] : T.room[0] === 'hg1' ? [0, 2, -25] : isSpot() ? (T.room[0] === 'ck1' ? [0, 2, 5] : [0, 2.2, -1]) : [0, 3.5, -5]; }
  function leave(quiet) { if (root.WALK) root.WALK.reset(); if (root.PROX) root.PROX.stop();
    const was = T.on; T.on = false; clearInterval(T.ping); if (T.ws) { const w = T.ws; T.ws = null; try { w.close(); } catch (e) {} }
    try { if (root.OUTSIDE) root.OUTSIDE.off(A.R()); } catch (e) {}
    const ui = document.getElementById('thUI'); if (ui) ui.remove(); killScreen(); fullOff(); T.nodes = []; T.picks = []; try { const R = A.R(); if (R) { delete R.cam.far; delete R.cam.near; } } catch (e) {}
    const city = T.room && CITY_ROOMS[T.room[0]];
    const hood = T.room && root.HOODBLK && root.HOODBLK.has(T.room[0]);
    if (was && !quiet && hood) { A.goHome(); setTimeout(() => root.HOODBLK.backHome(), 60); return; }
    if (was && !quiet) { A.goHome(); if (city !== undefined && root.CITY) setTimeout(() => root.CITY.open(city), 60); } // back out onto that city's block
  }
  // the owner changed what's on: everybody's screen follows
  function lob(L) { if (!L || typeof L !== 'object') return; const old = T.lob.movie && T.lob.movie.yt + T.lob.movie.at, now2 = L.movie && L.movie.yt + L.movie.at; T.lob = L; if (T.on && old !== now2) { killScreen(); paintInfo(); } }

  // ---------- the 3D rooms ----------
  function build(W3) {
    const m = W3.m, G = root.G3, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const WK = root.WALK && root.WALK.walkable(); if (WK) root.WALK._W.boxes = [];
    const add = (mesh, mat, p, r, s) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); scene.kids.push(n); return n; }, bx = (mat, p, s, r) => { if (WK) root.WALK.solid(p, s, r); return add(m('box', G.box(1, 1, 1)), mat, p, r, s); }, cy = (mat, p, s, r) => { if (WK && s) root.WALK.solid(p, [s[0] * 2, s[1], s[2] * 2], r); return add(m('cylC16', (() => { const g = G.cylinder(1, 1, 1, 16); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, r, s); };
    const rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(T.room[0].charCodeAt(2) * 7919 + 13);
    T.nodes = []; T.picks = []; T.arena = false; T.floors = null; T.block = null; T.fightZone = null; T.hood = false; T.edge = null; T.extraPicks = null; T.trees = null; T.dyn = null; T.homeCurb = null; T.isl = false;
    T.scr = isDrive() ? SCREEN_DRIVE : isSpot() ? (T.room[0] === 'bb1' ? SCREEN_BB : T.room[0] === 'cv1' ? SCREEN_VIP : null) : SCREEN_IN; T.dancers = []; T.vipAt = null; T.bar = null; T.stage = null; T.screen = null;
    if (isDrive()) driveIn(W3, scene, m, G, toon, add, bx, cy, rnd); else if (isSpot()) spot(W3, scene, m, G, toon, add, bx, cy, rnd); else cinema(W3, scene, m, G, toon, add, bx, cy, rnd);
    if (root.OUTSIDE) { if (T.hood || T.isl || ['ck1', 'es2', 'hg1'].includes(T.room[0])) try { root.OUTSIDE.build(W3, scene, { trees: T.trees || null, ground: T.hood ? [260, 1, 120] : null, warm: !!T.isl }); } catch (e) { console.log('world', e); } else root.OUTSIDE.off(A.R()); } // outdoors: your time of day, the season, the weather
    W3.scene = scene; T.scene = scene; T.W3 = W3; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  // name on the driver's window (or over a seat): a little plate with their name
  function namePlate(W3, name, mine) {
    const key = 'thName_' + (mine ? '!' : '') + name;
    return W3.canvasTex(key, 256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = mine ? 'rgba(255,204,51,.92)' : 'rgba(0,0,0,.72)'; x.fillRect(0, 0, w, h); x.font = '800 38px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = mine ? '#1a1000' : '#ffe08a'; x.fillText(String(name).slice(0, 14), w / 2, h / 2 + 2); });
  }
  const SCREEN_DRIVE = { c: [0, 11, -34], w: 34, h: 15 }, SCREEN_VIP = { c: [2, 4.6, -9.7], w: 9.5, h: 5.3 }, SCREEN_IN = { c: [0, 6.2, -14.5], w: 19, h: 8.6 }, SCREEN_BB = { c: [0, 5.6, -9.6], w: 4.2, h: 2.4 };
  function driveIn(W3, scene, m, G, toon, add, bx, cy, rnd) {
    const asphalt = W3.canvasTex('thAsphalt', 512, 512, (x, w, h) => { x.fillStyle = '#3a3b3e'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '0,0,0' : '255,255,255') + ',' + Math.random() * 0.07 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      x.strokeStyle = 'rgba(15,15,15,.6)'; x.lineWidth = 2; for (let i = 0; i < 26; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (Math.random() - 0.5) * 50; py += (Math.random() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); }
      for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(10,10,10,.45)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 14 + Math.random() * 22, 8 + Math.random() * 14, Math.random() * 3, 0, 7); x.fill(); } });
    add(m('thPlane', G.plane(140, 140)), W3.mat([1, 1, 1], { tex: asphalt, spec: 0.1, shin: 10 }), [0, 0, 0]);
    // the screen: a tall frame on rusty legs, the sheet a little dirty; the movie shows over it
    const S = SCREEN_DRIVE, rust = toon('#6b3a1e', { spec: 0.2 }), steel = toon('#3d4148', { spec: 0.6 });
    T.screen = bx(toon('#4b4f56', { spec: 0.2 }), [S.c[0], S.c[1], S.c[2] - 0.4], [S.w + 1.6, S.h + 1.6, 0.6]); // the movie sits on top of this
    for (const sx of [-1, -0.33, 0.33, 1]) bx(rust, [sx * S.w * 0.45, (S.c[1] - S.h / 2) / 2, S.c[2] - 0.6], [0.5, S.c[1] - S.h / 2, 0.5], [0, 0, sx * 0.02]);
    bx(rust, [0, S.c[1] - S.h / 2 - 0.8, S.c[2] - 0.6], [S.w * 0.95, 0.3, 0.3]);
    // the marquee sign by the gate with busted letters
    const sign = W3.canvasTex('thSign_' + T.room[0], 512, 192, (x, w, h) => { x.fillStyle = '#1a1206'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffcc33'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.font = '900 52px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#ffe08a';
      const t = T.room[1].replace(/^\S+\s/, '').toUpperCase(); x.fillText(t, w / 2, 76); x.font = '800 30px Impact, sans-serif'; x.fillStyle = '#ff5a3c'; x.fillText('NO REFUNDS · NO FIGHTING', w / 2, 140); });
    const sg = W3.group([-30, 0, 26], [0, 0.5, 0]); sg.kids.push(W3.node(m('box', G.box(1, 1, 1)), steel, [0, 3, 0], [0, 0, 0], [0.4, 6, 0.4])); sg.kids.push(W3.node(m('box', G.box(1, 1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true }), [0, 7, 0.25], [0, 0, 0], [8, 3, 0.2])); scene.kids.push(sg);
    // chain-link fence (a box of mesh), light poles (some out), the snack shack
    const fence = W3.mat('#8a9099', { alpha: 0.35, blend: true, spec: 0.4 });
    for (const [x, z, w, d] of [[0, 44, 120, 0.1], [-60, 5, 0.1, 80], [60, 5, 0.1, 80]]) bx(fence, [x, 1.6, z], [w, 3.2, d]);
    for (let i = 0; i < 6; i++) { const x = (i < 3 ? -1 : 1) * (52 + (i % 3) * 0), z = -20 + (i % 3) * 22, out = rnd() < 0.35; bx(steel, [x, 5, z], [0.3, 10, 0.3]); bx(steel, [x, 10, z - 0.6], [0.3, 0.3, 1.4]); bx(W3.mat(out ? '#2a2a2a' : '#fff2c0', { unlit: true }), [x, 9.85, z - 1.2], [0.9, 0.12, 0.6]); }
    const shack = W3.group([42, 0, 30], [0, -0.4, 0]), sk = (mt, p, s) => shack.kids.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, [0, 0, 0], s));
    sk(toon('#7a6a52'), [0, 1.8, 0], [8, 3.6, 5]); sk(toon('#3b2e22'), [0, 3.75, 0], [8.6, 0.3, 5.6]); sk(W3.mat('#ffe08a', { unlit: true }), [0, 2.1, 2.52], [4, 1.1, 0.05]); sk(toon('#c81e1e'), [0, 3.1, 2.55], [5, 0.6, 0.1]); scene.kids.push(shack);
    // trash: cups, a shopping cart, tires, a sofa somebody dumped
    for (let i = 0; i < 40; i++) { const x = (rnd() - 0.5) * 100, z = (rnd() - 0.2) * 60; if (Math.abs(z - 8) < 22 && Math.abs(x) < 42) continue; const k = rnd();
      if (k < 0.5) cy(toon(['#e11d48', '#f8fafc', '#facc15'][i % 3]), [x, 0.15, z], [0.12, 0.3, 0.12], [1.57 * (rnd() < 0.5 ? 1 : 0), rnd() * 3, 0]); else if (k < 0.75) add(m('thTire', G.torus(1, 0.35, 14, 6)), toon('#141414'), [x, 0.3, z], [1.57, 0, 0], [0.7, 0.7, 0.7]); else bx(toon('#e5e7eb', { alpha: 0.9 }), [x, 0.03, z], [0.5, 0.02, 0.4], [0, rnd() * 3, 0]); }
    bx(toon('#4a2a1e'), [-48, 0.6, 34], [4, 1.2, 1.6], [0, 0.3, 0]); bx(toon('#4a2a1e'), [-48, 1.3, 34.6], [4, 1.2, 0.4], [0, 0.3, 0]);
    // the cars: 5 rows of 20, everybody in their own whip, facing the screen
    const people = [...T.roster.values()].sort((a, b) => a.i - b.i);
    people.forEach((p, k) => {
      const row = Math.floor(k / 20), col = k % 20, x = (col - 9.5) * 4.4 * (1 + row * 0.02), z = -4 + row * 9.5, ry = Math.PI / 2 + Math.atan2(x, z - S.c[2]) * -0.0;
      let cfg = null; try { cfg = root.CARS.unpack(JSON.parse(p.car)); } catch (e) {} let car; try { car = root.CARS.build(W3, cfg || root.CARS.DEFAULT); } catch (e) { return; }
      const turn = Math.atan2(x - S.c[0], z - S.c[2]); // aim the nose at the screen
      const g = W3.group([x, 0, z], [0, (T.carRy !== undefined ? T.carRy : -Math.PI / 2) - turn * 0.25 + Math.PI * 0.25 * 0, 0]); g.kids.push(car); scene.kids.push(g);
      // the name on the driver window (driver side is the car's left)
      const L = car.L || 4, Wd = car.W || 1.8, mine = p.i === T.me;
      const wn = car.win || { x: 0, l: L * 0.4, y: 1.9, h: 0.6 }, py = wn.open ? wn.y + 0.5 : wn.y, ph = Math.min(0.42, (wn.h || 0.6) * 0.62), pw = Math.min(wn.l * 0.62, ph * 4);
      if (!wn.open) { const sk = toon('#16161a', { outline: 0 }); car.kids.push(W3.node(m('sph', G.sphere(10)), sk, [wn.x + wn.l * 0.1, wn.y + 0.05, -Wd * 0.22], [0, 0, 0], [0.24, 0.28, 0.24])); car.kids.push(W3.node(m('box', G.box(1, 1, 1)), sk, [wn.x + wn.l * 0.05, wn.y - 0.3, -Wd * 0.22], [0, 0, 0], [0.4, 0.4, 0.6])); } // somebody's in there
      for (const sd of [-1, 1]) car.kids.push(W3.node(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: namePlate(W3, p.name, mine), unlit: true, twoSide: true }), [wn.x + wn.l * 0.12, py, sd * (Wd * 0.46 + 0.07)], [sd * Math.PI / 2, 0, 0], [pw * sd, 1, ph * sd]));
      T.nodes.push({ p, g, car, anchor: [x, 1.6, z] }); T.picks.push({ p, at: [x, 1.4, z], r: 1 });
    });
  }
  function cinema(W3, scene, m, G, toon, add, bx, cy, rnd) {
    const carpet = W3.canvasTex('thCarpet', 256, 256, (x, w, h) => { x.fillStyle = '#4a1020'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,200,80,.12)'; x.lineWidth = 3; for (let i = 0; i < 12; i++) { x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 10 + Math.random() * 20, 0, 7); x.stroke(); }
      for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.15 + Math.random() * 0.3) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 16, 3 + Math.random() * 9, Math.random() * 3, 0, 7); x.fill(); } });
    add(m('thFloor', G.plane(44, 44)), W3.mat([1, 1, 1], { tex: carpet, spec: 0.05 }), [0, 0, 0]);
    const wallT = W3.canvasTex('thWall', 512, 256, (x, w, h) => { x.fillStyle = '#5b2a2a'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < w; i += 32) x.fillRect(i, 0, 3, h);
      for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(210,190,150,' + (0.2 + Math.random() * 0.3) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 30, 6 + Math.random() * 20, 0, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(70,50,20,.35)'; x.beginPath(); x.ellipse(w * 0.7, 30, 60, 90, 0, 0, 7); x.fill(); x.font = '900 34px Impact, sans-serif'; x.fillStyle = 'rgba(40,220,120,.55)'; x.fillText('EASTSIDE 4 LIFE', 30, h - 40); });
    const wall = W3.mat([1, 1, 1], { tex: wallT, spec: 0.05 });
    bx(wall, [-20, 6, 0], [0.4, 12, 40]); bx(wall, [20, 6, 0], [0.4, 12, 40]); bx(wall, [0, 6, 18], [40, 12, 0.4]); bx(toon('#1a0d0d'), [0, 6, -16], [40, 12, 0.4]); bx(toon('#141014'), [0, 12, 0], [40, 0.4, 40]);
    // the screen with its stage and a torn curtain
    const S = SCREEN_IN; T.screen = bx(toon('#2a2a2e', { spec: 0.2 }), [S.c[0], S.c[1], S.c[2] - 0.2], [S.w + 1.2, S.h + 1.2, 0.2]);
    bx(toon('#3a2016'), [0, 0.6, -13.4], [26, 1.2, 3]); for (const sx of [-1, 1]) bx(toon('#7a0f1e', { spec: 0.2 }), [sx * 11.4, 6, -13.8], [2.4, 11, 0.4], [0, 0, sx * 0.04]); bx(toon('#7a0f1e', { spec: 0.2 }), [9.4, 9.6, -13.7], [1.4, 3, 0.3], [0, 0, 0.5]);
    // the exit sign (flickers), a water bucket under a leak, popcorn everywhere
    T.exit = bx(W3.mat('#ff3030', { unlit: true }), [16, 9, 17.7], [2.2, 0.8, 0.1]); cy(toon('#6b7280', { spec: 0.8 }), [-15, 0.4, 9], [0.5, 0.8, 0.5]);
    for (let i = 0; i < 160; i++) add(m('sph', G.sphere(5)), toon('#fff3c4'), [(rnd() - 0.5) * 34, 0.05, (rnd() - 0.6) * 28], [0, 0, 0], [0.07, 0.05, 0.07]);
    // 10 rows of 10 seats going up toward the back; a few are busted (no back, or tipped over)
    const seatM = toon('#7a1020', { spec: 0.15 }), seatD = toon('#3b0a12'), metal = toon('#2a2d33', { spec: 0.6 });
    const people = [...T.roster.values()].sort((a, b) => a.i - b.i), bySeat = new Map(); people.forEach((p, k) => bySeat.set(k, p));
    let showFull = 0; const meIdx = people.findIndex(p => p.i === T.me);
    for (let row = 0; row < 10; row++) { const z = -6 + row * 2.2, y = row * 0.45; bx(toon('#2a1616'), [0, y / 2, z + 0.7], [34, y, 2.2]);
      for (let c = 0; c < 10; c++) { const x = (c - 4.5) * 2.1 + (c >= 5 ? 1.6 : -1.6), k = row * 10 + c, busted = rnd() < 0.12, p = bySeat.get(k);
        const g = W3.group([x, y, z], [0, Math.PI, 0]); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), seatM, [0, 0.55, 0], [0, 0, 0], [1.5, 0.3, 1.3])); if (!busted || p) g.kids.push(W3.node(m('box', G.box(1, 1, 1)), seatM, [0, 1.25, -0.6], [busted ? -0.4 : -0.1, 0, 0], [1.5, 1.4, 0.25]));
        g.kids.push(W3.node(m('box', G.box(1, 1, 1)), metal, [0, 0.2, 0], [0, 0, 0], [0.2, 0.4, 0.8])); if (busted && !p) g.kids.push(W3.node(m('box', G.box(1, 1, 1)), seatD, [0.3, 0.75, 0.1], [0, 0.4, 0.3], [0.8, 0.12, 0.6]));
        scene.kids.push(g);
        if (p) { const near = Math.abs(k - Math.max(0, meIdx)) < 12 || p.i === T.me; let body;
          if (near && showFull < 18) { showFull++; let look = null; try { look = JSON.parse(p.look); } catch (e) {} try { body = W3.buildPlayer(look); body.scl = [0.62, 0.62, 0.62]; body.pos = [0, 0.18, -0.05]; g.kids.push(body); } catch (e) {} }
          if (!body) { const sk = toon('#2a2320', { outline: 0.006 }); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, 1.95, -0.1], [0, 0, 0], [0.26, 0.3, 0.26])); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, 1.25, -0.2], [0, 0, 0], [0.5, 0.55, 0.3])); }
          g.kids.push(W3.node(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: namePlate(W3, p.name, p.i === T.me), unlit: true, twoSide: true }), [0, 2.7, 0], [Math.PI / 2, 0, 0], [-1.6, 1, 0.4]));
          T.picks.push({ p, at: [x, y + 1.6, z], r: 0.8 }); }
      } }
  }

  // ---------- the hood hangout spots: the barbershop, the laundromat, the cookout ----------
  // ---------- the clubs: the corner of a club (two walls), a bar with a bartender, poles with dancers, a lounge, and in the big one the VIP stairs behind the rope ----------
  function dancer(W3, scene, at, ph, col) { try { const look = Object.assign({}, root.ANIME.randomLook(() => ((ph * 7919 + 13) % 997) / 997), { g: 'girl', outfit: 'pole', color: col, hat: 'none', glasses: 'none', face: 'none', face2: 'none' }); const P = W3.buildPlayer(look); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0];
      const spin = W3.group([at[0], at[1], at[2]], [0, ph, 0]), off = W3.group([0, 0, 0.62], [0, Math.PI, 0]); off.kids.push(P); spin.kids.push(off); scene.kids.push(spin); T.dancers.push({ P, spin, ph, mv: ['wine', 'shimmy', 'wine', 'bounce'][ph % 4] }); } catch (e) {} }
  function npc(W3, scene, look, at, ry) { try { const P = W3.buildPlayer(Object.assign({ anime: 1 }, root.ANIME.DEFAULT, look)); if (P.parts && P.parts.legs) P.parts.legs.forEach(l => { l[0].rot = [0, 0, 0]; l[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0]; const g = W3.group(at, [0, ry, 0]); g.kids.push(P); g.kids.push(W3.blob(1.5, 1.5, 0.5)); scene.kids.push(g); return P; } catch (e) { return null; } }
  // ---------- the pool halls: tables under hanging lamps, cue racks, a little bar ----------
  function poolRoom(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT) { const id = T.room[0], P = POOLS[id]; T.tables = [];
    // one pool table: rails, felt, legs, pockets, a few balls; ry turns it sideways; lamp = 'shade' | 'bulb' | 'tube' | 'chand'
    const table = (x, z, ry, felt, wood, lamp, lampCol) => { const g = W3.group([x, 0, z], [0, ry, 0]), k = (mt, p2, s2, msh) => g.kids.push(W3.node(msh || m('box', G.box(1, 1, 1)), mt, p2, [0, 0, 0], s2));
      k(toon(wood, { spec: 1 }), [0, 1.6, 0], [8.2, 0.5, 4.6]); k(toon(felt, { spec: 0.1 }), [0, 1.88, 0], [7.4, 0.06, 3.8]);
      for (const [lx, lz] of [[-3.6, -1.9], [3.6, -1.9], [-3.6, 1.9], [3.6, 1.9]]) k(toon(wood), [lx, 0.7, lz], [0.45, 1.4, 0.45]);
      for (const [px, pz] of [[-3.7, -1.9], [0, -2.0], [3.7, -1.9], [-3.7, 1.9], [0, 2.0], [3.7, 1.9]]) k(toon('#050505'), [px, 1.92, pz], [0.22, 0.04, 0.22], m('cyl', G.cylinder(1, 1, 1, 12)));
      for (let b2 = 0; b2 < 7; b2++) k(toon(['#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#111'][b2], { spec: 2 }), [1.4 + (b2 % 3) * 0.3, 2.04, -0.4 + Math.floor(b2 / 3) * 0.32], [0.13, 0.13, 0.13], m('sph', G.sphere(8)));
      k(toon('#f8fafc', { spec: 2 }), [-2, 2.04, 0], [0.13, 0.13, 0.13], m('sph', G.sphere(8))); k(toon('#c8a165'), [-1.2, 2.05, 0.9], [3.2, 0.05, 0.05]); // cue ball and a cue left on the felt
      scene.kids.push(g);
      if (lamp === 'shade') { cy(toon('#111'), [x, 6.6, z], [0.03, 2.6, 0.03]); bx(W3.mat(lampCol, { spec: 1 }), [x, 5.2, z], [4.6, 0.5, 1.2], [0, ry, 0]); bx(W3.mat('#fff2c0', { unlit: true }), [x, 4.93, z], [4.2, 0.04, 0.9], [0, ry, 0]); }
      if (lamp === 'bulb') for (const d of [-1.6, 1.6]) { const dx = Math.cos(ry) * d, dz = -Math.sin(ry) * d; cy(toon('#111'), [x + dx, 6.4, z + dz], [0.02, 3.2, 0.02]); add(m('sph', G.sphere(10)), W3.mat('#ffe7a0', { unlit: true }), [x + dx, 4.7, z + dz], [0, 0, 0], [0.28, 0.34, 0.28]); }
      if (lamp === 'tube') { bx(toon('#9ca3af'), [x, 7.6, z], [5.4, 0.12, 0.8], [0, ry, 0]); bx(W3.mat('#eef6ff', { unlit: true }), [x, 7.52, z], [5.0, 0.08, 0.5], [0, ry, 0]); }
      if (lamp === 'chand') for (let i = 0; i < 3; i++) { const d = -2.2 + i * 2.2, dx = Math.cos(ry) * d, dz = -Math.sin(ry) * d; cy(toon('#c9a227', { spec: 2 }), [x + dx, 7.9, z + dz], [0.02, 0.3, 0.02]); add(m('sph', G.sphere(12)), W3.mat('#fff4d0', { unlit: true }), [x + dx, 7.55, z + dz], [0, 0, 0], [0.3, 0.3, 0.3]); cy(toon('#c9a227', { spec: 2.4 }), [x + dx, 7.78, z + dz], [0.28, 0.1, 0.28]); }
      add(m('cone', G.cylinder(0.6, 2.6, 1, 12)), W3.mat(lampCol || '#fff2c0', { alpha: 0.06, blend: true, unlit: true }), [x, 3.4, z], [0, ry, 0], [1, 3, 1]);
      T.tables.push([x, 2, z]); const sx = Math.cos(ry) * 4.8, sz = -Math.sin(ry) * 4.8; spots.push([x - sx, 0, z - sz, ry + Math.PI / 2, 'stand']); spots.push([x + sx, 0, z + sz, ry - Math.PI / 2, 'stand']); };
    const stool = (x, z, top) => { cy(toon('#2a2a2e', { spec: 1 }), [x, 0.9, z], [0.08, 1.8, 0.08]); cy(toon(top, { spec: 0.6 }), [x, 1.85, z], [0.5, 0.18, 0.5]); };
    const walls = (key, base, sign, col, h) => { const wm = W3.mat([1, 1, 1], { tex: wallT(key, base, sign, col), spec: 0.05 }); bx(wm, [0, h / 2, -10], [30, h, 0.3]); bx(wm, [-15, h / 2, 0], [0.3, h, 22]); bx(wm, [15, h / 2, 0], [0.3, h, 22]); bx(toon('#0a0a0d'), [0, h, 0], [30, 0.3, 22]); };
    const floor = (key, fn, spec) => add(m('phFloorP' + key, G.plane(30, 22)), W3.mat([1, 1, 1], { tex: W3.canvasTex(key, 256, 256, fn), spec }), [0, 0, 0]);
    if (id === 'ph1') { // SLIM JIMMY'S: a dive. Wood planks, brick, three tables in a crooked line, the bar on the right wall, a dartboard, a jukebox, bare bulbs
      floor('phF1', (x, w, h) => { x.fillStyle = '#4a3220'; x.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.15 + Math.random() * 0.2) + ')'; x.fillRect(0, i * 16, w, 2); x.fillRect(Math.random() * w, i * 16, 2, 16); } for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 4 + Math.random() * 8, 0, 0, 7); x.fill(); } }, 0.2);
      walls('phWall1', '#6a3a2c', P[2], '#22c55e', 8);
      table(-7.5, -2.5, 0, '#166534', '#5a2e14', 'bulb'); table(3.5, -2.5, 0, '#14532d', '#4a2410', 'bulb');
      bx(toon('#3a2010', { spec: 0.6 }), [12.6, 1.3, 1], [2.2, 2.6, 14]); bx(toon('#1a0f08', { spec: 1.2 }), [12.2, 2.62, 1], [3, 0.14, 14.4]); // the long bar
      bx(toon('#2a1a10'), [14.6, 3.6, 1], [0.4, 4, 13]); for (let i = 0; i < 16; i++) cy(W3.mat(['#16a34a', '#92400e', '#f8fafc', '#b45309'][i % 4], { alpha: 0.85, blend: true }), [14.3, 3 + Math.floor(i / 8) * 1.4, -5 + (i % 8) * 1.6], [0.15, 0.7, 0.15]);
      for (let i = 0; i < 5; i++) stool(10.6, -4.5 + i * 2.6, '#7f1d1d'); for (let i = 0; i < 3; i++) cy(toon('#c0c0c0', { spec: 2 }), [12.2, 3.0, -3 + i * 0.7], [0.06, 0.6, 0.06]); // stools, beer taps
      npc(W3, scene, { g: 'boy', outfit: 'tee', color: 3 }, [13.4, 0, 2], -Math.PI / 2); // Slim Jimmy behind the bar
      cy(toon('#111'), [-14.8, 4.6, 6], [0.9, 0.08, 0.9], [0, 0, Math.PI / 2]); cy(toon('#e11d48'), [-14.75, 4.6, 6], [0.6, 0.06, 0.6], [0, 0, Math.PI / 2]); cy(toon('#facc15'), [-14.7, 4.6, 6], [0.15, 0.05, 0.15], [0, 0, Math.PI / 2]); // dartboard
      bx(toon('#5a1a8a', { spec: 1 }), [9, 1.6, -9.2], [2, 3.2, 1.2]); bx(W3.mat('#fde047', { unlit: true }), [9, 2.4, -8.58], [1.4, 0.9, 0.04]); bx(W3.mat('#22d3ee', { unlit: true }), [9, 3.4, -8.58], [1.6, 0.2, 0.04]); // jukebox
      for (let r = 0; r < 6; r++) cy(toon('#d6b37a'), [-14.6, 3.2, -8 + r * 0.32], [0.04, 3.6, 0.04]); // cue rack, back corner
      bx(W3.mat('#e11d48', { unlit: true }), [-4, 6.4, -9.8], [5, 0.9, 0.06]); bx(W3.mat('#22c55e', { unlit: true }), [4, 6.4, -9.8], [4, 0.9, 0.06]); // neon beer signs
      for (let i = 0; i < 4; i++) spots.push([10.4, 0, -4.5 + i * 2.6, -Math.PI / 2, 'stand']); }
    else if (id === 'ph2') { // THE VELVET CUE: upscale. Marble floor, two tables lined up down the middle under chandeliers, velvet booths on both walls, a lit back bar
      floor('phF2', (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#e8e2d6' : '#1a1a1e'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(160,140,100,.5)'; x.lineWidth = 2; for (let i = 0; i < 30; i++) { x.beginPath(); x.moveTo(Math.random() * w, Math.random() * h); x.bezierCurveTo(Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h, Math.random() * w, Math.random() * h); x.stroke(); } }, 1.6);
      walls('phWall2', '#2a0f2e', P[2], '#ffcc33', 8);
      add(m('runner', G.plane(5, 20)), toon('#7f1d1d'), [0, 0.01, 0]); // red carpet runner down the middle
      for (const tx of [-5.2, 5.2]) table(tx, 0.5, Math.PI / 2, '#5b1a6b', '#141414', 'chand');
      for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const z = -6 + i * 6, x = sx * 12.6; bx(toon('#6b1a3a', { spec: 0.4 }), [x, 0.8, z], [2.6, 1.6, 4.4]); bx(toon('#6b1a3a', { spec: 0.4 }), [x + sx * 1.1, 2.2, z], [0.5, 2.6, 4.4]); bx(toon('#141414', { spec: 2 }), [x - sx * 2.4, 1.2, z], [1.4, 0.12, 2.2]); cy(toon('#c9a227', { spec: 2 }), [x - sx * 2.4, 0.6, z], [0.1, 1.2, 0.1]); spots.push([x, 1.62, z, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 'sit']); }
      bx(toon('#141414', { spec: 2.2 }), [0, 1.3, -8.6], [9, 2.6, 1.4]); bx(toon('#c9a227', { spec: 2.4 }), [0, 2.64, -8.6], [9.2, 0.1, 1.6]); // back bar with a gold top
      for (let i = 0; i < 3; i++) { bx(W3.mat('#ffcc33', { unlit: true }), [0, 3.6 + i * 1.3, -9.8], [10, 0.06, 0.4]); for (let k = 0; k < 10; k++) cy(W3.mat(['#f59e0b', '#a855f7', '#e5e7eb', '#16a34a'][(k + i) % 4], { alpha: 0.85, blend: true }), [-4.5 + k, 4 + i * 1.3, -9.7], [0.16, 0.7, 0.16]); }
      npc(W3, scene, { g: 'girl', outfit: 'leather', color: 6 }, [0, 0, -9.5], 0); // Miss Velvet at the bar
      for (const sx of [-1, 1]) { cy(toon('#c9a227', { spec: 2 }), [sx * 4, 0.5, -8.8], [0.5, 1, 0.5]); add(m('sph', G.sphere(10)), toon('#166534'), [sx * 4, 1.6, -8.8], [0, 0, 0], [0.9, 1.2, 0.9]); } // plants
      for (let i = 0; i < 4; i++) spots.push([-3 + i * 2, 0, -7, 0, 'stand']); }
    else { // OLD MAN POCKETS': old-school. Checker linoleum, wood paneling, one big table under a fluorescent tube, two coin-op tables turned sideways, a counter with a register and an old TV, folding chairs
      floor('phF3', (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#c9b78a' : '#7a2e1e'; x.fillRect(i * 32, j * 32, 32, 32); } for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.18 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 10, 2); } }, 0.5);
      const pan = W3.canvasTex('phWall3', 512, 256, (x, w, h) => { x.fillStyle = '#6b4423'; x.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 24) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(i, 0, 2, h); } x.fillStyle = '#3a2412'; x.fillRect(0, h * 0.62, w, 6); x.font = '900 26px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#f59e0b'; x.fillText(P[2], w / 2, 46); });
      const wm = W3.mat([1, 1, 1], { tex: pan, spec: 0.1 }); bx(wm, [0, 4, -10], [30, 8, 0.3]); bx(wm, [-15, 4, 0], [0.3, 8, 22]); bx(wm, [15, 4, 0], [0.3, 8, 22]); bx(toon('#e5e1d6'), [0, 8, 0], [30, 0.3, 22]);
      table(0, -2, 0, '#1e3a8a', '#3a2010', 'tube'); table(-10, 2.5, Math.PI / 2, '#b91c1c', '#2a2a2e', 'tube'); table(10, 2.5, Math.PI / 2, '#b91c1c', '#2a2a2e', 'tube');
      for (const tx of [-10, 10]) { bx(toon('#9ca3af', { spec: 1.4 }), [tx, 1.3, 2.5 - 4.15], [0.9, 0.6, 0.1]); } // coin slots on the bar tables
      bx(toon('#2a1a10', { spec: 0.6 }), [-9, 1.3, -8.4], [8, 2.6, 1.6]); bx(toon('#d6d3d1', { spec: 1 }), [-9, 2.64, -8.4], [8.2, 0.1, 1.8]); bx(toon('#1f2937', { spec: 1 }), [-11, 3.1, -8.4], [1.2, 0.8, 0.9]); bx(W3.mat('#22c55e', { unlit: true }), [-11, 3.25, -7.94], [0.8, 0.3, 0.02]); // counter + register
      bx(toon('#3a3a3a', { spec: 0.8 }), [-6.5, 3.4, -8.6], [1.8, 1.4, 1.3]); bx(W3.mat('#64748b', { unlit: true }), [-6.5, 3.4, -7.94], [1.4, 1.0, 0.02]); // the old TV
      npc(W3, scene, { g: 'boy', outfit: 'track', color: 8 }, [-9, 0, -9.4], 0); // Old Man Pockets himself
      bx(toon('#1f2a1f'), [8, 4.2, -9.8], [5, 3, 0.06]); bx(W3.mat('#e5e7eb', { unlit: true }), [8, 5.3, -9.75], [3.6, 0.12, 0.02]); for (let i = 0; i < 4; i++) bx(W3.mat('#e5e7eb', { unlit: true }), [7.4 + (i % 2) * 0.6, 4.6 - i * 0.4, -9.75], [2.2 - (i % 2) * 0.8, 0.08, 0.02]); // chalkboard of who owes who
      for (let i = 0; i < 6; i++) { const z = -6 + i * 2.4; bx(toon('#9ca3af', { spec: 1.2 }), [14, 1.1, z], [1, 0.1, 1]); bx(toon('#9ca3af', { spec: 1.2 }), [14.45, 1.8, z], [0.1, 1.4, 1]); spots.push([14, 1.2, z, -Math.PI / 2, 'sit']); } // folding chairs
      for (let r = 0; r < 8; r++) cy(toon('#d6b37a'), [5 + r * 0.34, 3.2, -9.7], [0.04, 3.6, 0.04]); // cue rack
      for (let i = 0; i < 3; i++) spots.push([-2 + i * 2, 0, 7, Math.PI, 'stand']); }
  }
  // ---------- the arcade: a row of cabinets, each one shows its game; tap a game up top to play it ----------
  function arcadeRoom(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT) {
    const carpet = W3.canvasTex('arCarpet', 256, 256, (x, w, h) => { x.fillStyle = '#120a2a'; x.fillRect(0, 0, w, h); const c = ['#ff2e9a', '#22d3ee', '#fde047', '#a855f7']; for (let i = 0; i < 90; i++) { x.strokeStyle = c[i % 4]; x.lineWidth = 3; x.beginPath(); const px = Math.random() * w, py = Math.random() * h; x.arc(px, py, 4 + Math.random() * 8, 0, Math.random() * 5); x.stroke(); } });
    add(m('arFloor', G.plane(30, 22)), W3.mat([1, 1, 1], { tex: carpet, spec: 0.1 }), [0, 0, 0]); const wm = W3.mat([1, 1, 1], { tex: wallT('arWall', '#1b1030', 'LIL RAY’S ARCADE · NO REFUNDS · NO FIGHTING (EXCEPT ON THE MACHINES)', '#fde047'), spec: 0.05 });
    bx(wm, [0, 4, -10], [30, 8, 0.3]); bx(wm, [-15, 4, 0], [0.3, 8, 22]); bx(wm, [15, 4, 0], [0.3, 8, 22]); bx(toon('#0a0a0d'), [0, 8, 0], [30, 0.3, 22]);
    const games = root.ARCADE ? root.ARCADE.GAMES : []; T.cabs = [];
    games.forEach((g, i) => { const onBack = i < 5, x = onBack ? -10 + i * 5 : -14, z = onBack ? -8.6 : -2 + (i - 5) * 5, ry = onBack ? 0 : Math.PI / 2, grp = W3.group([x, 0, z], [0, ry, 0]), k = (mt, p, sz, r) => grp.kids.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, r || [0, 0, 0], sz));
      k(toon('#151021', { spec: 0.6 }), [0, 2.2, 0], [2.4, 4.4, 1.8]); k(toon(g.col, { spec: 1 }), [-1.21, 2.2, 0], [0.04, 4.4, 1.8]); k(toon(g.col, { spec: 1 }), [1.21, 2.2, 0], [0.04, 4.4, 1.8]);
      const scr = W3.canvasTex('arScr_' + g.id, 256, 160, (x2, w, h) => { const gr = x2.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05020a'); gr.addColorStop(1, g.col); x2.fillStyle = gr; x2.fillRect(0, 0, w, h); x2.font = '64px system-ui'; x2.textAlign = 'center'; x2.fillText(g.icon, w / 2, 86); x2.font = '900 26px Impact, sans-serif'; x2.fillStyle = '#fff'; x2.fillText(g.name.toUpperCase(), w / 2, 136); });
      k(W3.mat([1, 1, 1], { tex: scr, unlit: true }), [0, 3.0, 0.92], [1.9, 1.3, 0.04]); k(W3.mat(g.col, { unlit: true }), [0, 4.2, 0.92], [2.2, 0.4, 0.06]);
      k(toon('#222'), [0, 1.9, 1.15], [2.2, 0.15, 0.7], [-0.3, 0, 0]); grp.kids.push(W3.node(m('sph', G.sphere(8)), toon('#ef4444', { spec: 2 }), [-0.5, 2.2, 1.2], [0, 0, 0], [0.12, 0.12, 0.12])); grp.kids.push(W3.node(m('sph', G.sphere(8)), toon('#3b82f6', { spec: 2 }), [0.5, 2.2, 1.2], [0, 0, 0], [0.12, 0.12, 0.12]));
      scene.kids.push(grp); T.cabs.push({ g, at: onBack ? [x, 2.5, z + 3] : [x + 3, 2.5, z] }); spots.push(onBack ? [x, 0, z + 2.2, Math.PI, 'stand'] : [x + 2.2, 0, z, -Math.PI / 2, 'stand']); });
    // change machine, prize counter, neon
    bx(toon('#e5e7eb', { spec: 1.4 }), [13.6, 2, -6], [1.4, 4, 1.8]); bx(W3.mat('#22c55e', { unlit: true }), [12.88, 2.6, -6], [0.05, 0.6, 1]);
    bx(toon('#1f2937'), [10, 1.1, 6], [8, 2.2, 1.4]); for (let i = 0; i < 8; i++) add(m('sph', G.sphere(8)), toon(['#ff2e9a', '#fde047', '#22d3ee', '#22c55e'][i % 4]), [6.8 + i * 0.9, 2.6, 6], [0, 0, 0], [0.35, 0.35, 0.35]);
    bx(W3.mat('#ff2e9a', { unlit: true }), [0, 7.7, -9.8], [29, 0.12, 0.06]); bx(W3.mat('#22d3ee', { unlit: true }), [-14.8, 7.7, 0], [0.06, 0.12, 21]);
    for (let i = 0; i < 6; i++) spots.push([-4 + i * 2, 0, 3 + (i % 2), Math.PI, 'stand']);
  }
  function club(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT) {
    const id = T.room[0], vip = id === 'cv1', big = id === 'cb1', busted = id === 'cb2' || id === 'cb3';
    const pal = { cb1: ['#2a0f2e', '#ff2e9a', '#7c3aed', 'VELVET ROPE'], cv1: ['#1a0d20', '#ffcc33', '#ff2e9a', 'VIP · VELVET ROPE'], cb2: ['#2a2420', '#ff5a3c', '#3b82f6', 'THE BUSTED POLE'], cb3: ['#101820', '#22d3ee', '#a855f7', 'LIL MIKE’S AFTER HOURS'] }[id];
    const floor = W3.canvasTex('clFloor' + id, 256, 256, (x, w, h) => { x.fillStyle = '#0d0a10'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#17121c' : '#0b080e'; x.fillRect(i * 32, j * 32, 32, 32); } x.strokeStyle = pal[1] + '55'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, h); x.stroke(); }
      if (busted) { x.strokeStyle = 'rgba(0,0,0,.8)'; for (let i = 0; i < 18; i++) { x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (Math.random() - 0.5) * 40; py += (Math.random() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); } } });
    add(m('clFloorP', G.plane(30, 22)), W3.mat([1, 1, 1], { tex: floor, spec: 1.4, shin: 90 }), [0, 0, 0]);
    const wm = W3.mat([1, 1, 1], { tex: wallT('clWall' + id, pal[0], '', pal[1]), spec: 0.05 }); bx(wm, [0, 4.5, -10], [30, 9, 0.3]); bx(wm, [-15, 4.5, 0], [0.3, 9, 22]); bx(toon('#0a0a0d'), [0, 9, 0], [30, 0.3, 22]);
    const neon = c => W3.mat(c, { unlit: true });
    // neon strips along both walls and the sign
    bx(neon(pal[1]), [0, 8.2, -9.8], [29, 0.12, 0.06]); bx(neon(pal[2]), [-14.8, 8.2, 0], [0.06, 0.12, 21]); bx(neon(pal[2]), [0, 0.15, -9.8], [29, 0.08, 0.06]);
    const sign = W3.canvasTex('clSign' + id, 512, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '900 64px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = pal[1]; x.shadowBlur = 24; x.fillStyle = '#fff'; x.fillText(pal[3], w / 2, h / 2); x.fillStyle = pal[1]; x.fillText(pal[3], w / 2, h / 2); });
    add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: sign, unlit: true, blend: true, twoSide: true }), [vip ? 0 : -3, 7.2, -9.78], [Math.PI / 2, 0, 0], [vip ? 10 : 12, 1, 3]);
    // the bar on the left wall: counter, glowing bottles, stools, the bartender behind it
    const mx = id === 'cb2' ? 1 : -1; // the Busted Pole's bar is on the right wall
    if (id === 'cb2') { bx(wm, [15, 4.5, 0], [0.3, 9, 22]); }
    if (id === 'cb3') { // After Hours: the bar runs along the back wall, bottles on the wall behind it
      bx(toon('#1a1014', { spec: 0.6 }), [0, 1.1, -7.4], [12, 2.2, 1.6]); bx(W3.mat('#0b0b0f', { spec: 3, shin: 200 }), [0, 2.25, -7.4], [12.3, 0.12, 1.9]); bx(neon(pal[1]), [0, 0.25, -6.58], [12, 0.08, 0.04]);
      for (let r2 = 0; r2 < 2; r2++) { bx(toon('#2a1a12'), [0, 3.6 + r2 * 1.2, -9.6], [11, 0.12, 0.5]); for (let k = 0; k < 16; k++) cy(neon(['#f59e0b', '#22c55e', '#e11d48', '#38bdf8', '#fde68a', '#a855f7'][(k + r2) % 6]), [-5.2 + k * 0.7, 4.0 + r2 * 1.2, -9.55], [0.09, 0.55, 0.09]); }
      for (let k = 0; k < 6; k++) { const x = -5 + k * 2; cy(toon('#9ca3af', { spec: 2 }), [x, 0.75, -6.1], [0.06, 1.5, 0.06]); cy(toon(pal[2], { spec: 1 }), [x, 1.55, -6.1], [0.32, 0.12, 0.32]); if (k % 2 === 0) spots.push([x, 1.6, -6.1, Math.PI, 'sit']); }
      npc(W3, scene, { g: 'girl', skin: 18, hair: 'bun', outfit: 'leather', color: 0, necklace: 'none' }, [1.5, 0, -8.7], 0); T.bar = [0, 2, -6.5];
      for (let i = 0; i < 5; i++) cy(toon('#4b5563', { spec: 1 }), [-15 + i * 7.5, 8.3, -2 + (i % 2) * 5], [0.22, 30, 0.22], [0, 0, Math.PI / 2]); } // pipes on the basement ceiling
    else { const bz0 = vip ? -6 : -8, bz1 = vip ? -1 : 4, len = bz1 - bz0, bzc = (bz0 + bz1) / 2;
      bx(toon('#1a1014', { spec: 0.6 }), [mx * 11.6, 1.1, bzc], [1.6, 2.2, len]); bx(W3.mat('#0b0b0f', { spec: 3, shin: 200 }), [mx * 11.6, 2.25, bzc], [1.9, 0.12, len + 0.3]); bx(neon(pal[1]), [mx * 10.78, 0.25, bzc], [0.04, 0.08, len]);
      bx(toon('#2a1a12'), [mx * 14.5, 3.6, bzc], [0.6, 0.12, len - 1]); bx(toon('#2a1a12'), [mx * 14.5, 4.8, bzc], [0.6, 0.12, len - 1]); bx(W3.mat('#cfe3f0', { spec: 3, shin: 200 }), [mx * 14.82, 4.4, bzc], [0.04, 2.2, len - 1]);
      for (let r2 = 0; r2 < 2; r2++) for (let k = 0; k < Math.floor(len * 1.6); k++) cy(neon(['#f59e0b', '#22c55e', '#e11d48', '#38bdf8', '#fde68a', '#a855f7'][(k + r2) % 6]), [mx * 14.45, 4.0 + r2 * 1.2, bz0 + 0.8 + k * ((len - 1.6) / Math.floor(len * 1.6))], [0.09, 0.55, 0.09]);
      for (let k = 0; k < Math.floor(len / 1.8); k++) { const z = bz0 + 1 + k * 1.8; cy(toon('#9ca3af', { spec: 2 }), [mx * 9.9, 0.75, z], [0.06, 1.5, 0.06]); cy(toon(pal[2], { spec: 1 }), [mx * 9.9, 1.55, z], [0.32, 0.12, 0.32]); if (k % 2 === 0) spots.push([mx * 9.9, 1.6, z, mx < 0 ? -Math.PI / 2 : Math.PI / 2, 'sit']); }
      npc(W3, scene, id === 'cb2' ? { g: 'boy', skin: 10, hair: 'locs', outfit: 'tee', color: 3, necklace: 'none' } : { g: 'boy', skin: 22, hair: 'fade', outfit: 'suit', color: 0, necklace: 'none' }, [mx * 13.4, 0, bzc], mx < 0 ? Math.PI / 2 : -Math.PI / 2); T.bar = [mx * 11, 2, bzc]; }
    // the poles
    const stage = (x, z, r, n) => { cy(toon('#111', { spec: 1.5 }), [x, 0.3, z], [r, 0.6, r]); cy(neon(pal[1]), [x, 0.62, z], [r + 0.05, 0.05, r + 0.05]); cy(W3.mat('#e5e7eb', { spec: 4, shin: 260 }), [x, 4.6, z], [0.07, 8.2, 0.07]); for (let i = 0; i < n; i++) dancer(W3, scene, [x, 0.6, z], i * 3 + Math.abs(Math.floor(x * 7 + z)), (i * 3 + 2) % 10); };
    if (vip) stage(-6.5, 1.5, 1.8, 1); else if (big) { stage(1, -5, 2.3, 1); stage(7.5, 1.5, 1.8, 1); stage(-3.5, 2.5, 1.6, 1); } else if (id === 'cb2') { bx(toon('#5a3a22', { spec: 0.3 }), [-9, 0.3, -6], [7, 0.6, 6]); stage(-9, -6, 1.6, 1); } else stage(0, 0.5, 2.2, 1);
    T.stage = vip ? [-6.5, 2.5, 1.5] : big ? [1, 2.5, -5] : id === 'cb2' ? [-9, 2.5, -6] : [0, 2.5, 0.5];
    // the lounge: booths in an L with a table and a bottle
    const booth = (x, z, ry, len) => { if (root.WALK && root.WALK.walkable()) root.WALK.solid([x, 0.9, z], [len, 1.8, 1.6], [0, ry, 0]); const g = W3.group([x, 0, z], [0, ry, 0]); const M = toon(busted ? '#4a2a2a' : '#5b1236', { spec: 1.4, shin: 90 }); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), M, [0, 0.55, 0], [0, 0, 0], [len, 0.6, 1.6])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), M, [0, 1.35, -0.7], [0, 0, 0], [len, 1.2, 0.3])); scene.kids.push(g);
      for (let i = 0; i < Math.floor(len / 1.4); i++) { const lx = -len / 2 + 0.7 + i * 1.4, c2 = Math.cos(ry), s2 = Math.sin(ry); spots.push([x + lx * c2, 1.45, z - lx * s2, ry, 'sit']); } };
    const fchair = (x, z, ry) => { if (root.WALK && root.WALK.walkable()) root.WALK.solid([x, 1, z], [1, 2, 1], [0, ry, 0]); const g = W3.group([x, 0, z], [0, ry, 0]), st = toon('#9ca3af', { spec: 1.2 }); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), st, [0, 1.1, 0], [0, 0, 0], [1, 0.1, 1])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), st, [0, 1.8, -0.48], [0, 0, 0], [1, 1.4, 0.1])); for (const [lx, lz] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#4b5563'), [lx, 0.55, lz], [0, 0, 0], [0.07, 1.1, 0.07])); scene.kids.push(g); spots.push([x, 1.2, z, ry, 'sit']); };
    if (vip) { booth(2, -3, 0, 7); booth(7.5, 1, -Math.PI / 2, 5); } else if (big) { booth(9, 5.5, Math.PI, 7); booth(12.6, 1.5, -Math.PI / 2, 5); booth(-6.5, 7.5, Math.PI, 5); }
    else if (id === 'cb2') { for (let i = 0; i < 5; i++) fchair(-11 + i * 1.6, -0.8, Math.PI); for (let i = 0; i < 3; i++) fchair(-3.6, -7.5 + i * 1.6, -Math.PI / 2); booth(0, 8, Math.PI, 6); // folding chairs around the stage, one beat-up couch up front
      bx(toon('#111'), [3, 1.1, -8.4], [3.4, 2.2, 1.2]); for (const dx of [-0.8, 0.8]) cy(toon('#2a2a2a', { spec: 2 }), [3 + dx, 2.25, -8.4], [0.55, 0.06, 0.55]); for (let i = 0; i < 14; i++) add(m('sph', G.sphere(6)), neon(['#ff5a3c', '#fde68a', '#22c55e', '#3b82f6'][i % 4]), [-14 + i * 2.1, 8.1 - (i % 2) * 0.3, -9.6], [0, 0, 0], [0.12, 0.12, 0.12]); } // DJ table, string lights
    else { booth(-12.6, -3, Math.PI / 2, 5); booth(-12.6, 4, Math.PI / 2, 5); booth(6, 8.5, Math.PI, 5); for (let i = 0; i < 6; i++) { const a2 = Math.PI * 0.15 + i * Math.PI * 0.14; fchair(Math.cos(a2) * 4.4, 0.5 + Math.sin(a2) * 4.4, Math.PI / 2 - a2 + Math.PI); } } // old couches on the wall, chairs around the middle stage
    const tbl = vip ? [3, 0.6, -0.8] : big ? [9, 0.6, 3.4] : id === 'cb2' ? [0, 0.6, 6.2] : [-10.6, 0.6, 0.5]; cy(toon('#111', { spec: 2 }), tbl, [0.9, 1.2, 0.9]); cy(neon('#fde68a'), [tbl[0], 1.6, tbl[2]], [0.12, 0.7, 0.12]); cy(W3.mat('#e8f6ee', { alpha: 0.4, blend: true }), [tbl[0] + 0.4, 1.4, tbl[2] + 0.2], [0.18, 0.35, 0.18]);
    // speakers, lights, disco ball
    const spk = (x, z, h) => { bx(toon('#111'), [x, h / 2, z], [1.4, h, 1.2]); for (let i = 0; i < Math.floor(h / 1.4); i++) cy(toon('#2a2a2a', { spec: 1 }), [x, 0.8 + i * 1.4, z + 0.62], [0.45, 0.05, 0.45], [Math.PI / 2, 0, 0]); };
    if (vip) { const S = SCREEN_VIP; T.screen = bx(toon('#0b0b10', { spec: 1.6 }), [S.c[0], S.c[1], S.c[2] - 0.15], [S.w + 0.5, S.h + 0.5, 0.2]); bx(W3.mat('#101828', { unlit: true }), [S.c[0], S.c[1], S.c[2]], [S.w, S.h, 0.05]); spk(S.c[0] - S.w / 2 - 1.4, -9.1, 5.5); spk(S.c[0] + S.w / 2 + 1.4, -9.1, 5.5);
      // the railing over the club below
      bx(W3.mat('#d4af37', { spec: 3, shin: 200 }), [0, 1.6, 9.5], [28, 0.12, 0.12]); for (let i = 0; i < 15; i++) cy(W3.mat('#d4af37', { spec: 3 }), [-14 + i * 2, 0.8, 9.5], [0.05, 1.6, 0.05]); bx(W3.mat('#8ab4f8', { alpha: 0.18, blend: true }), [0, 0.8, 9.5], [28, 1.6, 0.04]); }
    else if (big) { spk(13.4, -9, 4.2); spk(-6, -9.1, 3.4); } else if (id === 'cb2') { spk(6, -9, 3.4); spk(-13.6, 2.5, 3); } else { spk(8, -9, 3.6); spk(-8, -9, 3.6); }
    if (!busted) { add(m('sph', G.sphere(14)), W3.mat('#e5e7eb', { spec: 5, shin: 300 }), [2, 7.6, -1], [0, 0, 0], [0.7, 0.7, 0.7]); cy(toon('#555'), [2, 8.5, -1], [0.03, 0.8, 0.03]); }
    for (let i = 0; i < (busted ? 2 : 5); i++) { const x = -8 + i * 5; add(m('cone', G.cylinder(0.05, 1, 1, 12)), W3.mat(['#ff2e9a', '#7c3aed', '#22d3ee', '#fde68a', '#22c55e'][i], { alpha: 0.12, blend: true, unlit: true }), [x, 4.5, -3 + (i % 2) * 3], [0, 0, (i % 2 ? 0.25 : -0.25)], [2.2, 8, 2.2]); }
    if (big) { // the VIP stairs in the back right corner, the velvet rope and the bouncer
      for (let i = 0; i < 10; i++) bx(toon('#1a1a1e', { spec: 0.6 }), [12.5, 0.25 + i * 0.45, -2 - i * 0.75], [3.2, 0.5, 0.8]); bx(toon('#14101a'), [11.8, 4.7, -8.5], [6.4, 0.3, 3]); bx(W3.mat('#d4af37', { spec: 3 }), [11.8, 5.6, -7], [6.4, 0.1, 0.1]);
      for (const px of [10.6, 14.4]) { cy(W3.mat('#d4af37', { spec: 3, shin: 200 }), [px, 0.6, 0.2], [0.08, 1.2, 0.08]); add(m('sph', G.sphere(8)), W3.mat('#d4af37', { spec: 3 }), [px, 1.25, 0.2], [0, 0, 0], [0.14, 0.14, 0.14]); }
      cy(W3.mat('#b8102e', { spec: 1 }), [12.5, 1.05, 0.2], [0.07, 3.8, 0.07], [0, 0, Math.PI / 2]);
      const vs = W3.canvasTex('clVip', 256, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.font = '900 54px Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#ffcc33'; x.shadowBlur = 18; x.fillStyle = '#ffcc33'; x.fillText('VIP ↑', w / 2, h / 2); });
      add(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: vs, unlit: true, blend: true, twoSide: true }), [12.5, 3.2, -9.78], [Math.PI / 2, 0, 0], [3.4, 1, 1.3]);
      npc(W3, scene, { g: 'boy', skin: 30, hair: 'bald', outfit: 'tee', color: 0, glasses: 'none' }, [9.6, 0, 0.6], 0.3); T.vipAt = [12.5, 1.2, 0.2]; }
    if (busted) for (let i = 0; i < 24; i++) cy(toon(['#e11d48', '#f8fafc', '#facc15', '#16a34a'][i % 4]), [(rnd() - 0.5) * 26, 0.06, (rnd() - 0.5) * 18], [0.08, 0.2, 0.08], [1.57, rnd() * 3, 0]); // cans and cups on the floor
    for (let i = 0; i < 6; i++) spots.push([-4 + i * 1.8, 0, 5 + (i % 2) * 1.4, Math.PI + (rnd() - 0.5), 'stand']);
  }
  function spot(W3, scene, m, G, toon, add, bx, cy, rnd) {
    const id = T.room[0], spots = [];
    const tile = (key, a, b2) => W3.canvasTex(key, 256, 256, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? a : b2; x.fillRect(i * 32, j * 32, 32, 32); } for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.15 + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 3 + Math.random() * 12, 2 + Math.random() * 8, 0, 0, 7); x.fill(); } });
    const wallT = (key, base, sign, col) => W3.canvasTex(key, 512, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.05 + Math.random() * 0.12) + ')'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 8 + Math.random() * 30, 0, 0, 7); x.fill(); }
      if (sign) { x.font = '900 30px Impact, sans-serif'; x.textAlign = 'center'; x.fillStyle = col || '#ffcc33'; x.fillText(sign, w / 2, 50); } });
    const room = (key, base, sign, col, floorTex) => { add(m('spFloor', G.plane(30, 22)), W3.mat([1, 1, 1], { tex: floorTex, spec: 0.2 }), [0, 0, 0]); const wm = W3.mat([1, 1, 1], { tex: wallT(key, base, sign, col), spec: 0.05 });
      bx(wm, [0, 4, -10], [30, 8, 0.3]); bx(wm, [-15, 4, 0], [0.3, 8, 22]); bx(wm, [15, 4, 0], [0.3, 8, 22]); bx(toon('#1a1a1e'), [0, 8, 0], [30, 0.3, 22]); };
    if (root.ISLAND && root.ISLAND.has(id)) root.ISLAND.build(id, { W3, scene, m, G, toon, add, bx, cy, rnd, spots, T });
    else if (root.HOODBLK && root.HOODBLK.has(id)) root.HOODBLK.build(id, { W3, scene, m, G, toon, add, bx, cy, rnd, spots, T, npc: (look, at, ry) => npc(W3, scene, look, at, ry) });
    else if (root.UPROOMS && root.UPROOMS.has(id)) root.UPROOMS.build(id, { W3, scene, m, G, toon, add, bx, cy, rnd, spots, T, npc: (look, at, ry) => npc(W3, scene, look, at, ry), dancer: (at, ph, col) => dancer(W3, scene, at, ph, col) });
    else if (CLUBS[id]) club(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT);
    else if (POOLS[id]) poolRoom(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT);
    else if (id === 'ar1') arcadeRoom(W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT);
    else if (root.CITYSPOTS && root.CITYSPOTS.has(id)) root.CITYSPOTS.build(id, { W3, scene, m, G, toon, add, bx, cy, rnd, spots, room, wallT, npc: (look, at, ry) => npc(W3, scene, look, at, ry), T, R: () => A.R() });
    else if (id === 'bb1') {
      room('spWallBB', '#e8e1cf', 'UNCLE RELL’S CUTS · NO CUSSIN (WE CUSS)', '#b8102e', tile('spTileBB', '#111', '#eee'));
      // the TV up on the wall (it shows whatever is on in the theaters), the mirror, the chairs, the waiting bench
      T.screen = bx(toon('#0b0b10', { spec: 1.6 }), [0, 5.6, -9.75], [4.6, 2.8, 0.2]);
      bx(W3.mat('#cfe3f0', { spec: 3, shin: 200 }), [0, 3.0, -9.8], [22, 1.6, 0.05]);
      for (let i = 0; i < 4; i++) { const x = -7.5 + i * 5; const g = W3.group([x, 0, -7.2], [0, 0, 0]), k = (mt, p, s2) => g.kids.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, [0, 0, 0], s2));
        k(toon('#9ca3af', { spec: 2 }), [0, 0.6, 0], [0.4, 1.2, 0.4]); k(toon('#b8102e', { spec: 1.2 }), [0, 1.3, 0], [1.4, 0.3, 1.3]); k(toon('#b8102e', { spec: 1.2 }), [0, 2.1, -0.6], [1.4, 1.4, 0.25]); k(toon('#d1d5db', { spec: 2 }), [0, 1.0, 0.7], [1.0, 0.1, 0.4]); scene.kids.push(g);
        spots.push([x, 1.45, -7.0, 0, 'sit']); }
      bx(toon('#3b2a1a'), [0, 0.9, 6.5], [16, 0.35, 1.4]); bx(toon('#3b2a1a'), [0, 1.8, 7.3], [16, 1.6, 0.3]);
      for (let i = 0; i < 7; i++) spots.push([-6.6 + i * 2.2, 1.05, 6.4, Math.PI, 'sit']);
      for (let i = 0; i < 4; i++) spots.push([-10 + i * 6.5, 0, -1 + (i % 2) * 2, (i - 1.5) * 0.5, 'stand']);
      cy(toon('#f8fafc', { spec: 2 }), [12.5, 2.2, 8.5], [0.35, 3, 0.35]); for (let i = 0; i < 6; i++) cy(toon(i % 2 ? '#b8102e' : '#1d4ed8'), [12.5, 1.0 + i * 0.5, 8.5], [0.37, 0.18, 0.37]);
      for (let i = 0; i < 30; i++) add(m('sph', G.sphere(5)), toon('#1a1208'), [(rnd() - 0.5) * 18, 0.03, -6 + rnd() * 2.5], [0, 0, 0], [0.25, 0.02, 0.18]); // hair on the floor
    } else if (id === 'lm1') {
      room('spWallLM', '#9fd3c7', 'SUDS CITY · OPEN 24 HRS · ATTENDANT ON DUTY (SOMETIMES)', '#0b5c66', tile('spTileLM', '#d8d4c8', '#bdb8a8'));
      for (let i = 0; i < 9; i++) { const x = -12 + i * 3; bx(toon('#e5e7eb', { spec: 1.4 }), [x, 1.3, -8.6], [2.6, 2.6, 2.2]); cy(toon('#1f2937', { spec: 2 }), [x, 1.5, -7.48], [0.8, 0.06, 0.8], [Math.PI / 2, 0, 0]); cy(W3.mat('#8ab4c8', { alpha: 0.6, blend: true, spec: 2 }), [x, 1.5, -7.44], [0.65, 0.06, 0.65], [Math.PI / 2, 0, 0]);
        if (i % 4 === 2) bx(toon('#b8102e'), [x, 2.4, -7.48], [1.4, 0.3, 0.05]); } // out of order
      for (let i = 0; i < 7; i++) { const x = -9 + i * 3; bx(toon('#cbd5e1', { spec: 1.2 }), [x, 1.6, 9.0], [2.6, 3.2, 1.8]); }
      bx(toon('#6b7280'), [0, 1.1, 0.5], [9, 0.25, 2.4]); for (const sx of [-4, 4]) bx(toon('#4b5563'), [sx, 0.5, 0.5], [0.3, 1, 2.2]);
      bx(toon('#1d4ed8', { spec: 1 }), [13.6, 2, -4], [1.4, 4, 1.8]); bx(W3.mat('#fff2c0', { unlit: true }), [12.88, 2.6, -4], [0.05, 2, 1.2]); // vending machine
      for (let i = 0; i < 8; i++) { const x = -10.5 + i * 3; const g = W3.group([x, 0, -4.6], [0, 0, 0]); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon(['#f59e0b', '#2563eb', '#16a34a', '#dc2626'][i % 4]), [0, 0.42, 0], [1.1, 0.12, 1.1])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon(['#f59e0b', '#2563eb', '#16a34a', '#dc2626'][i % 4]), [0, 1.1, -1.05], [1.1, 1.1, 0.12])); g.kids.push(W3.node(m('box', G.box(1, 1, 1)), toon('#9ca3af'), [0, 0.2, 0], [0.12, 0.4, 0.12])); scene.kids.push(g); spots.push([x, 1.0, -4.3, 0, 'sit']); }
      for (let i = 0; i < 6; i++) spots.push([-7 + i * 2.8, 0, 3.5 + (i % 2) * 1.6, Math.PI * (i % 2), 'stand']);
      for (let i = 0; i < 5; i++) cy(toon(['#2563eb', '#e11d48', '#facc15'][i % 3]), [-12 + rnd() * 24, 0.6, 6 + rnd() * 1.5], [0.5, 1.2, 0.5]); // laundry baskets
    } else {
      // the cookout at the park court
      const grass = W3.canvasTex('spGrass', 256, 256, (x, w, h) => { x.fillStyle = '#4a6b2a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { x.fillStyle = 'rgba(' + (Math.random() < 0.5 ? '20,40,10' : '120,140,60') + ',.35)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 3); } for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(120,90,50,.5)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 12 + Math.random() * 20, 8 + Math.random() * 12, 0, 0, 7); x.fill(); } });
      add(m('spGrassP', G.plane(80, 80)), W3.mat([1, 1, 1], { tex: grass, spec: 0.05 }), [0, 0, 0]);
      const court = W3.canvasTex('spCourt', 512, 256, (x, w, h) => { x.fillStyle = '#5a5e66'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f8fafc'; x.lineWidth = 4; x.strokeRect(10, 10, w - 20, h - 20); x.beginPath(); x.moveTo(w / 2, 10); x.lineTo(w / 2, h - 10); x.stroke(); x.beginPath(); x.arc(w / 2, h / 2, 40, 0, 7); x.stroke(); for (let i = 0; i < 20; i++) { x.strokeStyle = 'rgba(20,20,20,.5)'; x.lineWidth = 2; x.beginPath(); let px = Math.random() * w, py = Math.random() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (Math.random() - 0.5) * 60; py += (Math.random() - 0.5) * 60; x.lineTo(px, py); } x.stroke(); } });
      add(m('spCourtP', G.plane(28, 15)), W3.mat([1, 1, 1], { tex: court, spec: 0.1 }), [0, 0.02, -14]);
      for (const sx of [-1, 1]) { bx(toon('#3d4148'), [sx * 13, 3, -14], [0.3, 6, 0.3]); bx(toon('#f8fafc'), [sx * 12.6, 5.6, -14], [0.1, 1.4, 2]); add(m('spRim', G.torus(1, 0.08, 16, 6)), toon('#ea580c'), [sx * 12.0, 5, -14], [0, 0, 0], [0.45, 0.45, 0.45]); }
      bx(toon('#8a9099', { alpha: 0.3, blend: true }), [0, 2, -22], [28, 4, 0.05]);
      cy(toon('#111', { spec: 0.6 }), [8, 1.4, 2], [1.0, 1.6, 0.8], [0, 0, Math.PI / 2]); bx(toon('#2a2a2a'), [8, 0.6, 2], [0.2, 1.2, 1.4]);
      for (let i = 0; i < 4; i++) add(m('sph', G.sphere(8)), W3.mat('#bdbdbd', { alpha: 0.35, blend: true }), [8 + (rnd() - 0.5), 2.6 + i * 0.8, 2 + (rnd() - 0.5)], [0, 0, 0], [0.5 + i * 0.2, 0.4 + i * 0.15, 0.5 + i * 0.2]);
      bx(toon('#f8fafc'), [3, 1.0, 4.5], [5, 0.1, 1.6]); for (let i = 0; i < 6; i++) cy(toon(['#b45309', '#dc2626', '#facc15', '#16a34a'][i % 4]), [1 + i * 0.8, 1.15, 4.5], [0.3, 0.12, 0.3]);
      bx(toon('#1d4ed8', { spec: 1 }), [-9, 0.5, 4], [1.6, 1, 1]); bx(toon('#f8fafc'), [-9, 1.05, 4], [1.65, 0.12, 1.05]);
      for (const sx of [-1, 1]) { bx(toon('#111'), [sx * 4, 1.2, -6], [1.1, 2.4, 1.0]); cy(toon('#333'), [sx * 4, 1.6, -5.48], [0.35, 0.05, 0.35], [Math.PI / 2, 0, 0]); }
      for (let t = 0; t < 4; t++) { const x = -8 + t * 5.3, z = 9; bx(toon('#8b5a2b'), [x, 1.2, z], [3.6, 0.15, 1.6]); for (const sz of [-1, 1]) bx(toon('#8b5a2b'), [x, 0.7, z + sz * 1.3], [3.6, 0.12, 0.6]); for (const k2 of [-1, 1]) for (const sz of [-1, 1]) spots.push([x + k2 * 0.9, 0.85, z + sz * 1.3, sz > 0 ? Math.PI : 0, 'sit']); }
      for (let i = 0; i < 10; i++) spots.push([-10 + i * 2.2, 0, -3 + (i % 3) * 1.5, (rnd() - 0.5) * 3, 'stand']);
      for (let i = 0; i < 12; i++) cy(toon(['#e11d48', '#f8fafc', '#facc15'][i % 3]), [(rnd() - 0.5) * 30, 0.15, (rnd() - 0.5) * 20], [0.12, 0.3, 0.12], [1.57, rnd() * 3, 0]);
      for (let i = 0; i < 6; i++) { const x = (i < 3 ? -1 : 1) * (18 + (i % 3) * 4), z = -6 + (i % 3) * 8; cy(toon('#5a3a1a'), [x, 2, z], [0.5, 4, 0.5]); add(m('sph', G.sphere(10)), toon('#2f5a1a'), [x, 5, z], [0, 0, 0], [2.6, 2.4, 2.6]); }
    }
    // everybody in a spot: the full look for the first ones, a shadow for the rest
    if (root.WALK && root.WALK.walkable()) { root.WALK.people(W3, scene, { boxes: root.WALK._W.boxes, bounds: BOUNDS[id] || (T.isl ? [66, 30, -40, 44] : T.hood ? root.HOODBLK.BOUNDS : [14, 8, -9.4, 10.5]), floors: T.floors || null, seats: spots.filter(q => q[4] === 'sit') }); return; } // everybody walks around on their own
    const people = [...T.roster.values()].sort((a, b) => a.i - b.i); let full = 0;
    people.forEach((p, k) => { const sp = spots[k % spots.length] || [0, 0, 0, 0, 'stand'], extra = Math.floor(k / spots.length), x = sp[0] + extra * 0.7, z = sp[2] + extra * 0.9, sit = sp[4] === 'sit';
      const g = W3.group([x, sit ? sp[1] - 1.1 : 0, z], [0, sp[3], 0]); let body;
      if (full < (T.arena ? 40 : 16) || p.i === T.me) { let look = null; try { look = JSON.parse(p.look); } catch (e) {} try { body = W3.buildPlayer(look); if (!sit && body.parts && body.parts.legs) { body.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); body.pos = [0, (body.standY || 2.62) / 1.22 * 0.85, 0]; } body.scl = [0.85, 0.85, 0.85]; g.kids.push(body); full++; } catch (e) { body = null; } }
      if (!body) { const sk = toon('#2a2320', { outline: 0.006 }); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, sit ? 2.0 : 2.9, 0], [0, 0, 0], [0.26, 0.3, 0.26])); g.kids.push(W3.node(m('sph', G.sphere(10)), sk, [0, sit ? 1.35 : 1.9, 0], [0, 0, 0], [0.45, sit ? 0.55 : 0.95, 0.3])); }
      const ny = sit ? 3.0 : 3.6, by = sit ? sp[1] - 1.1 : 0; scene.kids.push(W3.node(m('thPlate', G.plane(1, 1)), W3.mat([1, 1, 1], { tex: namePlate(W3, p.name, p.i === T.me), unlit: true, twoSide: true }), [x, by + ny, z], [Math.PI / 2, 0, 0], [1.6, 1, 0.4])); // name plates all face the room
      scene.kids.push(g); T.picks.push({ p, at: [x, (sit ? sp[1] - 1.1 : 0) + ny - 1, z], r: 0.8 }); });
  }
  // ---------- every frame: the camera, the screen, the flicker ----------
  function frame(dt, R) {
    if (!T.on) return; const t = performance.now() / 1000; if (T.pfN !== T.scr) { T.pfN = T.scr; paintFit(); }
    if (T.exit) T.exit.hidden = Math.sin(t * 7) + Math.sin(t * 13.3) > 1.5;
    if (T.dancers && T.dancers.length && root.EMOTES && EMOTES.MOVES) for (const d of T.dancers) { const P = d.P; try { if (!d.b0) d.b0 = P.parts.body.pos.slice(); P.parts.body.pos = d.b0.slice(); P.parts.body.rot = [0, 0, 0]; for (const k in P.parts.bones || {}) P.parts.bones[k].rot = [0, 0, 0]; const ph = (t + d.ph) % 16, mv = ph < 4 ? 'wine' : ph < 7 ? 'shimmy' : ph < 11 ? d.mv : 'bounce'; (EMOTES.MOVES[mv] || EMOTES.MOVES.wine)(P, 0.5, t + d.ph); if (!d.still) d.spin.rot = [0, d.ph + t * 0.35, 0]; const ar = !d.nopole && P.parts.arms && P.parts.arms[0]; if (ar) { ar.sh.rot = [-2.75, 0, ar.s * -0.12]; if (ar.el) ar.el.rot = [0, 0, 0]; } } catch (e) {} } // the dancers work the pole
    if (root.UPROOMS && T.room && root.UPROOMS.has(T.room[0])) try { root.UPROOMS.frame(dt); } catch (e) {}
    if (T.hood && root.HOODBLK) try { root.HOODBLK.frame(dt); } catch (e) {}
    if (T.isl && root.ISLAND) try { root.ISLAND.frame(dt); } catch (e) {}
    if (root.PROX) try { root.PROX.frame(dt); } catch (e) {}
    if (root.OUTSIDE && root.OUTSIDE._W.on) try { root.OUTSIDE.frame(dt, R, root.WALK && root.WALK._W.me); } catch (e) {}
    if (root.WALK) { const c = root.WALK.frame(dt, R); if (c) { R.cam.far = 260; R.cam.near = 0.15; A.camTo(c.pos, c.at, c.fov); try { R.cam.pos = c.pos.slice(); R.cam.at = c.at.slice(); } catch (e) {} placeScreen(R); return; } }
    if (root.BOWL && root.BOWL.cam) { const c = root.BOWL.cam(dt, T); if (c) { R.cam.far = 260; R.cam.near = 0.1; A.camTo(c.pos, c.at, c.fov); try { R.cam.pos = c.pos.slice(); R.cam.at = c.at.slice(); } catch (e) {} return; } } // bowling: your lane, from behind the ball
    const cp = Math.cos(T.pitch), pos = [T.focus[0] + Math.sin(T.yaw) * cp * T.dist, T.focus[1] + Math.sin(T.pitch) * T.dist, T.focus[2] + Math.cos(T.yaw) * cp * T.dist];
    const Bd = BOUNDS[T.room[0]]; if (Bd) { pos[0] = Math.max(-Bd[0], Math.min(Bd[0], pos[0])); pos[1] = Math.max(1, Math.min(Bd[1], pos[1])); pos[2] = Math.max(Bd[2], Math.min(Bd[3], pos[2])); } // stay inside the building
    let at = T.focus; const fov = isDrive() ? 50 : 54;
    if (T.fit && T.scr) { const S = T.scr, tn = Math.tan(fov * Math.PI / 360), Hh = Math.max(1, innerHeight), Ww = Math.max(1, innerWidth), band = T.clean ? Hh * 0.96 : Hh - 128, px = Math.max(80, Math.min(band, Ww * 0.96 * S.h / S.w)), d = S.h * Hh / (2 * tn * px); // the whole screen fits between the top buttons and the chat line, nothing over it
      pos[0] = S.c[0]; pos[1] = S.c[1]; pos[2] = S.c[2] + d; at = [S.c[0], pos[1], S.c[2]]; }
    R.cam.far = T.room && T.room[0] === 'hg1' ? 450 : 260; R.cam.near = 0.2; A.camTo(pos, at, fov);
    placeScreen(R);
  }
  function proj(R, v) { const q = R.project(v), c = R.cam, f = [c.at[0] - c.pos[0], c.at[1] - c.pos[1], c.at[2] - c.pos[2]], d = [v[0] - c.pos[0], v[1] - c.pos[1], v[2] - c.pos[2]];
    return [q[0], T.flipY ? innerHeight - q[1] : q[1], f[0] * d[0] + f[1] * d[1] + f[2] * d[2] > 0.5]; }
  // the movie: a YouTube player (on our website, so it plays inside the app) laid over the screen
  addEventListener('message', e => { const m = e.data || {}; if (!m.thYT || !T.frame || e.source !== T.frame.contentWindow) return; if (m.ready && T.sound) try { T.frame.contentWindow.postMessage({ cmd: 'unmute' }, '*'); } catch (x) {} });
  function killScreen() { if (T.frame) { T.frame.remove(); T.frame = null; } }
  function fullOff() { T.full = false; const fx = document.getElementById('thFullX'); if (fx) fx.remove(); }
  function placeScreen(R) {
    const mv = T.lob.movie; if (!T.screen || !T.screen.world || !T.scr) { if (T.frame) T.frame.style.visibility = 'hidden'; return; }
    const S = T.scr, Wm = T.screen.world, sc = T.screen.scl || [1, 1, 1], kx = S.w / sc[0] / 2, ky = S.h / sc[1] / 2; // the corners of the actual screen box's front face, wherever it really is in the world
    const wpt = (x, y, z) => Wm ? [Wm[0] * x + Wm[4] * y + Wm[8] * z + Wm[12], Wm[1] * x + Wm[5] * y + Wm[9] * z + Wm[13], Wm[2] * x + Wm[6] * y + Wm[10] * z + Wm[14]] : [S.c[0] + x * sc[0], S.c[1] + y * sc[1], S.c[2] + 0.1];
    const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => proj(R, wpt(a * kx, b * ky, 0.52)));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), l = Math.min(...xs), r = Math.max(...xs), tp = Math.min(...ys), b = Math.max(...ys), W = innerWidth, H = innerHeight;
    const show = mv && mv.yt && r - l > 60 && r > 0 && l < W && b > 0 && tp < H && pts.every(p => p[2] && isFinite(p[0]) && isFinite(p[1]));
    const full = T.full && mv && mv.yt; let fx = document.getElementById('thFullX'); if (fx) fx.style.display = full ? 'flex' : 'none';
    if (!show && !full) { if (T.frame) T.frame.style.visibility = 'hidden'; return; }
    if (!T.frame || T.frame.dataset.key !== mv.yt + mv.at) {
      killScreen(); const f = document.createElement('iframe'); f.dataset.key = mv.yt + mv.at; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.setAttribute('allowfullscreen', '');
      f.src = SITE + 'yt.html?ui=0&v=' + encodeURIComponent(mv.yt) + '&s=' + Math.max(0, Math.floor((Date.now() - (mv.at || Date.now())) / 1000));
      f.style.cssText = 'position:fixed;z-index:15;border:0;background:#000;box-shadow:0 0 40px rgba(255,255,230,.25);pointer-events:none'; /* taps go to the game, never to YouTube's own buttons */ document.body.appendChild(f); T.frame = f; }
    if (full) { const f = T.frame; f.style.visibility = 'visible'; f.style.left = '0px'; f.style.top = '0px'; f.style.width = innerWidth + 'px'; f.style.height = innerHeight + 'px'; f.style.zIndex = '95'; return; } // full screen: the whole phone is the movie
    T.frame.style.zIndex = '15';
    const f = T.frame; f.style.visibility = 'visible'; f.style.left = Math.round(l) + 'px'; f.style.top = Math.round(tp) + 'px'; f.style.width = Math.round(r - l) + 'px'; f.style.height = Math.round(b - tp) + 'px';
  }

  // ---------- the screen on top: leave, chat, who's here, touch to look around ----------
  function buildUI() {
    let ui = document.getElementById('thUI'); if (ui) ui.remove(); ui = document.createElement('div'); ui.id = 'thUI';
    ui.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui';
    ui.innerHTML = '<div id="thTouch" style="position:absolute;inset:0;pointer-events:auto;touch-action:none"></div>' +
      '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:6px;pointer-events:auto;align-items:center"><button class="btn ghost" id="thLeave" style="padding:6px 12px">‹ Back</button><span id="thInfo" style="background:rgba(0,0,0,.6);border-radius:14px;padding:6px 10px;color:#ffe08a;font-weight:800;font-size:13px"></span></div>' +
      '<div style="position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:6px;pointer-events:auto">' + (A.isOwner() ? '<button class="btn purple" id="thOwner" style="padding:6px 10px">📺</button>' : '') + '<button class="btn ghost" id="thWho" style="padding:6px 10px">👥</button><button class="btn ghost" id="thSound" style="padding:6px 10px" title="Sound on/off">🔇</button><button class="btn ghost" id="thFit" style="padding:6px 10px" title="See the whole screen">📺</button><button class="btn ghost" id="thFull" style="padding:6px 10px" title="Full screen">⛶</button><button class="btn ghost" id="thClean" style="padding:6px 10px" title="Hide everything and just watch">🙈</button><button class="btn ghost" id="thHide" style="padding:6px 10px">💬</button></div><button class="btn" id="thShow" style="position:absolute;left:50%;transform:translateX(-50%);top:max(10px,env(safe-area-inset-top));width:auto;padding:7px 16px;font-size:14px;pointer-events:auto;display:none;opacity:.9;box-shadow:0 3px 10px #000">👁 Everything’s hidden · tap to bring it back</button>' +
      '<div id="thChatBox" style="position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);width:min(380px,58vw);pointer-events:none"><div style="display:inline-block;background:rgba(255,204,51,.95);color:#1a1000;font:800 12px system-ui;border-radius:10px 10px 0 0;padding:3px 10px">' + (isSpot() ? '💬 ' + esc(T.room[1].replace(/^\S+\s/, '')) : '🎬 Theater chat') + '</div>' +
      '<div id="thChat" style="background:rgba(0,0,0,.5);border-radius:0 12px 0 0;padding:6px 8px;max-height:26vh;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:3px;font-size:13px;color:#fff;text-shadow:0 1px 2px #000;min-height:40px"></div>' +
      '<form id="thForm" style="display:flex;gap:6px;pointer-events:auto;margin-top:4px"><input id="thText" maxlength="200" placeholder="' + (isSpot() ? 'Say something…' : 'Say something (no mics in here)…') + '" style="flex:1;font:inherit;padding:8px 12px;border-radius:18px;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.6);color:#fff"><button class="btn green" style="padding:6px 14px">Send</button></form></div>';
    document.body.appendChild(ui);
    document.getElementById('thLeave').onclick = () => leave();
    document.getElementById('thWho').onclick = () => whoList();
    if (POOLS[T.room[0]] && root.POOL) { const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 46px);display:flex;gap:6px;pointer-events:auto';
      const b = document.createElement('button'); b.className = 'btn green'; b.style.cssText = 'padding:7px 14px;font-size:15px;width:auto'; b.textContent = '🎱 Rack ’em up'; b.onclick = () => { const t = (T.tables || [])[0]; if (t) { T.fit = false; T.focus = t.slice(); T.dist = 9; T.pitch = 0.6; } setTimeout(() => root.POOL.play(T.room[0]), 500); }; bar.appendChild(b); ui.appendChild(bar); }
    const game = { bw1: [root.BOWL, '🎳 Bowl'], hg1: [root.HGOLF, '⛳ Hit balls'] }[T.room[0]];
    if (game && game[0]) { const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 46px);display:flex;gap:6px;pointer-events:auto';
      const b = document.createElement('button'); b.className = 'btn green'; b.style.cssText = 'padding:7px 14px;font-size:15px;width:auto'; b.textContent = game[1]; b.onclick = () => game[0].play(T.room[0]); bar.appendChild(b); ui.appendChild(bar); }
    if (T.room[0] === 'ar1' && root.ARCADE) { const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 46px);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;pointer-events:auto;max-width:94vw';
      root.ARCADE.GAMES.forEach((g, i) => { const b = document.createElement('button'); b.className = 'btn ghost'; b.style.cssText = 'padding:5px 10px;font-size:13px;width:auto;border:2px solid ' + g.col; b.textContent = g.icon + ' ' + g.name; b.onclick = () => root.ARCADE.play(g.id); bar.appendChild(b); }); ui.appendChild(bar); }
    if ((T.room[0] === 'ring1' || T.room[0] === 'arena1') && root.TOURS) { const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 46px);display:flex;gap:6px;pointer-events:auto';
      const b = document.createElement('button'); b.className = 'btn'; b.style.cssText = 'padding:6px 14px;font-size:14px;width:auto;background:linear-gradient(180deg,#fde047,#ca8a04);color:#1a1206'; b.textContent = '🏆'; b.title = 'Tournaments'; b.onclick = () => root.TOURS.open(); bar.appendChild(b);
      const chip = (t, f, cls) => { const c = document.createElement('button'); c.className = 'btn ' + (cls || 'ghost'); c.style.cssText = 'padding:6px 12px;font-size:14px;width:auto'; c.textContent = t; c.onclick = f; bar.appendChild(c); };
      if (root.FIGHTS) { chip('🥊 Fight card', () => root.FIGHTS.card(), 'green'); chip('💰 Bet', () => root.FIGHTS.bet()); } if (T.room[0] === 'arena1' && root.FIGHTS) { chip('🍔', () => root.FIGHTS.food()); chip('🌿', () => root.WALK && root.WALK.passNear()); }
      if (T.room[0] === 'ring1') { const c = document.createElement('button'); c.className = 'btn ghost'; c.style.cssText = 'padding:6px 12px;font-size:14px;width:auto'; c.textContent = '🏟️ Arena'; c.onclick = () => enter('arena1'); bar.appendChild(c); } else { const c = document.createElement('button'); c.className = 'btn ghost'; c.style.cssText = 'padding:6px 12px;font-size:14px;width:auto'; c.textContent = '🥊 Gym'; c.onclick = () => enter('ring1'); bar.appendChild(c); } ui.appendChild(bar); }
    if (isClub()) { const bar = document.createElement('div'); bar.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:calc(max(12px,env(safe-area-inset-top)) + 46px);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;pointer-events:auto;max-width:92vw';
      const go = (lab, fn) => { const b = document.createElement('button'); b.className = 'btn ghost'; b.style.cssText = 'padding:5px 10px;font-size:13px;width:auto'; b.textContent = lab; b.onclick = () => { A.toast && 0; fn(); }; bar.appendChild(b); };
      const look = (at, d) => { if (!at) return; T.fit = false; T.focus = at.slice(); T.dist = d; paintFit(); };
      const wk = root.WALK && root.WALK.walkable(); go('🍹 Order a drink', () => { if (!wk) look(T.bar, 7); drinks(); }); if (!wk) { go('💃 Stage', () => look(T.stage, 8)); go('🛋️ Lounge', () => look(T.room[0] === 'cv1' ? [3, 1.5, -1] : [9, 1.5, 3], 9)); go('🏠 Whole club', () => { T.focus = homeFocus(); T.dist = 15; T.yaw = 0; T.pitch = 0.38; }); }
      if (T.room[0] === 'cb1') go('💎 VIP upstairs', () => enter('cv1')); if (T.room[0] === 'cv1') go('⬇️ Downstairs', () => enter('cb1'));
      ui.appendChild(bar); }
    const snd = document.getElementById('thSound'), paintSnd = () => { snd.textContent = T.sound ? '🔊' : '🔇'; snd.className = 'btn ' + (T.sound ? 'green' : 'ghost'); snd.style.display = T.scr ? '' : 'none'; }; paintSnd();
    snd.onclick = () => { T.sound = !T.sound; paintSnd(); try { if (T.frame) T.frame.contentWindow.postMessage({ cmd: T.sound ? 'unmute' : 'mute' }, '*'); } catch (e) {} if (T.sound && !T.frame) A.toast('🔊 Sound’s on for when something plays.'); };
    { const old = document.getElementById('thFullX'); if (old) old.remove(); const fx = document.createElement('button'); fx.id = 'thFullX'; fx.className = 'btn'; fx.textContent = '✕ Exit full screen'; fx.style.cssText = 'position:fixed;z-index:96;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:auto;padding:8px 14px;display:none;pointer-events:auto;opacity:.92'; document.body.appendChild(fx);
      fx.onclick = () => { T.full = false; fx.style.display = 'none'; }; document.getElementById('thFull').onclick = () => { if (!(T.lob.movie && T.lob.movie.yt)) { A.toast('Nothing’s playing yet. Full screen works once something’s on.'); return; } T.full = true; }; }
    document.getElementById('thFit').onclick = () => { T.fit = !T.fit; if (!T.fit) { T.focus = homeFocus(); } paintFit(); };
    const clean = on => { T.clean = on; if (on) T.fit = true; for (const el of ui.children) if (el.id !== 'thTouch' && el.id !== 'thShow') el.style.visibility = on ? 'hidden' : ''; document.getElementById('thShow').style.display = on ? '' : 'none'; paintFit(); };
    document.getElementById('thClean').onclick = () => clean(true); document.getElementById('thShow').onclick = () => clean(false); paintFit();
    document.getElementById('thHide').onclick = () => { const c = document.getElementById('thChatBox'); if (T.fit && T.scr) { T.chatOpen = !T.chatOpen; c.style.display = ''; paintFit(); return; } c.style.display = c.style.display === 'none' ? '' : 'none'; };
    if (A.isOwner()) document.getElementById('thOwner').onclick = () => ownerScreen();
    document.getElementById('thForm').onsubmit = e => { e.preventDefault(); const i = document.getElementById('thText'), t = i.value.trim(); if (!t) return;
      if (root.DEV && root.DEV.muted && root.DEV.muted()) { A.toast(root.DEV.why(), 4000); return; } i.value = ''; try { T.ws && T.ws.send(JSON.stringify({ t: 'say', text: t })); } catch (x) {} };
    touch(document.getElementById('thTouch')); paintInfo(); paintChat(); if (root.WALK) root.WALK.ui(ui); if (root.PROX) setTimeout(() => root.PROX.setting(), 300); if (root.HOODBLK && T.room && root.HOODBLK.has(T.room[0])) root.HOODBLK.ui(ui); if (root.ISLAND && T.room && root.ISLAND.has(T.room[0])) root.ISLAND.ui(ui);
  }
  function paintInfo() { const e = document.getElementById('thInfo'); if (!e || !T.room) return; const mv = T.lob.movie; e.innerHTML = esc(T.room[1]) + ' · ' + T.roster.size + '/' + ({ cb1: 60, cb2: 60, cb3: 60, cv1: 30, mr1: 200, ring1: 60, arena1: 100 }[T.room[0]] || (T.room[0].startsWith('hd_') ? 60 : 100)) + (!T.scr ? '' : mv && mv.yt ? ' · ▶️ ' + esc(mv.title || 'Now showing') : ' · ⬛ screen’s off'); }
  function paintChat() { const c = document.getElementById('thChat'); if (!c) return; const pidOf = i => (T.roster.get(i) || {}).pid; c.innerHTML = T.chat.filter(x => !(A.isMuted && A.isMuted(pidOf(x.i)))).slice(-8).map(x => '<div><b style="color:' + (x.i === T.me ? '#7cff9a' : '#ffe08a') + '">' + esc(x.name) + ':</b> ' + esc(A.clean ? A.clean(x.text) : x.text) + '</div>').join('') || '<div style="opacity:.6">Nobody said nothing yet.</div>'; }
  function whoList() {
    const L = [...T.roster.values()].sort((a, b) => a.name.localeCompare(b.name));
    A.dialog('<h3>👥 In here (' + L.length + ')</h3><div style="max-height:52vh;overflow:auto;text-align:left">' + L.map(p => '<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid rgba(255,255,255,.12)"><b style="flex:1">' + esc(p.name) + (p.i === T.me ? ' (you)' : '') + '</b>' + (p.i === T.me ? '' : '<button class="btn ghost" data-look="' + p.i + '" style="padding:5px 9px">👀</button><button class="btn green" data-add="' + p.i + '" style="padding:5px 9px">➕</button>') + '</div>').join('') + '</div>', [['Close', 'btn ghost']]);
    for (const b of document.querySelectorAll('#dlgBox [data-add]')) b.onclick = () => { const p = T.roster.get(+b.dataset.add); if (p) A.friendRequest(p.pid, p.name); };
    for (const b of document.querySelectorAll('#dlgBox [data-look]')) b.onclick = () => { A.closeDialog(); lookAt(+b.dataset.look); };
  }
  function lookAt(i) { const k = T.picks.find(x => x.p && x.p.i === i); if (!k) return; T.focus = k.at.slice(); T.dist = isDrive() ? 9 : 6; }
  const nfOf = p => { try { return !!JSON.parse(p.look || '{}').nf; } catch (e) { return false; } }; // they turned off friend requests in social spots
  function card(p) {
    if (!p) return; const mine = p.i === T.me;
    A.dialog('<h3>' + (isDrive() ? '🚗 ' : '🎟️ ') + esc(p.name) + (mine ? ' (you)' : '') + '</h3><p class="sub">' + (isDrive() ? 'Sitting in their whip.' : isSpot() ? 'Posted up.' : 'Watching the movie.') + '</p>',
      (mine ? [] : [nfOf(p) ? ['🔒 Not taking friend requests here', 'btn ghost', () => {}] : ['➕ Add friend', 'btn green', () => A.friendRequest(p.pid, p.name)], ['👤 Profile', 'btn', () => setTimeout(() => A.profile && A.profile(p.pid, p.name, p.look), 50)]]).concat(mine ? [] : [[A.isMuted(p.pid) ? '🔊 Unmute' : '🔇 Mute', 'btn ghost', () => { A.muteSet(p.pid, p.name, A.isMuted(p.pid) ? 0 : 1); paintChat(); }], ['🚫 Block', 'btn ghost', () => { A.muteSet(p.pid, p.name, 2); paintChat(); }]]).concat([['👀 Get a closer look', 'btn ghost', () => lookAt(p.i)], ['🚩 Report', 'btn ghost', () => setTimeout(() => A.report && A.report({ pid: p.pid, name: p.name, where: T.room[1] }), 50)], ['Close', 'btn ghost']]));
  }
  // one finger drags the view around, two fingers (or the mouse wheel) zoom, a tap picks whoever is under your finger
  function touch(el) {
    const pts = new Map(); let down = null, pinch = 0;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) down = { x: e.clientX, y: e.clientY, t: Date.now(), moved: 0 }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    el.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (T.fit && (Math.abs(dx) + Math.abs(dy) > 2)) { T.fit = false; paintFit(); }
      if (pts.size === 1) { if (down) down.moved += Math.abs(dx) + Math.abs(dy); T.yaw -= dx * 0.006; T.pitch = Math.max(0.05, Math.min(1.2, T.pitch + dy * 0.004)); }
      else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; } });
    const up = e => { pts.delete(e.pointerId); if (down && pts.size === 0 && down.moved < 12 && Date.now() - down.t < 400) pick(e.clientX, e.clientY); if (pts.size === 0) down = null; pinch = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
  }
  function paintFit() { const b = document.getElementById('thFit'); if (b) { b.className = 'btn ' + (T.fit ? 'purple' : 'ghost'); b.style.display = T.scr ? '' : 'none'; } const box = document.getElementById('thChatBox'); if (box) for (const el of box.children) if (el.id !== 'thForm') el.style.display = T.fit && T.scr && !T.chatOpen ? 'none' : ''; }
  function zoom(k) { if (T.fit) { T.fit = false; paintFit(); } T.dist = Math.max(isDrive() ? 6 : 4, Math.min(isDrive() ? 80 : T.room && T.room[0] === 'arena1' ? 23 : 22, T.dist * k)); if (T.dist > (isDrive() ? 40 : 14)) { const hf = homeFocus(); T.focus = T.focus.map((v, i) => v + (hf[i] - v) * 0.15); } }
  function pick(x, y) { const R = A.R(); if (!R) return; let best = null, bd = 1e9;
    for (const k of T.picks) { const q = proj(R, k.at); if (!q[2]) continue; const d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = k; } }
    if (best && bd < Math.max(50, innerWidth * 0.06)) { if (best.fn) best.fn(); else card(best.p); } }

  root.THEATER = { nfOf, net: () => A, attach(a) { A = a; if (root.WALK) root.WALK.attach(a, T); if (root.PROX) root.PROX.attach(a, T); if (root.FIGHTS) root.FIGHTS.attach(a, T); }, menu, poolMenu, enter, CITY_ROOMS, spots: () => ROOMS.filter(r => r[2] === 'spot'), leave, build, frame, lob, active: () => T.on, ROOMS, ytId, _T: T, _msg: m => onMsg(m) };
})(window);
