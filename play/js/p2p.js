/* Phone-to-phone online play, so any number of people can play at once.
   - Online tables live on the host's phone. The other players connect straight to it (WebRTC data channels).
   - Phones find each other through free public WebTorrent trackers (they only pass the "how to connect" notes;
     no game data goes through them). Our own server is not used for tables at all.
   - Each open app also listens on its own little channel, so friends can see you're on and invite you instantly. */
(function (root) {
  'use strict';
  const TRACKERS = root.__P2P_TRACKERS || ['wss://tracker.openwebtorrent.com', 'wss://tracker.webtorrent.dev', 'wss://tracker.files.fm:7073/announce', 'wss://tracker.btorrent.xyz'];
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:global.stun.twilio.com:3478'] },
    { urls: ['turn:openrelay.metered.ca:80', 'turn:openrelay.metered.ca:443', 'turn:openrelay.metered.ca:443?transport=tcp'], username: 'openrelayproject', credential: 'openrelayproject' }];
  const OFFERS = 5, GATHER_MS = root.__P2P_GATHER || 2500;

  /* ---------- tiny SHA-1 (works on file:// where crypto.subtle may be missing) ---------- */
  function sha1(str) {
    const b = unescape(encodeURIComponent(str)), n = b.length, words = [];
    for (let i = 0; i < n; i++) words[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
    words[n >> 2] |= 0x80 << (24 - (n % 4) * 8); words[(((n + 8) >> 6) + 1) * 16 - 1] = n * 8;
    let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE, h3 = 0x10325476, h4 = 0xC3D2E1F0; const w = new Array(80);
    for (let i = 0; i < words.length; i += 16) {
      let a = h0, bb = h1, c = h2, d = h3, e = h4;
      for (let t = 0; t < 80; t++) {
        w[t] = t < 16 ? (words[i + t] | 0) : ((x => (x << 1) | (x >>> 31))(w[t - 3] ^ w[t - 8] ^ w[t - 14] ^ w[t - 16]));
        const f = t < 20 ? (bb & c) | (~bb & d) : t < 40 ? bb ^ c ^ d : t < 60 ? (bb & c) | (bb & d) | (c & d) : bb ^ c ^ d;
        const k = t < 20 ? 0x5A827999 : t < 40 ? 0x6ED9EBA1 : t < 60 ? 0x8F1BBCDC : 0xCA62C1D6;
        const tmp = (((a << 5) | (a >>> 27)) + f + e + k + w[t]) | 0; e = d; d = c; c = (bb << 30) | (bb >>> 2); bb = a; a = tmp;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + bb) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map(x => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  const hexToBin = h => h.replace(/../g, x => String.fromCharCode(parseInt(x, 16)));
  const binToHex = s => Array.from(s, c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  const hashOf = name => hexToBin(sha1('traphouse:v1:' + name).slice(0, 40));
  const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join('');
  const PEER = rid(20);

  /* ---------- trackers ---------- */
  const T = { socks: [], swarms: new Map(), dials: new Map(), scrapes: [] };
  function connectAll() { TRACKERS.forEach((url, i) => { if (!T.socks[i]) openSock(i, url); }); }
  function openSock(i, url) {
    const S = { url, ws: null, open: false, wait: 2000 }; T.socks[i] = S;
    const go = () => {
      let ws; try { ws = new WebSocket(url); } catch (e) { return retry(); }
      S.ws = ws;
      ws.onopen = () => { S.open = true; S.wait = 2000; for (const sw of T.swarms.values()) announceOn(S, sw, 'started'); };
      ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onMsg(S, m); };
      ws.onclose = ws.onerror = () => { if (S.ws !== ws) return; S.open = false; S.ws = null; try { ws.close(); } catch (e) {} retry(); };
    };
    const retry = () => { if (document.hidden) { const back = () => { document.removeEventListener('visibilitychange', back); if (!S.ws) go(); }; document.addEventListener('visibilitychange', back); return; } setTimeout(go, S.wait); S.wait = Math.min(60000, S.wait * 2); };
    go();
  }
  const openSocks = () => T.socks.filter(s => s && s.open);
  function send(S, m) { try { if (S.open) S.ws.send(JSON.stringify(m)); } catch (e) {} }
  function announceOn(S, sw, event) { send(S, Object.assign({ action: 'announce', info_hash: sw.hash, peer_id: PEER, numwant: 0, uploaded: 0, downloaded: 0, left: 0, offers: [] }, event ? { event } : {})); }
  function onMsg(S, m) {
    if (m.action === 'scrape' && m.files) { for (const q of T.scrapes.splice(0)) q(m.files); return; }
    if (m.action !== 'announce' || !m.info_hash) return;
    if (m.offer && m.offer_id && m.peer_id && m.peer_id !== PEER) { const sw = T.swarms.get(m.info_hash); if (sw) sw.onOffer(S, m); return; }
    if (m.answer && m.offer_id) { const d = T.dials.get(m.offer_id); if (d) d(m); }
  }
  async function ready(ms) { connectAll(); const end = Date.now() + (ms || 5000); while (Date.now() < end) { if (openSocks().length) return true; await new Promise(r => setTimeout(r, 150)); } return !!openSocks().length; }
  setInterval(() => { for (const S of openSocks()) for (const sw of T.swarms.values()) announceOn(S, sw); }, 50000);

  /* ---------- connections ---------- */
  function gather(pc) { return new Promise(res => { if (pc.iceGatheringState === 'complete') return res(); const t = setTimeout(res, GATHER_MS); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); }); }
  function wrap(pc, dc) { // a connection with request/reply on top
    const C = { pc, dc, open: false, onclose: null, onrequest: null, onpush: null, _n: 0, _wait: new Map(), closed: false };
    C.send = o => { try { if (dc.readyState === 'open') { dc.send(JSON.stringify(o)); return true; } } catch (e) {} return false; };
    C.call = (op, params, ms) => new Promise((res, rej) => { const id = ++C._n; const t = setTimeout(() => { C._wait.delete(id); rej(new Error('The other phone didn’t answer.')); }, ms || 10000); C._wait.set(id, { res, rej, t }); if (!C.send({ q: id, op, p: params || {} })) { clearTimeout(t); C._wait.delete(id); rej(new Error('Not connected.')); } });
    C.close = () => { if (C.closed) return; C.closed = true; try { dc.close(); } catch (e) {} try { pc.close(); } catch (e) {} for (const w of C._wait.values()) { clearTimeout(w.t); w.rej(new Error('Connection closed.')); } C._wait.clear(); C.onclose && C.onclose(); };
    dc.onmessage = async ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.q) { let r; try { r = C.onrequest ? await C.onrequest(m.op, m.p || {}) : { ok: false, error: 'Unknown request.' }; } catch (e) { r = { ok: false, error: String(e && e.message || e) }; } C.send({ a: m.q, r }); }
      else if (m.a) { const w = C._wait.get(m.a); if (w) { clearTimeout(w.t); C._wait.delete(m.a); w.res(m.r); } }
      else if (m.push && C.onpush) C.onpush(m.push); };
    dc.onclose = () => C.close();
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed' || pc.connectionState === 'closed') C.close(); };
    return C;
  }
  // Be reachable at `name`. onConn(conn) is called for each phone that connects.
  function serve(name, onConn) {
    const hash = hashOf(name), seen = new Set();
    const sw = { hash, onOffer: async (S, m) => {
      if (seen.has(m.offer_id)) return; seen.add(m.offer_id); if (seen.size > 500) seen.clear();
      try {
        const pc = new RTCPeerConnection({ iceServers: ICE }); let C = null;
        pc.ondatachannel = ev => { const dc = ev.channel; C = wrap(pc, dc); const up = () => { C.open = true; onConn(C); }; if (dc.readyState === 'open') up(); else dc.onopen = up; };
        setTimeout(() => { if (!C || !C.open) try { pc.close(); } catch (e) {} }, 30000);
        await pc.setRemoteDescription(m.offer); await pc.setLocalDescription(await pc.createAnswer()); await gather(pc);
        send(S, { action: 'announce', info_hash: hash, peer_id: PEER, to_peer_id: m.peer_id, offer_id: m.offer_id, answer: { type: 'answer', sdp: pc.localDescription.sdp } });
      } catch (e) {}
    } };
    T.swarms.set(hash, sw); connectAll(); for (const S of openSocks()) announceOn(S, sw, 'started');
    return { stop() { T.swarms.delete(hash); for (const S of openSocks()) send(S, { action: 'announce', info_hash: hash, peer_id: PEER, numwant: 0, uploaded: 0, downloaded: 0, left: 0, event: 'stopped' }); } };
  }
  // Connect to whoever is serving `name`. Resolves with a connection or rejects after ms.
  async function dial(name, ms) {
    ms = ms || 15000; const hash = hashOf(name), end = Date.now() + ms;
    if (!(await ready(Math.min(6000, ms)))) throw new Error('Can’t reach the internet matchmakers. Check your connection.');
    return new Promise((res, rej) => {
      let done = false; const pcs = [];
      const finish = (err, C) => { if (done) { if (C) C.close(); return; } done = true;
        if (!T.swarms.has(hash)) for (const S of openSocks()) send(S, { action: 'announce', info_hash: hash, peer_id: PEER, numwant: 0, uploaded: 0, downloaded: 0, left: 1, event: 'stopped' }); for (const x of pcs) { T.dials.delete(x.id); if (!C || x.pc !== C.pc) try { x.pc.close(); } catch (e) {} } err ? rej(err) : res(C); };
      const round = async () => {
        if (done) return; if (Date.now() > end) return finish(new Error('Couldn’t reach that phone.'));
        const batch = [];
        for (let i = 0; i < OFFERS; i++) {
          const pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel('t', { ordered: true }), id = rid(20), x = { pc, id };
          pcs.push(x); batch.push(x);
          dc.onopen = () => finish(null, Object.assign(wrap(pc, dc), { open: true }));
          T.dials.set(id, async m => { if (done || x.answered) return; x.answered = true; try { await pc.setRemoteDescription(m.answer); } catch (e) {} });
          await pc.setLocalDescription(await pc.createOffer());
        }
        await Promise.all(batch.map(x => gather(x.pc))); if (done) return;
        const offers = batch.map(x => ({ offer_id: x.id, offer: { type: 'offer', sdp: x.pc.localDescription.sdp } }));
        for (const S of openSocks()) send(S, { action: 'announce', info_hash: hash, peer_id: PEER, numwant: OFFERS, uploaded: 0, downloaded: 0, left: 1, event: 'started', offers });
        setTimeout(round, 6000);
      };
      round().catch(e => finish(e));
    });
  }
  // Connect to many phones serving `name` at once (the public lobby). onConn is called for each one found.
  async function scan(name, onConn, ms, offers) {
    ms = root.__P2P_SCANMS || ms || 8000; offers = offers || 12; const hash = hashOf(name);
    if (!(await ready(5000))) throw new Error('Can’t reach the internet matchmakers. Check your connection.');
    const pcs = []; let open = true;
    await Promise.all(Array.from({ length: offers }, async () => {
      const pc = new RTCPeerConnection({ iceServers: ICE }), dc = pc.createDataChannel('t', { ordered: true }), id = rid(20), x = { pc, id };
      pcs.push(x); dc.onopen = () => { if (!open) { try { pc.close(); } catch (e) {} return; } x.used = 1; const C = Object.assign(wrap(pc, dc), { open: true }); onConn(C); };
      T.dials.set(id, async m => { if (x.answered) return; x.answered = true; try { await pc.setRemoteDescription(m.answer); } catch (e) {} });
      await pc.setLocalDescription(await pc.createOffer());
    }));
    await Promise.all(pcs.map(x => gather(x.pc)));
    const list = pcs.map(x => ({ offer_id: x.id, offer: { type: 'offer', sdp: x.pc.localDescription.sdp } }));
    for (const S of openSocks()) send(S, { action: 'announce', info_hash: hash, peer_id: PEER, numwant: offers, uploaded: 0, downloaded: 0, left: 1, event: 'started', offers: list });
    await new Promise(r => setTimeout(r, ms)); open = false;
    for (const S of openSocks()) send(S, { action: 'announce', info_hash: hash, peer_id: PEER, numwant: 0, uploaded: 0, downloaded: 0, left: 1, event: 'stopped' });
    for (const x of pcs) { T.dials.delete(x.id); if (!x.used) try { x.pc.close(); } catch (e) {} }
  }
  // How many phones are serving each name (who's online). Resolves {name: count}, or null if the trackers can't say.
  async function online(names, ms) {
    if (!names.length) return {}; if (!(await ready(4000))) return null;
    const S = openSocks()[0], hs = names.map(hashOf);
    const files = await new Promise(res => { const t = setTimeout(() => { const i = T.scrapes.indexOf(got); if (i >= 0) T.scrapes.splice(i, 1); res(null); }, ms || 5000); const got = f => { clearTimeout(t); res(f); }; T.scrapes.push(got); send(S, { action: 'scrape', info_hash: hs }); });
    if (!files) return null; const out = {};
    names.forEach((n, i) => { const f = files[hs[i]] || files[binToHex(hs[i])] || {}; out[n] = (+f.complete || 0) + (+f.incomplete || 0); });
    return out;
  }

  /* ---------- the table, run on the host's phone (same rules the old server used) ---------- */
  const AI_NAMES = ['Big Mike', 'Aunt Pat', 'Uncle Ray', 'Keisha', 'Jerome', 'Tasha', 'Cedric', 'Brianna', 'Marcus', 'Dee Dee', 'Pops', 'Lil Tony'];
  const AWAY_MS = 90000, KEEP_MS = 6 * 3600e3;
  const clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
  const look = p => { if (!p.look) return null; try { const s = typeof p.look === 'string' ? p.look : JSON.stringify(p.look); return s.length <= 1500 ? JSON.parse(s) : null; } catch (e) { return null; } };
  const pid = v => { v = String(v || '').toLowerCase(); return /^[a-z0-9]{12,32}$/.test(v) ? v : ''; };
  const newCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 6; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
  function view(t, me, since, chatSince) {
    const now = Date.now();
    return { code: t.code, started: t.started, ended: !!t.ended, seed: t.seed, rules: t.rules, me,
      seats: t.seats.map(s => s ? { name: s.name, look: s.look || null, ai: !!s.ai, pid: s.pid || '', away: !s.ai && now - s.seen > AWAY_MS, ago: s.ai ? 0 : now - s.seen } : null),
      n: t.log.length, log: t.log.slice(Math.max(0, +since || 0)), chat: t.chat.filter(m => m.i >= (+chatSince || 0)), ci: t.ci };
  }
  function Host(t) {
    const H = { t, conns: new Set(), srv: null, mail: {} };
    const save = () => { try { localStorage.setItem('p2pT', JSON.stringify(t)); } catch (e) {} };
    const seatOf = tok => { tok = String(tok || ''); if (!tok) return -1; for (let i = 0; i < 4; i++) if (t.seats[i] && t.seats[i].tok === tok) return i; return -1; };
    H.handle = (op, p) => {
      // spectators: anyone can watch (the game from the host's seat), but can't play, chat or take a seat
      if (p && p.watch && (op === 'watch' || op === 'get')) { if (!t.started && op === 'watch' && t.ended) return { ok: false, error: 'That game is over.' }; return { ok: true, watch: true, table: view(t, 0, op === 'watch' ? 0 : p.since, op === 'watch' ? 0 : p.chatSince) }; }
      if (p && p.watch) return { ok: false, error: 'You’re just watching.' };
      let me = seatOf(p.tok);
      if (op === 'join') {
        if (me >= 0) { t.seats[me].seen = Date.now(); save(); return { ok: true, tok: t.seats[me].tok, table: view(t, me, 0, 0) }; }
        if (t.ended) return { ok: false, error: 'That game is over.' };
        if (t.started) { // the game's going: take a computer player's seat
          const s = [2, 1, 3].find(i => t.seats[i] && t.seats[i].ai); if (s === undefined) return { ok: false, error: 'That table is full of real people.' };
          const old = t.seats[s].name, nm = clean(p.name, 14) || 'Player';
          t.seats[s] = { name: nm, look: look(p), tok: rid(24), seen: Date.now(), pid: pid(p.pid), took: old };
          t.log.push({ t: 'human', s, i: t.log.length }); t.chat.push({ i: t.ci++, s, name: nm, text: '👋 Pulled up and took ' + old + '’s seat', at: Date.now() }); t.chat = t.chat.slice(-40);
          save(); H.poke(); H.lobbyCheck(); return { ok: true, tok: t.seats[s].tok, table: view(t, s, 0, 0) }; }
        const want = +p.seat, order = [want, 2, 1, 3].filter(s => s >= 1 && s <= 3), s = order.filter(i => !t.seats[i])[0];
        if (s === undefined) return { ok: false, error: 'That table is full.' };
        t.seats[s] = { name: clean(p.name, 14) || 'Player', look: look(p), tok: rid(24), seen: Date.now(), pid: pid(p.pid) };
        save(); H.lobbyCheck(); return { ok: true, tok: t.seats[s].tok, table: view(t, s, 0, 0) };
      }
      if (me < 0) return { ok: false, error: 'You’re not at this table.' };
      t.seats[me].seen = Date.now();
      if (op === 'get') return { ok: true, table: view(t, me, p.since, p.chatSince) };
      if (op === 'seat') {
        if (me !== 0 || t.started) return { ok: false, error: 'Only the host can move seats before the game.' };
        const from = +p.from, to = +p.to; if (!(from >= 1 && from <= 3 && to >= 1 && to <= 3) || !t.seats[from] || t.seats[to]) return { ok: false, error: 'Pick an empty seat.' };
        t.seats[to] = t.seats[from]; t.seats[from] = null; save(); return { ok: true, table: view(t, me, 0, 0) };
      }
      if (op === 'start') {
        if (me !== 0) return { ok: false, error: 'Only the host can start.' };
        if (!t.started) { t.started = true; t.seed = Math.floor(Math.random() * 2147483646) + 1;
          const used = t.seats.filter(Boolean).map(s => s.name), pool = AI_NAMES.filter(n => used.indexOf(n) < 0);
          for (let i = 1; i < 4; i++) if (!t.seats[i]) t.seats[i] = { name: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], ai: true, tok: rid(24), seen: Date.now() }; }
        save(); return { ok: true, table: view(t, me, 0, 0) };
      }
      if (op === 'act') {
        if (!t.started || t.ended) return { ok: false, error: 'The game isn’t running.' };
        let a = p.a; try { if (typeof a === 'string') a = JSON.parse(a); } catch (e) { a = null; }
        if (!a || typeof a !== 'object' || JSON.stringify(a).length > 600) return { ok: false, error: 'Bad move.' };
        const n = +p.n; if (n !== t.log.length) return { ok: false, stale: true, table: view(t, me, n, 1e9) };
        const s = +a.s; if (!(s >= 0 && s < 4)) return { ok: false, error: 'Bad seat.' };
        const kind = String(a.t || '');
        if (kind === 'ai') { if (me !== 0) return { ok: false, error: 'Only the host can do that.' }; t.seats[s].ai = true; }
        else if (kind === 'human') { if (s !== me) return { ok: false, error: 'That’s not your seat.' }; t.seats[s].ai = false; }
        else if (s !== me && !(me === 0 && t.seats[s].ai)) return { ok: false, error: 'It’s not your seat.' };
        a.i = n; t.log.push(a); save(); H.poke(); return { ok: true, n: t.log.length };
      }
      if (op === 'chat') {
        const text = clean(p.text, 200); if (!text) return { ok: false, error: 'Type a message.' };
        t.chat.push({ i: t.ci++, s: me, name: t.seats[me].name, text, at: Date.now() }); t.chat = t.chat.slice(-40);
        save(); H.poke(); return { ok: true, table: view(t, me, 1e9, p.chatSince) };
      }
      if (op === 'sig') { // voice/video chat notes between phones at this table
        const box = H.mail; if (p.to !== undefined && p.data) { const to = +p.to; if (!(to >= 0 && to < 4) || to === me) return { ok: false, error: 'Bad seat.' }; const d = String(p.data); if (d.length > 20000) return { ok: false, error: 'Too big.' };
          const q = box[to] || (box[to] = []); q.push({ f: me, d }); while (q.length > 60) q.shift(); }
        const mine = box[me] || []; box[me] = []; return { ok: true, me, msgs: mine };
      }
      if (op === 'end') { if (me === 0) { t.ended = true; save(); H.poke(); H.lobbyCheck(); } return { ok: true }; }
      if (op === 'leave') { if (!t.started) { if (me === 0) t.ended = true; else t.seats[me] = null; } else t.seats[me].seen = 0; save(); H.poke(); H.lobbyCheck(); return { ok: true }; }
      return { ok: false, error: 'Unknown request.' };
    };
    // the public lobby: any table with a computer player (or an open seat) shows up, and anyone can take that seat
    H.info = () => { const now = Date.now(), st = t.seats.map(x => !x ? 'open' : x.ai ? 'bot' : now - x.seen > AWAY_MS ? 'away' : 'live');
      return { ok: true, code: t.code, host: t.seats[0].name, rules: t.rules, started: t.started, solo: !!t.solo, live: st.filter(x => x === 'live' || x === 'away').length, bots: st.filter(x => x === 'bot').length, open: st.filter(x => x === 'open').length,
        names: t.seats.map(x => x ? x.name : ''), pids: t.seats.map(x => x && !x.ai ? x.pid || '' : ''), full: st.filter(x => x === 'bot' || x === 'open').length === 0, seats: st, hands: t.log.filter(a => a.t === 'deal' || a.t === 'shuffle').length, at: t.at }; };
    H.lobbyCheck = () => { const want = !t.ended; // full tables show too, so people can watch
      if (want && !H.lob) H.lob = serve('lobby', C => { setTimeout(() => C.close(), 15000); C.onrequest = op => op === 'info' ? H.info() : { ok: false }; });
      else if (!want && H.lob) { H.lob.stop(); H.lob = null; } };
    H.poke = () => { for (const C of H.conns) C.send({ push: 'poke' }); }; // tell guests to look now instead of waiting
    H.listen = () => { H.lobbyCheck(); if (H.srv) return; H.srv = serve('table:' + t.code, C => { H.conns.add(C); C.onclose = () => H.conns.delete(C); C.onrequest = (op, p) => H.handle(op, p); }); };
    H.stop = () => { if (H.lob) { H.lob.stop(); H.lob = null; } if (H.srv) H.srv.stop(); H.srv = null; setTimeout(() => { for (const C of H.conns) C.close(); H.conns.clear(); }, 4000); try { localStorage.removeItem('p2pT'); } catch (e) {} };
    return H;
  }
  function hostNew(p) {
    const t = { code: newCode(), at: Date.now(), started: false, solo: !!p.solo, seed: 0, rules: (() => { try { return typeof p.rules === 'string' ? JSON.parse(p.rules) : p.rules || {}; } catch (e) { return {}; } })(), log: [], chat: [], ci: 0,
      seats: [{ name: clean(p.name, 14) || 'Host', look: look(p), tok: rid(24), seen: Date.now(), pid: pid(p.pid) }, null, null, null] };
    const H = Host(t); try { localStorage.setItem('p2pT', JSON.stringify(t)); } catch (e) {} H.listen();
    return { H, tok: t.seats[0].tok, table: view(t, 0, 0, 0) };
  }
  function hostResume(code) { let t = null; try { t = JSON.parse(localStorage.getItem('p2pT') || 'null'); } catch (e) {} if (!t || t.code !== code || Date.now() - t.at > KEEP_MS) return null; const H = Host(t); H.listen(); return H; }

  const readyNow = () => openSocks().length > 0;
  root.P2P = { ready, readyNow, scan, serve, dial, online, hostNew, hostResume, isP2PCode: c => /^[A-Z0-9]{6}$/.test(String(c || '')), _sha1: sha1, _T: T, TRACKERS };
})(window);
