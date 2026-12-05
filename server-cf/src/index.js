/* Trap House Casino: the fast game server.
   Check-ins (who's online), friend status, invites and the owner's gifts run here. Everything else (Google sign-in,
   saved progress, payments, gift codes) is passed straight through to the original Google server, so nobody loses anything.
   If this server is down or the day gets too busy, the app goes back to the Google servers by itself, and both share one player pool. */
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: CORS });
const MINE = new Set(['ping', 'hi', 'fstat', 'finv', 'fgift', 'srvClaim', 'srvStat', 'pload', 'psave']);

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
  async fetch(req) {
    const p = await req.json().catch(() => ({})), op = String(p.op || ''), now = Date.now(), d = new Date().toISOString().slice(0, 10);
    if (d !== this.day) { this.day = d; this.hits = 0; } this.hits++;
    if (this.hits > (+this.env.DAILY_LIMIT || 90000) && op !== 'srvStat') return json({ ok: false, error: 'full', full: true });
    const pid = v => { v = String(v || '').toLowerCase(); return /^[a-z0-9]{12,32}$/.test(v) ? v : ''; }, clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n);
    if (op === 'ping') return json({ ok: true, fast: true });
    if (op === 'srvStat') return json({ ok: true, hits: this.hits, online: [...this.on.values()].filter(v => now - v.at < 75000).length });
    if (op === 'srvClaim') { const key = String(p.key || ''); if (key.length < 32) return json({ ok: false, error: 'Bad key.' }); const have = await this.state.storage.get('key'); if (!have) { await this.state.storage.put('key', key); return json({ ok: true, claimed: true }); } return json(have === key ? { ok: true } : { ok: false, error: 'This server was already set up for a different game.' }); }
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
    if (op === 'fgift') { const have = await this.state.storage.get('key'); if (!have || String(p.key || '') !== have) return json({ ok: false, error: 'Only the owner can give gifts.' });
      const to = pid(p.to), reward = String(p.reward || ''); if (!to || !/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return json({ ok: false, error: 'Pick what to give.' });
      const L = (await this.state.storage.get('g_' + to)) || []; L.push({ reward, at: now }); await this.state.storage.put('g_' + to, L.slice(-20)); return json({ ok: true }); }
    // saved progress: the first time somebody shows up here, their save comes straight from Google (nobody loses anything);
    // after that it lives here, and a copy goes back to Google every 10 minutes so Google always has a backup
    if (op === 'pload' || op === 'psave') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return json({ ok: false, error: 'Please sign in again.' });
      let me = await this.state.storage.get('p_' + tok);
      const fromGoogle = async () => { const r = await fetch(this.env.GOOGLE_URL + '?' + new URLSearchParams({ op: 'pload', tok }), { redirect: 'follow' }); return r.json(); };
      if (!me || now - (me.checked || 0) > 6 * 3600e3) { try { const g = await fromGoogle(); if (!g.ok) { if (!me) return json(g); } else { const gAt = g.data && g.data.at || 0, mAt = me && me.data && me.data.at || 0; me = Object.assign(me || {}, { email: g.email, owner: !!g.owner, checked: now }); if (!me.data || gAt > mAt) me.data = g.data; await this.state.storage.put('p_' + tok, me); } } catch (e) { if (!me) return json({ ok: false, error: 'The main server didn’t answer.' }); } }
      if (op === 'pload') return json({ ok: true, email: me.email, data: me.data, owner: !!me.owner });
      const sv = String(p.data || ''); if (sv.length > 45000) return json({ ok: false, error: 'Too much to save.' }); let data = null; try { data = JSON.parse(sv); } catch (e) { return json({ ok: false, error: 'Bad save.' }); }
      me.data = data; me.savedAt = now; const mirror = now - (me.mirrored || 0) > 10 * 60000; if (mirror) me.mirrored = now; await this.state.storage.put('p_' + tok, me);
      if (mirror) { const job = fetch(this.env.GOOGLE_URL, { method: 'POST', body: JSON.stringify({ op: 'psave', tok, data: sv }), redirect: 'follow' }).catch(() => {}); if (this.state.waitUntil) this.state.waitUntil(job); }
      return json({ ok: true }); }
    return json({ ok: false, error: 'Unknown request.' });
  }
}
