/* The players: built on the "Maya" anime character (Dai Yong Xiang, 3D Anime Character Store, CC BY 4.0;
   body texture © 2020 NicorinSHOP). Every player gets their own hair, eye and skin colors, a boy or girl
   build, and their outfit painted on. The skeleton is posed in code: sitting, holding cards, looking around. */
(function (root) {
  const TAU = Math.PI * 2;
  const st = { ready: false, waits: [], data: null, imgs: {}, meshes: {}, tex: {} };
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };

  function load() {
    if (st.loading) return; st.loading = true;
    const D = root.MAYA_DATA; if (!D) return;
    const raw = atob(D.bin), u8 = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) u8[i] = raw.charCodeAt(i);
    st.json = D.json; st.buf = u8.buffer;
    const names = Object.keys(D.tex); let left = names.length;
    for (const n of names) { const im = new Image(); im.onload = im.onerror = () => { if (--left === 0) { st.ready = true; st.waits.splice(0).forEach(f => f()); } }; im.src = D.tex[n]; st.imgs[n] = im; }
  }
  function whenReady(f) { if (st.ready) f(); else { st.waits.push(f); load(); } }

  // ---------- the meshes (shared by everyone; boys get a slightly different body) ----------
  function arr(T, off, n) { return new T(st.buf.slice(off, off + n * T.BYTES_PER_ELEMENT)); }
  function groupData(g, boy) {
    const d = { P: arr(Float32Array, g.P, g.nv * 3), N: arr(Float32Array, g.N, g.nv * 3), U: arr(Float32Array, g.U, g.nv * 2), J: arr(Float32Array, g.J, g.nv * 4), W: arr(Float32Array, g.W, g.nv * 4), I: arr(Uint16Array, g.I, g.ni) };
    for (const k of ['M1', 'M2', 'M3']) if (g[k] !== undefined) d[k] = arr(Float32Array, g[k], g.nv * 3);
    if (boy && g.mesh === 'Body') {
      const P = d.P, O = P.slice(), band = (v, a, b, c, e) => v <= a || v >= e ? 0 : v < b ? (v - a) / (b - a) : v > c ? (e - v) / (e - c) : 1;
      for (let i = 0; i < g.nv; i++) {
        let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; const ax = Math.abs(x), sx = x < 0 ? -1 : 1;
        // a man's build: straight waist, flat chest, slim hips, thicker arms, neck and calves (the girl body stays as it was)
        // a man's chest: the front of the torso is rebuilt as one smooth rounded shape, so there is no bust and no fold at the sides
        if (y > 0.8 && y < 1.0 && z > 0.02 && !(y > 0.93 && ax > 0.105) && ax < 0.13) {
          const t = Math.min(1, Math.max(0, (y - 0.84) / 0.12)), A2 = 0.074 + 0.026 * Math.sqrt(t), B2 = 0.068 - 0.01 * t * t, u = x / A2, v = (z - 0.02) / B2, r = Math.hypot(u, v) || 1;
          const f = band(y, 0.8, 0.845, 0.95, 1.0) * (ax > 0.1 ? Math.max(0, (0.13 - ax) / 0.03) : 1);
          x += (A2 * u / r - x) * f; z += (0.02 + B2 * v / r - z) * f; }
        if (ax < 0.13 && y > 0.5 && y < 0.98) {
          const w = band(y, 0.66, 0.74, 0.80, 0.88); x *= 1 + 0.14 * w; if (z < 0.02) z = 0.02 + (z - 0.02) * (1 + 0.12 * w);        // no pinched waist
          const c = band(y, 0.86, 0.92, 0.96, 0.99); x *= 1 + 0.12 * c; if (z < 0.02) z = 0.02 + (z - 0.02) * (1 + 0.1 * c);                                                   // wider chest
          const h = band(y, 0.52, 0.60, 0.68, 0.76); x *= 1 - 0.1 * h; if (z < -0.03) z = -0.03 + (z + 0.03) * (1 - 0.35 * h); // slimmer hips, smaller seat
          // (chest shaping happens first, below)
        }
        if (ax > 0.10 && ax < 0.40 && y > 0.93 && y < 1.05) { const f = Math.min(1, (ax - 0.10) / 0.03) * (ax < 0.26 ? 1 : (0.40 - ax) / 0.14), k = 1 + 0.45 * f; y = 0.99 + (y - 0.99) * k; z = z * k; } // bigger arms
        if (ax < 0.07 && y > 1.02 && y < 1.10) { const f = band(y, 1.02, 1.04, 1.07, 1.10); x *= 1 + 0.28 * f; z = -0.006 + (z + 0.006) * (1 + 0.18 * f); } // thicker neck
        if (y > 0.08 && y < 0.56 && ax < 0.12) { const f = band(y, 0.08, 0.15, 0.27, 0.34) * 0.14 + band(y, 0.34, 0.40, 0.50, 0.56) * 0.12, cx = sx * 0.047; x = cx + (x - cx) * (1 + f); z = -0.02 + (z + 0.02) * (1 + f); } // stronger legs: calves and thighs
        if (y > 0.93 && y < 1.15) x *= 1 + 0.1 * Math.min(1, (y - 0.93) / 0.1); // broader shoulders
        P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      }
      // light it right: work the normals out again where the body changed (same spot = same normal, so no seams)
      { const N = d.N, I = d.I, acc = new Float32Array(g.nv * 3);
        for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
          for (const k of [a, b, c]) { acc[k] += nx; acc[k + 1] += ny; acc[k + 2] += nz; } }
        const key = k => Math.round(O[k] * 2e4) + ',' + Math.round(O[k + 1] * 2e4) + ',' + Math.round(O[k + 2] * 2e4), sum = {};
        for (let k = 0; k < g.nv * 3; k += 3) { const q = key(k), s2 = sum[q] || (sum[q] = [0, 0, 0]); s2[0] += acc[k]; s2[1] += acc[k + 1]; s2[2] += acc[k + 2]; }
        for (let k = 0; k < g.nv * 3; k += 3) { const near = O[k + 1] > 0.74 && O[k + 1] < 1.03 && Math.abs(O[k]) < 0.18; if (!near && Math.abs(P[k] - O[k]) + Math.abs(P[k + 1] - O[k + 1]) + Math.abs(P[k + 2] - O[k + 2]) < 1e-5) continue; if (O[k + 1] > 1.1) continue; // the face keeps its own shading
          const s2 = sum[key(k)]; let nx = s2[0], ny = s2[1], nz = s2[2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nx * N[k] + ny * N[k + 1] + nz * N[k + 2] < 0) { nx = -nx; ny = -ny; nz = -nz; } N[k] = nx; N[k + 1] = ny; N[k + 2] = nz; } }
    }

    // boys: smaller, narrower eyes (the eye parts shrink toward each eye's middle)
    if (boy && EYE_RX.test(g.mat)) {
      const c = eyeCenters(), P = d.P, sx = 0.88, sy = 0.74;
      for (let i = 0; i < g.nv; i++) { const e = P[i * 3] >= 0 ? c.l : c.r; P[i * 3] = e[0] + (P[i * 3] - e[0]) * sx; P[i * 3 + 1] = e[1] + (P[i * 3 + 1] - e[1]) * sy;
        if (d.M1) { d.M1[i * 3] *= sx; d.M1[i * 3 + 1] *= sy; } }
    }
    return d;
  }
  const EYE_RX = /Eye(White|Iris|Highlight|Extra)|FaceEyeline|FaceEyelash/;
  function eyeCenters() {
    if (st.eyeC) return st.eyeC; const g = st.json.groups.find(x => /EyeWhite/.test(x.mat)), P = arr(Float32Array, g.P, g.nv * 3), s = { l: [0, 0, 0, 0], r: [0, 0, 0, 0] };
    for (let i = 0; i < g.nv; i++) { const e = P[i * 3] >= 0 ? s.l : s.r; e[0] += P[i * 3]; e[1] += P[i * 3 + 1]; e[2] += P[i * 3 + 2]; e[3]++; }
    return (st.eyeC = { l: s.l.slice(0, 3).map(v => v / (s.l[3] || 1)), r: s.r.slice(0, 3).map(v => v / (s.r[3] || 1)) });
  }
  function mesh(R, g, boy) { const k = g.mat + (boy && (g.mesh === 'Body' || EYE_RX.test(g.mat)) ? '_boy' : ''); return st.meshes[k] || (st.meshes[k] = R.skinMesh(groupData(g, boy))); }

  // ---------- textures painted for each look ----------
  function canvasOf(img, w, h) { const c = document.createElement('canvas'); c.width = w || img.width; c.height = h || img.height; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; }
  function texFor(R, key, make) { return st.tex[key] || (st.tex[key] = R.texture(make())); }
  // grey version of a picture, so a color can be multiplied over it (hair, irises)
  function greyCanvas(img, lift) {
    const c = canvasOf(img), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data; let mx = 0;
    for (let i = 0; i < p.length; i += 4) { const l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11; p[i] = l; if (l > mx) mx = l; }
    const k = 255 / Math.max(1, mx) * (lift || 1); for (let i = 0; i < p.length; i += 4) { const l = Math.min(255, p[i] * k); p[i] = p[i + 1] = p[i + 2] = l; }
    x.putImageData(d, 0, 0); return c;
  }
  const BASE_SKIN = [250, 222, 207];
  function skinCanvas(img, skinHex, w) {
    const c = canvasOf(img, w, w ? w * img.height / img.width : 0), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data, t = hex(skinHex).map(v => v * 255);
    for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, p[i + k] * t[k] / BASE_SKIN[k]);
    x.putImageData(d, 0, 0); return c;
  }
  // The outfit, painted straight onto the body: where each spot of the texture sits on the body tells what it becomes.
  function bodyCanvas(L, A) {
    const girl = L.g !== 'boy', body = st.imgs['tex15.webp'], map = st.imgs['bodymap.png'];
    const c = skinCanvas(body, A.SKIN[L.skin] || A.SKIN[1]), x = c.getContext('2d'), W = c.width, H = c.height, d = x.getImageData(0, 0, W, H), p = d.data;
    const mc = canvasOf(map), md = mc.getContext('2d').getImageData(0, 0, mc.width, mc.height).data, MW = mc.width, [lo, hi] = st.json.bodyBox;
    const WR = root.WARDROBE, o = WR ? WR.cutOf(L.outfit) : L.outfit, C1 = hex(o === 'suit' ? '#20232d' : o === 'leather' ? '#17171b' : (A.OUTC[L.color] || A.OUTC[0])), C2 = hex(A.OUTC[L.color2] || A.OUTC[1]);
    const WHITE = [0.96, 0.96, 0.97], PANTS = hex(girl ? '#24283a' : '#2b3550'), SHOE = hex('#1d1d24'), TIE = hex('#b91c3c');
    const sleeve = o === 'tee' ? 0.25 : o === 'armor' ? 0.4 : 0.47;
    const LG = WR && WR.legsOf ? WR.legsOf(L.outfit) : null, FULL = !!(LG && LG.full);
    if (!girl) { // boys: the body picture has a bra drawn on the chest. Paint that whole band plain skin (the color of the belly just under it)
      const at = (xx, yy) => { const mi = ((yy * MW / H | 0) * MW + (xx * MW / W | 0)) * 4; if (md[mi + 3] < 128) return null; return [lo[0] + md[mi] / 255 * (hi[0] - lo[0]), lo[1] + md[mi + 1] / 255 * (hi[1] - lo[1]), lo[2] + md[mi + 2] / 255 * (hi[2] - lo[2])]; };
      let r = 0, gg = 0, b = 0, n = 0;
      for (let yy = 0; yy < H; yy += 2) for (let xx = 0; xx < W; xx += 2) { const q = at(xx, yy); if (!q || Math.abs(q[0]) > 0.06 || q[1] < 0.74 || q[1] > 0.79) continue; const i = (yy * W + xx) * 4; r += p[i]; gg += p[i + 1]; b += p[i + 2]; n++; }
      if (n) { r /= n; gg /= n; b /= n;
        for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) { const q = at(xx, yy); if (!q) continue; const ax = Math.abs(q[0]); if (ax > 0.17 || (ax > 0.13 && q[1] > 0.96) || q[1] < 0.8 || q[1] > 1.06) continue;
          const i = (yy * W + xx) * 4, e = Math.min(1, (q[1] - 0.8) / 0.03, (1.06 - q[1]) / 0.03); p[i] += (r - p[i]) * e; p[i + 1] += (gg - p[i + 1]) * e; p[i + 2] += (b - p[i + 2]) * e; } } }
    for (let yy = 0; yy < H; yy++) for (let xx = 0; xx < W; xx++) {
      const mi = ((yy * MW / H | 0) * MW + (xx * MW / W | 0)) * 4; if (md[mi + 3] < 128) continue;
      const X = lo[0] + md[mi] / 255 * (hi[0] - lo[0]), Y = lo[1] + md[mi + 1] / 255 * (hi[1] - lo[1]), Z = lo[2] + md[mi + 2] / 255 * (hi[2] - lo[2]);
      const ax = Math.abs(X), arm = ax > 0.13 && Y > 0.98, front = Z > 0.0;
      let col = null;
      if (o === 'pole') { // the dancers: heels, a bikini top and shorts, skin everywhere else
        if (Y < 0.085) col = hex('#b8102e'); else if (!arm && Y > 0.6 && Y < 0.775) col = C1; else if (!arm && Y > 0.84 && Y < 1.0) col = C1;
        if (!col) continue; const i2 = (yy * W + xx) * 4; p[i2] = col[0] * 255; p[i2 + 1] = col[1] * 255; p[i2 + 2] = col[2] * 255; continue; }
      if (Y < 0.085) col = LG && LG.shoe ? LG.shoe(X, Y, Z) : (L.shoes && WR && WR.shoeColor ? WR.shoeColor(L.shoes, X, Y, Z) : null) || SHOE;
      else if (!arm && Y < (girl ? 0.8 : 0.78)) { col = LG && LG.pants ? LG.pants(X, Y, Z) : PANTS; if (girl && Y > 0.48 && !LG) { col = C2; if (((X * 60 | 0) & 1) === 0) col = col.map(v => v * 0.9); } } // jeans, or a pleated skirt over tights
      else if (arm ? ax < sleeve : Y < 1.115 - (front ? 0.0 : -0.01)) {
        col = WR ? WR.patternColor(L.outfit, X, Y, Z, arm, C1, C2) : C1;
        if (!arm && front && !FULL) {
          const v = (o === 'school' || o === 'suit' || o === 'sailor') && ax < (1.115 - Y) * 0.3 && Y > 0.93;
          if (v) col = o === 'sailor' ? WHITE : WHITE;
          if ((o === 'school' || o === 'suit') && ax < 0.011 && Y > 0.86 && Y < 1.09) col = o === 'suit' ? TIE : C2;
          if (o === 'sailor' && Math.abs(ax - (1.115 - Y) * 0.3) < 0.01 && Y > 0.93) col = C2;
          if ((o === 'tech' || o === 'leather' || o === 'track' || o === 'hoodie') && Math.abs(X - (o === 'leather' ? 0.03 : 0)) < 0.004) col = [0.55, 0.57, 0.6];
          if (o === 'hoodie' && ax < 0.08 && Y > 0.79 && Y < 0.87) col = C1.map(v => v * 0.82);
          if (o === 'tech' && Y > 0.93 && Y < 0.95) col = C2;
          if (o === 'kimono') { if (Y > 0.8 && Y < 0.88) col = C2; else if (Math.abs(X + (1.1 - Y) * 0.45) < 0.012 && Y > 0.88) col = WHITE; else if (Math.sin(X * 90) * Math.sin(Y * 90) > 0.93) col = WHITE; }
          if (o === 'tee' && Math.hypot(X, Y - 0.98) < 0.035) col = C2;
          if (o === 'armor') { if (Math.hypot(X, Y - 1.0) < 0.022) col = [0.5, 0.92, 1]; else if (ax < 0.07 && Y > 0.9 && Y < 1.08) col = C1.map(v => Math.min(1, v * 1.25)); }
        }
        if (!FULL) if (!arm && !front && o === 'sailor' && Y > 0.98) col = C2;
        if (!FULL && o === 'track' && (arm ? Math.abs(Z) < 0.008 : Math.abs(ax - 0.12) < 0.006)) col = C2;
        if (!FULL) if (o === 'armor' && arm && ax > 0.3) col = C2;
      }
      if (!col) continue;
      const i = (yy * W + xx) * 4, l = (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 225, f = girl ? 0.94 + 0.06 * Math.min(1.2, l) : 0.98 + 0.02 * Math.min(1.2, l);
      p[i] = col[0] * 255 * f; p[i + 1] = col[1] * 255 * f; p[i + 2] = col[2] * 255 * f;
    }
    x.putImageData(d, 0, 0); return c;
  }

  // ---------- one player ----------
  // World is the scene builder (world.js) so the same materials, accessories and pose code are used.
  // grillz, gold teeth and fangs show: the lips part enough to see them (full sets more than a top row)
  const grillOpen = L => { try { const W = root.WARDROBE, AN = root.ANIME; let best = 0; for (const id of [L.face, L.face2]) { if (!id || id === 'none') continue; const f = AN.find(W.FACE, id), t = f && f[2] ? String(f[2]).slice(2) : ''; if (/full|pave|openface/.test(t)) best = Math.max(best, 0.75); else if (/grillz|tooth|fangs|bottomdia/.test(t)) best = Math.max(best, 0.75); } return best; } catch (e) { return 0; } };
  function build(world, look) {
    const A = root.ANIME, R = world.R, J = st.json, L = Object.assign({}, A.DEFAULT, look || {}), boy = L.g === 'boy';
    const soft = (c, o) => world.mat(c, Object.assign({ toon: 2, spec: 0.12, shin: 24, rim: 0.25 }, o || {}));
    const P = world.group(); P.parts = {}; P.anime3d = true; P.maya = true; P.scl = [1.22, 1.22, 1.22]; P.look = L;
    const body = world.group(); P.kids.push(body); P.parts.body = body;
    const K = 3.66, rootG = world.group([0, 0.45 - 0.696 * K, 0.0]); P.standY = -1.22 * (0.45 - 0.6951 * K * (boy ? 1.04 : 1)); /* standing straight: the soles right on the ground */ rootG.scl = [K * (boy ? 1.04 : 1), K * (boy ? 1.04 : 1), K * (boy ? 1.04 : 1)]; body.kids.push(rootG);
    // the skeleton, posed in code
    const B = J.bones, node = [], skinNode = [], arms = [];
    B.forEach((b, i) => {
      const par = b.parent < 0 ? null : b.parent, pr = par === null ? [0, 0, 0] : B[par].rest;
      const g = world.group([b.rest[0] - pr[0], b.rest[1] - pr[1], b.rest[2] - pr[2]]); node[i] = g; skinNode[i] = g;
      (par === null ? rootG : skinNode[par]).kids.push(g);
      const side = /^left/.test(b.name) ? 1 : -1;
      if (/UpperArm|LowerArm|Hand$/.test(b.name) && !/Shoulder/.test(b.name)) {
        // arms rest straight out to the side; turn them so the pose code can treat them as hanging down
        const up = b.name.endsWith('UpperArm'), un = up ? null : world.group([0, 0, 0], [0, 0, side * Math.PI / 2]);
        const pose = world.group(), rest = world.group([0, 0, 0], [0, 0, -side * Math.PI / 2]);
        if (un) { g.kids.push(un); un.kids.push(pose); } else g.kids.push(pose);
        pose.kids.push(rest); skinNode[i] = rest; g.pose = pose; g.side = side;
      }
    });
    const bi = n => B.findIndex(b => b.name === n);
    for (const s of [1, -1]) { const pre = s === 1 ? 'left' : 'right'; arms.push({ sh: node[bi(pre + 'UpperArm')].pose, el: node[bi(pre + 'LowerArm')].pose, hand: node[bi(pre + 'Hand')].pose, s }); }
    P.parts.arms = arms;
    // sitting: thighs forward, shins down
    for (const pre of ['left', 'right']) { node[bi(pre + 'UpperLeg')].rot = [-1.45, 0, 0]; node[bi(pre + 'LowerLeg')].rot = [1.45, 0, 0]; }
    P.parts.legs = ['left', 'right'].map(pre => [node[bi(pre + 'UpperLeg')], node[bi(pre + 'LowerLeg')]]);
    P.parts.feet = ['left', 'right'].map(pre => skinNode[bi(pre + 'Foot')]).filter(Boolean);
    const head = node[bi('head')]; P.parts.head = head; P.parts.bones = {}; for (const n of ['hips', 'spine', 'chest', 'upperChest', 'neck', 'leftShoulder', 'rightShoulder']) if (bi(n) >= 0) P.parts.bones[n] = node[bi(n)];
    // materials
    const imgs = st.imgs, skinH = A.SKIN[L.skin] || A.SKIN[1], hairH = A.HAIRC[L.hairColor] || A.HAIRC[0], eyeH = A.EYEC[L.eyes] || A.EYEC[0];
    const bodyKey = JSON.stringify([L.g, L.skin, L.outfit, L.color, L.color2, L.shoes || '']);
    const bodyTex = texFor(R, 'mb' + bodyKey, () => bodyCanvas(L, A));
    const faceTex = texFor(R, 'mf' + L.skin, () => skinCanvas(imgs['tex11.webp'], skinH));
    const fancyEye = root.WARDROBE && ((L.eyeItem && L.eyeItem !== 'y0_0') || (L.eyeSize && L.eyeSize !== 'normal'));
    const irisGrey = () => greyCanvas(imgs['tex9.webp'], 1.05);
    const irisTex = fancyEye ? texFor(R, 'mi' + L.eyeItem + '_' + L.eyeSize, () => { const it = root.WARDROBE.EYES.find(e => e[0] === L.eyeItem); return root.WARDROBE.eyeCanvas(it && it[2] !== 0 ? null : irisGrey(), L.eyeItem, L.eyeSize); }) : texFor(R, 'mi', irisGrey);
    const customIris = fancyEye && root.WARDROBE.EYES.some(e => e[0] === L.eyeItem && e[2] !== 0);
    const hairTex = [17, 21].map(n => texFor(R, 'mh' + n, () => greyCanvas(imgs['tex' + n + '.webp'], 1.0)));
    const T = n => texFor(R, 'mt' + n, () => canvasOf(imgs['tex' + n + '.webp']));
    const mats = {
      Body: soft([1, 1, 1], { tex: bodyTex, sheen: 1, cut: 0.5, outline: 0.0025, lineColor: hex(A.shade(skinH, 0.4)) }),
      Face_00_SKIN: world.mat([0.99, 0.97, 0.97], { tex: faceTex, unlit: true, outline: 0.0025, lineColor: hex(A.shade(skinH, 0.4)) }),
      FaceMouth: world.mat([0.99, 0.97, 0.97], { tex: T(0), unlit: true }),
      EyeWhite: world.mat([1, 1, 1], { tex: T(4), unlit: true }),
      EyeIris: world.mat(customIris ? [1, 1, 1] : hex(eyeH).map(v => Math.min(1, v * 1.15 + 0.05)), { tex: irisTex, unlit: true, cut: 0.5 }),
      EyeHighlight: world.mat([1, 1, 1], { tex: T(10), unlit: true, blend: true, order: 3 }),
      FaceEyeline: world.mat([0.3, 0.05, 0.06], { tex: T(5), unlit: true, blend: true, order: 4, twoSide: true }),
      FaceEyelash: world.mat([0.16, 0.03, 0.04], { tex: T(7), unlit: true, blend: true, order: 5, twoSide: true }),
      FaceBrow: world.mat(hex(A.shade(hairH, 0.55)), { tex: T(8), unlit: true, blend: true, order: 2, twoSide: true }),
      EyeExtra: world.mat([1, 1, 1], { tex: T(14), unlit: true, blend: true, order: 6, alpha: 0 }),
      HAIR_01: soft(hex(hairH), { tex: hairTex[0], cut: 0.5, twoSide: true, spec: 0.4, shin: 40 }),
      HAIR_02: soft(hex(A.shade(hairH, 0.92)), { tex: hairTex[1], cut: 0.5, twoSide: true, spec: 0.4, shin: 40 }),
      HAIR_03: soft([0.85, 0.3, 0.25], { tex: T(22), cut: 0.5, twoSide: true })
    };
    const matFor = name => { for (const k of Object.keys(mats)) if (name.indexOf(k) >= 0) return mats[k]; return mats.Body; };
    const useModelHair = !boy && (L.hair === 'bob' || L.hair === 'twin');
    const faceNodes = [];
    for (const g of J.groups) {
      if (g.mesh.indexOf('Hair') === 0 && !useModelHair) continue;
      if (g.mat.indexOf('HAIR_03') >= 0 && L.hair !== 'twin') continue; // the hair ties only go with twin tails
      if (boy && /FaceEyelash/.test(g.mat)) continue; // boys: no long lashes
      const n = world.node(mesh(R, g, boy), matFor(g.mat)); n.skin = { bones: skinNode, rest: B.map(b => b.rest), morph: [boy ? 0.22 : 0, grillOpen(L) || (L.mouth === 2 ? 0.45 : L.mouth === 1 ? 0.2 : 0), 0] };
      rootG.kids.push(n); if (g.mesh === 'Face') faceNodes.push(n);
    }
    P.setBlink = closed => { for (const n of faceNodes) n.skin.morph[0] = closed ? 1 : (boy ? 0.22 : 0); };
    P.parts.face = { mat: {}, tex: null, texB: null }; P.parts.eyes = [{ pupil: {}, scl: [1, 1, 1] }];
    // things worn on the head: placed on a holder the size of the old head, so hats, earrings and other hair fit
    const hold = world.group([0, 0.075, 0.012]); hold.scl = [1.08 / K, 1.08 / K, 1.08 / K]; head.kids.push(hold);
    const toon = (c, o) => world.mat(c, Object.assign({ toon: 2, outline: 0.006, spec: 0.4, shin: 36 }, o || {}));
    if (!useModelHair && !L.su) { const hh = world.group([0, 0.0, -0.02]); hh.scl = [1.13, 1.1, 1.12]; hold.kids.push(hh); world.humanHair(hh, L, !boy, (c, o) => world.mat(c, Object.assign({ toon: 2, outline: 0.006, spec: 0.25, shin: 30, rim: 0.3 }, o || {})), hairH); }
    if (L.su && world.skiMask) world.skiMask(hold, L.su); else world.animeHat(hold, A.find(A.HATS, L.hat), toon); // the stick-up kid ski mask goes over everything on the head
    // on the ear lobes of this model (measured from the model: ears sit beside and a little behind the head's middle)
    world.animeEarrings(hold, A.find(A.EARRINGS, L.earrings), toon, { x: 0.278, y: -0.125, z: -0.1, sides: boy ? ({ right: [-1], both: [-1, 1] }[L.earSide] || [1]) : [-1, 1] });
    // the chain rides on the chest bone so it moves with the body (leaning, dancing), laid out in body space
    const chestI = bi('upperChest') >= 0 ? bi('upperChest') : bi('chest'), onChest = world.group();
    if (chestI >= 0) { const rest = B[chestI].rest, k = K, g1 = world.group([-rest[0], -rest[1], -rest[2]]); onChest.pos = [-rootG.pos[0] / k, -rootG.pos[1] / k, -rootG.pos[2] / k]; onChest.scl = [1 / k, 1 / k, 1 / k]; g1.kids.push(onChest); node[chestI].kids.push(g1); } else body.kids.push(onChest);
    world.animeNecklace(onChest, A.find(A.NECKLACES, L.necklace), toon, boy ? 1 : 0.9);
    if (world.animeShoes) for (const s of [1, -1]) { const fi = bi((s === 1 ? 'left' : 'right') + 'Foot'); if (fi < 0) continue; const g = world.group(); skinNode[fi].kids.push(g); world.animeShoes(g, L.shoes || 'none', toon, s); } // sneakers on both feet
    if (world.animeWrist && root.WARDROBE && L.wrist && L.wrist !== 'none') for (const s of [1, -1]) { const hi = bi((s === 1 ? 'left' : 'right') + 'Hand'); if (hi < 0) continue; const g = world.group(); skinNode[hi].kids.push(g); world.animeWrist(g, A.find(root.WARDROBE.WRIST, L.wrist), toon, s); }
    if (world.animeFace && root.WARDROBE && L.face && L.face !== 'none') world.animeFace(hold, A.find(root.WARDROBE.FACE, L.face), toon, boy);
    if (world.animeFace && root.WARDROBE && L.face2 && L.face2 !== 'none' && L.face2 !== L.face) world.animeFace(hold, A.find(root.WARDROBE.FACE, L.face2), toon, boy); // a second mouth piece (grill + joint)
    const fan = world.group([0, 1.3, 0.58], [Math.PI / 2 - 0.35, 0, 0]); body.kids.push(fan); P.parts.fan = fan;
    return P;
  }
  root.MAYA = { load, whenReady, get ready() { return st.ready; }, build, CREDIT: 'Character model "Maya" by Dai Yong Xiang (3D Anime Character Store), CC BY 4.0. Body texture © 2020 NicorinSHOP.' };
})(window);
