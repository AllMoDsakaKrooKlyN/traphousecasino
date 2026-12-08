/* Cast to TV: the game's own, not the phone's built-in casting.
   The TV opens allmodsakakrooklyn.github.io/traphousecasino/tv and shows a code. You tap 📺 Cast, type the code, and your
   game picture (and the music) goes straight from your phone to the TV over your Wi-Fi. Your phone stays the controller. */
(function (root) {
  'use strict';
  let A = null, pc = null, code = '', vTrack = null, src = null, pollT = null, watchT = null, sender = null, dc = null, lastMode = '', wake = null;
  const extra = []; // more TVs at the same time: each gets its own connection to the same picture
  const TV_URL = 'allmodsakakrooklyn.github.io/traphousecasino/tv';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function call(body) { const r = await fetch(A.fast(), { method: 'POST', body: JSON.stringify(Object.assign({ op: 'castSig', side: 'ph', code }, body)) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Couldn’t reach the TV.'); return j; }
  const gathered = p => new Promise(res => { if (p.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 4000); p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
  // what to show: the pool table or the arcade screen when one is open, otherwise the game itself
  function pick() { for (const id of ['plC', 'arcC']) { const c = document.getElementById(id); if (c && c.offsetParent) return c; } return document.getElementById('gl'); }
  function trackOf(c) { try { const s = c.captureStream(30); return s.getVideoTracks()[0] || null; } catch (e) { return null; } }
  // a movie in the theater, drive-in or barbershop plays straight on the TV (full quality, the TV's own speakers); everything else is the game picture
  function mode() { try { const T = root.THEATER && root.THEATER._T, mv = T && T.room && T.lob && T.lob.movie; if (mv && mv.yt && document.getElementById('thUI')) return { t: 'movie', yt: mv.yt, at: mv.at || 0, s: Math.max(0, (Date.now() - (mv.at || Date.now())) / 1000) }; } catch (e) {} return { t: 'game' }; }
  // the whole game, not just the 3D view: every screen, menu, board and pop-up is copied to the TV a few times a second and laid over the picture
  let lastDom = '', domN = 0, cssSent = new WeakSet();
  function chans() { return [dc].concat(extra.map(x => x.dc)).filter(ch => ch && ch.readyState === 'open'); }
  function sendBig(ch, t, txt) { const id = ++domN, n = Math.max(1, Math.ceil(txt.length / 60000)); for (let i = 0; i < n; i++) ch.send(JSON.stringify({ t, id, i, n, p: txt.slice(i * 60000, (i + 1) * 60000) })); }
  function css() { let out = ''; for (const st of document.querySelectorAll('style')) out += st.textContent + '\n'; for (const ln of document.querySelectorAll('link[rel=stylesheet]')) out += '@import url(' + JSON.stringify(ln.href) + ');\n'; return out; }
  function snap() { const parts = []; for (const el of document.body.children) { if (el.id === 'gl' || el.id === 'castPill' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'IFRAME' || el.tagName === 'VIDEO') continue; parts.push(el.outerHTML); }
    const c = src || document.getElementById('gl'), r = c ? c.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    return JSON.stringify({ w: innerWidth, h: innerHeight, cls: document.body.className, hcls: document.documentElement.className, v: [r.left, r.top, r.width, r.height], html: parts.join('') }); }
  function domTick() { const L = chans(); if (!L.length) return; for (const ch of L) if (!cssSent.has(ch)) { sendBig(ch, 'css', css()); cssSent.add(ch); lastDom = ''; } let d = ''; try { d = snap(); } catch (e) { return; } if (d === lastDom) return; lastDom = d; for (const ch of L) { try { if (ch.bufferedAmount < 4e6) sendBig(ch, 'dom', d); } catch (e) {} } }
  function tell() { const m = mode(), k = m.t + (m.yt || '') + (m.at || ''); if (k === lastMode) return; lastMode = k; for (const ch of [dc].concat(extra.map(x => x.dc))) try { if (ch && ch.readyState === 'open') ch.send(JSON.stringify(m)); } catch (e) {} }
  function watch() { clearInterval(watchT); watchT = setInterval(() => { tell(); domTick(); if (!pc || !sender) return; const c = pick(); if (c && c !== src) { const t = trackOf(c); if (t) { sender.replaceTrack(t).catch(() => {}); for (const x of extra) try { x.sender.replaceTrack(t); } catch (e) {} try { vTrack && vTrack.stop(); } catch (e) {} vTrack = t; src = c; } } }, 300); }
  async function start(c) {
    code = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { A.toast('The TV code is 6 letters and numbers.'); return; }
    stop(true); try { A.hd && A.hd(true); } catch (e) {} await new Promise(r => setTimeout(r, 120)); src = pick(); vTrack = src && trackOf(src); if (!vTrack) { A.toast('This phone can’t cast the game picture.'); return; }
    pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] }); dc = pc.createDataChannel('ctl'); dc.onopen = () => { lastMode = ''; tell(); };
    try { vTrack.contentHint = 'motion'; } catch (e) {} const ms = new MediaStream([vTrack]); sender = pc.addTrack(vTrack, ms);
    try { const mus = root.MUSIC && root.MUSIC.castStream && root.MUSIC.castStream(); const at = mus && mus.getAudioTracks()[0]; if (at) pc.addTrack(at, ms); } catch (e) {}
    try { const fx = A.sfxStream && A.sfxStream(); const at2 = fx && fx.getAudioTracks()[0]; if (at2) pc.addTrack(at2, ms); } catch (e) {} // the game sounds (cards, dice, chips) too
    try { const p = sender.getParameters(); p.encodings = p.encodings && p.encodings.length ? p.encodings : [{}]; p.encodings[0].maxBitrate = 4000000; sender.setParameters(p).catch(() => {}); } catch (e) {}
    pc.onconnectionstatechange = () => { if (!pc) return; paint(); if (pc.connectionState === 'connected') A.toast('📺 You’re on the TV.'); if (pc.connectionState === 'failed') { A.toast('Couldn’t reach the TV. Put your phone and TV on the same Wi-Fi and try again.', 5000); stop(); } };
    try { await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); await call({ data: JSON.stringify({ t: 'offer', sdp: pc.localDescription.sdp }) }); }
    catch (e) { A.toast(esc(e.message), 4000); stop(true); return; }
    try { if (navigator.wakeLock) wake = await navigator.wakeLock.request('screen'); } catch (e) {} // the phone stays awake while it's casting
    paint(); const t0 = Date.now(); const poll = async () => { if (!pc) return; try { const j = await call({}); for (const d of j.msgs || []) { const m = JSON.parse(d); if (m.t === 'answer' && pc.signalingState === 'have-local-offer') await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } } catch (e) {}
      if (pc && pc.connectionState !== 'connected') { if (Date.now() - t0 > 40000) { A.toast('The TV didn’t answer. Check the code and that the TV page is open.', 5000); stop(); return; } pollT = setTimeout(poll, 1200); } }; poll(); watch(); }
  function stop(quiet) { clearTimeout(pollT); clearInterval(watchT); if (pc && code && !quiet) call({ data: JSON.stringify({ t: 'bye' }) }).catch(() => {}); try { pc && pc.close(); } catch (e) {} try { vTrack && vTrack.stop(); } catch (e) {} pc = null; vTrack = null; sender = null; src = null; try { A.hd && A.hd(false); } catch (e) {} for (const x of extra.splice(0)) { try { x.pc.close(); } catch (e) {} } try { wake && wake.release(); } catch (e) {} wake = null; dc = null; paint(); }
  // the little pill that shows you're casting, on every screen
  function paint() { let b = document.getElementById('castPill'); if (!pc) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'castPill'; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(6px,env(safe-area-inset-bottom));z-index:99;border:0;border-radius:14px;padding:5px 12px;font:800 12px system-ui;color:#111;background:#ffce3a;box-shadow:0 3px 10px #000'; b.onclick = () => A.dialog('<h3>📺 Casting to your TV</h3><p>Your game is on the TV. Your phone is the controller.</p>', [['Keep casting', 'btn ghost'], ['Stop casting', 'btn red', () => stop()]]); document.body.appendChild(b); }
    b.textContent = pc.connectionState === 'connected' ? '📺 On the TV · tap to stop' : '📺 Connecting to the TV…'; }
  async function addTv(c2) { c2 = String(c2 || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c2.length !== 6 || !pc || !vTrack) { A.toast('The TV code is 6 letters and numbers.'); return; }
    const p2 = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }] }), ms = new MediaStream([vTrack]), x = { pc: p2, sender: p2.addTrack(vTrack, ms), dc: p2.createDataChannel('ctl') }; x.dc.onopen = () => { lastMode = ''; tell(); };
    const call2 = b => fetch(A.fast(), { method: 'POST', body: JSON.stringify(Object.assign({ op: 'castSig', side: 'ph', code: c2 }, b)) }).then(r => r.json());
    try { await p2.setLocalDescription(await p2.createOffer()); await gathered(p2); const j = await call2({ data: JSON.stringify({ t: 'offer', sdp: p2.localDescription.sdp }) }); if (!j.ok) throw new Error(j.error || 'No TV with that code.'); } catch (e) { A.toast(esc(e.message)); try { p2.close(); } catch (x2) {} return; }
    extra.push(x); const t0 = Date.now(); const poll = async () => { try { const j = await call2({}); for (const d of j.msgs || []) { const m = JSON.parse(d); if (m.t === 'answer' && p2.signalingState === 'have-local-offer') await p2.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } } catch (e) {} if (p2.connectionState !== 'connected' && Date.now() - t0 < 40000) setTimeout(poll, 1200); else if (p2.connectionState === 'connected') A.toast('📺 You’re on that TV too.'); }; poll(); }
  function open() { if (pc) { A.dialog('<h3>📺 Casting to your TV' + (extra.length ? 's (' + (extra.length + 1) + ')' : '') + '</h3><p>Your game is on the TV right now. Want it on another TV too? Type that TV’s code:</p><input id="castCode2" maxlength="6" autocapitalize="characters" autocomplete="off" style="width:100%;box-sizing:border-box;font:900 24px ui-monospace,monospace;letter-spacing:6px;text-align:center;text-transform:uppercase;padding:8px;border-radius:12px;border:2px solid #ffce3a;background:#111;color:#fff">', [['Stop casting', 'btn red', () => stop()], ['➕ Add this TV', 'btn green', () => addTv((document.getElementById('castCode2') || {}).value)]]); return; }
    pickTv(); }
  // TVs you've cast to before stay on your list (the TV keeps its code)
  const mem = () => { try { return JSON.parse(localStorage.getItem('bwTvs') || '[]'); } catch (e) { return []; } };
  function remember(c, n) { try { const L = mem().filter(x => x.code !== c); L.unshift({ code: c, name: n || 'TV' }); localStorage.setItem('bwTvs', JSON.stringify(L.slice(0, 12))); } catch (e) {} }
  // 📺 Cast: every TV on your Wi-Fi that has the game's TV page open shows up here. Tap one and it's on.
  function pickTv() {
    A.dialog('<h3>📺 Put the game on a TV</h3><div id="tvList" style="display:flex;flex-direction:column;gap:8px;margin:8px 0"><p class="sub" style="text-align:center">🔎 Looking for TVs on your Wi-Fi…</p></div><p class="sub">Don’t see your TV? On the TV’s web browser go to <b style="color:#ffce3a;word-break:break-all">' + TV_URL + '</b> and leave it open. It shows up here by itself from then on.</p>',
      [['⌨️ Type a code', 'btn', typeCode], ['Cancel', 'btn ghost']]);
    let n = 0; const look = async () => { const box = document.getElementById('tvList'); if (!box || !document.getElementById('dlg').classList.contains('on')) return;
      let tvs = []; try { const j = await (await fetch(A.fast(), { method: 'POST', body: JSON.stringify({ op: 'tvList', codes: mem().map(x => x.code) }) })).json(); tvs = (j && j.tvs) || []; } catch (e) {}
      if (!document.getElementById('tvList')) return; tvs.sort((a, b) => (b.here - a.here) || a.name.localeCompare(b.name));
      box.innerHTML = tvs.length ? tvs.map(t => '<button class="btn' + (t.busy ? '' : ' green') + '" data-tv="' + esc(t.code) + '" data-nm="' + esc(t.name) + '" style="width:100%;text-align:left;font-size:16px">📺 ' + esc(t.name) + (t.busy ? ' <span style="opacity:.75;font-size:12px">· somebody’s on it</span>' : '') + (t.here ? '' : ' <span style="opacity:.75;font-size:12px">· not on your Wi-Fi</span>') + '</button>').join('')
        : '<p class="sub" style="text-align:center">' + (n < 2 ? '🔎 Looking for TVs on your Wi-Fi…' : 'No TVs found yet. Open the TV page on your TV (below) and it pops up here.') + '</p>';
      for (const b of box.querySelectorAll('[data-tv]')) b.onclick = () => { document.getElementById('dlg').classList.remove('on'); remember(b.dataset.tv, b.dataset.nm); A.toast('📺 Putting it on ' + b.dataset.nm + '…', 2500); start(b.dataset.tv); };
      n++; setTimeout(look, 3000); };
    look();
  }
  function typeCode() {
    A.dialog('<h3>📺 Put the game on your TV</h3><p>On your TV’s web browser (or a laptop hooked to the TV), go to:<br><b style="color:#ffce3a;font-size:17px;word-break:break-all">' + TV_URL + '</b></p><p>Type the 6-letter code it shows:</p><input id="castCode" maxlength="6" autocapitalize="characters" autocomplete="off" style="width:100%;box-sizing:border-box;font:900 28px ui-monospace,monospace;letter-spacing:8px;text-align:center;text-transform:uppercase;padding:10px;border-radius:12px;border:2px solid #ffce3a;background:#111;color:#fff"><p class="sub">Phone and TV on the same Wi-Fi works best. Your phone stays the controller.</p>',
      [['Cancel', 'btn ghost'], ['📺 Cast', 'btn green', () => { const c = String((document.getElementById('castCode') || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length === 6) remember(c, 'TV'); start(c); }]]); setTimeout(() => { const i = document.getElementById('castCode'); if (i) i.focus(); }, 80); }
  // scanned the QR on the TV: the web game opens with ?cast=CODE and starts casting right away
  setTimeout(() => { try { const c = new URLSearchParams(location.search).get('cast'); if (c && A) { start(c); history.replaceState(null, '', location.pathname); } } catch (e) {} }, 4500);
  root.CAST = { attach(a) { A = a; }, open, stop, start, on: () => !!pc };
})(window);
