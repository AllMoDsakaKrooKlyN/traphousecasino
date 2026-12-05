/* Trap House Casino: the fast game server.
   Check-ins (who's online), friend status, invites and the owner's gifts run here. Everything else (Google sign-in,
   saved progress, payments, gift codes) is passed straight through to the original Google server, so nobody loses anything.
   If this server is down or the day gets too busy, the app goes back to the Google servers by itself, and both share one player pool. */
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
const MINE = new Set(['ping', 'hi', 'fstat', 'finv', 'fgift', 'srvClaim', 'srvStat', 'pload', 'psave', 'devPub', 'devSign', 'modSign', 'bcPost', 'bcGet', 'bcClaim', 'lobSet']);

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const url = new URL(req.url); let p = Object.fromEntries(url.searchParams);
    if (req.method === 'POST') { try { const t = await req.text(); if (t) p = Object.assign(p, JSON.parse(t)); } catch (e) {} }
    const op = String(p.op || '');
    if (!MINE.has(op)) { // pass it through to Google (accounts, saves, payments, codes, old tables)
      try { const r = req.method === 'POST' ? await fetch(env.GOOGLE_URL, { method: 'POST', body: JSON.stringify(p), redirect: 'follow' }) : await fetch(env.GOOGLE_URL + '?' + url.searchParams.toString(), { redirect: 'follow' }); return new Response(await r.text(), { headers: CORS }); }
      catch (e) { return json({ ok: false, error: 'The main server didn’t answer.' }); }
    }
    const hub = env.HUB.get(env.HUB.idFromName('main'));
    return hub.fetch('https://hub/', { method: 'POST', body: JSON.stringify(p) });
  }
};

