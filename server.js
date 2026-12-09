/* Bid Whist online tables.
   A tiny free relay: it keeps each table's list of moves for 6 hours so the phones at the table
   can follow the same game. Every phone runs the game itself.
   Optional Google sign-in saves a player's coins and things (their email + saved progress) in the owner's Drive. */
const TTL_ = 21600, AWAY_MS_ = 90000;
const AI_NAMES_ = ['Big Mike', 'Aunt Pat', 'Uncle Ray', 'Keisha', 'Jerome', 'Tasha', 'Cedric', 'Brianna', 'Marcus', 'Dee Dee', 'Pops', 'Lil Tony'];

function doGet(e) { const p = (e && e.parameter) || {}; if (p.get === 'app') return appPage_(p); if (p.get === 'appver') { let a = {}, err = ''; try { a = appApk_(); } catch (x) { err = String(x).slice(0, 160); } const m = String(a.file || '').match(/(\d+)\.apk$/i); return ContentService.createTextOutput(JSON.stringify({ ok: true, id: a.id || '', file: a.file || '', n: m ? +m[1] : 0, url: m ? 'https://allmodsakakrooklyn.github.io/traphousecasino/app/TrapHouseCasino-' + m[1] + '.apk' : '', drive: a.id ? 'https://drive.google.com/uc?export=download&id=' + a.id : '', err: err })).setMimeType(ContentService.MimeType.JSON); } if (p.get === 'paid') return HtmlService.createHtmlOutput('<meta name="viewport" content="width=device-width,initial-scale=1"><div style="font-family:system-ui;text-align:center;padding:40px"><h2>Thanks!</h2><p>Go back to Bid Whist. Your coins show up as soon as the payment clears.</p></div>').setTitle('Bid Whist'); return out_(handle_(p)); }
function doPost(e) { let p = {}; try { p = JSON.parse(e.postData.contents); } catch (x) {} return out_(handle_(p)); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function load_(c) { const s = CacheService.getScriptCache().get('bw_' + c); return s ? JSON.parse(s) : null; }
function put_(t) { CacheService.getScriptCache().put('bw_' + t.code, JSON.stringify(t), TTL_); }
function lock_(fn) { const l = LockService.getScriptLock(); l.waitLock(10000); try { return fn(); } finally { l.releaseLock(); } }
function tok_() { return Utilities.getUuid().replace(/-/g, ''); }
function newCode_() { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; return s; }
function seatOf_(t, tok) { tok = String(tok || ''); if (!tok) return -1; for (let i = 0; i < 4; i++) if (t.seats[i] && t.seats[i].tok === tok) return i; return -1; }
function clean_(s, n) { return String(s || '').replace(/[<>]/g, '').trim().slice(0, n); }
function look_(p) { if (!p.look) return null; try { const s = typeof p.look === 'string' ? p.look : JSON.stringify(p.look); return s.length <= 1500 ? JSON.parse(s) : null; } catch (e) { return null; } }

function view_(t, me, since, chatSince) {
  const now = Date.now();
  return { code: t.code, started: t.started, ended: !!t.ended, seed: t.seed, rules: t.rules, me: me,
    seats: t.seats.map(function (s) { return s ? { name: s.name, look: s.look || null, ai: !!s.ai, pid: s.pid || '', away: !s.ai && now - s.seen > AWAY_MS_, ago: s.ai ? 0 : now - s.seen } : null; }),
    n: t.log.length, log: t.log.slice(Math.max(0, +since || 0)), chat: t.chat.filter(function (m) { return m.i >= (+chatSince || 0); }), ci: t.ci };
}

function handle_(p) {
  try {
    const op = String(p.op || '');
    if (op === 'ping') return { ok: true };
    if (op === 'cfOk') return cfOk_(p);
    if (op === 'cfStat') return { ok: true, step: PropertiesService.getScriptProperties().getProperty('CF_STEP') || '', last: PropertiesService.getScriptProperties().getProperty('CF_LAST') || '' };
    if (p.via !== 'c' && CF_FWD_OPS_.indexOf(op) >= 0 && cfFwdOn_()) { const f = cfFwd_(p); if (f) return f; } // moved to Cloudflare: pass it along (old phones still call here)
    if (op === 'gtake') return gTake_(p);
    if (op === 'umake') return uMake_(p);
    if (op === 'ulogin') return uLogin_(p);
    if (op === 'pload') { const pr = prof_(p.tok); if (!pr) return { ok: false, error: 'Please sign in again.' }; return { ok: true, email: '', data: pr.data, owner: ownerCell_(pr.email) }; }
    if (op === 'mkcode') return mkCode_(p);
    if (op === 'codes') return listCodes_(p);
    if (op === 'redeem') return redeem_(p);
    if (op === 'sig') return sig_(p);
    if (op === 'sess') return sess_(p);
    if (op === 'acctN') return acctN_(p);
    if (op === 'stPut') return stPut_(p);
    if (op === 'blkGet') return blkGet_(p);
    if (op === 'blkHit') return blkHit_(p);
    if (op === 'blkSync') return blkSync_(p);
    if (op === 'crewPicGet') return crewPicGet_(p);
    if (op === 'crewPicPut') return crewPicPut_(p);
    if (op === 'castSig') return castSig_(p); // the game's own cast-to-TV: passes the phone's and the TV's connection notes
    if (op === 'payCfg') return payPublic_();
    if (op === 'payAdmin') return payAdmin_(p);
    if (op === 'paySave') return paySave_(p);
    if (op === 'payStart') return payStart_(p);
    if (op === 'payCheck') return payCheck_(p);
    if (op === 'payManual') return payManual_(p);
    if (op === 'payInbox') return payInbox_(p);
    if (op === 'payDecide') return payDecide_(p);
    if (op === 'psave') { const s = String(p.data || ''); if (s.length > 45000) return { ok: false, error: 'Too much to save.' }; return lock_(function () { const pr = prof_(p.tok); if (!pr) return { ok: false, error: 'Please sign in again.' }; pr.sh.getRange(pr.row, 3, 1, 2).setValues([[enc_(s), new Date()]]); if (pr.plain) encRow_(pr.sh, pr.row); return { ok: true }; }); }
    if (op === 'hi') return friendHi_(p);
    if (op === 'encStat') return { ok: true, last: PropertiesService.getScriptProperties().getProperty('ENC_LAST') || '' };
    if (op === 'intStat') return { ok: true, last: PropertiesService.getScriptProperties().getProperty('INT_LAST') || '' };
    if (op === 'adStat') return { ok: true, last: PropertiesService.getScriptProperties().getProperty('AD_LAST') || '' };
    if (op === 'srvList') return srvList_();
    if (op === 'srvSet') return srvSet_(p);
    if (op === 'srvClaim') return srvClaim_(p);
    if (op === 'srvStat') return srvStat_();
    if (op === 'fstat') return friendStat_(p);
    if (op === 'finv') return friendInv_(p);
    if (op === 'fgift') return friendGift_(p);
    if (op === 'create') return lock_(function () {
      let c; do { c = newCode_(); } while (load_(c));
      let rules = {}; try { rules = typeof p.rules === 'string' ? JSON.parse(p.rules) : (p.rules || {}); } catch (e) {}
      const t = { code: c, at: Date.now(), started: false, seed: 0, rules: rules, log: [], chat: [], ci: 0,
        seats: [{ name: clean_(p.name, 14) || 'Host', look: look_(p), tok: tok_(), seen: Date.now(), pid: pid_(p.pid) }, null, null, null] };
      put_(t); return { ok: true, tok: t.seats[0].tok, table: view_(t, 0, 0, 0) };
    });
    const code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!code) return { ok: false, error: 'Type the table code.' };
    return lock_(function () {
      const t = load_(code); if (!t) return { ok: false, error: 'No table with the code ' + code + '. Check the code, or ask for a new one.' };
      let me = seatOf_(t, p.tok);
      if (op === 'join') {
        if (me >= 0) { t.seats[me].seen = Date.now(); put_(t); return { ok: true, tok: t.seats[me].tok, table: view_(t, me, 0, 0) }; }
        if (t.ended) return { ok: false, error: 'That game is over.' };
        if (t.started) return { ok: false, error: 'That game already started. Ask the host to start a new table.' };
        const want = +p.seat, order = [want, 2, 1, 3].filter(function (s) { return s >= 1 && s <= 3; });
        const s = order.filter(function (i) { return !t.seats[i]; })[0]; if (s === undefined) return { ok: false, error: 'That table is full.' };
        t.seats[s] = { name: clean_(p.name, 14) || 'Player', look: look_(p), tok: tok_(), seen: Date.now(), pid: pid_(p.pid) };
        put_(t); return { ok: true, tok: t.seats[s].tok, table: view_(t, s, 0, 0) };
      }
      if (me < 0) return { ok: false, error: 'You’re not at this table.' };
      t.seats[me].seen = Date.now();
      if (op === 'get') { put_(t); return { ok: true, table: view_(t, me, p.since, p.chatSince) }; }
      if (op === 'seat') { // host moves a player to another empty seat before the game starts
        if (me !== 0 || t.started) return { ok: false, error: 'Only the host can move seats before the game.' };
        const from = +p.from, to = +p.to; if (!(from >= 1 && from <= 3 && to >= 1 && to <= 3) || !t.seats[from] || t.seats[to]) return { ok: false, error: 'Pick an empty seat.' };
        t.seats[to] = t.seats[from]; t.seats[from] = null; put_(t); return { ok: true, table: view_(t, me, 0, 0) };
      }
      if (op === 'start') {
        if (me !== 0) return { ok: false, error: 'Only the host can start.' };
        if (!t.started) {
          t.started = true; t.seed = Math.floor(Math.random() * 2147483646) + 1;
          const used = t.seats.filter(Boolean).map(function (s) { return s.name; }), pool = AI_NAMES_.filter(function (n) { return used.indexOf(n) < 0; });
          for (let i = 1; i < 4; i++) if (!t.seats[i]) t.seats[i] = { name: pool.splice(Math.floor(Math.random() * pool.length), 1)[0], ai: true, tok: tok_(), seen: Date.now() };
        }
        put_(t); return { ok: true, table: view_(t, me, 0, 0) };
      }
      if (op === 'act') {
        if (!t.started || t.ended) return { ok: false, error: 'The game isn’t running.' };
        let a = p.a; try { if (typeof a === 'string') a = JSON.parse(a); } catch (e) { a = null; }
        if (!a || typeof a !== 'object' || JSON.stringify(a).length > 600) return { ok: false, error: 'Bad move.' };
        const n = +p.n; if (n !== t.log.length) { put_(t); return { ok: false, stale: true, table: view_(t, me, n, 1e9) }; }
        const s = +a.s; if (!(s >= 0 && s < 4)) return { ok: false, error: 'Bad seat.' };
        const kind = String(a.t || '');
        if (kind === 'ai') { if (me !== 0) return { ok: false, error: 'Only the host can do that.' }; t.seats[s].ai = true; }
        else if (kind === 'human') { if (s !== me) return { ok: false, error: 'That’s not your seat.' }; t.seats[s].ai = false; }
        else if (s !== me && !(me === 0 && t.seats[s].ai)) return { ok: false, error: 'It’s not your seat.' };
        a.i = n; t.log.push(a); put_(t); return { ok: true, n: t.log.length };
      }
      if (op === 'chat') {
        const text = clean_(p.text, 200); if (!text) return { ok: false, error: 'Type a message.' };
        t.chat.push({ i: t.ci++, s: me, name: t.seats[me].name, text: text, at: Date.now() }); t.chat = t.chat.slice(-40);
        put_(t); return { ok: true, table: view_(t, me, 1e9, p.chatSince) };
      }
      if (op === 'end') { if (me === 0) t.ended = true; put_(t); return { ok: true }; }
      if (op === 'leave') {
        if (!t.started) { if (me === 0) t.ended = true; else t.seats[me] = null; }
        else t.seats[me].seen = 0;
        put_(t); return { ok: true };
      }
      return { ok: false, error: 'Unknown request.' };
    });
  } catch (e) { return { ok: false, error: String(e && e.message || e) }; }
}

