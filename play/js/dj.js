/* The car stereo: once you have speakers AND an amp on your car, you can play music out your car.
   At an online table everybody there hears it, and only one person can play at a time (whoever started first,
   until they stop or the song ends). Beats from the stereo list play on every phone at the same spot in the song.
   A song from your own phone gets sent phone to phone to everybody at the table, then plays for them too. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const DJ = { seat: null, name: '', kind: '', id: '', at: 0, until: 0, title: '', file: null, srv: null, got: null };
  const MAXB = 15 * 1024 * 1024, CH = 48 * 1024;
  const songLen = sg => { const F = { 'Trap': 142 }; try { const bpm = (root.MUSIC && root.MUSIC.STEREO.find(c => 'Stereo ' + c[0] === sg.style) || [0, 0, 100])[2]; return 16 * 32 * (60 / bpm / 4) * 1000; } catch (e) { return 180000; } };
  const active = () => DJ.seat !== null && Date.now() < DJ.until;
  function ownsStereo() { const S = A.state(), c = S.car || {}; return !!(c.c_spk && c.c_spk !== 'none' && c.c_amp && c.c_amp !== 'none'); }
  function bar() {
    let b = document.getElementById('djBar'); if (!active() || !A.inGame()) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('div'); b.id = 'djBar'; b.style.cssText = 'position:fixed;left:50%;top:max(58px,calc(env(safe-area-inset-top) + 50px));transform:translateX(-50%);z-index:30;background:rgba(10,8,18,.88);border:1px solid rgba(255,211,90,.5);border-radius:20px;padding:5px 12px;font:700 13px system-ui;color:#ffe08a;pointer-events:auto;cursor:pointer;max-width:80vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis'; b.onclick = () => menu(); document.body.appendChild(b); }
    b.textContent = '🔊 ' + DJ.name + ' is playing ' + (DJ.title || 'music') + ' out their car';
  }
  setInterval(() => { try { if (A) { if (DJ.seat !== null && Date.now() >= DJ.until) { DJ.seat = null; } bar(); } } catch (e) {} }, 1500);
  // ---------- messages from the table (everybody, me too, in the same order) ----------
  function onMsg(seat, body, mine, name) {
    const [op, a1, a2, ...rest] = body.split('|'), title = rest.join('|');
    if (op === 'stop') { if (DJ.seat === seat) { DJ.seat = null; if (!mine && root.MUSIC) root.MUSIC.stop(); bar(); } return; }
    if (active() && DJ.seat !== seat) { if (mine) A.toast('🔊 ' + esc(DJ.name) + ' already has the music. One at a time.', 3500); return; } // somebody else has it
    const at = +a2 || Date.now();
    if (op === 'song') { const sg = root.MUSIC && root.MUSIC.SONGS[+a1]; if (!sg) return; Object.assign(DJ, { seat, name, kind: 'song', id: a1, at, until: at + songLen(sg), title: sg.name }); if (!mine) root.MUSIC.playSong(sg, Math.max(0, (Date.now() - at) / 1000)); }
    if (op === 'own') { Object.assign(DJ, { seat, name, kind: 'own', id: a1, at, until: at + Math.max(30000, (+a1 || 240) * 1000), title: title || 'a song off their phone' }); if (!mine) fetchOwn(seat, at); }
    bar();
  }
  // ---------- a song off your own phone: served to the table phone to phone ----------
  function serveOwn(file) {
    stopServe(); const N = A.net(); if (!root.P2P || !N.on) return;
    DJ.srv = root.P2P.serve('dj:' + N.code + ':' + N.seat, C => { setTimeout(() => C.close(), 10 * 60000);
      C.onrequest = async (op, p) => { if (!DJ.file) return { ok: false };
        if (op === 'meta') return { ok: true, size: DJ.file.size, type: DJ.file.type || 'audio/mpeg', n: Math.ceil(DJ.file.size / CH) };
        if (op === 'chunk') { const i = +p.i || 0, buf = await DJ.file.slice(i * CH, (i + 1) * CH).arrayBuffer(); let bin = ''; const u = new Uint8Array(buf); for (let k = 0; k < u.length; k += 8192) bin += String.fromCharCode.apply(null, u.subarray(k, k + 8192)); return { ok: true, d: btoa(bin) }; }
        return { ok: false }; }; });
  }
  function stopServe() { if (DJ.srv) { try { DJ.srv.stop(); } catch (e) {} DJ.srv = null; } }
  async function fetchOwn(seat, at) {
    const N = A.net(); if (!root.P2P) return; const key = seat + ':' + at; DJ.got = key;
    try { const C = await root.P2P.dial('dj:' + N.code + ':' + seat, 15000);
      try { const meta = await C.call('meta', {}, 10000); if (!meta.ok || meta.size > MAXB) return; const parts = [];
        for (let i = 0; i < meta.n; i++) { if (DJ.got !== key) return; const r = await C.call('chunk', { i }, 15000); if (!r.ok) return; const bin = atob(r.d), u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); parts.push(u); }
        if (DJ.got !== key || DJ.seat !== seat) return; root.MUSIC.playOwn(new Blob(parts, { type: meta.type }), Math.max(0, (Date.now() - at) / 1000));
      } finally { C.close(); } } catch (e) {}
  }
  // ---------- playing ----------
  function playSong(sg) {
    const N = A.net(); if (N.on && A.inGame()) { if (active() && DJ.seat !== N.seat) { A.toast('🔊 ' + esc(DJ.name) + ' has the music right now. One at a time.', 3500); return; } const at = Date.now(); root.MUSIC.playSong(sg); A.send('dj.song|' + sg.id + '|' + at); }
    else root.MUSIC.playSong(sg);
    A.toast('🔊 Playing ' + esc(sg.name) + (N.on && A.inGame() ? ' out your car. Everybody at the table hears it.' : ''), 3000);
  }
  function playFile(file) {
    if (!file) return; if (file.size > MAXB) { A.toast('That song file is too big (15 MB max).', 3500); return; }
    const N = A.net(); root.MUSIC.playOwn(file);
    if (N.on && A.inGame()) { if (active() && DJ.seat !== N.seat) { A.toast('🔊 ' + esc(DJ.name) + ' has the music right now.', 3500); return; } DJ.file = file; serveOwn(file);
      const au = new Audio(URL.createObjectURL(file)); au.onloadedmetadata = () => A.send('dj.own|' + Math.round(au.duration || 240) + '|' + Date.now() + '|' + String(file.name || 'a song').replace(/\.[a-z0-9]+$/i, '').replace(/\|/g, ' ').slice(0, 60)); au.onerror = () => A.send('dj.own|240|' + Date.now() + '|' + String(file.name || 'a song').slice(0, 60)); }
  }
  function stopMine() { const N = A.net(); root.MUSIC.stop(); stopServe(); DJ.file = null; if (N.on && DJ.seat === N.seat) A.send('dj.stop|0|0'); }
  // ---------- the menu ----------
  let tab = 'Trap';
  function menu() {
    const M = root.MUSIC; if (!M || !M.STEREO) return;
    if (!ownsStereo()) { A.dialog('<h3>🔊 Car stereo</h3><p>Put <b>speakers</b> and an <b>amp</b> on your car in the Garage and this opens up: beats for days, and you can play music out your car at the table. Everybody there hears it. One person at a time.</p>', [['🚗 Garage', 'btn green', () => A.garage()], ['Close', 'btn ghost']]); return; }
    const N = A.net(), who = active() ? '<p class="sub" style="color:#ffe08a">🔊 ' + esc(DJ.name) + ' is playing ' + esc(DJ.title) + (DJ.seat === N.seat ? ' (that’s you)' : '. You can play when they’re done.') + '</p>' : '';
    const tabs = M.STEREO.map(c => '<button class="tab' + (c[0] === tab ? ' on' : '') + '" data-dt="' + esc(c[0]) + '" style="padding:6px 10px;font-size:13px">' + esc(c[1]) + '</button>').join('');
    const list = M.STEREO_SONGS[tab].map(sg => { const own = A.owned('song', String(sg.id)); return '<div class="songRow" style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 4px;border-bottom:1px solid rgba(255,255,255,.08)"><span style="text-align:left"><b>' + esc(sg.name) + '</b><small style="display:block;opacity:.7">' + esc(sg.cat) + ' · beat, no words</small></span>' + (own ? '<button class="btn" data-dp="' + sg.id + '" style="padding:6px 12px">▶</button>' : '<button class="btn ghost" data-db="' + sg.id + '" style="padding:6px 10px">' + A.costHtml(A.price('song', String(sg.id)), 1) + '</button>') + '</div>'; }).join('');
    A.dialog('<h3>🔊 Car stereo</h3>' + who + '<div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px">' + tabs + '</div><div style="max-height:40vh;overflow:auto;text-align:left">' + list + '</div><input type="file" accept="audio/*" id="djFile" style="display:none">',
      [['📱 Play a song off my phone', 'btn blue', null], ['⏹ Turn it off', 'btn ghost', () => stopMine()], ['Close', 'btn ghost']]);
    for (const b of document.querySelectorAll('#dlgBox [data-dt]')) b.onclick = () => { tab = b.dataset.dt; A.close(); setTimeout(menu, 30); };
    for (const b of document.querySelectorAll('#dlgBox [data-dp]')) b.onclick = () => { A.close(); playSong(M.SONGS[+b.dataset.dp]); };
    for (const b of document.querySelectorAll('#dlgBox [data-db]')) b.onclick = () => { const sg = M.SONGS[+b.dataset.db]; A.close(); A.buy('song', String(sg.id), sg.name, () => setTimeout(menu, 80)); };
    const fb = [...document.querySelectorAll('#dlgBox [data-i]')].find(x => /off my phone/.test(x.textContent)), fi = document.getElementById('djFile');
    if (fb && fi) { fb.onclick = () => fi.click(); fi.onchange = () => { const f = fi.files && fi.files[0]; A.close(); playFile(f); }; }
  }
  root.DJ = { attach(a) { A = a; }, menu, onMsg, ownsStereo, state: DJ, reset() { stopServe(); DJ.seat = null; DJ.file = null; bar(); } };
})(window);
