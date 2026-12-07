/* The hangout: a trap house living room to chill in (no game). Couches for the people on video (6 seats, about the most
   phones can handle on video at once), and the kitchen for people on voice only or just typing (10 more spots).
   Phones connect straight to each other; the host's phone keeps the room list. */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const VIDEO_SEATS = 6, VOICE_SPOTS = 10, MAX = VIDEO_SEATS + VOICE_SPOTS;
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];
  // where everybody goes: couch seats (video) and kitchen spots (voice / no mic); x, z, facing
  const COUCH = [[-4.16, -3.49, 0.42], [-2.52, -4.23, 0.42], [2.52, -4.23, -0.42], [4.16, -3.49, -0.42], [-6.45, 1.42, 1.45], [6.45, 1.42, -1.45]];
  const KITCHEN = [[-7.2, -6.4, 0.4], [-5.8, -7.0, 0.2], [-8.4, -5.2, 0.6], [7.2, -6.4, -0.4], [5.8, -7.0, -0.2], [8.4, -5.2, -0.6], [-9.0, -2.4, 1.1], [9.0, -2.4, -1.1], [-3.8, -8.0, 0], [3.8, -8.0, 0]];
  const H = { on: false, host: false, code: '', me: null, st: null, srv: null, conn: null, lob: null, media: null, mode: 'none', peers: {}, nodes: [], tiles: {}, pollT: null, chatSeen: 0, msgT: null, mediaSrv: null };
  const rid = n => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
  // ---------- the host keeps the room ----------
  function hostState() { return { code: H.code, host: H.st.host, members: H.st.members.map(m => ({ pid: m.pid, name: m.name, look: m.look, pet: m.pet, mode: m.mode, spot: m.spot, i: m.i })), chat: H.st.chat.slice(-40), max: MAX }; }
  function place(st, m) { const used = new Set(st.members.filter(x => x !== m).map(x => x.spot)); m.spot = -1;
    if (m.mode === 'video') for (let k = 0; k < VIDEO_SEATS; k++) if (!used.has('c' + k)) { m.spot = 'c' + k; break; }
    if (m.spot === -1) for (let k = 0; k < VOICE_SPOTS; k++) if (!used.has('k' + k)) { m.spot = 'k' + k; break; }
    if (m.spot === -1 && m.mode === 'video') { m.mode = 'voice'; } }
  function hostHandle(op, p) {
    const st = H.st, now = Date.now(), m = st.members.find(x => x.pid === p.pid);
    if (op === 'join') { if (!m && st.members.length >= MAX) return { ok: false, error: 'The hangout is full (' + MAX + ').' };
      const x = m || { pid: String(p.pid || '').slice(0, 32), i: st.next++ }; Object.assign(x, { name: String(p.name || 'Player').slice(0, 14), look: String(p.look || '').slice(0, 1500), pet: String(p.pet || '').slice(0, 400), mode: ['video', 'voice', 'none'].includes(p.mode) ? p.mode : 'none', seen: now });
      if (!m) st.members.push(x); place(st, x); push(); return { ok: true, st: hostState(), you: x.i }; }
    if (!m) return { ok: false, error: 'Join first.' }; m.seen = now;
    if (op === 'state') return { ok: true, st: hostState() };
    if (op === 'mode') { m.mode = ['video', 'voice', 'none'].includes(p.mode) ? p.mode : 'none'; place(st, m); push(); return { ok: true, st: hostState() }; }
    if (op === 'chat') { const t = String(p.text || '').replace(/[<>]/g, '').trim().slice(0, 220); if (!t) return { ok: false }; st.chat.push({ n: ++st.cn, i: m.i, name: m.name, text: t, at: now }); st.chat = st.chat.slice(-60); push(); return { ok: true, st: hostState() }; }
    if (op === 'leave') { st.members = st.members.filter(x => x !== m); push(); return { ok: true }; }
    return { ok: false };
  }
  const CONNS = new Set();
  function push() { const s = hostState(); for (const C of CONNS) C.send({ push: { st: s } }); onState(s); lobbyInfo(); }
  function lobbyInfo() { if (!H.host || !root.P2P) return; const info = { ok: true, presence: true, hangout: true, code: H.code, host: H.st.host, count: H.st.members.length, max: MAX, live: H.st.members.length, bots: 0, open: MAX - H.st.members.length, names: H.st.members.slice(0, 8).map(m => m.name), pids: H.st.members.slice(0, 8).map(m => m.pid), at: Date.now() };
    H.lobInfo = info; if (!H.lob) try { H.lob = root.P2P.serve('lobby', C => { setTimeout(() => C.close(), 15000); C.onrequest = op => op === 'info' ? H.lobInfo : { ok: false }; }); } catch (e) {} }
  async function start(mode) {
    if (!root.P2P) { A.toast('Hangouts need the internet.'); return; } if (!(await root.P2P.ready(7000))) { A.toast('Couldn’t get online right now.'); return; }
    leave(true); H.on = true; H.host = true; H.code = rid(6); H.me = null; H.mode = mode;
    H.st = { host: A.name(), members: [], chat: [], next: 0, cn: 0 };
    H.srv = root.P2P.serve('hang:' + H.code, C => { CONNS.add(C); C.onclose = () => CONNS.delete(C); C.onrequest = (op, p) => hostHandle(op, p); });
    const r = hostHandle('join', me(mode)); H.me = r.you; enter(r.st);
    clearInterval(H.reapT); H.reapT = setInterval(() => { const now = Date.now(), before = H.st.members.length; H.st.members = H.st.members.filter(x => x.i === H.me || now - x.seen < 25000); if (H.st.members.length !== before) push(); }, 5000);
    A.toast('🛋️ Your hangout is open. It shows in the 🌍 Lobby, or share the code ' + H.code + '.', 4500);
  }
  const me = mode => ({ pid: A.pid(), name: A.name(), look: A.lookJson(), pet: JSON.stringify(A.petPack()), mode });
  async function join(code, mode) {
    if (!root.P2P) return; leave(true); A.toast('🛋️ Getting you in…', 8000);
    try { const C = await root.P2P.dial('hang:' + code, 15000); const r = await C.call('join', me(mode), 10000); if (!r.ok) { C.close(); A.toast(esc(r.error || 'Couldn’t get in.')); return; }
      H.on = true; H.host = false; H.code = code; H.conn = C; H.me = r.you; H.mode = mode; A.toast('', 1);
      C.onpush = m => { if (m && m.st) onState(m.st); }; C.onclose = () => { if (H.on && !H.host) { A.toast('The hangout ended.', 3000); leave(); } };
      enter(r.st); clearInterval(H.pollT); H.pollT = setInterval(async () => { try { const s = await C.call('state', { pid: A.pid() }, 8000); if (s.ok) onState(s.st); } catch (e) {} }, 5000);
    } catch (e) { A.toast(esc(e.message || 'Couldn’t reach that hangout.')); }
  }
  async function call(op, p) { p = Object.assign({ pid: A.pid() }, p || {}); if (H.host) return hostHandle(op, p); if (!H.conn) return { ok: false }; try { return await H.conn.call(op, p, 8000); } catch (e) { return { ok: false }; } }
  function leave(quiet) {
    if (!H.on) return; const wasHost = H.host; if (!wasHost && H.conn) { try { H.conn.call('leave', { pid: A.pid() }, 2000).catch(() => {}); } catch (e) {} setTimeout(() => { try { H.conn && H.conn.close(); } catch (e) {} }, 300); }
    if (wasHost) { for (const C of CONNS) try { C.close(); } catch (e) {} CONNS.clear(); try { H.srv && H.srv.stop(); } catch (e) {} try { H.lob && H.lob.stop(); } catch (e) {} H.lob = null; }
    clearInterval(H.pollT); clearInterval(H.reapT); stopMedia(); H.on = false; H.host = false; H.conn = null; H.srv = null; H.st = null; H.nodes = [];
    const ui = document.getElementById('hangUI'); if (ui) ui.remove(); for (const k in H.tiles) H.tiles[k].remove(); H.tiles = {};
    if (!quiet) A.goHome();
  }
  // ---------- the room ----------
  function enter(st) { H.st0 = st; A.enterHang(); buildUI(); onState(st); if (H.mode !== 'none') startMedia(H.mode).catch(() => {}); }
  function onState(st) { if (!st) return; const prev = H.st0; H.st0 = st; if (A.inHang()) { if (!prev || JSON.stringify(prev.members.map(m => [m.i, m.spot, m.look, m.mode])) !== JSON.stringify(st.members.map(m => [m.i, m.spot, m.look, m.mode]))) A.rebuild(); paintChat(); mesh(); }
    for (const c of st.chat) if (c.n > H.chatSeen) { H.chatSeen = c.n; if (String(c.text).indexOf('⁣dj.') === 0) { if (root.DJ) try { root.DJ.onMsg(c.i, c.text.slice(4), c.i === H.me, c.name); } catch (e) {} continue; } if (c.i !== H.me && A.inHang()) A.toast(esc(c.name) + ': ' + esc(c.text), 3500); } }
  // the living room, built on the 3D scene the game gives us
  function buildScene(W3, scene) {
    const m = W3.m, G = root.G3, toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.4, outline: 0.012 }, o || {}));
    if (W3.table) scene.kids = scene.kids.filter(k => k !== W3.table);
    const add = (mesh, mat, p, r, s) => scene.kids.push(W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1])), bx = (mat, p, s, r) => add(m('box', G.box(1, 1, 1)), mat, p, r, s), cy = (mat, p, s) => add(m('cylC20', (() => { const g = G.cylinder(1, 1, 1, 20); g.P = g.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return g; })()), mat, p, [0, 0, 0], s);
    const couchM = toon('#4a2a1e', { spec: 0.15 }), couch2 = toon('#2d3a5a', { spec: 0.15 }), wood = toon('#5a3520'), sheet = toon('#c9c2b0', { spec: 0.1 });
    const couch = (x, z, ry, mat, w) => { const g = W3.group([x, 0, z], [0, ry, 0]); const k = g.kids, n = (mt, p, s) => k.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, [0, 0, 0], s));
      n(mat, [0, 0.55, 0], [w, 0.5, 1.6]); n(mat, [0, 1.25, -0.65], [w, 1.0, 0.35]); n(mat, [-w / 2 + 0.2, 0.95, 0], [0.4, 0.5, 1.6]); n(mat, [w / 2 - 0.2, 0.95, 0], [0.4, 0.5, 1.6]); n(sheet, [w * 0.15, 0.82, 0.05], [w * 0.5, 0.06, 1.3]); scene.kids.push(g); };
    couch(-3.4, -4.0, 0.42, couchM, 3.6); couch(3.4, -4.0, -0.42, couch2, 3.6); couch(-6.6, 1.4, 1.45, couchM, 3.0); couch(6.6, 1.4, -1.45, couch2, 3.0);
    // coffee table full of stuff
    bx(wood, [0, 0.6, -0.6], [3.4, 0.12, 1.8]); for (const [x, z] of [[-1.5, -1.4], [1.5, -1.4], [-1.5, 0.2], [1.5, 0.2]]) bx(wood, [x, 0.3, z], [0.12, 0.6, 0.12]);
    cy(toon('#c8102e'), [-0.9, 0.66, -0.5], [0.12, 0.3, 0.12]); cy(toon('#c8102e'), [-0.6, 0.66, -0.8], [0.12, 0.3, 0.12]); cy(toon('#8a4a12', { alpha: 0.85, blend: true }), [0.4, 0.66, -0.4], [0.1, 0.5, 0.1]); bx(toon('#16161a'), [1.0, 0.68, -0.9], [0.5, 0.05, 0.3]); bx(toon('#e5e7eb'), [-0.1, 0.68, -1.1], [0.6, 0.04, 0.4]);
    for (let i = 0; i < 6; i++) bx(toon('#4d7c0f'), [0.2 + (i % 3) * 0.2, 0.67 + Math.floor(i / 3) * 0.02, -0.2 + (i % 2) * 0.1], [0.18, 0.01, 0.09], [0, i, 0]);
    // the big TV on a stand, a game console, a speaker
    { const tv = W3.group([-10.2, 0, -1.0], [0, 1.57, 0]), k = tv.kids, n = (mt, p, s2) => k.push(W3.node(m('box', G.box(1, 1, 1)), mt, p, [0, 0, 0], s2)); // the big TV on the side wall
      n(wood, [0, 0.5, 0], [4.0, 1.0, 0.9]); n(toon('#0b0b10', { spec: 1.6 }), [0, 2.4, -0.1], [4.6, 2.6, 0.16]); n(W3.mat('#1e3a8a', { unlit: true }), [0, 2.4, 0.0], [4.3, 2.3, 0.02]); n(toon('#111', { spec: 1.2 }), [-1.2, 1.08, 0.1], [0.8, 0.16, 0.5]);
      for (const s2 of [-1, 1]) n(toon('#16161a'), [s2 * 2.7, 0.9, 0.1], [0.8, 1.8, 0.7]); scene.kids.push(tv); }
    // the kitchen in the back: counter, fridge, stove, table with a scale and baggies
    bx(toon('#9a8a6a'), [0, 0.6, -9.6], [12, 1.2, 1.2]); bx(toon('#d9d4c6', { spec: 1 }), [0, 1.24, -9.6], [12.2, 0.08, 1.3]); bx(toon('#e5e7eb', { spec: 1.2 }), [-6.8, 1.6, -9.8], [1.4, 3.2, 1.2]); bx(toon('#2a2d33'), [4.8, 0.7, -9.5], [1.4, 1.4, 1.2]);
    bx(toon('#ffcc33'), [2.0, 1.32, -9.6], [0.4, 0.1, 0.3]); for (let i = 0; i < 5; i++) bx(W3.mat('#e8f4ff', { alpha: 0.6, blend: true }), [-1 + i * 0.2, 1.31, -9.5], [0.1, 0.02, 0.12]);
    // rug, a bean bag, a lamp
    cy(toon('#7a1020', { spec: 0.1 }), [0, 0.01, -0.6], [5.2, 0.02, 3.6]); add(m('sph', G.sphere(16)), toon('#c8102e', { spec: 0.4 }), [-1.8, 0.45, 2.6], [0, 0, 0], [0.9, 0.5, 0.9]);
    cy(toon('#2a2d33'), [8.2, 0.02, -1.6], [0.4, 0.04, 0.4]); cy(toon('#2a2d33'), [8.2, 0, -1.6], [0.05, 3.2, 0.05]); add(m('sph', G.sphere(14)), W3.mat('#ffe6a8', { unlit: true }), [8.2, 3.3, -1.6], [0, 0, 0], [0.4, 0.35, 0.4]);
  }
  function spotOf(sp) { if (typeof sp !== 'string') return null; const k = +sp.slice(1); return sp[0] === 'c' ? { pos: COUCH[k], sit: true } : { pos: KITCHEN[k], sit: false }; }
  // put everybody in their spot (the app calls this when it builds the scene)
  function populate(W3, scene) {
    buildScene(W3, scene); H.nodes = []; const st = H.st0; if (!st) return;
    for (const mb of st.members) { const sp = spotOf(mb.spot); if (!sp) continue; let look = null; try { look = JSON.parse(mb.look); } catch (e) {}
      const seat = W3.group([sp.pos[0], sp.sit ? 0.15 : 0, sp.pos[1]], [0, sp.pos[2], 0]); const P = W3.buildPlayer(look || null); seat.kids.push(P);
      if (!sp.sit && P.parts && P.parts.legs) { P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0.35]; }
      scene.kids.push(seat); H.nodes.push({ i: mb.i, P, seat });
      if (root.PETS && mb.pet) { try { const cfg = root.PETS.unpack(JSON.parse(mb.pet)); if (cfg.p_pet !== 'none') { const g = root.PETS.build(W3, cfg); g.pos = [sp.pos[0] + 0.9, 0, sp.pos[1] + 0.9]; g.rot = [0, sp.pos[2], 0]; g.scl = [1.3, 1.3, 1.3]; scene.kids.push(g); H.nodes.push({ pet: g }); } } catch (e) {} } }
  }
  function frame(dt, R) { for (const n of H.nodes) if (n.pet && root.PETS) root.PETS.tick(n.pet, dt); placeTiles(R); }
  // ---------- the screen: chat, buttons ----------
  function buildUI() {
    let ui = document.getElementById('hangUI'); if (ui) ui.remove(); ui = document.createElement('div'); ui.id = 'hangUI';
    ui.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui';
    ui.innerHTML = '<div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:6px;pointer-events:auto"><button class="btn ghost" id="hgLeave" style="padding:6px 12px">‹ Leave</button><span id="hgInfo" style="background:rgba(0,0,0,.55);border-radius:14px;padding:6px 10px;color:#ffe08a;font-weight:800;font-size:13px"></span></div>' +
      '<div style="position:absolute;right:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:6px;pointer-events:auto"><button class="iconBtn" id="hgVid" aria-label="Video">📹</button><button class="iconBtn" id="hgMic" aria-label="Voice">🎙️</button><button class="iconBtn" id="hgOff" aria-label="No mic">🔇</button><button class="iconBtn" id="hgStereo" aria-label="Car stereo">🔊</button><button class="iconBtn" id="hgCode" aria-label="Invite">📤</button></div>' +
      '<div id="hgChat" style="position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 58px);width:min(360px,46vw);max-height:30vh;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:3px;font-size:13px;color:#fff;text-shadow:0 1px 2px #000"></div>' +
      '<form id="hgForm" style="position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);display:flex;gap:6px;pointer-events:auto;width:min(380px,60vw)"><input id="hgText" maxlength="200" placeholder="Say something…" style="flex:1;font:inherit;padding:8px 12px;border-radius:18px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.55);color:#fff"><button class="btn green" style="padding:6px 14px">Send</button></form>';
    document.body.appendChild(ui);
    document.getElementById('hgLeave').onclick = () => leave();
    document.getElementById('hgVid').onclick = () => setMode('video'); document.getElementById('hgMic').onclick = () => setMode('voice'); document.getElementById('hgOff').onclick = () => setMode('none');
    document.getElementById('hgStereo').onclick = () => root.DJ && root.DJ.menu();
    document.getElementById('hgCode').onclick = () => A.dialog('<h3>🛋️ Invite to the hangout</h3><p>Code: <b style="font-size:24px;letter-spacing:3px;user-select:all">' + H.code + '</b></p><p class="sub">Friends find it in the 🌍 Lobby too.</p>');
    document.getElementById('hgForm').onsubmit = async e => { e.preventDefault(); const i = document.getElementById('hgText'), t = i.value.trim(); if (!t) return; i.value = ''; const r = await call('chat', { text: t }); if (r.st) onState(r.st); };
    paintChat();
  }
  function paintChat() { const c = document.getElementById('hgChat'), inf = document.getElementById('hgInfo'), st = H.st0; if (!st) return;
    if (inf) { const v = st.members.filter(m => m.mode === 'video').length, a = st.members.filter(m => m.mode === 'voice').length; inf.textContent = '🛋️ ' + esc(st.host) + '’s hangout · ' + st.members.length + '/' + MAX + ' · 📹 ' + v + '/' + VIDEO_SEATS + ' · 🎙️ ' + a; }
    if (c) c.innerHTML = st.chat.filter(x => String(x.text).indexOf('⁣') !== 0).slice(-8).map(x => '<div><b style="color:#ffe08a">' + esc(x.name) + ':</b> ' + esc(x.text) + '</div>').join(''); }
  async function setMode(mode) { if (mode === H.mode) return; H.mode = mode; const r = await call('mode', { mode }); if (r.st) onState(r.st); stopMedia(); if (mode !== 'none') { try { await startMedia(mode); } catch (e) { A.toast('Allow the ' + (mode === 'video' ? 'camera and mic' : 'mic') + ' for the game first.'); H.mode = 'none'; call('mode', { mode: 'none' }); } } else A.toast('🔇 No mic. You can still type.'); }
  // ---------- voice & video: every phone connects straight to every other phone with a mic or camera on ----------
  async function startMedia(mode) {
    H.local = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: mode === 'video' ? { facingMode: 'user', width: { ideal: 240 }, height: { ideal: 180 }, frameRate: { ideal: 15 } } : false });
    H.mediaSrv = root.P2P.serve('hv:' + H.code + ':' + A.pid(), C => { C.onrequest = async (op, p) => { if (op !== 'offer') return { ok: false }; const pc = C.pc; H.peers[p.pid] = { C, pc }; pc.ontrack = ev => gotStream(p.i, ev.streams[0] || new MediaStream([ev.track]));
      await pc.setRemoteDescription({ type: 'offer', sdp: p.sdp }); for (const t of (H.local ? H.local.getTracks() : [])) { const tr = pc.getTransceivers().find(x => x.receiver.track && x.receiver.track.kind === t.kind && !x.sender.track); if (tr) { tr.direction = 'sendrecv'; await tr.sender.replaceTrack(t); } }
      await pc.setLocalDescription(await pc.createAnswer()); return { ok: true, sdp: pc.localDescription.sdp }; }; C.onclose = () => { for (const k in H.peers) if (H.peers[k].C === C) delete H.peers[k]; }; });
    gotStream(H.me, H.local, true); mesh(); clearInterval(H.meshT); H.meshT = setInterval(() => { if (H.local) mesh(); else clearInterval(H.meshT); }, 8000);
  }
  function stopMedia() { for (const k in H.peers) try { H.peers[k].C.close(); } catch (e) {} H.peers = {}; try { H.mediaSrv && H.mediaSrv.stop(); } catch (e) {} H.mediaSrv = null; if (H.local) { H.local.getTracks().forEach(t => t.stop()); H.local = null; } for (const k in H.tiles) H.tiles[k].remove(); H.tiles = {}; }
  async function mesh() {
    if (!H.local || !H.st0) return;
    for (const mb of H.st0.members) { if (mb.i === H.me || mb.mode === 'none' || H.peers[mb.pid] || !(A.pid() < mb.pid)) continue; // the lower id calls the higher one
      H.peers[mb.pid] = { dialing: 1 };
      (async () => { try { const C = await root.P2P.dial('hv:' + H.code + ':' + mb.pid, 15000), pc = C.pc; H.peers[mb.pid] = { C, pc };
        pc.ontrack = ev => gotStream(mb.i, ev.streams[0] || new MediaStream([ev.track])); for (const t of H.local.getTracks()) pc.addTrack(t, H.local); if (!H.local.getVideoTracks().length) pc.addTransceiver('video', { direction: 'recvonly' });
        await pc.setLocalDescription(await pc.createOffer()); const r = await C.call('offer', { pid: A.pid(), i: H.me, sdp: pc.localDescription.sdp }, 15000); if (r.ok) await pc.setRemoteDescription({ type: 'answer', sdp: r.sdp }); C.onclose = () => { delete H.peers[mb.pid]; };
      } catch (e) { delete H.peers[mb.pid]; } })(); }
  }
  function gotStream(i, stream, mine) {
    let t = H.tiles[i]; if (!t) { t = document.createElement('div'); t.style.cssText = 'position:fixed;z-index:19;width:84px;height:64px;border-radius:12px;overflow:hidden;border:2px solid rgba(255,255,255,.5);background:#000;pointer-events:auto;cursor:pointer;transform:translate(-50%,-100%)'; const v = document.createElement('video'); t.onclick = () => root.VIDFULL && root.VIDFULL(v); v.autoplay = true; v.playsInline = true; v.muted = !!mine; v.style.cssText = 'width:100%;height:100%;object-fit:cover' + (mine ? ';transform:scaleX(-1)' : ''); t.appendChild(v); t.v = v; document.body.appendChild(t); H.tiles[i] = t; }
    if (t.v.srcObject !== stream) { t.v.srcObject = stream; t.v.play().catch(() => {}); } t.style.display = stream.getVideoTracks().length ? '' : 'none';
    if (!stream.getVideoTracks().length && !mine) { const a = t.a || (t.a = new Audio()); a.srcObject = stream; a.play().catch(() => {}); }
  }
  function placeTiles(R) { for (const n of H.nodes) { if (n.i === undefined) continue; const t = H.tiles[n.i]; if (!t || !n.P || !n.P.parts || !n.P.parts.head || !n.P.parts.head.world) continue; const w = n.P.parts.head.world, q = R.project([w[12], w[13] + 0.6, w[14]]); t.style.left = q[0] + 'px'; t.style.top = q[1] + 'px'; } }
  // the car stereo plays for the whole hangout through the room chat
  const djSend = txt => call('chat', { text: '⁣' + txt }).then(r => r.st && onState(r.st));
  function menu() {
    A.dialog('<h3>🛋️ The hangout</h3><p>A trap house living room to chill in, no game. ' + VIDEO_SEATS + ' seats on the couches for people on video, and room in the kitchen for ' + VOICE_SPOTS + ' more on voice (or just typing).</p><input id="hgJoin" maxlength="6" placeholder="Got a code? ABC123" style="font:inherit;font-size:20px;letter-spacing:3px;text-transform:uppercase;text-align:center;padding:8px;border-radius:12px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:#fff;width:100%;box-sizing:border-box">',
      [['📹 Start one (video)', 'btn green', () => start('video')], ['🎙️ Start one (voice)', 'btn', () => start('voice')], ['Join with the code', 'btn blue', () => { const c = (document.getElementById('hgJoin') || {}).value || ''; if (/^[A-Z0-9]{6}$/i.test(c.trim())) join(c.trim().toUpperCase(), 'voice'); else A.toast('Type the 6-letter code.'); }], ['Close', 'btn ghost']]);
  }
  root.HANG = { _test(st, me2) { H.on = true; H.host = true; H.code = 'TEST01'; H.me = me2; H.mode = 'none'; enter(st); }, attach(a) { A = a; }, menu, start, join, leave, populate, frame, active: () => H.on, isHost: () => !!H.host, count: () => (H.st && H.st.members ? H.st.members.length : 1), code: () => H.code, seat: () => H.me, send: djSend, VIDEO_SEATS, VOICE_SPOTS };
})(window);
