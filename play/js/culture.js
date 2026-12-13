/* Everybody at the table: 40 skin tones from the lightest to the deepest, Black hairstyles (fade, waves, afro, locs,
   braids, cornrows, twists, puffs, bantu knots, high top…), noses and lips of every shape, and computer players who
   come to the table looking like the hood: gold grills, gold teeth, chains and watches. */
(function (root) {
  const A = root.ANIME, Hm = root.HUMAN, W = root.WORLD && root.WORLD.World; if (!A || !W) return;
  const { sphere, cylinder, capsule, torus, box } = G3;
  // ---------- skin: 40 tones ----------
  const MORE_SKIN = ['#ffe8dc', '#f6d7c3', '#efc8ad', '#e9bc98', '#ddb08a', '#d8a47f', '#cf9870', '#c58c64', '#bd8058', '#b47650', '#aa6c48', '#9f6240', '#965b3a', '#8d5434', '#844c2e', '#7b4529', '#723f25', '#6a3921', '#62331d', '#5a2e1a', '#532916', '#4c2513', '#452111', '#3e1d0e', '#371a0c', '#31170b', '#2b1409', '#d9a066', '#c68642', '#e0ac69', '#8d5524', '#a0522d'];
  A.SKIN.push(...MORE_SKIN);
  const DEEP = A.SKIN.map((c, i) => i).filter(i => { const h = A.SKIN[i], r = parseInt(h.substr(1, 2), 16), g = parseInt(h.substr(3, 2), 16), b = parseInt(h.substr(5, 2), 16); return r * 0.3 + g * 0.59 + b * 0.11 < 150; });

  // ---------- hairstyles ----------
  const BOY = [['fade', 'Low fade'], ['waves', '360 waves'], ['afro', 'Afro'], ['hightop', 'High top fade'], ['locs', 'Locs'], ['shortlocs', 'Short locs'], ['twists', 'Twists'], ['cornrows', 'Cornrows'], ['braids', 'Box braids'], ['frohawk', 'Frohawk'], ['bald', 'Bald'], ['curls', 'Curly top'], ['temp', 'Temp fade'], ['freeform', 'Freeform locs']];
  const GIRL = [['afrog', 'Big afro'], ['puff', 'Afro puff'], ['puffs', 'Two puffs'], ['boxbraids', 'Box braids'], ['knotless', 'Long knotless braids'], ['cornrowsg', 'Cornrows'], ['bantu', 'Bantu knots'], ['locsg', 'Locs'], ['locbun', 'Loc bun'], ['twistsg', 'Twist-out'], ['curlsg', 'Curly fro'], ['tapered', 'Tapered cut'], ['bigbraids', 'Jumbo braids'], ['goddess', 'Goddess locs']];
  A.BOY_HAIR.push(...BOY); A.GIRL_HAIR.push(...GIRL);
  const NEW = new Set(BOY.concat(GIRL).map(h => h[0]));

  // the hair cap sat inside this character's (bigger) skull and the scalp showed through: grow the cap to cover it
  if (Hm && Hm.capGeo && !Hm.capGeo.__grown) { const c0 = Hm.capGeo; Hm.capGeo = function (girl, front, side, back) { const g = c0.call(this, girl, Math.max(front, 0.92), Math.max(side, 1.4), Math.max(back, 1.95)), P = g.P.slice(); for (let i = 0; i < P.length; i += 3) { P[i] *= 1.12; P[i + 1] = P[i + 1] * 1.1 + 0.012; P[i + 2] = (P[i + 2] + 0.02) * 1.12 - 0.02; } return Object.assign({}, g, { P }); }; Hm.capGeo.__grown = 1; }
  const oldHair = W.prototype.humanHair;
  W.prototype.humanHair = function (head, L, girl, soft, hairH) {
    const H = L.hair; if (!NEW.has(H)) return oldHair.call(this, head, L, girl, soft, hairH);
    const m = this.m, g = girl ? 'g' : 'b', line = hex(A.shade(hairH, 0.3));
    const hTex = this.texCache['hair' + hairH] || (this.texCache['hair' + hairH] = this.R.texture(Hm.hairCanvas(hairH, A)));
    const M = soft([1, 1, 1], { tex: hTex, spec: 0.35, shin: 30, outline: 0.0035, lineColor: line });
    const Mf = soft(hex(A.shade(hairH, 0.95)), { spec: 0.15, shin: 14, outline: 0.004, lineColor: line }); // matte, kinky texture
    const Mw = soft(hex(hairH), { spec: 1.4, shin: 70, outline: 0.0035, lineColor: line }); // shiny waves
    const n = (...a) => head.kids.push(this.node(...a));
    const cap = (lim, mat) => n(m('capX_' + g + lim.join('_'), Hm.capGeo(girl, lim[0], lim[1], lim[2])), mat || M, [0, 0, 0]);
    const at = (th, phi, k) => Hm.scalp(th, phi, girl).map(v => v * (k || 1));
    const atDir = (dx, dy, dz, k) => { const L = Math.hypot(dx, dy, dz); return at(Math.atan2(dx, dz), Math.acos(dy / L), k); };
    const rows = (cnt, spread, mat, r) => { for (let j = 0; j < cnt; j++) { const x0 = (j / (cnt - 1) - 0.5) * spread; for (let t = -1.15; t <= 1.65; t += 0.11) ball(atDir(x0, Math.cos(t), -Math.sin(t), 1.13), [r, r, r], mat); } };
    const ball = (p, s, mat) => n(m('sph', sphere(16)), mat || Mf, p, [0, 0, 0], s);
    // a strand (lock, braid or twist) from the scalp point hanging down by len, swinging out a little
    const strand = (th, phi, len, r, mat, out) => { if (!girl && Math.cos(th) > 0.3 && len > 0.5) len *= 0.55; /* boys: braids in front stop at the collarbone, so they don't poke through the flat chest */ const p = at(th, phi, 1.0), o = out || 0.05; n(m('caps' + r, capsule(r, len, 8)), mat || Mf, [p[0] * (1 + o), p[1] - len, p[2] * (1 + o)], [-(p[2]) * 0.4, 0, (p[0]) * 0.4]); };
    const ring = (th0, th1, phi, cnt, len, r, mat, out) => { for (let i = 0; i < cnt; i++) strand(th0 + (th1 - th0) * i / Math.max(1, cnt - 1), phi, len, r, mat, out); };
    switch (H) {
      case 'fade': cap([0.55, 1.35, 1.85], Mf); break;
      case 'temp': cap([0.5, 1.15, 1.7], Mf); break;
      case 'waves': cap([0.55, 1.4, 1.9], Mw); break;
      case 'bald': break;
      case 'afro': cap([0.6, 1.4, 1.9], Mf); ball([0, 0.27, -0.17], [0.46, 0.4, 0.42]); break;
      case 'afrog': cap([0.65, 1.5, 2.0], Mf); ball([0, 0.25, -0.22], [0.56, 0.48, 0.5]); break;
      case 'curlsg': cap([0.65, 1.5, 2.0], Mf); for (let i = 0; i < 46; i++) { const th = (i * 2.399) % 6.283, ph = 0.2 + (i % 7) * 0.2; ball(at(th, ph, 1.12), [0.09, 0.09, 0.09]); } break;
      case 'curls': cap([0.55, 1.35, 1.85], Mf); for (let i = 0; i < 22; i++) { const th = (i * 2.399) % 6.283, ph = 0.1 + (i % 5) * 0.12; ball(at(th, ph, 1.08), [0.07, 0.07, 0.07]); } break;
      case 'hightop': cap([0.5, 1.2, 1.7], Mf); n(m('cylc', cylinder(1, 1, 1, 24)), Mf, [0, 0.22, -0.03], [0, 0, 0], [0.27, 0.32, 0.28]); break;
      case 'frohawk': cap([0.5, 1.1, 1.7], Mf); for (let i = 0; i < 7; i++) ball([0, 0.33 - i * 0.04 + Math.sin(i) * 0.01, 0.22 - i * 0.08], [0.09, 0.12, 0.09]); break;
      case 'puff': cap([0.65, 1.5, 2.0], M); ball(at(Math.PI, 0.55, 1.15), [0.22, 0.2, 0.22]); n(m('band012', torus(1, 0.12, 24, 6)), soft('#111'), at(Math.PI, 0.45, 1.02), [0.9, 0, 0], [0.07, 0.25, 0.07]); break;
      case 'puffs': cap([0.65, 1.5, 2.0], M); for (const s of [-1, 1]) ball(at(s * 1.9, 0.5, 1.15), [0.18, 0.17, 0.18]); break;
      case 'bantu': cap([0.6, 1.45, 1.95], M); for (let i = 0; i < 9; i++) { const th = (i % 3 - 1) * 0.9 + (i > 5 ? Math.PI : 0), ph = 0.25 + Math.floor(i / 3) * 0.35; ball(at(th, ph, 1.1), [0.065, 0.06, 0.065], M); } break;
      case 'cornrows': case 'cornrowsg': cap([0.55, 1.4, 1.95], M); rows(8, 1.5, M, 0.04); if (H === 'cornrowsg') ring(2.5, 3.8, 1.75, 6, 0.55, 0.025, M, 0.02); break;
      case 'braids': ring(1.1, 5.18, 1.3, 18, 0.35, 0.025, M); cap([0.6, 1.45, 1.95], M); for (let i = 0; i < 6; i++) n(m('box', box(1, 1, 1)), M, [-0.25 + i * 0.1, 0.32 - Math.abs(-0.25 + i * 0.1) * 0.6, 0.0], [0, 0, 0], [0.004, 0.004, 0.4]); break;
      case 'boxbraids': cap([0.65, 1.5, 2.0], M); ring(1.0, 5.28, 1.35, 30, 0.85, 0.03, M); break;
      case 'knotless': cap([0.65, 1.5, 2.0], M); ring(1.0, 5.28, 1.35, 40, 1.25, 0.022, M); break;
      case 'bigbraids': cap([0.65, 1.5, 2.0], M); ring(1.05, 5.23, 1.3, 15, 0.95, 0.05, M); break;
      case 'locs': cap([0.6, 1.45, 1.95], Mf); ring(1.1, 5.18, 1.25, 24, 0.55, 0.035, Mf); for (let i = 0; i < 9; i++) { const p = at((i - 4) * 0.22, 0.32, 1.0); n(m('caps0.035', capsule(0.035, 0.16, 8)), Mf, [p[0], p[1], p[2]], [1.2, 0, (i - 4) * 0.12]); } break;
      case 'locsg': cap([0.65, 1.5, 2.0], Mf); ring(1.0, 5.28, 1.3, 30, 0.95, 0.034, Mf); break;
      case 'goddess': cap([0.65, 1.5, 2.0], M); ring(1.0, 5.28, 1.3, 28, 1.1, 0.04, Mf); break;
      case 'freeform': cap([0.6, 1.45, 1.95], Mf); ring(1.05, 5.23, 1.2, 20, 0.75, 0.05, Mf, 0.1); break;
      case 'shortlocs': cap([0.55, 1.4, 1.9], Mf); for (let i = 0; i < 30; i++) { const th = (i * 2.399) % 6.283, ph = 0.15 + (i % 6) * 0.17, p = at(th, ph, 1.0); n(m('caps0.03', capsule(0.03, 0.12, 8)), Mf, p, [-p[2] * 2.2, 0, p[0] * 2.2]); } break;
      case 'twists': cap([0.55, 1.4, 1.9], Mf); for (let i = 0; i < 26; i++) { const th = (i * 2.399) % 6.283, ph = 0.12 + (i % 5) * 0.18, p = at(th, ph, 1.0); n(m('caps0.026', capsule(0.026, 0.16, 8)), Mf, p, [-p[2] * 2.6, 0, p[0] * 2.6]); } break;
      case 'twistsg': cap([0.65, 1.5, 2.0], Mf); for (let i = 0; i < 40; i++) { const th = (i * 2.399) % 6.283, ph = 0.15 + (i % 8) * 0.17, p = at(th, ph, 1.02); n(m('caps0.03', capsule(0.03, 0.22, 8)), Mf, p, [-p[2] * 2.3, 0, p[0] * 2.3]); } break;
      case 'locbun': cap([0.65, 1.5, 2.0], Mf); ball(at(Math.PI, 0.3, 1.15), [0.2, 0.15, 0.2]); for (let i = 0; i < 8; i++) n(m('wv', torus(1, 0.03, 40, 6)), Mf, at(Math.PI, 0.3, 1.2), [1.2, i * 0.4, 0], [0.16, 0.5, 0.16]); break;
      case 'tapered': cap([0.6, 1.3, 1.85], Mf); for (let i = 0; i < 18; i++) { const th = (i * 2.399) % 2.6 - 1.3, ph = 0.1 + (i % 4) * 0.1; ball(at(th, ph, 1.08), [0.08, 0.07, 0.08]); } break;
    }
  };
  const hex = h => { h = String(h || '#000').replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };

  // ---------- noses and lips ----------
  const NOSES = [['none', 'Natural'], ['button', 'Button'], ['wide', 'Wide'], ['broad', 'Broad & round'], ['narrow', 'Narrow'], ['long', 'Long'], ['hooked', 'Hooked'], ['flat', 'Flat bridge'], ['upturned', 'Upturned'], ['strong', 'Strong']];
  const LIPS = [['none', 'Natural'], ['full', 'Full'], ['fuller', 'Extra full'], ['thin', 'Thin'], ['wide', 'Wide'], ['bow', 'Cupid’s bow'], ['pout', 'Pouty'], ['heart', 'Heart'], ['bottom', 'Full bottom']];
  A.NOSES = NOSES; A.LIPS = LIPS;
  W.prototype.animeNoseLips = function (head, L) {
    const skin = A.SKIN[L.skin] || A.SKIN[1], S = hex(skin), dark = hex(A.shade(skin, 0.78)), lipC = hex(A.mix(A.shade(skin, 0.82), '#b5545c', 0.3));
    const m = this.m, n = (...a) => head.kids.push(this.node(...a)), mat = c => this.mat(c.map(v => Math.min(1, v * 1.02)), { unlit: true });
    const NY = -0.16, NZ = 0.29, MY = -0.236, MZ = 0.258;
    const nose = { button: [0.022, 0.018, 0.016, 0], wide: [0.036, 0.018, 0.016, 0], broad: [0.04, 0.024, 0.018, 0], narrow: [0.016, 0.022, 0.018, 0.006], long: [0.018, 0.03, 0.018, 0.008], hooked: [0.018, 0.028, 0.024, 0.008], flat: [0.034, 0.015, 0.01, -0.003], upturned: [0.022, 0.017, 0.016, -0.004], strong: [0.028, 0.028, 0.024, 0.004] }[L.nose];
    if (nose) { n(m('sph', sphere(16)), mat(S), [0, NY + nose[3], NZ], [0.2, 0, 0], [nose[0], nose[1], nose[2]]); if (nose[0] > 0.03) for (const s of [-1, 1]) n(m('sph', sphere(10)), mat(S), [s * nose[0] * 0.75, NY - 0.008, NZ - 0.01], [0, 0, 0], [0.014, 0.012, 0.012]); for (const s of [-1, 1]) n(m('sph', sphere(8)), this.mat(dark, { unlit: true }), [s * nose[0] * 0.35, NY - nose[1] * 0.55, NZ + nose[2] * 0.45], [0, 0, 0], [0.007, 0.004, 0.004]); }
    const lip = { full: [0.036, 0.011, 0.008], fuller: [0.04, 0.014, 0.01], thin: [0.03, 0.005, 0.005], wide: [0.046, 0.009, 0.007], bow: [0.033, 0.01, 0.007, 1], pout: [0.033, 0.012, 0.012], heart: [0.03, 0.011, 0.008, 1], bottom: [0.034, 0.008, 0.008, 0, 1] }[L.lips];
    if (lip) { const LM = mat(lipC); n(m('sph', sphere(16)), LM, [0, MY + lip[1] * 0.75, MZ], [0, 0, 0], [lip[0], lip[1] * (lip[3] ? 0.8 : 0.7), lip[2]]); n(m('sph', sphere(16)), LM, [0, MY - lip[1] * 0.75, MZ], [0, 0, 0], [lip[0] * 0.92, lip[1] * (lip[4] ? 1.4 : 1), lip[2] * 1.1]); if (lip[3]) for (const s of [-1, 1]) n(m('sph', sphere(10)), LM, [s * lip[0] * 0.3, MY + lip[1] * 1.15, MZ + 0.002], [0, 0, 0], [lip[0] * 0.35, lip[1] * 0.5, lip[2] * 0.8]); n(m('box', box(1, 1, 1)), this.mat(hex(A.shade(skin, 0.4)), { unlit: true }), [0, MY, MZ + lip[2] * 0.85], [0, 0, 0], [lip[0] * 1.6, 0.003, 0.002]); }
  };

  // ---------- glasses & face tattoos ----------
  const GL_SHAPES = [['cartier', 'Buffalo-horn buffs'], ['aviator', 'Aviators'], ['round', 'Round shades'], ['square', 'Square shades'], ['wrap', 'Wraparounds'], ['shield', 'Shield visor'], ['catEye', 'Cat-eye', 'girl'], ['oversize', 'Oversized', 'girl'], ['nerd', 'Thick frames'], ['rimless', 'Rimless'], ['heart', 'Heart shades', 'girl'], ['star', 'Star shades']];
  const GL_BUILDS = [['Black', '#111111', '#0b0b10', 0.85], ['Gold', '#d4af37', '#2a1a05', 0.8], ['Gold, clear', '#d4af37', '#c8e6ff', 0.25], ['Wood & gold', '#6b3d1f', '#3a2410', 0.8], ['Silver, blue lens', '#c0c0c0', '#1e40af', 0.75], ['Red lens', '#111111', '#b91c1c', 0.75], ['Pink lens', '#f9a8d4', '#be185d', 0.7], ['Iced-out', '#e0f2fe', '#111827', 0.85]];
  const GLASSES = [['none', 'None', 'none', '', '', 0]];
  for (let b = 0; b < GL_BUILDS.length; b++) for (let i = 0; i < GL_SHAPES.length; i++) GLASSES.push(['g' + i + '_' + b, GL_BUILDS[b][0] + ' ' + GL_SHAPES[i][1].toLowerCase(), 'w:' + GL_SHAPES[i][0] + ':' + b, GL_BUILDS[b][1], GL_BUILDS[b][2], 250 + b * 60 + i * 15, GL_SHAPES[i][2] || 0]);
  const TATS = [['none', 'None'], ['tear', 'Teardrop'], ['tear2', 'Two teardrops'], ['dots', 'Three dots'], ['star', 'Star by the eye'], ['cross', 'Cross under the eye'], ['dollar', '$ on the cheek'], ['flame', 'Flames by the eye'], ['rose', 'Rose on the cheek'], ['heart', 'Heart under the eye'], ['bars', 'Lines by the eye'], ['crown', 'Crown on the forehead'], ['ink', 'Face full of ink']];
  // top tier (Suspicious Bags, 40) and the bootleg man's own (100: 50 coins, 50 bags): real metal frames set with stones
  const BG = root.BAGS, LX = BG ? BG.LUXE : [], BOOT = root.BOOTLEG;
  const bootAdd = (cat, id, coins) => BOOT.add(cat, id, coins || 0), bagAdd = (cat, id, i) => { if (BG) BG.add(cat, id, BG.tier(i)); };
  const LENS = [['#0b0b10', 0.9, 'black lens'], ['#1e3a8a', 0.8, 'blue lens'], ['#7a0010', 0.8, 'red lens'], ['#3a2a05', 0.85, 'brown lens'], ['#c8e6ff', 0.25, 'clear lens'], ['#5a1a6b', 0.8, 'purple lens'], ['#0b3d2a', 0.8, 'green lens'], ['#b0b8c4', 0.75, 'mirror lens']];
  const GB0 = GL_BUILDS.length;
  for (let i = 0; i < 40; i++) { const L = LX[(i * 3) % LX.length], Le = LENS[i % LENS.length]; GL_BUILDS.push([L[0], L[1], Le[0], Le[1], L[2]]); }
  for (let i = 0; i < 40; i++) { const S = GL_SHAPES[(i * 5) % GL_SHAPES.length], B = GL_BUILDS[GB0 + i], id = 'gb' + i; GLASSES.push([id, B[0] + ' ' + S[1].toLowerCase() + ', ' + LENS[i % LENS.length][2], 'w:' + S[0] + ':' + (GB0 + i), B[1], B[2], 0, { ice: B[4] }, S[2] || 0]); bagAdd('glasses', id, i); }
  for (let i = 0; i < 100; i++) { const bag = i >= 50, S = GL_SHAPES[(i * 7 + 3) % GL_SHAPES.length]; let b;
    if (bag) { const L = LX[(i * 7 + 5) % LX.length], Le = LENS[(i * 3) % LENS.length]; b = GL_BUILDS.push([L[0], L[1], Le[0], Le[1], L[2]]) - 1; } else b = i % 8;
    const B = GL_BUILDS[b], id = 'gz' + i; GLASSES.push([id, (bag ? '' : 'Bootleg ') + B[0].toLowerCase().replace(/^./, c => c.toUpperCase()) + ' ' + S[1].toLowerCase() + (bag ? '' : ' #' + (i + 1)), 'w:' + S[0] + ':' + b, B[1], B[2], 0, bag ? { ice: B[4] } : {}, S[2] || 0]); bootAdd('glasses', id); if (bag) bagAdd('glasses', id, i - 50); }
  A.GLASSES = GLASSES; A.TATS = TATS;
  W.prototype.animeGlassesTats = function (head, L) {
    const m = this.m, n = (...a) => head.kids.push(this.node(...a)), EY = -0.105, EX = 0.112, EZ = 0.33;
    const g = GLASSES.find(x => x[0] === L.glasses);
    if (g && g[0] !== 'none') {
      const [, sh, bs] = g[2].split(':'), B = GL_BUILDS[+bs] || GL_BUILDS[0], F = this.mat(hex(B[1]), { toon: 2, spec: 2.2, shin: 120, outline: 0.0015 }), Ln = this.mat(hex(B[2]), { spec: 3, shin: 200, alpha: B[3], blend: true, order: 7 });
      const lens = (sx, sy, rot, geo) => { for (const s of [-1, 1]) { n(m(geo || 'cylc', geo === 'sph' ? sphere(16) : cylinder(1, 1, 1, sh === 'square' || sh === 'nerd' || sh === 'rimless' ? 4 : sh === 'cartier' ? 6 : 20)), Ln, [s * EX, EY, EZ], [Math.PI / 2, sh === 'square' || sh === 'nerd' || sh === 'rimless' ? Math.PI / 4 : 0, rot * s], [sx, 0.006, sy]); if (sh !== 'rimless') n(m('ring' + sh, torus(1, 0.09, sh === 'square' || sh === 'nerd' ? 4 : sh === 'cartier' ? 6 : 24, 6)), F, [s * EX, EY, EZ + 0.002], [Math.PI / 2, sh === 'square' || sh === 'nerd' ? Math.PI / 4 : 0, rot * s], [sx * 1.04, sx, sy * 1.04]); } };
      switch (sh) {
        case 'aviator': lens(0.07, 0.075, 0.25); break; case 'round': lens(0.06, 0.06, 0); break; case 'square': case 'nerd': lens(0.085, 0.06, 0); break;
        case 'wrap': lens(0.1, 0.045, 0.12); for (const q of [-1, 1]) n(m('box', box(1, 1, 1)), F, [q * (EX + 0.1), EY, EZ - 0.04], [0, q * 0.9, 0], [0.012, 0.03, 0.09]); break;
        case 'shield': n(m('sph', sphere(20)), Ln, [0, EY, EZ + 0.005], [0, 0, 0], [0.24, 0.06, 0.03]); n(m('box', box(1, 1, 1)), F, [0, EY + 0.06, EZ], [0, 0, 0], [0.4, 0.012, 0.012]); break;
        case 'catEye': lens(0.075, 0.05, 0.35); for (const s of [-1, 1]) n(m('box', box(1, 1, 1)), F, [s * (EX + 0.06), EY + 0.03, EZ], [0, 0, -s * 0.5], [0.04, 0.012, 0.01]); break;
        case 'oversize': lens(0.095, 0.09, 0.1); break; case 'rimless': lens(0.07, 0.055, 0); break; case 'cartier': lens(0.08, 0.065, 0); for (const s of [-1, 1]) n(m('box', box(1, 1, 1)), this.mat('#d4af37', { spec: 2.6 }), [s * (EX + 0.085), EY + 0.02, EZ - 0.005], [0, 0, 0], [0.02, 0.025, 0.01]); break;
        case 'heart': case 'star': for (const s of [-1, 1]) { if (sh === 'heart') for (const q of [-1, 1]) n(m('sph', sphere(12)), Ln, [s * EX + q * 0.025, EY + 0.005, EZ], [0, 0, q * 0.6], [0.04, 0.06, 0.008]); else for (let k = 0; k < 5; k++) n(this.cone(), Ln, [s * EX, EY, EZ], [Math.PI / 2, 0, k * 1.256], [0.025, 0.07, 0.006]); } break;
      }
      if (B[4]) { const ICE = this.mat(hex(B[4]), { toon: 2, spec: 3.9, shin: 320, outline: 0 }); for (let i = 0; i < 15; i++) { const x = -0.155 + i * (0.31 / 14); n(m('sph6', sphere(6)), ICE, [x, EY + 0.042 - Math.abs(x) * 0.06, EZ + 0.014 - x * x * 0.6], [0, 0, 0], [0.0062, 0.0062, 0.0048]); } /* a row of stones across the brow of the frames */ }
      if (sh !== 'shield') { n(m('box', box(1, 1, 1)), F, [0, EY + 0.01, EZ + 0.004], [0, 0, 0], [0.05, 0.008, 0.008]); for (const s of [-1, 1]) n(m('box', box(1, 1, 1)), F, [s * (EX + 0.09), EY + 0.01, EZ - 0.14], [0, 0, 0], [0.006, 0.008, 0.28]); }
    }
    if (L.tats && L.tats !== 'none') {
      const ink = this.mat([0.08, 0.08, 0.12], { unlit: true }), red = this.mat([0.6, 0.06, 0.1], { unlit: true }), dot = (x, y, z, s, mt, r) => n(m('sph', sphere(8)), mt || ink, [x, y, z], [0, 0, r || 0], s);
      const TX = 0.12, TY = -0.11, TZ = 0.3;
      switch (L.tats) {
        case 'tear': dot(TX - 0.01, TY, TZ, [0.008, 0.013, 0.004]); break; case 'tear2': dot(TX - 0.01, TY, TZ, [0.008, 0.013, 0.004]); dot(TX + 0.02, TY - 0.005, TZ - 0.005, [0.008, 0.013, 0.004]); break;
        case 'dots': for (let i = 0; i < 3; i++) dot(TX + 0.04 + (i === 1 ? 0.012 : 0) * 0, TY + 0.03 - i * 0.015 * (i === 1 ? 0 : 1) + (i === 1 ? 0.012 : 0), TZ - 0.02, [0.005, 0.005, 0.003]); break;
        case 'star': for (let k = 0; k < 5; k++) n(this.cone(), ink, [TX + 0.05, TY + 0.06, TZ - 0.03], [0, 0.4, k * 1.256], [0.008, 0.018, 0.002]); break;
        case 'cross': n(m('box', box(1, 1, 1)), ink, [TX, TY, TZ], [0, 0.3, 0], [0.004, 0.025, 0.002]); n(m('box', box(1, 1, 1)), ink, [TX, TY + 0.006, TZ], [0, 0.3, 0], [0.014, 0.004, 0.002]); break;
        case 'dollar': n(m('box', box(1, 1, 1)), ink, [-TX - 0.02, TY - 0.02, TZ - 0.01], [0, -0.3, 0.4], [0.025, 0.004, 0.002]); n(m('box', box(1, 1, 1)), ink, [-TX - 0.02, TY - 0.02, TZ - 0.01], [0, -0.3, 0], [0.003, 0.03, 0.002]); break;
        case 'flame': for (let k = 0; k < 3; k++) n(this.cone(), red, [TX + 0.06 + k * 0.012, TY + 0.06, TZ - 0.04], [0, 0.5, 0.2], [0.006, 0.025, 0.002]); break;
        case 'rose': dot(-TX - 0.03, TY - 0.03, TZ - 0.02, [0.016, 0.016, 0.004], red); dot(-TX - 0.03, TY - 0.055, TZ - 0.02, [0.004, 0.02, 0.003], this.mat([0.1, 0.45, 0.15], { unlit: true })); break;
        case 'heart': for (const q of [-1, 1]) dot(TX + q * 0.006, TY, TZ, [0.007, 0.01, 0.003], ink, q * 0.6); break;
        case 'bars': for (let k = 0; k < 3; k++) n(m('box', box(1, 1, 1)), ink, [TX + 0.07, TY + 0.06 - k * 0.012, TZ - 0.05], [0, 0.6, 0], [0.025, 0.004, 0.002]); break;
        case 'crown': for (let k = -1; k <= 1; k++) n(this.cone(), ink, [k * 0.02, 0.13, 0.34], [0, 0, 0], [0.008, 0.018, 0.002]); n(m('box', box(1, 1, 1)), ink, [0, 0.122, 0.34], [0, 0, 0], [0.05, 0.004, 0.002]); break;
        case 'ink': dot(TX - 0.01, TY, TZ, [0.008, 0.013, 0.004]); for (let k = 0; k < 5; k++) n(this.cone(), ink, [TX + 0.05, TY + 0.06, TZ - 0.03], [0, 0.4, k * 1.256], [0.008, 0.018, 0.002]); dot(-TX - 0.03, TY - 0.03, TZ - 0.02, [0.016, 0.016, 0.004], red); for (let k = -1; k <= 1; k++) n(this.cone(), ink, [k * 0.02, 0.13, 0.34], [0, 0, 0], [0.008, 0.018, 0.002]); break;
      }
    }
  };

  // ---------- piercings (for anybody) ----------
  const PIERCE_KINDS = [['nostril', 'Nose stud'], ['nostrilR', 'Nose stud (right)'], ['nosering', 'Nose ring'], ['septum', 'Septum ring'], ['bridge', 'Bridge bar'], ['brow', 'Eyebrow ring'], ['brow2', 'Eyebrow bars (both)'], ['labret', 'Labret (under the lip)'], ['monroe', 'Monroe (above the lip)'], ['lipring', 'Lip ring'], ['snake', 'Snake bites'], ['spider', 'Spider bites'], ['dimple', 'Cheek dimples'], ['helix', 'Ear cartilage rings'], ['industrial', 'Industrial bar'], ['tragus', 'Tragus studs'], ['stack', 'Ear stack (3 hoops)'], ['nose+brow', 'Nose ring + eyebrow'], ['septum+snake', 'Septum + snake bites'], ['full', 'Pierced up (all of it)']];
  const PIERCE_METALS = [['Silver', '#d9dde3'], ['Gold', '#d4af37'], ['Black', '#1b1b1f'], ['Rose gold', '#e8a08a'], ['Iced', '#e0f2fe']];
  const PIERCINGS = [['none', 'None', 'none', '', '', 0]];
  for (let b = 0; b < PIERCE_METALS.length; b++) for (let i = 0; i < PIERCE_KINDS.length; i++) PIERCINGS.push(['p' + i + '_' + b, PIERCE_METALS[b][0] + ' ' + PIERCE_KINDS[i][1].replace(/^./, c => c.toLowerCase()), 'w:' + PIERCE_KINDS[i][0], PIERCE_METALS[b][1], PIERCE_METALS[b][1], 150 + i * 20 + b * 40, 0]);
  for (let i = 0; i < 40; i++) { const L = LX[(i * 7) % LX.length], K = PIERCE_KINDS[i % PIERCE_KINDS.length], id = 'pb' + i; PIERCINGS.push([id, L[0] + ' ' + K[1].replace(/^./, c => c.toLowerCase()), 'w:' + K[0], L[2], L[1], 0, { ice: L[2] }, 0]); bagAdd('pierce', id, i); }
  for (let i = 0; i < 100; i++) { const bag = i >= 50, K = PIERCE_KINDS[(i * 3) % PIERCE_KINDS.length], id = 'pz' + i;
    if (bag) { const L = LX[(i * 11 + 3) % LX.length]; PIERCINGS.push([id, L[0] + ' ' + K[1].replace(/^./, c => c.toLowerCase()) + ' (bootleg)', 'w:' + K[0], L[2], L[1], 0, { ice: L[2] }, 0]); bagAdd('pierce', id, i - 50); }
    else { const M = PIERCE_METALS[i % 5]; PIERCINGS.push([id, 'Bootleg ' + M[0].toLowerCase() + ' ' + K[1].replace(/^./, c => c.toLowerCase()), 'w:' + K[0], M[1], M[1], 0, {}, 0]); }
    bootAdd('pierce', id); }
  A.PIERCINGS = PIERCINGS;
  W.prototype.animePierce = function (head, L) {
    const it = PIERCINGS.find(x => x[0] === L.pierce); if (!it || it[0] === 'none') return;
    const kinds = it[2].slice(2).split('+'), all = kinds[0] === 'full' ? ['nosering', 'brow', 'snake', 'septum', 'helix', 'labret'] : kinds;
    const m = this.m, M = this.mat(hex(it[3]), it.length > 7 && it[6].ice ? { toon: 2, spec: 3.9, shin: 320, outline: 0.0004 } : { toon: 2, spec: 2.8, shin: 160, outline: 0.001 }), n = (...a) => head.kids.push(this.node(...a));
    const stud = (p, r) => n(m('sph', sphere(8)), M, p, [0, 0, 0], [r || 0.008, r || 0.008, r || 0.008]);
    const ring = (p, rot, r) => n(m('pr', torus(1, 0.18, 18, 6)), M, [p[0], p[1] - (r || 0.012) * 0.6, p[2] + 0.004], [Math.PI / 2 + (rot[0] || 0) * 0, rot[1] * 0.5, rot[2] || 0], [r || 0.012, r || 0.012, r || 0.012]); // hoops face out and hang
    const bar = (p, rot, len) => n(m('cylc', cylinder(1, 1, 1, 6)), M, p, rot, [0.003, len, 0.003]);
    const EX = 0.278, EY = -0.125, EZ = -0.1;
    for (const k of all) switch (k) {
      case 'nostril': stud([0.024, -0.168, 0.285]); break; case 'nostrilR': stud([-0.024, -0.168, 0.285]); break;
      case 'nosering': ring([0.024, -0.172, 0.285], [0, 0.6, 0], 0.011); break;
      case 'septum': ring([0, -0.174, 0.292], [0, Math.PI / 2, 0], 0.012); break;
      case 'bridge': bar([-0.022, -0.085, 0.322], [0, 0, -Math.PI / 2], 0.044); stud([-0.024, -0.085, 0.322], 0.006); stud([0.024, -0.085, 0.322], 0.006); break;
      case 'brow': ring([0.17, -0.03, 0.28], [0, 0.7, 0.3], 0.012); break;
      case 'brow2': for (const s of [-1, 1]) { bar([s * 0.165, -0.045, 0.28], [0, 0, 0], 0.03); stud([s * 0.165, -0.045, 0.28], 0.005); stud([s * 0.165, -0.015, 0.28], 0.005); } break;
      case 'labret': stud([0, -0.262, 0.255]); break; case 'monroe': stud([0.035, -0.208, 0.262], 0.006); break;
      case 'lipring': ring([0.018, -0.25, 0.258], [0, 1.4, 0], 0.011); break;
      case 'snake': for (const s of [-1, 1]) ring([s * 0.03, -0.252, 0.255], [0, 1.4, 0], 0.009); break;
      case 'spider': for (const d of [0, 0.012]) stud([0.032 + d, -0.252, 0.254], 0.005); break;
      case 'dimple': for (const s of [-1, 1]) stud([s * 0.085, -0.215, 0.235], 0.007); break;
      case 'helix': for (const s of [1, -1]) for (let i = 0; i < 2; i++) ring([s * (EX + 0.012), EY + 0.11 + i * 0.03, EZ - 0.01], [0, 0, Math.PI / 2], 0.014); break;
      case 'industrial': for (const s of [1, -1]) bar([s * (EX + 0.01), EY + 0.12, EZ - 0.035], [Math.PI / 2 - 0.5, 0, 0], 0.07); break;
      case 'tragus': for (const s of [1, -1]) stud([s * (EX - 0.03), EY + 0.06, EZ + 0.05], 0.007); break;
      case 'stack': for (const s of [1, -1]) for (let i = 0; i < 3; i++) ring([s * (EX + 0.01), EY + 0.03 + i * 0.035, EZ - 0.012 - i * 0.004], [0, 0, Math.PI / 2], 0.012); break;
    }
  };
  // hook into the 3D build (after the face pieces)
  const oldFace = W.prototype.animeFace;
  W.prototype.animeFace = function (head, f, toon, boy) { if (oldFace) oldFace.call(this, head, f, toon, boy); };
  if (root.MAYA) { const b0 = root.MAYA.build; root.MAYA.build = function (world, look) { const P = b0.call(this, world, look), L = Object.assign({}, A.DEFAULT, look || {}); const head = P.parts.head, hold = head && head.kids.find(k => k.scl && Math.abs(k.scl[0] - 1.08 / 3.66) < 1e-3); if (hold) { if ((L.nose && L.nose !== 'none') || (L.lips && L.lips !== 'none')) world.animeNoseLips(hold, L); if ((L.glasses && L.glasses !== 'none') || (L.tats && L.tats !== 'none')) world.animeGlassesTats(hold, L); if (L.pierce && L.pierce !== 'none') world.animePierce(hold, L); } return P; }; }

  // ---------- who sits at the table ----------
  const BLACK_BOY = BOY.map(h => h[0]), BLACK_GIRL = GIRL.map(h => h[0]);
  const oldRandom = A.randomLook;
  A.randomLook = function (rnd) {
    rnd = rnd || Math.random; const L = oldRandom(rnd), pk = a => a[Math.floor(rnd() * a.length)];
    if (rnd() < 0.7) { L.skin = pk(DEEP); L.hair = pk(L.g === 'boy' ? BLACK_BOY : BLACK_GIRL); L.hairColor = rnd() < 0.75 ? pk([0, 0, 1, 2]) : L.hairColor; }
    else { L.skin = Math.floor(rnd() * A.SKIN.length); }
    L.nose = 'none'; L.lips = 'none'; // computer players keep the model's own nose and mouth
    // gold in the mouth: grills, gold fronts, a gold tooth
    if (rnd() < 0.3) L.glasses = pk(GLASSES.slice(1).filter(x => !x[6] || x[6] === L.g))[0];
    if (rnd() < 0.25) L.tats = pk(TATS.slice(1))[0];
    L.pierce = rnd() < 0.3 ? pk(PIERCINGS.slice(1))[0] : 'none';
    if (L.g === 'boy') L.earSide = pk(['left', 'left', 'right', 'both']);
    if (rnd() < 0.55 && root.WARDROBE) L.face = pk(['f0_0', 'f1_0', 'f3_0', 'f0_2', 'f1_2', 'f3_0', 'f1_0']);
    return L;
  };
  root.CULTURE = { NOSES, LIPS, DEEP, GLASSES, TATS };
})(window);
