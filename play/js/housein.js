/* Going inside your house: the outside shows on the Your stuff side, tap Enter and you're in it, looking down from up high so you see
   three walls and most of the fourth. Decorate from in there. Play a video from your own phone on your TV (it plays on your phone only,
   nothing goes through our server). */
(function (root) {
  'use strict';
  let A = null; const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const H = { on: false, video: null, url: '' };
  const START = 'hs_crack0';
  const myHouse = () => { const S = A.state(), p = root.PLACES && root.PLACES.byId(S.room); return p && p.home ? p : null; };
  // ---------- the outside of the house (drawn, for the Your stuff side) ----------
  function outside(p) {
    const c = document.createElement('canvas'); c.width = 520; c.height = 300; const x = c.getContext('2d'), k = p ? p.home : 'crack', w = c.width, h = c.height;
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, k === 'lord' || k === 'king' ? '#1a2a5a' : '#0b0d1a'); g.addColorStop(1, '#3a2a4a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.7 + ')'; x.fillRect(Math.random() * w, Math.random() * h * 0.4, 1.5, 1.5); }
    x.fillStyle = '#23262b'; x.fillRect(0, h * 0.8, w, h * 0.2);
    const win = (wx, wy, ww, wh, lit, boarded) => { x.fillStyle = boarded ? '#7a5a3a' : lit ? '#ffe08a' : '#2a3a5a'; x.fillRect(wx, wy, ww, wh); if (boarded) { x.fillStyle = '#5a3a1a'; x.fillRect(wx - 4, wy + wh * 0.2, ww + 8, 6); x.fillRect(wx - 4, wy + wh * 0.65, ww + 8, 6); } x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(wx, wy, ww, wh); };
    if (k === 'crack' || k === 'corner') { x.fillStyle = k === 'crack' ? '#5a5048' : '#7a6a52'; x.fillRect(130, 110, 260, 130); x.fillStyle = '#3a2a1a'; x.beginPath(); x.moveTo(110, 115); x.lineTo(260, 50); x.lineTo(410, 115); x.fill(); win(160, 140, 60, 50, 0, k === 'crack'); win(300, 140, 60, 50, k !== 'crack', 0); x.fillStyle = '#2a1a0a'; x.fillRect(235, 170, 50, 70); if (k === 'crack') { x.fillStyle = '#e11d48'; x.font = '900 18px Impact'; x.fillText('CONDEMNED', 210, 105); } }
    else if (k === 'dope' || k === 'supplier') { x.fillStyle = k === 'dope' ? '#8a7a6a' : '#5a5a60'; x.fillRect(110, 70, 300, 170); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) win(130 + i * 70, 85 + r * 50, 40, 32, Math.random() < 0.6, 0); x.fillStyle = '#1a1a1a'; x.fillRect(235, 195, 50, 45); if (k === 'supplier') { x.fillStyle = '#3a3a3a'; x.fillRect(410, 160, 80, 80); x.fillStyle = '#6b7280'; for (let i = 0; i < 6; i++) x.fillRect(415, 165 + i * 12, 70, 4); } }
    else if (k === 'plug') { x.fillStyle = '#e8e4da'; x.fillRect(80, 100, 360, 140); x.fillStyle = '#3a3a3a'; x.beginPath(); x.moveTo(60, 105); x.lineTo(260, 40); x.lineTo(460, 105); x.fill(); for (let i = 0; i < 5; i++) win(100 + i * 70, 130, 45, 45, 1, 0); x.fillStyle = '#4a2a10'; x.fillRect(235, 185, 50, 55); x.fillStyle = '#2a2d33'; x.fillRect(440, 170, 70, 70); }
    else { x.fillStyle = k === 'lord' ? '#f0ece0' : '#e8dcc0'; x.fillRect(40, 80, 440, 160); x.fillRect(180, 40, 160, 60); for (let i = 0; i < 7; i++) { win(60 + i * 60, 110, 36, 50, 1, 0); win(60 + i * 60, 180, 36, 40, 1, 0); } x.fillStyle = '#c9a227'; x.fillRect(40, 76, 440, 6); for (let i = 0; i < 6; i++) x.fillRect(200 + i * 25, 100, 8, 140); x.fillStyle = '#3a2a10'; x.fillRect(240, 190, 40, 50);
      if (k === 'lord') { x.fillStyle = '#0ea5e9'; x.fillRect(0, h * 0.86, w, h * 0.14); } x.fillStyle = '#ffcc33'; x.font = '900 16px Impact'; x.fillText(k === 'lord' ? 'WORLDWIDE' : 'KINGPIN', 225, 62); }
    return c.toDataURL('image/png');
  }
  // the picture on the Your stuff side is a real snapshot of your house (taken while you're in it), so it always matches
  const snapKey = () => { const S = A.state(); return S.room + '|' + JSON.stringify(S.decor || {}); };
  let snapWant = 0;
  function after(R) { if (!H.on || !snapWant || --snapWant > 0) return; try { const c = R.canvas || document.getElementById('gl'), t = document.createElement('canvas'), w = 480, h = Math.round(w * c.height / c.width); t.width = w; t.height = h;
      t.getContext('2d').drawImage(c, 0, 0, w, h); const url = t.toDataURL('image/jpeg', 0.72); if (url.length > 2000) { localStorage.setItem('bw_housePic', JSON.stringify({ k: snapKey(), url })); } } catch (e) {} }
  const snapSoon = () => { snapWant = 40; }; // about a second after the room is built and the camera has settled
  function paintCard() {
    const box = document.getElementById('hHouseCard'); if (!box || !A) return; const p = myHouse();
    let pic = ''; try { const j = JSON.parse(localStorage.getItem('bw_housePic') || 'null'); if (j && j.k === snapKey()) pic = j.url; } catch (e) {}
    box.style.cssText = 'background:rgba(10,6,16,.82);border-radius:14px;padding:6px'; box.innerHTML = '<img src="' + (pic || outside(p)) + '" style="width:100%;height:min(15vh,80px);object-fit:cover;border-radius:10px;display:block;border:2px solid rgba(255,204,51,.6)"><div style="display:flex;gap:6px;align-items:center;margin-top:6px"><div style="flex:1;font:700 12px system-ui;color:#fff;text-shadow:0 1px 2px #000">' + (p ? '🏠 ' + esc(p.name) + (pic ? '' : '<br><span class="hint" style="opacity:.75;font-weight:600">📸 Go inside once to update this picture.</span>') : '🏠 No house yet · the starter spot is on us') + '</div><button class="btn green" id="hEnter" style="padding:8px 14px;font-size:15px;width:auto">🚪 Enter</button></div>';
    document.getElementById('hEnter').onclick = () => { A.sfx('click'); enter(); };
  }
  // ---------- inside ----------
  function enter() { const S = A.state(); if (!myHouse()) { S.room = START; S.own = S.own || {}; S.own['room:' + START] = 1; A.save(); A.toast('🏠 Here go your first spot. Buy a better one under House.', 3500); }
    H.on = true; document.body.classList.add('inHouse'); A.enterHouse(); ui(); snapSoon(); }
  function leave(quiet) { const was = H.on; try { if (was) setTimeout(paintCard, 50); } catch (e) {} H.on = false; document.body.classList.remove('inHouse'); stopVideo(); const u = document.getElementById('hiUI'); if (u) u.remove(); try { const R = A.R(); if (R) { delete R.cam.far; if (H.bg0) { R.bg = H.bg0; H.bg0 = null; } } } catch (e) {} if (was && !quiet) A.goHome(); }
  // the camera circles the house: drag to turn it, pinch (or the + − buttons) to zoom, all the way out to a bird's-eye view
  const ORB = { yaw: 0.42, pitch: 0.72, k: 1 };
  function cam() { const p = myHouse(), R0 = (root.HOUSE3D && p && root.HOUSE3D.size(p.id)) || { w: 15, d: 9, h: 7 }; const back = -(R0.d + 1), c = [R0.w * 0.14, 0.6, (back + 8.2) / 2]; // aim a little right of the room so the whole room sits left of the buttons
    const dist = (Math.max(R0.w * 1.12, R0.d * 1.4) + 15) * ORB.k, cp = Math.cos(ORB.pitch);
    return { pos: [c[0] + Math.sin(ORB.yaw) * cp * dist, c[1] + Math.sin(ORB.pitch) * dist, c[2] + Math.cos(ORB.yaw) * cp * dist], at: c, fov: 52 }; }
  function orbit(el) { const pts = new Map(); let pinch = 0;
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); } });
    el.addEventListener('pointermove', e => { const o = pts.get(e.pointerId); if (!o) return; const dx = e.clientX - o[0], dy = e.clientY - o[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) { ORB.yaw -= dx * 0.007; ORB.pitch = Math.max(0.18, Math.min(1.5, ORB.pitch + dy * 0.005)); }
      else if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; } });
    const up = e => { pts.delete(e.pointerId); pinch = 0; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false }); }
  function zoom(f) { ORB.k = Math.max(0.45, Math.min(3.2, ORB.k * f)); if (ORB.k > 2.2) ORB.pitch = Math.max(ORB.pitch, 0.9 + (ORB.k - 2.2) * 0.5); } // far out tips toward looking straight down
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  function frame() { if (!H.on) return; const R = A.R(); if (R) { R.cam.far = 400; const sk = root.HOUSE3D && root.HOUSE3D.sky(); if (sk) { if (!H.bg0) H.bg0 = R.bg.slice(); R.bg = hex(sk); } } const c = cam(); { const Wl = root.HOUSE3D && root.HOUSE3D.walls(), R2 = A.R(); if (Wl && R2) { const dx = R2.cam.pos[0] - Wl.c[0], dz = R2.cam.pos[2] - Wl.c[2], top = ORB.pitch > 1.25; // the walls between you and the room drop out so you can always see in
      for (const n of Wl.back) n.hidden = !top && dz < -2; for (const n of Wl.right) n.hidden = !top && dx > 2 && Math.abs(dx) > Math.abs(dz) * 0.4; for (const n of Wl.left) n.hidden = !top && dx < -2 && Math.abs(dx) > Math.abs(dz) * 0.4; } }
    A.camTo(c.pos, c.at, c.fov); placeVideo(R); }
  function ui() {
    let u = document.getElementById('hiUI'); if (u) u.remove(); u = document.createElement('div'); u.id = 'hiUI'; u.style.cssText = 'position:fixed;inset:0;z-index:20;pointer-events:none;font-family:system-ui';
    const p = myHouse();
    u.innerHTML = '<div id="hiTouch" style="position:absolute;inset:0;pointer-events:auto;touch-action:none"></div><div style="position:absolute;left:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);display:flex;flex-direction:column;gap:6px;pointer-events:auto"><button class="iconBtn" id="hiZin" aria-label="Zoom in">＋</button><button class="iconBtn" id="hiZout" aria-label="Zoom out">－</button><button class="iconBtn" id="hiTop" aria-label="Bird’s-eye view" style="font-size:16px">🦅</button></div><div style="position:absolute;left:12px;top:max(12px,env(safe-area-inset-top));display:flex;gap:8px;align-items:center;pointer-events:auto"><button class="btn ghost" id="hiOut" style="padding:6px 12px">‹ Outside</button><span style="background:rgba(0,0,0,.6);border-radius:14px;padding:6px 10px;color:#ffe08a;font-weight:800;font-size:13px">🏠 ' + esc(p ? p.name : '') + ' · 👥 fits ' + (p ? p.cap : 4) + '</span></div>' +
      '<div style="position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom) + 12px);display:flex;flex-direction:column;gap:8px;pointer-events:auto;width:min(230px,40vw)"><button class="btn purple" id="hiDeco">🛋️ Decorate</button><button class="btn" id="hiStash" style="background:#3a2a1a">🧳 Stash spot</button><button class="btn blue" id="hiVid">📺 Play a video from my phone</button><button class="btn ghost" id="hiFull" style="display:none">⛶ Full screen</button><button class="btn ghost" id="hiStop" style="display:none">⏹️ Stop the video</button><button class="btn ghost" id="hiHouse">🏠 Change house</button></div>' +
      '<input type="file" id="hiFile" accept="video/*" style="display:none">';
    document.body.appendChild(u);
    document.getElementById('hiOut').onclick = () => leave(); orbit(document.getElementById('hiTouch'));
    document.getElementById('hiZin').onclick = () => zoom(0.8); document.getElementById('hiZout').onclick = () => zoom(1.25); document.getElementById('hiTop').onclick = () => { ORB.k = 2.6; ORB.pitch = 1.45; };
    document.getElementById('hiDeco').onclick = () => { A.sfx('click'); A.openEditor('decor'); };
    { const sb = document.getElementById('hiStash'); if (sb) { sb.style.display = A.state().set.hood === false ? 'none' : ''; sb.onclick = () => { A.sfx('click'); if (root.JAIL) root.JAIL.stashMenu(); }; } }
    document.getElementById('hiHouse').onclick = () => { A.sfx('click'); leave(); setTimeout(() => A.openEditor('house'), 60); };
    const f = document.getElementById('hiFile'); document.getElementById('hiVid').onclick = () => { if (!(root.HOUSE3D && root.HOUSE3D.screen())) { A.toast('Get a TV first (🛋️ Decorate → 📺 TVs).', 3500); return; } f.click(); };
    f.onchange = () => { const file = f.files && f.files[0]; if (file) playVideo(file); f.value = ''; };
    document.getElementById('hiStop').onclick = stopVideo;
    document.getElementById('hiFull').onclick = () => vidFull(true);
  }
  function playVideo(file) { stopVideo(); H.url = URL.createObjectURL(file); const v = document.createElement('video'); v.src = H.url; v.playsInline = true; v.loop = true; v.controls = false; v.setAttribute('playsinline', '');
    v.muted = false; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:-1'; document.body.appendChild(v); H.tex = null; H.vNode = null; H.video = v; v.play().catch(() => {});
    const s = document.getElementById('hiStop'); if (s) s.style.display = ''; const fb = document.getElementById('hiFull'); if (fb) fb.style.display = ''; A.toast('📺 Playing on your TV. It’s just on your phone.', 3000); }
  // full screen: the video fills the phone with its own controls, and a big button gets you back to the room
  function vidFull(on) { const v = H.video; let x = document.getElementById('hiFullX'); if (!on || !v) { if (x) x.remove(); if (v) { v.controls = false; v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0.01;pointer-events:none;z-index:-1'; } return; }
    v.controls = true; v.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;background:#000;object-fit:contain;z-index:95;opacity:1;pointer-events:auto';
    if (!x) { x = document.createElement('button'); x.id = 'hiFullX'; x.className = 'btn'; x.textContent = '✕ Exit full screen'; x.style.cssText = 'position:fixed;z-index:96;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:auto;padding:8px 14px;opacity:.92'; document.body.appendChild(x); x.onclick = () => vidFull(false); } }
  function stopVideo() { if (H.vNode && H.vScene) { H.vScene.kids = H.vScene.kids.filter(k => k !== H.vNode); } H.vNode = null; H.tex = null; if (H.video) { try { H.video.pause(); } catch (e) {} H.video.remove(); H.video = null; } if (H.url) { URL.revokeObjectURL(H.url); H.url = ''; } const s = document.getElementById('hiStop'); if (s) s.style.display = 'none'; const fb = document.getElementById('hiFull'); if (fb) fb.style.display = 'none'; vidFull(false); }
  // the video is painted onto the TV itself, so it stays on the wall and you stand in front of it
  function placeVideo(R) { const v = H.video, S2 = root.HOUSE3D && root.HOUSE3D.screen(); if (!v || !R || !S2 || !A.scene) return; const scene = A.scene(), W3 = A.W3(); if (!scene || !W3) return;
    if (!H.tex) { const c = document.createElement('canvas'); c.width = c.height = 2; H.tex = R.texture(c, { clamp: true }); }
    if (v.readyState >= 2 && v.videoWidth) R.retex(H.tex, v);
    if (!H.vNode || H.vScene !== scene || !scene.kids.includes(H.vNode)) { H.vNode = W3.node(W3.m('hiVid', root.G3.plane(1, 1)), W3.mat([1, 1, 1], { tex: H.tex, unlit: true, twoSide: true }), [S2.c[0], S2.c[1], S2.c[2] + 0.02], [Math.PI / 2, 0, 0], [S2.w, 1, S2.h]); H.vScene = scene; scene.kids.push(H.vNode); } }

  // ---------- the Your stuff side and the closet: the whole house from out front, you standing in front of it in what you've got on,
  //            your car at the curb, your pet next to you. Everything you change shows right here. ----------
  function yardOn() { return !!myHouse(); }
  function yard(W3, scene) { const S = A.state(), p = myHouse(), sz = root.HOUSE3D.size(p.id), xw = sz.w / 2 + 0.15, z1 = 8.35, ax = xw - 3.2, az = z1 + 2.4, out = { ax, az, xw };
    scene.kids = scene.kids.filter(k => k !== W3.table);
    try { const P = W3.buildPlayer(S.look); if (P.parts && P.parts.legs) P.parts.legs.forEach(L => { L[0].rot = [0, 0, 0]; L[1].rot = [0, 0, 0]; }); P.pos = [0, P.standY || 2.62, 0]; const g = W3.group([ax, 0, az], [0, 0.25, 0]); g.kids.push(P); g.kids.push(W3.blob(1.6, 1.6, 0.5)); scene.kids.push(g); out.P = P; out.g = g; } catch (e) {}
    // the front door (on the side of the house, by the street): tap it to go outside
    { const G = root.G3, m = W3.m, T = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.4, shin: 40, outline: 0.008 }, o || {})), dx = xw - 1.4, dz = z1 + 0.12, nd = (mt, p2, sc) => scene.kids.push(W3.node(m('box', G.box(1, 1, 1)), mt, p2, [0, 0, 0], sc));
      nd(T('#e5e7eb'), [dx, 2.3, dz], [2.5, 4.6, 0.14]); nd(T('#4a2e1a', { spec: 0.8 }), [dx, 2.2, dz + 0.05], [2.1, 4.4, 0.12]); for (const py of [1.2, 3.25]) nd(T('#3a2414'), [dx, py, dz + 0.13], [1.6, 1.6, 0.04]); nd(T('#facc15', { spec: 3 }), [dx + 0.75, 2.1, dz + 0.15], [0.16, 0.16, 0.1]); nd(T('#8a8a86'), [dx, 0.1, dz + 0.8], [2.8, 0.2, 1.4]); out.door = [dx, 2.2, dz + 0.5]; }
    out.carX = xw + 6.6; out.carZ = z1 + 4.5; if (root.CARS && S.car) try { const c = root.CARS.build(W3, root.CARS.cfgOf(S.car)); const g = W3.group([xw + 6.6, 0, z1 + 4.5], [0, 0, 0]); g.kids.push(c); scene.kids.push(g); out.car = c; } catch (e) {}
    if (root.PETS && S.pet) try { const cfg = root.PETS.cfgOf(S.pet); if (cfg.p_pet !== 'none') { const pg = root.PETS.build(W3, cfg); pg.pos = [ax - 1.3, 0, az + 0.8]; pg.rot = [0, 0.4, 0]; pg.scl = [1.2, 1.2, 1.2]; scene.kids.push(pg); out.pet = pg; } } catch (e) {}
    H.yard = out; return out; }
  // what you're changing is what the camera goes to: hair and hats to the head, chains to the chest, watches to the hands, shoes to the feet
  const PART = { hair: 'head', hairColor: 'head', hat: 'head', eyes: 'face', eyeStyle: 'face', eyeItem: 'face', eyeSize: 'face', nose: 'face', lips: 'face', mouth: 'face', tats: 'face', face: 'face', glasses: 'face', earrings: 'head', earSide: 'head', pierce: 'face',
    necklace: 'chest', wrist: 'hands', shoes: 'feet', pants: 'legs', outfit: 'body', color: 'body', color2: 'body', g: 'body', skin: 'body' };
  function yardCam(closet, tab) { const y = H.yard; if (!y) return null; if (H.walk && y.g) { const p = y.g.pos; return { pos: [p[0] - 3, 4.6, p[2] + 9.5], at: [p[0] + 1.5, 1.8, p[2] - 1], fov: 50 }; } let hy = 3.9; try { const w = y.P && y.P.parts && y.P.parts.head && y.P.parts.head.world; if (w) hy = w[13]; } catch (e) {}
    if (closet === 'decor') return { pos: [y.xw * 0.1, 8.4, y.az + 14], at: [y.xw + 2.2, 1.4, -1.5], fov: 50 }; // decorating: the same view of your house from out front, room on the left of the menu
    if (!closet) return { pos: [y.ax + 3, 5.6, y.az + 12], at: [y.ax + 5.5, 2.6, y.az - 4], fov: 46 };
    const part = PART[tab] || 'body', ty = { head: hy + 0.15, face: hy, chest: hy - 1.0, hands: hy - 2.2, legs: hy - 2.7, feet: 0.45, body: hy * 0.55 }[part], d = { head: 2.4, face: 1.7, chest: 3.0, hands: 3.2, legs: 4.2, feet: 2.8, body: 7.5 }[part];
    return { pos: [y.ax + d * 0.35, ty + d * 0.12, y.az + d], at: [y.ax + d * 0.42, ty, y.az], fov: 42 }; }
  // ---------- out the door: you walk out to your car, get in, and you're on your block ----------
  function doorBtn(show, q) { let b = document.getElementById('hDoorBtn'); if (!show) { if (b) b.style.display = 'none'; return; } if (!b) { b = document.createElement('button'); b.id = 'hDoorBtn'; b.className = 'btn'; b.innerHTML = '🚪 Go outside'; b.style.cssText = 'position:fixed;z-index:15;transform:translate(-50%,-100%);padding:7px 12px;font:900 13px system-ui;width:auto;background:linear-gradient(#7c4a24,#4a2e1a);color:#fde68a;border:2px solid #facc15;border-radius:14px;box-shadow:0 0 14px rgba(250,204,21,.5)'; b.onclick = () => { A.sfx('click'); walkOut(); }; document.body.appendChild(b); } b.style.display = ''; b.style.left = q[0] + 'px'; b.style.top = q[1] + 'px'; }
  function walkOut() { const y = H.yard; if (!y || !y.g || H.walk) return; if (!A.fast() && !H.testFast) { A.toast('Going outside needs the internet.'); return; } if (!A.tok()) { A.toast('Sign in first to go outside.'); return; }
    doorBtn(false); const d = y.door; y.g.pos = [d[0], 0, d[2] + 0.4]; const to = [y.carX - 0.4, y.carZ - 1.7]; H.walk = { t: 0, from: y.g.pos.slice(), to, dur: Math.max(1.4, Math.hypot(to[0] - y.g.pos[0], to[1] - y.g.pos[2]) / 3.1), done: 0 }; y.g.rot = [0, Math.atan2(to[0] - y.g.pos[0], to[1] - y.g.pos[2]), 0]; }
  function walkStep(dt) { const w = H.walk, y = H.yard; if (!w || !y || !y.g) return; w.t += dt; const k = Math.min(1, w.t / w.dur), P = y.P;
    y.g.pos = [w.from[0] + (w.to[0] - w.from[0]) * k, 0, w.from[2] + (w.to[1] - w.from[2]) * k]; const sw = k < 1 ? Math.sin(w.t * 8.5) * 0.55 : 0;
    if (P && P.parts) { if (P.parts.legs) P.parts.legs.forEach((L, i) => { L[0].rot = [i ? sw : -sw, 0, 0]; if (L[1]) L[1].rot = [Math.max(0, i ? -sw : sw) * 0.9, 0, 0]; }); if (P.parts.arms) P.parts.arms.forEach(x => { x.sh.rot = [(x.s > 0 ? sw : -sw) * 0.8, 0, x.s * 0.12]; if (x.el) x.el.rot = [0, 0, 0]; }); }
    if (k >= 1 && !w.done) { w.done = 1; y.g.rot = [0, Math.PI, 0]; setTimeout(() => { if (y.g) y.g.hidden = true; A.sfx('click'); }, 350); setTimeout(async () => { const f = document.createElement('div'); f.style.cssText = 'position:fixed;inset:0;background:#000;z-index:70;opacity:0;transition:opacity .45s;pointer-events:none'; document.body.appendChild(f); requestAnimationFrame(() => { f.style.opacity = '1'; });
        await new Promise(r => setTimeout(r, 500)); let ok = false; try { ok = root.HOODBLK && (await root.HOODBLK.start()); } catch (e) {} H.walk = null; if (!ok && y.g) { y.g.hidden = false; y.g.pos = [y.ax, 0, y.az]; } setTimeout(() => { f.style.opacity = '0'; setTimeout(() => f.remove(), 500); }, 250); }, 800); } }
  function yardFrame(dt) { const y = H.yard; if (!y) return; walkStep(dt);
    try { const R = A.R(), home = A.yardHome && A.yardHome(); if (y.door && R && home && !H.walk) { const q = R.project([y.door[0], 4.9, y.door[2]]); doorBtn(q && q[0] > 0 && q[0] < innerWidth && q[1] > 0 && q[1] < innerHeight, q); } else doorBtn(false); } catch (e) {} if (y.pet && root.PETS) try { root.PETS.tick(y.pet, dt); } catch (e) {} if (y.car && root.CARS) try { root.CARS.tick(y.car, performance.now() / 1000, dt); } catch (e) {} const R = A.R(); if (R) { R.cam.far = 220; const sk = root.HOUSE3D.sky(); if (sk) { if (!H.bg0) H.bg0 = R.bg.slice(); R.bg = hex(sk); } } }
  function yardOff() { H.yard = null; doorBtn(false); const R = A.R(); if (R && !H.on) { delete R.cam.far; if (H.bg0) { R.bg = H.bg0; H.bg0 = null; } } }
  // ---------- move your stuff: put a finger (or the mouse) on a piece of furniture and drag it where you want it ----------
  const DR = { it: null, id: null, last: null };
  function dragOk() { return H.on || (A && A.decorOpen && A.decorOpen()); }
  function itemAt(x, y) { const R = A.R(), M = root.HOUSE3D && root.HOUSE3D.movable ? root.HOUSE3D.movable() : []; let best = null, bd = 55;
    if (!R) return null; for (const it of M) { const s = R.project([it.c[0] + it.g.pos[0], it.c[1], it.c[2] + it.g.pos[2]]); const d = Math.hypot(s[0] - x, s[1] - y); if (isFinite(d) && d < bd) { bd = d; best = it; } } return best; }
  function relXY(e) { const R = A.R(), c = R && R.canvas, r = c ? c.getBoundingClientRect() : { left: 0, top: 0 }; return [e.clientX - r.left, e.clientY - r.top]; }
  function onDown(e) { if (!dragOk() || DR.it) return; const t = e.target; if (!t || !(t.id === 'gl' || t.id === 'hiTouch' || t.tagName === 'CANVAS')) return;
    const [x, y] = relXY(e), it = itemAt(x, y); if (!it) return; DR.it = it; DR.id = e.pointerId; DR.last = [x, y]; e.stopPropagation(); e.preventDefault(); A.toast && A.toast('✋ Drag it where you want it', 1200); }
  function onMove(e) { const it = DR.it; if (!it || e.pointerId !== DR.id) return; e.stopPropagation(); e.preventDefault(); const R = A.R(), [x, y] = relXY(e), mx = x - DR.last[0], my = y - DR.last[1]; DR.last = [x, y];
    const p = [it.c[0] + it.g.pos[0], 0, it.c[2] + it.g.pos[2]], s0 = R.project(p), sx = R.project([p[0] + 1, 0, p[2]]), sz = R.project([p[0], 0, p[2] + 1]);
    const a = sx[0] - s0[0], b = sz[0] - s0[0], c = sx[1] - s0[1], d = sz[1] - s0[1], det = a * d - b * c; if (Math.abs(det) < 1e-3) return;
    const dx = (d * mx - b * my) / det, dz = (-c * mx + a * my) / det, L = it.lim;
    it.g.pos[0] = Math.max(L[0] - it.c[0], Math.min(L[1] - it.c[0], it.g.pos[0] + dx)); it.g.pos[2] = Math.max(L[2] - it.c[2], Math.min(L[3] - it.c[2], it.g.pos[2] + dz)); }
  function onUp(e) { const it = DR.it; if (!it || e.pointerId !== DR.id) return; DR.it = null; e.stopPropagation(); const S = A.state(); S.decorPos = S.decorPos || {}; S.decorPos[it.k] = [Math.round(it.g.pos[0] * 100) / 100, Math.round(it.g.pos[2] * 100) / 100]; A.save(); snapSoon(); }
  addEventListener('pointerdown', onDown, true); addEventListener('pointermove', onMove, true); addEventListener('pointerup', onUp, true); addEventListener('pointercancel', onUp, true);
  root.HOUSEIN = { _yard: () => H.yard, walkOut, _H: H, attach(a) { A = a; paintCard(); }, paintCard, after, snapSoon, yardOn, yard, yardCam, yardFrame, yardOff, enter, leave, frame, active: () => H.on, cam, hideUI: on => { const u = document.getElementById('hiUI'); if (u) u.style.display = on ? 'none' : ''; } };
})(window);