/* ---------- Google sign-in: keep a player's coins and things on any phone ----------
   The Google part runs on the developer's Findrova sign-in relay, which only hands back the person's confirmed email.
   Saved progress lives in one sheet ("Bid Whist players") in this script owner's Google Drive. */
const RELAY_ = 'https://script.google.com/macros/s/AKfycbxlyAqB-oaa_smm6arYZm3LGl31tfnIRVx_ujgwhjTfMV97Lniij5p-vQLf37UK6toH/exec';
function book_() {
  const props = PropertiesService.getScriptProperties(); let id = props.getProperty('PLAYERS_SHEET'), ss = null;
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) { ss = SpreadsheetApp.create('Bid Whist players'); ss.getSheets()[0].getRange(1, 1, 1, 5).setValues([['Email', 'Sign-in key', 'Saved progress', 'Saved at', 'Joined']]); props.setProperty('PLAYERS_SHEET', ss.getId()); }
  return ss.getSheets()[0];
}
function prof_(tok) {
  tok = String(tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return null;
  const sh = book_(), n = sh.getLastRow(); if (n < 2) return null;
  const v = sh.getRange(2, 1, n - 1, 6).getValues(), f = fp_(tok);
  for (let i = 0; i < v.length; i++) if (v[i][5] === f || v[i][1] === tok) { let data = null; try { const c = dec_(v[i][2]); data = c ? JSON.parse(c) : null; } catch (e) {} return { sh: sh, row: i + 2, email: v[i][0], data: data, plain: v[i][5] !== f }; }
  return null;
}
// ---------- game accounts (for people who don't use Google): a username and a password made just for this game ----------
// The password is never stored: only a salted, slow hash of it (column G). The username is stored as a fingerprint like emails are.
function pwHash_(pw, salt) { let h = Utilities.computeHmacSha256Signature(String(pw), 'pw:' + salt + ':' + encKey_()); for (let i = 0; i < 1500; i++) h = Utilities.computeHmacSha256Signature(h, Utilities.newBlob('pw' + salt).getBytes()); return Utilities.base64EncodeWebSafe(h).slice(0, 43); }
function uName_(u) { u = String(u || '').trim().toLowerCase(); return /^[a-z0-9_]{3,16}$/.test(u) ? u : ''; }
function uLimit_(key) { const C = CacheService.getScriptCache(), k = 'ul_' + key, n = +(C.get(k) || 0); if (n >= 8) return false; C.put(k, String(n + 1), 900); return true; } // 8 tries per 15 minutes
function uMake_(p) {
  const u = uName_(p.u), pw = String(p.p || ''); if (!u) return { ok: false, error: 'Username: 3 to 16 letters, numbers or _.' }; if (pw.length < 8 || pw.length > 64) return { ok: false, error: 'Password: at least 8 characters.' };
  if (!uLimit_('m' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(p.dev || 'x'))).slice(0, 12))) return { ok: false, error: 'Too many tries. Wait 15 minutes.' };
  return lock_(function () { const sh = book_(), last = sh.getLastRow(), v = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues() : [], id = fp_('u:' + u);
    for (let i = 0; i < v.length; i++) if (v[i][0] === id) return { ok: false, error: 'That username is taken.' };
    const salt = tok_().slice(0, 16), tok = tok_(); sh.appendRow([id, enc_(tok), '', '', new Date(), fp_(tok), salt + '$' + pwHash_(pw, salt)]); return { ok: true, tok: tok, name: u, data: null, owner: false }; }); }
function uLogin_(p) {
  const u = uName_(p.u), pw = String(p.p || ''); if (!u || !pw) return { ok: false, error: 'Wrong username or password.' };
  if (!uLimit_('l' + u)) return { ok: false, error: 'Too many tries on this name. Wait 15 minutes.' };
  const sh = book_(), last = sh.getLastRow(); if (last < 2) return { ok: false, error: 'Wrong username or password.' };
  const v = sh.getRange(2, 1, last - 1, 7).getValues(), id = fp_('u:' + u);
  for (let i = 0; i < v.length; i++) if (v[i][0] === id) { const pr = String(v[i][6] || '').split('$'); if (pr.length !== 2 || pwHash_(pw, pr[0]) !== pr[1]) return { ok: false, error: 'Wrong username or password.' };
    let data = null; try { const c = dec_(v[i][2]); data = c ? JSON.parse(c) : null; } catch (e) {} return { ok: true, tok: dec_(v[i][1]), name: u, data: data, owner: false }; }
  return { ok: false, error: 'Wrong username or password.' };
}
function gTake_(p) {
  const n = String(p.n || ''); if (!/^[a-f0-9]{32}$/.test(n)) return { ok: false, error: 'Bad sign-in request.' };
  let got = null; try { const r = UrlFetchApp.fetch(RELAY_ + '?sso=take&n=' + n, { muteHttpExceptions: true, followRedirects: true }); const j = JSON.parse(r.getContentText()); got = j && j.email ? j : null; } catch (e) {}
  if (!got) return { ok: true, waiting: true };
  const email = String(got.email).toLowerCase();
  return lock_(function () {
    const sh = book_(), last = sh.getLastRow(), v = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [], ef = fp_(email);
    for (let i = 0; i < v.length; i++) if (v[i][0] === ef || String(v[i][0]).toLowerCase() === email) { let data = null; try { const c = dec_(v[i][2]); data = c ? JSON.parse(c) : null; } catch (e) {} const tk = dec_(v[i][1]); if (v[i][0] !== ef) encRow_(sh, i + 2); return { ok: true, email: email, tok: tk, data: data, owner: isOwner_(email) }; }
    const tok = tok_(); sh.appendRow([ef, enc_(tok), '', '', new Date(), fp_(tok)]); return { ok: true, email: email, tok: tok, data: null, owner: isOwner_(email) };
  });
}

/* ---------- The game's QR code / invite link ----------
   One link for everyone: Android phones get the newest Bid Whist app stored with this server
   (Google Drive > "Bid Whist app"; a new BidWhist….apk anywhere in this Drive is copied in), and a table code
   in the link opens that table in the app. Other phones see how to get it. */
