/* Hydraulic switches & the underglow switch (Suspicious Bag mods from the Garage's Mods tab).
   At an outside table where your car is parked, a 🕹️ button shows up. Drag your finger on the pad and your car leans the
   same way (front, back, side to side), tap Hop to bounce it, and tap a color to change your underglow. Everybody at the
   table sees your car move. */
(function (root) {
  'use strict';
  let A = null, open = false, sent = 0, last = '', glowI = 0;
  const $ = id => document.getElementById(id);
  const myCar = () => root.HOOD && HOOD.carOf ? HOOD.carOf(0) : null;
  const mods = g => (g && g.anim) || {};
  function paint() {
    const g = myCar(), m = mods(g), show = A && A.inGame() && g && (m.sw || m.gsw);
    let b = $('swBtn');
    if (!show) { if (b) b.remove(); const p = $('swPad'); if (p) p.remove(); open = false; return; }
    if (!b) { b = document.createElement('button'); b.id = 'swBtn'; b.className = 'btn'; b.textContent = m.sw ? '🕹️' : '🌈'; b.style.cssText = 'position:fixed;left:14px;bottom:calc(env(safe-area-inset-bottom) + 214px);z-index:41;width:48px;height:48px;padding:0;font-size:24px;border-radius:50%;background:rgba(8,20,30,.92);border:2px solid #2bd6ff;box-shadow:0 0 12px rgba(43,214,255,.5)'; b.onclick = () => { A.sfx('click'); if ($('swPad')) close(); else pad(); }; document.body.appendChild(b); }
  }
  function close() { const p = $('swPad'); if (p) p.remove(); open = false; const g = myCar(); if (g) { g.ctl = { pitch: 0, roll: 0, hop: 0 }; push(true); } }
  function pad() {
    const g = myCar(), m = mods(g); if (!g) return; open = true; g.ctl = g.ctl || { pitch: 0, roll: 0, hop: 0 };
    const p = document.createElement('div'); p.id = 'swPad';
    p.style.cssText = 'position:fixed;left:70px;bottom:calc(env(safe-area-inset-bottom) + 120px);z-index:44;background:rgba(8,14,22,.94);border:1px solid #2bd6ff;border-radius:16px;padding:10px;color:#fff;font:700 12px system-ui;display:flex;gap:10px;align-items:center;touch-action:none;box-shadow:0 10px 30px rgba(0,0,0,.6)';
    const cols = (root.CARS && CARS.GLOW_COLS) || ['#2bd6ff'];
    p.innerHTML = (m.sw ? '<div id="swStick" style="position:relative;width:132px;height:132px;border-radius:50%;background:radial-gradient(circle,#1b2a38,#0b1219);border:2px solid #2bd6ff55;touch-action:none"><div style="position:absolute;left:50%;top:6px;transform:translateX(-50%);opacity:.6">FRONT</div><div style="position:absolute;left:50%;bottom:6px;transform:translateX(-50%);opacity:.6">BACK</div><div id="swKnob" style="position:absolute;left:46px;top:46px;width:40px;height:40px;border-radius:50%;background:#2bd6ff;box-shadow:0 0 14px #2bd6ff"></div></div>' : '') +
      '<div style="display:flex;flex-direction:column;gap:6px">' + (m.sw ? '<button class="btn green" id="swHop" style="padding:8px 14px">⬆️ Hop</button>' + (m.sw === 2 ? '<button class="btn" id="sw3" style="padding:6px 10px">3 wheel</button>' : '') : '') +
      (m.gsw ? '<div style="display:grid;grid-template-columns:repeat(4,22px);gap:5px">' + cols.map((c, i) => '<button data-gc="' + i + '" style="width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:' + c + ';padding:0"></button>').join('') + '</div>' : '') +
      '<button class="btn ghost" id="swX" style="padding:4px 10px">✕</button></div>';
    document.body.appendChild(p);
    $('swX').onclick = () => { A.sfx('click'); close(); };
    if ($('swHop')) $('swHop').onclick = () => { g.ctl.hop = m.sw === 2 ? 1.3 : 1; push(true); };
    if ($('sw3')) $('sw3').onclick = () => { g.ctl.pitch = 0.2; g.ctl.roll = g.ctl.roll > 0.5 ? 0 : 1; push(true); };
    p.querySelectorAll('[data-gc]').forEach(b => b.onclick = () => { glowI = +b.dataset.gc; setGlow(g, glowI); push(true); });
    const st = $('swStick'); if (!st) return;
    const knob = $('swKnob'), move = e => { const r = st.getBoundingClientRect(), t = e.touches ? e.touches[0] : e, x = Math.max(-1, Math.min(1, (t.clientX - r.left - r.width / 2) / (r.width / 2 - 20))), y = Math.max(-1, Math.min(1, (t.clientY - r.top - r.height / 2) / (r.height / 2 - 20)));
      knob.style.left = (46 + x * 44) + 'px'; knob.style.top = (46 + y * 44) + 'px'; g.ctl.roll = x; g.ctl.pitch = -y; push(false); };
    const up = () => { knob.style.left = '46px'; knob.style.top = '46px'; g.ctl.roll = 0; g.ctl.pitch = 0; push(true); };
    st.addEventListener('pointerdown', e => { st.setPointerCapture(e.pointerId); move(e); }); st.addEventListener('pointermove', e => { if (e.buttons || e.pressure) move(e); });
    st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  }
  function setGlow(g, i) { const a = mods(g), cols = (root.CARS && CARS.GLOW_COLS) || []; if (a.glow && cols[i]) { const h = cols[i]; a.glow.mat.color = [1, 3, 5].map(k => parseInt(h.substr(k, 2), 16) / 255); } }
  // everybody else at the table sees your car move (a few updates a second at most)
  function push(force) {
    const g = myCar(); if (!g || !A.online()) return; const c = g.ctl || {}, msg = [c.pitch || 0, c.roll || 0, c.hop || 0].map(v => Math.round(v * 10) / 10).join(',') + ',' + glowI;
    if (!force && (msg === last || Date.now() - sent < 650)) return; if (msg === last && !force) return; last = msg; sent = Date.now(); A.send('sw.' + msg);
  }
  function onMsg(seatLocal, body) { const g = root.HOOD && HOOD.carOf ? HOOD.carOf(seatLocal) : null; if (!g || seatLocal === 0) return; const [p, r, h, gi] = String(body).split(',').map(Number); g.ctl = { pitch: p || 0, roll: r || 0, hop: h || 0 }; if (!isNaN(gi)) setGlow(g, gi); }
  setInterval(() => { try { paint(); if (open) push(false); } catch (e) {} }, 400);
  root.SWITCHES = { attach(a) { A = a; }, onMsg };
})(window);
