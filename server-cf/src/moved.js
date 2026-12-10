/* Everything that used to run only on the Google server, now on Cloudflare:
   accounts (Google sign-in and game usernames), one-phone-at-a-time, gift codes, levels and the blocks, crew banner pictures,
   cast-to-TV, the app download, and payments (Cash App through Square, plus Stripe/PayPal if they're ever set up).
   How the move works, with nobody having to do anything:
   1. The Google server sends its data over a batch at a time (accounts, codes, orders, blocks, pictures, the payment setup).
      Every batch is checked by asking Google "did you send this?" before it's taken.
   2. Accounts stay locked the same way they were on Google (fingerprints and encryption), so they're copied, never opened up.
      Before switching over, a test is run to make sure this server locks and unlocks exactly like Google did.
   3. Until all of that is done, these requests keep going to Google. After that they're answered here, and Google
      passes along anything old phones still send it. Google keeps a backup copy of saves. */
const te = new TextEncoder(), td = new TextDecoder();
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'GET,POST,OPTIONS', 'access-control-allow-headers': 'content-type', 'content-type': 'application/json' };
const json = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: CORS });
const b64 = b => { const u = b instanceof Uint8Array ? b : new Uint8Array(b); let x = ''; for (let i = 0; i < u.length; i += 8192) x += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(x); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64ws = b => b64(b).replace(/\+/g, '-').replace(/\//g, '_');
const asB = x => typeof x === 'string' ? te.encode(x) : x;
const sha = async s => b64(await crypto.subtle.digest('SHA-256', asB(s)));
const hex = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => x.toString(16).padStart(2, '0')).join('');
const tok = () => hex(16); // 32 hex, like Google's
// Apps Script's computeHmacSha256Signature(value, key)
const H = async (value, key) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', asB(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), asB(value)));
const gzip = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
const gunzip = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
export const RELAY = 'https://script.google.com/macros/s/AKfycbxlyAqB-oaa_smm6arYZm3LGl31tfnIRVx_ujgwhjTfMV97Lniij5p-vQLf37UK6toH/exec';
export const MOVED = new Set(['gtake', 'umake', 'ulogin', 'sess', 'acctN', 'mkcode', 'codes', 'redeem', 'stPut', 'blkGet', 'blkHit', 'blkSync', 'blkOwn', 'crewPicGet', 'crewPicPut', 'castSig',
  'gUrl', 'gcb', 'payCfg', 'payAdmin', 'paySave', 'payStart', 'payCheck', 'payManual', 'payInbox', 'payDecide', 'gImport', 'migStat']);

// the same locks Google used (so copied accounts open the same way)
function lockbox(K) {
  const fp = async s => 'h1:' + b64ws(await H('fp:' + String(s).toLowerCase(), K)).slice(0, 32);
  const xor = async (b, nonce) => { const out = new Uint8Array(b.length); for (let i = 0, blk = 0; i < b.length; blk++) { const ks = await H(nonce + ':' + blk, 'ks:' + K); for (let j = 0; j < 32 && i < b.length; j++, i++) out[i] = b[i] ^ ks[j]; } return out; };
  const tag = async (nonce, c) => b64ws(await H('e1:' + nonce + ':' + c, 'mac:' + K)).slice(0, 22);
  const enc = async s => { s = String(s == null ? '' : s); if (!s || s.slice(0, 3) === 'e1:') return s; const nonce = tok(), c = b64(await xor(await gzip(te.encode(s)), nonce)); return 'e1:' + nonce + ':' + (await tag(nonce, c)) + ':' + c; };
  const dec = async s => { s = String(s == null ? '' : s); if (s.slice(0, 3) !== 'e1:') return s; const a = s.split(':'), nonce = a[1], t = a[2], c = a.slice(3).join(':'); if ((await tag(nonce, c)) !== t) throw new Error('damaged'); return td.decode(await gunzip(await xor(unb64(c), nonce))); };
  const pw = async (p, salt) => { let h = await H(String(p), 'pw:' + salt + ':' + K); const k2 = await crypto.subtle.importKey('raw', te.encode('pw' + salt), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); for (let i = 0; i < 1500; i++) h = new Uint8Array(await crypto.subtle.sign('HMAC', k2, h)); return b64ws(h).slice(0, 43); };
  return { fp, enc, dec, pw };
}

export async function moved(hub, op, p, now) {
  const S = hub.state.storage, G = hub.env.GOOGLE_URL, mig = (await S.get('mig')) || {};
  const google = async () => { try { const r = await fetch(G, { method: 'POST', body: JSON.stringify(Object.assign({}, p, { via: 'c' })), redirect: 'follow' }); return new Response(await r.text(), { headers: CORS }); } catch (e) { return json({ ok: false, error: 'The main server didn’t answer.' }); } };
  if (op === 'gImport') return gImport(hub, p, now);
  if (op === 'migStat') return json({ ok: true, ready: !!mig.ready, step: mig.step || '', rows: mig.rows || 0, compat: mig.compat, pics: mig.pics || 0, at: mig.at || 0 });
  if (!mig.ready) return google(); // not moved yet: Google still answers these
  const L = lockbox(mig.key), clean = (s, n) => String(s || '').replace(/[<>]/g, '').trim().slice(0, n), okTok = t => /^[a-f0-9]{32}$/.test(String(t || ''));
  const acct = async f => S.get('A:' + f), acctPut = async (f, a) => { await S.put('A:' + f, a); await S.put('K:' + a.kf, f); };
  // a player's save: the one already kept here (sealed with their key), or the copy that came over from Google
  const loadData = async (t, a) => { const id = 'q_' + await sha('id:' + t); if (await S.get(id)) { const r = await hub.fetch(new Request('https://hub/', { method: 'POST', body: JSON.stringify({ op: 'pload', tok: t, via: 'm' }) })).then(x => x.json()).catch(() => null); if (r && r.ok) return r.data; }
    if (a && a.s) { try { const c = await L.dec(a.s); return c ? JSON.parse(c) : null; } catch (e) {} } return null; };
  const ownerOf = async t => { if (!okTok(t)) return false; const f = await S.get('K:' + await L.fp(t)); return !!f && f === mig.owner; };
  const ownerOk = async t => ownerOf(t);
  hub.rl = hub.rl || new Map(); const limit = (k, n, sec) => { const v = hub.rl.get(k), t = now; if (!v || t - v.at > sec * 1000) { hub.rl.set(k, { n: 1, at: t }); return true; } if (v.n >= n) return false; v.n++; return true; };
  const signedIn = async (t, a, extra) => { const data = await loadData(t, a), owner = a.f === mig.owner; // keep the save here from now on
    try { await hub.fetch(new Request('https://hub/', { method: 'POST', body: JSON.stringify({ op: 'pseed', tok: t, data: data || null, owner }) })); } catch (e) {}
    return json(Object.assign({ ok: true, tok: t, data, owner }, extra)); };

  // ---------- Trap House's own Google sign-in (the Google screen says Trap House Casino) ----------
  const gCfg = async () => { const c = (await S.get('payCfg')) || {}, id = (c.m || {}).googleId || '', sec = ((await S.get('paySec')) || {}).googleSecret || ''; return id && sec ? { id, sec } : null; }, gBack = (hub.env.SELF_URL || '') + '/';
  if (op === 'gUrl') { const g = await gCfg(); if (!g) return json({ ok: true, url: '' }); return json({ ok: true, url: 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ response_type: 'code', client_id: g.id, redirect_uri: gBack, scope: 'openid email', prompt: 'select_account' }).toString() }); }
  if (op === 'gcb') { const g = await gCfg(), n = String(p.state || '').split('.')[0]; if (!g || !/^[a-f0-9]{32}$/.test(n) || !p.code) return json({ ok: false, error: 'Sign-in didn’t finish. Try again.' });
    try { const r = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: String(p.code), client_id: g.id, client_secret: g.sec, redirect_uri: gBack, grant_type: 'authorization_code' }) })).json();
      const pl = JSON.parse(td.decode(unb64(String(r.id_token || '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(String(r.id_token || '').split('.')[1].length / 4) * 4, '='))));
      if (pl.aud !== g.id || !pl.email || pl.email_verified === false) return json({ ok: false, error: 'Google didn’t confirm that email.' });
      await S.put('gs:' + n, { email: String(pl.email).toLowerCase(), at: now }); return json({ ok: true }); } catch (e) { return json({ ok: false, error: 'Sign-in didn’t finish. Try again.' }); } }

  // ---------- accounts ----------
  if (op === 'gtake') { const n = String(p.n || ''); if (!/^[a-f0-9]{32}$/.test(n)) return json({ ok: false, error: 'Bad sign-in request.' });
    let got = null; const mine = await S.get('gs:' + n); if (mine) { await S.delete('gs:' + n); if (now - mine.at < 15 * 60000) got = { email: mine.email }; }
    if (!got) { try { const j = await (await fetch(RELAY + '?sso=take&n=' + n, { redirect: 'follow' })).json(); got = j && j.email ? j : null; } catch (e) {} }
    if (!got) return json({ ok: true, waiting: true });
    const email = String(got.email).toLowerCase(), f = await L.fp(email); let a = await acct(f);
    if (!a) { const t = tok(); a = { f, k: await L.enc(t), kf: await L.fp(t), at: now }; await acctPut(f, a); await S.put('acctN', ((await S.get('acctN')) || 0) + 1); }
    return signedIn(await L.dec(a.k), a, { email }); }
  const uName = u => { u = String(u || '').trim().toLowerCase(); return /^[a-z0-9_]{3,16}$/.test(u) ? u : ''; };
  if (op === 'umake') { const u = uName(p.u), pw = String(p.p || ''); if (!u) return json({ ok: false, error: 'Username: 3 to 16 letters, numbers or _.' }); if (pw.length < 8 || pw.length > 64) return json({ ok: false, error: 'Password: at least 8 characters.' });
    if (!limit('m' + String(p.dev || 'x').slice(0, 24), 8, 900)) return json({ ok: false, error: 'Too many tries. Wait 15 minutes.' });
    const f = await L.fp('u:' + u); if (await acct(f)) return json({ ok: false, error: 'That username is taken.' });
    const salt = tok().slice(0, 16), t = tok(), a = { f, k: await L.enc(t), kf: await L.fp(t), pw: salt + '$' + await L.pw(pw, salt), at: now }; await acctPut(f, a); await S.put('acctN', ((await S.get('acctN')) || 0) + 1);
    return signedIn(t, a, { name: u }); }
  if (op === 'ulogin') { const u = uName(p.u), pw = String(p.p || ''); if (!u || !pw) return json({ ok: false, error: 'Wrong username or password.' });
    if (!limit('l' + u, 8, 900)) return json({ ok: false, error: 'Too many tries on this name. Wait 15 minutes.' });
    const a = await acct(await L.fp('u:' + u)), pr = String((a && a.pw) || '').split('$'); if (!a || pr.length !== 2 || (await L.pw(pw, pr[0])) !== pr[1]) return json({ ok: false, error: 'Wrong username or password.' });
    return signedIn(await L.dec(a.k), a, { name: u }); }
  if (op === 'sess') { const t = String(p.tok || ''), dev = String(p.dev || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24); if (!okTok(t) || dev.length < 8) return json({ ok: false, error: 'Sign in first.' });
    hub.sess = hub.sess || new Map(); const k = await sha('ss:' + t), cur = hub.sess.get(k);
    if (p.take || !cur || cur.d === dev || now - cur.at > 6 * 60000) { hub.sess.set(k, { d: dev, at: now }); if (hub.sess.size > 300000) for (const [x, v] of hub.sess) if (now - v.at > 900000) hub.sess.delete(x); return json({ ok: true, mine: true }); }
    return json({ ok: true, mine: false }); }
  if (op === 'acctN') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner.' }); return json({ ok: true, n: (await S.get('acctN')) || 0 }); }

  // ---------- gift codes ----------
  if (op === 'mkcode') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner can make codes.' });
    const reward = String(p.reward || ''); if (!/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return json({ ok: false, error: 'Pick what the code gives.' });
    const uses = Math.max(1, Math.min(1000, Math.floor(+p.uses || 1))), note = clean(p.note, 60), C = (await S.get('codes')) || [], A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c;
    do { c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; } while (C.some(x => x.code === c));
    C.push({ code: c, reward, uses, at: now, note, used: [] }); await S.put('codes', C); return json({ ok: true, code: c, reward, uses }); }
  if (op === 'codes') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner can see codes.' }); const C = (await S.get('codes')) || []; return json({ ok: true, codes: C.slice(-40).reverse().map(x => ({ code: x.code, reward: x.reward, uses: x.uses, note: x.note })) }); }
  if (op === 'redeem') { const code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), who = String(p.who || '').slice(0, 40); if (code.length < 4 || !who) return json({ ok: false, error: 'Type the code.' });
    const C = (await S.get('codes')) || [], x = C.find(y => y.code === code); if (!x) return json({ ok: false, error: 'That code doesn’t work.' });
    if ((x.used || []).includes(who)) return json({ ok: false, error: 'You already used this code.' }); if (+x.uses <= 0) return json({ ok: false, error: 'That code is all used up.' });
    x.uses = +x.uses - 1; x.used = (x.used || []).concat(who).slice(-3000); await S.put('codes', C); return json({ ok: true, reward: x.reward }); }

  // ---------- levels and the three blocks ----------
  const stOf = async id => { const v = await S.get('ps:' + id); if (!v) return { l: 1, a: 0, d: 0, h: 0, u: 0, s: 0 }; const x = String(v).split(',').map(Number); return { l: x[0] || 1, a: x[1] || 0, d: x[2] || 0, h: x[3] || 0, u: x[4] || 0, s: x[5] || 0 }; };
  if (op === 'stPut') { const id = String(p.pid || ''); if (!/^[a-z0-9]{6,24}$/.test(id)) return json({ ok: false, error: 'No player.' }); if (!okTok(p.tok)) return json({ ok: false, error: 'Sign in first.' });
    let st = p.st; if (typeof st === 'string') { try { st = JSON.parse(st); } catch (e) { st = {}; } }
    const l = Math.max(1, Math.min(999, Math.floor(+p.l || 1))), k = ['a', 'd', 'h', 'u', 's'].map(x => Math.max(0, Math.floor(+(st || {})[x] || 0)));
    if (k.reduce((t, x) => t + x, 0) > 3 * (l - 1)) return json({ ok: false, error: 'Too many points.' });
    await S.put('ps:' + id, [l].concat(k).join(',')); return json({ ok: true }); }
  const blkPub = B => B.map(b => b ? { id: b.id, name: b.name, tag: b.tag, em: b.em, col: b.col, names: b.names || [], own: String(b.id || '').startsWith('OWN_'), by: b.by || '', at: b.at, wins: b.wins || 0, safe: Math.max(0, (b.safe || 0) - now) } : null);
  // for now the owner's dev account stays out of the block fights: any block its crew holds goes back to empty
  const blocks = async () => { if (!(await S.get('blkReset1'))) { await S.put('blocks', [null, null, null]); await S.put('blkReset1', Date.now()); } // one time: every city back to empty (the owner asked, Dec 6)
    const B = (await S.get('blocks')) || [null, null, null], op_ = await S.get('ownPid'); let n = 0;
    if (op_) B.forEach((b, i) => { if (i !== 4 && b && Array.isArray(b.mem) && b.mem.includes(op_)) { B[i] = null; n++; } }); /* the owner's crew may hold the main block (4) only */ if (n) await S.put('blocks', B); return B; };
  // one time (the owner asked, Dec 10): the main Trap House block goes to the owner's character. Others can still challenge for it after.
  if (op === 'blkOwn') { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok) || !hub.isOwner || !(await hub.isOwner(tok))) return json({ ok: false, error: 'Owner only.' });
    if (await S.get('blkMainGiven')) return json({ ok: true, done: true, blocks: blkPub(await blocks()) });
    const B = await blocks(), c = await crewOf(), nm = clean(p.name, 14) || 'Owner';
    B[4] = c ? { id: String(c.code || c.id).toUpperCase(), by: nm, name: c.name, tag: c.tag, em: c.em, col: c.col, mem: (c.mem || []).map(m => m.pid).filter(String).slice(0, 100), names: (c.mem || []).map(m => String(m.name || '').slice(0, 14)).slice(0, 30), at: now, wins: 0, safe: 0 }
      : { id: 'OWN_' + String(p.pid || '').slice(0, 40), by: nm, name: nm, tag: '👑', em: '👑', col: '#ffcc33', mem: [String(p.pid || '')], names: [nm], at: now, wins: 0, safe: 0 };
    await S.put('blocks', B); await S.put('blkMainGiven', now); return json({ ok: true, given: true, blocks: blkPub(B) }); }
  if (op === 'blkGet') return json({ ok: true, blocks: blkPub(await blocks()) });
  const crewOf = async () => { const r = await hub.fetch(new Request('https://hub/', { method: 'POST', body: JSON.stringify({ op: 'crewMine', tok: String(p.tok || ''), pid: String(p.pid || ''), name: String(p.name || '') }) })).then(x => x.json()).catch(() => null); return r && r.crew; };
  const pow = async (ids, side) => { let t = 0; for (const id of ids) { const s = await stOf(id); t += 10 + s.l * 0.5 + (side === 'a' ? s.a : s.d) * 3 + s.h * 1.5 + s.s; } return Math.round(t); };
  if (op === 'blkSync') { const c = await crewOf(); if (!c) return json({ ok: false, error: 'Join a crew first.' }); const id = String(c.code || c.id).toUpperCase(), B = await blocks(); let n = 0;
    B.forEach(b => { if (b && b.id === id) { b.mem = (c.mem || []).map(m => m.pid).filter(String).slice(0, 100); b.names = (c.mem || []).map(m => String(m.name || '').slice(0, 14)).slice(0, 30); b.name = c.name; b.tag = c.tag; b.em = c.em; b.col = c.col; n++; } });
    if (n) await S.put('blocks', B); return json({ ok: true, blocks: blkPub(B) }); }
  if (op === 'blkHit') { const i = Math.floor(+p.slot); if (!((i >= 0 && i < 3) || i === 4)) return json({ ok: false, error: 'No block there.' });
    if (i !== 4 && ((/^[a-f0-9]{32}$/.test(String(p.tok || '')) && hub.isOwner && await hub.isOwner(String(p.tok))) || (p.pid && p.pid === await S.get('ownPid')))) return json({ ok: false, error: 'The owner only fights for the main Trap House block.' });
    const c = await crewOf(); if (!c) return json({ ok: false, error: 'You need a crew to take a block. Make one or join one in 👥 Crew.' });
    const id = String(c.code || c.id).toUpperCase(), mine = (c.mem || []).map(m => m.pid).filter(String).slice(0, 100); hub.blkcd = hub.blkcd || new Map();
    if (now - (hub.blkcd.get(id) || 0) < 300000) return json({ ok: false, error: 'Your crew just fought. Catch your breath. Try again in a few minutes.' });
    const B = await blocks(), b = B[i]; if (b && b.id === id) return json({ ok: false, error: 'Your crew already runs this block.' });
    if (b && (b.safe || 0) > now) return json({ ok: false, error: 'This block just changed hands. It’s locked down for ' + Math.ceil((b.safe - now) / 60000) + ' more minutes.' });
    hub.blkcd.set(id, now);
    const fresh = { id, by: clean(p.name, 14) || 'Somebody', name: c.name, tag: c.tag, em: c.em, col: c.col, mem: mine, names: (c.mem || []).map(m => String(m.name || '').slice(0, 14)).slice(0, 30), at: now, wins: 0, safe: now + 10 * 60000 };
    if (!b) { B[i] = fresh; await S.put('blocks', B); return json({ ok: true, won: true, empty: true, blocks: blkPub(B) }); }
    const At = await pow(mine, 'a'), Df = Math.round((await pow(b.mem || [], 'd')) * 1.1), ch = Math.pow(At, 1.5) / (Math.pow(At, 1.5) + Math.pow(Df, 1.5)), won = Math.random() < ch;
    if (won) B[i] = fresh; else b.wins = (b.wins || 0) + 1; await S.put('blocks', B);
    return json({ ok: true, won, att: At, def: Df, them: b.name, chance: Math.round(ch * 100), blocks: blkPub(B) }); }

  // ---------- crew banner pictures ----------
  if (op === 'crewPicGet') { const ids = String(p.ids || '').toUpperCase().split(',').filter(x => /^[A-Z0-9]{3,12}$/.test(x)).slice(0, 40), out = {};
    for (const id of ids) { const v = await S.get('cp:' + id); if (v) out[id] = v; } return json({ ok: true, pics: out }); }
  if (op === 'crewPicPut') { if (!okTok(p.tok)) return json({ ok: false, error: 'Sign in first.' });
    const okImg = v => !v || (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) && v.length <= 90000), crop = String(p.img || ''), full = String(p.full || '');
    if (!okImg(crop) || !okImg(full)) return json({ ok: false, error: 'That picture is too big.' }); const img = crop && full ? crop + '|' + full : crop;
    const c = await crewOf(); if (!c || !c.leader) return json({ ok: false, error: 'Only the crew leader can change the banner.' });
    const id = String(c.code || c.id).toUpperCase(); if (img) await S.put('cp:' + id, img); else await S.delete('cp:' + id); return json({ ok: true, id, img }); }

  // ---------- cast to TV: connection notes for 10 minutes, nothing kept ----------
  if (op === 'castSig') { const c = String(p.code || '').toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(c)) return json({ ok: false, error: 'That TV code isn’t right.' });
    hub.cast = hub.cast || new Map(); for (const [k, v] of hub.cast) if (now - v.at > 600000) hub.cast.delete(k);
    const side = p.side === 'tv' ? 'tv' : 'ph', other = side === 'tv' ? 'ph' : 'tv', box = s => { const k = c + '_' + s; let v = hub.cast.get(k); if (!v) { v = { q: [], at: now }; hub.cast.set(k, v); } return v; };
    if (side === 'tv' && p.hello) hub.cast.set(c + '_on', { q: [], at: now });
    if (side === 'ph' && !hub.cast.get(c + '_on')) return json({ ok: false, error: 'No TV with that code. Check the code on the TV.' });
    if (p.data) { const d = String(p.data); if (d.length > 20000) return json({ ok: false, error: 'Too big.' }); const o = box(other); o.q.push(d); o.at = now; while (JSON.stringify(o.q).length > 60000) o.q.shift(); }
    const mine = box(side), msgs = mine.q; mine.q = []; return json({ ok: true, msgs }); }

  // ---------- payments ----------
  return pay(hub, op, p, now, mig, ownerOk, clean);
}