// One hub keeps everybody's check-ins in memory (fast) and the gifts and the owner key on disk (safe).
export class Hub {
  constructor(state, env) { this.state = state; this.env = env; this.on = new Map(); this.inv = new Map(); this.day = ''; this.hits = 0; }
  // the owner key is kept only as a fingerprint (an old plain copy is swapped for one the first time it's used)
  async keyOk(key) { const have = await this.state.storage.get('key'); if (!have || !key) return false; if (have === key) { await this.state.storage.put('key', 'h:' + await sha('owner:' + key)); return true; } return have === 'h:' + await sha('owner:' + key); }
  async devKey() { let k = await this.state.storage.get('devkey'); if (!k) { const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']); k = { pub: await crypto.subtle.exportKey('jwk', kp.publicKey), priv: await crypto.subtle.exportKey('jwk', kp.privateKey) }; await this.state.storage.put('devkey', k); } return k; }
  async isOwner(tok) { this.own = this.own || new Map(); const c = this.own.get(tok); if (c && Date.now() - c.at < 10 * 60000) return c.owner;
    let owner = false; try { const r = await fetch(this.env.GOOGLE_URL + '?' + new URLSearchParams({ op: 'pload', tok }), { redirect: 'follow' }); const g = await r.json(); owner = !!(g.ok && g.owner); } catch (e) {}
    this.own.set(tok, { owner, at: Date.now() }); return owner; }
  async fetch(req) {
    const p = await req.json().catch(() => ({})), op = String(p.op || ''), now = Date.now(), d = new Date().toISOString().slice(0, 10);
    if (d !== this.day) { this.day = d; this.hits = 0; } this.hits++;
    if (this.hits > (+this.env.DAILY_LIMIT || 90000) && op !== 'srvStat') return json({ ok: false, error: 'full', full: true });
    const pid = v => { v = String(v || '').toLowerCase(); return /^[a-z0-9]{12,32}$/.test(v) ? v : ''; }, clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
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
    // the owner's lobby-wide switches (sit-and-earn, random drops) and the theater screen: every open game reads them with bcGet
    if (op === 'lobSet') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      const L = (await this.state.storage.get('lob')) || {}, num = (v, a, b) => Math.max(a, Math.min(b, Math.floor(+v) || 0));
      if (p.earn !== undefined) L.earn = num(p.earn, 0, 100000); if (p.bags !== undefined) L.bags = num(p.bags, 0, 100); if (p.gear !== undefined) L.gear = p.gear ? 1 : 0;
      if (p.movie !== undefined) { const m = String(p.movie || ''); L.movie = /^[A-Za-z0-9_\-]{11}$/.test(m) ? { yt: m, at: num(p.at, 0, 99999) * 1000 ? now - num(p.at, 0, 99999) * 1000 : now, title: clean(p.title, 60) } : null; }
      L.v = now; await this.state.storage.put('lob', L); this.lob = L; return json({ ok: true, lob: L }); }
    if (op === 'bcGet') { if (!this.lob) this.lob = (await this.state.storage.get('lob')) || {}; if (!this.bc) this.bc = (await this.state.storage.get('bc')) || []; return json({ ok: true, lob: this.lob, list: this.bc.filter(x => now - x.at < (x.kind === 'inv' ? 15 * 60000 : 30 * 60000)).map(x => ({ id: x.id, kind: x.kind, text: x.text, code: x.code, game: x.game, at: x.at, taken: !!x.taken })) }); }
    if (op === 'bcClaim') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' }); if (!this.bc) this.bc = (await this.state.storage.get('bc')) || [];
      const b = this.bc.find(x => x.id === String(p.id || '') && x.kind === 'inv'); if (!b || now - b.at > 15 * 60000) return json({ ok: false, error: 'That invite is over.' });
      if (b.taken && b.taken !== me) return json({ ok: false, error: 'Somebody already took that seat.' }); b.taken = me; await this.state.storage.put('bc', this.bc); return json({ ok: true, code: b.code }); }
    if (op === 'devSign') { const tok = String(p.tok || ''), msg = String(p.msg || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !/^dv\|[a-zA-Z]\|[a-z0-9]{1,32}\|[a-z0-9:_.\-]{0,40}\|\d{13}$/.test(msg)) return json({ ok: false, error: 'Bad request.' });
      if (!(await this.isOwner(tok))) return json({ ok: false, error: 'Only the owner.' });
      { const m = msg.split('|'); if (m[1] === 'M') { const rv = new Set((await this.state.storage.get('modRevoked')) || []); if (m[3] === '0') rv.add(m[2]); else rv.delete(m[2]); await this.state.storage.put('modRevoked', [...rv].slice(-500)); } }
      const k = await this.devKey(), priv = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
      return json({ ok: true, sig: b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, priv, te.encode(msg))) }); }
    if (op === 'srvStat') return json({ ok: true, hits: this.hits, online: [...this.on.values()].filter(v => now - v.at < 75000).length });
    if (op === 'srvClaim') { const key = String(p.key || ''); if (key.length < 32) return json({ ok: false, error: 'Bad key.' }); const have = await this.state.storage.get('key'); if (!have) { await this.state.storage.put('key', 'h:' + await sha('owner:' + key)); return json({ ok: true, claimed: true }); } return json(await this.keyOk(key) ? { ok: true } : { ok: false, error: 'This server was already set up for a different game.' }); }
    if (op === 'hi') { const me = pid(p.pid); if (!me) return json({ ok: false, error: 'Bad player id.' });
      this.on.set(me, { name: clean(p.name, 14) || 'Player', at: now, code: String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8), open: String(p.open) === '1' });
      if (this.on.size > 200000) for (const [k, v] of this.on) if (now - v.at > 6 * 3600e3) this.on.delete(k);
      const inv = (this.inv.get(me) || []).filter(x => now - x.at < 15 * 60000); this.inv.delete(me);
      const gifts = (await this.state.storage.get('g_' + me)) || []; if (gifts.length) await this.state.storage.delete('g_' + me);
      return json({ ok: true, gifts, invites: inv }); }
    if (op === 'fstat') { const ids = String(p.pids || '').split(',').map(pid).filter(Boolean).slice(0, 100);
      return json({ ok: true, list: ids.map(x => { const v = this.on.get(x), on = !!v && now - v.at < 75000; return { pid: x, on, name: v ? v.name : '', ago: v ? now - v.at : -1, code: on && v.open ? v.code : '' }; }) }); }
    if (op === 'finv') { const me = pid(p.pid), to = pid(p.to), code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8); if (!me || !to || !code) return json({ ok: false, error: 'Couldn’t send that invite.' });
      const L = (this.inv.get(to) || []).filter(x => x.from !== me); L.push({ from: me, name: clean(p.name, 14) || 'A friend', code, at: now }); this.inv.set(to, L.slice(-10)); return json({ ok: true }); }
    if (op === 'fgift') { if (!(await this.keyOk(String(p.key || '')))) return json({ ok: false, error: 'Only the owner can give gifts.' });
      const to = pid(p.to), reward = String(p.reward || ''); if (!to || !/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return json({ ok: false, error: 'Pick what to give.' });
      const L = (await this.state.storage.get('g_' + to)) || []; L.push({ reward, at: now }); await this.state.storage.put('g_' + to, L.slice(-20)); return json({ ok: true }); }
    // saved progress: the first time somebody shows up here, their save comes straight from Google (nobody loses anything);
    // after that it lives here, and a copy goes back to Google every 10 minutes so Google always has a backup
    if (op === 'pload' || op === 'psave') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false, error: 'Please sign in again.' });
      const id = 'q_' + await sha('id:' + tok), pep = this.env.PEPPER || '';
      let me = null; const rec = await this.state.storage.get(id);
      if (rec) { try { me = await unseal(rec, tok, pep); } catch (e) { me = null; } }
      else { const old = await this.state.storage.get('p_' + tok); if (old) { me = old; delete me.email; await this.state.storage.put(id, await seal(me, tok, pep)); await this.state.storage.delete('p_' + tok); } } // older plain copy: lock it up
      const put = async () => this.state.storage.put(id, await seal(me, tok, pep));
      const fromGoogle = async () => { const r = await fetch(this.env.GOOGLE_URL + '?' + new URLSearchParams({ op: 'pload', tok }), { redirect: 'follow' }); return r.json(); };
      if (!me || now - (me.checked || 0) > 6 * 3600e3) { try { const g = await fromGoogle(); if (!g.ok) { if (!me) return json(g); } else { const gAt = g.data && g.data.at || 0, mAt = me && me.data && me.data.at || 0; me = Object.assign(me || {}, { owner: !!g.owner, checked: now }); if (!me.data || gAt > mAt) me.data = g.data; await put(); } } catch (e) { if (!me) return json({ ok: false, error: 'The main server didn’t answer.' }); } }
      if (op === 'pload') return json({ ok: true, email: '', data: me.data, owner: !!me.owner });
      const sv = String(p.data || ''); if (sv.length > 45000) return json({ ok: false, error: 'Too much to save.' }); let data = null; try { data = JSON.parse(sv); } catch (e) { return json({ ok: false, error: 'Bad save.' }); }
      me.data = data; me.savedAt = now; const mirror = now - (me.mirrored || 0) > 10 * 60000; if (mirror) me.mirrored = now; await put();
      if (mirror) { const job = fetch(this.env.GOOGLE_URL, { method: 'POST', body: JSON.stringify({ op: 'psave', tok, data: sv }), redirect: 'follow' }).catch(() => {}); if (this.state.waitUntil) this.state.waitUntil(job); }
      return json({ ok: true }); }
    return json({ ok: false, error: 'Unknown request.' });
  }
}