function appFolder_() { const it = DriveApp.getRootFolder().getFoldersByName('Bid Whist app'); return it.hasNext() ? it.next() : DriveApp.getRootFolder().createFolder('Bid Whist app'); }
function appApk_() {
  const cache = CacheService.getScriptCache(), hit = cache.get('APP_APK'); if (hit) return JSON.parse(hit);
  const dir = appFolder_(), dirId = dir.getId(), props = PropertiesService.getScriptProperties();
  try { let done = []; try { done = JSON.parse(props.getProperty('APP_COPIED') || '[]'); } catch (e) {}
    const fresh = [], found = DriveApp.searchFiles("title contains 'BidWhist' and trashed = false");
    while (found.hasNext()) { const f = found.next(); if (/\.apk$/i.test(f.getName()) && done.indexOf(f.getId()) < 0) fresh.push(f); }
    fresh.sort(function (x, y) { return x.getDateCreated() - y.getDateCreated(); });
    fresh.forEach(function (f) { let inDir = false; const ps = f.getParents(); while (ps.hasNext()) if (ps.next().getId() === dirId) inDir = true; if (!inDir) { try { f.makeCopy(f.getName(), dir); } catch (e) {} } done.push(f.getId()); });
    props.setProperty('APP_COPIED', JSON.stringify(done.slice(-200)));
  } catch (e) {}
  try { appFromGithub_(dir); } catch (e) {}
  const all = [], it = dir.getFiles(); while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && /\.apk$/i.test(f.getName())) all.push(f); }
  all.sort(function (x, y) { return y.getDateCreated() - x.getDateCreated(); });
  let out = { id: '' };
  if (all.length) { const f = all[0]; out = { id: f.getId(), file: f.getName(), created: f.getDateCreated().getTime() };
    try { if (f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) {}
    all.slice(1).forEach(function (o) { try { o.setTrashed(true); } catch (e) {} }); }
  cache.put('APP_APK', JSON.stringify(out), 120); return out;
}
function appPage_(p) {
  let a = {}; try { a = appApk_(); } catch (e) {}
  const dl = a.id ? 'https://drive.google.com/uc?export=download&id=' + a.id : '', code = String(p.join || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  const h = function (x) { return String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  const open = code ? 'intent://join/' + code + '#Intent;scheme=bidwhist;package=com.allmods.bidwhist;' + (dl ? 'S.browser_fallback_url=' + encodeURIComponent(dl) + ';' : '') + 'end' : '';
  const html = '<!doctype html><meta charset="utf-8"><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:28px 18px;background:#140d22;color:#f4efff}' +
    'p{color:#cbbfe6;max-width:360px;margin:8px auto}a.b{display:block;margin:14px auto;max-width:330px;padding:16px;border-radius:14px;color:#1b1030;text-decoration:none;font-weight:800;font-size:18px;background:#ffd35a}a.g{background:#7ee0a1}small{color:#9d8fc0}</style>' +
    '<h2>🎲 Trap House Casino</h2>' + (code ? '<p>You’re invited to table <b style="color:#ffd35a;letter-spacing:3px">' + h(code) + '</b></p>' : '') +
    '<div id="an">' + (open ? '<a class="b g" target="_top" href="' + h(open) + '">Open the table in Trap House Casino</a>' : '') +
    (dl ? '<a class="b" target="_top" href="' + h(dl) + '">Download Trap House Casino for Android</a><p><small>After it downloads, open the file and tap <b>Install</b>. The first time, Android asks you to allow installs from your browser.' + (code ? ' Then open the app, tap <b>Play with friends</b> and type the code <b>' + h(code) + '</b>.' : '') + '</small></p>' : '<p>The app isn’t uploaded yet. Ask the person who sent this.</p>') + '</div>' +
    '<div id="other" style="display:none"><p>Trap House Casino is an Android app. Open this link on an Android phone to get it.</p></div>' +
    '<script>if(!/android/i.test(navigator.userAgent)){document.getElementById("other").style.display="block";}<\/script>';
  return HtmlService.createHtmlOutput(html).setTitle('Trap House Casino').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
// Run once from the editor so Google asks for everything the server needs (sign-in, the players sheet, the app folder).
function setUpEverything() { book_(); UrlFetchApp.fetch(RELAY_ + '?sso=list', { muteHttpExceptions: true }); appFolder_(); try { GmailApp.search('from:@cash.app', 0, 1); mailTrigger_(); } catch (e) { Logger.log('Gmail check not set up: ' + e); } }

/* ---------- The owner: whoever owns this server gets everything ----------
   No email is written down anywhere: the person who signs in with the same Google account
   that runs this script is the owner (unlimited coins, everything unlocked, the code maker). */
function ownerEmail_() { const C = CacheService.getScriptCache(); let me = C.get('OWNER_ID') || ''; if (!me) { try { me = String(Session.getEffectiveUser().getEmail() || ''); } catch (e) {} if (!me) { try { me = String(DriveApp.getRootFolder().getOwner().getEmail() || ''); } catch (e) {} } if (me) C.put('OWNER_ID', me.toLowerCase(), 21600); } return me.toLowerCase(); }
function isOwner_(email) { const me = ownerEmail_(); return !!me && me === String(email || '').toLowerCase(); }

/* ---------- Gift codes: the owner makes short codes, players type them in to get coins or things ---------- */
function codeSheet_() {
  const ss = book_().getParent(); let sh = ss.getSheetByName('Codes');
  if (!sh) { sh = ss.insertSheet('Codes', ss.getNumSheets()); sh.getRange(1, 1, 1, 6).setValues([['Code', 'Gives', 'Uses left', 'Made', 'Note', 'Used by']]); }
  return sh;
}
function ownerOk_(tok) { const pr = prof_(tok); return pr && ownerCell_(pr.email) ? pr : null; }
function mkCode_(p) {
  if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner can make codes.' };
  const reward = String(p.reward || ''); if (!/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return { ok: false, error: 'Pick what the code gives.' };
  const uses = Math.max(1, Math.min(1000, Math.floor(+p.uses || 1))), note = clean_(p.note, 60);
  return lock_(function () {
    const sh = codeSheet_(), last = sh.getLastRow(), have = last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; let c;
    do { c = ''; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; } while (have.indexOf(c) >= 0);
    sh.appendRow([c, reward, uses, new Date(), note, '']); return { ok: true, code: c, reward: reward, uses: uses };
  });
}
function listCodes_(p) {
  if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner can see codes.' };
  const sh = codeSheet_(), last = sh.getLastRow(); if (last < 2) return { ok: true, codes: [] };
  const v = sh.getRange(Math.max(2, last - 39), 1, Math.min(40, last - 1), 5).getValues();
  return { ok: true, codes: v.reverse().map(function (r) { return { code: r[0], reward: r[1], uses: r[2], note: r[4] }; }) };
}
function redeem_(p) {
  const code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), who = String(p.who || '').slice(0, 40);
  if (code.length < 4 || !who) return { ok: false, error: 'Type the code.' };
  return lock_(function () {
    const sh = codeSheet_(), last = sh.getLastRow(); if (last < 2) return { ok: false, error: 'That code doesn’t work.' };
    const v = sh.getRange(2, 1, last - 1, 6).getValues();
    for (let i = 0; i < v.length; i++) if (v[i][0] === code) {
      const used = String(v[i][5] || '').split(',').filter(String);
      if (used.indexOf(who) >= 0) return { ok: false, error: 'You already used this code.' };
      if (+v[i][2] <= 0) return { ok: false, error: 'That code is all used up.' };
      used.push(who); sh.getRange(i + 2, 3).setValue(+v[i][2] - 1); sh.getRange(i + 2, 6).setValue(used.join(',').slice(-45000));
      return { ok: true, reward: v[i][1] };
    }
    return { ok: false, error: 'That code doesn’t work.' };
  });
}

/* ---------- Voice & video chat: phones at a table find each other through here, then talk directly ---------- */
// Cast to TV: the TV page shows a 6-letter code; the phone sends its connection note to that code and the TV answers.
// Notes only live 10 minutes and nothing is saved. Picture and sound then go straight from the phone to the TV over Wi-Fi.
function castSig_(p) {
  const c = String(p.code || '').toUpperCase(); if (!/^[A-Z2-9]{6}$/.test(c)) return { ok: false, error: 'That TV code isn’t right.' };
  const side = p.side === 'tv' ? 'tv' : 'ph', other = side === 'tv' ? 'ph' : 'tv', C = CacheService.getScriptCache(), key = function (s) { return 'cast_' + c + '_' + s; };
  return lock_(function () {
    if (side === 'tv' && p.hello) C.put('cast_' + c + '_on', '1', 600);
    if (side === 'ph' && !C.get('cast_' + c + '_on')) return { ok: false, error: 'No TV with that code. Check the code on the TV.' };
    if (p.data) { const d = String(p.data); if (d.length > 20000) return { ok: false, error: 'Too big.' }; let q = []; try { q = JSON.parse(C.get(key(other)) || '[]'); } catch (e) {} q.push(d); while (JSON.stringify(q).length > 60000) q.shift(); C.put(key(other), JSON.stringify(q), 600); }
    let mine = []; try { mine = JSON.parse(C.get(key(side)) || '[]'); } catch (e) {} if (mine.length) C.remove(key(side));
    return { ok: true, msgs: mine };
  });
}
function sig_(p) {
  const c = String(p.code || '').toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(c)) return { ok: false, error: 'No table.' };
  const t = load_(c); if (!t) return { ok: false, error: 'That table is gone.' };
  const me = seatOf_(t, p.tok); if (me < 0) return { ok: false, error: 'Not at this table.' };
  const C = CacheService.getScriptCache(), key = function (s) { return 'bwsig_' + c + '_' + s; };
  return lock_(function () {
    if (p.to !== undefined && p.data) {
      const to = +p.to; if (!(to >= 0 && to < 4) || to === me) return { ok: false, error: 'Bad seat.' };
      const d = String(p.data); if (d.length > 20000) return { ok: false, error: 'Too big.' };
      let q = []; try { q = JSON.parse(C.get(key(to)) || '[]'); } catch (e) {}
      q.push({ f: me, d: d }); while (JSON.stringify(q).length > 90000) q.shift();
      C.put(key(to), JSON.stringify(q), 600);
    }
    let mine = []; try { mine = JSON.parse(C.get(key(me)) || '[]'); } catch (e) {}
    if (mine.length) C.remove(key(me));
    return { ok: true, me: me, msgs: mine };
  });
}

/* ---------- Selling coins with the owner's own payment accounts ----------
   The owner fills in their payment methods in Developer settings (in the game). Only methods that have something
   filled in are offered to players. Stripe and PayPal are checked automatically through their own APIs: coins are
   given only when Stripe/PayPal says the money was paid. Every other method (Cash App, Venmo, Zelle…) is a
   person-to-person payment the game can't see, so the owner gets a notice and approves it with one tap.
   Secret keys live only in this script's private properties: they're never sent to phones or written in code. */
const PAY_METHODS_ = [
  ['sqcashapp', 'Pay with Cash App', 'auto'],
  ['stripe', 'Card, Apple Pay or Google Pay (Stripe)', 'auto'], ['paypal', 'PayPal (checkout)', 'auto'],
  ['cashapp', 'Cash App', 'manual', 'email'], ['venmo', 'Venmo', 'manual', 'email'], ['zelle', 'Zelle', 'manual'], ['paypalme', 'PayPal.me', 'manual', 'email'],
  ['applecash', 'Apple Cash', 'manual'], ['chime', 'Chime', 'manual'], ['square', 'Square payment link', 'manual'], ['stripelink', 'Stripe payment link', 'manual'],
  ['kofi', 'Ko-fi', 'manual'], ['bmc', 'Buy Me a Coffee', 'manual'], ['patreon', 'Patreon', 'manual'], ['gofundme', 'Other link', 'manual'],
  ['btc', 'Bitcoin', 'manual'], ['eth', 'Ethereum', 'manual'], ['usdt', 'USDT', 'manual'], ['ltc', 'Litecoin', 'manual'], ['sol', 'Solana', 'manual'], ['doge', 'Dogecoin', 'manual']
];
const PAY_SECRETS_ = ['stripeSecret', 'paypalSecret', 'squareToken'];
const PACKS_DEFAULT_ = [{ usd: 1, coins: 25000 }, { usd: 2.99, coins: 80000 }, { usd: 4.99, coins: 150000 }, { usd: 9.99, coins: 350000 }, { usd: 29.99, coins: 1200000 }, { usd: 49.99, coins: 2200000 }, { usd: 99, coins: 5000000 }];
// Suspicious Bags: the second currency. Only sold for real money (never won), same number of packs as coins.
const BAG_PACKS_DEFAULT_ = [{ usd: 1, bags: 1 }, { usd: 2.99, bags: 3 }, { usd: 4.99, bags: 5 }, { usd: 9.99, bags: 11 }, { usd: 29.99, bags: 35 }, { usd: 49.99, bags: 60 }, { usd: 99, bags: 125 }];
function payCfg_() { let c = {}; try { c = JSON.parse(PropertiesService.getScriptProperties().getProperty('PAY_CFG') || '{}'); } catch (e) {} c.packs = Array.isArray(c.packs) && c.packs.length ? c.packs : PACKS_DEFAULT_; c.bagPacks = Array.isArray(c.bagPacks) && c.bagPacks.length ? c.bagPacks : BAG_PACKS_DEFAULT_; c.m = c.m || {}; return c; }
function paySecret_(k) { return PropertiesService.getScriptProperties().getProperty('PAY_' + k) || ''; }
function payPublic_() {
  const c = payCfg_(), out = [];
  PAY_METHODS_.forEach(function (m) {
    if (m[0] === 'sqcashapp' && paySecret_('squareToken')) out.push({ id: 'sqcashapp', label: m[1], kind: 'auto', instant: 1 });
    else if (m[0] === 'stripe' && paySecret_('stripeSecret')) out.push({ id: 'stripe', label: m[1], kind: 'auto', instant: 1 });
    else if (m[0] === 'paypal' && paySecret_('paypalSecret') && c.m.paypalId) out.push({ id: 'paypal', label: m[1], kind: 'auto', instant: 1 });
    else if (m[2] === 'manual' && (m[3] === 'email' || !c.m.manualOff) && c.m[m[0]]) out.push({ id: m[0], label: m[1], kind: 'manual', value: String(c.m[m[0]]) });
  });
  return { ok: true, methods: out, packs: c.packs, bagPacks: c.bagPacks };
}
function paySave_(p) {
  if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner can change payments.' };
  const c = payCfg_(); let m = p.methods; if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { m = {}; } }
  m = m || {}; const props = PropertiesService.getScriptProperties();
  PAY_METHODS_.forEach(function (x) { if (x[2] === 'manual' && m[x[0]] !== undefined) c.m[x[0]] = clean_(m[x[0]], 200); });
  if (m.paypalId !== undefined) c.m.paypalId = clean_(m.paypalId, 120); if (m.paypalLive !== undefined) c.m.paypalLive = !!m.paypalLive; if (m.manualOff !== undefined) c.m.manualOff = !!m.manualOff;
  PAY_SECRETS_.forEach(function (k) { if (m[k] === '__clear__') props.deleteProperty('PAY_' + k); else if (m[k]) props.setProperty('PAY_' + k, String(m[k]).trim().slice(0, 300)); });
  let packs = p.packs; if (typeof packs === 'string') { try { packs = JSON.parse(packs); } catch (e) { packs = null; } }
  if (Array.isArray(packs)) c.packs = packs.slice(0, 12).map(function (x) { return { usd: Math.max(0.5, Math.round(+x.usd * 100) / 100), coins: Math.max(1, Math.floor(+x.coins)) }; });
  let bp = p.bagPacks; if (typeof bp === 'string') { try { bp = JSON.parse(bp); } catch (e) { bp = null; } }
  if (Array.isArray(bp)) c.bagPacks = bp.slice(0, 12).map(function (x) { return { usd: Math.max(0.5, Math.round(+x.usd * 100) / 100), bags: Math.max(1, Math.floor(+x.bags)) }; });
  props.setProperty('PAY_CFG', JSON.stringify(c));
  return { ok: true, saved: true, secrets: { stripeSecret: !!paySecret_('stripeSecret'), paypalSecret: !!paySecret_('paypalSecret'), squareToken: !!paySecret_('squareToken') }, cfg: c };
}
// Money made from coin packs: every order whose money came in (paid, or paid and delivered)
function payStats_() {
  const sh = orderSheet_(), last = sh.getLastRow(), out = { total: 0, month: 0, today: 0, orders: 0, byMethod: {} }; if (last < 2) return out;
  const v = sh.getRange(2, 1, last - 1, 9).getValues(), now = new Date(), tz = Session.getScriptTimeZone(), day = Utilities.formatDate(now, tz, 'yyyy-MM-dd'), mon = day.slice(0, 7);
  v.forEach(function (r) { if (r[6] !== 'paid' && r[6] !== 'delivered') return; const usd = +r[3] || 0, d = r[8] instanceof Date ? Utilities.formatDate(r[8], tz, 'yyyy-MM-dd') : '';
    out.total += usd; out.orders++; if (d.slice(0, 7) === mon) out.month += usd; if (d === day) out.today += usd; out.byMethod[r[5]] = Math.round(((out.byMethod[r[5]] || 0) + usd) * 100) / 100; });
  out.total = Math.round(out.total * 100) / 100; out.month = Math.round(out.month * 100) / 100; out.today = Math.round(out.today * 100) / 100; return out;
}
function payAdmin_(p) { if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner.' }; const c = payCfg_(); let players = null; try { players = playerStats_(); } catch (e) {} return { ok: true, players: players, stats: payStats_(), cfg: c, secrets: { stripeSecret: !!paySecret_('stripeSecret'), paypalSecret: !!paySecret_('paypalSecret'), squareToken: !!paySecret_('squareToken') }, methods: PAY_METHODS_ }; }
function orderSheet_() { const ss = book_().getParent(); let sh = ss.getSheetByName('Coin orders'); if (!sh) { sh = ss.insertSheet('Coin orders', ss.getNumSheets()); sh.getRange(1, 1, 1, 11).setValues([['Order', 'Player', 'Name', 'USD', 'Coins', 'Method', 'Status', 'Their note', 'Made', 'Payment ID', 'Seen by owner']]); } return sh; }
function orderFind_(id) { const sh = orderSheet_(), last = sh.getLastRow(); if (last < 2) return null; const v = sh.getRange(2, 1, last - 1, 11).getValues(); for (let i = v.length - 1; i >= 0; i--) if (v[i][0] === id) return { sh: sh, row: i + 2, v: v[i] }; return null; }
function payUrl_() { try { return ScriptApp.getService().getUrl(); } catch (e) { return ''; } }
function payStart_(p) {
  const who = String(p.who || '').slice(0, 40), c = payCfg_(), bag = p.cur === 'bag', bp = bag ? c.bagPacks[+p.pack] : null, pack = bag ? (bp && { usd: bp.usd, coins: -bp.bags }) : c.packs[+p.pack], method = String(p.method || '');
  if (!who || !pack) return { ok: false, error: 'Pick a pack.' };
  const what = pack.coins < 0 ? (-pack.coins) + ' Suspicious Bag' + (pack.coins < -1 ? 's' : '') : pack.coins.toLocaleString() + ' Bid Whist coins'; // a bag order keeps its bag count as a negative number in the Coins column
  const pub = payPublic_().methods.filter(function (m) { return m.id === method; })[0]; if (!pub) return { ok: false, error: 'That way to pay isn’t set up.' };
  const id = 'BW' + Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
  let url = '', ext = '';
  const back = payUrl_() + '?get=paid&o=' + id;
  if (method === 'stripe') {
    const r = UrlFetchApp.fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'post', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + paySecret_('stripeSecret') },
      payload: { 'mode': 'payment', 'success_url': back, 'cancel_url': back, 'client_reference_id': id, 'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(Math.round(pack.usd * 100)), 'line_items[0][price_data][product_data][name]': what } });
    const j = JSON.parse(r.getContentText() || '{}'); if (!j.url) return { ok: false, error: 'Stripe said: ' + ((j.error && j.error.message) || 'no checkout') }; url = j.url; ext = j.id;
  } else if (method === 'sqcashapp') {
    const loc = sqLocation_(); if (!loc) return { ok: false, error: 'Cash App checkout isn’t set up right (Square key).' };
    const r = sqFetch_('/v2/online-checkout/payment-links', { idempotency_key: id, quick_pay: { name: what, price_money: { amount: Math.round(pack.usd * 100), currency: 'USD' }, location_id: loc },
      checkout_options: { redirect_url: back, accepted_payment_methods: { cash_app_pay: true, apple_pay: false, google_pay: false, afterpay_clearpay: false } }, payment_note: id });
    if (!r.payment_link || !r.payment_link.url) return { ok: false, error: 'Square said: ' + ((r.errors && r.errors[0] && r.errors[0].detail) || 'no checkout') }; url = r.payment_link.url; ext = r.payment_link.order_id;
  } else if (method === 'paypal') {
    const tok = paypalToken_(); if (!tok) return { ok: false, error: 'PayPal isn’t answering. Check the keys.' };
    const r = UrlFetchApp.fetch(paypalBase_() + '/v2/checkout/orders', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tok },
      payload: JSON.stringify({ intent: 'CAPTURE', purchase_units: [{ reference_id: id, description: what, amount: { currency_code: 'USD', value: pack.usd.toFixed(2) } }], application_context: { return_url: back, cancel_url: back, user_action: 'PAY_NOW' } }) });
    const j = JSON.parse(r.getContentText() || '{}'); const a = (j.links || []).filter(function (l) { return l.rel === 'approve' || l.rel === 'payer-action'; })[0]; if (!a) return { ok: false, error: 'PayPal didn’t make a checkout.' }; url = a.href; ext = j.id;
  }
  lock_(function () { orderSheet_().appendRow([id, who, clean_(p.name, 20), pack.usd, pack.coins, method, method === 'stripe' || method === 'paypal' || method === 'sqcashapp' ? 'started' : 'manual', '', new Date(), ext, '']); });
  return { ok: true, order: id, url: url, value: pub.value || '', kind: pub.kind, usd: pack.usd, coins: Math.max(0, pack.coins), bags: Math.max(0, -pack.coins) };
}
// Square (Cash App Pay): the access token lives only in this script's properties. The shop's location is looked up once.
function sqFetch_(path, body) { try { const r = UrlFetchApp.fetch('https://connect.squareup.com' + path, { method: body ? 'post' : 'get', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + paySecret_('squareToken'), 'Square-Version': '2024-10-17' }, payload: body ? JSON.stringify(body) : undefined }); return JSON.parse(r.getContentText() || '{}'); } catch (e) { return { errors: [{ detail: String(e).slice(0, 120) }] }; } }
function sqLocation_() { const P = PropertiesService.getScriptProperties(), tk = paySecret_('squareToken'); if (!tk) return ''; const k = 'SQ_LOC_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tk)).slice(0, 10); let l = P.getProperty(k); if (l) return l;
  const j = sqFetch_('/v2/locations'), a = (j.locations || []).filter(function (x) { return x.status === 'ACTIVE' && (x.capabilities || []).indexOf('CREDIT_CARD_PROCESSING') >= 0; })[0] || (j.locations || [])[0]; if (!a) return ''; P.setProperty(k, a.id); return a.id; }