// ---------- payments: the setup and the Square key came over from Google; the key is never sent to phones ----------
const PAY_METHODS = [['sqcashapp', 'Pay with Cash App', 'auto'], ['stripe', 'Card, Apple Pay or Google Pay (Stripe)', 'auto'], ['paypal', 'PayPal (checkout)', 'auto'],
  ['cashapp', 'Cash App', 'manual', 'email'], ['venmo', 'Venmo', 'manual', 'email'], ['zelle', 'Zelle', 'manual'], ['paypalme', 'PayPal.me', 'manual', 'email'], ['applecash', 'Apple Cash', 'manual'], ['chime', 'Chime', 'manual'],
  ['square', 'Square payment link', 'manual'], ['stripelink', 'Stripe payment link', 'manual'], ['kofi', 'Ko-fi', 'manual'], ['bmc', 'Buy Me a Coffee', 'manual'], ['patreon', 'Patreon', 'manual'], ['gofundme', 'Other link', 'manual'],
  ['btc', 'Bitcoin', 'manual'], ['eth', 'Ethereum', 'manual'], ['usdt', 'USDT', 'manual'], ['ltc', 'Litecoin', 'manual'], ['sol', 'Solana', 'manual'], ['doge', 'Dogecoin', 'manual']];
const PACKS = [{ usd: 1, coins: 25000 }, { usd: 2.99, coins: 80000 }, { usd: 4.99, coins: 150000 }, { usd: 9.99, coins: 350000 }, { usd: 29.99, coins: 1200000 }, { usd: 49.99, coins: 2200000 }, { usd: 99, coins: 5000000 }];
const BAGS = [{ usd: 1, bags: 1 }, { usd: 2.99, bags: 3 }, { usd: 4.99, bags: 5 }, { usd: 9.99, bags: 11 }, { usd: 29.99, bags: 35 }, { usd: 49.99, bags: 60 }, { usd: 99, bags: 125 }];
async function pay(hub, op, p, now, mig, ownerOk, clean) {
  const S = hub.state.storage, cfg = async () => { const c = (await S.get('payCfg')) || {}; c.packs = Array.isArray(c.packs) && c.packs.length ? c.packs : PACKS; c.bagPacks = Array.isArray(c.bagPacks) && c.bagPacks.length ? c.bagPacks : BAGS; c.m = c.m || {}; return c; };
  const sec = async k => ((await S.get('paySec')) || {})[k] || '', secOn = async () => ({ stripeSecret: !!(await sec('stripeSecret')), paypalSecret: !!(await sec('paypalSecret')), squareToken: !!(await sec('squareToken')), googleSecret: !!(await sec('googleSecret')) });
  const pub = async () => { const c = await cfg(), out = []; for (const m of PAY_METHODS) {
      if (m[0] === 'sqcashapp' && await sec('squareToken')) out.push({ id: 'sqcashapp', label: m[1], kind: 'auto', instant: 1 });
      else if (m[0] === 'stripe' && await sec('stripeSecret')) out.push({ id: 'stripe', label: m[1], kind: 'auto', instant: 1 });
      else if (m[0] === 'paypal' && await sec('paypalSecret') && c.m.paypalId) out.push({ id: 'paypal', label: m[1], kind: 'auto', instant: 1 });
      else if (m[2] === 'manual' && (m[3] === 'email' || !c.m.manualOff) && c.m[m[0]]) out.push({ id: m[0], label: m[1], kind: 'manual', value: String(c.m[m[0]]) }); }
    return { ok: true, methods: out, packs: c.packs, bagPacks: c.bagPacks }; };
  const orders = async () => (await S.get('poList')) || [], order = async id => S.get('po:' + id), orderPut = async o => { await S.put('po:' + o.id, o); const L = await orders(); if (!L.includes(o.id)) { L.push(o.id); await S.put('poList', L.slice(-3000)); } };
  const sq = async (path, body) => { try { const r = await fetch('https://connect.squareup.com' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + await sec('squareToken'), 'Square-Version': '2024-10-17', 'content-type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); return await r.json(); } catch (e) { return { errors: [{ detail: String(e).slice(0, 120) }] }; } };
  const sqLoc = async () => { let l = await S.get('sqLoc'); if (l) return l; const j = await sq('/v2/locations'), a = (j.locations || []).find(x => x.status === 'ACTIVE' && (x.capabilities || []).includes('CREDIT_CARD_PROCESSING')) || (j.locations || [])[0]; if (!a) return ''; await S.put('sqLoc', a.id); return a.id; };
  const ppBase = async () => (await cfg()).m.paypalLive ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com';
  const ppTok = async () => { try { const c = await cfg(), r = await fetch((await ppBase()) + '/v1/oauth2/token', { method: 'POST', headers: { Authorization: 'Basic ' + btoa(c.m.paypalId + ':' + await sec('paypalSecret')), 'content-type': 'application/x-www-form-urlencoded' }, body: 'grant_type=client_credentials' }); return (await r.json()).access_token || ''; } catch (e) { return ''; } };
  if (op === 'payCfg') return json(await pub());
  if (op === 'paySave') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner can change payments.' });
    const c = await cfg(); let m = p.methods; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { m = {}; } } m = m || {}; const s2 = (await S.get('paySec')) || {};
    for (const x of PAY_METHODS) if (x[2] === 'manual' && m[x[0]] !== undefined) c.m[x[0]] = clean(m[x[0]], 200);
    if (m.paypalId !== undefined) c.m.paypalId = clean(m.paypalId, 120); if (m.googleId !== undefined) c.m.googleId = clean(m.googleId, 160); if (m.paypalLive !== undefined) c.m.paypalLive = !!m.paypalLive; if (m.manualOff !== undefined) c.m.manualOff = !!m.manualOff;
    for (const k of ['stripeSecret', 'paypalSecret', 'squareToken', 'googleSecret']) { if (m[k] === '__clear__') delete s2[k]; else if (m[k]) s2[k] = String(m[k]).trim().slice(0, 300); } if (m.squareToken) await S.delete('sqLoc'); await S.put('paySec', s2);
    let packs = p.packs; if (typeof packs === 'string') { try { packs = JSON.parse(packs); } catch (e) { packs = null; } } if (Array.isArray(packs)) c.packs = packs.slice(0, 12).map(x => ({ usd: Math.max(0.5, Math.round(+x.usd * 100) / 100), coins: Math.max(1, Math.floor(+x.coins)) }));
    let bp = p.bagPacks; if (typeof bp === 'string') { try { bp = JSON.parse(bp); } catch (e) { bp = null; } } if (Array.isArray(bp)) c.bagPacks = bp.slice(0, 12).map(x => ({ usd: Math.max(0.5, Math.round(+x.usd * 100) / 100), bags: Math.max(1, Math.floor(+x.bags)) }));
    await S.put('payCfg', c); return json({ ok: true, saved: true, secrets: await secOn(), cfg: c }); }
  const stats = async () => { const out = { total: 0, month: 0, today: 0, orders: 0, byMethod: {} }, day = new Date(now - 5 * 3600e3).toISOString().slice(0, 10), mon = day.slice(0, 7);
    for (const id of await orders()) { const o = await order(id); if (!o || (o.st !== 'paid' && o.st !== 'delivered')) continue; const d = new Date((o.at || 0) - 5 * 3600e3).toISOString().slice(0, 10);
      out.total += o.usd; out.orders++; if (d.slice(0, 7) === mon) out.month += o.usd; if (d === day) out.today += o.usd; out.byMethod[o.method] = Math.round(((out.byMethod[o.method] || 0) + o.usd) * 100) / 100; }
    for (const k of ['total', 'month', 'today']) out[k] = Math.round(out[k] * 100) / 100; return out; };
  if (op === 'payAdmin') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner.' }); return json({ ok: true, players: await playerStats(hub, now), stats: await stats(), cfg: await cfg(), secrets: await secOn(), methods: PAY_METHODS }); }
  if (op === 'payStart') { const who = String(p.who || '').slice(0, 40), c = await cfg(), bag = p.cur === 'bag', bp = bag ? c.bagPacks[+p.pack] : null, pack = bag ? (bp && { usd: bp.usd, coins: -bp.bags }) : c.packs[+p.pack], method = String(p.method || '');
    if (!who || !pack) return json({ ok: false, error: 'Pick a pack.' });
    const what = pack.coins < 0 ? (-pack.coins) + ' Suspicious Bag' + (pack.coins < -1 ? 's' : '') : pack.coins.toLocaleString('en-US') + ' Bid Whist coins';
    const m = (await pub()).methods.find(x => x.id === method); if (!m) return json({ ok: false, error: 'That way to pay isn’t set up.' });
    const id = 'BW' + tok().slice(0, 10).toUpperCase(), back = (hub.env.SELF_URL || 'https://traphouse-server.workers.dev') + '?get=paid&o=' + id; let url = '', ext = '';
    if (method === 'sqcashapp') { const loc = await sqLoc(); if (!loc) return json({ ok: false, error: 'Cash App checkout isn’t set up right (Square key).' });
      const r = await sq('/v2/online-checkout/payment-links', { idempotency_key: id, quick_pay: { name: what, price_money: { amount: Math.round(pack.usd * 100), currency: 'USD' }, location_id: loc }, checkout_options: { redirect_url: back, accepted_payment_methods: { cash_app_pay: true, apple_pay: false, google_pay: false, afterpay_clearpay: false } }, payment_note: id });
      if (!r.payment_link || !r.payment_link.url) return json({ ok: false, error: 'Square said: ' + ((r.errors && r.errors[0] && r.errors[0].detail) || 'no checkout') }); url = r.payment_link.url; ext = r.payment_link.order_id; }
    else if (method === 'stripe') { const body = new URLSearchParams({ mode: 'payment', success_url: back, cancel_url: back, client_reference_id: id, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(Math.round(pack.usd * 100)), 'line_items[0][price_data][product_data][name]': what });
      const j = await (await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { Authorization: 'Bearer ' + await sec('stripeSecret'), 'content-type': 'application/x-www-form-urlencoded' }, body })).json(); if (!j.url) return json({ ok: false, error: 'Stripe said: ' + ((j.error && j.error.message) || 'no checkout') }); url = j.url; ext = j.id; }
    else if (method === 'paypal') { const t = await ppTok(); if (!t) return json({ ok: false, error: 'PayPal isn’t answering. Check the keys.' });
      const j = await (await fetch((await ppBase()) + '/v2/checkout/orders', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: JSON.stringify({ intent: 'CAPTURE', purchase_units: [{ reference_id: id, description: what, amount: { currency_code: 'USD', value: pack.usd.toFixed(2) } }], application_context: { return_url: back, cancel_url: back, user_action: 'PAY_NOW' } }) })).json();
      const a = (j.links || []).find(l => l.rel === 'approve' || l.rel === 'payer-action'); if (!a) return json({ ok: false, error: 'PayPal didn’t make a checkout.' }); url = a.href; ext = j.id; }
    await orderPut({ id, who, name: clean(p.name, 20), usd: pack.usd, coins: pack.coins, method, st: m.kind === 'auto' ? 'started' : 'manual', note: '', at: now, ext });
    return json({ ok: true, order: id, url, value: m.value || '', kind: m.kind, usd: pack.usd, coins: Math.max(0, pack.coins), bags: Math.max(0, -pack.coins) }); }
  if (op === 'payCheck') { const o = await order(String(p.order || '')); if (!o || o.who !== String(p.who || '')) return json({ ok: false, error: 'No such order.' });
    if (o.st === 'started') { try {
        if (o.method === 'sqcashapp') { const j = await sq('/v2/orders/' + encodeURIComponent(o.ext)), od = j.order || {}, due = od.net_amount_due_money ? +od.net_amount_due_money.amount : 1, tot = od.total_money ? +od.total_money.amount : 0; if ((od.state === 'COMPLETED' || ((od.tenders || []).length && due === 0)) && tot >= Math.round(o.usd * 100)) o.st = 'paid'; }
        if (o.method === 'stripe') { const j = await (await fetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(o.ext), { headers: { Authorization: 'Bearer ' + await sec('stripeSecret') } })).json(); if (j.payment_status === 'paid') o.st = 'paid'; }
        if (o.method === 'paypal') { const t = await ppTok(), base = await ppBase(); let j = await (await fetch(base + '/v2/checkout/orders/' + encodeURIComponent(o.ext), { headers: { Authorization: 'Bearer ' + t } })).json();
          if (j.status === 'APPROVED') j = await (await fetch(base + '/v2/checkout/orders/' + encodeURIComponent(o.ext) + '/capture', { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'content-type': 'application/json' }, body: '{}' })).json(); if (j.status === 'COMPLETED') o.st = 'paid'; }
      } catch (e) {} if (o.st === 'paid') await orderPut(o); }
    if (o.st === 'paid') { const n = await order(o.id); if (n.st !== 'paid') return json({ ok: true, status: n.st }); n.st = 'delivered'; await orderPut(n); return json({ ok: true, status: 'delivered', coins: Math.max(0, n.coins), bags: Math.max(0, -n.coins) }); }
    return json({ ok: true, status: o.st }); }
  if (op === 'payManual') { const o = await order(String(p.order || '')); if (!o || o.who !== String(p.who || '')) return json({ ok: false, error: 'No such order.' }); if (o.st !== 'manual') return json({ ok: true, status: o.st }); o.st = 'waiting'; o.note = clean(p.note, 120); await orderPut(o); return json({ ok: true, status: 'waiting' }); }
  if (op === 'payInbox') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner.' }); const out = []; for (const id of (await orders()).slice(-60).reverse()) { const o = await order(id); if (o && o.st !== 'started' && o.st !== 'manual') out.push({ id: o.id, name: o.name, usd: o.usd, coins: o.coins, bags: Math.max(0, -o.coins), method: o.method, status: o.st, note: o.note, at: o.at }); } return json({ ok: true, orders: out }); }
  if (op === 'payDecide') { if (!(await ownerOk(p.tok))) return json({ ok: false, error: 'Only the owner.' }); const o = await order(String(p.order || '')); if (!o) return json({ ok: false, error: 'No such order.' }); if (o.st !== 'waiting') return json({ ok: false, error: 'This one is already ' + o.st + '.' }); o.st = p.ok === true || p.ok === 'true' ? 'paid' : 'denied'; await orderPut(o); return json({ ok: true }); }
  return json({ ok: false, error: 'Unknown request.' });
}

