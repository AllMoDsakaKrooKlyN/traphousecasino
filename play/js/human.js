/* Lifelike anime people: a sculpted head with the face painted onto it, hair made of real strands,
   and a shaped body. Everything is made here in code (no picture or model files). */
(function (root) {
  const TAU = Math.PI * 2;

  // ---------- geometry helpers ----------
  function normals(P, I) {
    const N = new Array(P.length).fill(0);
    for (let k = 0; k < I.length; k += 3) {
      const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3;
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const i of [a, b, c]) { N[i] += nx; N[i + 1] += ny; N[i + 2] += nz; }
    }
    // vertices at the same spot (texture seams) share one normal, so there is no visible seam
    const key = i => Math.round(P[i] * 2e4) + ',' + Math.round(P[i + 1] * 2e4) + ',' + Math.round(P[i + 2] * 2e4), sum = {};
    for (let i = 0; i < P.length; i += 3) { const k = key(i), s = sum[k] || (sum[k] = [0, 0, 0]); s[0] += N[i]; s[1] += N[i + 1]; s[2] += N[i + 2]; }
    for (let i = 0; i < P.length; i += 3) { const s = sum[key(i)], l = Math.hypot(s[0], s[1], s[2]) || 1; N[i] = s[0] / l; N[i + 1] = s[1] / l; N[i + 2] = s[2] / l; }
    return N;
  }
  function grid(nu, nv, at, closeU) { // at(i/nu, j/nv) -> {p:[x,y,z], u, v}
    const P = [], U = [], I = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const o = at(i / nu, j / nv); P.push(o.p[0], o.p[1], o.p[2]); U.push(o.u, o.v); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    let N = normals(P, I);
    // make every surface face outward (away from its middle), whatever order the grid was built in
    let cx = 0, cy = 0, cz = 0; const n = P.length / 3; for (let i = 0; i < P.length; i += 3) { cx += P[i]; cy += P[i + 1]; cz += P[i + 2]; } cx /= n; cy /= n; cz /= n;
    let dot = 0; for (let i = 0; i < P.length; i += 3) dot += N[i] * (P[i] - cx) + N[i + 1] * (P[i + 1] - cy) + N[i + 2] * (P[i + 2] - cz);
    if (dot < 0) { for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } N = N.map(v => -v); }
    return { P, U, I, N };
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const gauss = (x, y, sx, sy) => Math.exp(-(x * x) / (sx * sx) - (y * y) / (sy * sy));

  // ---------- the head ----------
  // A point on the head surface for a direction (dx, dy, dz) on the unit sphere. +z is the face, +y is up.
  // Adult anime proportions: oval skull, slim V jaw, small nose and chin, a soft brow.
  function headPoint(dx, dy, dz, girl, grow) {
    grow = grow || 0;
    let x = dx * 0.245, y = dy * 0.285, z = dz * 0.265;
    if (dz < 0) { z *= 1.1; y += 0.012 * (-dz); }                       // fuller back of the skull
    if (dy < 0) {                                                       // round cheeks, then a small soft chin
      const t = -dy, f = dz > 0 ? dz : 0, jaw = smooth(0.45, 1.05, t);
      x *= 1 - (girl ? 0.4 : 0.34) * Math.pow(jaw, 1.1) - 0.05 * smooth(0.1, 0.5, t);
      y *= 1 + (girl ? 0.02 : 0.06) * f;
      z *= 1 - 0.18 * Math.pow(t, 2) * (1 - f) - (girl ? 0.1 : 0.06) * Math.pow(jaw, 2);
      if (dz < 0.2) z = Math.max(z, -0.2 + 0.12 * (1 - t));
    }
    if (dz > 0 && grow === 0) {
      const fx = x, fy = y;
      z += 0.02 * gauss(fx, fy + 0.1, 0.018, 0.06) * dz;               // nose bridge and tip
      z += 0.005 * gauss(fx, fy + 0.18, 0.045, 0.016) * dz;               // lips
      z += 0.012 * gauss(fx, fy + 0.29, 0.05, 0.035) * dz;                // chin
      z -= 0.01 * gauss(Math.abs(fx) - 0.09, fy + 0.03, 0.045, 0.035);   // soft eye sockets
      z += 0.008 * gauss(fx, fy - 0.075, 0.12, 0.04);                     // brow
      x *= 1 + 0.035 * gauss(0, fy + 0.06, 1, 0.05);                      // cheekbones
    }
    const g = 1 + grow; return [x * g, y * g + (grow ? 0.008 : 0), z * g];
  }
  // Where the painted face sits: u follows the angle around the head, v the height (see FACE below).
  const FACE = { a0: -1.05, a1: 1.05, y0: 0.2, y1: -0.37 };
  function headGeo(girl) {
    return grid(64, 48, (u, v) => {
      const th = (u - 0.5) * TAU, ph = Math.PI / 2 - v * Math.PI;  // u=0.5 faces forward
      const dx = Math.cos(ph) * Math.sin(th), dy = Math.sin(ph), dz = Math.cos(ph) * Math.cos(th);
      const p = headPoint(dx, dy, dz, girl);
      if (p[2] < -0.02) return { p, u: p[0] > 0 ? 1.1 : -0.1, v: -0.2 }; // back of the head: plain skin
      const a = Math.atan2(p[0], p[2] + 0.04);
      return { p, u: (a - FACE.a0) / (FACE.a1 - FACE.a0), v: (FACE.y0 - p[1]) / (FACE.y0 - FACE.y1) };
    });
  }
  function earGeo() {
    return grid(12, 10, (u, v) => { const a = u * TAU, r = 1 - 0.25 * v; return { p: [Math.cos(a) * 0.012 * (1 - v * 0.6), (0.5 - v) * 0.09, Math.sin(a) * 0.035 * r + 0.012], u, v }; });
  }

  // ---------- the painted face ----------
  // The face picture is drawn in "head units" (so a feature 0.04 wide on the head is 0.04 wide here)
  // and mapped onto the sculpted head. It is opaque skin color everywhere, with soft makeup-like shading.
  const SZ = 1024;
  function faceCanvas(L, A, blink) {
    const c = document.createElement('canvas'); c.width = c.height = SZ; const x = c.getContext('2d');
    const girl = L.g === 'girl', skin = A.SKIN[L.skin] || A.SKIN[1], iris = A.EYEC[L.eyes] || A.EYEC[0], style = L.eyeStyle || 0;
    const sh = A.shade, mix = A.mix, dark = (L.skin || 0) >= 5;
    // head units -> pixels (x around the face, y down)
    const zf = 0.255, PX = u => (Math.atan2(u, zf + 0.04) - FACE.a0) / (FACE.a1 - FACE.a0) * SZ, PY = y => (FACE.y0 - y) / (FACE.y0 - FACE.y1) * SZ, K = SZ / (FACE.y0 - FACE.y1);
    x.fillStyle = skin; x.fillRect(0, 0, SZ, SZ);
    const rg = (cx, cy, r, col, a) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2); };
    const rgbA = h => { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',A)'; };
    const shadow = rgbA(sh(skin, dark ? 0.72 : 0.82)), warm = rgbA(mix(sh(skin, 0.9), '#d9534f', 0.35));
    // soft sculpting painted in: under the brow, the sides of the nose, under the lip, the jaw line
    for (const s of [-1, 1]) rg(PX(s * 0.09), PY(0.02), 0.05 * K, shadow, 0.25);
    rg(PX(0.012), PY(-0.06), 0.03 * K, shadow, 0.4);
    rg(PX(0), PY(-0.235), 0.035 * K, shadow, 0.35);
    // cheeks: a little color
    if (girl || L.mouth === 2) for (const s of [-1, 1]) { x.save(); x.translate(PX(s * 0.105), PY(-0.1)); x.scale(1.6, 0.7); rg(0, 0, 0.035 * K, 'rgba(255,105,130,A)', 0.2); x.restore(); }
    else for (const s of [-1, 1]) { x.save(); x.translate(PX(s * 0.1), PY(-0.09)); x.scale(1.5, 0.75); rg(0, 0, 0.04 * K, warm, 0.25); x.restore(); }

    // ---- eyes ----
    const ew = (girl ? 0.06 : 0.056) * K, eh = (girl ? (style === 2 ? 0.046 : 0.054) : (style === 1 ? 0.044 : 0.038)) * K, tilt = girl ? 0.08 : 0.05;
    const lash = '#160d10', lineW = (girl ? 0.0058 : 0.0048) * K;
    for (const s of [-1, 1]) {
      const ex = PX(s * 0.09), ey = PY(-0.035);
      x.save(); x.translate(ex, ey); x.scale(s, 1); x.rotate(-tilt); // draw the right eye; mirrored for the left
      // brow: a thin tapered stroke
      const by = -eh - (girl ? 0.03 : 0.024) * K, browC = mix(A.HAIRC[L.hairColor] || '#2a1c18', '#201413', 0.55);
      x.fillStyle = browC; x.beginPath();
      x.moveTo(-ew * 0.95, by + 0.006 * K); x.quadraticCurveTo(-ew * 0.1, by - (girl ? 0.012 : 0.008) * K - (style === 0 && !girl ? -0.004 * K : 0), ew * 1.15, by + (girl ? 0.006 : style === 0 ? 0.012 : 0.004) * K);
      x.quadraticCurveTo(-ew * 0.1, by - (girl ? 0.003 : 0.0) * K + (girl ? 0.0035 : 0.007) * K, -ew * 0.95, by + 0.006 * K + (girl ? 0.006 : 0.009) * K); x.fill();
      if (blink) { // closed: a curved lash line
        x.strokeStyle = lash; x.lineWidth = lineW * 0.9; x.lineCap = 'round'; x.beginPath(); x.moveTo(-ew, 0); x.quadraticCurveTo(0, eh * 0.55, ew * 1.05, -eh * 0.05); x.stroke();
        x.strokeStyle = rgbA(sh(skin, 0.7)).replace('A', 0.6); x.lineWidth = 0.002 * K; x.beginPath(); x.moveTo(-ew * 0.8, -eh * 0.35); x.quadraticCurveTo(0, -eh * 0.05, ew * 0.8, -eh * 0.4); x.stroke();
        x.restore(); continue;
      }
      // eyelid crease
      x.strokeStyle = rgbA(sh(skin, 0.62)).replace('A', 0.7); x.lineWidth = 0.0024 * K; x.lineCap = 'round';
      x.beginPath(); x.moveTo(-ew * 0.75, -eh * 1.12); x.quadraticCurveTo(0, -eh * 1.62, ew * 0.95, -eh * 1.08); x.stroke();
      // the eye shape (almond, a little lifted at the outer corner)
      const shape = () => { x.beginPath(); x.moveTo(-ew, eh * 0.05); x.bezierCurveTo(-ew * 0.7, -eh * 1.15, ew * 0.55, -eh * 1.2, ew * 1.04, -eh * 0.15); x.bezierCurveTo(ew * 0.75, eh * 0.85, -ew * 0.55, eh * 0.95, -ew, eh * 0.05); x.closePath(); };
      shape(); const wg = x.createLinearGradient(0, -eh, 0, eh); wg.addColorStop(0, '#d9d3dc'); wg.addColorStop(0.45, '#fbf9fb'); wg.addColorStop(1, '#f1edf2'); x.fillStyle = wg; x.fill();
      x.save(); shape(); x.clip();
      // iris: dark rim, color, lighter lower half, fine streaks, pupil, and the shine
      const ir = eh * 1.04, irx = ir * 0.8, icx = ew * 0.04, icy = eh * 0.08;
      const ig = x.createRadialGradient(icx, icy + ir * 0.35, ir * 0.1, icx, icy, ir * 1.05);
      ig.addColorStop(0, mix(iris, '#ffffff', 0.5)); ig.addColorStop(0.45, mix(iris, '#ffffff', 0.12)); ig.addColorStop(0.8, iris); ig.addColorStop(1, sh(iris, 0.35));
      x.beginPath(); x.ellipse(icx, icy, irx, ir, 0, 0, TAU); x.fillStyle = ig; x.fill();
      x.strokeStyle = sh(iris, 0.3); x.lineWidth = 0.0022 * K; x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 0.0012 * K; for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; x.beginPath(); x.moveTo(icx + Math.cos(a) * irx * 0.4, icy + Math.sin(a) * ir * 0.4); x.lineTo(icx + Math.cos(a) * irx * 0.88, icy + Math.sin(a) * ir * 0.88); x.stroke(); }
      const tg = x.createLinearGradient(0, icy - ir, 0, icy); tg.addColorStop(0, 'rgba(10,5,15,.75)'); tg.addColorStop(1, 'rgba(10,5,15,0)'); x.fillStyle = tg; x.fillRect(icx - irx, icy - ir, irx * 2, ir);
      x.beginPath(); x.ellipse(icx, icy + ir * 0.05, irx * 0.36, ir * 0.42, 0, 0, TAU); x.fillStyle = '#0b0710'; x.fill();
      // the upper lid's shadow over the eye
      const lg = x.createLinearGradient(0, -eh * 1.1, 0, -eh * 0.3); lg.addColorStop(0, 'rgba(40,20,35,.55)'); lg.addColorStop(1, 'rgba(40,20,35,0)'); x.fillStyle = lg; x.fillRect(-ew * 1.1, -eh * 1.3, ew * 2.3, eh);
      // shine
      x.fillStyle = 'rgba(255,255,255,.96)'; x.beginPath(); x.ellipse(icx - irx * 0.35, icy - ir * 0.38, irx * 0.24, ir * 0.2, -0.5, 0, TAU); x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(icx + irx * 0.38, icy + ir * 0.42, irx * 0.1, 0, TAU); x.fill();
      x.restore();
      // upper lash line: thick, tapered, with a flick at the outer corner
      x.fillStyle = lash; x.beginPath();
      x.moveTo(-ew * 1.02, eh * 0.08); x.bezierCurveTo(-ew * 0.72, -eh * 1.2, ew * 0.55, -eh * 1.28, ew * 1.08, -eh * 0.2);
      x.lineTo(ew * (girl ? 1.32 : 1.14), -eh * (girl ? 0.62 : 0.32)); x.lineTo(ew * 1.0, -eh * 0.02);
      x.bezierCurveTo(ew * 0.5, -eh * 1.02, -ew * 0.65, -eh * 0.98, -ew * 0.96, eh * 0.12); x.closePath(); x.fill();
      if (girl) { x.strokeStyle = lash; x.lineWidth = 0.0026 * K; for (let k = 0; k < 4; k++) { const t = 0.55 + k * 0.13, px = -ew + t * ew * 2.05, py = -eh * (1.05 - 0.6 * Math.pow(t, 3)); x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 0.006 * K, py - 0.008 * K, px + 0.011 * K, py - 0.011 * K); x.stroke(); } }
      // lower lash line: thin and soft
      x.strokeStyle = 'rgba(40,20,25,.55)'; x.lineWidth = 0.0022 * K; x.beginPath(); x.moveTo(-ew * 0.55, eh * 0.75); x.quadraticCurveTo(ew * 0.3, eh * 0.98, ew * 0.92, eh * 0.2); x.stroke();
      // a hint of the tear duct
      x.fillStyle = 'rgba(220,120,130,.5)'; x.beginPath(); x.ellipse(-ew * 0.98, eh * 0.12, 0.004 * K, 0.003 * K, 0, 0, TAU); x.fill();
      x.restore();
    }
    // ---- nose: a soft shadow on one side and a tiny highlight ----
    x.strokeStyle = rgbA(sh(skin, 0.6)).replace('A', 0.55); x.lineWidth = 0.0024 * K; x.lineCap = 'round';
    x.beginPath(); x.moveTo(PX(0.01), PY(-0.085)); x.quadraticCurveTo(PX(0.012), PY(-0.104), PX(0.004), PY(-0.112)); x.stroke();
    x.fillStyle = rgbA(sh(skin, 0.55)).replace('A', 0.55); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(PX(s * 0.008), PY(-0.116), 0.003 * K, 0.0016 * K, s * 0.3, 0, TAU); x.fill(); }
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(PX(0.0), PY(-0.1), 0.003 * K, 0.005 * K, 0, 0, TAU); x.fill();
    // ---- mouth ----
    const my = PY(-0.175), mw = (girl ? 0.03 : 0.033) * K, lipC = girl ? mix(skin, '#d6455d', dark ? 0.35 : 0.5) : mix(skin, '#a8434a', dark ? 0.25 : 0.32);
    // lower lip
    x.save(); x.translate(PX(0), my);
    const lg2 = x.createLinearGradient(0, 0, 0, 0.016 * K); lg2.addColorStop(0, lipC); lg2.addColorStop(1, mix(lipC, skin, 0.6));
    x.fillStyle = lg2; x.beginPath(); x.moveTo(-mw * 0.8, 0.002 * K); x.quadraticCurveTo(0, (girl ? 0.02 : 0.016) * K, mw * 0.8, 0.002 * K); x.quadraticCurveTo(0, 0.006 * K, -mw * 0.8, 0.002 * K); x.fill();
    if (girl) { x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.ellipse(mw * 0.15, 0.008 * K, mw * 0.22, 0.0025 * K, 0, 0, TAU); x.fill(); }
    // upper lip (a darker, thin shape)
    x.fillStyle = mix(lipC, '#3a1218', 0.25); x.beginPath(); x.moveTo(-mw, 0.001 * K);
    x.quadraticCurveTo(-mw * 0.45, -0.007 * K, -mw * 0.1, -0.005 * K); x.lineTo(0, -0.0035 * K); x.lineTo(mw * 0.1, -0.005 * K); x.quadraticCurveTo(mw * 0.45, -0.007 * K, mw, 0.001 * K); x.quadraticCurveTo(0, -0.001 * K, -mw, 0.001 * K); x.fill();
    // the line between the lips, shaped by the expression
    x.strokeStyle = '#4a1820'; x.lineWidth = 0.0026 * K; x.lineCap = 'round'; x.beginPath();
    if (L.mouth === 0) { x.moveTo(-mw, 0.0015 * K); x.quadraticCurveTo(0, 0.0025 * K, mw, 0.0005 * K); }
    else if (L.mouth === 1) { x.moveTo(-mw * 1.05, -0.002 * K); x.quadraticCurveTo(0, 0.006 * K, mw * 1.05, -0.002 * K); }
    else { x.moveTo(-mw * 1.1, -0.003 * K); x.quadraticCurveTo(0, 0.012 * K, mw * 1.1, -0.003 * K); x.stroke(); x.fillStyle = '#5a1c25'; x.beginPath(); x.moveTo(-mw * 0.85, 0.0); x.quadraticCurveTo(0, 0.013 * K, mw * 0.85, 0.0); x.quadraticCurveTo(0, 0.004 * K, -mw * 0.85, 0); x.fill(); x.fillStyle = '#f7f3f2'; x.beginPath(); x.moveTo(-mw * 0.6, 0.0012 * K); x.quadraticCurveTo(0, 0.0055 * K, mw * 0.6, 0.0012 * K); x.lineTo(mw * 0.5, 0.0005 * K); x.quadraticCurveTo(0, 0.002 * K, -mw * 0.5, 0.0005 * K); x.fill(); x.beginPath(); }
    x.stroke();
    // mouth corners
    for (const s of [-1, 1]) { x.fillStyle = 'rgba(70,25,30,.45)'; x.beginPath(); x.arc(s * mw * (L.mouth === 2 ? 1.1 : 1.02), (L.mouth ? -0.0025 : 0.001) * K, 0.0018 * K, 0, TAU); x.fill(); }
    x.restore();
    // chin and philtrum hints
    x.strokeStyle = rgbA(sh(skin, 0.65)).replace('A', 0.3); x.lineWidth = 0.002 * K; x.beginPath(); x.moveTo(PX(-0.012), PY(-0.215)); x.quadraticCurveTo(PX(0), PY(-0.222), PX(0.012), PY(-0.215)); x.stroke();
    // freckles/beauty marks are not added: the face stays clean
    return c;
  }

  // ---------- hair ----------
  // The hair cap: a shell over the skull that stops at a hairline (forehead in front, ears at the sides, nape behind).
  function capGeo(girl, front, side, back) {
    return grid(48, 26, (u, v) => {
      const th = (u - 0.5) * TAU, f = Math.cos(th), lim = f > 0 ? front + (side - front) * (1 - f) : side + (back - side) * (-f);
      const ph = Math.PI / 2 - v * lim;
      const dx = Math.cos(ph) * Math.sin(th), dy = Math.sin(ph), dz = Math.cos(ph) * Math.cos(th);
      return { p: headPoint(dx, dy, dz, girl, 0.07), u, v };
    });
  }
  // A lock of hair that follows the scalp (down the head from phi0 to phi1 along theta th), then hangs `drop` more.
  // It is a flat, tapered ribbon (w wide, d thick) lying on the hair, so locks layer like real anime hair.
  function lockGeo(o, girl) {
    const { th, phi0, phi1, drop, w, d, sway = 0, out = 0.085, flick = 0, lean = 0 } = o, NS = 16, NC = 8;
    const path = [], surf = Math.max(0.01, (phi1 - phi0) * 0.28), r = surf / (surf + drop);
    for (let k = 0; k <= NS; k++) {
      const t = k / NS; let p;
      if (t <= r || drop <= 0) { const q = drop <= 0 ? t : t / r; p = headPoint(...dir(th + sway * t, phi0 + (phi1 - phi0) * q), girl, out); }
      else { const q = (t - r) / (1 - r), e = headPoint(...dir(th + sway * r, phi1), girl, out), nx = Math.sin(th), nz = Math.cos(th);
        p = [e[0] + nx * (flick * q * q + lean * q) + Math.cos(th) * sway * 0.15 * q, e[1] - drop * q, e[2] + nz * (flick * q * q + lean * q) - Math.sin(th) * sway * 0.15 * q];
        p = pushOut(p, girl, out * 0.55); }
      path.push(p);
    }
    const P = [], U = [], I = [];
    for (let k = 0; k <= NS; k++) {
      const t = k / NS, p = path[k], q = path[Math.min(NS, k + 1)], m = path[Math.max(0, k - 1)];
      let T = [q[0] - m[0], q[1] - m[1], q[2] - m[2]]; const tl = Math.hypot(...T) || 1; T = T.map(v => v / tl);
      let N = [p[0], p[1] - 0.02, p[2] + 0.02]; const nd = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = [N[0] - nd * T[0], N[1] - nd * T[1], N[2] - nd * T[2]]; const nl = Math.hypot(...N) || 1; N = N.map(v => v / nl);
      const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
      const taper = Math.pow(Math.max(0, 1 - t), 0.75) * (0.85 + 0.15 * Math.min(1, t * 6)) + 0.015;
      for (let j = 0; j <= NC; j++) { const a = j / NC * TAU, cw = Math.cos(a) * w * taper, cd = Math.sin(a) * d * (0.4 + 0.6 * taper);
        P.push(p[0] + B[0] * cw + N[0] * cd, p[1] + B[1] * cw + N[1] * cd, p[2] + B[2] * cw + N[2] * cd); U.push(j / NC, t); }
    }
    for (let k = 0; k < NS; k++) for (let j = 0; j < NC; j++) { const a = k * (NC + 1) + j, b = a + NC + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    let Nn = normals(P, I);
    // face outward: compare with the direction from the ribbon's own centerline
    let dot = 0; for (let k = 0; k <= NS; k++) for (let j = 0; j <= NC; j++) { const i = (k * (NC + 1) + j) * 3, c = path[k]; dot += Nn[i] * (P[i] - c[0]) + Nn[i + 1] * (P[i + 1] - c[1]) + Nn[i + 2] * (P[i + 2] - c[2]); }
    if (dot < 0) { for (let k = 0; k < I.length; k += 3) { const tt = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = tt; } Nn = Nn.map(v => -v); }
    return { P, U, I, N: Nn };
  }
  // keep a point of hanging hair outside the face and head (hair falls over the brow and cheeks, not into them)
  function pushOut(p, girl, gap) {
    const l = Math.hypot(p[0], p[1], p[2]) || 1, d = [p[0] / l, p[1] / l, p[2] / l];
    const h = headPoint(d[0], d[1], d[2], girl, 0), hl = Math.hypot(h[0], h[1], h[2]) * (1 + gap);
    return l >= hl ? p : [d[0] * hl, d[1] * hl, d[2] * hl];
  }
  const dir = (th, phi) => { const ph = Math.PI / 2 - phi; return [Math.cos(ph) * Math.sin(th), Math.sin(ph), Math.cos(ph) * Math.cos(th)]; };
  // Hair styles as lists of locks. theta: 0 = front, phi: down from the top of the head (front hairline ~0.75, ears ~1.4, nape ~2.0).
  function hairPlan(H, girl) {
    const L = [], j = i => ((i * 37) % 7 - 3) / 3; // a little variety, the same every time
    const bangs = (n, drop, spread, o) => { for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1) - 0.5, th = k * spread + ((o && o.part) || 0);
      L.push(Object.assign({ th, phi0: 0.22, phi1: 0.74 + Math.abs(k) * 0.3, drop: drop * (1 - Math.abs(k) * 0.4) * (1 + j(i) * 0.12), w: 0.075 + 0.015 * (1 - Math.abs(k)), d: 0.014, sway: -k * 0.25 + j(i) * 0.05, out: 0.105 + (i % 2) * 0.012, lean: 0.02 }, o || {}, { th })); } };
    const around = (n, from, to, phi1, drop, w, o) => { for (let i = 0; i < n; i++) { const th = from + (to - from) * (n === 1 ? 0.5 : i / (n - 1));
      L.push(Object.assign({ th, phi0: 0.25, phi1: phi1 + j(i) * 0.04, drop: drop * (1 + j(i) * 0.1), w, d: 0.02, sway: j(i) * 0.06, out: 0.1 + (i % 3) * 0.012, lean: 0.03 }, o || {})); } };
    const sides = (drop, w, o) => { around(4, 0.95, 1.7, 1.25, drop, w, o); around(4, -0.95, -1.7, 1.25, drop, w, o); };
    const back = (n, drop, w, o) => around(n, 1.75, TAU - 1.75, 1.75, drop, w, o);
    switch (H) {
      case 'buzz': break;
      case 'bob': bangs(13, 0.215, 1.9); sides(0.32, 0.065, { lean: 0.06 }); back(12, 0.2, 0.08, { lean: 0.07 }); break;
      case 'long': bangs(13, 0.215, 1.9); sides(0.78, 0.07, { lean: 0.05 }); back(14, 0.75, 0.085, { lean: 0.06 }); break;
      case 'hime': bangs(15, 0.2, 2.1, { sway: 0 }); for (const s of [-1, 1]) L.push({ th: s * 1.25, phi0: 0.2, phi1: 1.15, drop: 0.33, w: 0.08, d: 0.02, out: 0.1 }); back(14, 0.78, 0.085, { lean: 0.06 }); break;
      case 'twin': case 'buns': case 'pony': case 'side': bangs(13, 0.215, 1.9); sides(0.26, 0.055, { lean: 0.05 }); back(10, 0.08, 0.08, { lean: 0.03 }); break;
      case 'short': bangs(11, 0.25, 1.8, { flick: 0.03 }); sides(0.16, 0.06, { flick: 0.03, lean: 0.04 }); back(11, 0.12, 0.085, { flick: 0.05 }); break;
      case 'spiky': bangs(9, 0.2, 1.6, { flick: 0.03 }); sides(0.1, 0.06, { flick: 0.03, lean: 0.05 }); back(11, 0.1, 0.09, { flick: 0.06 });
        for (let i = 0; i < 12; i++) L.push({ th: i / 12 * TAU, phi0: 0.3, phi1: 0.32, drop: 0.12, w: 0.07, d: 0.03, out: 0.13, lean: 0.12, flick: 0.1, sway: 0.2 }); break;
      case 'messy': bangs(11, 0.25, 1.8, { flick: 0.03 }); sides(0.12, 0.06, { flick: 0.03, lean: 0.04 }); back(11, 0.1, 0.085, { flick: 0.05 }); break;
      case 'wolf': bangs(11, 0.26, 1.8, { flick: 0.03 }); sides(0.2, 0.06, { flick: 0.03, lean: 0.04 }); back(12, 0.26, 0.08, { flick: 0.06 }); break;
      case 'curtain': for (const s of [-1, 1]) for (let i = 0; i < 5; i++) L.push({ th: s * (0.08 + i * 0.17), phi0: 0.12, phi1: 0.8 + i * 0.06, drop: 0.2 - i * 0.02, w: 0.055, d: 0.016, sway: s * (0.35 + i * 0.06), out: 0.09 + (i % 2) * 0.01, lean: 0.03 });
        sides(0.13, 0.06, { flick: 0.03, lean: 0.04 }); back(11, 0.1, 0.085, { flick: 0.05 }); break;
      case 'undercut': for (let i = 0; i < 9; i++) { const k = i / 8 - 0.5; L.push({ th: k * 1.4, phi0: 0.05, phi1: 0.7, drop: 0.12, w: 0.06, d: 0.02, sway: 0.5, out: 0.1, flick: 0.05 }); } break;
      case 'slick': case 'tied': for (let i = 0; i < 13; i++) { const k = i / 12 - 0.5; L.push({ th: Math.PI + k * 2.4, phi0: 2.4, phi1: 0.7, drop: 0, w: 0.07, d: 0.018, out: 0.082 }); } break;
      default: bangs(11, 0.2, 1.8); sides(0.15, 0.06); back(11, 0.1, 0.085);
    }
    return L;
  }
  // a point on the hair (theta, phi) and the head's outward direction there
  function scalp(th, phi, girl) { return headPoint(...dir(th, phi), girl, 0.085); }
  // hair color running from the roots to lighter, softly tinted tips, with fine strand lines
  function hairCanvas(col, A) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d');
    const n = parseInt(col.slice(1), 16), lum = ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255;
    const tip = lum < 0.35 ? A.mix(col, '#9aa6c8', 0.28) : A.mix(col, '#c9a4ff', 0.3), root = A.shade(col, lum < 0.35 ? 1 : 0.9);
    const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, root); g.addColorStop(0.45, col); g.addColorStop(1, tip); x.fillStyle = g; x.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 46; i++) { const px = (i * 53) % 128 + (i % 3); x.strokeStyle = i % 2 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.12)'; x.lineWidth = 1 + (i % 3); x.beginPath(); x.moveTo(px, 0); x.lineTo(px + ((i * 7) % 5) - 2, 256); x.stroke(); }
    // the soft shine band near the top of the head
    const s = x.createLinearGradient(0, 30, 0, 90); s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(0.5, 'rgba(255,255,255,.22)'); s.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = s; x.fillRect(0, 30, 128, 60);
    return c;
  }

  // ---------- the body ----------
  // A shaped torso (chest, waist, shoulders, a little bust for girls) with the outfit painted on; front is u = 0.5.
  function torsoGeo(girl) {
    const R = girl
      ? [[0.42, 0.28, 0.17, 0.16], [0.7, 0.24, 0.14, 0.14], [0.95, 0.25, 0.15, 0.14], [1.15, 0.29, 0.2, 0.15], [1.3, 0.31, 0.2, 0.15], [1.46, 0.36, 0.15, 0.14], [1.56, 0.37, 0.12, 0.12], [1.64, 0.27, 0.1, 0.1], [1.7, 0.1, 0.085, 0.085]]
      : [[0.42, 0.3, 0.17, 0.16], [0.7, 0.29, 0.15, 0.15], [0.95, 0.31, 0.17, 0.16], [1.18, 0.35, 0.2, 0.17], [1.36, 0.39, 0.19, 0.16], [1.5, 0.43, 0.15, 0.14], [1.58, 0.42, 0.12, 0.12], [1.66, 0.3, 0.11, 0.11], [1.72, 0.115, 0.095, 0.095]];
    const at = v => { const f = v * (R.length - 1), i = Math.min(R.length - 2, Math.floor(f)), t = f - i, s = t * t * (3 - 2 * t), a = R[i], b = R[i + 1]; return a.map((q, k) => q + (b[k] - q) * s); };
    return grid(40, 32, (u, v) => {
      const [y, rx, rzF, rzB] = at(v), a = (u - 0.5) * TAU, sa = Math.sin(a), ca = Math.cos(a);
      const pe = 2.5, sx = Math.sign(sa) * Math.pow(Math.abs(sa), 2 / pe), sz = Math.sign(ca) * Math.pow(Math.abs(ca), 2 / pe);
      let z = sz * (ca > 0 ? rzF : rzB);
      if (girl && ca > 0) z += 0.045 * gauss(Math.abs(sx * rx) - 0.1, y - 1.2, 0.08, 0.09) * ca; // bust
      return { p: [sx * rx, y, z], u, v: 1 - v };
    });
  }
  function neckGeo() { return grid(20, 6, (u, v) => { const a = u * TAU, r = 0.1 - 0.01 * v; return { p: [Math.sin(a) * r, 1.66 + v * 0.3, Math.cos(a) * r * 0.92 + 0.012 + v * 0.02], u, v }; }); }

  root.HUMAN = { headGeo, headPoint, earGeo, faceCanvas, capGeo, lockGeo, hairPlan, scalp, hairCanvas, torsoGeo, neckGeo, FACE };
})(window);
