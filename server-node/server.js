// Trap House Casino: live rooms server (hangouts, the block, laser tag) that runs on free hosts (Render, Railway).
// It runs the very same room code as the Cloudflare server (server-cf/src/index.js), with small stand-ins for the
// Cloudflare parts. Anything that isn't a live room (accounts, crews, blocks, islands, friends...) is passed straight
// to the main Cloudflare server, so all of that stays in one place.
import http from 'node:http';
import { WebSocketServer } from 'ws';

const MAIN = (process.env.MAIN_URL || 'https://traphouse-server.ianztime.workers.dev').replace(/\/$/, '');
const PORT = +process.env.PORT || 8080;

// Cloudflare stand-ins -------------------------------------------------------------
const RealResponse = globalThis.Response;
globalThis.Response = class extends RealResponse { constructor(body, init) { if (init && init.status === 101) { super(null, { status: 200 }); this.ws101 = init.webSocket; } else super(body, init); } };
class Sock { // one side of a socket pair the room code talks to; bound to the real socket after the upgrade
  constructor() { this.real = null; this.q = []; this.att = null; this.closed = false; this.readyState = 1; }
  accept() {}
  send(d) { if (this.closed) return; if (this.real) { try { this.real.send(d); } catch (e) {} } else this.q.push(['s', d]); }
  close(code, reason) { if (this.closed) return; this.closed = true; this.readyState = 3; if (this.real) { try { this.real.close(code || 1000, reason || ''); } catch (e) {} } else this.q.push(['c', code, reason]); }
  serializeAttachment(v) { this.att = JSON.parse(JSON.stringify(v)); }
  deserializeAttachment() { return this.att; }
  bind(ws) { this.real = ws; for (const [k, a, b] of this.q) { if (k === 's') { try { ws.send(a); } catch (e) {} } else { try { ws.close(a || 1000, b || ''); } catch (e) {} } } this.q = []; }
}
globalThis.WebSocketPair = class { constructor() { const a = new Sock(), b = new Sock(); this[0] = a; this[1] = b; } };
class Storage { // in memory: rooms only keep small things here (counters, the cop timer)
  constructor() { this.m = new Map(); }
  async get(k) { if (Array.isArray(k)) { const o = new Map(); for (const x of k) if (this.m.has(x)) o.set(x, this.m.get(x)); return o; } return this.m.has(k) ? JSON.parse(JSON.stringify(this.m.get(k))) : undefined; }
  async put(k, v) { if (k && typeof k === 'object') { for (const [a, b] of Object.entries(k)) this.m.set(a, b); return; } this.m.set(k, v === undefined ? null : JSON.parse(JSON.stringify(v))); }
  async delete(k) { if (Array.isArray(k)) { let n = 0; for (const x of k) n += this.m.delete(x) ? 1 : 0; return n; } return this.m.delete(k); }
  async list(o) { const pre = (o && o.prefix) || '', out = new Map(); for (const [k, v] of this.m) if (k.startsWith(pre)) out.set(k, v); return out; }
}
const SOCKS = new Set();
const state = {
  storage: new Storage(),
  acceptWebSocket(ws, tags) { ws.tags = tags || []; SOCKS.add(ws); },
  getWebSockets(tag) { return [...SOCKS].filter(s => !s.closed && (!tag || s.tags.includes(tag))); },
  waitUntil(p) { Promise.resolve(p).catch(() => {}); },
  blockConcurrencyWhile(f) { return f(); }
};

const { Hub } = await import('../server-cf/src/index.js');
const env = { GOOGLE_URL: process.env.GOOGLE_URL || '', DAILY_LIMIT: '1000000000000', SELF_URL: MAIN, ROLE: 'rooms' };
const hub = new Hub(state, env);
env.HUB = { idFromName: () => 'main', get: () => ({ fetch: (u, i) => hub.fetch(u instanceof Request ? u : new Request(u, i)) }) };

// the web server -------------------------------------------------------------------
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS' };
const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (req.method === 'OPTIONS') { res.writeHead(204, CORS); res.end(); return; }
    if (u.pathname === '/health' || u.searchParams.get('op') === 'roomsUp') { // phones check this (and it keeps a sleepy free server awake)
      res.writeHead(200, Object.assign({ 'content-type': 'application/json' }, CORS)); res.end(JSON.stringify({ ok: true, rooms: true, people: state.getWebSockets().length, up: Math.round(process.uptime()) })); return; }
    // everything else belongs to the main server
    const body = req.method === 'POST' ? await new Promise(r => { let b = ''; req.on('data', c => { b += c; if (b.length > 2e6) req.destroy(); }); req.on('end', () => r(b)); }) : undefined;
    const r = await fetch(MAIN + u.pathname + u.search, { method: req.method, body, headers: { 'content-type': req.headers['content-type'] || 'text/plain' }, redirect: 'manual' });
    const h = Object.assign({}, CORS); const ct = r.headers.get('content-type'); if (ct) h['content-type'] = ct; const loc = r.headers.get('location'); if (loc) h.location = loc;
    res.writeHead(r.status, h); res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.writeHead(502, Object.assign({ 'content-type': 'application/json' }, CORS)); res.end('{"ok":false,"error":"rooms server: main server did not answer"}'); }
});
const wss = new WebSocketServer({ noServer: true, maxPayload: 256 * 1024 });
server.on('upgrade', async (req, socket, head) => {
  try {
    const r = await hub.fetch(new Request('http://x' + req.url, { headers: { Upgrade: 'websocket' } }));
    const pair = r.ws101; if (!pair) { socket.write('HTTP/1.1 ' + (r.status || 400) + ' Bad\r\n\r\n'); socket.destroy(); return; }
    wss.handleUpgrade(req, socket, head, ws => {
      const srv = r.serverSide; // filled below
      ws.on('message', d => { if (srv && !srv.closed) Promise.resolve(hub.webSocketMessage(srv, d.toString())).catch(() => {}); });
      ws.on('close', (code, reason) => { if (srv) { const was = srv.closed; srv.closed = true; srv.readyState = 3; SOCKS.delete(srv); if (!was) Promise.resolve(hub.webSocketClose(srv, code, String(reason || ''), true)).catch(() => {}); } });
      ws.on('error', e => { if (srv && hub.webSocketError) Promise.resolve(hub.webSocketError(srv, e)).catch(() => {}); });
      if (srv) srv.bind(ws); else ws.close(1011, "no room");
    });
  } catch (e) { try { socket.destroy(); } catch (er) {} }
});
// pair the client side with the server side the room code accepted
const RealPair = globalThis.WebSocketPair;
globalThis.WebSocketPair = class { constructor() { const p = new RealPair(); p[0].partner = p[1]; this[0] = p[0]; this[1] = p[1]; } };
const realFetch = hub.fetch.bind(hub);
hub.fetch = async req => { const r = await realFetch(req); if (r.ws101) r.serverSide = r.ws101.partner; return r; };

// ping the room sockets so phones that dropped get cleaned up
setInterval(() => { for (const s of SOCKS) if (s.real && s.real.readyState > 1) { SOCKS.delete(s); if (!s.closed) { s.closed = true; Promise.resolve(hub.webSocketClose(s, 1006, '', false)).catch(() => {}); } } }, 30000);
server.listen(PORT, () => console.log('Trap House rooms server on port ' + PORT + ', main server ' + MAIN));