function paypalBase_() { return payCfg_().m.paypalLive ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'; }
function paypalToken_() { try { const r = UrlFetchApp.fetch(paypalBase_() + '/v1/oauth2/token', { method: 'post', muteHttpExceptions: true, headers: { Authorization: 'Basic ' + Utilities.base64Encode(payCfg_().m.paypalId + ':' + paySecret_('paypalSecret')) }, payload: { grant_type: 'client_credentials' } }); return JSON.parse(r.getContentText()).access_token || ''; } catch (e) { return ''; } }
// Checks with Stripe/PayPal whether the money arrived; hands the coins out once.
function payCheck_(p) {
  const o = orderFind_(String(p.order || '')); if (!o || o.v[1] !== String(p.who || '')) return { ok: false, error: 'No such order.' };
  let st = o.v[6];
  if (st === 'started') {
    try {
      if (o.v[5] === 'stripe') { const j = JSON.parse(UrlFetchApp.fetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(o.v[9]), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + paySecret_('stripeSecret') } }).getContentText()); if (j.payment_status === 'paid') st = 'paid'; }
      if (o.v[5] === 'sqcashapp') { const j = sqFetch_('/v2/orders/' + encodeURIComponent(o.v[9])), od = j.order || {}, due = od.net_amount_due_money ? +od.net_amount_due_money.amount : 1, tot = od.total_money ? +od.total_money.amount : 0;
        if ((od.state === 'COMPLETED' || ((od.tenders || []).length && due === 0)) && tot >= Math.round(+o.v[3] * 100)) st = 'paid'; }
      if (o.v[5] === 'paypal') { const tok = paypalToken_(); let j = JSON.parse(UrlFetchApp.fetch(paypalBase_() + '/v2/checkout/orders/' + encodeURIComponent(o.v[9]), { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tok } }).getContentText());
        if (j.status === 'APPROVED') j = JSON.parse(UrlFetchApp.fetch(paypalBase_() + '/v2/checkout/orders/' + encodeURIComponent(o.v[9]) + '/capture', { method: 'post', contentType: 'application/json', payload: '{}', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + tok } }).getContentText());
        if (j.status === 'COMPLETED') st = 'paid'; }
    } catch (e) {}
    if (st === 'paid') o.sh.getRange(o.row, 7).setValue('paid');
  }
  if ((st === 'waiting' || st === 'manual') && MAIL_SOURCES_.some(function (x) { return x.m === o.v[5]; })) { const C = CacheService.getScriptCache(); if (!C.get('mailchk')) { C.put('mailchk', '1', 60); try { lock_(mailCheck_); } catch (e) {} const n = orderFind_(o.v[0]); if (n) st = n.v[6]; } }
  if (st === 'paid') return lock_(function () { const n = orderFind_(o.v[0]); if (n.v[6] !== 'paid') return { ok: true, status: n.v[6] }; n.sh.getRange(n.row, 7).setValue('delivered'); const k = +n.v[4]; return { ok: true, status: 'delivered', coins: Math.max(0, k), bags: Math.max(0, -k) }; });
  return { ok: true, status: st };
}
function payManual_(p) { const o = orderFind_(String(p.order || '')); if (!o || o.v[1] !== String(p.who || '')) return { ok: false, error: 'No such order.' }; if (o.v[6] !== 'manual') return { ok: true, status: o.v[6] }; o.sh.getRange(o.row, 7, 1, 2).setValues([['waiting', clean_(p.note, 120)]]); return { ok: true, status: 'waiting' }; }
function payInbox_(p) {
  if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner.' };
  const sh = orderSheet_(), last = sh.getLastRow(); if (last < 2) return { ok: true, orders: [] };
  const v = sh.getRange(Math.max(2, last - 59), 1, Math.min(60, last - 1), 11).getValues();
  return { ok: true, orders: v.reverse().filter(function (r) { return r[6] !== 'started' && r[6] !== 'manual'; }).map(function (r) { return { id: r[0], name: r[2], usd: r[3], coins: r[4], bags: Math.max(0, -r[4]), method: r[5], status: r[6], note: r[7], at: r[8] instanceof Date ? r[8].getTime() : 0 }; }) };
}
function payDecide_(p) { if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner.' }; const o = orderFind_(String(p.order || '')); if (!o) return { ok: false, error: 'No such order.' }; if (o.v[6] !== 'waiting') return { ok: false, error: 'This one is already ' + o.v[6] + '.' }; o.sh.getRange(o.row, 7).setValue(p.ok === true || p.ok === 'true' ? 'paid' : 'denied'); return { ok: true }; }

/* ---------- Cash App, Venmo and PayPal.me confirmed from the owner's own email ----------
   The owner's Gmail (the account this server runs under) gets a payment email from Cash App/Venmo/PayPal.
   Every few minutes this reads only those emails, trusts only ones that pass the sender's security signature (DKIM),
   and when an email has the order code (BW…) and the exact amount, that order is paid. Each email counts once.
   It never sends, moves or deletes email. Zelle, Apple Cash and crypto stay manual (no usable email). */
const MAIL_SOURCES_ = [
  { m: 'cashapp', q: 'from:(cash@square.com OR @cash.app OR @square.com)', dk: ['square.com', 'squareup.com', 'cash.app'] },
  { m: 'venmo', q: 'from:@venmo.com', dk: ['venmo.com'] },
  { m: 'paypalme', q: 'from:@paypal.com', dk: ['paypal.com'] }
];
function mailCheck_() {
  const sh = orderSheet_(), last = sh.getLastRow(); if (last < 2) return 0;
  const v = sh.getRange(2, 1, last - 1, 11).getValues(), open = {};
  v.forEach(function (r, i) { if ((r[6] === 'manual' || r[6] === 'waiting') && MAIL_SOURCES_.some(function (x) { return x.m === r[5]; })) open[String(r[0]).toUpperCase()] = { row: i + 2, usd: +r[3], m: r[5] }; });
  if (!Object.keys(open).length) return 0;
  const props = PropertiesService.getScriptProperties(); let used = []; try { used = JSON.parse(props.getProperty('MAIL_USED') || '[]'); } catch (e) {}
  let hits = 0;
  MAIL_SOURCES_.forEach(function (src) {
    if (!Object.keys(open).some(function (k) { return open[k].m === src.m; })) return;
    GmailApp.search(src.q + ' newer_than:3d', 0, 40).forEach(function (th) { th.getMessages().forEach(function (msg) {
      const id = msg.getId(); if (used.indexOf(id) >= 0) return;
      const raw = msg.getRawContent(), head = raw.slice(0, raw.search(/\r?\n\r?\n/) + 1);
      const auth = (head.match(/^(ARC-)?Authentication-Results:[^\n]*(\n[ \t][^\n]*)*/gmi) || []).join(' ');
      const signed = src.dk.some(function (d) { return new RegExp('dkim=pass[^;]*header\\.[di]=@?([a-z0-9-]+\\.)*' + d.replace(/\./g, '\\.') + '\\b', 'i').test(auth); });
      if (!signed) return;
      const body = msg.getSubject() + '\n' + msg.getPlainBody();
      if (/\byou (sent|paid)\b/i.test(body) && !/\b(sent you|paid you)\b/i.test(body)) return; // money going out, not coming in
      const amts = (body.match(/\$\s?[0-9][0-9,]*(\.[0-9]{1,2})?/g) || []).map(function (a) { return +a.replace(/[^0-9.]/g, ''); });
      (body.toUpperCase().match(/BW[A-Z0-9]{10}/g) || []).forEach(function (c) {
        const o = open[c]; if (!o || o.m !== src.m) return;
        if (!amts.some(function (a) { return Math.abs(a - o.usd) < 0.005; })) return;
        sh.getRange(o.row, 7).setValue('paid'); sh.getRange(o.row, 11).setValue('Confirmed by ' + src.m + ' email ' + new Date().toISOString());
        delete open[c]; if (used.indexOf(id) < 0) used.push(id); hits++;
      });
    }); });
  });
  props.setProperty('MAIL_USED', JSON.stringify(used.slice(-500)));
  return hits;
}
// runs every minute (set up by setUpEverything)
function mailCheckRun() { try { cfSync_(); } catch (e) { PropertiesService.getScriptProperties().setProperty('CF_LAST', new Date().toISOString() + ' error ' + e); } try { mailEvery1_(); } catch (e) {} try { lock_(mailCheck_); } catch (e) {} try { intCheck_(); } catch (e) {} try { PropertiesService.getScriptProperties().setProperty('ENC_LAST', new Date().toISOString() + ' ' + encMigrate_()); } catch (e) { PropertiesService.getScriptProperties().setProperty('ENC_LAST', new Date().toISOString() + ' error ' + e); } }
// one-time switch of the receipt check from every 5 minutes to every minute
function mailEvery1_() { const pr = PropertiesService.getScriptProperties(); if (pr.getProperty('MAIL_1M') === '1') return; ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'mailCheckRun') ScriptApp.deleteTrigger(t); }); ScriptApp.newTrigger('mailCheckRun').timeBased().everyMinutes(1).create(); pr.setProperty('MAIL_1M', '1'); }
function mailTrigger_() { if (!ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'mailCheckRun'; })) ScriptApp.newTrigger('mailCheckRun').timeBased().everyMinutes(1).create(); }


