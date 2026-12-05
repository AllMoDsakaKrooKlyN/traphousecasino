/* Crop a picture to a banner: drag it around inside a banner-shaped frame and zoom with the slider (or pinch).
   CROP.open(src, ratio, outW, limit) → Promise of a JPEG data URL of exactly that part, or null if they backed out. */
(function (root) {
  'use strict';
  function load(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('That picture won’t open.')); im.src = typeof src === 'string' ? src : URL.createObjectURL(src); }); }
  async function open(src, ratio, outW, limit) {
    const im = await load(src); ratio = ratio || 5; outW = outW || 1000; limit = limit || 60000;
    return new Promise(done => {
      const o = document.createElement('div'); o.id = 'cropUI';
      o.style.cssText = 'position:fixed;inset:0;z-index:200;background:rgba(0,0,0,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-family:system-ui;color:#fff;touch-action:none;padding:10px;box-sizing:border-box';
      o.innerHTML = '<div style="font:900 18px system-ui;color:#ffcc33">✂️ Fit your picture to the banner</div><div style="font-size:13px;opacity:.85">Drag the picture to move it. Use the slider or pinch to zoom.</div>' +
        '<div id="crFrame" style="position:relative;overflow:hidden;border:3px solid #ffcc33;border-radius:12px;box-shadow:0 0 0 2000px rgba(0,0,0,.35);background:#111;cursor:grab"><canvas id="crCv" style="display:block;width:100%;height:100%"></canvas></div>' +
        '<input id="crZoom" type="range" min="1" max="4" step="0.01" value="1" style="width:min(420px,70vw)">' +
        '<div style="display:flex;gap:10px"><button class="btn ghost" id="crNo" style="width:auto;padding:9px 18px">Cancel</button><button class="btn green" id="crOk" style="width:auto;padding:9px 22px">✅ Use this</button></div>';
      document.body.appendChild(o);
      const fr = o.querySelector('#crFrame'), cv = o.querySelector('#crCv'), zs = o.querySelector('#crZoom');
      const fw = Math.min(innerWidth - 40, 760, (innerHeight - 170) * ratio), fh = fw / ratio; fr.style.width = fw + 'px'; fr.style.height = fh + 'px';
      const dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(fw * dpr); cv.height = Math.round(fh * dpr); const x = cv.getContext('2d');
      const base = Math.max(fw / im.width, fh / im.height); let z = 1, cx = im.width / 2, cy = im.height / 2; // the picture point at the frame's center
      const clamp = () => { const s = base * z, hw = fw / 2 / s, hh = fh / 2 / s; cx = Math.max(hw, Math.min(im.width - hw, cx)); cy = Math.max(hh, Math.min(im.height - hh, cy)); };
      const draw = () => { clamp(); const s = base * z; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#111'; x.fillRect(0, 0, fw, fh); x.drawImage(im, fw / 2 - cx * s, fh / 2 - cy * s, im.width * s, im.height * s); };
      draw();
      const pts = new Map(); let pinch0 = 0, z0 = 1;
      fr.onpointerdown = e => { fr.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = z; } };
      fr.onpointermove = e => { if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId), dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch0) { z = Math.max(1, Math.min(4, z0 * d / pinch0)); zs.value = z; } }
        else { const s = base * z; cx -= dx / s; cy -= dy / s; } draw(); };
      fr.onpointerup = fr.onpointercancel = e => { pts.delete(e.pointerId); pinch0 = 0; };
      fr.onwheel = e => { e.preventDefault(); z = Math.max(1, Math.min(4, z * (e.deltaY < 0 ? 1.08 : 0.93))); zs.value = z; draw(); };
      zs.oninput = () => { z = +zs.value; draw(); };
      const end = v => { o.remove(); if (typeof src !== 'string') try { URL.revokeObjectURL(im.src); } catch (e) {} done(v); };
      o.querySelector('#crNo').onclick = () => end(null);
      o.querySelector('#crOk').onclick = () => { clamp(); const s = base * z, sw = fw / s, sh = fh / s, out = document.createElement('canvas'), ow = outW;
        out.width = Math.max(ratio * 20, ow); out.height = Math.round(out.width / ratio); out.getContext('2d').drawImage(im, cx - sw / 2, cy - sh / 2, sw, sh, 0, 0, out.width, out.height);
        let q = 0.8, d = out.toDataURL('image/jpeg', q); while (d.length > limit && q > 0.3) { q -= 0.1; d = out.toDataURL('image/jpeg', q); } end(d); };
    });
  }
  root.CROP = { open };
})(window);
