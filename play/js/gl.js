/* A small 3D engine made just for this game (WebGL, no outside files). */
(function (root) {
  // ---------- math ----------
  const M = {
    ident() { return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]); },
    mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; },
    lookAt(e, c, u) {
      let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
      let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
      const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
      return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
    },
    trs(p, r, s) { // translate * rotY * rotX * rotZ * scale
      const cy = Math.cos(r[1]), sy = Math.sin(r[1]), cx = Math.cos(r[0]), sx = Math.sin(r[0]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
      // R = Ry * Rx * Rz
      const m00 = cy * cz + sy * sx * sz, m01 = -cy * sz + sy * sx * cz, m02 = sy * cx;
      const m10 = cx * sz, m11 = cx * cz, m12 = -sx;
      const m20 = -sy * cz + cy * sx * sz, m21 = sy * sz + cy * sx * cz, m22 = cy * cx;
      return new Float32Array([m00 * s[0], m10 * s[0], m20 * s[0], 0, m01 * s[1], m11 * s[1], m21 * s[1], 0, m02 * s[2], m12 * s[2], m22 * s[2], 0, p[0], p[1], p[2], 1]);
    },
    normalMat(m) { // inverse-transpose of the upper 3x3
      const a = m[0], b = m[1], c = m[2], d = m[4], e = m[5], f = m[6], g = m[8], h = m[9], i = m[10];
      const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g, det = a * A + b * B + c * C || 1;
      return new Float32Array([A / det, B / det, C / det, -(b * i - c * h) / det, (a * i - c * g) / det, -(a * h - b * g) / det, (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det]);
    },
    xform(m, v) { return [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14], m[3] * v[0] + m[7] * v[1] + m[11] * v[2] + m[15]]; }
  };

  // ---------- shapes ----------
  function lathe(profile, seg, opts) { // profile: [[r,y],...] bottom→top
    seg = seg || 32; opts = opts || {}; const P = [], N = [], U = [], I = [];
    const n = profile.length;
    for (let i = 0; i < n; i++) {
      const [r, y] = profile[i], prev = profile[Math.max(0, i - 1)], next = profile[Math.min(n - 1, i + 1)];
      let dr = next[0] - prev[0], dy = next[1] - prev[1]; const l = Math.hypot(dr, dy) || 1; dr /= l; dy /= l; // tangent
      const nr = dy, ny = -dr; // outward normal
      for (let j = 0; j <= seg; j++) {
        const a = j / seg * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        P.push(r * ca, y, r * sa); N.push(nr * ca, ny, nr * sa); U.push(j / seg, i / (n - 1));
      }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    return { P, N, U, I };
  }
  function sphere(seg) { const prof = []; const k = Math.max(8, (seg || 24) >> 1); for (let i = 0; i <= k; i++) { const t = -Math.PI / 2 + i / k * Math.PI; prof.push([Math.cos(t) * 1 + 1e-4, Math.sin(t)]); } return lathe(prof, seg || 24); }
  function cylinder(rb, rt, h, seg, caps) {
    const P = [], N = [], U = [], I = []; seg = seg || 24; const sl = (rb - rt) / h, nl = Math.hypot(1, sl);
    for (let i = 0; i <= 1; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, r = i ? rt : rb; P.push(Math.cos(a) * r, i * h, Math.sin(a) * r); N.push(Math.cos(a) / nl, sl / nl, Math.sin(a) / nl); U.push(j / seg, i); }
    for (let j = 0; j < seg; j++) I.push(j, j + seg + 1, j + 1, j + seg + 1, j + seg + 2, j + 1);
    if (caps !== false) for (const top of [0, 1]) {
      const base = P.length / 3, r = top ? rt : rb, y = top ? h : 0; P.push(0, y, 0); N.push(0, top ? 1 : -1, 0); U.push(.5, .5);
      for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(0, top ? 1 : -1, 0); U.push(.5 + Math.cos(a) / 2, .5 + Math.sin(a) / 2); }
      for (let j = 0; j < seg; j++) top ? I.push(base, base + 2 + j, base + 1 + j) : I.push(base, base + 1 + j, base + 2 + j);
    }
    return { P, N, U, I };
  }
  function capsule(r, h, seg) { const prof = [], k = 8; for (let i = 0; i <= k; i++) { const t = -Math.PI / 2 + i / k * Math.PI / 2; prof.push([Math.cos(t) * r + 1e-4, Math.sin(t) * r]); } for (let i = 0; i <= k; i++) { const t = i / k * Math.PI / 2; prof.push([Math.cos(t) * r + 1e-4, h + Math.sin(t) * r]); } return lathe(prof, seg || 16); }
  function torus(R, r, seg, side, arc) {
    const P = [], N = [], U = [], I = []; seg = seg || 32; side = side || 12; arc = arc || Math.PI * 2;
    for (let i = 0; i <= seg; i++) { const u = i / seg * arc, cu = Math.cos(u), su = Math.sin(u);
      for (let j = 0; j <= side; j++) { const v = j / side * Math.PI * 2, cv = Math.cos(v), sv = Math.sin(v); P.push((R + r * cv) * cu, r * sv, (R + r * cv) * su); N.push(cv * cu, sv, cv * su); U.push(i / seg, j / side); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < side; j++) { const a = i * (side + 1) + j, b = a + side + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    return { P, N, U, I };
  }
  function box(w, h, d) {
    const P = [], N = [], U = [], I = []; const x = w / 2, y = h / 2, z = d / 2;
    const F = [[[1,0,0],[x,-y,-z],[x,y,-z],[x,y,z],[x,-y,z]],[[-1,0,0],[-x,-y,z],[-x,y,z],[-x,y,-z],[-x,-y,-z]],[[0,1,0],[-x,y,-z],[-x,y,z],[x,y,z],[x,y,-z]],[[0,-1,0],[-x,-y,z],[-x,-y,-z],[x,-y,-z],[x,-y,z]],[[0,0,1],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[[0,0,-1],[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]]];
    for (const f of F) { const b = P.length / 3; for (let k = 1; k <= 4; k++) { P.push(...f[k]); N.push(...f[0]); } U.push(0, 1, 1, 1, 1, 0, 0, 0); I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    return { P, N, U, I };
  }
  function plane(w, d) { return { P: [-w / 2, 0, -d / 2, w / 2, 0, -d / 2, w / 2, 0, d / 2, -w / 2, 0, d / 2], N: [0,1,0, 0,1,0, 0,1,0, 0,1,0], U: [0, 0, 1, 0, 1, 1, 0, 1], I: [0, 2, 1, 0, 3, 2] }; }
  function cardQuad(w, h, t) { // a thin card: face on top (uv 0..1), back below
    t = t || 0.008; const x = w / 2, z = h / 2;
    return { P: [-x, t, -z, x, t, -z, x, t, z, -x, t, z, -x, 0, -z, x, 0, -z, x, 0, z, -x, 0, z], N: [0,1,0,0,1,0,0,1,0,0,1,0, 0,-1,0,0,-1,0,0,-1,0,0,-1,0], U: [0, 0, .5, 0, .5, 1, 0, 1, 1, 0, .5, 0, .5, 1, 1, 1], I: [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7] };
  }

  // ---------- renderer ----------
  const VS = `attribute vec3 aP; attribute vec3 aN; attribute vec2 aU;
uniform mat4 uVP, uM; uniform mat3 uNM; uniform float uOut; varying vec3 vN, vW; varying vec2 vU;
void main(){ vec4 w = uM * vec4(aP + aN * uOut,1.0); vW = w.xyz; vN = normalize(uNM * aN); vU = aU; gl_Position = uVP * w; }`;
  const VS_SKIN = `attribute vec3 aP; attribute vec3 aN; attribute vec2 aU; attribute vec4 aJ; attribute vec4 aW; attribute vec3 aM1; attribute vec3 aM2; attribute vec3 aM3;
uniform mat4 uVP; uniform mat4 uB[20]; uniform vec3 uMw; uniform float uOut; varying vec3 vN, vW; varying vec2 vU;
void main(){ mat4 S = uB[int(aJ.x)] * aW.x + uB[int(aJ.y)] * aW.y + uB[int(aJ.z)] * aW.z + uB[int(aJ.w)] * aW.w;
  vec3 p = aP + aM1 * uMw.x + aM2 * uMw.y + aM3 * uMw.z; vec3 n = normalize(mat3(S) * aN);
  vec4 w = S * vec4(p, 1.0); w.xyz += n * uOut; vW = w.xyz; vN = n; vU = aU; gl_Position = uVP * w; }`;
  const FS = `precision mediump float;
varying vec3 vN, vW; varying vec2 vU;
uniform vec3 uColor, uEye, uLamp, uKeyDir, uEmis, uTint; uniform float uSpec, uShin, uAlpha, uUseTex, uRim, uUnlit, uSheen, uToon, uCut;
uniform sampler2D uTex;
void main(){
  vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n;
  vec4 tc = uUseTex > 0.5 ? texture2D(uTex, vU) : vec4(1.0);
  vec3 base = uColor * tc.rgb; float a = uAlpha * tc.a; if (a < uCut) discard;
  if (uUnlit > 0.5) { gl_FragColor = vec4(base, a); return; }
  vec3 V = normalize(uEye - vW);
  if (uToon > 1.5) { // lifelike anime shading: a soft light-to-shadow step, warm shadows, a gentle sheen and rim
    vec3 Lt = normalize(uLamp - vW); vec3 Kt = normalize(uKeyDir);
    float d = max(dot(n, Lt), 0.0) * 0.55 + (dot(n, Kt) * 0.5 + 0.5) * 0.6;
    float lit = smoothstep(0.32, 0.62, d);
    vec3 shadowC = base * mix(vec3(0.62, 0.52, 0.6), vec3(0.8, 0.62, 0.6), uSheen);
    vec3 c = mix(shadowC, base * 1.04, lit);
    c *= 0.9 + 0.12 * smoothstep(0.6, 1.0, d);
    vec3 Ht = normalize(Kt + V); c += pow(max(dot(n, Ht), 0.0), uShin) * uSpec * 0.6 * lit;
    c += smoothstep(0.55, 0.85, 1.0 - max(dot(n, V), 0.0)) * uRim * vec3(0.75, 0.8, 1.0) * 0.5;
    gl_FragColor = vec4(c * uTint + uEmis, a); return;
  }
  if (uToon > 0.5) { // anime (cel) shading: flat light and shadow, a crisp highlight and a soft rim
    vec3 Lt = normalize(uLamp - vW); vec3 Kt = normalize(uKeyDir);
    float d = max(dot(n, Lt), 0.0) * 0.6 + max(dot(n, Kt), 0.0) * 0.6;
    float band = d > 0.42 ? 1.0 : (d > 0.12 ? 0.8 : 0.64);
    vec3 Ht = normalize(Kt + V); float hs = step(0.965, dot(n, Ht)) * uSpec * 0.5;
    float rt = smoothstep(0.62, 0.78, 1.0 - max(dot(n, V), 0.0)) * 0.18;
    vec3 c = (base * band * vec3(1.02, 0.99, 0.98) + hs + rt * vec3(0.8, 0.85, 1.0)) * uTint + uEmis;
    gl_FragColor = vec4(c, a); return;
  }
  vec3 Lp = uLamp - vW; float dist = length(Lp); vec3 L = Lp / dist;
  float att = 1.0 / (1.0 + 0.012 * dist * dist);
  float spot = smoothstep(0.35, 0.95, dot(-L, vec3(0.0,-1.0,0.0)));
  float diff = max(dot(n, L), 0.0) * att * (0.35 + 0.65 * spot);
  vec3 K = normalize(uKeyDir); float diff2 = max(dot(n, K), 0.0);
  float hemi = 0.5 + 0.5 * n.y;
  vec3 amb = mix(vec3(0.16,0.13,0.15), vec3(0.42,0.40,0.46), hemi);
  vec3 H = normalize(L + V); float sp = pow(max(dot(n, H), 0.0), uShin) * uSpec * att * (0.4 + 0.6*spot);
  vec3 H2 = normalize(K + V); sp += pow(max(dot(n, H2), 0.0), uShin) * uSpec * 0.35;
  float rim = pow(1.0 - max(dot(n, V), 0.0), 2.5) * uRim;
  float sheen = pow(1.0 - max(dot(n, V), 0.0), 1.5) * uSheen;
  vec3 col = base * (amb + diff * vec3(1.55,1.38,1.18) + diff2 * vec3(0.38,0.42,0.55)) + sp * vec3(1.0,0.96,0.9) + rim * vec3(0.55,0.62,0.85) + sheen * base + uEmis;
  col = col / (col + vec3(0.85)) * 1.7; // soft tone map
  gl_FragColor = vec4(pow(col, vec3(0.95)) * uTint, a);
}`;
  class Renderer {
    constructor(canvas, opts) {
      opts = opts || {};
      const gl = canvas.getContext('webgl', { antialias: opts.antialias !== false, alpha: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
      if (!gl) throw new Error('This phone can’t show 3D.');
      this.gl = gl; this.canvas = canvas; this.ratio = opts.ratio || Math.min(2, root.devicePixelRatio || 1);
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      const fsh = sh(gl.FRAGMENT_SHADER, FS);
      const prog = (vs, attrs, unis) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, fsh); attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
        const loc = { p }; for (const n of attrs) loc[n] = gl.getAttribLocation(p, n); for (const n of unis) loc[n] = gl.getUniformLocation(p, n); return loc; };
      const U = ['uVP', 'uColor', 'uEye', 'uLamp', 'uKeyDir', 'uSpec', 'uShin', 'uAlpha', 'uUseTex', 'uTex', 'uRim', 'uEmis', 'uUnlit', 'uSheen', 'uToon', 'uOut', 'uCut', 'uTint'];
      this.loc = prog(VS, ['aP', 'aN', 'aU'], U.concat(['uM', 'uNM']));
      try { this.locS = prog(VS_SKIN, ['aP', 'aN', 'aU', 'aJ', 'aW', 'aM1', 'aM2', 'aM3'], U.concat(['uB', 'uMw'])); } catch (e) { this.locS = null; console.log('no skinning', e.message); }
      const p = this.loc.p; gl.useProgram(p); this.p = p;
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      this.white = this.texture(Object.assign(document.createElement('canvas'), { width: 2, height: 2 }));
      this.cam = { pos: [0, 7, 9], at: [0, 1, 0], fov: 42 * Math.PI / 180 };
      this.lamp = [0, 9, 0.5]; this.key = [0.4, 1, 0.8]; this.bg = [0.05, 0.04, 0.06];
    }
    mesh(g) {
      const gl = this.gl, mk = (data, T) => { const b = gl.createBuffer(); gl.bindBuffer(T, b); gl.bufferData(T, data, gl.STATIC_DRAW); return b; };
      return { p: mk(new Float32Array(g.P), gl.ARRAY_BUFFER), n: mk(new Float32Array(g.N), gl.ARRAY_BUFFER), u: mk(new Float32Array(g.U), gl.ARRAY_BUFFER), i: mk(new Uint16Array(g.I), gl.ELEMENT_ARRAY_BUFFER), count: g.I.length };
    }
    // a mesh that bends with a skeleton: extra joint indices/weights and up to 3 face shapes (blink, smile...)
    skinMesh(g) {
      const gl = this.gl, mk = (data, T) => { const b = gl.createBuffer(); gl.bindBuffer(T, b); gl.bufferData(T, data, gl.STATIC_DRAW); return b; };
      const n = g.P.length / 3, zero = this._zero && this._zeroN >= n ? this._zero : (this._zeroN = Math.max(n, 8192), this._zero = mk(new Float32Array(this._zeroN * 3), gl.ARRAY_BUFFER));
      return { skinned: true, p: mk(g.P, gl.ARRAY_BUFFER), n: mk(g.N, gl.ARRAY_BUFFER), u: mk(g.U, gl.ARRAY_BUFFER), j: mk(g.J, gl.ARRAY_BUFFER), w: mk(g.W, gl.ARRAY_BUFFER),
        m1: g.M1 ? mk(g.M1, gl.ARRAY_BUFFER) : zero, m2: g.M2 ? mk(g.M2, gl.ARRAY_BUFFER) : zero, m3: g.M3 ? mk(g.M3, gl.ARRAY_BUFFER) : zero, i: mk(g.I, gl.ELEMENT_ARRAY_BUFFER), count: g.I.length };
    }
    texture(src, opts) {
      const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      const pot = n => (n & (n - 1)) === 0;
      if (pot(src.width) && pot(src.height) && !(opts && opts.clamp)) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); }
      else { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    }
    retex(t, src) { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); } catch (e) {} } // a video frame onto a texture
    resize() {
      const c = this.canvas, w = Math.round(c.clientWidth * this.ratio), h = Math.round(c.clientHeight * this.ratio);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      this.gl.viewport(0, 0, c.width, c.height);
    }
    viewProj() {
      const c = this.cam, asp = this.canvas.width / Math.max(1, this.canvas.height);
      return M.mul(M.persp(c.fov, asp, c.near || 0.1, c.far || 80), M.lookAt(c.pos, c.at, [0, 1, 0]));
    }
    // world position → screen pixels (CSS px)
    project(v) {
      const vp = this.viewProj(), o = M.xform(vp, v);
      return [(o[0] / o[3] * 0.5 + 0.5) * this.canvas.clientWidth, (1 - (o[1] / o[3] * 0.5 + 0.5)) * this.canvas.clientHeight];
    }
    render(scene) {
      const gl = this.gl; this.resize();
      gl.clearColor(this.bg[0], this.bg[1], this.bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const vp = this.viewProj();
      for (const L of [this.loc, this.locS]) { if (!L) continue; gl.useProgram(L.p); gl.uniformMatrix4fv(L.uVP, false, vp); gl.uniform3fv(L.uEye, this.cam.pos); gl.uniform3fv(L.uLamp, this.lamp); gl.uniform3fv(L.uKeyDir, this.key); gl.uniform3fv(L.uTint, this.tint || [1, 1, 1]); }
      const opaque = [], clear = [], lines = [];
      const walk = (node, parent) => {
        if (node.hidden) return;
        const m = M.mul(parent, M.trs(node.pos || [0, 0, 0], node.rot || [0, 0, 0], node.scl || [1, 1, 1]));
        node.world = m;
        if (node.mesh && (!node.mesh.skinned || this.locS)) { (node.mat && (node.mat.alpha < 1 || node.mat.blend) ? clear : opaque).push([node, m]); if (node.mat && node.mat.outline) lines.push([node, m]); }
        if (node.kids) for (const k of node.kids) walk(k, m);
      };
      walk(scene, M.ident());
      let cur = null; const use = L => { if (cur !== L) { gl.useProgram(L.p); cur = L; } return L; };
      // only the attributes the current program reads stay switched on (phones number them differently per program)
      const on = this._on || (this._on = new Set()); let want = new Set();
      const attr = (L, name, buf, size) => { const a = L[name]; if (a < 0 || a === undefined) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); if (!on.has(a)) { gl.enableVertexAttribArray(a); on.add(a); } want.add(a); gl.vertexAttribPointer(a, size, gl.FLOAT, false, 0, 0); };
      const tidy = () => { for (const a of [...on]) if (!want.has(a)) { gl.disableVertexAttribArray(a); on.delete(a); } want = new Set(); };
      const bones = node => { // skin matrices: each bone's world transform times the inverse of its rest place
        const sk = node.skin, out = sk.mats || (sk.mats = new Float32Array(20 * 16));
        for (let b = 0; b < sk.bones.length; b++) { const w = sk.bones[b].world || M.ident(), r = sk.rest[b];
          for (let k = 0; k < 12; k++) out[b * 16 + k] = w[k];
          out[b * 16 + 12] = w[12] - (w[0] * r[0] + w[4] * r[1] + w[8] * r[2]); out[b * 16 + 13] = w[13] - (w[1] * r[0] + w[5] * r[1] + w[9] * r[2]); out[b * 16 + 14] = w[14] - (w[2] * r[0] + w[6] * r[1] + w[10] * r[2]); out[b * 16 + 15] = 1; }
        return out; };
      const setup = (node, m, outline) => {
        const mat = node.mat || {}, ms = node.mesh, L = use(ms.skinned ? this.locS : this.loc);
        if (ms.skinned) { gl.uniformMatrix4fv(L.uB, false, bones(node)); gl.uniform3fv(L.uMw, node.skin.morph || [0, 0, 0]); }
        else { gl.uniformMatrix4fv(L.uM, false, m); gl.uniformMatrix3fv(L.uNM, false, M.normalMat(m)); }
        if (outline) { gl.uniform3fv(L.uColor, mat.lineColor || [0.06, 0.04, 0.06]); gl.uniform1f(L.uUnlit, 1); gl.uniform1f(L.uToon, 0); gl.uniform1f(L.uAlpha, 1); gl.uniform1f(L.uUseTex, 0); gl.uniform1f(L.uCut, 0);
          const sc = ms.skinned ? (node.skin.scale || 1) : Math.max(Math.abs(m[0]) + Math.abs(m[1]) + Math.abs(m[2]), 1e-3) / 1.5; gl.uniform1f(L.uOut, mat.outline / (ms.skinned ? 1 / sc : sc)); }
        else {
          gl.uniform3fv(L.uColor, mat.color || [1, 1, 1]); gl.uniform1f(L.uSpec, mat.spec === undefined ? 0.25 : mat.spec); gl.uniform1f(L.uShin, mat.shin || 24);
          gl.uniform1f(L.uAlpha, mat.alpha === undefined ? 1 : mat.alpha); gl.uniform1f(L.uRim, mat.rim === undefined ? 0.35 : mat.rim); gl.uniform3fv(L.uEmis, mat.emis || [0, 0, 0]);
          gl.uniform1f(L.uUnlit, mat.unlit ? 1 : 0); gl.uniform1f(L.uSheen, mat.sheen || 0); gl.uniform1f(L.uToon, mat.toon === 2 ? 2 : mat.toon ? 1 : 0); gl.uniform1f(L.uOut, 0); gl.uniform1f(L.uCut, mat.cut || 0);
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, mat.tex || this.white); gl.uniform1i(L.uTex, 0); gl.uniform1f(L.uUseTex, mat.tex ? 1 : 0);
        }
        attr(L, 'aP', ms.p, 3); attr(L, 'aN', ms.n, 3); attr(L, 'aU', ms.u, 2);
        if (ms.skinned) { attr(L, 'aJ', ms.j, 4); attr(L, 'aW', ms.w, 4); attr(L, 'aM1', ms.m1, 3); attr(L, 'aM2', ms.m2, 3); attr(L, 'aM3', ms.m3, 3); }
        tidy();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ms.i); gl.drawElements(gl.TRIANGLES, ms.count, gl.UNSIGNED_SHORT, 0);
      };
      const draw = ([node, m]) => { const mat = node.mat || {}; if (mat.twoSide) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); setup(node, m, false); };
      gl.disable(gl.BLEND); gl.depthMask(true); opaque.forEach(draw);
      // ink outlines: the back faces, pushed out a little and drawn dark (the anime "line art")
      if (lines.length) { gl.enable(gl.CULL_FACE); gl.cullFace(gl.FRONT); for (const it of lines) setup(it[0], it[1], true); gl.cullFace(gl.BACK); }
      gl.enable(gl.BLEND); gl.depthMask(false);
      const zOf = it => it[0].mesh.skinned && it[0].skin.bones[0].world ? it[0].skin.bones[0].world[14] : it[1][14];
      clear.sort((a, b) => { const d = zOf(b) - zOf(a); return Math.abs(d) > 1e-3 ? d : ((a[0].mat.order || 0) - (b[0].mat.order || 0)); });
      clear.forEach(draw);
      gl.depthMask(true);
    }
  }
  root.G3 = { M, Renderer, lathe, sphere, cylinder, capsule, torus, box, plane, cardQuad };
})(window);
