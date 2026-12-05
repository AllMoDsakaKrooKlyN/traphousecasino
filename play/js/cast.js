/* Cast to TV: the game's own, not the phone's built-in casting.
   The TV opens allmodsakakrooklyn.github.io/traphousecasino/tv and shows a code. You tap 📺 Cast, type the code, and your
   game picture (and the music) goes straight from your phone to the TV over your Wi-Fi. Your phone stays the controller. */
(function (root) {
  'use strict';
  let A = null, pc = null, code = '', vTrack = null, src = null, pollT = null, watchT = null, sender = null;
  const TV_URL = 'allmodsakakrooklyn.github.io/traphousecasino/tv';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  async function call(body) { const r = await fetch(A.fast(), { method: 'POST', body: JSON.stringify(Object.assign({ op: 'castSig', side: 'ph', code }, body)) }); const j = await r.json(); if (!j.ok) throw new Error(j.error || 'Couldn’t reach the TV.'); return j; }
  const gathered = p => new Promise(res => { if (p.iceGatheringState === 'complete') return res(); const t = setTimeout(res, 4000); p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') { clearTimeout(t); res(); } }); });
  // what to show: the pool table or the arcade screen when one is open, otherwise the game itself
  function pick() { for (const id of ['plC', 'arcC']) { const c = document.getElementById(id); if (c && c.offsetParent) return c; } return document.getElementById('gl'); }
  function trackOf(c) { try { const s = c.captureStream(30); return s.getVideoTracks()[0] || null; } catch (e) { return null; } }
  function watch() { clearInterval(watchT); watchT = setInterval(() => { if (!pc || !sender) return; const c = pick(); if (c && c !== src) { const t = trackOf(c); if (t) { sender.replaceTrack(t).catch(() => {}); try { vTrack && vTrack.stop(); } catch (e) {} vTrack = t; src = c; } } }, 1000); }
  async function start(c) {
    code = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) { A.toast('The TV code is 6 letters and numbers.'); return; }
    stop(true); try { A.hd && A.hd(true); } catch (e) {} await new Promise(r => setTimeout(r, 120)); src = pick(); vTrack = src && trackOf(src); if (!vTrack) { A.toast('This phone can’t cast the game picture.'); return; }
    pc = new RTCPeerConnection({ iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }] });
    try { vTrack.contentHint = 'motion'; } catch (e) {} const ms = new MediaStream([vTrack]); sender = pc.addTrack(vTrack, ms);
    try { const mus = root.MUSIC && root.MUSIC.castStream && root.MUSIC.castStream(); const at = mus && mus.getAudioTracks()[0]; if (at) pc.addTrack(at, ms); } catch (e) {}
    try { const p = sender.getParameters(); p.encodings = p.encodings && p.encodings.length ? p.encodings : [{}]; p.encodings[0].maxBitrate = 4000000; sender.setParameters(p).catch(() => {}); } catch (e) {}
    pc.onconnectionstatechange = () => { if (!pc) return; paint(); if (pc.connectionState === 'connected') A.toast('📺 You’re on the TV.'); if (pc.connectionState === 'failed') { A.toast('Couldn’t reach the TV. Put your phone and TV on the same Wi-Fi and try again.', 5000); stop(); } };
    try { await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); await call({ data: JSON.stringify({ t: 'offer', sdp: pc.localDescription.sdp }) }); }
    catch (e) { A.toast(esc(e.message), 4000); stop(true); return; }
    paint(); const t0 = Date.now(); const poll = async () => { if (!pc) return; try { const j = await call({}); for (const d of j.msgs || []) { const m = JSON.parse(d); if (m.t === 'answer' && pc.signalingState === 'have-local-offer') await pc.setRemoteDescription({ type: 'answer', sdp: m.sdp }); } } catch (e) {}
      if (pc && pc.connectionState !== 'connected') { if (Date.now() - t0 > 40000) { A.toast('The TV didn’t answer. Check the code and that the TV page is open.', 5000); stop(); return; } pollT = setTimeout(poll, 1200); } }; poll(); watch(); }
  function stop(quiet) { clearTimeout(pollT); clearInterval(watchT); if (pc && code && !quiet) call({ data: JSON.stringify({ t: 'bye' }) }).catch(() => {}); try { pc && pc.close(); } catch (e) {} try { vTrack && vTrack.stop(); } catch (e) {} pc = null; vTrack = null; sender = null; src = null; try { A.hd && A.hd(false); } catch (e) {} paint(); }
  // the little pill that shows you're casting, on every screen
  function paint() { let b = document.getElementById('castPill'); if (!pc) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'castPill'; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:max(6px,env(safe-area-inset-bottom));z-index:99;border:0;border-radius:14px;padding:5px 12px;font:800 12px system-ui;color:#111;background:#ffce3a;box-shadow:0 3px 10px #000'; b.onclick = () => A.dialog('<h3>📺 Casting to your TV</h3><p>Your game is on the TV. Your phone is the controller.</p>', [['Keep casting', 'btn ghost'], ['Stop casting', 'btn red', () => stop()]]); document.body.appendChild(b); }
    b.textContent = pc.connectionState === 'connected' ? '📺 On the TV · tap to stop' : '📺 Connecting to the TV…'; }
  function open() { if (pc) { A.dialog('<h3>📺 Casting to your TV</h3><p>Your game is on the TV right now.</p>', [['Keep casting', 'btn ghost'], ['Stop casting', 'btn red', () => stop()]]); return; }
    A.dialog('<h3>📺 Put the game on your TV</h3><p>On your TV’s web browser (or a laptop hooked to the TV), go to:<br><b style="color:#ffce3a;font-size:17px;word-break:break-all">' + TV_URL + '</b></p><p>Type the 6-letter code it shows:</p><input id="castCode" maxlength="6" autocapitalize="characters" autocomplete="off" style="width:100%;box-sizing:border-box;font:900 28px ui-monospace,monospace;letter-spacing:8px;text-align:center;text-transform:uppercase;padding:10px;border-radius:12px;border:2px solid #ffce3a;background:#111;color:#fff"><p class="sub">Phone and TV on the same Wi-Fi works best. Your phone stays the controller.</p>',
      [['Cancel', 'btn ghost'], ['📺 Cast', 'btn green', () => start((document.getElementById('castCode') || {}).value)]]); setTimeout(() => { const i = document.getElementById('castCode'); if (i) i.focus(); }, 80); }
  root.CAST = { attach(a) { A = a; }, open, stop, on: () => !!pc };
})(window);
