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
  // automatic: fit the picture to the banner's shape by itself, keeping the busiest part (faces, logos, words) instead of empty edges
  async function auto(src, ratio, outW, limit) {
    const im = await load(src); ratio = ratio || 5; outW = outW || 1000; limit = limit || 60000;
    let sw = im.width, sh = sw / ratio; if (sh > im.height) { sh = im.height; sw = sh * ratio; }
    const n = 64, sm = document.createElement('canvas'), k = n / Math.max(im.width, im.height); sm.width = Math.max(2, Math.round(im.width * k)); sm.height = Math.max(2, Math.round(im.height * k));
    const g = sm.getContext('2d'); g.drawImage(im, 0, 0, sm.width, sm.height); const D = g.getImageData(0, 0, sm.width, sm.height).data, L = (x, y) => { const i = (y * sm.width + x) * 4; return D[i] * 0.3 + D[i + 1] * 0.59 + D[i + 2] * 0.11; };
    const vert = sh < im.height - 1, len = vert ? sm.height : sm.width, E = new Float32Array(len); // detail in each row (or column)
    for (let y = 1; y < sm.height - 1; y++) for (let x = 1; x < sm.width - 1; x++) { const e = Math.abs(L(x + 1, y) - L(x - 1, y)) + Math.abs(L(x, y + 1) - L(x, y - 1)); E[vert ? y : x] += e; }
    const win = Math.max(1, Math.round((vert ? sh : sw) * k)); let best = 0, bi = Math.round((len - win) / 2);
    for (let i = 0; i + win <= len; i++) { let t = 0; for (let j = i; j < i + win; j++) t += E[j]; const mid = i + win / 2, bias = 1 - 0.25 * Math.abs(mid - len / 2) / (len / 2); t *= bias; if (t > best) { best = t; bi = i; } }
    const sx = vert ? 0 : Math.min(im.width - sw, bi / k), sy = vert ? Math.min(im.height - sh, bi / k) : 0;
    const out = document.createElement('canvas'); out.width = outW; out.height = Math.round(outW / ratio); out.getContext('2d').drawImage(im, sx, sy, sw, sh, 0, 0, out.width, out.height);
    if (typeof src !== 'string') try { URL.revokeObjectURL(im.src); } catch (e) {}
    let q = 0.8, d = out.toDataURL('image/jpeg', q); while (d.length > limit && q > 0.3) { q -= 0.1; d = out.toDataURL('image/jpeg', q); } return d; }
  root.CROP = { open, auto };
})(window);