/* ---------- Friends: who's on right now, their open table, and invites (kept a short while, nothing stored for good) ---------- */
function pid_(v) { v = String(v || '').toLowerCase(); return /^[a-z0-9]{12,32}$/.test(v) ? v : ''; }
const FRIEND_ON_MS_ = 75000;
/* ---------- more servers: the owner adds extra copies of this script (each in its own Google account) and the
   players split up between them. The main server keeps the list; every extra server only needs to be claimed once. ---------- */
const SRV_RE_ = /^https:\/\/(script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,120}\/exec|[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\/[A-Za-z0-9_\/.-]*)?)$/; // Google servers, or the fast server (Cloudflare)
function srvList_() { const c = CacheService.getScriptCache(); let v = c.get('SRV_LIST'); if (v === null) { v = PropertiesService.getScriptProperties().getProperty('SERVERS') || '[]'; c.put('SRV_LIST', v, 21600); }
  let L = []; try { L = JSON.parse(v); } catch (e) {} return { ok: true, servers: L }; }
function srvSet_(p) {
  if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner can change the servers.' };
  let L = []; try { L = JSON.parse(String(p.list || '[]')); } catch (e) { return { ok: false, error: 'Bad list.' }; }
  L = L.map(String).filter(function (u) { return SRV_RE_.test(u); }); L = L.filter(function (u, i) { return L.indexOf(u) === i; });
  const props = PropertiesService.getScriptProperties(); props.setProperty('SERVERS', JSON.stringify(L)); CacheService.getScriptCache().put('SRV_LIST', JSON.stringify(L), 21600);
  let key = props.getProperty('SRV_KEY'); if (!key) { key = tok_() + tok_(); props.setProperty('SRV_KEY', key); }
  return { ok: true, servers: L, key: key }; }
// an extra server: the first owner key it's given is the only one it takes (so nobody else can use it to send gifts)
function srvClaim_(p) { const key = String(p.key || ''); if (key.length < 32) return { ok: false, error: 'Bad key.' };
  return lock_(function () { const props = PropertiesService.getScriptProperties(), have = props.getProperty('SRV_KEY');
    if (!have) { props.setProperty('SRV_KEY', key); return { ok: true, claimed: true }; } return have === key ? { ok: true } : { ok: false, error: 'This server was already set up for a different game.' }; }); }
