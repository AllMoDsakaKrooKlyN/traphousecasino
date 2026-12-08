/* Proximity voice in the walk-around spots. Your phone talks straight to the phones of the people near you (the server only
   passes the connection notes). You can hear up to MAX people: the closest ones, and when it's crowded, the ones you're facing.
   They get quieter the farther away they are. Auto mode only turns somebody on while they're talking. The 🎙️ list on the left
   shows who's in range and lets you mute or unmute anybody. Turn it on or off in Settings > Social. */
(function (root) {
  'use strict';
  const MAX = 12, RANGE = 16; let ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }]; setTimeout(async () => { try { if (root.__bwIce) ICE = await root.__bwIce(); } catch (e) {} }, 3000); setInterval(async () => { try { if (root.__bwIce) ICE = await root.__bwIce(); } catch (e) {} }, 1800000);
  const X = { on: false, local: null, peers: new Map(), mute: {}, forceOn: {}, open: false, t: 0, me: 0 };
  let A = null, T = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = () => A.state().set || {}, enabled = () => !S().proxOff, auto = () => S().proxAuto !== false;
  let SRC = null; // laser tag hands in its own
  const SW = () => SRC ? { ws: SRC.ws(), others: SRC.others(), me: SRC.me(), name: i => SRC.name(i), pid: i => SRC.pid(i), ok: i => SRC.ok ? SRC.ok(i) : true, live: () => SRC.live(), myI: () => SRC.myI() }
    : { ws: T && T.ws, others: root.WALK ? root.WALK._W.others : new Map(), me: root.WALK ? root.WALK._W.me : { x: 0, z: 0, h: 0 }, name: i => { const a = root.WALK && root.WALK._W.av.get(i); return a ? a.p.name : 'Someone'; }, pid: i => { const p = T.roster.get(i); return p ? p.pid : ''; }, ok: () => true, live: () => !!(T && T.on && root.WALK && root.WALK.walkable()), myI: () => T.me };
  const send = o => { try { const ws = SW().ws; if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch (e) {} };
  const sig = (to, d) => send({ t: 'sig', to, d: JSON.stringify(d) });
  let AC = null; const ac = () => AC || (AC = new (root.AudioContext || root.webkitAudioContext)());

  async function start() { if (X.on || !enabled()) return; try { X.local = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); } catch (e) { A.toast('🎙️ Voice chat needs your mic. Allow it and try again.'); return; } X.on = true; X.selfMute = false; ui(); }
  function stop() { X.on = false; for (const g of [...X.peers.keys()]) drop(g); if (X.local) X.local.getTracks().forEach(t => t.stop()); X.local = null; const u = document.getElementById('pxUI'); if (u) u.remove(); }
  function setting() { if (enabled() && SW().live()) start(); else stop(); }
  // who you should be connected to
  function wanted() { const W = SW(), me = W.me, L = [];
    for (const [i, o] of W.others) { if (X.mute[i] || isBlocked(i) || !W.ok(i)) continue; const d = Math.hypot(o.x - me.x, o.z - me.z); if (d > RANGE) continue; const ang = Math.abs(((Math.atan2(o.x - me.x, o.z - me.z) - me.h + Math.PI * 3) % (Math.PI * 2)) - Math.PI); L.push({ i, d, score: d + (ang > 1.2 ? 12 : 0) }); }
    return L.sort((a, b) => a.score - b.score).slice(0, MAX); }
  const pidOf = i => SW().pid(i), isBlocked = i => { try { return !!(A.isMuted && A.isMuted(pidOf(i))); } catch (e) { return false; } };
  function makePc(i) { const pc = new RTCPeerConnection({ iceServers: ICE }), P = { pc, a: new Audio(), lvl: 0, last: 0, d: RANGE }; P.a.autoplay = true; P.a.playsInline = true; X.peers.set(i, P);
    if (X.local) for (const t of X.local.getTracks()) pc.addTrack(t, X.local);
    pc.onicecandidate = e => { if (e.candidate) sig(i, { t: 'ice', c: e.candidate }); };
    pc.ontrack = e => { const st = e.streams[0] || new MediaStream([e.track]); P.a.srcObject = st; P.a.play().catch(() => {}); try { const src = ac().createMediaStreamSource(st), an = ac().createAnalyser(); an.fftSize = 256; src.connect(an); P.an = an; P.buf = new Uint8Array(an.frequencyBinCount); } catch (e2) {} };
    pc.onconnectionstatechange = () => { if (['failed', 'closed'].includes(pc.connectionState)) drop(i); };
    return P; }
  async function call(i) { const P = makePc(i); const o = await P.pc.createOffer(); await P.pc.setLocalDescription(o); sig(i, { t: 'offer', sdp: o.sdp }); }
  function drop(i) { const P = X.peers.get(i); if (!P) return; try { P.pc.close(); } catch (e) {} try { P.a.srcObject = null; } catch (e) {} X.peers.delete(i); }
  async function onSig(m) { if (!X.on) return; let d; try { d = JSON.parse(m.d); } catch (e) { return; } const i = m.i;
    try { if (d.t === 'offer') { if (X.peers.size >= MAX && !X.peers.has(i)) return; drop(i); const P = makePc(i); await P.pc.setRemoteDescription({ type: 'offer', sdp: d.sdp }); const an = await P.pc.createAnswer(); await P.pc.setLocalDescription(an); sig(i, { t: 'answer', sdp: an.sdp }); }
      else if (d.t === 'answer') { const P = X.peers.get(i); if (P && P.pc.signalingState === 'have-local-offer') await P.pc.setRemoteDescription({ type: 'answer', sdp: d.sdp }); }
      else if (d.t === 'ice') { const P = X.peers.get(i); if (P) await P.pc.addIceCandidate(d.c); }
      else if (d.t === 'bye') drop(i); } catch (e) {} }
  // every frame: connect / disconnect as people come and go, set each person's volume by distance, auto on/off when they talk
  function frame(dt) { if (!X.on) return; const W = SW(); if (!W.live()) { stop(); return; } X.t += dt;
    if (X.t > 1.5) { X.t = 0; const want = wanted(), ids = new Set(want.map(w => w.i)); for (const i of [...X.peers.keys()]) if (!ids.has(i) && !W.others.has(i) || (!ids.has(i) && (X.peers.get(i).far = (X.peers.get(i).far || 0) + 1) > 2)) { sig(i, { t: 'bye' }); drop(i); } for (const w of want) { const P = X.peers.get(w.i); if (P) P.far = 0; else if (W.myI() < w.i) call(w.i).catch(() => {}); } paint(); }
    const now = performance.now(); for (const [i, P] of X.peers) { const o = W.others.get(i); if (!o) continue; const d = Math.hypot(o.x - W.me.x, o.z - W.me.z); P.d = d;
      if (P.an) { P.an.getByteTimeDomainData(P.buf); let pk = 0; for (const v of P.buf) pk = Math.max(pk, Math.abs(v - 128)); P.lvl = pk; if (pk > 10) P.last = now; }
      const talking = now - P.last < 1200, heard = !X.mute[i] && (!auto() || talking || X.forceOn[i]); P.a.muted = !heard; P.a.volume = Math.max(0.08, Math.min(1, 1 - (d - 3) / (RANGE - 3))); P.talk = talking; }
    if ((X.pt = (X.pt || 0) + dt) > 0.4) { X.pt = 0; paint(); } }
  // the 🎙️ button and the list on the left
  function ui() { if (document.getElementById('pxUI')) return; const host = document.getElementById(SRC ? 'ltUI' : 'wkUI'); if (!host) return; const u = document.createElement('div'); u.id = 'pxUI';
    u.style.cssText = 'position:absolute;left:12px;width:auto;top:calc(max(12px,env(safe-area-inset-top)) + 110px);pointer-events:auto;font:700 12px system-ui;color:#fff;z-index:4';
    u.innerHTML = '<div style="display:flex;gap:4px"><button id="pxBtn" class="btn ghost" style="padding:5px 9px;font-size:12px;width:auto">🎙️ <span id="pxN">0</span> ▾</button><button id="pxMe" class="btn ghost" style="padding:5px 9px;font-size:12px;width:auto">🎤</button></div><div id="pxList" style="display:none;position:absolute;left:100%;top:0;margin-left:8px;width:min(220px,40vw);max-height:46vh;overflow:auto;background:rgba(10,6,16,.9);border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:4px"></div>';
    host.appendChild(u); u.querySelector('#pxBtn').onclick = () => { X.open = !X.open; paint(); };
    u.querySelector('#pxMe').onclick = () => { X.selfMute = !X.selfMute; if (X.local) X.local.getAudioTracks().forEach(t => t.enabled = !X.selfMute); paint(); }; paint(); }
  function paint() { const u = document.getElementById('pxUI'); if (!u) { if (X.on) ui(); return; } const W = SW(), L = [...X.peers.entries()].sort((a, b) => a[1].d - b[1].d);
    u.querySelector('#pxN').textContent = L.length; const me = u.querySelector('#pxMe'); me.textContent = X.selfMute ? '🔇' : '🎤'; me.title = X.selfMute ? 'You’re muted' : 'They can hear you';
    const box = u.querySelector('#pxList'); box.style.display = X.open ? '' : 'none'; if (!X.open) return;
    box.innerHTML = '<div style="font-size:10.5px;opacity:.75;padding:2px 4px 4px">' + (auto() ? 'Auto: people turn on when they talk' : 'Everybody near you is on') + '</div>' + (L.length ? L.map(([i, P]) => { const nm = W.name(i), m = !!X.mute[i];
      return '<div style="display:flex;align-items:center;gap:6px;padding:4px 5px;border-radius:8px;background:' + (P.talk && !m ? 'rgba(34,197,94,.18)' : 'rgba(255,255,255,.05)') + ';margin-bottom:3px"><span style="width:8px;height:8px;border-radius:50%;background:' + (P.talk ? '#22c55e' : '#4b5563') + '"></span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(nm) + ' <small style="opacity:.6">' + Math.round(P.d) + 'm</small></span><button data-pm="' + i + '" class="btn ghost" style="padding:2px 7px;font-size:11px;width:auto" title="Mute them">🔇</button></div>'; }).join('') : '<div style="padding:6px;opacity:.7">Nobody close enough.</div>');
    const muted = Object.keys(X.mute).filter(k => X.mute[k] && W && W.others.has(+k)); if (muted.length) box.innerHTML += '<div style="font-size:10.5px;opacity:.75;padding:6px 4px 2px">🔇 Muted: ' + muted.map(k => { return '<button data-um="' + k + '" class="btn ghost" style="padding:1px 6px;font-size:10.5px;width:auto;margin:2px">' + esc(W.name(+k)) + ' ✖</button>'; }).join('') + '</div>';
    box.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { const i = +b.dataset.pm; X.mute[i] = 1; sig(i, { t: 'bye' }); drop(i); X.t = 2; paint(); });
    box.querySelectorAll('[data-um]').forEach(b => b.onclick = () => { delete X.mute[+b.dataset.um]; X.t = 2; paint(); }); }
  function use(src) { stop(); SRC = src; X.mute = {}; if (src) setTimeout(setting, 300); }
  root.PROX = { use, attach(a, t) { A = a; T = t; }, start, stop, setting, frame, onSig, ui, _X: X, MAX, RANGE };
})(window);
