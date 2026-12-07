/* The outside world: the time of day and the season come from the clock on your own device (so it's your day and your night),
   the weather changes on its own every so often (picked for the season, never the same pattern twice in a row), clouds drift,
   birds fly over in the daytime, trees change with the seasons, rain and snow fall around you. */
(function (root) {
  'use strict';
  const Wd = { on: false };
  const seeded = s => { let k = 7; for (const ch of String(s)) k = (k * 31 + ch.charCodeAt(0)) % 2147483647; return () => (k = (k * 16807) % 2147483647) / 2147483647; };
  const lerp = (a, b, t) => a + (b - a) * t, mix3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t)), hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255);
  // the season by the month (spring Mar–May, summer Jun–Aug, fall Sep–Nov, winter Dec–Feb)
  function season(d) { const m = (d || new Date()).getMonth(); return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'fall' : 'winter'; }
  // 0..24 hours, from this device's own clock
  const hour = d => { d = d || new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  // how much daylight: 0 at night, 1 at midday, sunrise around 6, sunset around 19 (longer days in summer)
  function light(h, se) { const up = se === 'summer' ? 5.6 : se === 'winter' ? 7 : 6.3, dn = se === 'summer' ? 20.3 : se === 'winter' ? 17.4 : 19; if (h < up - 0.8 || h > dn + 0.8) return 0; if (h < up + 0.8) return (h - (up - 0.8)) / 1.6; if (h > dn - 0.8) return 1 - (h - (dn - 0.8)) / 1.6; return 1; }
  // the weather: changes every 40 minutes, picked from what fits the season
  const WX = { spring: [['clear', 3], ['cloudy', 3], ['rain', 3], ['storm', 1], ['fog', 1]], summer: [['clear', 6], ['cloudy', 2], ['rain', 1], ['storm', 2]], fall: [['clear', 3], ['cloudy', 4], ['rain', 2], ['fog', 2], ['storm', 1]], winter: [['clear', 2], ['cloudy', 4], ['snow', 4], ['fog', 1]] };
  function weather(d) { d = d || new Date(); const se = season(d), slot = Math.floor(d.getTime() / (40 * 60000)), r = seeded('wx' + slot)(), L = WX[se], tot = L.reduce((a, x) => a + x[1], 0); let k = r * tot; for (const [w, n] of L) { k -= n; if (k <= 0) return w; } return L[0][0]; }
  function state(d) { d = d || new Date(); const se = season(d), h = hour(d), wx = weather(d), day = light(h, se); return { se, h, wx, day, dusk: day > 0 && day < 1 }; }
  // what the light looks like on everything (the renderer multiplies every lit thing by this)
  function tint(s) { const night = [0.5, 0.54, 0.78], noon = [1.04, 1.02, 0.98], dusk = [1.0, 0.78, 0.66]; let c = s.day >= 1 ? noon : s.day <= 0 ? night : s.day < 0.5 ? mix3(night, dusk, s.day * 2) : mix3(dusk, noon, (s.day - 0.5) * 2);
    const dim = s.wx === 'storm' ? 0.72 : s.wx === 'rain' ? 0.82 : s.wx === 'cloudy' || s.wx === 'fog' ? 0.9 : s.wx === 'snow' ? 0.95 : 1; return c.map(v => v * (s.day > 0 ? dim : 1)); }
  // the sky colors, top to horizon
  function skyCols(s) { const top = s.day <= 0 ? '#05051a' : s.day >= 1 ? (s.wx === 'clear' ? '#2f7fd6' : s.wx === 'storm' ? '#3b4250' : '#7b8796') : s.day < 0.5 ? '#1e1b4b' : '#4c5fb3';
    const hor = s.day <= 0 ? '#2a1a52' : s.day >= 1 ? (s.wx === 'clear' ? '#b8dcff' : s.wx === 'storm' ? '#5a606b' : '#c3cad3') : '#f59e6b'; return [top, hor]; }

  // ---------- build it into a scene ----------
  // opt: { trees: [[x, z, size], ...], noBirds }
  function build(W3, scene, opt) { opt = opt || {}; const G = root.G3, m = W3.m, s = state(), [top, hor] = skyCols(s), key = 'wSky_' + top + hor + (opt.warm ? 'i' : '');
    const tex = W3.canvasTex(key, 1024, 512, (x, w, h) => { const H2 = h / 2, g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(0.44, hor); g.addColorStop(0.5, hor); g.addColorStop(0.56, hor); g.addColorStop(1, top); x.fillStyle = g; x.fillRect(0, 0, w, h);
      let k = 99; const R = () => (k = (k * 16807) % 2147483647) / 2147483647; if (s.day < 0.6) for (let i = 0; i < 1400; i++) { const d = 20 + R() * (H2 - 20), a = (0.35 + R() * 0.65) * Math.min(1, d / 60) * (1 - s.day / 0.6), sz = R() < 0.07 ? 2 : 1, sx = R() * w; x.fillStyle = 'rgba(255,255,255,' + a + ')'; x.fillRect(sx, H2 - d, sz, sz); x.fillRect(sx, H2 + d, sz, sz); }
      if (!opt.warm) for (let bx2 = 0; bx2 < w;) { const bw = 8 + R() * 26, bh = 5 + R() * 18 * (R() < 0.15 ? 2.2 : 1); x.fillStyle = s.day > 0.5 ? 'rgba(70,80,100,.75)' : '#0a0812'; x.fillRect(bx2, H2 - bh, bw, bh); x.fillRect(bx2, H2, bw, bh); if (s.day < 0.6) { x.fillStyle = 'rgba(255,214,120,.8)'; for (let wy = 2; wy < bh - 2; wy += 4) for (let wx = 2; wx < bw - 2; wx += 4) if (R() < 0.2) { x.fillRect(bx2 + wx, H2 - bh + wy, 1.5, 1.5); x.fillRect(bx2 + wx, H2 + bh - wy, 1.5, 1.5); } } bx2 += bw + R() * 3; } });
    const g = W3.group([0, 0, 0], [0, 0, 0], [W3.node(m('wkSky', G.sphere(32)), W3.mat([1, 1, 1], { tex, unlit: true, twoSide: true }), [0, -2, 0], [0, 0, 0], [72, 72, 72])]);
    // the sun by day, the moon by night, moving across the sky with the hour
    const sunA = ((s.h - 6) / 12) * Math.PI, moonA = (((s.h + 12) % 24 - 6) / 12) * Math.PI, body = (a, col, r, glow) => { const y = Math.sin(a) * 46, xz = Math.cos(a) * 46; if (y < -2) return; g.kids.push(W3.node(m('sph', G.sphere(16)), W3.mat(col, { unlit: true }), [xz, y + 4, -30], [0, 0, 0], [r, r, r])); g.kids.push(W3.node(m('sph', G.sphere(16)), W3.mat(glow, { unlit: true, alpha: 0.18, blend: true }), [xz, y + 4, -30], [0, 0, 0], [r * 1.8, r * 1.8, r * 1.8])); };
    if (s.day > 0 && s.wx !== 'storm' && s.wx !== 'fog') body(sunA, s.day < 1 ? '#fdba74' : '#fff7c2', 3, '#fde68a'); if (s.day < 0.8) body(moonA, '#fef3c7', 2.4, '#fde68a');
    // clouds: more of them, and darker, when the weather is bad
    const nC = { clear: 4, cloudy: 12, rain: 14, storm: 16, snow: 12, fog: 6 }[s.wx] || 6, cc = s.wx === 'storm' ? '#4b5563' : s.wx === 'rain' ? '#9ca3af' : s.day <= 0 ? '#3a3f55' : '#f8fafc', cm = W3.mat(cc, { unlit: true, alpha: s.day <= 0 ? 0.55 : 0.88, blend: true }), clouds = [];
    const r = seeded('cl' + Math.floor(Date.now() / 600000)); for (let i = 0; i < nC; i++) { const cg = W3.group([(r() - 0.5) * 120, 26 + r() * 10, (r() - 0.5) * 120], [0, r() * 3, 0], []); for (let k = 0; k < 5; k++) cg.kids.push(W3.node(m('sph', G.sphere(12)), cm, [(k - 2) * 2.4 + r(), r() * 1.2, (r() - 0.5) * 2], [0, 0, 0], [2.6 + r() * 1.6, 1.4 + r() * 0.8, 2.2 + r()])); g.kids.push(cg); clouds.push(cg); }
    // birds in the daytime (not in a storm or snow)
    const birds = []; if (!opt.noBirds && s.day > 0.3 && !['storm', 'snow', 'rain'].includes(s.wx)) { const bm = W3.mat('#1f2937', { unlit: true, twoSide: true }); for (let f = 0; f < 2; f++) { const fl = W3.group([(r() - 0.5) * 60, 14 + r() * 6, (r() - 0.5) * 60], [0, r() * 6, 0], []); for (let k = 0; k < 4 + Math.floor(r() * 4); k++) { const b = W3.group([(k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.9, (r() - 0.5) * 0.6, -Math.ceil(k / 2) * 0.9], [0, 0, 0], []), wl = W3.group([0, 0, 0], [0, 0, 0], [W3.node(m('box', G.box(1, 1, 1)), bm, [-0.28, 0, 0], [0, 0, 0], [0.56, 0.03, 0.16])]), wr = W3.group([0, 0, 0], [0, 0, 0], [W3.node(m('box', G.box(1, 1, 1)), bm, [0.28, 0, 0], [0, 0, 0], [0.56, 0.03, 0.16])]); b.kids.push(wl, wr, W3.node(m('sph', G.sphere(8)), bm, [0, 0, 0], [0, 0, 0], [0.1, 0.08, 0.22])); fl.kids.push(b); birds.push({ wl, wr, ph: r() * 6 }); } g.kids.push(fl); birds.push({ fl, sp: 5 + r() * 3 }); } }
    // rain or snow: a box of drops that follows you
    const drops = []; if (['rain', 'storm', 'snow'].includes(s.wx)) { const snow = s.wx === 'snow', dm = W3.mat(snow ? '#ffffff' : '#bcd4f0', { unlit: true, alpha: snow ? 0.9 : 0.55, blend: true }), n = s.wx === 'storm' ? 220 : snow ? 160 : 150; for (let i = 0; i < n; i++) { const d = W3.node(m(snow ? 'sph' : 'box', snow ? G.sphere(6) : G.box(1, 1, 1)), dm, [(r() - 0.5) * 30, r() * 14, (r() - 0.5) * 30], [0, 0, 0], snow ? [0.06, 0.06, 0.06] : [0.02, 0.5, 0.02]); g.kids.push(d); drops.push({ d, sp: snow ? 1.4 + r() : 15 + r() * 6, x0: d.pos[0], z0: d.pos[2], ph: r() * 6 }); } }
    if (s.wx === 'fog') for (let k = 0; k < 3; k++) g.kids.push(W3.node(m('sph', G.sphere(16)), W3.mat('#cbd5e1', { unlit: true, alpha: 0.12, blend: true, twoSide: true }), [0, 0, 0], [0, 0, 0], [22 + k * 9, 6 + k * 2, 22 + k * 9]));
    scene.kids.push(g);
    // trees, dressed for the season
    if (opt.trees) { const se = opt.warm ? 'summer' : s.se, leaf = { spring: ['#4ade80', '#f9a8d4'], summer: ['#15803d', '#166534'], fall: ['#ea580c', '#facc15'], winter: null }[se], trunk = W3.mat('#5b3a22', { toon: 2, spec: 0.2, outline: 0.006 });
      for (const [x, z, sz0] of opt.trees) { const sz = sz0 || 1, tr = W3.group([x, 0, z], [0, (x * 13 + z * 7) % 6, 0], []); tr.kids.push(W3.node(m('cylC8', (() => { const q = G.cylinder(1, 0.7, 1, 8); q.P = q.P.map((v, i) => i % 3 === 1 ? v - 0.5 : v); return q; })()), trunk, [0, 1.6 * sz, 0], [0, 0, 0], [0.22 * sz, 3.2 * sz, 0.22 * sz]));
        for (const [bx, by, bz, a] of [[0.5, 3.0, 0, 0.7], [-0.5, 2.7, 0.2, -0.7], [0, 3.4, -0.4, 0.2]]) tr.kids.push(W3.node(m('box', G.box(1, 1, 1)), trunk, [bx * sz * 0.6, by * sz, bz * sz * 0.6], [0, 0, a], [0.09 * sz, 1.0 * sz, 0.09 * sz]));
        if (leaf) { const lm = i => W3.mat(leaf[i % 2], { toon: 2, spec: 0.15, outline: 0.006 }); for (let i = 0; i < 5; i++) tr.kids.push(W3.node(m('sph', G.sphere(12)), lm(se === 'spring' ? (i === 2 ? 1 : 0) : i), [Math.cos(i * 1.3) * 0.8 * sz, (3.6 + (i % 2) * 0.6) * sz, Math.sin(i * 1.3) * 0.8 * sz], [0, 0, 0], [1.25 * sz, 1.0 * sz, 1.25 * sz])); }
        else for (let i = 0; i < 2; i++) tr.kids.push(W3.node(m('sph', G.sphere(10)), W3.mat('#f8fafc', { unlit: false, spec: 0.2 }), [0, (3.5 + i * 0.3) * sz, 0], [0, 0, 0], [0.9 * sz, 0.18 * sz, 0.9 * sz])); // snow on bare branches
        scene.kids.push(tr); } }
    if (s.se === 'winter' && s.wx === 'snow' && opt.ground) scene.kids.push(W3.node(m('thPlate', G.plane(1, 1)), W3.mat('#f1f5f9', { spec: 0.3, alpha: 0.55, blend: true }), [0, 0.02, 0], [0, 0, 0], opt.ground));
    Object.assign(Wd, { on: true, g, clouds, birds, drops, s, t: 0, lit: tint(s), flash: 0 }); return s; }
  function frame(dt, R, me) { if (!Wd.on || !Wd.g) return; dt = Math.min(dt || 0, 0.05); Wd.t += dt; const g = Wd.g; if (me) g.pos = [me.x, 0, me.z];
    for (const c of Wd.clouds) { c.pos[0] += dt * 1.2; if (c.pos[0] > 60) c.pos[0] -= 120; }
    for (const b of Wd.birds) { if (b.fl) { const a = b.fl.rot[1]; b.fl.pos[0] += Math.sin(a) * b.sp * dt; b.fl.pos[2] += Math.cos(a) * b.sp * dt; if (Math.hypot(b.fl.pos[0], b.fl.pos[2]) > 55) { b.fl.rot[1] += Math.PI * (0.7 + Math.random() * 0.6); } continue; } const f = Math.sin(Wd.t * 14 + b.ph) * 0.6; b.wl.rot = [0, 0, f]; b.wr.rot = [0, 0, -f]; }
    for (const q of Wd.drops) { const p = q.d.pos; p[1] -= q.sp * dt; if (q.sp < 5) { p[0] = q.x0 + Math.sin(Wd.t + q.ph) * 0.6; } if (p[1] < 0) p[1] += 14; }
    if (R) { let t = Wd.lit; if (Wd.s.wx === 'storm') { Wd.flash -= dt; if (Wd.flash < -6 - Math.random() * 10) Wd.flash = 0.18; if (Wd.flash > 0) t = [1.6, 1.6, 1.8]; } R.tint = t; } }
  function off(R) { Wd.on = false; Wd.g = null; if (R) R.tint = null; }
  const NAMES = { clear: '☀️ Clear', cloudy: '☁️ Cloudy', rain: '🌧️ Rain', storm: '⛈️ Storm', snow: '❄️ Snow', fog: '🌫️ Fog' };
  function label() { const s = state(); return (s.day <= 0 ? '🌙 Night' : s.day < 1 ? (s.h < 12 ? '🌅 Sunrise' : '🌇 Sunset') : '☀️ Day') + ' · ' + NAMES[s.wx].split(' ')[1] + ' · ' + s.se.charAt(0).toUpperCase() + s.se.slice(1); }
  root.OUTSIDE = { build, frame, off, state, season, weather, label, tint, _W: Wd };
})(window);