function srvKeyOk_(k) { if (!k) return false; const c = CacheService.getScriptCache(); let have = c.get('SRV_KEY'); if (have === null) { have = PropertiesService.getScriptProperties().getProperty('SRV_KEY') || ''; c.put('SRV_KEY', have, 21600); } return !!have && have === String(k); }
function srvHit_() { try { const c = CacheService.getScriptCache(), k = 'hits_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMdd'); c.put(k, String((+c.get(k) || 0) + 1), 90000); } catch (e) {} }
function srvStat_() { const c = CacheService.getScriptCache(), k = 'hits_' + Utilities.formatDate(new Date(), 'GMT', 'yyyyMMdd'); return { ok: true, hits: +c.get(k) || 0 }; }
function friendHi_(p) {
  const me = pid_(p.pid); if (!me) return { ok: false, error: 'Bad player id.' }; srvHit_(); try { seen_(me, String(p.o) === '1'); } catch (e) {}
  const c = CacheService.getScriptCache(), code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  c.put('fp_' + me, JSON.stringify({ name: clean_(p.name, 14) || 'Player', at: Date.now(), code: code, open: String(p.open) === '1' }), 21600);
  const box = c.get('fi_' + me); let inv = []; try { inv = box ? JSON.parse(box) : []; } catch (e) {} if (inv.length) c.remove('fi_' + me);
  let gifts = []; try { const props = PropertiesService.getScriptProperties(), g = props.getProperty('fg_' + me); if (g) { gifts = JSON.parse(g); props.deleteProperty('fg_' + me); } } catch (e) {}
  return { ok: true, gifts: gifts, invites: inv.filter(function (x) { return Date.now() - x.at < 15 * 60000; }) };
}
function friendStat_(p) {
  const ids = String(p.pids || '').split(',').map(pid_).filter(String).slice(0, 100), c = CacheService.getScriptCache(), got = ids.length ? c.getAll(ids.map(function (x) { return 'fp_' + x; })) : {};
  return { ok: true, list: ids.map(function (x) { let v = null; try { v = JSON.parse(got['fp_' + x] || 'null'); } catch (e) {} const on = !!v && Date.now() - v.at < FRIEND_ON_MS_;
    return { pid: x, on: on, name: v ? v.name : '', ago: v ? Date.now() - v.at : -1, code: on && v.open ? v.code : '' }; }) };
}
// The owner gives a friend something from the friends list (unlimited money, everything unlocked, coins…). Kept until they next open the game.
function friendGift_(p) {
  if (!srvKeyOk_(p.key) && !ownerOk_(p.tok)) return { ok: false, error: 'Only the owner can give gifts.' };
  const to = pid_(p.to), reward = String(p.reward || ''); if (!to) return { ok: false, error: 'Bad player.' };
  if (!/^[a-zA-Z0-9:#_.\-]{1,80}$/.test(reward)) return { ok: false, error: 'Pick what to give.' };
  return lock_(function () { const props = PropertiesService.getScriptProperties(); let L = []; try { L = JSON.parse(props.getProperty('fg_' + to) || '[]'); } catch (e) {}
    L.push({ reward: reward, at: Date.now() }); props.setProperty('fg_' + to, JSON.stringify(L.slice(-20))); return { ok: true }; });
}
function friendInv_(p) {
  const me = pid_(p.pid), to = pid_(p.to), code = String(p.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  if (!me || !to || !code) return { ok: false, error: 'Couldn’t send that invite.' };
  return lock_(function () { const c = CacheService.getScriptCache(); let inv = []; try { inv = JSON.parse(c.get('fi_' + to) || '[]'); } catch (e) {}
    inv = inv.filter(function (x) { return x.from !== me; }); inv.push({ from: me, name: clean_(p.name, 14) || 'A friend', code: code, at: Date.now() }); c.put('fi_' + to, JSON.stringify(inv.slice(-10)), 3600); return { ok: true }; });
}

/* ---------- Integrity check: once an hour, make sure nobody changed the code ----------
   1. The server code that is LIVE (and the copy in the editor) must match server.js on GitHub.
      If not: the owner gets an email and the GitHub copy is put back within 5 minutes.
   2. The other files in this project (AutoDeploy, settings) must stay as they were: email if changed.
   3. Once a day: every game file on the website must match integrity.json (size + SHA-256). Email if not.
   Player saves are data, not code, so they are not checked here. Results: ?op=intStat */
const INT_RAW_ = 'https://raw.githubusercontent.com/AllMoDsakaKrooKlyN/traphousecasino/main/';
const INT_SITE_ = 'https://allmodsakakrooklyn.github.io/traphousecasino/';
function intHex_(bytes) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''); }
function intAlert_(subject, body) { try { GmailApp.sendEmail(ownerEmail_(), 'Trap House server: ' + subject, body + '\n\n(Sent by the integrity check in your Bid Whist Server script.)'); } catch (e) {} }
function intCheck_(force) {
  const pr = PropertiesService.getScriptProperties(), now = Date.now();
  if (!force && now - (+pr.getProperty('INT_AT') || 0) < 3600000) return 'later';
  pr.setProperty('INT_AT', String(now));
  const out = [], api = 'https://script.googleapis.com/v1/projects/' + ScriptApp.getScriptId();
  const auth = { muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  const r = UrlFetchApp.fetch(INT_RAW_ + 'server.js?t=' + now, { muteHttpExceptions: true });
  if (r.getResponseCode() === 200) {
    const want = intHex_(r.getBlob().getBytes()), code = function (files) { const f = files.filter(function (x) { return x.name === 'Code'; })[0]; return f ? intHex_(Utilities.newBlob(f.source).getBytes()) : ''; };
    const head = JSON.parse(UrlFetchApp.fetch(api + '/content', auth).getContentText()).files || [];
    let live = '';
    try { const dep = typeof AD_DEPLOY_ === 'string' ? JSON.parse(UrlFetchApp.fetch(api + '/deployments/' + AD_DEPLOY_, auth).getContentText()) : null;
      const v = dep && dep.deploymentConfig && dep.deploymentConfig.versionNumber;
      if (v) live = code(JSON.parse(UrlFetchApp.fetch(api + '/content?versionNumber=' + v, auth).getContentText()).files || []); } catch (e) {}
    const deployedOk = pr.getProperty('AD_HASH') === Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, r.getContentText(), Utilities.Charset.UTF_8));
    // right after a GitHub push the new code is still on its way; only judge once AutoDeploy says it is out
    if (deployedOk && ((live && live !== want) || code(head) !== want)) {
      pr.deleteProperty('AD_HASH');
      out.push('server code did not match GitHub, putting the GitHub copy back');
      intAlert_('code was changed', 'The server code ' + (live && live !== want ? 'that players use' : 'in the script editor') + ' did not match server.js on GitHub.\nThe GitHub copy is being put back (within 5 minutes).\nIf you did not change it, change your Google password and check who has access to the script.');
    } else out.push('server code ok');
    const others = head.filter(function (x) { return x.name !== 'Code'; }).map(function (x) { return x.name + ':' + intHex_(Utilities.newBlob(x.source || '').getBytes()); }).sort().join(',');
    const base = pr.getProperty('INT_OTHERS');
    if (!base) pr.setProperty('INT_OTHERS', others);
    else if (base !== others) { out.push('other script files changed'); intAlert_('script files changed', 'A file other than the server code changed in the script (AutoDeploy or settings).\nIf that was not you or Claude, check the script now.\nTo accept the change, set the INT_OTHERS script property to empty.'); }
    else out.push('other files ok');
  } else out.push('github ' + r.getResponseCode());
  if (force || now - (+pr.getProperty('INT_SITE_AT') || 0) > 86400000) {
    pr.setProperty('INT_SITE_AT', String(now));
    try {
      const list = JSON.parse(UrlFetchApp.fetch(INT_RAW_ + 'integrity.json?t=' + now).getContentText()).files, names = Object.keys(list);
      const res = UrlFetchApp.fetchAll(names.map(function (n) { return { url: INT_SITE_ + n + '?t=' + now, muteHttpExceptions: true }; }));
      const bad = names.filter(function (n, i) { const b = res[i].getResponseCode() === 200 ? res[i].getBlob().getBytes() : []; return b.length !== list[n].size || intHex_(b) !== list[n].sha256; });
      const was = pr.getProperty('INT_SITE_BAD') || '';
      pr.setProperty('INT_SITE_BAD', bad.join(','));
      if (bad.length && was === bad.join(',')) intAlert_('game files changed', 'These files on the game website do not match integrity.json:\n' + bad.join('\n'));
      if (bad.length) pr.setProperty('INT_SITE_AT', String(now - 86400000 + 3600000)); // look again in an hour before alerting
      out.push(bad.length ? 'site files differ: ' + bad.length : 'site files ok (' + names.length + ')');
    } catch (e) { out.push('site check error ' + e); }
  }
  pr.setProperty('INT_LAST', new Date().toISOString() + ' ' + out.join('; '));
  return out.join('; ');
}

/* ---------- Encryption: nothing readable is kept about players ----------
   - Emails are kept only as a one-way fingerprint (sign-in still finds you; nobody can read the email back out).
   - Sign-in keys and saved progress are encrypted (compressed, then a keyed stream + a tamper check).
   - The key is in this script's properties (ENC_KEY), never in the sheet. Lose it and saves can't be read, so don't delete it.
   - Rows saved before this are converted a batch at a time (encMigrate_, from the minute timer). No passwords are ever stored. */
let ENC_K_ = null;
function encKey_() { if (ENC_K_) return ENC_K_; const pr = PropertiesService.getScriptProperties(); let k = pr.getProperty('ENC_KEY'); if (!k) { k = tok_() + tok_(); pr.setProperty('ENC_KEY', k); } ENC_K_ = k; return k; }
function fp_(s) { return 'h1:' + Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('fp:' + String(s).toLowerCase(), encKey_())).slice(0, 32); }
function xor_(b, nonce) { const k = 'ks:' + encKey_(), out = new Array(b.length); for (let i = 0, blk = 0; i < b.length; blk++) { const ks = Utilities.computeHmacSha256Signature(nonce + ':' + blk, k); for (let j = 0; j < 32 && i < b.length; j++, i++) out[i] = b[i] ^ ks[j]; } return out; }
function tag_(nonce, c) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature('e1:' + nonce + ':' + c, 'mac:' + encKey_())).slice(0, 22); }
function enc_(s) { s = String(s == null ? '' : s); if (!s || s.slice(0, 3) === 'e1:') return s; const nonce = tok_(), c = Utilities.base64Encode(xor_(Utilities.gzip(Utilities.newBlob(s, 'text/plain')).getBytes(), nonce)); return 'e1:' + nonce + ':' + tag_(nonce, c) + ':' + c; }
function dec_(s) { s = String(s == null ? '' : s); if (s.slice(0, 3) !== 'e1:') return s; const a = s.split(':'), nonce = a[1], t = a[2], c = a.slice(3).join(':');
  if (tag_(nonce, c) !== t) throw new Error('This data was changed or damaged.');
  return Utilities.ungzip(Utilities.newBlob(xor_(Utilities.base64Decode(c), nonce), 'application/x-gzip')).getDataAsString(); }
function ownerCell_(cell) { cell = String(cell || ''); return cell.slice(0, 3) === 'h1:' ? cell === fp_(ownerEmail_()) : isOwner_(cell); }
// one row: email -> fingerprint, key -> encrypted + fingerprint, save -> encrypted (call inside lock_)
function encRow_(sh, row) { const r = sh.getRange(row, 1, 1, 6), v = r.getValues()[0]; const tk = dec_(v[1]); if (!/^[a-f0-9]{32}$/.test(tk)) return false;
  v[0] = String(v[0]).slice(0, 3) === 'h1:' ? v[0] : fp_(v[0]); v[1] = enc_(tk); v[2] = enc_(v[2]); v[5] = fp_(tk);
  if (dec_(v[1]) !== tk) return false; // check before writing
  r.setValues([v]); return true; }
function encMigrate_() { const pr = PropertiesService.getScriptProperties(); if (pr.getProperty('ENC_DONE') === '1') return 'done';
  return lock_(function () { const sh = book_(); if (!sh.getRange(1, 6).getValue()) sh.getRange(1, 1, 1, 6).setValues([['Email fingerprint', 'Sign-in key (encrypted)', 'Saved progress (encrypted)', 'Saved at', 'Joined', 'Key fingerprint']]);
    const n = sh.getLastRow(); if (n < 2) { pr.setProperty('ENC_DONE', '1'); return 'done'; }
    const v = sh.getRange(2, 1, n - 1, 6).getValues(); let did = 0, left = 0;
    for (let i = 0; i < v.length; i++) { const need = String(v[i][1]).slice(0, 3) !== 'e1:' || !v[i][5] || String(v[i][0]).slice(0, 3) !== 'h1:' || (v[i][2] && String(v[i][2]).slice(0, 3) !== 'e1:'); if (!need) continue;
      if (did >= 120) { left++; continue; } if (encRow_(sh, i + 2)) did++; }
    if (!left) pr.setProperty('ENC_DONE', '1'); return 'encrypted ' + did + ', left ' + left; }); }

/* ---------- Player count (for the owner's Developer settings) ----------
   Every open game checks in. Each phone is kept only as a fingerprint (no name, no email) with the day it first and last showed up.
   The owner's own phones say so when they check in and are left out of the counts. */
function seenSheet_() { const ss = book_().getParent(); let sh = ss.getSheetByName('Players seen'); if (!sh) { sh = ss.insertSheet('Players seen', ss.getNumSheets()); sh.getRange(1, 1, 1, 4).setValues([['Phone fingerprint', 'First seen', 'Last seen', 'Owner']]); } return sh; }
function seen_(pid, own) {
  const day = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd'), f = fp_('pid:' + pid), c = CacheService.getScriptCache(), ck = 'sd_' + f.slice(3, 40) + (own ? 'o' : '');
  if (c.get(ck) === day) return; c.put(ck, day, 21600);
  lock_(function () { const sh = seenSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, 4).getValues() : [];
    for (let i = 0; i < v.length; i++) if (v[i][0] === f) { if (v[i][2] !== day || (own && !v[i][3])) sh.getRange(i + 2, 3, 1, 2).setValues([[day, own || v[i][3] ? 1 : '']]); return; }
    sh.appendRow([f, new Date(), day, own ? 1 : '']); });
}
function playerStats_() {
  const sh = seenSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, 4).getValues() : [];
  const day = Utilities.formatDate(new Date(), 'America/New_York', 'yyyy-MM-dd'), wk = Utilities.formatDate(new Date(Date.now() - 6 * 864e5), 'America/New_York', 'yyyy-MM-dd');
  const d = x => x instanceof Date ? Utilities.formatDate(x, 'America/New_York', 'yyyy-MM-dd') : String(x);
  const them = v.filter(function (r) { return !r[3]; });
  const active = them.filter(function (r) { return d(r[2]) >= wk; }).length; // played in the last 7 days
  const ms = x => x instanceof Date ? x.getTime() : Date.parse(String(x) + 'T12:00:00-05:00') || 0, new24 = them.filter(function (r) { return ms(r[1]) >= Date.now() - 864e5; }).length; // first time in the last 24 hours
  return { total: them.length, active: active, new24: new24, quiet: them.length - active, newToday: them.filter(function (r) { return d(r[1]) === day; }).length, newWeek: them.filter(function (r) { return d(r[1]) >= wk; }).length, onToday: them.filter(function (r) { return d(r[2]) === day; }).length, since: v.length ? d(v[0][1]) : day, mine: v.length - them.length };
}