// ---------- taking a batch from Google: only after Google confirms it really sent it ----------
async function gImport(hub, p, now) {
  const S = hub.state.storage, G = hub.env.GOOGLE_URL, d = String(p.d || ''), n = String(p.n || ''); if (!/^[A-Za-z0-9]{16,64}$/.test(n) || !d) return json({ ok: false, error: 'Bad batch.' });
  let ok = false; try { const r = await fetch(G + '?' + new URLSearchParams({ op: 'cfOk', n, h: await sha(d), via: 'c' }), { redirect: 'follow' }); ok = !!(await r.json()).ok; } catch (e) {}
  if (!ok) return json({ ok: false, error: 'Google didn’t send that.' });
  const b = JSON.parse(d), mig = (await S.get('mig')) || {};
  if (b.step === 'k') { // the lock key, the test, the owner, the payment setup, levels, blocks and waiting gifts
    const L = lockbox(b.key), v = b.vec || {};
    let compat = false; try { compat = (await L.fp('vec:test')) === v.fp && (await L.pw('pw-test', '0123456789abcdef')) === v.pw && (await L.dec(v.e)) === '{"hello":"world"}' && (await L.dec(await L.enc('round trip'))) === 'round trip'; } catch (e) {}
    Object.assign(mig, { key: b.key, owner: b.owner, compat, step: 'k', at: now }); await S.put('mig', mig);
    if (!compat) return json({ ok: true, compat: false });
    if (b.pay) { await S.put('payCfg', b.pay.cfg || {}); await S.put('paySec', b.pay.sec || {}); }
    for (const k in (b.stats || {})) await S.put('ps:' + k, b.stats[k]);
    if (Array.isArray(b.blocks)) await S.put('blocks', b.blocks);
    for (const k in (b.gifts || {})) { const have = (await S.get('g_' + k)) || []; await S.put('g_' + k, have.concat(b.gifts[k]).slice(-20)); }
    return json({ ok: true, compat: true }); }
  if (!mig.compat) return json({ ok: false, error: 'Not compatible.' });
  if (b.step === 'a') { let n2 = 0; for (const r of b.rows || []) { if (!r.f || !r.k || !r.kf) continue; const had = await S.get('A:' + r.f); if (!had) n2++; await S.put('A:' + r.f, { f: r.f, k: r.k, kf: r.kf, pw: r.pw || '', s: r.s || '', at: r.at || now }); await S.put('K:' + r.kf, r.f); }
    mig.rows = (mig.rows || 0) + n2; mig.step = 'a'; await S.put('mig', mig); if (b.count !== undefined) await S.put('acctN', b.count); return json({ ok: true, took: n2 }); }
  if (b.step === 'c') { await S.put('codes', b.codes || []); mig.step = 'c'; await S.put('mig', mig); return json({ ok: true }); }
  if (b.step === 'o') { const L = []; for (const o of b.orders || []) { await S.put('po:' + o.id, o); L.push(o.id); } const have = (await S.get('poList')) || []; await S.put('poList', have.filter(x => !L.includes(x)).concat(L).slice(-3000)); mig.step = 'o'; await S.put('mig', mig); return json({ ok: true }); }
  if (b.step === 'p') { for (const k in (b.pics || {})) if (!(await S.get('cp:' + k))) await S.put('cp:' + k, b.pics[k]); mig.pics = (mig.pics || 0) + Object.keys(b.pics || {}).length; mig.step = 'p'; await S.put('mig', mig); return json({ ok: true }); }
  if (b.step === 's') { for (const r of b.rows || []) { if (!r.f) continue; const k = 'sn:' + r.f, have = await S.get(k); if (!have || have.a > r.a) await S.put(k, { a: r.a, d: have && have.d > r.d ? have.d : r.d, o: r.o || (have && have.o) || 0 }); } mig.seen = (mig.seen || 0) + (b.rows || []).length; await S.put('mig', mig); return json({ ok: true }); }
  if (b.step === 'done') { mig.ready = true; mig.step = 'done'; mig.at = now; await S.put('mig', mig); return json({ ok: true, ready: true }); }
  return json({ ok: false, error: 'Unknown batch.' });
}

