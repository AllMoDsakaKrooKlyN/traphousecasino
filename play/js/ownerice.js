/* The owner's own ice: nobody else can wear these (they never show in anyone else's closet, and nothing can sell or drop them).
   The big one is a 54mm fully iced gold Cuban (the chunkiest chain in the game by far). The hand piece is a matching
   iced Cuban bracelet with a four-finger ring across the knuckles of the same hand. */
(function (root) {
  'use strict';
  const BL = root.BOOTLEG, AN = root.ANIME, WR = root.WARDROBE; if (!BL || !AN || !WR || !root.WORLD || !root.G3) return;
  const { sphere, torus, box, cylinder } = root.G3, P = root.WORLD.World.prototype;
  const GOLD = '#f5c542', ICE = '#eaf8ff', T = root.__OI || {};
  const v = (k, d) => (T[k] !== undefined ? T[k] : d);

  // ---------- the chain ----------
  AN.NECKLACES.push(['own_big', '👑 The Big One · 54mm iced gold Cuban', 'w:ownbig:', GOLD, ICE, 0, { metal: GOLD, ice: ICE }, 0]);
  BL.hide('necklace', 'own_big');
  const oldNeck = P.animeNecklace;
  P.animeNecklace = function (body, nk, toon, w) {
    if (!nk || nk[2] !== 'w:ownbig:') return oldNeck.apply(this, arguments);
    const m = this.m, n = (...a) => body.kids.push(this.node(...a)), girl = (w || 1) < 1;
    const MT = toon(GOLD, { spec: 3.4, shin: 240, outline: 0.004 }), IC = toon(ICE, { spec: 4, shin: 340, outline: 0 }), DK = toon('#b8860b', { spec: 2.4, shin: 160, outline: 0 });
    // the path the chain lies on: around the neck, then down and out over the chest
    const cy = v('cy', 1.665), rx = v('rx', 0.2) * (girl ? 0.97 : 1), rz = v('rz', 0.235), tilt = v('tilt', 0.62), cz = v('cz', 0.03), N = v('links', 26);
    const at = a => { const c = Math.cos(a); return [Math.sin(a) * rx, cy - c * rz * Math.sin(tilt), c * rz * Math.cos(tilt) + cz]; };
    // everything lies in one tilted ring around the neck; each link has its own little frame (z along the chain, y off the chest)
    const G = this.group([0, cy, cz], [tilt, 0, 0]); body.kids.push(G);
    G.kids.push(this.node(m('obT', torus(1, v('th', 0.1), 48, 10)), DK, [0, -0.004, 0], [0, 0, 0], [rx, v('sy', 0.14), rz])); // gold underneath, no gaps
    const LW = v('lw', 0.05), LH = v('lh', 0.04), LD = v('ld', 0.016), roll = v('roll', 0.5), ST = v('st', 0.0068);
    for (let i = 0; i < N; i++) {
      const a = -Math.PI + (i + 0.5) / N * Math.PI * 2, front = Math.cos(a) > v('back', -0.35);
      const yaw = Math.atan2(Math.cos(a) * rx, -Math.sin(a) * rz), Lg = this.group([Math.sin(a) * rx, 0, Math.cos(a) * rz], [0, yaw, 0]);
      const In = this.group([0, 0, 0], [0, 0, roll * Math.max(0, Math.cos(a))]); Lg.kids.push(In); G.kids.push(Lg);
      const k = (...q) => In.kids.push(this.node(...q));
      k(m('sph', sphere(14)), MT, [0, 0, 0], [0, 0, 0], [LW, LD, LH]);
      if (!front) continue;
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = (c - 2) / 2 * LW * 0.78, z = (r - 1.5) / 1.5 * LH * 0.68, e = 1 - (x * x) / (LW * LW) - (z * z) / (LH * LH);
        if (e > 0.05) k(m('sph6', sphere(6)), IC, [x, LD * Math.sqrt(e) + 0.001, z], [0, 0, 0], [ST, ST * 0.75, ST]); }
      k(m('box', box(1, 1, 1)), MT, [0, LD * 0.55, LH * 0.98], [0, 0, 0], [LW * 1.35, 0.006, 0.006]); // the seam to the next link
    }
  };

  // ---------- the hand: matching iced Cuban bracelet + four-finger ring ----------
  const WB = WR.WR_BUILDS.length; WR.WR_BUILDS.push(['Owner', 0, ICE, [v('side', 1)], '', 1, 0, 1.5]);
  WR.WRIST.push(['own_hand', '👑 Matching iced Cuban bracelet + four-finger ring', 'w:ownhand:' + WB, GOLD, ICE, 0, { metal: GOLD, ice: ICE }, 0]);
  BL.hide('wrist', 'own_hand');
  const oldWrist = P.animeWrist;
  P.animeWrist = function (g, it, toon, side) {
    if (!it || !/^w:ownhand:/.test(it[2] || '')) return oldWrist.apply(this, arguments);
    if (side !== v('side', 1)) return; if (root.__OI) root.__OIhand = g;
    const m = this.m, n = (...a) => g.kids.push(this.node(...a));
    const MT = toon(GOLD, { spec: 3.4, shin: 240, outline: 0.0008 }), IC = toon(ICE, { spec: 4, shin: 340, outline: 0 });
    g.scl = [0.48, 0.44, 0.48];
    // the bracelet: thick gold band with three rows of stones all the way around
    const X = -side * v('bx', 0), R = v('br', 0.03);
    n(m('ownB', torus(1, 0.42, 32, 10)), MT, [X, 0, 0], [0, 0, Math.PI / 2], [R, R, R]);
    for (let row = -1; row <= 1; row++) for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, rr = R * (1.3 - Math.abs(row) * 0.12);
      n(m('sph6', sphere(6)), IC, [X + row * 0.011 * -side, Math.sin(a) * rr, Math.cos(a) * rr], [0, 0, 0], [0.0052, 0.0052, 0.0052]); }
    // the four-finger ring: one slab across the knuckles, a band under each finger, stones across the face
    const FX = side * v('fx', 0.13), FY = v('fy', 0.0), FZ = v('fz', 0.0), FS = v('fs', 0.012), FW = v('fw', 0.065), FH = v('fh', 0.024), FT = v('ft', 0.012), FYF = v('fyf', 0.022);
    n(m('box', box(1, 1, 1)), MT, [FX, FY + FYF, FZ], [0, 0, 0], [FH, FT, FW]); // the face sits on the back of the fingers
    for (let f = 0; f < 4; f++) { const z = FZ + (f - 1.5) * FW / 4; n(m('ownR', torus(1, 0.22, 20, 6)), MT, [FX, FY, z], [0, 0, Math.PI / 2], [FS, FS * v('fyr', 1.25), FS]); }
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) n(m('sph6', sphere(6)), IC, [FX + (r - 0.5) * FH * 0.5, FY + FYF + FT * 0.55, FZ + (i - 5.5) * FW / 12], [0, 0, 0], [0.0055, 0.0055, 0.0055]);
  };
})(window);
