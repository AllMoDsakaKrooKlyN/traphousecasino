/* Trap House Casino: the fast game server.
   Check-ins (who's online), friend status, invites and the owner's gifts run here. Everything else (Google sign-in,
   saved progress, payments, gift codes) is passed straight through to the original Google server, so nobody loses anything.
   If this server is down or the day gets too busy, the app goes back to the Google servers by itself, and both share one player pool. */
import { moved, MOVED, seenMark } from './moved.js';
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: CORS });
// Encryption: a save is stored under a fingerprint of the player's sign-in key and locked with a key made from it,
// so the stored data alone (without the player's own sign-in key) can't be read or tied to anybody. No emails are kept.
const te = new TextEncoder(), td = new TextDecoder();
const b64 = b => { const u = new Uint8Array(b); let x = ''; for (let i = 0; i < u.length; i += 8192) x += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(x); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const sha = async s => b64(await crypto.subtle.digest('SHA-256', te.encode(s)));
const aes = async (tok, pep) => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', te.encode('key:' + (pep || '') + ':' + tok)), 'AES-GCM', false, ['encrypt', 'decrypt']);
const seal = async (o, tok, pep) => { const iv = crypto.getRandomValues(new Uint8Array(12)); return { v: 1, iv: b64(iv), ct: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aes(tok, pep), te.encode(JSON.stringify(o)))) }; };
const unseal = async (r, tok, pep) => JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(r.iv) }, await aes(tok, pep), unb64(r.ct))));
const MINE = new Set(['tvHere', 'tvList', 'ping', 'hi', 'fstat', 'finv', 'fgift', 'fsend', 'lbPut', 'lbGet', 'islSet', 'islGet', 'islMine', 'tourGet', 'tourJoin', 'tourLeave', 'tourSet', 'srvClaim', 'srvStat', 'acctAll', 'pload', 'psave', 'devPub', 'devSign', 'modSign', 'bcPost', 'bcGet', 'bcClaim', 'lobSet', 'thCount', 'here', 'rpt', 'rptGet', 'bug', 'bugGet', 'bugDone', 'crewMine', 'hoodHome', 'crewHood', 'crewBlock', 'crewRoll', 'crewRollGet', 'crewTerr', 'crewCo', 'crewEnter', 'crewAlerts', 'crewStore', 'crewSell', 'crewBuy', 'crewUnsell', 'crewStorePub', 'crewList', 'crewMake', 'crewJoin', 'crewReq', 'crewLeave', 'crewKick', 'crewSet', 'crewAct', 'crewGet', 'crewTag', 'crewSay', 'wchat', 'pfPut', 'pfGet', 'jailCall', 'jailReqs', 'jailBail', 'jailCheck', 'srvWho', 'dvPost']);
const TH_ROOMS = ['in1', 'in2', 'dr1', 'dr2', 'bb1', 'lm1', 'ck1', 'pl1', 'cb1', 'cv1', 'cb2', 'cb3', 'ar1', 'ph1', 'ph2', 'ph3', 'st1', 'in3', 'bw1', 'es1', 'es2', 'hg1', 'mr1', 'ring1', 'arena1', 'lt1'], TH_CAP = { lt1: 24, pl1: 40, cv1: 30, st1: 60, cb1: 60, cb2: 60, cb3: 60, mr1: 200, ring1: 60, arena1: 100 };

