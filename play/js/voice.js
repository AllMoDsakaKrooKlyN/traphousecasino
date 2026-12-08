/* Voice & video chat for online tables (up to 4 people).
   Phones talk to each other directly; the game server only passes the "here's how to reach me" notes between them.
   Each person's video sits right next to their character's name, with a green frame while they're talking.
   Voice-only players get a little mic that pops up by their character while they talk. */
(function (root) {
  const ICE0 = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'] }]; let ICE = ICE0, iceAt = 0;
  // relay servers so phones can always reach each other (work Wi-Fi, cell data, any network). Asked for once an hour; if they can't be had, the free meeting-point servers still work on easy networks
  async function loadIce() { if (Date.now() - iceAt < 3600000) return; try { const u = root.__bwFast && root.__bwFast(); if (!u) return; const j = await (await fetch(u + (u.includes('?') ? '&' : '?') + 'op=ice')).json(); const sv = (j.iceServers || []).map(x => Object.assign({}, x, { urls: [].concat(x.urls || []).filter(q => !/:53(\?|$)/.test(q)) })).filter(x => x.urls.length); if (sv.length) { ICE = ICE0.concat(sv); iceAt = Date.now(); } } catch (e) {} }
  root.__bwIce = async () => { await loadIce(); return ICE; };
  let api = null, on = false, withVideo = false, muted = false, camOff = false, local = null, pollT = null, ui = null;
  const peers = {};          // global seat -> { pc, stream, video, level }
  const tiles = {};          // local seat (0..3) -> { box, video, mic }
  let AC = null, joinedAt = 0;

  // ---------- talking to the server ----------
  async function sig(to, data) {
    const n = api.net(); if (!n.on) return { msgs: [] };
    if (root.__bwNetSig) { const r = root.__bwNetSig(to, data); if (r) return await r; } // phone-to-phone tables pass the notes through the host's phone
    const body = { op: 'sig', code: n.code, tok: n.tok }; if (to !== undefined) { body.to = to; body.data = JSON.stringify(data); }
    const r = await fetch(api.url(), { method: 'POST', body: JSON.stringify(body) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Chat server problem');
    return j;
  }
  async function poll() {
    if (!on) return;
    try { const j = await sig(); for (const m of j.msgs || []) { try { await take(m.f, JSON.parse(m.d)); } catch (e) { console.log('voice', e); } } } catch (e) {}
    const now = Date.now(), waiting = Object.values(peers).some(p => p.pc.connectionState !== 'connected');
    for (const g of Object.keys(peers)) { const P = peers[g]; if (P.pc.connectionState !== 'connected' && now - P.at > 15000) { P.at = now; if (me() < +g) offer(+g).catch(() => {}); else sig(+g, { t: 'hi', again: 1 }).catch(() => {}); } } // stuck: start that connection over
    pollT = setTimeout(poll, waiting || now - joinedAt < 20000 ? 700 : 2500);
  }
  const me = () => api.net().seat;
  const humans = () => { const n = api.net(); return (n.seats || []).map((s, g) => s && !s.ai && g !== n.seat ? g : -1).filter(g => g >= 0); };

  // ---------- connections ----------
  function makePc(g) {
    if (peers[g]) { try { peers[g].pc.close(); } catch (e) {} }
    const pc = new RTCPeerConnection({ iceServers: ICE }), P = { pc, stream: new MediaStream(), at: Date.now() };
    peers[g] = P;
    if (local) for (const t of local.getTracks()) pc.addTrack(t, local);
    if (!local || !local.getAudioTracks().length) pc.addTransceiver('audio', { direction: 'recvonly' });
    if (!local || !local.getVideoTracks().length) pc.addTransceiver('video', { direction: 'recvonly' });
    pc.ontrack = e => { P.stream.addTrack(e.track); e.track.onunmute = () => show(g); show(g); };
    pc.onconnectionstatechange = () => { if (pc.connectionState === 'failed') { drop(g); if (me() < g && on) setTimeout(() => offer(g), 1500); } if (pc.connectionState === 'closed') drop(g); paint(); };
    return P;
  }
  const gathered = pc => new Promise(res => { if (pc.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
  async function offer(g) {
    const P = makePc(g); await P.pc.setLocalDescription(await P.pc.createOffer()); await gathered(P.pc);
    await sig(g, { t: 'offer', sdp: P.pc.localDescription.sdp, v: withVideo });
  }
  async function take(g, m) {
    if (!on) return;
    if (m.t === 'hi') { const p = peers[g]; if (p && !['failed', 'closed'].includes(p.pc.connectionState) && !(m.again && p.pc.connectionState !== 'connected' && Date.now() - p.at > 14000)) return; if (me() < g) await offer(g); else await sig(g, { t: 'hi', again: 1 }); }
    else if (m.t === 'offer') { const P = makePc(g); await P.pc.setRemoteDescription({ type: 'offer', sdp: m.sdp }); await P.pc.setLocalDescription(await P.pc.createAnswer()); await gathered(P.pc); await sig(g, { t: 'answer', sdp: P.pc.localDescription.sdp }); }
    else if (m.t === 'answer') { const P = peers[g]; if (P && P.pc.signalingState === 'have-local-offer') await P.pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); }
    else if (m.t === 'bye') drop(g);
    else if (m.t === 'cam') { show(g); }
  }
  function drop(g) { const P = peers[g]; if (!P) return; try { P.pc.close(); } catch (e) {} delete peers[g]; const l = api.lc(g), T = tiles[l]; if (T) { T.box.remove(); T.mic.remove(); delete tiles[l]; } }

  // ---------- turning it on and off ----------
  async function join(video) {
    if (on) leave(true); await loadIce();
    if (!api.net().on) { api.toast('Voice & video work at online tables. Start or join one with friends first.', 3500); return; }
    try {
      local = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: video ? { facingMode: 'user', width: { ideal: 320 }, height: { ideal: 320 }, frameRate: { ideal: 15, max: 20 } } : false });
    } catch (e) { api.dialog('<h3>Can’t use the ' + (video ? 'camera or mic' : 'mic') + '</h3><p class="sub">Allow ' + (video ? 'Camera and Microphone' : 'Microphone') + ' for Trap House Casino in your phone’s settings, then try again.</p>'); return; }
    on = true; joinedAt = Date.now(); withVideo = !!video; muted = false; camOff = false; document.body.classList.toggle('vidOn', withVideo); // video chat: everything but the cards, gadgets and zoom gets smaller so you can see faces
    show(-1);
    for (const g of humans()) sig(g, { t: 'hi' }).catch(() => {});
    clearTimeout(pollT); poll(); paint();
    api.toast(video ? '📹 You’re on video. Everyone who joins sees and hears you.' : '🎙️ You’re on voice. Everyone who joins hears you.', 3000);
  }
  function leave(quiet) {
    if (!on) return; on = false; clearTimeout(pollT); document.body.classList.remove('vidOn');
    for (const g of Object.keys(peers)) { sig(+g, { t: 'bye' }).catch(() => {}); drop(+g); }
    if (local) for (const t of local.getTracks()) t.stop(); local = null;
    for (const l of Object.keys(tiles)) { tiles[l].box.remove(); tiles[l].mic.remove(); delete tiles[l]; }
    paint(); if (!quiet) api.toast('Left voice chat', 1800);
  }
  function setMute(m) { muted = m; if (local) for (const t of local.getAudioTracks()) t.enabled = !m; paint(); }
  function setCam(off) { camOff = off; if (local) for (const t of local.getVideoTracks()) t.enabled = !off; const T = tiles[0]; if (T) T.box.classList.toggle('noVid', off); for (const g of Object.keys(peers)) sig(+g, { t: 'cam' }).catch(() => {}); paint(); }

  // ---------- the little video squares and mics by each character ----------
  function css() {
    if (document.getElementById('vcCss')) return;
    const st = document.createElement('style'); st.id = 'vcCss';
    st.textContent = '.vtile{position:fixed;z-index:6;width:68px;height:86px;border-radius:12px;overflow:hidden;background:#000;border:3px solid rgba(255,255,255,.25);box-shadow:0 4px 14px rgba(0,0,0,.5);transition:border-color .12s,box-shadow .12s;pointer-events:none}' +
      '.vtile video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}.vtile.them video{transform:none}.vtile.speaking{border-color:#22c55e;box-shadow:0 0 0 2px #22c55e,0 0 18px rgba(34,197,94,.8)}.vtile.noVid{width:0;height:0;border:0;box-shadow:none}' +
      '.vmic{position:fixed;z-index:6;width:34px;height:34px;border-radius:50%;background:#16a34a;color:#fff;display:none;align-items:center;justify-content:center;font-size:18px;box-shadow:0 0 0 3px rgba(34,197,94,.45),0 0 16px rgba(34,197,94,.8);pointer-events:none;animation:vmicp .7s ease-in-out infinite alternate}' +
      '.vmic.on{display:flex}@keyframes vmicp{from{transform:scale(.9)}to{transform:scale(1.12)}}';
    document.head.appendChild(st);
  }
  function show(g) { // g = global seat, or -1 for me
    css(); const l = g < 0 ? 0 : api.lc(g); let T = tiles[l];
    if (!T) {
      const box = document.createElement('div'); box.className = 'vtile' + (l ? ' them' : ''); const v = document.createElement('video'); v.autoplay = true; v.playsInline = true; v.muted = l === 0; box.appendChild(v);
      const mic = document.createElement('div'); mic.className = 'vmic'; mic.textContent = '🎙️';
      document.body.appendChild(box); document.body.appendChild(mic); T = tiles[l] = { box, video: v, mic, an: null };
      box.style.cursor = 'pointer'; box.onclick = () => root.VIDFULL && root.VIDFULL(v); // tap a camera to see it full screen
    }
    const stream = l === 0 ? local : peers[g] && peers[g].stream; if (!stream) return;
    if (T.video.srcObject !== stream) { T.video.srcObject = stream; T.video.play().catch(() => {}); T.an = null; }
    const vt = stream.getVideoTracks()[0], hasVid = !!vt && vt.readyState === 'live' && !vt.muted && (l !== 0 || !camOff);
    T.box.classList.toggle('noVid', !hasVid);
    if (!T.an && stream.getAudioTracks().length) { try { AC = AC || new (root.AudioContext || root.webkitAudioContext)(); const src = AC.createMediaStreamSource(stream), an = AC.createAnalyser(); an.fftSize = 512; src.connect(an); T.an = an; T.buf = new Float32Array(an.fftSize); } catch (e) {} }
    place();
  }
  function place() {
    const Wd = innerWidth, Hd = innerHeight;
    for (const l of Object.keys(tiles)) {
      const T = tiles[l]; let x, y, mx, my;
      if (+l === 0) { x = Wd - 182; y = 8; mx = Wd - 112; my = Hd - 150; }        // me: top right, by the menu
      else { const [px, py] = api.plateXY(+l);
        if (+l === 1) { x = Math.max(6, px - 140); y = py - 30; mx = px + 62; my = py - 18; }   // left player: just outside their name
        else if (+l === 3) { x = Math.min(Wd - 74, px + 72); y = py - 30; mx = px - 96; my = py - 18; } // right player
        else { x = px + 64; y = Math.max(4, py - 36); mx = px - 98; my = py - 20; } }        // partner across
      T.box.style.left = x + 'px'; T.box.style.top = y + 'px';
      const noVid = T.box.classList.contains('noVid'); T.mic.style.left = (noVid ? mx : x + 50) + 'px'; T.mic.style.top = (noVid ? my : y + 64) + 'px';
    }
  }
  function levels() {
    for (const l of Object.keys(tiles)) { const T = tiles[l]; if (!T.an) continue; T.an.getFloatTimeDomainData(T.buf); let s = 0; for (let i = 0; i < T.buf.length; i++) s += T.buf[i] * T.buf[i]; const rms = Math.sqrt(s / T.buf.length);
      T.lvl = Math.max(rms, (T.lvl || 0) * 0.86); const talking = T.lvl > 0.025 && !(+l === 0 && muted);
      T.box.classList.toggle('speaking', talking); T.mic.classList.toggle('on', talking && T.box.classList.contains('noVid')); }
  }
  setInterval(() => { if (Object.keys(tiles).length) { levels(); } }, 90);
  setInterval(() => { if (Object.keys(tiles).length) { place(); for (const g of Object.keys(peers)) show(+g); } }, 700);
  addEventListener('resize', () => setTimeout(place, 200));

  // ---------- the button & menu ----------
  function menu() {
    if (!api.net().on) { api.dialog('<h3>🎙️ Voice & video chat</h3><p class="sub">Talk and see each other at an online table with friends (up to 4). Start or join a table from <b>Play with friends</b>, then tap 🎙️.</p>'); return; }
    if (!on) { api.dialog('<h3>🎙️ Voice & video chat</h3><p class="sub">Your video shows up next to your character. A green frame lights up while you talk.</p>', [['📹 Voice + video', 'btn green', () => join(true)], ['🎙️ Voice only', 'btn', () => join(false)], ['Cancel', 'btn ghost']]); return; }
    const b = [[muted ? '🎙️ Unmute' : '🔇 Mute', 'btn', () => setMute(!muted)]];
    if (withVideo) b.push([camOff ? '📹 Camera on' : '🚫 Camera off', 'btn', () => setCam(!camOff)]); else b.push(['📹 Add video', 'btn', () => join(true)]);
    b.push(['Leave chat', 'btn red', () => leave()], ['Close', 'btn ghost']);
    const n = Object.values(peers).filter(p => p.pc.connectionState === 'connected').length;
    api.dialog('<h3>🎙️ ' + (n ? 'Talking with ' + n + (n > 1 ? ' people' : ' person') : 'Waiting for friends to join…') + '</h3><p class="sub">' + (muted ? 'You’re muted.' : 'They can hear you.') + '</p>', b);
  }
  function paint() { const btn = document.querySelector('#gParty [data-a="voice"]'); if (btn) { btn.textContent = !on ? '🎙️' : muted ? '🔇' : '🔊'; btn.style.boxShadow = on ? '0 0 0 2px #22c55e' : ''; } }
  // when someone new sits down, say hi
  let lastHumans = '';
  setInterval(() => { if (!on || !api) return; const h = humans().join(','); if (h !== lastHumans) { const old = lastHumans.split(',').filter(String).map(Number); lastHumans = h; for (const g of humans()) if (old.indexOf(g) < 0 && !peers[g]) sig(g, { t: 'hi' }).catch(() => {}); } }, 4000);

  root.VOICE = { _peers: peers, attach(a) { api = a; }, menu, join, leave, paint, get on() { return on; }, place };
})(window);
// full screen for any live camera or video: a big copy of the picture with an Exit button (the small one keeps going underneath)
(function (root) {
  root.VIDFULL = function (src) { if (!src) return; let o = document.getElementById('vidFull'); if (o) o.remove(); o = document.createElement('div'); o.id = 'vidFull'; o.style.cssText = 'position:fixed;inset:0;z-index:95;background:#000;display:flex;align-items:center;justify-content:center';
    const v = document.createElement('video'); v.autoplay = true; v.playsInline = true; v.muted = true; v.style.cssText = 'width:100%;height:100%;object-fit:contain' + (/scaleX\(-1\)/.test(src.style.transform) ? ';transform:scaleX(-1)' : '');
    if (src.srcObject) v.srcObject = src.srcObject; else { v.src = src.currentSrc || src.src; v.currentTime = src.currentTime || 0; } o.appendChild(v); v.play().catch(() => {});
    const x = document.createElement('button'); x.className = 'btn'; x.textContent = '✕ Exit full screen'; x.style.cssText = 'position:absolute;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:auto;padding:8px 14px;opacity:.92'; x.onclick = () => o.remove(); o.appendChild(x); document.body.appendChild(o); };
})(window);