// ---------- counting players (the same way Google did): once ever and once a day per player; the owner's phones don't count ----------
const nyDay = t => new Date(t - 5 * 3600e3).toISOString().slice(0, 10);
export async function seenMark(hub, pid, own, now) { hub.sn = hub.sn || new Map(); const day = nyDay(now), ck = pid + (own ? 'o' : ''); if (hub.sn.get(ck) === day) return; hub.sn.set(ck, day); if (hub.sn.size > 300000) hub.sn.clear();
  const S = hub.state.storage, mig = (await S.get('mig')) || {}; if (!mig.ready) return; const k = 'sn:' + await lockbox(mig.key).fp('pid:' + pid), r = (await S.get(k)) || { a: now, d: '', o: 0 };
  if (r.d !== day || (own && !r.o)) { r.d = day; if (own) r.o = 1; await S.put(k, r); } }
async function playerStats(hub, now) { const S = hub.state.storage, day = nyDay(now), wk = nyDay(now - 6 * 864e5), all = []; let cur;
  do { const m = await S.list({ prefix: 'sn:', limit: 1000, startAfter: cur }); for (const [k, v] of m) { all.push(v); cur = k; } if (m.size < 1000) break; } while (true);
  const them = all.filter(r => !r.o), active = them.filter(r => r.d >= wk).length;
  return { total: them.length, active, new24: them.filter(r => r.a >= now - 864e5).length, quiet: them.length - active, newToday: them.filter(r => nyDay(r.a) === day).length, newWeek: them.filter(r => nyDay(r.a) >= wk).length, onToday: them.filter(r => r.d === day).length,
    since: all.length ? nyDay(Math.min(...all.map(r => r.a))) : day, mine: all.length - them.length }; }