export default {
  async fetch(req, env) {
    // spending cap: count this request; while the monthly cap is hit, answer "full" here without waking the hub (phones then use the free Google server)
    const G = globalThis.__cap || (globalThis.__cap = { n: 0, off: false, chk: 0 }); G.n++;
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url); let p = Object.fromEntries(url.searchParams);
    if (req.method === 'POST') { try { const t = await req.text(); if (t) p = Object.assign(p, JSON.parse(t)); } catch (e) {} }
    if ((req.headers.get('Upgrade') || '').toLowerCase() === 'websocket') { if (G.off && Date.now() - G.chk < 300000) return new Response('capped', { status: 503 }); return env.HUB.get(env.HUB.idFromName('main')).fetch(req); }
    const op = String(p.op || '');
    if (G.off && Date.now() - G.chk < 300000 && op !== 'srvStat') return json({ ok: false, error: 'full', full: true });
    const hubFetch = async body => { body._wn = G.n; G.n = 0; const r = await env.HUB.get(env.HUB.idFromName('main')).fetch('https://hub/', { method: 'POST', body: JSON.stringify(body) }); G.off = r.headers.get('x-cap') === '1'; G.chk = Date.now(); return r; };
    // voice & video: relay servers (Cloudflare TURN) so phones can reach each other on any Wi-Fi or cell network. Needs the TURN_KEY_ID and TURN_KEY_API_TOKEN secrets; without them it answers with nothing and phones use the free meeting-point servers only
    if (op === 'ice') { const now = Date.now(); if (!env.TURN_KEY_ID || !env.TURN_KEY_API_TOKEN) return json({ ok: true, iceServers: [] });
      if (!globalThis.__ice || now - globalThis.__ice.at > 3600000) { try { const r = await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/' + env.TURN_KEY_ID + '/credentials/generate-ice-servers', { method: 'POST', headers: { Authorization: 'Bearer ' + env.TURN_KEY_API_TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify({ ttl: 86400 }) }); const j = await r.json(); if (j && j.iceServers) globalThis.__ice = { at: now, s: j.iceServers }; } catch (e) {} }
      return json({ ok: true, iceServers: (globalThis.__ice && globalThis.__ice.s) || [] }); }
    if (req.method === 'GET' && p.get) return page(p, env);
    if (req.method === 'GET' && p.code && p.state && !p.op) { // coming back from Google's sign-in page
      const j = await hubFetch({ op: 'gcb', code: p.code, state: p.state }).then(r => r.json()).catch(() => ({ ok: false }));
      return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Trap House Casino</title><div style="font-family:system-ui;text-align:center;padding:40px;background:#140d22;color:#f4efff;min-height:100vh"><h2>' + (j.ok ? '✅ You’re signed in' : '⚠️ ' + String(j.error || 'Sign-in didn’t finish.').replace(/[<>&]/g, '')) + '</h2><p>' + (j.ok ? 'Go back to Trap House Casino. It finishes by itself.' : 'Go back to the game and try again.') + '</p></div>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }
    if (MOVED.has(op)) return hubFetch(p);
    if (!MINE.has(op)) { if (p.via === 'g') return json({ ok: false, error: 'Unknown request.' }); p.via = 'c'; // pass it through to Google (accounts, saves, payments, codes, old tables)
      try { const r = req.method === 'POST' ? await fetch(env.GOOGLE_URL, { method: 'POST', body: JSON.stringify(p), redirect: 'follow' }) : await fetch(env.GOOGLE_URL + '?' + new URLSearchParams(p).toString(), { redirect: 'follow' }); return new Response(await r.text(), { headers: CORS }); }
      catch (e) { return json({ ok: false, error: 'The main server didn’t answer.' }); }
    }
    if (op === 'tvHere' || op === 'tvList') { const ip = String(req.headers.get('cf-connecting-ip') || ''); p.net = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip; } // TVs on the same Wi-Fi share one internet address
    return hubFetch(p);
  }
};

// pages that open in a browser: the app download (newest build on the game website), its version, and "thanks for paying"
async function page(p, env) {
  const html = (h, t) => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + (t || 'Trap House Casino') + '</title>' + h, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  const app = async () => { try { const a = await (await fetch('https://allmodsakakrooklyn.github.io/traphousecasino/app.json?t=' + Math.floor(Date.now() / 60000), { cf: { cacheTtl: 60 } })).json(); const m = String(a.file || '').match(/(\d+)\.apk$/i); return m ? { n: +m[1], file: a.file, url: 'https://allmodsakakrooklyn.github.io/traphousecasino/app/' + (a.path || ('TrapHouseCasino-' + m[1] + '.apk')) } : null; } catch (e) { return null; } };
  if (p.get === 'appver') { const a = await app(); return json({ ok: true, id: '', file: a ? a.file : '', n: a ? a.n : 0, url: a ? a.url : '', drive: '', err: a ? '' : 'no app.json' }); }
  if (p.get === 'paid') return html('<div style="font-family:system-ui;text-align:center;padding:40px"><h2>Thanks!</h2><p>Go back to Trap House Casino. Your coins show up as soon as the payment clears.</p></div>');
  if (p.get === 'app') { const a = await app(), code = String(p.join || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const open = code ? 'intent://join/' + code + '#Intent;scheme=bidwhist;package=com.allmods.bidwhist;' + (a ? 'S.browser_fallback_url=' + encodeURIComponent(a.url) + ';' : '') + 'end' : '';
    return html('<style>body{font-family:system-ui,sans-serif;text-align:center;padding:28px 18px;background:#140d22;color:#f4efff}p{color:#cbbfe6;max-width:360px;margin:8px auto}a.b{display:block;margin:14px auto;max-width:330px;padding:16px;border-radius:14px;color:#1b1030;text-decoration:none;font-weight:800;font-size:18px;background:#ffd35a}a.g{background:#7ee0a1}small{color:#9d8fc0}</style><h2>🎲 Trap House Casino</h2>' +
      (code ? '<p>You’re invited to table <b style="color:#ffd35a;letter-spacing:3px">' + e(code) + '</b></p>' : '') + (open ? '<a class="b g" href="' + e(open) + '">Open the table in Trap House Casino</a>' : '') +
      (a ? '<a class="b" href="' + e(a.url) + '">Download Trap House Casino for Android</a><p><small>After it downloads, open the file and tap <b>Install</b>.</small></p>' : '<p>The app isn’t uploaded yet.</p>')); }
  return json({ ok: false, error: 'Unknown page.' });
}

// One hub keeps everybody's check-ins in memory (fast) and the gifts and the owner key on disk (safe).
export class Hub {
  constructor(state, env) { this.state = state; this.env = env; this.on = new Map(); this.inv = new Map(); this.day = ''; this.hits = 0; }
  // the owner key is kept only as a fingerprint (an old plain copy is swapped for one the first time it's used)
  async keyOk(key) { const have = await this.state.storage.get('key'); if (!have || !key) return false; if (have === key) { await this.state.storage.put('key', 'h:' + await sha('owner:' + key)); return true; } return have === 'h:' + await sha('owner:' + key); }
  async devKey() { let k = await this.state.storage.get('devkey'); if (!k) { const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); k = { pub: await crypto.subtle.exportKey('jwk', kp.publicKey), priv: await crypto.subtle.exportKey('jwk', kp.privateKey) }; await this.state.storage.put('devkey', k); } return k; }
  async isOwner(tok) { this.own = this.own || new Map(); const c = this.own.get(tok); if (c && Date.now() - c.at < 10 * 60000) return c.owner;
    const mig = await this.state.storage.get('mig'); if (mig && mig.ready) { const r = await moved(this, 'acctN', { tok }, Date.now()).then(x => x.json()).catch(() => null); const owner = !!(r && r.ok); this.own.set(tok, { owner, at: Date.now() }); return owner; }
    let owner = false; try { const r = await fetch(this.env.GOOGLE_URL + '?' + new URLSearchParams({ op: 'pload', tok, via: 'c' }), { redirect: 'follow' }); const g = await r.json(); owner = !!(g.ok && g.owner); } catch (e) {}
    this.own.set(tok, { owner, at: Date.now() }); return owner; }
  // ---------- theaters & drive-ins: one websocket per person (text chat only, up to 100 a room, nothing saved) ----------
  fightPub(F) { return { st: F.st, kind: F.kind, f: F.f.map(x => ({ i: x.i, name: x.name })), c: F.c, pot: F.pot || 0, side: [0, 1].map(s => F.bets.filter(b => b.on === s).reduce((a, b) => a + b.amt, 0)), n: F.bets.length, win: F.win || 0, how: F.how || '' }; }
  // the fight's over: the people who bet on the winner split the whole pot by how much they put in (if nobody bet on the loser, everybody gets their money back)
  fightEnd(room, F, winner, how) { const wi = F.f.findIndex(x => x.i === winner), pot = F.bets.reduce((a, b) => a + b.amt, 0), winSide = F.bets.filter(b => b.on === wi).reduce((a, b) => a + b.amt, 0), refund = wi < 0 || !winSide || winSide === pot;
    const pay = new Map(); for (const b of F.bets) pay.set(b.i, refund ? b.amt : b.on === wi ? Math.floor(pot * b.amt / winSide) : 0);
    for (const w of this.state.getWebSockets(room)) { const x = w.deserializeAttachment(); if (x && pay.has(x.i)) { try { w.send(JSON.stringify({ t: 'paid', n: pay.get(x.i), refund, won: !refund && pay.get(x.i) > 0 })); } catch (e) {} } }
    F.st = 'done'; F.win = winner; F.how = how; F.at = Date.now(); F.pot = pot; this.thBroadcast(room, { t: 'fight', s: this.fightPub(F) }); F.bets = []; }
  thBroadcast(room, obj, skip) { const msg = JSON.stringify(obj); for (const w of this.state.getWebSockets(room)) if (w !== skip) { try { w.send(msg); } catch (e) {} } }
  thRoster(room) { return this.state.getWebSockets(room).map(w => w.deserializeAttachment()).filter(x => x && x.pid).map(x => { const q = this.thPos && this.thPos[room] && this.thPos[room].get(x.i); return { i: x.i, pid: x.pid, name: x.name, car: x.car, look: x.look, p: q || null }; }); }
  async webSocketMessage(ws, raw) {
    if (this.env.ROLE !== 'rooms') await this.capTick(Date.now(), 0.05, 0);
    let m; try { m = JSON.parse(String(raw).slice(0, 14000)); } catch (e) { return; } const me = ws.deserializeAttachment() || {}, room = me.room, now = Date.now(), clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
    if (!room) return;
    if (m.t === 'join' && !me.pid) { const pid = String(m.pid || '').toLowerCase(); if (!/^[a-z0-9]{12,32}$/.test(pid)) { ws.close(1008, 'bad id'); return; }
      for (const w of this.state.getWebSockets(room)) { const x = w.deserializeAttachment(); if (w !== ws && x && x.pid === pid) { try { w.close(1000, 'again'); } catch (e) {} } } // same player twice: keep the new one
      let ni = (await this.state.storage.get('thn_' + room)) || 0; ni++; await this.state.storage.put('thn_' + room, ni);
      const x = { room, i: ni, pid, name: clean(m.name, 14) || 'Player', car: String(m.car || '').slice(0, 1500), look: String(m.look || '').slice(0, 2600), at: now }; ws.serializeAttachment(x);
      this.thChat = this.thChat || {}; ws.send(JSON.stringify({ t: 'hi', you: x.i, roster: this.thRoster(room), chat: (this.thChat[room] || []).slice(-25), fight: this.fights && this.fights[room] ? this.fightPub(this.fights[room]) : null, lob: this.lob || (await this.state.storage.get('lob')) || {} }));
      this.thBroadcast(room, { t: 'add', p: { i: x.i, pid: x.pid, name: x.name, car: x.car, look: x.look } }, ws);
      // the cops: in the casino lot, only when the game is busy (200+ on), and only once every 2 to 3 days
      if (room === 'pl1') { const online = [...this.on.values()].filter(v => now - v.at < 4 * 60000).length, nextCop = (await this.state.storage.get('copNext')) || 0;
        if (online >= 200 && now >= nextCop) { const W = this.state.getWebSockets('pl1').map(w => w.deserializeAttachment()).filter(a => a && a.pid); if (W.length >= 3) { const v = W[Math.floor(Math.random() * W.length)], c = { pid: v.pid, name: v.name, at: now };
          await this.state.storage.put('copNext', now + (48 + Math.random() * 24) * 3600e3); this.thBroadcast('pl1', { t: 'cop', c }); } } }
      return; }
    if (!me.pid) return;
    if (m.t === 'say') { if (now - (me.last || 0) < 700) return; me.last = now; ws.serializeAttachment(me); const text = clean(m.text, 200); if (!text) return;
      this.thChat = this.thChat || {}; const L = this.thChat[room] || (this.thChat[room] = []); const c = { i: me.i, name: me.name, text, at: now }; L.push(c); if (L.length > 40) L.shift(); this.thBroadcast(room, { t: 'chat', c }); return; }
    if (m.t === 'ping') { try { ws.send('{"t":"pong"}'); } catch (e) {} }
    // the Strip: everybody's car and where they're standing, passed along (at most ~8 a second each, nothing saved)
    // walking around any room: where you are and which way you face (about 8 a second), and what you just did (punch, kick, pass the blunt…)
    this.thLp = this.thLp || new WeakMap();
    if (m.t === 'sig' && me.pid) { this.thSg = this.thSg || new WeakMap(); const q = (this.thSg.get(ws) || []).filter(t => now - t < 1000); if (q.length >= 30) return; q.push(now); this.thSg.set(ws, q); const to = Math.floor(+m.to) || 0, d = String(m.d || '').slice(0, 12000); for (const w of this.state.getWebSockets(room)) { const x = w.deserializeAttachment(); if (x && x.i === to) { try { w.send(JSON.stringify({ t: 'sig', i: me.i, d })); } catch (e) {} break; } } return; } // voice chat: pass the connection notes to one person
    if (m.t === 'look' && me.pid) { if (now - (me.lk || 0) < 3000) return; me.lk = now; me.look = String(m.look || '').slice(0, 2600); ws.serializeAttachment(me); this.thBroadcast(room, { t: 'look', i: me.i, look: me.look }, ws); return; }
    // Block Party laser tag: the game's host runs the computer players and shares where they are (numbers only)
    if (m.t === 'bots' && room === 'lt1') { if (now - ((this.thLbt && this.thLbt.get(ws)) || 0) < 90) return; (this.thLbt = this.thLbt || new WeakMap()).set(ws, now); const b = Array.isArray(m.b) ? m.b.slice(0, 16).map(r => (Array.isArray(r) ? r.slice(0, 8) : []).map(v => Math.round(Math.max(-9999, Math.min(9999, +v || 0)) * 100) / 100)) : []; this.thBroadcast(room, { t: 'bots', i: me.i, b }, ws); return; }
    if (m.t === 'pos') { if (now - (this.thLp.get(ws) || 0) < 100) return; this.thLp.set(ws, now); const n = v => Math.round(Math.max(-999, Math.min(999, +v || 0)) * 100) / 100, q = { x: n(m.x), y: n(m.y), z: n(m.z), h: n(m.h), v: n(m.v), w: String(m.w || '').slice(0, 12) };
      this.thPos = this.thPos || {}; (this.thPos[room] = this.thPos[room] || new Map()).set(me.i, q); this.thBroadcast(room, Object.assign({ t: 'pos', i: me.i }, q), ws); return; }
    // ---------- a fight in the gym or the Arena: two fighters, their cornermen, and people betting on it ----------
    if (m.t === 'fight' && (room === 'ring1' || room === 'arena1')) { this.fights = this.fights || {}; let F = this.fights[room]; if (!F || F.st === 'done' && now - F.at > 20000) F = this.fights[room] = { st: 'open', f: [], c: [], bets: [], kind: 'mma', at: now };
      const here = i => this.state.getWebSockets(room).some(w => { const x = w.deserializeAttachment(); return x && x.i === i; }); F.f = F.f.filter(x => here(x.i)); F.c = F.c.filter(x => here(x.i)); if (F.st === 'live' && F.f.length < 2) { this.fightEnd(room, F, F.f[0] ? F.f[0].i : 0, 'forfeit'); return; }
      const k = String(m.k || ''); if (k === 'join' && F.st === 'open' && F.f.length < 2 && !F.f.some(x => x.i === me.i)) { F.c = F.c.filter(x => x.i !== me.i); F.f.push({ i: me.i, pid: me.pid, name: me.name }); if (m.kind === 'box' || m.kind === 'mma') F.kind = F.f.length === 1 ? m.kind : F.kind; }
      else if (k === 'corner' && F.f.some(x => x.i === +m.for) && F.c.filter(x => x.for === +m.for).length < 3 && !F.f.some(x => x.i === me.i)) { F.c = F.c.filter(x => x.i !== me.i); F.c.push({ i: me.i, name: me.name, for: +m.for }); }
      else if (k === 'leave') { if (F.st === 'live' && F.f.some(x => x.i === me.i)) { const o = F.f.find(x => x.i !== me.i); this.fightEnd(room, F, o ? o.i : 0, 'forfeit'); return; } F.f = F.f.filter(x => x.i !== me.i); F.c = F.c.filter(x => x.i !== me.i); }
      else if (k === 'start' && F.st === 'open' && F.f.length === 2 && F.f.some(x => x.i === me.i)) { F.st = 'live'; F.at = now; }
      else if (k === 'bet' && !(F.st === 'open' && F.f.length === 2 && !F.f.some(x => x.i === me.i))) { try { ws.send(JSON.stringify({ t: 'fightErr', e: 'Bets are closed. You got your money back.' })); } catch (e) {} return; }
      else if (k === 'bet' && F.st === 'open' && F.f.length === 2 && !F.f.some(x => x.i === me.i)) { const on = m.on === 1 ? 1 : 0, amt = Math.max(1, Math.min(5000000, Math.floor(+m.amt || 0))); if (F.bets.some(b => b.i === me.i)) { try { ws.send(JSON.stringify({ t: 'fightErr', e: 'You already got a bet in on this one.' })); } catch (e) {} return; } F.bets.push({ i: me.i, name: me.name, on, amt }); }
      F.pot = F.bets.reduce((a, b) => a + b.amt, 0); this.thBroadcast(room, { t: 'fight', s: this.fightPub(F) }); return; }
    if (m.t === 'act' && m.k === 'ko' && this.fights && this.fights[room] && this.fights[room].st === 'live') { const F = this.fights[room]; if (F.f.some(x => x.i === me.i) && F.f.some(x => x.i === +m.to)) this.fightEnd(room, F, +m.to, 'ko'); }
    if (m.t === 'act') { const K = { punch: 1, kick: 1, hit: 1, offer: 1, yes: 1, no: 1, emote: 1, down: 1, hp: 1, block: 1, ko: 1, dodge: 1, rob: 1, robd: 1 }; if (!K[m.k]) return; this.thLa = this.thLa || new WeakMap(); const anim = m.k === 'punch' || m.k === 'kick' || m.k === 'emote'; if (anim) { if (now - (this.thLa.get(ws) || 0) < 140) return; this.thLa.set(ws, now); } else { this.thLb = this.thLb || new WeakMap(); const q = (this.thLb.get(ws) || []).filter(t => now - t < 1000); if (q.length >= 12) return; q.push(now); this.thLb.set(ws, q); }
      this.thBroadcast(room, { t: 'act', i: me.i, k: m.k, to: Math.floor(+m.to) || 0, s: String(m.s || '').slice(0, 40), d: Math.round(+m.d || 0) }, ws); return; }
  }
  async webSocketClose(ws) { const me = ws.deserializeAttachment(); if (me && me.room && me.i) { if (this.thPos && this.thPos[me.room]) this.thPos[me.room].delete(me.i); this.thBroadcast(me.room, { t: 'del', i: me.i }, ws); } }
  async webSocketError(ws) { return this.webSocketClose(ws); }
  // ---------- crews: up to 100 people under one leader. A player is known here only by a fingerprint of their sign-in key
  // (plus the friend code and name they show), so nobody can act for somebody else.
  async crew(op, p, now, pid, clean) {
    const S = this.state.storage, tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false, error: 'Sign in first.' });
    const kh = await sha('crew:' + tok), mineId = await S.get('ck_' + kh), get = async id => id ? S.get('crew_' + id) : null;
    const idx = async () => (await S.get('crews')) || {}, lvlOf = pts => 1 + Math.floor(Math.sqrt((pts || 0) / 60));
    const sum = c => ({ id: c.id, name: c.name, tag: c.tag, em: c.em, col: c.col, ban: c.ban, locked: !!c.locked, auto: !!c.auto, n: c.mem.length, lead: (c.mem.find(m => m.kh === c.lead) || {}).name || '', pts: c.pts || 0, lvl: lvlOf(c.pts), turf: c.turf || '', pw: c.mem.reduce((a, m) => a + (m.pw || 0), 0), sp: !!c.storePub, ht: c.terr && c.terr.hostile ? 1 : 0, lk: (c.terr && c.terr.lock) || 'open', al: (c.terr && c.terr.allow) || [], dn: (c.terr && c.terr.deny) || [] });
    const save = async c => { await S.put('crew_' + c.id, c); const I = await idx(); I[c.id] = sum(c); await S.put('crews', I); };
    const pub = (c, me) => { const o = sum(c); o.mem = c.mem.map(m => ({ pid: m.pid, name: m.name, hs: m.hs || '', lead: m.kh === c.lead, at: m.at, pts: m.pts || 0, on: now - ((this.on.get(m.pid) || {}).at || 0) < 4 * 60000 })); o.motd = c.motd || ''; o.blk = c.blk || 0; o.chat = c.chat || []; o.wall = Object.entries(c.wall || {}).filter(([k]) => c.mem.some(m => m.pid === k)).map(([k, w]) => Object.assign({ pid: k }, w)); o.code = c.id; o.leader = !!me && me === c.lead; o.boss = o.leader || (!!me && (c.co || []).includes(me)); o.co = c.mem.filter(m => (c.co || []).includes(m.kh)).map(m => m.pid); o.terr = c.terr || {}; if (o.leader) o.req = (c.req || []).map(r => ({ pid: r.pid, name: r.name, at: r.at })); return o; };
    const me = { pid: pid(p.pid), name: clean(p.name, 14) || 'Player' };
    const take = async (c, who) => { c.mem.push({ kh, pid: who.pid, name: who.name, at: now, pts: 0 }); c.req = (c.req || []).filter(r => r.kh !== kh); await S.put('ck_' + kh, c.id); await save(c); };
    if (op === 'crewMine') { const c = await get(mineId); if (!c) { if (mineId) await S.delete('ck_' + kh); return json({ ok: true, crew: null }); } const m = c.mem.find(x => x.kh === kh), hs = clean(p.hs, 24), pw = Math.max(0, Math.min(5000, Math.floor(+p.pw || 0))); const cp = p.cp !== undefined ? String(p.cp).split(',').filter(x => /^[a-z0-9]{1,10}$/.test(x)).slice(0, 8).join(',') : undefined; if (m && me.pid && (m.name !== me.name || m.pid !== me.pid || (hs && m.hs !== hs) || (p.pw !== undefined && m.pw !== pw) || (cp !== undefined && m.cp !== cp))) { m.name = me.name; m.pid = me.pid; if (hs) m.hs = hs; if (p.pw !== undefined) m.pw = pw; if (cp !== undefined) m.cp = cp; await save(c); } return json({ ok: true, crew: pub(c, kh) }); }
    if (op === 'crewGet') { const c = await get(String(p.id || '').toUpperCase()); if (!c) return json({ ok: false, error: 'No crew with that code.' }); const o = sum(c); o.mem = c.mem.map(m => ({ name: m.name, lead: m.kh === c.lead })); return json({ ok: true, crew: o }); }
    // the neighborhood: every crew gets its own block, lined up in the order the crews were started (the owner's crew first)
    // ---------- people with no crew live in the empty houses on crew blocks. When a crew grows and needs the house, they get moved
    // to the next closest empty house (they keep everything) and get told. ----------
    const resFit = async () => { const I = await idx(), ord = ((await S.get('hoodOrd')) || []).filter(id => I[id]); let carry = [];
      for (const id of ord) { const L = ((await S.get('res_' + id)) || []).concat(carry), room = Math.max(0, 25 - (I[id].n || 0)); carry = L.slice(room); const keep = L.slice(0, room), was = (await S.get('res_' + id)) || [];
        for (const r of carry) if (was.some(x => x.pid === r.pid)) { await S.put('resMv_' + r.pid, { from: I[id].turf || I[id].name, at: now }); }
        if (JSON.stringify(keep) !== JSON.stringify(was)) await S.put('res_' + id, keep); for (const r of keep) await S.put('resAt_' + r.pid, id); }
      for (const r of carry) await S.delete('resAt_' + r.pid); return ord; };
    if (op === 'hoodHome') { if (!me.pid) return json({ ok: false, error: 'Bad player id.' }); if (mineId && await get(mineId)) { const was = await S.get('resAt_' + me.pid); if (was) { const L = ((await S.get('res_' + was)) || []).filter(r => r.pid !== me.pid); await S.put('res_' + was, L); await S.delete('resAt_' + me.pid); } return json({ ok: true, id: mineId, crew: true }); }
      const ord = await resFit(); let at = await S.get('resAt_' + me.pid); const I = await idx();
      if (!at || !I[at]) { for (const id of ord) { const L = (await S.get('res_' + id)) || []; if (L.length + (I[id].n || 0) < 25) { L.push({ pid: me.pid, name: me.name, hs: clean(p.hs, 24), at: now }); await S.put('res_' + id, L); await S.put('resAt_' + me.pid, id); at = id; break; } } }
      else { const L = (await S.get('res_' + at)) || [], r = L.find(x => x.pid === me.pid); if (r && (r.name !== me.name || (p.hs && r.hs !== clean(p.hs, 24)))) { r.name = me.name; if (p.hs) r.hs = clean(p.hs, 24); await S.put('res_' + at, L); } }
      const mv = await S.get('resMv_' + me.pid); if (mv) await S.delete('resMv_' + me.pid); return json({ ok: true, id: at || '', moved: mv || null }); }
    if (op === 'crewHood') { const I = await idx(); let ord = ((await S.get('hoodOrd')) || []).filter(id => I[id]); const was = ord.join(); for (const id of Object.keys(I)) if (!ord.includes(id)) ord.push(id);
      if (mineId && I[mineId] && await this.isOwner(tok) && (await S.get('hoodDev')) !== mineId) await S.put('hoodDev', mineId); const dev = await S.get('hoodDev'); if (dev && I[dev] && ord[0] !== dev) ord = [dev].concat(ord.filter(id => id !== dev)); if (ord.join() !== was) await S.put('hoodOrd', ord);
      return json({ ok: true, list: ord.map(id => { const c = I[id]; return { id, name: c.name, tag: c.tag, em: c.em, col: c.col, lvl: c.lvl, turf: c.turf, n: c.n, pw: c.pw || 0, ht: c.ht ? 1 : 0, al: c.al || [], dn: c.dn || [], lk: c.lk || 'open', dev: id === dev ? 1 : 0 }; }), mine: I[mineId] ? mineId : '' }); }
    if (op === 'crewBlock') { const c = await get(String(p.id || '').toUpperCase().replace(/[^A-Z0-9]/g, '')); if (!c) return json({ ok: false, error: 'No crew with that code.' }); const o = sum(c); await resFit(); o.res = ((await S.get('res_' + c.id)) || []).map(r => { const w = this.on.get(r.pid) || {}, on = now - (w.at || 0) < 4 * 60000; return { pid: r.pid, name: r.name, hs: r.hs || '', on, sq: 1 }; });
      o.mem = c.mem.map(m => { const w = this.on.get(m.pid) || {}, on = now - (w.at || 0) < 4 * 60000; return { pid: m.pid, name: m.name, hs: m.hs || '', lead: m.kh === c.lead, at: m.at, on, hw: on ? w.hw || '' : '', hn: on ? w.hn || 0 : 0, pw: m.pw || 0, cp: m.cp || '' }; }); return json({ ok: true, crew: o }); }
    // somebody drove or walked onto a crew's block. Not welcome there? The crew's leader and co-leaders get told
    if (op === 'crewEnter') { const tid = String(p.id || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), t = await get(tid); if (!t || tid === mineId) return json({ ok: true, welcome: true }); const T2 = t.terr || {}, from = mineId || '', bad = (T2.deny || []).includes(from) || (T2.hostile && !(T2.allow || []).includes(from));
      if (bad) { const fc = from ? await get(from) : null; t.alerts = (t.alerts || []).filter(a => now - a.at < 3600e3).slice(-30); if (!t.alerts.some(a => a.who === me.pid && now - a.at < 120000)) { t.alerts.push({ who: me.pid, name: me.name, crew: fc ? '[' + fc.tag + '] ' + fc.name : 'no crew', at: now }); await S.put('crew_' + t.id, t); } }
      return json({ ok: true, welcome: !bad }); }
    if (op === 'crewAlerts') { const c = await get(mineId); if (!c) return json({ ok: true, list: [] }); const boss = c.lead === kh || (c.co || []).includes(kh); if (!boss) return json({ ok: true, list: [] }); const since = +p.since || 0; return json({ ok: true, list: (c.alerts || []).filter(a => a.at > since && now - a.at < 3600e3) }); }
    // rolling as a crew: the leader is the destination. Wherever the leader goes (a social spot), the crew gets sent there
    if (op === 'crewRoll' || op === 'crewRollGet') { const c = await get(mineId); if (!c) return json({ ok: true, roll: null }); if (op === 'crewRollGet') return json({ ok: true, roll: c.roll && now - c.roll.at < 10 * 60000 ? c.roll : null, lead: c.lead === kh || (c.co || []).includes(kh), terr: c.terr || {}, co: c.mem.filter(m => (c.co || []).includes(m.kh)).map(m => m.pid) });
      if (c.lead !== kh && !(c.co || []).includes(kh)) return json({ ok: false, error: 'Only the leader calls the roll.' }); const room = String(p.room || ''); c.roll = /^[a-z0-9_]{2,12}$/i.test(room) ? { room, at: now, by: me.name, nm: clean(p.nm, 40) } : null; await save(c); return json({ ok: true, roll: c.roll }); }
    // the crew store on the block: members put up things they don't want, crew members buy them (and other crews too, if the leader opens it up)
    if (op.startsWith('crewSto') || op === 'crewSell' || op === 'crewBuy' || op === 'crewUnsell') { const sid = String(p.id || mineId || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), c = await get(sid); if (!c) return json({ ok: false, error: 'No crew store here.' });
      const member = c.mem.some(m => m.kh === kh), key = 'cs_' + c.id, L = (await S.get(key)) || [];
      if (op === 'crewStore') { if (!member && !c.storePub) return json({ ok: false, error: 'This crew only sells to its own people.' }); return json({ ok: true, list: L.map(x => ({ k: x.k, cat: x.cat, v: x.v, nm: x.nm, price: x.price, seller: x.seller, mine: x.kh === kh, at: x.at })), pub: !!c.storePub, member, leader: c.lead === kh || (c.co || []).includes(kh) }); }
      if (op === 'crewStorePub') { if (c.lead !== kh && !(c.co || []).includes(kh)) return json({ ok: false, error: 'Only the leader can do that.' }); c.storePub = !!p.on; await save(c); return json({ ok: true, pub: c.storePub }); }
      if (op === 'crewSell') { if (!member) return json({ ok: false, error: 'Only crew members can sell here.' }); const cat = clean(p.cat, 20), v = clean(p.v, 40), price = Math.floor(+p.price || 0); if (!cat || !v) return json({ ok: false, error: 'Pick something to sell.' }); if (!(price >= 1 && price <= 50000000)) return json({ ok: false, error: 'Put a price on it (1 to 50,000,000 coins).' });
        if (L.length >= 60) return json({ ok: false, error: 'The store is full. Wait for something to sell.' }); if (L.filter(x => x.kh === kh).length >= 8) return json({ ok: false, error: 'You already have 8 things up for sale.' });
        const it = { k: [...crypto.getRandomValues(new Uint8Array(6))].map(b => b.toString(16).padStart(2, '0')).join(''), cat, v, nm: clean(p.nm, 40) || v, price, seller: me.name, spid: me.pid, kh, at: now }; L.push(it); await S.put(key, L); return json({ ok: true, k: it.k }); }
      const i = L.findIndex(x => x.k === String(p.k || '')); if (i < 0) return json({ ok: false, error: 'That one’s gone already.' }); const it = L[i];
      if (op === 'crewUnsell') { if (it.kh !== kh && c.lead !== kh && !(c.co || []).includes(kh)) return json({ ok: false, error: 'That’s not yours.' }); L.splice(i, 1); await S.put(key, L); if (it.kh !== kh && it.spid) { const G = (await S.get('g_' + it.spid)) || []; G.push({ reward: 'item:' + it.cat + ':' + it.v, at: now }); await S.put('g_' + it.spid, G.slice(-20)); } return json({ ok: true, item: it.kh === kh ? 'item:' + it.cat + ':' + it.v : '' }); }
      if (op === 'crewBuy') { if (!member && !c.storePub) return json({ ok: false, error: 'This crew only sells to its own people.' }); if (it.kh === kh) return json({ ok: false, error: 'That’s yours. Take it down instead.' }); L.splice(i, 1); await S.put(key, L);
        if (it.spid) { const G = (await S.get('g_' + it.spid)) || []; G.push({ reward: 'coins:' + it.price, at: now }); await S.put('g_' + it.spid, G.slice(-20)); } return json({ ok: true, item: 'item:' + it.cat + ':' + it.v, price: it.price }); } }
    if (op === 'crewList') { const q = clean(p.q, 20).toLowerCase(), L = Object.values(await idx()).filter(c => !c.locked && c.n < 100 && (!q || c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q))).sort((a, b) => b.pts - a.pts || b.n - a.n).slice(0, 60); return json({ ok: true, list: L }); }
    if (op === 'crewMake') { if (mineId && await get(mineId)) return json({ ok: false, error: 'Leave your crew first.' }); if (!me.pid) return json({ ok: false, error: 'Bad player id.' });
      const name = clean(p.crew, 22), tag = clean(p.tag, 4).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (name.length < 3) return json({ ok: false, error: 'Give the crew a name (3+ letters).' }); if (tag.length < 2) return json({ ok: false, error: 'Give the crew a 2–4 letter tag.' });
      const I = await idx(); if (Object.values(I).some(c => c.name.toLowerCase() === name.toLowerCase())) return json({ ok: false, error: 'That crew name is taken.' });
      let id = ''; do { id = [...crypto.getRandomValues(new Uint8Array(6))].map(b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join(''); } while (I[id]);
      const c = { id, name, tag, em: clean(p.em, 8) || '👑', col: /^#[0-9a-f]{6}$/i.test(p.col) ? p.col : '#ffcc33', ban: clean(p.ban, 24) || 'flames', locked: !!p.locked, auto: p.auto !== false && p.auto !== 0, lead: kh, mem: [], req: [], pts: 0, made: now, turf: clean(p.turf, 22) || name + ' Block', motd: '' };
      await take(c, me); return json({ ok: true, crew: pub(c, kh) }); }
    if (op === 'crewJoin') { if (mineId && await get(mineId)) return json({ ok: false, error: 'You’re already in a crew. Leave it first.' }); if (!me.pid) return json({ ok: false, error: 'Bad player id.' });
      const c = await get(String(p.id || '').toUpperCase()); if (!c) return json({ ok: false, error: 'No crew with that code.' }); if (c.mem.length >= 100) return json({ ok: false, error: 'That crew is full (100).' });
      if (c.auto && !c.locked) { await take(c, me); return json({ ok: true, joined: true, crew: pub(c, kh) }); }
      c.req = (c.req || []).filter(r => r.kh !== kh); c.req.push({ kh, pid: me.pid, name: me.name, at: now }); if (c.req.length > 60) c.req.shift(); await save(c); return json({ ok: true, asked: true }); }
    const c = await get(mineId); if (!c) return json({ ok: false, error: 'You’re not in a crew.' }); const lead = c.lead === kh;
    if (op === 'crewAct') { const m = c.mem.find(x => x.kh === kh); if (!m) return json({ ok: false }); if (now - (m.act || 0) < 150000) return json({ ok: true }); m.act = now; const add = Math.max(1, Math.min(5, +p.n || 1)); m.pts = (m.pts || 0) + add; c.pts = (c.pts || 0) + add; await save(c); return json({ ok: true, pts: c.pts, lvl: lvlOf(c.pts) }); }
    if (op === 'crewTag') { const m = c.mem.find(x => x.kh === kh); if (!m) return json({ ok: false }); c.wall = c.wall || {}; const t = clean(p.text, 16); if (!t) delete c.wall[m.pid]; else c.wall[m.pid] = { t, col: /^#[0-9a-f]{6}$/i.test(p.col) ? p.col : '#ffcc33', st: Math.max(0, Math.min(5, +p.st || 0)), name: m.name, at: now }; await save(c); return json({ ok: true, crew: pub(c, kh) }); }
    if (op === 'crewSay') { const m = c.mem.find(x => x.kh === kh), text = clean(p.text, 200); if (!m || !text) return json({ ok: false }); if (now - (m.said || 0) < 1200) return json({ ok: false, error: 'Slow down.' }); m.said = now; c.chat = c.chat || []; c.chat.push({ pid: m.pid, name: m.name, text, at: now }); if (c.chat.length > 60) c.chat.splice(0, c.chat.length - 60); await save(c); return json({ ok: true, chat: c.chat }); }
    if (op === 'crewLeave') { c.mem = c.mem.filter(x => x.kh !== kh); await S.delete('ck_' + kh);
      if (!c.mem.length) { await S.delete('crew_' + c.id); const I = await idx(); delete I[c.id]; await S.put('crews', I); return json({ ok: true, gone: true }); }
      if (lead) c.lead = c.mem.slice().sort((a, b) => a.at - b.at)[0].kh; await save(c); return json({ ok: true }); }
    const boss = lead || (c.co || []).includes(kh);
    if (op === 'crewTerr') { if (!boss) return json({ ok: false, error: 'Only the leader and co-leaders can do that.' }); const ids = a => [...new Set((Array.isArray(a) ? a : String(a || '').split(',')).map(x => String(x).toUpperCase().replace(/[^A-Z0-9]/g, '')).filter(x => x && x !== c.id))].slice(0, 60);
      c.terr = { hostile: !!+p.hostile, allow: ids(p.allow), deny: ids(p.deny), lock: ['open', 'store', 'closed'].includes(p.lock) ? p.lock : 'open' }; await save(c); return json({ ok: true, terr: c.terr }); }
    if (!lead) return json({ ok: false, error: 'Only the crew leader can do that.' });
    if (op === 'crewCo') { const m = c.mem.find(x => x.pid === pid(p.pid2)); if (!m || m.kh === kh) return json({ ok: false, error: 'Pick somebody in the crew.' }); c.co = (c.co || []).filter(x => c.mem.some(mm => mm.kh === x)); if (c.co.includes(m.kh)) c.co = c.co.filter(x => x !== m.kh); else { if (c.co.length >= 5) return json({ ok: false, error: 'Five co-leaders max.' }); c.co.push(m.kh); } await save(c); return json({ ok: true, co: c.co.includes(m.kh) }); }
    if (op === 'crewReq') { const r = (c.req || []).find(x => x.pid === pid(p.pid2)); if (!r) return json({ ok: false, error: 'That request is gone.' }); c.req = c.req.filter(x => x !== r);
      if (p.yes) { if (c.mem.length >= 100) return json({ ok: false, error: 'Your crew is full (100).' }); if (await S.get('ck_' + r.kh)) { await save(c); return json({ ok: false, error: 'They joined another crew.' }); } c.mem.push({ kh: r.kh, pid: r.pid, name: r.name, at: now, pts: 0 }); await S.put('ck_' + r.kh, c.id); }
      await save(c); return json({ ok: true, crew: pub(c, kh) }); }
    if (op === 'crewKick') { const m = c.mem.find(x => x.pid === pid(p.pid2)); if (!m || m.kh === kh) return json({ ok: false, error: 'Can’t kick that one.' }); c.mem = c.mem.filter(x => x !== m); await S.delete('ck_' + m.kh); await save(c); return json({ ok: true, crew: pub(c, kh) }); }
    if (op === 'crewSet') { if (p.crew !== undefined) { const n = clean(p.crew, 22); if (n.length >= 3 && n.toLowerCase() !== c.name.toLowerCase()) { if (Object.values(await idx()).some(x => x.name.toLowerCase() === n.toLowerCase())) return json({ ok: false, error: 'That crew name is taken.' }); c.name = n; } }
      if (p.tag !== undefined) { const t = clean(p.tag, 4).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (t.length >= 2) c.tag = t; } if (p.em !== undefined) c.em = clean(p.em, 8) || c.em; if (p.col !== undefined && /^#[0-9a-f]{6}$/i.test(p.col)) c.col = p.col;
      if (p.ban !== undefined) c.ban = clean(p.ban, 24) || c.ban; if (p.locked !== undefined) c.locked = !!p.locked; if (p.auto !== undefined) c.auto = !!p.auto; if (p.turf !== undefined) c.turf = clean(p.turf, 22) || c.turf; if (p.motd !== undefined) c.motd = clean(p.motd, 120); if (p.blk !== undefined) c.blk = Math.max(0, Math.min(9, +p.blk || 0));
      if (p.lead2 !== undefined) { const m = c.mem.find(x => x.pid === pid(p.lead2)); if (m) c.lead = m.kh; }
      await save(c); return json({ ok: true, crew: pub(c, kh) }); }
    return json({ ok: false, error: 'Unknown crew op.' }); }
  // ---------- spending cap: keep Cloudflare inside what the $5 plan includes each month (stops at 90%) ----------
  // included: 10M worker requests, 1M hub requests (20 room messages = 1), 400k GB-s hub time. Counted from when this went in.
  async capGet() { if (!this.cap) { this.cap = (await this.state.storage.get('cap')) || { m: '', w: 0, d: 0, a: 0 }; this.capSaved = Date.now(); } return this.cap; }
  async capTick(now, dreq, wreq) { const c = await this.capGet(), m = new Date(now).toISOString().slice(0, 7);
    if (c.m !== m) { c.m = m; c.w = 0; c.d = 0; c.a = 0; c.off = false; }
    c.a += Math.min(Math.max(0, now - (this.capLast || now)), 10000) / 1000; this.capLast = now; c.d += dreq; c.w += wreq;
    c.off = c.w >= 9e6 || c.d >= 9e5 || c.a * 0.125 >= 360000;
    if (now - this.capSaved > 60000) { this.capSaved = now; await this.state.storage.put('cap', c); } return c; }
  capPub(c) { return { m: c.m, off: !!c.off, w: Math.round(c.w), d: Math.round(c.d), gbs: Math.round(c.a * 0.125), pw: c.w / 1e7, pd: c.d / 1e6, pg: c.a * 0.125 / 4e5 }; }
  async fetch(req) {
    if (this.env.ROLE === 'rooms') return this.fetch0(req); // the free helper servers don't cost anything
    const now = Date.now(), ws = (req.headers.get('Upgrade') || '').toLowerCase() === 'websocket';
    let p = {}; if (!ws) p = await req.clone().json().catch(() => ({}));
    const c = await this.capTick(now, 1, ws ? 1 : (+p._wn || 0));
    if (c.off && ws) return new Response('capped', { status: 503 });
    if (c.off && p.op !== 'srvStat') return new Response(JSON.stringify({ ok: false, error: 'full', full: true }), { headers: Object.assign({ 'x-cap': '1' }, CORS) });
    const r = await this.fetch0(req); if (ws || !c.off) return r;
    const r2 = new Response(r.body, r); r2.headers.set('x-cap', '1'); return r2; }
  async fetch0(req) {
    if ((req.headers.get('Upgrade') || '').toLowerCase() === 'websocket') { const room = new URL(req.url).searchParams.get('room') || '';
      const hood = /^hd_[A-Z0-9]{4,8}$/.test(room) || /^is_[a-z0-9]{12,32}$/.test(room); if (!TH_ROOMS.includes(room) && !hood) return new Response('no such room', { status: 400 }); if (this.state.getWebSockets(room).length >= (hood ? 60 : TH_CAP[room] || 100)) { const pair = new WebSocketPair(); pair[1].accept(); pair[1].close(1013, 'full'); return new Response(null, { status: 101, webSocket: pair[0] }); }
      const pair = new WebSocketPair(); this.state.acceptWebSocket(pair[1], [room]); pair[1].serializeAttachment({ room }); return new Response(null, { status: 101, webSocket: pair[0] }); }
    const p = await req.json().catch(() => ({})), op = String(p.op || ''), now = Date.now(), d = new Date().toISOString().slice(0, 10);
    if (d !== this.day) { this.day = d; this.hits = 0; } this.hits++;
    if (this.hits > (+this.env.DAILY_LIMIT || 1e12) && op !== 'srvStat') return json({ ok: false, error: 'full', full: true });
    if (MOVED.has(op)) return moved(this, op, p, now);
    // the cast list: TV pages that are open say they're here every few seconds; a phone on the same Wi-Fi (or one that cast to that TV before) sees them
    if (op === 'tvHere' || op === 'tvList') { this.tvs = this.tvs || new Map(); for (const [k, v] of this.tvs) if (now - v.at > 45000) this.tvs.delete(k);
      const cd = c => { c = String(c || '').toUpperCase(); return /^[A-Z2-9]{6}$/.test(c) ? c : ''; };
      if (op === 'tvHere') { const c = cd(p.code); if (!c) return json({ ok: false }); if (this.tvs.size > 5000 && !this.tvs.has(c)) return json({ ok: false }); this.tvs.set(c, { net: String(p.net || ''), name: String(p.name || 'TV').replace(/[<>]/g, '').slice(0, 30), busy: !!p.busy, at: now }); return json({ ok: true }); }
      const mine = new Set((Array.isArray(p.codes) ? p.codes : []).slice(0, 20).map(cd).filter(Boolean)), out = [];
      for (const [c, v] of this.tvs) if ((p.net && v.net === p.net) || mine.has(c)) out.push({ code: c, name: v.name, busy: v.busy, here: v.net === p.net }); return json({ ok: true, tvs: out.slice(0, 30) }); }
    const pid = v => { v = String(v || '').toLowerCase(); return /^[a-z0-9]{12,32}$/.test(v) ? v : ''; }, clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
    if (op.startsWith('crew')) return this.crew(op, p, now, pid, clean);
    // jail phone calls: a locked-up player calls a friend, the friend sees the collect call and can post their bail
    if (op === 'jailCall') { const me = pid(p.pid), to = pid(p.to); if (!me || !to) return json({ ok: false }); const k = 'jc_' + to, L = ((await this.state.storage.get(k)) || []).filter(c => now - c.at < 30 * 60000 && c.from !== me); L.push({ from: me, name: clean(p.name, 14) || 'Somebody', bail: Math.max(0, Math.min(1e7, +p.bail || 0)), at: now }); await this.state.storage.put(k, L.slice(-5)); return json({ ok: true }); }
    if (op === 'jailReqs') { const me = pid(p.pid); if (!me) return json({ ok: false }); const L = ((await this.state.storage.get('jc_' + me)) || []).filter(c => now - c.at < 30 * 60000); return json({ ok: true, calls: L }); }
    if (op === 'jailBail') { const me = pid(p.pid), from = pid(p.from); if (!me || !from) return json({ ok: false }); const L = ((await this.state.storage.get('jc_' + me)) || []).filter(c => c.from !== from); await this.state.storage.put('jc_' + me, L); if (p.yes) await this.state.storage.put('jb_' + from, { by: clean(p.name, 14) || 'A friend', at: now }); return json({ ok: true }); }
    if (op === 'jailCheck') { const me = pid(p.pid); if (!me) return json({ ok: false }); const r = await this.state.storage.get('jb_' + me); if (r) await this.state.storage.delete('jb_' + me); return json({ ok: true, bailed: r || null }); }
    // profile picture, banner and bio: anybody can look, only the account that first set them can change them
    if (op === 'pfGet') { const ids = String(p.pids || p.pid || '').split(',').map(pid).filter(Boolean).slice(0, 30), out = {}; for (const k of ids) { const r = await this.state.storage.get('pf_' + k); if (r) out[k] = { pic: r.pic || '', ban: r.ban || '', bio: r.bio || '', at: r.at }; } return json({ ok: true, pf: out }); }
    if (op === 'pfPut') { const tok = String(p.tok || ''), me = pid(p.pid); if (!/^[a-f0-9]{32}$/.test(tok) || !me) return json({ ok: false, error: 'Sign in first.' }); const kh = await sha('pf:' + tok), r = (await this.state.storage.get('pf_' + me)) || { kh };
      if (r.kh !== kh) { // your sign-in key changed: check with the main server that this player really is yours, then move the profile over
        let mine = false; try { const g = await (await this.fetch(new Request('https://hub/', { method: 'POST', body: JSON.stringify({ op: 'pload', tok }) }))).json(); const d = g && g.ok && g.data ? (typeof g.data === 'string' ? JSON.parse(g.data) : g.data) : null; mine = !!(d && d.pid === me); } catch (e) {}
        if (!mine) return json({ ok: false, error: 'That profile belongs to another account.' }); r.kh = kh; } const img = (v, max) => typeof v === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= max ? v : null;
      if (p.pic !== undefined) { if (p.pic === '') r.pic = ''; else { const v = img(p.pic, 60000); if (!v) return json({ ok: false, error: 'That picture is too big.' }); r.pic = v; } }
      if (p.ban !== undefined) { if (p.ban === '' || /^preset:[a-z]{2,12}$/.test(p.ban)) r.ban = p.ban; else { const v = img(p.ban, 90000); if (!v) return json({ ok: false, error: 'That banner is too big.' }); r.ban = v; } }
      if (p.bio !== undefined) r.bio = clean(p.bio, 90); r.at = now; await this.state.storage.put('pf_' + me, r); return json({ ok: true, pf: { pic: r.pic || '', ban: r.ban || '', bio: r.bio || '', at: now } }); }
    if (op === 'wchat') { if (!this.wc) this.wc = (await this.state.storage.get('wc')) || []; const since = +p.since || 0;
      if (p.text) { const me = pid(p.pid), text = clean(p.text, 200); if (!me || !text) return json({ ok: false, error: 'Bad message.' }); this.wcLast = this.wcLast || new Map(); if (now - (this.wcLast.get(me) || 0) < 1500) return json({ ok: false, error: 'Slow down.' }); this.wcLast.set(me, now);
        let tag = ''; if (/^[a-f0-9]{32}$/.test(String(p.tok || ''))) { const cid = await this.state.storage.get('ck_' + await sha('crew:' + p.tok)); const c = cid && await this.state.storage.get('crew_' + cid); if (c) tag = c.tag; } // their crew tag, looked up here so nobody can fake one
        this.wc.push({ pid: me, name: clean(p.name, 14) || 'Player', tag, text, at: now }); if (this.wc.length > 80) this.wc.splice(0, this.wc.length - 80); await this.state.storage.put('wc', this.wc); }
      return json({ ok: true, chat: this.wc.filter(c => c.at > since) }); }
    if (op === 'ping') return json({ ok: true, fast: true });
    // the owner's table menu: the owner's game asks for a signature on each thing he sends; every game checks it with the public key
    if (op === 'devPub') return json({ ok: true, key: (await this.devKey()).pub });
    // a moderator (the owner signed them in as one) can get timeouts and temporary bans signed, nothing else
    if (op === 'modSign') { const g = String(p.grant || ''), gs = String(p.gsig || ''), msg = String(p.msg || ''), gm = g.split('|'), mm = msg.split('|');
      if (gm[0] !== 'dv' || gm[1] !== 'M' || gm[3] !== '1' || !/^dv\|[TK]\|[a-z0-9]{1,32}\|\d{1,5}\|\d{13}$/.test(msg) || Math.abs(Date.now() - +mm[4]) > 120000) return json({ ok: false, error: 'Bad request.' });
      const k = await this.devKey(), pub = await crypto.subtle.importKey('jwk', k.pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
      let okG = false; try { okG = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, unb64(gs), te.encode(g)); } catch (e) {}
      if (!okG || ((await this.state.storage.get('modRevoked')) || []).includes(gm[2]) || String(p.pid || '') !== gm[2]) return json({ ok: false, error: 'You’re not a moderator.' });
      if (+mm[3] > 1440) return json({ ok: false, error: 'Moderators can do up to a day.' });
      const priv = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      return json({ ok: true, sig: b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, te.encode(msg))) }); }
    // the owner's announcements: a message to everybody online, or a seat at his table (first one to tap Join gets it)
    if (op === 'bcPost') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      const kind = p.kind === 'inv' ? 'inv' : 'msg', b = { id: now.toString(36), kind, text: clean(p.text, 200), code: String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), game: clean(p.game, 30), at: now, taken: '' };
      if (kind === 'inv' && !b.code) return json({ ok: false, error: 'Start a table first.' }); if (kind === 'msg' && !b.text) return json({ ok: false, error: 'Type a message.' });
      const L = ((await this.state.storage.get('bc')) || []).filter(x => now - x.at < 3600e3); L.push(b); await this.state.storage.put('bc', L.slice(-10)); this.bc = L.slice(-10); return json({ ok: true, id: b.id }); }
    if (op === 'thCount') { const o = {}; for (const k of TH_ROOMS) o[k] = this.state.getWebSockets(k).length; return json({ ok: true, rooms: o }); }
    // the owner's lobby-wide switches (sit-and-earn, random drops) and the theater screen: every open game reads them with bcGet
    if (op === 'lobSet') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      const L = (await this.state.storage.get('lob')) || {}, num = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
      if (p.earn !== undefined) L.earn = num(p.earn, 0, 100000); if (p.bags !== undefined) L.bags = num(p.bags, 0, 100); if (p.gear !== undefined) L.gear = p.gear ? 1 : 0;
      if (p.movie !== undefined) { const m = String(p.movie || ''); L.movie = /^[A-Za-z0-9_\-]{11}$/.test(m) ? { yt: m, at: num(p.at, 0, 99999) * 1000 ? now - num(p.at, 0, 99999) * 1000 : now, title: clean(p.title, 60) } : null; }
      if (p.game && typeof p.game === 'object') { const G = L.game || {}, BND = { jailMax: [1, 60], autoBond: [0, 60], raidRisk: [0, 300], knockSec: [20, 900], bondEvery: [10, 1440], bondPct: [0, 200], arcadeCost: [0, 100000], arcadePrize: [0, 1000000], poolMaxBet: [100, 10000000], crewCost: [0, 10000000], clubPass: [0, 500], vipForever: [0, 500], vipNight: [0, 50], drinkPct: [0, 1000], copsPct: [0, 300] };
        for (const k in BND) if (p.game[k] !== undefined && p.game[k] !== '') G[k] = num(p.game[k], BND[k][0], BND[k][1]); else if (p.game[k] === '') delete G[k]; L.game = G; } // the owner's game settings, for everybody
      L.v = now; await this.state.storage.put('lob', L); this.lob = L; for (const r of TH_ROOMS) this.thBroadcast(r, { t: 'lob', lob: L }); return json({ ok: true, lob: L }); }
    if (op === 'bcGet') { if (!this.lob) this.lob = (await this.state.storage.get('lob')) || {}; if (!this.bc) this.bc = (await this.state.storage.get('bc')) || []; if (!this.lbn) this.lbn = (await this.state.storage.get('lbn')) || []; return json({ ok: true, lob: this.lob, lbn: this.lbn.filter(x => now - x.at < 30 * 60000), list: this.bc.filter(x => now - x.at < (x.kind === 'inv' ? 15 * 60000 : 30 * 60000)).map(x => ({ id: x.id, kind: x.kind, text: x.text, code: x.code, game: x.game, at: x.at, taken: !!x.taken })) }); }
    if (op === 'bcClaim') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' }); if (!this.bc) this.bc = (await this.state.storage.get('bc')) || [];
      const b = this.bc.find(x => x.id === String(p.id || '') && x.kind === 'inv'); if (!b || now - b.at > 15 * 60000) return json({ ok: false, error: 'That invite is over.' });
      if (b.taken && b.taken !== me) return json({ ok: false, error: 'Somebody already took that seat.' }); b.taken = me; await this.state.storage.put('bc', this.bc); return json({ ok: true, code: b.code }); }
    if (op === 'devSign') { const tok = String(p.tok || ''), msg = String(p.msg || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !/^dv\|[a-zA-Z]\|[a-z0-9]{1,32}\|[a-z0-9:_.\-]{0,40}\|\d{13}$/.test(msg)) return json({ ok: false, error: 'Bad request.' });
      if (!(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      { const m = msg.split('|'); if (m[1] === 'M') { const rv = new Set((await this.state.storage.get('modRevoked')) || []); if (m[3] === '0') rv.add(m[2]); else rv.delete(m[2]); await this.state.storage.put('modRevoked', [...rv].slice(-500)); } }
      const k = await this.devKey(), priv = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      return json({ ok: true, sig: b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, te.encode(msg))) }); }
    // a light 'still here' ping every 3 minutes from every open game: that's what "playing right now" counts
    if (op === 'acctAll') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      const L = []; for (const [k, v] of await this.state.storage.list({ prefix: 'seen_', limit: 3000 })) { const id = k.slice(5), o = this.on.get(id), on = !!(o && now - o.at < 4 * 60000); L.push({ pid: id, name: (o && o.name) || (v && v.name) || '', at: typeof v === 'number' ? v : (v && v.at) || 0, last: on ? now : (v && v.last) || (typeof v === 'number' ? v : 0), on, code: on && o.open ? o.code || '' : '' }); }
      return json({ ok: true, list: L, total: (await this.state.storage.get('acctN')) || 0 }); }
    if (op === 'srvWho') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      const L = new Map(); for (const [k, v] of this.on.entries()) if (now - v.at < 10 * 60000) L.set(k, { pid: k, name: v.name, at: v.at, where: v.code ? 'table ' + v.code : '' }); for (const r of TH_ROOMS) for (const w of this.state.getWebSockets(r)) { const x = w.deserializeAttachment(); if (x && x.pid) L.set(x.pid, Object.assign(L.get(x.pid) || { pid: x.pid, name: x.name, at: now }, { where: r })); }
      return json({ ok: true, list: [...L.values()].sort((a, b) => b.at - a.at).slice(0, 500) }); }
    if (op === 'dvPost') { const tok = String(p.tok || ''), to = pid(p.to); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' }); if (!to) return json({ ok: false, error: 'Bad player.' }); const k = 'dv_' + to, L = ((await this.state.storage.get(k)) || []).slice(-9); L.push(String(p.body || '').slice(0, 600)); await this.state.storage.put(k, L); return json({ ok: true }); }
    if (op === 'here') { const me = pid(p.pid); if (!me) return json({ ok: false }); const o = this.on.get(me) || { name: clean(p.name, 14) || 'Player', code: '', open: false }; o.at = now; o.hw = /^[hg]$/.test(p.hw) ? p.hw : ''; o.hn = Math.max(0, Math.min(99, +p.hn || 0)); this.on.set(me, o);
      // counting people, not visits: each player is counted once a day and once ever, no matter how many times they come and go
      const day = new Date(now - 5 * 3600e3).toISOString().slice(0, 10); if (this.cday !== day) { this.cday = day; this.today = new Set((await this.state.storage.get('today_' + day)) || []); }
      if (!this.today.has(me)) { this.today.add(me); await this.state.storage.put('today_' + day, [...this.today]); if (!(await this.state.storage.get('seen_' + me))) { await this.state.storage.put('seen_' + me, { at: now, name: o.name, last: now }); await this.state.storage.put('seenN', ((await this.state.storage.get('seenN')) || 0) + 1); } }
      { const nm = clean(p.name, 14); if (nm && nm !== 'Player' && nm !== 'You') o.name = nm; this.seenNm = this.seenNm || new Map(); if (this.seenNm.get(me) !== o.name) { this.seenNm.set(me, o.name); const sv = await this.state.storage.get('seen_' + me); await this.state.storage.put('seen_' + me, { at: typeof sv === 'number' ? sv : (sv && sv.at) || now, name: o.name, last: now }); } } /* the owner's everyone list: keep each signed-in player's name (only written when it changes) */
      const dv = await this.state.storage.get('dv_' + me); if (dv && dv.length) await this.state.storage.delete('dv_' + me); return json({ ok: true, dv: dv || [] }); }
    // reports from players (something illegal, someone's stuff posted without permission, a takedown notice). Only the owner can read them.
    if (op === 'rpt') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' }); const L = (await this.state.storage.get('rpt')) || []; if (L.filter(x => x.by === me && now - x.at < 3600e3).length >= 5) return json({ ok: false, error: 'Slow down, we got your reports.' });
      L.push({ at: now, by: me, name: clean(p.name, 14), about: pid(p.about) || '', aboutName: clean(p.aboutName, 14), where: clean(p.where, 40), text: clean(p.text, 600) }); await this.state.storage.put('rpt', L.slice(-300)); return json({ ok: true }); }
    // bug reports from players: what broke, where, which version. Read by the owner (and the fixer's read key, only its hash lives here)
    if (op === 'bug') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' }); const L = (await this.state.storage.get('bugs')) || []; if (L.filter(x => x.by === me && now - x.at < 3600e3).length >= 6) return json({ ok: false, error: 'Slow down, we got your reports.' });
      L.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 5), at: now, by: me, name: clean(p.name, 14), where: clean(p.where, 40), ver: clean(p.ver, 12), dev: clean(p.dev, 80), text: clean(p.text, 800), done: 0 }); await this.state.storage.put('bugs', L.slice(-500)); return json({ ok: true }); }
    if (op === 'bugGet' || op === 'bugDone') { const tok = String(p.tok || ''), key = String(p.key || ''); const ok = (key.length >= 32 && await sha('bug:' + key) === 'J0tHLXZmrr4J8+MR0I6uzZHr30k4RVN7TqawatoZOu0=') || (/^[a-f0-9]{32}$/.test(tok) && await this.isOwner(tok)); if (!ok) return json({ ok: false, error: 'Only the owner.' });
      const L = (await this.state.storage.get('bugs')) || []; if (op === 'bugDone') { for (const b of L) if (b.id === String(p.id || '')) b.done = p.undo ? 0 : now; await this.state.storage.put('bugs', L); } return json({ ok: true, list: L.slice(-200).reverse() }); }
    if (op === 'rptGet') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' }); return json({ ok: true, list: ((await this.state.storage.get('rpt')) || []).slice(-100).reverse() }); }
    if (op === 'srvStat') { const live = new Set([...this.on.entries()].filter(([k, v]) => now - v.at < 4 * 60000).map(([k]) => k)); for (const r of TH_ROOMS) for (const w of this.state.getWebSockets(r)) { const x = w.deserializeAttachment(); if (x && x.pid) live.add(x.pid); }
      { const day = new Date(now - 5 * 3600e3).toISOString().slice(0, 10); if (this.cday !== day) { this.cday = day; this.today = new Set((await this.state.storage.get('today_' + day)) || []); } } // read today's list from disk, even right after a restart
      return json({ ok: true, cap: this.env.ROLE === 'rooms' ? null : this.capPub(await this.capGet()), hits: this.hits, online: live.size, today: this.today ? this.today.size : 0, ever: (await this.state.storage.get('seenN')) || 0 }); }
    if (op === 'srvClaim') { const key = String(p.key || ''); if (key.length < 32) return json({ ok: false, error: 'Bad key.' }); const have = await this.state.storage.get('key'); if (!have) { await this.state.storage.put('key', 'h:' + await sha('owner:' + key)); return json({ ok: true, claimed: true }); } return json(await this.keyOk(key) ? { ok: true } : { ok: false, error: 'This server was already set up for a different game.' }); }
    if (op === 'hi') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' }); try { await seenMark(this, me, String(p.o) === '1', now); } catch (e) {}
      this.on.set(me, { name: clean(p.name, 14) || 'Player', at: now, code: String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), open: String(p.open) === '1', hw: /^[hg]$/.test(p.hw) ? p.hw : '', hn: Math.max(0, Math.min(99, +p.hn || 0)) });
      if (this.on.size > 200000) for (const [k, v] of this.on) if (now - v.at > 6 * 3600e3) this.on.delete(k);
      const inv = (this.inv.get(me) || []).filter(x => now - x.at < 15 * 60000); this.inv.delete(me);
      const gifts = (await this.state.storage.get('g_' + me)) || []; if (gifts.length) await this.state.storage.delete('g_' + me);
      // friends, kept on the server too (phone-to-phone alone can miss): who I list, who lists me, and requests waiting for me
      const St = this.state.storage, fev = (await St.get('fq_' + me)) || []; if (fev.length) await St.delete('fq_' + me);
      let fadd = []; if (p.fr !== undefined) { const have = [...new Set(String(p.fr || '').split(',').map(pid).filter(x => x && x !== me))].slice(0, 300), gone = new Set(String(p.fx || '').split(',').map(pid).filter(Boolean)), old = (await St.get('fl_' + me)) || [];
        const mine = [...new Set(have.concat(old))].filter(x => !gone.has(x)).slice(0, 300); // a friend only leaves the list when you remove them, never because a phone forgot
        if (mine.join() !== old.join()) { await St.put('fl_' + me, mine); for (const x of mine) if (!old.includes(x)) { const L = (await St.get('fr_' + x)) || []; if (!L.includes(me)) { L.push(me); await St.put('fr_' + x, L.slice(-500)); } }
          for (const x of old) if (!mine.includes(x)) { const L = (await St.get('fr_' + x)) || []; if (L.includes(me)) await St.put('fr_' + x, L.filter(y => y !== me)); } }
        const hv = new Set(have); fadd = [...new Set(mine.concat((await St.get('fr_' + me)) || []))].filter(x => !hv.has(x) && !gone.has(x) && x !== me).slice(0, 50).map(x => { const v = this.on.get(x); return { pid: x, name: v ? v.name : '' }; }); }
      let fpend = []; if (p.fp !== undefined) { const gone = new Set(String(p.fx || '').split(',').map(pid).filter(Boolean)), hp = String(p.fp || '').split(',').map(pid).filter(x => x && x !== me), hv = new Set(String(p.fr || '').split(',').map(pid).filter(Boolean).concat(hp)), old = (await St.get('fp_' + me)) || [];
        const all = [...new Set(hp.concat(old))].filter(x => !gone.has(x) && !hv.has(x) || hp.includes(x)).slice(0, 100); if (all.join() !== old.join()) await St.put('fp_' + me, all); fpend = all.filter(x => !hv.has(x)).map(x => { const v = this.on.get(x); return { pid: x, name: v ? v.name : '' }; }); } // my own waiting requests come back too
      return json({ ok: true, gifts, invites: inv, fev, fadd, fpend }); }
    // leaderboards: each board keeps its top 100. Taking somebody's #1 gets announced on the ticker across everybody's screen
    if (op === 'lbPut') { const me = pid(p.pid); if (!me) return json({ ok: false }); const St = this.state.storage, wk = Math.floor((now - 345600000) / 6048e5), name = clean(p.name, 14) || 'Player';
      let s = p.s, t = p.t; try { if (typeof s === 'string') s = JSON.parse(s); } catch (e) { s = {}; } try { if (typeof t === 'string') t = JSON.parse(t); } catch (e) { t = {}; } s = s && typeof s === 'object' ? s : {}; t = t && typeof t === 'object' ? t : {};
      const own = /^[a-f0-9]{32}$/.test(String(p.tok || '')) && await this.isOwner(String(p.tok));
      if (own || p.pid === (await St.get('ownPid'))) { if (own) { await St.put('ownPid', me); const B = (await St.get('blocks')) || []; let n = 0; B.forEach((b, i) => { if (i !== 4 && b && Array.isArray(b.mem) && b.mem.includes(me)) { B[i] = null; n++; } }); if (n) await St.put('blocks', B); } // the owner's dev account never shows on a board: take it off every one
        for (const pre of ['lb_', 'lbw']) { const M = await St.list({ prefix: pre }); for (const [bk, L] of M) { if (Array.isArray(L) && L.some(x => x[0] === me)) await St.put(bk, L.filter(x => x[0] !== me)); } }
        return json({ ok: true, owner: 1 }); }
      this.lbAt = this.lbAt || new Map(); const news = [];
      for (const k of Object.keys(s).slice(0, 80)) { if (!/^(w:)?[a-z0-9:_]{1,30}$/.test(k)) continue; const v = Math.max(0, Math.min(1e13, Math.round(+s[k] || 0))), wkly = k.startsWith('w:'), bk = wkly ? 'lbw' + wk + '_' + k.slice(2) : 'lb_' + k;
        const L = (await St.get(bk)) || [], i = L.findIndex(x => x[0] === me); if (i >= 0 && L[i][2] === v && L[i][1] === name) continue;
        const top = L[0]; if (i >= 0) L.splice(i, 1); if (v > 0) { let j = L.findIndex(x => x[2] < v); if (j < 0) j = L.length; if (j < 100) L.splice(j, 0, [me, name, v, now]); }
        await St.put(bk, L.slice(0, 100));
        if (top && top[0] !== me && L[0] && L[0][0] === me && v > top[2] && top[2] > 0 && now - (this.lbAt.get(bk) || 0) > 10 * 60000) { this.lbAt.set(bk, now); news.push({ a: name, b: top[1], x: clean(t[k] || t[k.replace(/^w:/, '')] || k.replace(/^w:|^g:/g, ''), 30), w: wkly }); } }
      if (news.length) { const LINES = [
          (a, b, x) => a + ' just snatched the ' + x + ' crown from ' + b + '. Somebody go check on ' + b + ' 😭',
          (a, b, x) => a + ' ran up on ' + b + ' and took #1 in ' + x + '. New sheriff on the block 🔥',
          (a, b, x) => b + ' got knocked off the top of ' + x + '. ' + a + ' said MOVE 💯',
          (a, b, x) => 'BREAKING: ' + a + ' took ' + b + '’s spot in ' + x + '. ' + b + ' ain’t been the same since 💀',
          (a, b, x) => a + ' pulled up and took #1 in ' + x + ' from ' + b + '. No mercy 😤',
          (a, b, x) => 'It’s ' + a + '’s block now. ' + b + ' just lost #1 in ' + x + ' 👑',
          (a, b, x) => b + ' was sleeping and ' + a + ' took the ' + x + ' throne. Pack it up ' + b + ' 🧳'];
        const N = ((await St.get('lbn')) || []).filter(x => now - x.at < 30 * 60000);
        for (const e of news.slice(0, 3)) N.push({ id: (now + N.length).toString(36) + me.slice(0, 3), at: now, text: LINES[Math.floor(Math.random() * LINES.length)](e.a, e.b, e.x + (e.w ? ' this week' : '')) });
        await St.put('lbn', N.slice(-20)); this.lbn = N.slice(-20); }
      return json({ ok: true, news: news.length }); }
    if (op === 'lbGet') { const me = pid(p.pid), k = String(p.k || ''), wk = Math.floor((now - 345600000) / 6048e5); if (!/^[a-z0-9:_]{1,30}$/.test(k)) return json({ ok: false, error: 'Bad board.' });
      const L = (await this.state.storage.get(p.w ? 'lbw' + wk + '_' + k : 'lb_' + k)) || [];
      return json({ ok: true, list: L.slice(0, 50).map((x, i) => ({ r: i + 1, pid: x[0], name: x[1], v: x[2], me: x[0] === me })), mine: L.findIndex(x => x[0] === me) + 1 }); }
    // tournaments (boxing / MMA): the owner sets them up, players sign up, the owner marks who won each fight; the ticker tells everybody
    // ---------- the Private Island: your beachfront house, what you built, your plane, who's on your guest list ----------
    if (op === 'islSet' || op === 'islGet' || op === 'islMine') { const S = this.state.storage, tok = String(p.tok || '');
      if (op === 'islGet') { const who = pid(p.who); if (!who) return json({ ok: false, error: 'No island.' }); const I = await S.get('isl_' + who); if (!I) return json({ ok: true, isl: null }); return json({ ok: true, isl: { name: I.name, house: I.house, plane: I.plane, items: I.items, guests: I.guests } }); }
      if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false, error: 'Sign in first.' }); const kh = await sha('isl:' + tok), me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' });
      if (op === 'islMine') { const L = (await S.get('islIn_' + me)) || []; const out = []; for (const o of L.slice(-20)) { const I = await S.get('isl_' + o); if (I && (I.guests || []).includes(me)) out.push({ pid: o, name: I.name }); } return json({ ok: true, list: out }); }
      let I = (await S.get('isl_' + me)) || { kh, guests: [], items: [] }; if (I.kh !== kh) return json({ ok: false, error: 'That’s not your island.' });
      const seats = { none: 0, prop: 2, jet: 5, big: 11 }[p.plane] ?? (I.plane ? { none: 0, prop: 2, jet: 5, big: 11 }[I.plane] : 0); if (p.plane !== undefined) I.plane = ['none', 'prop', 'jet', 'big'].includes(p.plane) ? p.plane : 'none'; if (p.house !== undefined) I.house = String(p.house).slice(0, 12); I.name = clean(p.name, 14) || I.name || 'Player';
      if (p.items !== undefined) { let L = []; try { L = JSON.parse(p.items); } catch (e) {} I.items = (Array.isArray(L) ? L : []).slice(0, 120).map(x => [String(x[0]).slice(0, 12), Math.round(+x[1] * 10) / 10 || 0, Math.round(+x[2] * 10) / 10 || 0, Math.round(+x[3] * 100) / 100 || 0]); }
      if (p.guests !== undefined) { const G = String(p.guests).split(',').map(pid).filter(Boolean).slice(0, seats); for (const g of G) { const L = (await S.get('islIn_' + g)) || []; if (!L.includes(me)) { L.push(me); await S.put('islIn_' + g, L.slice(-40)); } } I.guests = G; }
      await S.put('isl_' + me, I); return json({ ok: true, isl: I }); }
    if (op === 'tourGet') { const L = (await this.state.storage.get('tours')) || []; return json({ ok: true, list: L.filter(t => !t.done || now - t.done < 3 * 864e5) }); }
    if (op === 'tourJoin' || op === 'tourLeave') { const me = pid(p.pid); if (!me) return json({ ok: false }); const L = (await this.state.storage.get('tours')) || [], t = L.find(x => x.id === p.id); if (!t) return json({ ok: false, error: 'That tournament is gone.' });
      if (t.started) return json({ ok: false, error: 'It already started.' }); t.ps = (t.ps || []).filter(x => x.pid !== me); if (op === 'tourJoin') { if (t.ps.length >= t.max) return json({ ok: false, error: 'It’s full.' }); t.ps.push({ pid: me, name: clean(p.name, 14) || 'Player' }); }
      await this.state.storage.put('tours', L); return json({ ok: true, t }); }
    if (op === 'tourSet') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      let L = (await this.state.storage.get('tours')) || []; const act = String(p.act || ''), ticker = async text => { const N = ((await this.state.storage.get('lbn')) || []).filter(x => now - x.at < 30 * 60000); N.push({ id: now.toString(36) + 't', at: now, text }); await this.state.storage.put('lbn', N.slice(-20)); this.lbn = N.slice(-20); };
      if (act === 'new') { const t = { id: now.toString(36), name: clean(p.name, 40) || 'Fight Night', kind: p.kind === 'mma' ? 'mma' : 'box', max: [2, 4, 8, 16, 32, 64].includes(+p.max) ? +p.max : 8, prize: Math.max(0, Math.min(1e9, Math.floor(+p.prize || 0))), when: clean(p.when, 40), ps: [], rounds: [], at: now };
        L.push(t); L = L.slice(-12); await ticker('🥊 ' + t.name + ' is ON: ' + (t.kind === 'mma' ? 'MMA' : 'Boxing') + ', ' + t.max + ' fighters' + (t.prize ? ', 🪙' + t.prize.toLocaleString() + ' to the winner' : '') + '. Sign up at the Knockout Gym in Uptown!'); }
      const t = L.find(x => x.id === p.id);
      if (t && act === 'start') { const ps = (t.ps || []).slice().sort(() => Math.random() - 0.5); if (ps.length < 2) return json({ ok: false, error: 'Need at least 2 fighters.' }); const r = []; for (let i = 0; i < ps.length; i += 2) r.push([ps[i], ps[i + 1] || null, ps[i + 1] ? null : ps[i].pid]); t.rounds = [r]; t.started = now; await ticker('🔔 ' + t.name + ' just started. ' + ps.length + ' fighters. Pull up to the Arena!'); }
      if (t && act === 'win') { const r = t.rounds[t.rounds.length - 1], m = r && r[+p.m]; if (m && !m[2]) { m[2] = String(p.w); const w = m[0] && m[0].pid === m[2] ? m[0] : m[1], l = w === m[0] ? m[1] : m[0]; if (w && l) await ticker('💥 ' + w.name + ' took out ' + l.name + ' in ' + t.name + '!');
          if (r.every(x => x[2])) { const ws = r.map(x => x[0] && x[0].pid === x[2] ? x[0] : x[1]); if (ws.length === 1) { t.done = now; t.winner = ws[0]; if (t.prize) { const G = (await this.state.storage.get('g_' + ws[0].pid)) || []; G.push({ reward: 'coins:' + t.prize, at: now }); await this.state.storage.put('g_' + ws[0].pid, G.slice(-20)); } await ticker('🏆 ' + ws[0].name + ' WON ' + t.name + (t.prize ? ' and the 🪙' + t.prize.toLocaleString() : '') + '!'); }
            else { const nr = []; for (let i = 0; i < ws.length; i += 2) nr.push([ws[i], ws[i + 1] || null, ws[i + 1] ? null : ws[i].pid]); t.rounds.push(nr); } } } }
      if (t && act === 'del') L = L.filter(x => x !== t);
      await this.state.storage.put('tours', L); return json({ ok: true, list: L }); }
    if (op === 'fsend') { const me = pid(p.pid), to = pid(p.to), kind = p.kind === 'faccept' ? 'faccept' : 'freq'; if (!me || !to || me === to) return json({ ok: false });
      const k = 'fq_' + to, L = ((await this.state.storage.get(k)) || []).filter(x => !(x.pid === me && x.kind === kind) && now - x.at < 30 * 864e5); L.push({ pid: me, name: clean(p.name, 14) || 'Player', kind, at: now }); await this.state.storage.put(k, L.slice(-50)); return json({ ok: true }); }
    if (op === 'fstat') { const ids = String(p.pids || '').split(',').map(pid).filter(Boolean).slice(0, 100);
      return json({ ok: true, list: ids.map(x => { const v = this.on.get(x), on = !!v && now - v.at < 75000; return { pid: x, on, name: v ? v.name : '', ago: v ? now - v.at : -1, code: on && v.open ? v.code : '' }; }) }); }
    if (op === 'finv') { const me = pid(p.pid), to = pid(p.to), code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (!me || !to || !code) return json({ ok: false, error: 'Couldn’t send that invite.' });
      const L = (this.inv.get(to) || []).filter(x => x.from !== me); L.push({ from: me, name: clean(p.name, 14) || 'A friend', code, at: now }); this.inv.set(to, L.slice(-10)); return json({ ok: true }); }
    if (op === 'fgift') { if (!(await this.keyOk(String(p.key || '')))) return json({ ok: false, error: 'Only the owner can give gifts.' });
      const to = pid(p.to), reward = String(p.reward || ''); if (!to || !/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return json({ ok: false, error: 'Pick what to give.' });
      const L = (await this.state.storage.get('g_' + to)) || []; L.push({ reward, at: now }); await this.state.storage.put('g_' + to, L.slice(-20)); return json({ ok: true }); }
    // saved progress: the first time somebody shows up here, their save comes straight from Google (nobody loses anything);
    // after that it lives here, and a copy goes back to Google every 10 minutes so Google always has a backup
    if (op === 'pseed') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false }); const id = 'q_' + await sha('id:' + tok), pep = this.env.PEPPER || ''; const rec = await this.state.storage.get(id); let me = null; if (rec) { try { me = await unseal(rec, tok, pep); } catch (e) {} }
      if (!me) me = { data: p.data || null, checked: now }; me.owner = !!p.owner; await this.state.storage.put(id, await seal(me, tok, pep)); return json({ ok: true }); }
    if (op === 'pload' || op === 'psave') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false, error: 'Please sign in again.' });
      const id = 'q_' + await sha('id:' + tok), pep = this.env.PEPPER || '';
      let me = null; const rec = await this.state.storage.get(id);
      if (rec) { try { me = await unseal(rec, tok, pep); } catch (e) { me = null; } }
      else { const old = await this.state.storage.get('p_' + tok); if (old) { me = old; delete me.email; await this.state.storage.put(id, await seal(me, tok, pep)); await this.state.storage.delete('p_' + tok); } } // older plain copy: lock it up
      const put = async () => this.state.storage.put(id, await seal(me, tok, pep));
      const fromGoogle = async () => { const r = await fetch(this.env.GOOGLE_URL + '?' + new URLSearchParams({ op: 'pload', tok, via: 'c' }), { redirect: 'follow' }); return r.json(); };
      if (!me || now - (me.checked || 0) > 6 * 3600e3) { try { const g = await fromGoogle(); if (!g.ok) { if (!me) return json(g); } else { const gAt = g.data && g.data.at || 0, mAt = me && me.data && me.data.at || 0; me = Object.assign(me || {}, { owner: !!g.owner, checked: now }); if (!me.data || gAt > mAt) me.data = g.data; await put(); } } catch (e) { if (!me) return json({ ok: false, error: 'The main server didn’t answer.' }); } }
      if (op === 'pload') return json({ ok: true, email: '', data: me.data, owner: !!me.owner });
      const sv = String(p.data || ''); if (sv.length > 45000) return json({ ok: false, error: 'Too much to save.' }); let data = null; try { data = JSON.parse(sv); } catch (e) { return json({ ok: false, error: 'Bad save.' }); }
      me.data = data; me.savedAt = now; const mirror = now - (me.mirrored || 0) > 10 * 60000; if (mirror) me.mirrored = now; await put();
      if (mirror) { const job = fetch(this.env.GOOGLE_URL, { method: 'POST', body: JSON.stringify({ op: 'psave', tok, data: sv, via: 'c' }), redirect: 'follow' }).catch(() => {}); if (this.state.waitUntil) this.state.waitUntil(job); }
      return json({ ok: true }); }
    return json({ ok: false, error: 'Unknown request.' });
  }
}