// ---------- crew banner pictures. The crew itself lives on the fast server; only its leader can put a picture up,
// checked by asking the fast server which crew this sign-in leads. Pictures are kept as small files in one Drive folder.
function crewPicDir_() { const n = 'Trap House crew pictures', it = DriveApp.getFoldersByName(n); return it.hasNext() ? it.next() : DriveApp.createFolder(n); }
function crewPicGet_(p) { const ids = String(p.ids || '').toUpperCase().split(',').filter(function (x) { return /^[A-Z0-9]{3,12}$/.test(x); }).slice(0, 40), C = CacheService.getScriptCache(), out = {}; let dir = null;
  ids.forEach(function (id) { let v = C.get('cpic_' + id); if (v === null) { dir = dir || crewPicDir_(); const it = dir.getFilesByName(id + '.txt'); v = it.hasNext() ? it.next().getBlob().getDataAsString() : ''; try { C.put('cpic_' + id, v, 21600); } catch (e) {} } if (v) out[id] = v; });
  return { ok: true, pics: out }; }
function crewPicPut_(p) { const tok = String(p.tok || ''); if (!/^[a-f0-9]{32}$/.test(tok)) return { ok: false, error: 'Sign in first.' };
  const okImg = function (v) { return !v || (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(v) && v.length <= 90000); }, crop = String(p.img || ''), full = String(p.full || '');
  if (!okImg(crop) || !okImg(full)) return { ok: false, error: 'That picture is too big.' }; const img = crop && full ? crop + '|' + full : crop; /* the banner part | the whole picture */
  const fast = (srvList_().servers || []).filter(function (u) { return !/script\.google\.com/.test(u); })[0]; if (!fast) return { ok: false, error: 'Try again in a minute.' };
  let c = null; try { const j = JSON.parse(UrlFetchApp.fetch(fast, { method: 'post', payload: JSON.stringify({ op: 'crewMine', tok: tok }), contentType: 'text/plain', muteHttpExceptions: true }).getContentText()); c = j && j.crew; } catch (e) {}
  if (!c || !c.leader) return { ok: false, error: 'Only the crew leader can change the banner.' };
  const id = String(c.code || c.id).toUpperCase(); return lock_(function () { const dir = crewPicDir_(), it = dir.getFilesByName(id + '.txt'); while (it.hasNext()) it.next().setTrashed(true);
    if (img) dir.createFile(id + '.txt', img, 'text/plain'); try { CacheService.getScriptCache().put('cpic_' + id, img, 21600); } catch (e) { CacheService.getScriptCache().remove('cpic_' + id); } return { ok: true, id: id, img: img }; }); }

// ---------- player levels (1-999) and skills. Every level gives 3 points. Kept per player so crew fights can add them up.
// st: a attack, d defense, h heart, u hustle, s street smarts
function stOf_(pid) { const v = PropertiesService.getScriptProperties().getProperty('ps_' + pid); if (!v) return { l: 1, a: 0, d: 0, h: 0, u: 0, s: 0 }; const x = v.split(',').map(Number); return { l: x[0] || 1, a: x[1] || 0, d: x[2] || 0, h: x[3] || 0, u: x[4] || 0, s: x[5] || 0 }; }
function stPut_(p) { const pid = String(p.pid || ''); if (!/^[a-z0-9]{6,24}$/.test(pid)) return { ok: false, error: 'No player.' };
  const pr = prof_(p.tok); if (!pr) return { ok: false, error: 'Sign in first.' }; if (pr.data && pr.data.pid && pr.data.pid !== pid) return { ok: false, error: 'That isn’t you.' };
  const l = Math.max(1, Math.min(999, Math.floor(+p.l || 1))), k = ['a', 'd', 'h', 'u', 's'].map(function (x) { return Math.max(0, Math.floor(+(p.st || {})[x] || 0)); });
  if (k.reduce(function (t, x) { return t + x; }, 0) > 3 * (l - 1)) return { ok: false, error: 'Too many points.' };
  PropertiesService.getScriptProperties().setProperty('ps_' + pid, [l].concat(k).join(',')); return { ok: true }; }
// ---------- the three blocks on the main screen. A crew holds one until another crew beats them.
// Attackers add up their members' attack, defenders their defense; heart, street smarts and level count for both.
function blkLoad_() { const P = PropertiesService.getScriptProperties(), B = []; for (let i = 0; i < 5; i++) { let b = null; try { b = JSON.parse(P.getProperty('BLOCK_' + i) || 'null'); } catch (e) {} B.push(b); } return B; }
function blkSave_(B) { const P = PropertiesService.getScriptProperties(); B.forEach(function (b, i) { if (b) P.setProperty('BLOCK_' + i, JSON.stringify(b)); else P.deleteProperty('BLOCK_' + i); }); }
function blkPub_(B) { return B.map(function (b) { return b ? { id: b.id, name: b.name, tag: b.tag, em: b.em, col: b.col, names: b.names || [], by: b.by || '', at: b.at, wins: b.wins || 0, safe: Math.max(0, (b.safe || 0) - Date.now()) } : null; }); }
function blkGet_(p) { return { ok: true, blocks: blkPub_(blkLoad_()) }; }
function crewOf_(p) { const fast = (srvList_().servers || []).filter(function (u) { return !/script\.google\.com/.test(u); })[0]; if (!fast) return null;
  try { const j = JSON.parse(UrlFetchApp.fetch(fast, { method: 'post', payload: JSON.stringify({ op: 'crewMine', tok: String(p.tok || ''), pid: String(p.pid || ''), name: String(p.name || '') }), contentType: 'text/plain', muteHttpExceptions: true }).getContentText()); return j && j.crew; } catch (e) { return null; } }
function crewPow_(pids, side) { let t = 0; pids.forEach(function (pid) { const s = stOf_(pid); t += 10 + s.l * 0.5 + (side === 'a' ? s.a : s.d) * 3 + s.h * 1.5 + s.s; }); return Math.round(t); }
function blkSync_(p) { const c = crewOf_(p); if (!c) return { ok: false, error: 'Join a crew first.' }; const id = String(c.code || c.id).toUpperCase();
  return lock_(function () { const B = blkLoad_(); let n = 0; B.forEach(function (b) { if (b && b.id === id) { b.mem = (c.mem || []).map(function (m) { return m.pid; }).filter(String).slice(0, 100); b.names = (c.mem || []).map(function (m) { return String(m.name || '').slice(0, 14); }).slice(0, 30); b.name = c.name; b.tag = c.tag; b.em = c.em; b.col = c.col; n++; } });
    if (n) blkSave_(B); return { ok: true, blocks: blkPub_(B) }; }); }
function blkHit_(p) { const i = Math.floor(+p.slot); if (!((i >= 0 && i < 3) || i === 4)) return { ok: false, error: 'No block there.' };
  const c = crewOf_(p); if (!c) return { ok: false, error: 'You need a crew to take a block. Make one or join one in 👥 Crew.' };
  const id = String(c.code || c.id).toUpperCase(), mine = (c.mem || []).map(function (m) { return m.pid; }).filter(String).slice(0, 100), C = CacheService.getScriptCache();
  if (C.get('blkcd_' + id)) return { ok: false, error: 'Your crew just fought. Catch your breath. Try again in a few minutes.' };
  return lock_(function () { const B = blkLoad_(), b = B[i], P = PropertiesService.getScriptProperties();
    if (b && b.id === id) return { ok: false, error: 'Your crew already runs this block.' };
    if (b && (b.safe || 0) > Date.now()) return { ok: false, error: 'This block just changed hands. It’s locked down for ' + Math.ceil((b.safe - Date.now()) / 60000) + ' more minutes.' };
    C.put('blkcd_' + id, '1', 300);
    const fresh = { id: id, by: String(p.name || '').replace(/[<>]/g, '').slice(0, 14) || 'Somebody', name: c.name, tag: c.tag, em: c.em, col: c.col, mem: mine, names: (c.mem || []).map(function (m) { return String(m.name || '').slice(0, 14); }).slice(0, 30), at: Date.now(), wins: 0, safe: Date.now() + 10 * 60000 };
    if (!b) { B[i] = fresh; blkSave_(B); return { ok: true, won: true, empty: true, blocks: blkPub_(B) }; }
    const A = crewPow_(mine, 'a'), D = Math.round(crewPow_(b.mem || [], 'd') * 1.1), ch = Math.pow(A, 1.5) / (Math.pow(A, 1.5) + Math.pow(D, 1.5)), won = Math.random() < ch;
    if (won) B[i] = fresh; else { b.wins = (b.wins || 0) + 1; }
    blkSave_(B); return { ok: true, won: won, att: A, def: D, them: b.name, chance: Math.round(ch * 100), blocks: blkPub_(B) }; }); }

// New app builds are posted next to the game files (traphousecasino/app.json + the APK), so nothing needs a PC.
// Checked at most every 10 minutes; a newer build gets copied into the app folder and becomes the update everybody sees.
function appFromGithub_(dir) { const C = CacheService.getScriptCache(); if (C.get('APP_GH')) return; C.put('APP_GH', '1', 600);
  const r = UrlFetchApp.fetch('https://allmodsakakrooklyn.github.io/traphousecasino/app.json?t=' + Date.now(), { muteHttpExceptions: true }); if (r.getResponseCode() !== 200) return;
  const a = JSON.parse(r.getContentText()); if (!a || !/^BidWhist-update-\d+\.apk$/.test(a.file || '')) return;
  const n = +a.file.match(/(\d+)\.apk$/)[1]; let have = 0; const it = dir.getFiles(); while (it.hasNext()) { const f = it.next(); const m = f.isTrashed() ? null : f.getName().match(/(\d+)\.apk$/i); if (m) have = Math.max(have, +m[1]); }
  if (n <= have) return;
  const b = UrlFetchApp.fetch('https://allmodsakakrooklyn.github.io/traphousecasino/app/' + (a.path || a.file), { muteHttpExceptions: true }); const bytes = b.getResponseCode() === 200 ? b.getBlob().getBytes() : [];
  if (bytes.length < 500000) return; if (a.sha256) { const h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes).map(function (x) { return ('0' + (x & 255).toString(16)).slice(-2); }).join(''); if (h !== a.sha256) return; }
  dir.createFile(Utilities.newBlob(bytes, 'application/vnd.android.package-archive', a.file)); C.remove('APP_APK'); }

