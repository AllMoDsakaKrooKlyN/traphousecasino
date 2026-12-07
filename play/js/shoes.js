/* Shoes: 100 pairs of sports sneakers. Classic basketball high-top looks in all kinds of colorways, our own designs and names
   (no brand logos, no brand names). Every pair costs Suspicious Bags. They're painted right onto the feet of your avatar. */
(function (root) {
  'use strict';
  const BG = root.BAGS, WR = root.WARDROBE; if (!WR) return;
  // style: how the panels are laid out (toe, heel, collar, side wing, sole, speckle, shine)
  const STYLES = [['hightop', 'Hi-top'], ['cement', 'Cracked-print'], ['patent', 'Patent shine'], ['colorblock', 'Color-block'], ['blacktoe', 'Dark-toe'], ['shatter', 'Shattered'], ['suede', 'Suede'], ['elephant', 'Crackle-print'], ['retro', 'Retro low'], ['gradient', 'Fade']];
  // colorways: [name, base, accent, sole]
  const CW = [['Block Bred', '#111111', '#c8102e', '#f2f2f2'], ['Hometown', '#f4f4f4', '#c8102e', '#f4f4f4'], ['Royal Hood', '#111111', '#1d4ed8', '#f4f4f4'], ['Grape Juice', '#f4f4f4', '#6b21a8', '#16a34a'], ['Carolina Sky', '#f4f4f4', '#7cb9e8', '#f4f4f4'],
    ['Smoke Gray', '#9ca3af', '#f4f4f4', '#f4f4f4'], ['Wheat Work-boot', '#c08a3e', '#5a3a1a', '#3a2a1a'], ['Blackout', '#0b0b0b', '#1f1f1f', '#0b0b0b'], ['Snow White', '#f8fafc', '#e5e7eb', '#f8fafc'], ['Fire Red', '#f4f4f4', '#ef4444', '#111111'],
    ['Mint Money', '#f4f4f4', '#2ecc71', '#f4f4f4'], ['Gold Rush', '#111111', '#ffcc33', '#ffcc33'], ['Taxi Cab', '#111111', '#facc15', '#f4f4f4'], ['Sunset', '#f97316', '#ec4899', '#f4f4f4'], ['Cool Gray Cement', '#cbd5e1', '#475569', '#f4f4f4'],
    ['Pine Block', '#14532d', '#f4f4f4', '#f4f4f4'], ['Infra Heat', '#111111', '#fb7185', '#f4f4f4'], ['Navy Night', '#0f172a', '#e2e8f0', '#f4f4f4'], ['Pink Smoke', '#f9a8d4', '#f4f4f4', '#f4f4f4'], ['Ice Blue Sole', '#f4f4f4', '#111111', '#9ad8ff']];
  const SHOES = [['none', 'Plain black kicks', '', '#1d1d24', '#1d1d24', '#1d1d24']];
  for (let i = 0; i < 100; i++) { const st = STYLES[i % 10], cw = CW[(i * 7 + Math.floor(i / 10)) % CW.length], id = 'sk' + i;
    SHOES.push([id, cw[0] + ' ' + st[1] + ' ' + (i % 3 === 0 ? 'Hi' : i % 3 === 1 ? 'Mid' : 'OG'), st[0], cw[1], cw[2], cw[3]]); if (BG) BG.add('shoes', id, 2 + (i % 10 < 3 ? 0 : i % 10 < 7 ? 1 : 3) + Math.floor(i / 25)); }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), mix = (a, b, t) => a.map((v, i) => v * (1 - t) + b[i] * t);
  // X: across the body (feet sit around ±0.08), Y: height (the shoe is Y < 0.085), Z: front (+) and back (-)
  function color(id, X, Y, Z) {
    const s = SHOES.find(x => x[0] === id); if (!s || s[0] === 'none') return null;
    const st = s[2], A = hex(s[3]), B = hex(s[4]), SOLE = hex(s[5]), ax = Math.abs(X), side = ax > 0.105 || ax < 0.055, h = Math.sin(X * 913.1 + Y * 1771.3 + Z * 2311.7) * 43758.5453 % 1, n = Math.abs(h);
    if (Y < 0.016) return st === 'retro' ? mix(SOLE, [1, 1, 1], 0.2) : SOLE; // the sole
    if (Y < 0.022) return st === 'gator' ? mix(A, [0, 0, 0], 0.3) : B; // the midsole line (dress shoes have none)
    const toe = Z > 0.035, heel = Z < -0.02, collar = Y > (st === 'retro' ? 0.05 : 0.068);
    if (st === 'cement' || st === 'elephant') { if (toe || heel) return n < (st === 'cement' ? 0.35 : 0.5) ? mix(B, [0.1, 0.1, 0.1], 0.6) : B; return collar ? B : A; }
    if (st === 'gator') { const u = (Z * 160) % 1, v = (X * 160) % 1; return Math.hypot(u - 0.5, v - 0.5) < 0.32 ? A : mix(A, [0, 0, 0], 0.3); }
    if (st === 'blacktoe') return toe ? hex('#111111') : collar || heel ? B : A;
    if (st === 'colorblock') return toe ? A : heel ? B : side && Y > 0.04 ? B : A;
    if (st === 'shatter') return Y + (n - 0.5) * 0.02 > 0.05 ? B : A;
    if (st === 'gradient') return mix(A, B, Math.min(1, Math.max(0, (Y - 0.02) / 0.06)));
    if (st === 'patent') return toe || (Y < 0.04) ? mix(A, [1, 1, 1], 0.15 + 0.15 * Math.max(0, Math.sin(Z * 90))) : B;
    if (st === 'suede') return mix(collar ? B : A, [0, 0, 0], n * 0.12);
    // hightop / retro: base all over, accent on the heel, the collar and a wing on the side
    if (collar || heel) return B; if (side && Y > 0.035 && Y < 0.06 && Z > -0.01 && Z < 0.03) return B; return A;
  }
  // the 3D sneaker that sits on each foot (in the foot's own units: x across, y up, z toward the toes; the ground is at y = -0.076)
  if (root.WORLD && root.G3) { const { box, sphere, cylinder } = root.G3, PW = root.WORLD.World.prototype;
    PW.animeShoes = function (g, id, toon, side) {
      const s = SHOES.find(x => x[0] === id); if (!s || s[0] === 'none') return; const st = s[2];
      if (st === 'gator') { // a real dress shoe: low, long pointed toe, gator scales, leather sole, a little heel
        g.scl = [0.78, 1, 0.92]; const m = this.m, G0 = -0.076, tex = this.canvasTex('gatorSkin' + s[3], 128, 128, (x, w, h) => { x.fillStyle = s[3]; x.fillRect(0, 0, w, h); for (let r = 0; r < 10; r++) for (let c = 0; c < 8; c++) { const cx = c * 16 + (r % 2) * 8, cy = r * 13; x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(cx, cy, 7, 5.5, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(cx - 1.5, cy - 1.5, 4, 3, 0, 0, 7); x.fill(); } });
        const SK = this.mat([1, 1, 1], { tex, toon: 2, spec: 1.6, shin: 120, outline: 0.0015 }), SOL = toon(s[5], { spec: 0.4, outline: 0.0015 }), TR = toon(s[4], { spec: 2.5, shin: 200, outline: 0 }), n = (mesh, mt, p, sc) => g.kids.push(this.node(mesh, mt, p, [0, 0, 0], sc)), bx = (mt, p, sc) => n(m('box', box(1, 1, 1)), mt, p, sc);
        const sp = (mt, p, sc) => n(m('sph', sphere(14)), mt, p, sc);
        bx(SOL, [0, G0 + 0.006, 0.0], [0.064, 0.012, 0.13]); sp(SOL, [0, G0 + 0.006, 0.085], [0.032, 0.006, 0.085]); bx(SOL, [0, G0 + 0.012, -0.052], [0.058, 0.024, 0.03]); // the leather sole follows the shoe out to the point, and a stacked heel
        sp(SK, [0, G0 + 0.022, 0.035], [0.031, 0.03, 0.1]); sp(SK, [0, G0 + 0.03, -0.035], [0.031, 0.034, 0.036]); sp(SK, [0, G0 + 0.02, 0.11], [0.026, 0.016, 0.062]); // the vamp, the heel cup and the long toe, all rounded
        bx(TR, [0, G0 + 0.05, 0.05], [0.036, 0.005, 0.01]); sp(TR, [-0.019, G0 + 0.05, 0.05], [0.004, 0.004, 0.004]); sp(TR, [0.019, G0 + 0.05, 0.05], [0.004, 0.004, 0.004]); // the gold horsebit
        return; }
      g.scl = [0.78, 1, 0.92]; // narrower so the two shoes never touch
      const _u = 0, m = this.m, n = (mesh, mt, p, r, sc) => g.kids.push(this.node(mesh, mt, p, r || [0, 0, 0], sc)), bx = (mt, p, sc, r) => n(m('box', box(1, 1, 1)), mt, p, r, sc);
      const pat = st === 'patent', A = toon(s[3], { spec: pat ? 3.2 : 0.5, shin: pat ? 220 : 30, outline: 0.0015 }), B = toon(s[4], { spec: 0.6, shin: 40, outline: 0.0015 }), SO = toon(s[5], { spec: 0.4, outline: 0.0015 }), LACE = toon(st === 'blacktoe' || s[3] === '#0b0b0b' ? '#2a2a2a' : '#f4f4f4', { outline: 0 });
      const G0 = -0.076, toeM = st === 'blacktoe' ? toon('#111111', { spec: 0.6 }) : st === 'cement' || st === 'elephant' || st === 'colorblock' ? B : A, heelM = st === 'hightop' || st === 'retro' || st === 'cement' || st === 'elephant' || st === 'colorblock' ? B : A;
      bx(SO, [0, G0 + 0.008, 0.045], [0.07, 0.014, 0.2]); bx(B, [0, G0 + 0.018, 0.045], [0.072, 0.005, 0.202]); // sole + midsole stripe
      bx(A, [0, G0 + 0.034, 0.025], [0.066, 0.03, 0.15]); n(m('sph', sphere(12)), toeM, [0, G0 + 0.027, 0.098], [0, 0, 0], [0.033, 0.019, 0.042]); // the upper and the toe box
      bx(heelM, [0, G0 + 0.04, -0.045], [0.068, 0.046, 0.04]); // heel counter
      if (st !== 'retro') { n(m('cylc', cylinder(1, 1, 1, 16)), st === 'gradient' ? B : A, [0, G0 + 0.07, -0.01], [0, 0, 0], [0.036, 0.055, 0.038]); n(m('cylc', cylinder(1, 1, 1, 16)), B, [0, G0 + 0.1, -0.01], [0, 0, 0], [0.039, 0.007, 0.041]); } // high collar
      for (const sx of [-1, 1]) bx(st === 'shatter' || st === 'colorblock' || st === 'hightop' ? B : A, [sx * 0.034, G0 + 0.043, 0.015], [0.003, 0.026, 0.07], [0, 0, 0]); // side wings
      for (let i = 0; i < 5; i++) bx(LACE, [0, G0 + 0.051 + i * 0.004, 0.07 - i * 0.018], [0.034, 0.004, 0.005]); // laces up the front
      bx(B, [0, G0 + 0.09, -0.05], [0.02, 0.03, 0.006]); // the pull tab
      if (st === 'cement' || st === 'elephant') for (let i = 0; i < 10; i++) { const a2 = i * 2.4; n(m('sph6', sphere(6)), toon('#1a1a1a', { outline: 0 }), [Math.sin(a2) * 0.03, G0 + 0.03 + (i % 3) * 0.005, 0.1 + Math.cos(a2) * 0.02], [0, 0, 0], [0.006, 0.003, 0.006]); }
    }; }
  WR.SHOES = SHOES; WR.shoeColor = color;
  root.SHOES = { SHOES, color };
})(window);
