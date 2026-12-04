/* Anime-style players: original boys and girls drawn here (no picture files), with 50 hats, 50 earrings and 50 necklaces. */
(function (root) {
  const W = 512, H = 768;
  const SKIN = ['#fde3d3', '#f9d4bd', '#f1c09f', '#e2a67c', '#c98a5f', '#a86b45', '#82502f', '#5e3820'];
  const HAIRC = ['#1b1b24', '#3a2a22', '#6b4126', '#b07a3c', '#f1d38a', '#f4f1ec', '#c7cbe0', '#e8a7c8', '#ff5d8f', '#c7356b', '#8a5cf6', '#5b7cfa', '#3fb6ff', '#5fe0c8', '#3fbf6a', '#ff8a3d', '#e23b3b', '#9b1d2e', '#2b3a67', '#7d8597'];
  const EYEC = ['#7a3e1d', '#3b6ea8', '#3f8a4a', '#8a5cf6', '#d23b6a', '#e0a31b', '#2bb3c0', '#9aa3b5', '#c3283b', '#46d1ff'];
  const OUTC = ['#1c1f2b', '#f4f5f8', '#d62839', '#2463eb', '#16a34a', '#f59e0b', '#7c3aed', '#ec4899', '#0ea5e9', '#6b4226', '#6b7280', '#0f766e', '#facc15', '#fb7185', '#111827', '#9333ea'];
  // top-tier dyes (Suspicious Bags) and the bootleg man's own colors (index 20+)
  if (root.BAGS) { const HB = [['Platinum blonde', '#f4f1e4'], ['24k gold', '#ffcc33'], ['Rose gold', '#f0a98f'], ['Chrome silver', '#dfe5ec'], ['Diamond white', '#ffffff'], ['Ruby red', '#c4102b'], ['Sapphire', '#1d4fd8'], ['Emerald', '#08965a'], ['Amethyst', '#8b46d6'], ['Black diamond', '#2a2d36'],
      ['Pink diamond', '#ffb3d6'], ['Canary', '#ffe23a'], ['Ice blue', '#bfe9ff'], ['Blood orange', '#ff4d1a'], ['Tanzanite', '#4d5bd1'], ['Champagne', '#f3d9a8'], ['Opal', '#bfe3dc'], ['Jade', '#00a86b'], ['Onyx', '#0d0d10'], ['Pearl', '#f8f5ee']];
    const HBN = root.HAIR_NAMES = root.HAIR_NAMES || {};
    for (let i = 0; i < 40; i++) { const h = HB[i % 20], k = i < 20 ? h[1] : h[1].replace(/[0-9a-f]{2}$/i, x => ((parseInt(x, 16) + 40) % 256).toString(16).padStart(2, '0')); HBN[HAIRC.length] = h[0] + (i < 20 ? '' : ' (shine)'); BAGS.add('hairColor', HAIRC.length, BAGS.tier(i)); HAIRC.push(k); }
    for (let i = 0; i < 100; i++) { const bag = i >= 50, h = HB[(i * 7) % 20], r = (i * 97) % 255, c = bag ? h[1].replace(/^#(..)/, (q, x) => '#' + ((parseInt(x, 16) + i) % 256).toString(16).padStart(2, '0')) : '#' + [r, (i * 53) % 255, (i * 151) % 255].map(v => v.toString(16).padStart(2, '0')).join('');
      HBN[HAIRC.length] = (bag ? h[0] + ' (bootleg)' : 'Bootleg dye #' + (i + 1)); if (root.BOOTLEG) BOOTLEG.add('hairColor', HAIRC.length, bag ? 0 : 6000 + i * 100); if (bag) BAGS.add('hairColor', HAIRC.length, BAGS.tier(i - 50)); HAIRC.push(c); } }
  const BOY_HAIR = [['spiky', 'Spiky'], ['messy', 'Messy'], ['undercut', 'Undercut'], ['slick', 'Slicked back'], ['wolf', 'Wolf cut'], ['tied', 'Long, tied back'], ['curtain', 'Curtain bangs'], ['buzz', 'Short']];
  const GIRL_HAIR = [['bob', 'Bob'], ['long', 'Long and straight'], ['twin', 'Twin tails'], ['pony', 'Ponytail'], ['hime', 'Hime cut'], ['short', 'Short and messy'], ['side', 'Side tail'], ['buns', 'Space buns']];
  const OUTFITS = [['tech', 'Techwear jacket'], ['school', 'School uniform'], ['hoodie', 'Hoodie'], ['track', 'Track jacket'], ['kimono', 'Kimono'], ['suit', 'Sharp suit'], ['leather', 'Leather jacket'], ['tee', 'T-shirt'], ['sailor', 'Sailor top'], ['armor', 'Hero armor']];

  // ---------- 50 hats, 50 earrings, 50 necklaces (type × color, each with a name and price) ----------
  const PAL = [['Crimson', '#d62839'], ['Navy', '#1e3a8a'], ['Gold', '#f2c14e'], ['Silver', '#cfd6e0'], ['Black', '#16161c'], ['White', '#f4f4f6'], ['Pink', '#f472b6'], ['Mint', '#5fe0c8'], ['Violet', '#8b5cf6'], ['Sky', '#38bdf8'], ['Forest', '#15803d'], ['Sunset', '#fb923c'], ['Ruby', '#be123c'], ['Ice', '#bae6fd'], ['Neon', '#a3e635']];
  function makeSet(types, n, basePrice) {
    const out = [['none', 'None', 'none', '', '', 0]];
    let i = 0;
    while (out.length < n + 1) {
      const t = types[i % types.length], c = PAL[(i * 7 + Math.floor(i / types.length) * 3) % PAL.length], c2 = PAL[(i * 3 + 5) % PAL.length];
      out.push([t[0] + i, c[0] + ' ' + t[1], t[0], c[1], c2[1], basePrice + (t[2] || 0) + (i % 5) * 60]);
      i++;
    }
    return out;
  }
  const HATS = makeSet([['cap', 'cap', 0], ['beanie', 'beanie', 0], ['beret', 'beret', 80], ['cat', 'cat ears', 200], ['bunny', 'bunny ears', 200], ['crown', 'crown', 900], ['tiara', 'tiara', 700], ['phones', 'headphones', 300], ['bandana', 'bandana', 50], ['witch', 'witch hat', 400], ['horns', 'horns', 500], ['halo', 'halo', 800], ['goggles', 'goggles', 250], ['flower', 'flower clip', 100], ['ribbon', 'hair ribbon', 100], ['tophat', 'top hat', 450], ['visor', 'visor', 150]], 50, 150);
  const EARRINGS = makeSet([['stud', 'studs', 0], ['hoop', 'hoops', 50], ['drop', 'drops', 100], ['star', 'stars', 150], ['moon', 'moons', 150], ['cross', 'crosses', 120], ['feather', 'feathers', 180], ['chain', 'chain drops', 200], ['gem', 'gems', 300], ['heart', 'hearts', 150], ['bolt', 'lightning bolts', 220], ['cuff', 'ear cuffs', 160]], 50, 120);
  const NECKLACES = makeSet([['chain', 'chain', 0], ['choker', 'choker', 50], ['heart', 'heart pendant', 150], ['star', 'star pendant', 150], ['moon', 'moon pendant', 150], ['pearls', 'pearls', 400], ['bell', 'bell choker', 200], ['tags', 'dog tags', 180], ['gem', 'gem pendant', 350], ['key', 'key pendant', 220], ['beads', 'bead string', 100], ['skull', 'skull pendant', 260], ['cross', 'cross pendant', 200]], 50, 150);
  const find = (L, id) => L.find(x => x[0] === id) || L[0];
  // guy stuff is guy stuff, girl stuff is girl stuff (types; anything not listed is for both)
  const GIRL_ONLY = { hat: ['tiara', 'bunny', 'cat', 'flower', 'ribbon'], earrings: ['drop', 'star', 'moon', 'feather', 'heart', 'gem', 'chain'], necklace: ['choker', 'heart', 'pearls', 'bell', 'star', 'moon'], outfit: ['sailor', 'school', 'kimono'] };
  const BOY_ONLY = { hat: [], earrings: [], necklace: ['tags'], outfit: ['suit', 'armor'] };
  function fits(kind, id, g) {
    if (!id || id === 'none') return true;
    const L = { hat: HATS, earrings: EARRINGS, necklace: NECKLACES }[kind], type = L ? (L.find(x => x[0] === id) || [])[2] : id;
    if (g === 'boy' && (GIRL_ONLY[kind] || []).includes(type)) return false;
    if (g === 'girl' && (BOY_ONLY[kind] || []).includes(type)) return false;
    return true;
  }
  function fixLook(L) { for (const k of ['hat', 'earrings', 'necklace']) if (!fits(k, L[k], L.g)) L[k] = 'none'; if (!fits('outfit', L.outfit, L.g)) L.outfit = L.g === 'boy' ? 'hoodie' : 'tee'; return L; }

  const BOY_NAMES = ['Kaito', 'Ren', 'Sora', 'Haru', 'Jin', 'Ryo', 'Daichi', 'Kenji', 'Akira', 'Riku', 'Shin', 'Takeo', 'Dre', 'Marcus', 'Leo', 'Zane'];
  const GIRL_NAMES = ['Yuna', 'Hana', 'Mika', 'Aiko', 'Rin', 'Sakura', 'Emi', 'Nami', 'Kira', 'Luna', 'Mei', 'Suki', 'Nia', 'Imani', 'Zoe', 'Aria'];
  function randomLook(rnd) {
    rnd = rnd || Math.random; const pick = a => a[Math.floor(rnd() * a.length)];
    const g = rnd() < 0.5 ? 'boy' : 'girl';
    return { anime: 1, g, skin: Math.floor(rnd() * 8), hair: pick(g === 'boy' ? BOY_HAIR : GIRL_HAIR)[0], hairColor: Math.floor(rnd() * HAIRC.length), eyes: Math.floor(rnd() * EYEC.length), eyeStyle: Math.floor(rnd() * 3),
      outfit: pick(OUTFITS.filter(o => fits('outfit', o[0], g)))[0], color: Math.floor(rnd() * OUTC.length), color2: Math.floor(rnd() * OUTC.length), hat: rnd() < 0.45 ? pick(HATS.slice(1).filter(x => fits('hat', x[0], g)))[0] : 'none', earrings: rnd() < 0.5 ? pick(EARRINGS.slice(1).filter(x => fits('earrings', x[0], g)))[0] : 'none', necklace: rnd() < 0.5 ? pick(NECKLACES.slice(1).filter(x => fits('necklace', x[0], g)))[0] : 'none', mouth: Math.floor(rnd() * 3) };
  }
  const DEFAULT = { anime: 1, g: 'girl', skin: 1, hair: 'bob', hairColor: 6, eyes: 7, eyeStyle: 0, outfit: 'tech', color: 1, color2: 0, hat: 'none', earrings: 'none', necklace: 'none', mouth: 1 };
  const nameFor = (look, rnd) => { const L = look.g === 'boy' ? BOY_NAMES : GIRL_NAMES; return L[Math.floor((rnd || Math.random)() * L.length)]; };

  // ---------- drawing helpers ----------
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.max(0, Math.min(255, Math.round(r * k))); g = Math.max(0, Math.min(255, Math.round(g * k))); b = Math.max(0, Math.min(255, Math.round(b * k))); return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1); };
  const mix = (a, b, k) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16); const c = i => Math.round(((A >> i) & 255) * (1 - k) + ((B >> i) & 255) * k); return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); };
  function fillLine(x, fill, line, lw) { x.fillStyle = fill; x.fill(); x.lineWidth = lw || 4; x.strokeStyle = line; x.lineJoin = 'round'; x.lineCap = 'round'; x.stroke(); }
  function strand(x, x0, y0, x1, y1, w, bend) { // a pointed lock of hair from (x0,y0) to the tip (x1,y1)
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2;
    x.moveTo(x0 - w, y0); x.quadraticCurveTo(mx - w * 0.6, my, x1, y1); x.quadraticCurveTo(mx + w * 0.6, my, x0 + w, y0);
  }

  // ---------- the character ----------
  function draw(look, opts) {
    const L = Object.assign({}, DEFAULT, look || {}); opts = opts || {};
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.translate(0, 96);
    const skin = SKIN[L.skin] || SKIN[1], skinS = shade(skin, 0.86), skinL = shade(skin, 0.62);
    const hair = HAIRC[L.hairColor] || HAIRC[0], hairS = shade(hair, 0.72), hairL = shade(hair, 0.45), hairHi = mix(hair, '#ffffff', 0.45);
    const out1 = OUTC[L.color] || OUTC[0], out2 = OUTC[L.color2] || OUTC[1];
    const girl = L.g === 'girl', cx = 256, hy = 262;
    const headOn = () => { x.save(); x.translate(cx, 372); x.scale(1.32, 1.32); x.translate(-cx, -372); };
    // back hair (behind everything)
    headOn(); x.beginPath();
    if (girl && ['long', 'hime'].includes(L.hair)) { x.moveTo(150, 230); x.quadraticCurveTo(120, 480, 150, 640); x.lineTo(362, 640); x.quadraticCurveTo(392, 480, 362, 230); }
    else if (girl && L.hair === 'twin') { for (const s of [-1, 1]) { x.moveTo(cx + s * 100, 200); x.quadraticCurveTo(cx + s * 190, 330, cx + s * 170, 600); x.quadraticCurveTo(cx + s * 140, 420, cx + s * 80, 230); } }
    else if (girl && L.hair === 'pony') { x.moveTo(300, 150); x.quadraticCurveTo(420, 220, 380, 520); x.quadraticCurveTo(350, 330, 290, 200); }
    else if (girl && L.hair === 'side') { x.moveTo(320, 200); x.quadraticCurveTo(410, 330, 370, 560); x.quadraticCurveTo(340, 380, 300, 240); }
    else if (!girl && L.hair === 'tied') { x.moveTo(250, 160); x.quadraticCurveTo(330, 260, 300, 470); x.quadraticCurveTo(280, 300, 230, 200); }
    else { x.moveTo(160, 240); x.quadraticCurveTo(150, 330, 170, 360); x.lineTo(342, 360); x.quadraticCurveTo(362, 330, 352, 240); }
    fillLine(x, hairS, hairL, 4 / 1.32); x.restore();
    // body / outfit
    drawOutfit(x, L, out1, out2, skin, skinS);
    // neck
    x.beginPath(); x.moveTo(cx - 28, 330); x.lineTo(cx - 30, 410); x.quadraticCurveTo(cx, 425, cx + 30, 410); x.lineTo(cx + 28, 330); fillLine(x, skin, skinL, 3);
    x.beginPath(); x.moveTo(cx - 28, 340); x.quadraticCurveTo(cx, 380, cx + 28, 340); x.lineTo(cx + 28, 330); x.lineTo(cx - 28, 330); x.fillStyle = skinS; x.fill();
    drawNecklace(x, find(NECKLACES, L.necklace));
    headOn();
    // face
    x.beginPath();
    x.moveTo(cx - 92, hy - 40); x.bezierCurveTo(cx - 98, hy + 30, cx - 70, hy + 80, cx - 18, hy + 102); x.quadraticCurveTo(cx, hy + 110, cx + 18, hy + 102);
    x.bezierCurveTo(cx + 70, hy + 80, cx + 98, hy + 30, cx + 92, hy - 40); x.bezierCurveTo(cx + 90, hy - 140, cx - 90, hy - 140, cx - 92, hy - 40);
    fillLine(x, skin, skinL, 4);
    // ears
    for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 94, hy + 14, 13, 22, s * 0.2, 0, Math.PI * 2); fillLine(x, skin, skinL, 3); }
    drawEarrings(x, find(EARRINGS, L.earrings), cx, hy);
    // blush
    if (girl || L.mouth === 2) { for (const s of [-1, 1]) { const g = x.createRadialGradient(cx + s * 52, hy + 58, 2, cx + s * 52, hy + 58, 26); g.addColorStop(0, 'rgba(255,110,140,.45)'); g.addColorStop(1, 'rgba(255,110,140,0)'); x.fillStyle = g; x.fillRect(cx + s * 52 - 30, hy + 30, 60, 56); } }
    // eyes
    drawEyes(x, L, cx, hy + 22, girl, opts.blink);
    // nose + mouth
    x.strokeStyle = skinL; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 4, hy + 52); x.lineTo(cx + 1, hy + 64); x.stroke();
    x.beginPath(); x.strokeStyle = '#7a2d2d'; x.lineWidth = 3.5;
    if (L.mouth === 0) { x.moveTo(cx - 12, hy + 84); x.lineTo(cx + 10, hy + 83); x.stroke(); }
    else if (L.mouth === 1) { x.moveTo(cx - 15, hy + 80); x.quadraticCurveTo(cx, hy + 92, cx + 15, hy + 80); x.stroke(); }
    else { x.moveTo(cx - 16, hy + 78); x.quadraticCurveTo(cx, hy + 100, cx + 16, hy + 78); x.closePath(); x.fillStyle = '#a8323f'; x.fill(); x.stroke(); }
    // front hair: bangs and side locks
    drawFrontHair(x, L, cx, hy, hair, hairS, hairL, hairHi, girl);
    drawHat(x, find(HATS, L.hat), cx, hy, hair);
    x.restore();
    // fade out at the bottom so the cut-out melts into the table
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; const fd = x.createLinearGradient(0, H * 0.8, 0, H); fd.addColorStop(0, 'rgba(0,0,0,0)'); fd.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = fd; x.fillRect(0, H * 0.8, W, H * 0.2); x.globalCompositeOperation = 'source-over';
    return c;
  }

  function drawEyes(x, L, cx, ey, girl, blink) {
    const iris = EYEC[L.eyes] || EYEC[0], style = L.eyeStyle || 0;
    const ew = girl ? 30 : 30, eh = girl ? (style === 2 ? 24 : 30) : (style === 1 ? 26 : 21), gap = 44;
    for (const s of [-1, 1]) {
      const ex = cx + s * gap;
      // brow
      x.beginPath(); x.strokeStyle = '#2a1c18'; x.lineWidth = girl ? 3 : 5; x.moveTo(ex - s * 22, ey - eh - 22 + (girl ? 0 : 4)); x.quadraticCurveTo(ex, ey - eh - 32 + (girl ? 0 : 6), ex + s * 26, ey - eh - 22 + (girl ? 0 : style === 0 ? 10 : 2)); x.stroke();
      if (blink) { x.beginPath(); x.strokeStyle = '#1b1215'; x.lineWidth = 5; x.moveTo(ex - ew, ey); x.quadraticCurveTo(ex, ey + 10, ex + ew, ey); x.stroke(); continue; }
      // white
      x.save(); x.beginPath(); x.moveTo(ex - ew, ey - 2); x.quadraticCurveTo(ex - ew * 0.5, ey - eh - 4, ex + s * 4, ey - eh); x.quadraticCurveTo(ex + ew * 0.8, ey - eh + 2, ex + ew, ey - 4 - (style === 0 ? 6 : 0)); x.quadraticCurveTo(ex + ew * 0.6, ey + eh * 0.8, ex, ey + eh * 0.82); x.quadraticCurveTo(ex - ew * 0.7, ey + eh * 0.7, ex - ew, ey - 2); x.closePath();
      x.fillStyle = '#fbfbff'; x.fill(); x.clip();
      // iris with gradient + pupil + shine
      const ig = x.createLinearGradient(0, ey - eh, 0, ey + eh); ig.addColorStop(0, shade(iris, 0.45)); ig.addColorStop(0.55, iris); ig.addColorStop(1, mix(iris, '#ffffff', 0.45));
      x.beginPath(); x.ellipse(ex + s * 2, ey + 2, ew * 0.62, eh * 1.0, 0, 0, Math.PI * 2); x.fillStyle = ig; x.fill(); x.lineWidth = 2; x.strokeStyle = shade(iris, 0.35); x.stroke();
      x.beginPath(); x.ellipse(ex + s * 2, ey + 2, ew * 0.26, eh * 0.5, 0, 0, Math.PI * 2); x.fillStyle = '#0d0a12'; x.fill();
      x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.ellipse(ex + s * 2 - 9, ey - eh * 0.35, 7, 9, -0.4, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(ex + s * 2 + 8, ey + eh * 0.45, 3.5, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(40,20,40,.25)'; x.fillRect(ex - ew - 4, ey - eh - 6, ew * 2 + 8, 10);
      x.restore();
      // lashes / upper line
      x.beginPath(); x.strokeStyle = '#140c10'; x.lineWidth = girl ? 7 : 5;
      x.moveTo(ex - ew - 2, ey); x.quadraticCurveTo(ex - ew * 0.5, ey - eh - 6, ex + s * 4, ey - eh - 2); x.quadraticCurveTo(ex + ew * 0.8, ey - eh, ex + ew + 4, ey - 6 - (style === 0 ? 6 : 0)); x.stroke();
      if (girl) { x.lineWidth = 4; x.beginPath(); const tx = s === 1 ? ex + ew + 4 : ex - ew - 2, ty = s === 1 ? ey - 6 - (style === 0 ? 6 : 0) : ey; x.moveTo(tx, ty); x.lineTo(tx + s * 10, ty - 8); x.stroke(); }
      x.beginPath(); x.strokeStyle = 'rgba(60,30,40,.55)'; x.lineWidth = 2; x.moveTo(ex - ew * 0.6, ey + eh * 0.86); x.quadraticCurveTo(ex, ey + eh * 0.98, ex + ew * 0.6, ey + eh * 0.8); x.stroke();
    }
  }

  function drawFrontHair(x, L, cx, hy, hair, hairS, hairL, hairHi, girl) {
    const top = hy - 128;
    x.save();
    // the cap of hair over the skull
    x.beginPath(); x.moveTo(cx - 112, hy + 4); x.bezierCurveTo(cx - 132, top - 24, cx + 132, top - 24, cx + 112, hy + 4); x.quadraticCurveTo(cx, hy - 74, cx - 112, hy + 4);
    if (L.hair !== 'buzz') fillLine(x, hair, hairL, 4); else { x.globalAlpha = 0.95; fillLine(x, hair, hairL, 3); x.globalAlpha = 1; }
    x.beginPath();
    const H = L.hair;
    if (H === 'spiky' || H === 'wolf') { for (let i = -4; i <= 4; i++) { const a = i * 0.32; strand(x, cx + i * 22, top + 30, cx + Math.sin(a) * 160, top - 40 + Math.abs(i) * 12, 20, i * 4); } }
    if (H === 'slick') { /* combed back: no bangs */ }
    else if (H === 'buzz') { }
    else {
      // bangs across the forehead
      const n = girl ? (H === 'hime' ? 10 : 8) : 7, len = H === 'curtain' ? 74 : (girl ? 96 : 86);
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1) - 0.5, bx = cx + k * 190, curtain = H === 'curtain' ? (k < 0 ? -22 : 22) : 0;
        strand(x, bx, hy - 96, bx + k * 34 + curtain + (i % 2 ? 7 : -7), hy - 96 + len - Math.abs(k) * (H === 'hime' ? 0 : 34), 24, k * 20);
      }
      if (H === 'hime') { x.rect(cx - 100, hy - 100, 200, 0); }
    }
    fillLine(x, hair, hairL, 3.5);
    // side locks that frame the face
    if (H !== 'buzz' && H !== 'slick' && H !== 'undercut') {
      x.beginPath(); const sl = girl ? (H === 'short' ? 120 : H === 'bob' ? 150 : 170) : 110;
      for (const s of [-1, 1]) { strand(x, cx + s * 96, hy - 74, cx + s * 104, hy - 70 + sl, 26, s * 16); strand(x, cx + s * 80, hy - 60, cx + s * 86, hy - 60 + sl * 0.75, 18, s * 8); }
      fillLine(x, hair, hairL, 3.5);
    }
    if (H === 'bob') { x.beginPath(); for (const s of [-1, 1]) { x.moveTo(cx + s * 100, hy - 60); x.quadraticCurveTo(cx + s * 128, hy + 60, cx + s * 96, hy + 96); x.lineTo(cx + s * 70, hy + 60); x.closePath(); } fillLine(x, hair, hairL, 3.5); }
    if (H === 'buns') { x.beginPath(); for (const s of [-1, 1]) { x.moveTo(cx + s * 128, top + 30); x.arc(cx + s * 88, top + 22, 40, 0, Math.PI * 2); } fillLine(x, hair, hairL, 4); }
    if (H === 'undercut') { x.beginPath(); for (let i = 0; i < 5; i++) strand(x, cx - 60 + i * 30, top + 20, cx + 60 + i * 20, hy - 40, 22, 16); fillLine(x, hair, hairL, 3.5); }
    if (H === 'messy' || H === 'short') { x.beginPath(); for (let i = -3; i <= 3; i++) strand(x, cx + i * 28, top + 26, cx + i * 40 + (i % 2 ? 18 : -18), top - 14 + Math.abs(i) * 18, 16, i * 6); fillLine(x, hair, hairL, 3); }
    // shine band (anime "angel ring")
    if (H !== 'buzz') { x.strokeStyle = hairHi; x.lineWidth = 6; x.globalAlpha = 0.8; for (const [a0, a1] of [[1.2, 1.36], [1.44, 1.56], [1.64, 1.8]]) { x.beginPath(); x.arc(cx, hy - 20, 92, Math.PI * a0, Math.PI * a1); x.stroke(); } x.globalAlpha = 1; }
    // shadow of the bangs on the forehead
    x.restore();
  }

  function drawOutfit(x, L, c1, c2, skin, skinS) {
    const line = shade(c1, 0.45), cx = 256;
    // shoulders and torso
    x.beginPath(); x.moveTo(cx - 34, 400); x.quadraticCurveTo(cx - 150, 410, cx - 196, 480); x.lineTo(cx - 230, 768); x.lineTo(cx + 230, 768); x.lineTo(cx + 196, 480); x.quadraticCurveTo(cx + 150, 410, cx + 34, 400); x.closePath();
    const base = L.outfit === 'suit' ? '#20232d' : L.outfit === 'leather' ? '#17171b' : c1;
    fillLine(x, base, shade(base, 0.4), 4);
    // cel shadow on one side
    x.save(); x.clip(); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.moveTo(cx + 40, 400); x.lineTo(cx + 240, 470); x.lineTo(cx + 240, 768); x.lineTo(cx + 110, 768); x.closePath(); x.fill(); x.restore();
    const o = L.outfit;
    x.lineWidth = 4; x.strokeStyle = shade(base, 0.35);
    if (o === 'tech') { // cropped tech jacket over a bodysuit with a collar
      x.beginPath(); x.moveTo(cx - 40, 405); x.lineTo(cx, 470); x.lineTo(cx + 40, 405); x.lineTo(cx + 30, 768); x.lineTo(cx - 30, 768); x.closePath(); fillLine(x, '#1a1c26', '#0b0c12', 3);
      x.beginPath(); x.moveTo(cx - 10, 420); x.lineTo(cx, 470); x.lineTo(cx + 10, 420); x.closePath(); x.fillStyle = c2; x.fill();
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 60, 420); x.lineTo(cx + s * 200, 480); x.stroke(); x.fillStyle = '#111'; x.fillRect(cx + s * 120 - 18, 560, 36, 10); }
      x.fillStyle = c2; x.fillRect(cx - 230, 640, 460, 16);
    } else if (o === 'school' || o === 'sailor') {
      x.beginPath(); x.moveTo(cx - 70, 405); x.lineTo(cx, 520); x.lineTo(cx + 70, 405); x.lineTo(cx + 150, 430); x.lineTo(cx + 120, 520); x.lineTo(cx, 560); x.lineTo(cx - 120, 520); x.lineTo(cx - 150, 430); x.closePath(); fillLine(x, o === 'sailor' ? '#1e3a8a' : '#f4f5f8', '#2a2d3a', 3);
      x.beginPath(); x.moveTo(cx - 24, 520); x.lineTo(cx, 600); x.lineTo(cx + 24, 520); x.closePath(); fillLine(x, c2, shade(c2, 0.5), 3);
      x.beginPath(); x.moveTo(cx - 30, 512); x.lineTo(cx + 30, 512); x.lineTo(cx + 20, 534); x.lineTo(cx - 20, 534); x.closePath(); fillLine(x, c2, shade(c2, 0.5), 3);
    } else if (o === 'hoodie' || o === 'track') {
      x.beginPath(); x.moveTo(cx - 90, 410); x.quadraticCurveTo(cx, 470, cx + 90, 410); x.quadraticCurveTo(cx, 520, cx - 90, 410); fillLine(x, shade(base, 0.8), shade(base, 0.4), 3);
      x.beginPath(); x.moveTo(cx, 450); x.lineTo(cx, 768); x.stroke();
      if (o === 'track') for (const s of [-1, 1]) { x.fillStyle = c2; x.fillRect(cx + s * 170 - 6, 470, 12, 300); }
      else for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 20, 460); x.lineTo(cx + s * 24, 540); x.strokeStyle = c2; x.lineWidth = 5; x.stroke(); }
    } else if (o === 'kimono') {
      x.beginPath(); x.moveTo(cx - 60, 400); x.lineTo(cx + 40, 640); x.moveTo(cx + 60, 400); x.lineTo(cx - 10, 520); x.strokeStyle = c2; x.lineWidth = 14; x.stroke();
      x.fillStyle = c2; x.fillRect(cx - 230, 620, 460, 50); x.strokeStyle = shade(c2, 0.5); x.lineWidth = 3; x.strokeRect(cx - 230, 620, 460, 50);
      for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(cx - 180 + (i % 4) * 110, 470 + Math.floor(i / 4) * 60, 10, 0, 7); x.fill(); }
    } else if (o === 'suit') {
      x.beginPath(); x.moveTo(cx - 36, 405); x.lineTo(cx, 520); x.lineTo(cx + 36, 405); x.closePath(); fillLine(x, '#f4f5f8', '#333', 3);
      x.beginPath(); x.moveTo(cx - 8, 425); x.lineTo(cx + 8, 425); x.lineTo(cx + 12, 540); x.lineTo(cx, 560); x.lineTo(cx - 12, 540); x.closePath(); fillLine(x, c2, shade(c2, 0.5), 2);
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 38, 405); x.lineTo(cx + s * 80, 500); x.lineTo(cx + s * 10, 600); x.strokeStyle = '#000'; x.lineWidth = 3; x.stroke(); }
    } else if (o === 'leather') {
      x.beginPath(); x.moveTo(cx - 40, 405); x.lineTo(cx - 10, 768); x.lineTo(cx + 10, 768); x.lineTo(cx + 40, 405); x.closePath(); fillLine(x, c1, shade(c1, 0.4), 3);
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 40, 405); x.lineTo(cx + s * 110, 470); x.lineTo(cx + s * 60, 560); x.strokeStyle = '#555'; x.lineWidth = 4; x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(cx - 150, 470, 8, 120);
    } else if (o === 'armor') {
      for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 175, 470, 70, 46, s * 0.3, 0, Math.PI * 2); fillLine(x, c2, shade(c2, 0.4), 4); }
      x.beginPath(); x.moveTo(cx - 90, 430); x.lineTo(cx + 90, 430); x.lineTo(cx + 70, 600); x.lineTo(cx, 640); x.lineTo(cx - 70, 600); x.closePath(); fillLine(x, mix(c1, '#ffffff', 0.25), shade(c1, 0.4), 4);
      x.beginPath(); x.arc(cx, 520, 24, 0, 7); fillLine(x, '#7ee7ff', '#1b5f7a', 3);
    } else { // tee
      x.beginPath(); x.moveTo(cx - 44, 404); x.quadraticCurveTo(cx, 440, cx + 44, 404); x.strokeStyle = shade(base, 0.4); x.lineWidth = 6; x.stroke();
      x.fillStyle = c2; x.font = 'bold 54px Arial'; x.textAlign = 'center'; x.fillText('★', cx, 560);
    }
  }

  function drawNecklace(x, n) {
    if (!n || n[2] === 'none') return; const t = n[2], c = n[3], c2 = n[4], cx = 256;
    x.save(); x.lineCap = 'round';
    if (t === 'choker' || t === 'bell') { x.fillStyle = c; x.fillRect(cx - 32, 362, 64, 14); x.strokeStyle = shade(c, 0.4); x.lineWidth = 2; x.strokeRect(cx - 32, 362, 64, 14); if (t === 'bell') { x.beginPath(); x.arc(cx, 388, 12, 0, 7); x.fillStyle = '#f2c14e'; x.fill(); x.strokeStyle = '#8a6a12'; x.stroke(); } x.restore(); return; }
    // a chain around the neck
    x.beginPath(); x.moveTo(cx - 40, 390); x.quadraticCurveTo(cx, t === 'tags' || t === 'key' ? 480 : 455, cx + 40, 390);
    x.strokeStyle = t === 'pearls' || t === 'beads' ? 'rgba(0,0,0,0)' : c; x.lineWidth = t === 'chain' ? 6 : 3; x.stroke();
    if (t === 'pearls' || t === 'beads') { for (let i = 0; i <= 14; i++) { const k = i / 14, px = cx - 40 + k * 80, py = 390 + Math.sin(k * Math.PI) * 62; x.beginPath(); x.arc(px, py, t === 'pearls' ? 7 : 6, 0, 7); x.fillStyle = t === 'pearls' ? '#fbfaf5' : (i % 2 ? c : c2); x.fill(); x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 1.5; x.stroke(); } x.restore(); return; }
    const py = t === 'tags' || t === 'key' ? 480 : 456; x.fillStyle = c; x.strokeStyle = shade(c, 0.4); x.lineWidth = 2.5; x.beginPath();
    if (t === 'heart') { x.moveTo(cx, py + 22); x.bezierCurveTo(cx - 28, py + 2, cx - 14, py - 16, cx, py - 2); x.bezierCurveTo(cx + 14, py - 16, cx + 28, py + 2, cx, py + 22); }
    else if (t === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 20, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * r, py + 6 + Math.sin(a) * r); } x.closePath(); }
    else if (t === 'moon') { x.arc(cx, py + 6, 16, 0.6, Math.PI * 2 - 0.6); x.quadraticCurveTo(cx + 2, py + 6, cx + 13, py + 15); }
    else if (t === 'tags') { x.rect(cx - 12, py - 4, 24, 34); }
    else if (t === 'gem') { x.moveTo(cx, py - 10); x.lineTo(cx + 14, py + 6); x.lineTo(cx, py + 28); x.lineTo(cx - 14, py + 6); x.closePath(); x.fillStyle = c2; }
    else if (t === 'key') { x.arc(cx, py, 9, 0, 7); x.moveTo(cx, py + 9); x.rect(cx - 3, py + 9, 6, 26); }
    else if (t === 'skull') { x.arc(cx, py + 6, 15, 0, 7); }
    else if (t === 'cross') { x.rect(cx - 4, py - 6, 8, 34); x.rect(cx - 13, py + 2, 26, 7); }
    else { x.arc(cx, py + 6, 8, 0, 7); }
    x.fill(); x.stroke();
    if (t === 'skull') { x.fillStyle = '#111'; x.beginPath(); x.arc(cx - 6, py + 4, 4, 0, 7); x.arc(cx + 6, py + 4, 4, 0, 7); x.fill(); }
    x.restore();
  }

  function drawEarrings(x, e, cx, hy) {
    if (!e || e[2] === 'none') return; const t = e[2], c = e[3], c2 = e[4];
    for (const s of [-1, 1]) {
      const ex = cx + s * 96, ey = hy + 36; x.save(); x.fillStyle = c; x.strokeStyle = shade(c, 0.4); x.lineWidth = 2.5; x.beginPath();
      if (t === 'stud' || t === 'gem') { x.arc(ex, ey, t === 'gem' ? 7 : 5, 0, 7); if (t === 'gem') x.fillStyle = c2; x.fill(); x.stroke(); }
      else if (t === 'hoop') { x.arc(ex, ey + 14, 14, 0, 7); x.lineWidth = 4; x.strokeStyle = c; x.stroke(); }
      else if (t === 'cuff') { x.arc(ex, ey - 20, 9, -1.2, 1.6); x.lineWidth = 5; x.strokeStyle = c; x.stroke(); }
      else { x.moveTo(ex, ey); x.lineTo(ex, ey + 14); x.stroke(); x.beginPath(); const yy = ey + 26;
        if (t === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 11, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(ex + Math.cos(a) * r, yy + Math.sin(a) * r); } x.closePath(); }
        else if (t === 'moon') { x.arc(ex, yy, 10, 0.7, Math.PI * 2 - 0.7); }
        else if (t === 'cross') { x.rect(ex - 3, yy - 10, 6, 22); x.rect(ex - 8, yy - 4, 16, 5); }
        else if (t === 'feather') { x.ellipse(ex, yy + 6, 6, 18, 0.2, 0, 7); }
        else if (t === 'heart') { x.moveTo(ex, yy + 12); x.bezierCurveTo(ex - 16, yy, ex - 8, yy - 10, ex, yy - 2); x.bezierCurveTo(ex + 8, yy - 10, ex + 16, yy, ex, yy + 12); }
        else if (t === 'bolt') { x.moveTo(ex + 4, yy - 12); x.lineTo(ex - 6, yy + 2); x.lineTo(ex + 1, yy + 2); x.lineTo(ex - 4, yy + 16); x.lineTo(ex + 8, yy - 2); x.lineTo(ex + 1, yy - 2); x.closePath(); }
        else if (t === 'chain') { x.rect(ex - 2, yy - 10, 4, 26); }
        else { x.ellipse(ex, yy, 6, 9, 0, 0, 7); x.fillStyle = c2; }
        x.fill(); x.stroke(); }
      x.restore();
    }
  }

  function drawHat(x, h, cx, hy, hair) {
    if (!h || h[2] === 'none') return; const t = h[2], c = h[3], c2 = h[4], top = hy - 130, ln = shade(c, 0.4);
    x.save(); x.lineJoin = 'round';
    const out = (f) => { x.fillStyle = f || c; x.fill(); x.strokeStyle = ln; x.lineWidth = 4; x.stroke(); };
    if (t === 'cap' || t === 'visor') { x.beginPath(); if (t === 'cap') { x.moveTo(cx - 112, hy - 70); x.bezierCurveTo(cx - 110, top - 40, cx + 110, top - 40, cx + 112, hy - 70); x.closePath(); out(); } x.beginPath(); x.ellipse(cx + 30, hy - 72, 130, 22, 0.05, 0, Math.PI * 2); out(c2); }
    else if (t === 'beanie') { x.beginPath(); x.moveTo(cx - 114, hy - 60); x.bezierCurveTo(cx - 120, top - 60, cx + 120, top - 60, cx + 114, hy - 60); x.closePath(); out(); x.beginPath(); x.rect(cx - 118, hy - 80, 236, 26); out(c2); x.beginPath(); x.arc(cx, top - 44, 20, 0, 7); out(c2); }
    else if (t === 'beret') { x.beginPath(); x.ellipse(cx - 20, top + 10, 130, 50, -0.15, 0, Math.PI * 2); out(); x.beginPath(); x.arc(cx - 20, top - 40, 8, 0, 7); out(); }
    else if (t === 'cat' || t === 'bunny') { x.beginPath(); x.moveTo(cx - 110, top + 40); x.quadraticCurveTo(cx, top - 6, cx + 110, top + 40); x.lineWidth = 12; x.strokeStyle = c; x.stroke(); for (const s of [-1, 1]) { x.beginPath(); if (t === 'cat') { x.moveTo(cx + s * 50, top + 10); x.lineTo(cx + s * 92, top - 70); x.lineTo(cx + s * 110, top + 30); } else { x.ellipse(cx + s * 50, top - 70, 22, 80, s * 0.2, 0, 7); } out(); x.beginPath(); if (t === 'cat') { x.moveTo(cx + s * 64, top + 8); x.lineTo(cx + s * 90, top - 42); x.lineTo(cx + s * 100, top + 22); } else x.ellipse(cx + s * 50, top - 64, 10, 60, s * 0.2, 0, 7); x.fillStyle = c2; x.fill(); } }
    else if (t === 'crown' || t === 'tiara') { const big = t === 'crown'; x.beginPath(); x.moveTo(cx - 80, top + 30); for (let i = 0; i <= 6; i++) { x.lineTo(cx - 80 + i * 26.6, top + 30 - (i % 2 ? (big ? 64 : 34) : 10)); } x.lineTo(cx + 80, top + 30); x.closePath(); out(); for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(cx - 54 + i * 54, top + 14, 7, 0, 7); x.fillStyle = c2; x.fill(); } }
    else if (t === 'phones') { x.beginPath(); x.arc(cx, hy - 20, 124, Math.PI * 1.08, Math.PI * 1.92); x.lineWidth = 14; x.strokeStyle = c; x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 118, hy + 6, 26, 40, 0, 0, 7); out(c2); } }
    else if (t === 'bandana') { x.beginPath(); x.moveTo(cx - 112, hy - 70); x.quadraticCurveTo(cx, hy - 110, cx + 112, hy - 70); x.lineTo(cx + 108, hy - 40); x.quadraticCurveTo(cx, hy - 82, cx - 108, hy - 40); x.closePath(); out(); x.beginPath(); x.moveTo(cx + 108, hy - 60); x.lineTo(cx + 160, hy - 20); x.lineTo(cx + 140, hy - 70); x.closePath(); out(); }
    else if (t === 'witch' || t === 'tophat') { x.beginPath(); x.ellipse(cx, top + 30, 150, 26, 0, 0, Math.PI * 2); out(); x.beginPath(); if (t === 'witch') { x.moveTo(cx - 80, top + 26); x.quadraticCurveTo(cx + 10, top - 60, cx + 70, top - 150); x.quadraticCurveTo(cx + 40, top - 40, cx + 80, top + 26); } else x.rect(cx - 80, top - 110, 160, 136); x.closePath(); out(); x.fillStyle = c2; x.fillRect(cx - 80, top - 4, 160, 18); }
    else if (t === 'horns') { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(cx + s * 40, top + 30); x.quadraticCurveTo(cx + s * 110, top - 20, cx + s * 80, top - 90); x.quadraticCurveTo(cx + s * 80, top - 10, cx + s * 70, top + 36); x.closePath(); out(); } }
    else if (t === 'halo') { x.beginPath(); x.ellipse(cx, top - 50, 90, 22, 0, 0, Math.PI * 2); x.lineWidth = 12; x.strokeStyle = c; x.shadowColor = c; x.shadowBlur = 24; x.stroke(); }
    else if (t === 'goggles') { x.beginPath(); x.rect(cx - 116, hy - 84, 232, 16); out('#222'); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(cx + s * 46, hy - 80, 40, 30, 0, 0, 7); out(c); x.beginPath(); x.ellipse(cx + s * 46, hy - 80, 26, 18, 0, 0, 7); x.fillStyle = c2; x.fill(); } }
    else if (t === 'flower') { const fx = cx + 86, fy = hy - 80; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(fx + Math.cos(i * 1.256) * 16, fy + Math.sin(i * 1.256) * 16, 14, 10, i * 1.256, 0, 7); out(); } x.beginPath(); x.arc(fx, fy, 9, 0, 7); out(c2); }
    else if (t === 'ribbon') { const fx = cx, fy = top + 4; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + s * 70, fy - 40); x.lineTo(fx + s * 70, fy + 36); x.closePath(); out(); } x.beginPath(); x.arc(fx, fy, 14, 0, 7); out(c2); }
    x.restore();
  }

  // The face only (eyes, brows, nose, mouth, blush) on a see-through square, for the 3D heads.
  function face(look, opts) {
    const L = Object.assign({}, DEFAULT, look || {}); opts = opts || {};
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), girl = L.g === 'girl', skin = SKIN[L.skin] || SKIN[1];
    x.translate(256, 226); x.scale(2.45, 2.45); x.translate(-256, -250);
    const cx = 256, ey = 236;
    if (girl || L.mouth === 2) for (const s of [-1, 1]) { const g = x.createRadialGradient(cx + s * 54, ey + 40, 2, cx + s * 54, ey + 40, 24); g.addColorStop(0, 'rgba(255,110,140,.4)'); g.addColorStop(1, 'rgba(255,110,140,0)'); x.fillStyle = g; x.fillRect(cx + s * 54 - 28, ey + 14, 56, 52); }
    drawEyes(x, L, cx, ey, girl, opts.blink);
    x.strokeStyle = shade(skin, 0.6); x.lineWidth = 2.6; x.beginPath(); x.moveTo(cx + 3, ey + 32); x.lineTo(cx, ey + 42); x.stroke();
    x.beginPath(); x.strokeStyle = '#6a2430'; x.lineWidth = 3;
    const my = ey + 62;
    if (L.mouth === 0) { x.moveTo(cx - 10, my); x.lineTo(cx + 9, my - 1); x.stroke(); }
    else if (L.mouth === 1) { x.moveTo(cx - 13, my - 3); x.quadraticCurveTo(cx, my + 7, cx + 13, my - 3); x.stroke(); }
    else { x.moveTo(cx - 14, my - 4); x.quadraticCurveTo(cx, my + 14, cx + 14, my - 4); x.closePath(); x.fillStyle = '#a8323f'; x.fill(); x.stroke(); }
    return c;
  }

  // A poster with the whole cast, for the wall and the Cast screen.
  function poster(w, h) {
    const c = document.createElement('canvas'); c.width = w || 1024; c.height = h || 640; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, c.width, c.height); g.addColorStop(0, '#1a1036'); g.addColorStop(0.5, '#3b1d6e'); g.addColorStop(1, '#0b2a4a'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.5) + ')'; x.fillRect(Math.random() * c.width, Math.random() * c.height, 2, 2); }
    const cast = [{ g: 'girl', hair: 'bob', hairColor: 6, eyes: 7, outfit: 'tech', color: 1, color2: 2, hat: 'none', necklace: 'choker1', skin: 0 }, { g: 'boy', hair: 'spiky', hairColor: 15, eyes: 5, outfit: 'track', color: 0, color2: 5, skin: 3 },
      { g: 'girl', hair: 'twin', hairColor: 8, eyes: 4, outfit: 'sailor', color: 1, color2: 2, hat: 'ribbon14', skin: 1 }, { g: 'boy', hair: 'wolf', hairColor: 0, eyes: 9, outfit: 'leather', color: 14, color2: 3, earrings: 'hoop1', skin: 6 },
      { g: 'girl', hair: 'long', hairColor: 10, eyes: 2, outfit: 'kimono', color: 9, color2: 7, hat: 'flower13', skin: 2 }, { g: 'boy', hair: 'curtain', hairColor: 12, eyes: 1, outfit: 'hoodie', color: 4, color2: 1, skin: 5 }];
    const n = cast.length, cw = c.width / n;
    cast.forEach((L, i) => { const a = draw(Object.assign({ mouth: i % 3, eyeStyle: i % 3 }, L)); const s = (c.height * 0.95) / H; x.drawImage(a, i * cw + cw / 2 - W * s / 2, c.height - H * s, W * s, H * s); });
    x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, 0, c.width, 70); x.fillStyle = '#fff'; x.font = 'bold 44px Arial'; x.textAlign = 'center'; x.fillText('★ CARD NIGHT CAST ★', c.width / 2, 50);
    return c;
  }

  root.ANIME = { fits, fixLook, draw, face, poster, shade, mix, find, randomLook, nameFor, DEFAULT, SKIN, HAIRC, EYEC, OUTC, BOY_HAIR, GIRL_HAIR, OUTFITS, HATS, EARRINGS, NECKLACES, W, H };
})(window);