// ---------- how many real accounts exist (each Google sign-in or game username is one row, so nobody is counted twice) ----------
function acctN_(p) { if (!ownerOk_(p.tok)) return { ok: false, error: 'Only the owner.' }; const C = CacheService.getScriptCache(); let n = C.get('ACCT_N2');
  if (n === null) { const sh = book_(), last = sh.getLastRow(); let c = 0; if (last >= 2) { const v = sh.getRange(2, 1, last - 1, 1).getValues(), seen = {}; v.forEach(function (r) { const k = String(r[0] || ''); if (k && !seen[k] && !ownerCell_(k)) { seen[k] = 1; c++; } /* the owner doesn't count */ }); } n = String(c); C.put('ACCT_N2', n, 300); }
  return { ok: true, n: +n }; }

// ---------- one phone at a time per account. The newest phone to open the game takes the account; the other one gets told
// and can take it back. A phone that stops checking in for 6 minutes lets go on its own.
function sess_(p) { const tok = String(p.tok || ''), dev = String(p.dev || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24); if (!/^[a-f0-9]{32}$/.test(tok) || dev.length < 8) return { ok: false, error: 'Sign in first.' };
  const C = CacheService.getScriptCache(), k = 'ss_' + fp_(tok).slice(3, 27), now = Date.now(); let cur = null; try { cur = JSON.parse(C.get(k) || 'null'); } catch (e) {}
  if (p.take || !cur || cur.d === dev || now - cur.at > 6 * 60000) { C.put(k, JSON.stringify({ d: dev, at: now }), 900); return { ok: true, mine: true }; }
  return { ok: true, mine: false }; }


/* ---------- Moving to Cloudflare (the fast server) so the game can grow to millions ----------
   Every minute, until it's done, this sends the next batch to the fast server: first the lock key, a test that the fast server
   locks and unlocks exactly like this one, the payment setup, levels, blocks and waiting gifts; then the accounts (still locked,
   exactly as they are here), gift codes, coin orders and crew pictures. The fast server takes a batch only after asking this
   server "did you send this?" (cfOk). When it's all there, this server passes those requests along to the fast server.
   Nothing here is deleted: this stays as the backup. Progress: ?op=cfStat */
const CF_FWD_OPS_ = ['gtake', 'umake', 'ulogin', 'sess', 'acctN', 'mkcode', 'codes', 'redeem', 'stPut', 'blkGet', 'blkHit', 'blkSync', 'crewPicGet', 'crewPicPut', 'castSig', 'payCfg', 'payAdmin', 'paySave', 'payStart', 'payCheck', 'payManual', 'payInbox', 'payDecide', 'pload', 'psave'];
function cfUrl_() { return (srvList_().servers || []).filter(function (u) { return !/script\.google\.com/.test(u); })[0] || ''; }
function cfFwdOn_() { const C = CacheService.getScriptCache(); let v = C.get('CF_FWD'); if (v === null) { v = PropertiesService.getScriptProperties().getProperty('CF_FWD') || '0'; C.put('CF_FWD', v, 600); } return v === '1'; }
function cfFwd_(p) { const u = cfUrl_(); if (!u) return null; try { const q = JSON.parse(JSON.stringify(p)); q.via = 'g'; const r = UrlFetchApp.fetch(u, { method: 'post', contentType: 'text/plain', payload: JSON.stringify(q), muteHttpExceptions: true }); if (r.getResponseCode() !== 200) return null; const j = JSON.parse(r.getContentText()); return j && typeof j === 'object' ? j : null; } catch (e) { return null; } }
function cfOk_(p) { const n = String(p.n || ''); if (!/^[A-Za-z0-9]{16,64}$/.test(n)) return { ok: false }; const C = CacheService.getScriptCache(), h = C.get('cfn_' + n); if (!h || h !== String(p.h || '')) return { ok: false }; C.remove('cfn_' + n); return { ok: true }; }
function cfSend_(o) { const u = cfUrl_(); if (!u) throw new Error('no fast server'); const d = JSON.stringify(o), n = tok_(); CacheService.getScriptCache().put('cfn_' + n, Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, d, Utilities.Charset.UTF_8)), 600);
  const r = UrlFetchApp.fetch(u, { method: 'post', contentType: 'text/plain', payload: JSON.stringify({ op: 'gImport', n: n, d: d }), muteHttpExceptions: true }); const j = JSON.parse(r.getContentText() || '{}'); if (!j.ok) throw new Error(j.error || ('fast server ' + r.getResponseCode())); return j; }
function cfSync_() { const pr = PropertiesService.getScriptProperties(); let step = pr.getProperty('CF_STEP') || 'k';
  if (step === 'fwd' && pr.getProperty('CF_SEEN') !== '1') { // the player counts (who came to the game and when), sent once
    const sh = seenSheet_(), last = sh.getLastRow(), from = +(pr.getProperty('CF_SEENROW') || 2), d = function (x) { return x instanceof Date ? Utilities.formatDate(x, 'America/New_York', 'yyyy-MM-dd') : String(x); };
    for (let r = from; r <= last; r += 400) { const v = sh.getRange(r, 1, Math.min(400, last - r + 1), 4).getValues(); cfSend_({ step: 's', rows: v.filter(function (x) { return x[0]; }).map(function (x) { return { f: String(x[0]), a: x[1] instanceof Date ? x[1].getTime() : Date.parse(String(x[1]) + 'T12:00:00-05:00') || 0, d: d(x[2]), o: x[3] ? 1 : 0 }; }) }); pr.setProperty('CF_SEENROW', String(r + 400)); }
    pr.setProperty('CF_SEEN', '1'); pr.setProperty('CF_LAST', new Date().toISOString() + ' player counts sent'); return; }
  if (step === 'fwd' || step === 'bad') return; const t0 = Date.now(), note = function (s) { pr.setProperty('CF_LAST', new Date().toISOString() + ' ' + s); };
  if (pr.getProperty('ENC_DONE') !== '1') { note('waiting for encryption to finish'); return; }
  const C = CacheService.getScriptCache(); if (C.get('CF_BUSY')) return; C.put('CF_BUSY', '1', 90);
  try { while (Date.now() - t0 < 40000) {
    if (step === 'k') { const all = pr.getProperties(), stats = {}, gifts = {}; Object.keys(all).forEach(function (k) { if (k.slice(0, 3) === 'ps_') stats[k.slice(3)] = all[k]; if (k.slice(0, 3) === 'fg_') { try { gifts[k.slice(3)] = JSON.parse(all[k]); } catch (e) {} } });
      let cfg = {}; try { cfg = JSON.parse(all.PAY_CFG || '{}'); } catch (e) {}
      const j = cfSend_({ step: 'k', key: encKey_(), owner: fp_(ownerEmail_()), vec: { fp: fp_('vec:test'), pw: pwHash_('pw-test', '0123456789abcdef'), e: enc_('{"hello":"world"}') },
        pay: { cfg: cfg, sec: { stripeSecret: paySecret_('stripeSecret'), paypalSecret: paySecret_('paypalSecret'), squareToken: paySecret_('squareToken') } }, stats: stats, blocks: blkLoad_(), gifts: gifts });
      if (!j.compat) { pr.setProperty('CF_STEP', 'bad'); note('fast server locks differently: staying on Google'); return; } step = 'a'; pr.setProperty('CF_STEP', step); pr.setProperty('CF_ROW', '2'); continue; }
    if (step === 'a') { const sh = book_(), last = sh.getLastRow(), from = +(pr.getProperty('CF_ROW') || 2);
      if (from > last) { step = 'c'; pr.setProperty('CF_STEP', step); continue; }
      const n = Math.min(60, last - from + 1), v = sh.getRange(from, 1, n, 7).getValues(), rows = [];
      v.forEach(function (r) { const tk = dec_(r[1]); if (!/^[a-f0-9]{32}$/.test(tk)) return; rows.push({ f: String(r[0]).slice(0, 3) === 'h1:' ? r[0] : fp_(r[0]), k: String(r[1]).slice(0, 3) === 'e1:' ? r[1] : enc_(tk), kf: r[5] || fp_(tk), s: r[2] ? (String(r[2]).slice(0, 3) === 'e1:' ? r[2] : enc_(r[2])) : '', pw: r[6] || '', at: r[3] instanceof Date ? r[3].getTime() : 0 }); });
      const o = { step: 'a', rows: rows }; if (from + n > last) { try { const v2 = sh.getRange(2, 1, last - 1, 1).getValues(), seen = {}; let c = 0; v2.forEach(function (r) { const k = String(r[0] || ''); if (k && !seen[k] && !ownerCell_(k)) { seen[k] = 1; c++; } }); o.count = c; } catch (e) {} }
      cfSend_(o); pr.setProperty('CF_ROW', String(from + n)); note('accounts sent through row ' + (from + n - 1)); continue; }
    if (step === 'c') { const sh = codeSheet_(), last = sh.getLastRow(), v = last > 1 ? sh.getRange(2, 1, last - 1, 6).getValues() : [];
      cfSend_({ step: 'c', codes: v.filter(function (r) { return r[0]; }).map(function (r) { return { code: String(r[0]), reward: String(r[1]), uses: +r[2] || 0, at: r[3] instanceof Date ? r[3].getTime() : 0, note: String(r[4] || ''), used: String(r[5] || '').split(',').filter(String) }; }) });
      step = 'o'; pr.setProperty('CF_STEP', step); continue; }
    if (step === 'o') { const sh = orderSheet_(), last = sh.getLastRow(), v = last > 1 ? sh.getRange(Math.max(2, last - 499), 1, Math.min(500, last - 1), 11).getValues() : [];
      cfSend_({ step: 'o', orders: v.filter(function (r) { return r[0]; }).map(function (r) { return { id: String(r[0]), who: String(r[1]), name: String(r[2] || ''), usd: +r[3] || 0, coins: +r[4] || 0, method: String(r[5]), st: String(r[6]), note: String(r[7] || ''), at: r[8] instanceof Date ? r[8].getTime() : 0, ext: String(r[9] || '') }; }) });
      step = 'p'; pr.setProperty('CF_STEP', step); pr.setProperty('CF_PIC', '0'); continue; }
    if (step === 'p') { const dir = crewPicDir_(), it = dir.getFiles(), all = []; while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && /\.txt$/.test(f.getName())) all.push(f); }
      all.sort(function (a, b) { return a.getName() < b.getName() ? -1 : 1; }); const from = +(pr.getProperty('CF_PIC') || 0);
      if (from >= all.length) { step = 'done'; pr.setProperty('CF_STEP', step); continue; }
      const pics = {}; all.slice(from, from + 15).forEach(function (f) { pics[f.getName().replace(/\.txt$/, '')] = f.getBlob().getDataAsString(); }); cfSend_({ step: 'p', pics: pics }); pr.setProperty('CF_PIC', String(from + 15)); continue; }
    if (step === 'done') { const sh = book_(), last = sh.getLastRow(), from = +(pr.getProperty('CF_ROW') || 2); if (from <= last) { step = 'a'; pr.setProperty('CF_STEP', step); continue; } // accounts made while the rest was moving
      cfSend_({ step: 'done' }); pr.setProperty('CF_STEP', 'fwd'); pr.setProperty('CF_FWD', '1'); CacheService.getScriptCache().put('CF_FWD', '1', 600); note('moved: the fast server answers now'); return; }
    return; } } finally { C.remove('CF_BUSY'); } }
