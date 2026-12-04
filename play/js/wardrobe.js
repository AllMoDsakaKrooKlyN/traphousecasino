/* The closet: 500 different hats, 500 earrings, 500 chains, 500 outfit styles, 500 eyes and 500 mouth/face looks.
   Every item is its own shape or pattern (a different base with a different add-on), not the same thing recolored.
   Guy stuff only shows for guys and girl stuff only for girls. */
(function (root) {
  const A = root.ANIME, { lathe, sphere, cylinder, torus, box, capsule } = G3;
  const rng = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const METALS = ['#d4af37', '#e5e7eb', '#f5c542', '#b87333', '#c0c0c0', '#111827'], PAL = ['#111827', '#f8fafc', '#dc2626', '#2563eb', '#16a34a', '#f59e0b', '#7c3aed', '#db2777', '#0ea5e9', '#92400e', '#334155', '#facc15', '#14b8a6', '#9f1239', '#4d7c0f', '#1e3a8a'];
  const nice = s => s.replace(/^./, c => c.toUpperCase());

  // ---------- HATS: 30 bases × 17 add-ons ----------
  const HAT_BASES = [['fitted', 'Fitted cap', 0], ['snap', 'Snapback (backwards)', 0], ['trucker', 'Trucker hat', 0], ['beanie2', 'Skully', 0], ['pombeanie', 'Pom beanie', 0], ['bucket', 'Bucket hat', 0], ['durag', 'Durag', 'boy'], ['wave', 'Wave cap', 'boy'], ['fedora', 'Fedora', 0], ['kangol', 'Kangol-style cap', 0], ['cowboy', 'Cowboy hat', 0], ['beret2', 'Beret', 0], ['visor2', 'Visor', 0], ['headband2', 'Sweatband', 0], ['bandana2', 'Bandana', 0], ['tophat2', 'Top hat', 0], ['crown2', 'King crown', 'boy'], ['tiara2', 'Tiara', 'girl'], ['halo2', 'Halo', 0], ['horns2', 'Devil horns', 0], ['turban', 'Head wrap', 0], ['skimask', 'Ski mask (rolled up)', 0], ['hardhat', 'Hard hat', 0], ['pilot', 'Aviator cap', 0], ['viking', 'Viking helmet', 0], ['catears', 'Cat ears', 'girl'], ['bunny2', 'Bunny ears', 'girl'], ['bow', 'Big bow', 'girl'], ['flowercrown', 'Flower crown', 'girl'], ['sailorcap', 'Captain hat', 0]];
  const HAT_DECOS = [['', ''], ['pom', 'with pom'], ['patch', 'with patch'], ['stripe', 'with stripe'], ['studs', 'studded'], ['feather', 'with feather'], ['chain', 'with chain'], ['flame', 'with flames'], ['leaf', 'with a leaf'], ['dollar', 'with $'], ['star', 'with star'], ['skull', 'with skull'], ['pin', 'with pins'], ['gem', 'with gem'], ['spikes', 'spiked'], ['wings', 'with wings'], ['lights', 'lit up']];
  const HATS = [['none', 'None', 'none', '', '', 0]];
  for (let d = 0; d < HAT_DECOS.length && HATS.length <= 500; d++) for (let b = 0; b < HAT_BASES.length && HATS.length <= 500; b++) { const r = rng(b * 97 + d * 13 + 1); HATS.push(['h' + b + '_' + d, HAT_BASES[b][1] + (HAT_DECOS[d][1] ? ' ' + HAT_DECOS[d][1] : ''), 'w:' + HAT_BASES[b][0] + ':' + HAT_DECOS[d][0], PAL[Math.floor(r() * PAL.length)], PAL[Math.floor(r() * PAL.length)], 120 + d * 40 + b * 7, HAT_BASES[b][2]]); }

  // ---------- EARRINGS: 25 shapes × 20 builds ----------
  const EAR_SHAPES = [['stud', 'stud', 0], ['sqstud', 'square stud', 0], ['diamond', 'diamond stud', 0], ['hoop', 'hoop', 0], ['bighoop', 'big hoops', 'girl'], ['huggie', 'huggie', 0], ['cross', 'cross', 0], ['dollar', 'dollar sign', 0], ['dagger', 'dagger', 0], ['spike', 'spike', 0], ['bar', 'bar', 0], ['chaindrop', 'chain drop', 0], ['star', 'star', 'girl'], ['moon', 'moon', 'girl'], ['heart', 'heart', 'girl'], ['pearl', 'pearl drop', 'girl'], ['feather', 'feather', 'girl'], ['bolt', 'lightning bolt', 0], ['leaf', 'leaf', 0], ['skull', 'skull', 0], ['dice', 'die', 0], ['spade', 'spade', 0], ['chandelier', 'chandelier', 'girl'], ['tassel', 'tassel', 'girl'], ['cuff', 'ear cuff', 0]];
  const EAR_BUILDS = [['Gold', 0, 1], ['Silver', 1, 1], ['Iced-out', 2, 1.15], ['Rose gold', 3, 1], ['Platinum', 4, 1], ['Black', 5, 1], ['Big gold', 0, 1.5], ['Tiny silver', 1, 0.7], ['Double gold', 0, 1, 2], ['Double iced', 2, 1, 2], ['Gold & ruby', 0, 1, 1, '#dc2626'], ['Silver & sapphire', 1, 1, 1, '#2563eb'], ['Gold & emerald', 0, 1, 1, '#16a34a'], ['Black & gold', 5, 1, 1, '#d4af37'], ['Chunky gold', 0, 1.8], ['Dangling gold', 0, 1, 1, 0, 1], ['Dangling silver', 1, 1, 1, 0, 1], ['Triple stack', 0, 0.8, 3], ['Pink ice', 2, 1, 1, '#f472b6'], ['Blue ice', 2, 1, 1, '#38bdf8']];
  const EARRINGS = [['none', 'None', 'none', '', '', 0]];
  for (let b = 0; b < EAR_BUILDS.length; b++) for (let s = 0; s < EAR_SHAPES.length && EARRINGS.length <= 500; s++) { const B = EAR_BUILDS[b]; EARRINGS.push(['e' + s + '_' + b, B[0] + ' ' + EAR_SHAPES[s][1], 'w:' + EAR_SHAPES[s][0] + ':' + b, METALS[B[1]], B[4] || METALS[B[1]], 150 + b * 30 + s * 5, EAR_SHAPES[s][2]]); }

  // ---------- CHAINS: 10 chains × 50 pendants ----------
  const CHAINS = [['rope', 'Rope chain'], ['cuban', 'Cuban link'], ['figaro', 'Figaro chain'], ['tennis', 'Tennis chain'], ['beads', 'Bead necklace'], ['choker2', 'Choker', 'girl'], ['pearls2', 'Pearls', 'girl'], ['tags2', 'Dog tags', 'boy'], ['cord', 'Leather cord'], ['double', 'Double chain']];
  const PENDANTS = ['', 'cross', 'dollar', 'mic', 'crown', 'moneybag', 'ankh', 'spade', 'dice', 'leaf', 'lion', 'piece', 'nameplate', 'heart', 'star', 'lock', 'key', 'skull', 'medallion', 'bullet', 'bolt', 'moon', 'sun', 'eye', 'hand', 'fist', 'rose', 'diamond', 'clover', 'horseshoe', 'anchor', 'sword', 'shield', 'wing', 'feather', 'flame', 'dragon', 'tooth', 'claw', 'coin', 'record', 'headphones', 'chain-link', 'padlock-heart', 'cherry', 'bear', 'butterfly', 'ring', 'globe', 'pyramid'];
  const NECKLACES = [['none', 'None', 'none', '', '', 0]];
  for (let p = 0; p < PENDANTS.length; p++) for (let c = 0; c < CHAINS.length && NECKLACES.length <= 500; c++) { const r = rng(p * 31 + c + 7), met = METALS[Math.floor(r() * 5)]; NECKLACES.push(['n' + c + '_' + p, CHAINS[c][1] + (PENDANTS[p] ? ' with ' + (PENDANTS[p] === 'piece' ? 'Jesus' : PENDANTS[p].replace('-', ' ')) + ' piece' : ''), 'w:' + CHAINS[c][0] + ':' + PENDANTS[p], met, PAL[Math.floor(r() * PAL.length)], 250 + p * 25 + c * 10, CHAINS[c][2] || 0]); }

  // ---------- OUTFITS: 10 cuts × 50 patterns ----------
  const CUTS = ['tee', 'hoodie', 'track', 'tech', 'leather', 'suit', 'armor', 'kimono', 'school', 'sailor'];
  const PATTERNS = ['plain', 'stripes', 'pinstripe', 'camo', 'flames', 'checker', 'plaid', 'polka', 'tiedye', 'gradient', 'chevron', 'leopard', 'zebra', 'tiger', 'snake', 'galaxy', 'marble', 'money', 'lightning', 'stars', 'diamonds', 'waves', 'zigzag', 'splatter', 'halftone', 'circuit', 'bricks', 'honeycomb', 'argyle', 'houndstooth', 'triangles', 'rings', 'crosses', 'dots', 'racing', 'split', 'sleeves', 'panels', 'jersey', 'number', 'skulls', 'leaves', 'spades', 'dice', 'barcode', 'glitch', 'ombre', 'rainbow', 'drip', 'smoke'];
  const OUT_NAMES = { tee: 'T-shirt', hoodie: 'Hoodie', track: 'Tracksuit', tech: 'Techwear', leather: 'Leather jacket', suit: 'Suit', armor: 'Armor', kimono: 'Kimono', school: 'School uniform', sailor: 'Sailor top' };
  const OUTFITS = [];
  for (let p = 0; p < PATTERNS.length; p++) for (const c of CUTS) OUTFITS.push([c + '~' + PATTERNS[p], OUT_NAMES[c] + (PATTERNS[p] === 'plain' ? '' : ', ' + PATTERNS[p]), 100 + p * 30 + CUTS.indexOf(c) * 15]);

  // ---------- EYES: 25 pupils × 20 color sets (any color, human or not) ----------
  const PUPILS = [['orig', 'Anime'], ['round', 'Round'], ['cat', 'Cat'], ['goat', 'Goat'], ['dog', 'Puppy'], ['fish', 'Fish'], ['snake', 'Snake'], ['shark', 'Shark'], ['star', 'Star'], ['heart', 'Heart'], ['spiral', 'Hypno spiral'], ['ring', 'Ring'], ['cross', 'Cross'], ['flower', 'Flower'], ['void', 'Void'], ['dot', 'Pinpoint'], ['x', 'X'], ['moon', 'Moon'], ['diamond', 'Diamond'], ['dollar', 'Money'], ['clover', 'Clover'], ['triple', 'Triple ring'], ['slit2', 'Double slit'], ['bloodshot', 'Bloodshot'], ['glow', 'Glowing']];
  const EYE_COLS = [['Brown', '#7a3e1d', '#3b1d0a'], ['Hazel', '#a16207', '#3f6212'], ['Ocean', '#0ea5e9', '#1e3a8a'], ['Emerald', '#10b981', '#064e3b'], ['Violet', '#a855f7', '#4c1d95'], ['Blood red', '#ef4444', '#450a0a'], ['Gold', '#facc15', '#92400e'], ['Ice', '#e0f2fe', '#38bdf8'], ['Neon green', '#a3e635', '#14532d'], ['Hot pink', '#f472b6', '#831843'], ['Fire', '#fb923c', '#7c2d12'], ['Silver', '#e5e7eb', '#6b7280'], ['Black', '#1f2937', '#000000'], ['White out', '#ffffff', '#cbd5e1'], ['Galaxy', '#6366f1', '#ec4899'], ['Toxic', '#84cc16', '#facc15'], ['Teal', '#2dd4bf', '#115e59'], ['Amber', '#f59e0b', '#78350f'], ['Lavender', '#c4b5fd', '#6d28d9'], ['Rainbow', '#f43f5e', '#22d3ee']];
  const EYES = [];
  for (let c = 0; c < EYE_COLS.length; c++) for (let p = 0; p < PUPILS.length; p++) EYES.push(['y' + p + '_' + c, PUPILS[p][1] + ' · ' + EYE_COLS[c][0], p, c, c < 4 && p < 2 ? 0 : 80 + p * 12 + c * 6]);
  const EYE_SIZES = [['small', 'Small', 0.8], ['normal', 'Normal', 1], ['big', 'Big', 1.15], ['huge', 'Anime huge', 1.3]];

  // ---------- MOUTH & FACE: 25 looks × 20 builds ----------
  const FACES = [['grillz', 'Grillz (top)', 0], ['grillzfull', 'Grillz (full set)', 0], ['fangs', 'Fangs', 0], ['goldtooth', 'Gold tooth', 0], ['cig', 'Cigarette in mouth', 0], ['joint', 'Joint in mouth', 0], ['blunt', 'Blunt in mouth', 0], ['cigar', 'Cigar in mouth', 0], ['toothpick', 'Toothpick', 0], ['straw', 'Straw (sippin’)', 0], ['tongue', 'Tongue out', 0], ['lipring', 'Lip ring', 0], ['snakebites', 'Snake bites', 0], ['mustache', 'Mustache', 'boy'], ['goatee', 'Goatee', 'boy'], ['beard', 'Full beard', 'boy'], ['chinstrap', 'Chinstrap', 'boy'], ['stubble', 'Stubble', 'boy'], ['lipstick', 'Lipstick', 'girl'], ['gloss', 'Lip gloss', 'girl'], ['beauty', 'Beauty mark', 'girl'], ['septum', 'Septum ring', 0], ['nosestud', 'Nose stud', 0], ['bandaid', 'Bandaid', 0], ['scar', 'Face scar', 0]];
  const FACE_BUILDS = [['Gold', '#d4af37'], ['Silver', '#e5e7eb'], ['Iced', '#e0f2fe'], ['Black', '#111827'], ['Rose', '#e11d48'], ['Brown', '#5b3a1e'], ['Red', '#dc2626'], ['Purple', '#7c3aed'], ['Pink', '#f472b6'], ['Blue', '#2563eb'], ['Green', '#16a34a'], ['White', '#f8fafc'], ['Orange', '#f97316'], ['Gray', '#6b7280'], ['Ginger', '#c2410c'], ['Blonde', '#eab308'], ['Wine', '#7f1d1d'], ['Nude', '#c08457'], ['Teal', '#14b8a6'], ['Copper', '#b87333']];
  const FACE = [['none', 'Nothing', 'none', '', '', 0]];
  for (let b = 0; b < FACE_BUILDS.length; b++) for (let f = 0; f < FACES.length && FACE.length <= 500; f++) FACE.push(['f' + f + '_' + b, FACE_BUILDS[b][0] + ' ' + FACES[f][1].replace(/^./, c => c.toLowerCase()), 'w:' + FACES[f][0], FACE_BUILDS[b][1], FACE_BUILDS[b][1], 90 + f * 10 + b * 8, FACES[f][2]]);

  // ---------- WRIST: 25 watches & bracelets × 20 builds ----------
  const WR_TYPES = [['pres', 'President watch', 'w'], ['round', 'Round-face watch', 'w'], ['diver', 'Diver watch', 'w'], ['octa', 'Octagon watch', 'w'], ['tonneau', 'Barrel watch', 'w'], ['icedpres', 'Bust-down watch', 'w'], ['icedocta', 'Iced octagon watch', 'w'], ['digital', 'Digital watch', 'w'], ['smart', 'Smart watch', 'w'], ['chrono', 'Chronograph', 'w'], ['skeleton', 'Skeleton watch', 'w'], ['ladies', 'Ladies watch', 'w', 'girl'],
    ['cuban', 'Cuban bracelet', 'b'], ['icedcuban', 'Iced Cuban bracelet', 'b'], ['tennis', 'Tennis bracelet', 'b'], ['rope', 'Rope bracelet', 'b'], ['figaro', 'Figaro bracelet', 'b'], ['bangle', 'Bangle', 'b'], ['bangles', 'Stacked bangles', 'b', 'girl'], ['cuff', 'Cuff', 'b'], ['beads', 'Bead bracelet', 'b'], ['charm', 'Charm bracelet', 'b', 'girl'], ['rosary', 'Rosary bracelet', 'b'], ['band', 'Rubber band', 'b'], ['handchain', 'Hand chain', 'b', 'girl']];
  const WR_BUILDS = [['Gold', 0, '#111827', [1]], ['Gold', 0, '#111827', [-1], 'right'], ['Gold', 0, '#111827', [1, -1], 'both wrists'], ['Iced-out gold', 0, '#e0f2fe', [1], '', 1], ['Iced-out gold', 0, '#e0f2fe', [1, -1], 'both wrists', 1], ['Iced-out silver', 1, '#e0f2fe', [1], '', 1], ['Rose gold', 3, '#f9a8d4', [1]], ['Silver', 1, '#1e3a8a', [1]], ['Platinum', 4, '#0f172a', [1]], ['Blacked-out', 5, '#111827', [1]],
    ['Two-tone', 0, '#e5e7eb', [1], '', 0, 1], ['Gold, blue face', 0, '#1d4ed8', [1]], ['Gold, green face', 0, '#15803d', [1]], ['Gold, red face', 0, '#b91c1c', [1]], ['Silver, black face', 1, '#111827', [-1], 'right'], ['Gold, white face', 0, '#f8fafc', [1]], ['Rose gold, iced', 3, '#e0f2fe', [1], '', 1], ['Silver', 1, '#64748b', [1, -1], 'both wrists'], ['Gold, rainbow stones', 0, '#7c3aed', [1], '', 2], ['Chunky gold', 0, '#111827', [1], '', 0, 0, 1.35]];
  const WRIST = [['none', 'None', 'none', '', '', 0]];
  for (let b = 0; b < WR_BUILDS.length; b++) for (let t = 0; t < WR_TYPES.length && WRIST.length <= 500; t++) { const B = WR_BUILDS[b], T = WR_TYPES[t]; WRIST.push(['r' + t + '_' + b, B[0] + ' ' + T[1].replace(/^./, c => c.toLowerCase()) + (B[4] ? ' (' + B[4] + ')' : ''), 'w:' + T[0] + ':' + b, METALS[B[1]], B[2], (T[2] === 'w' ? 900 : 500) + b * 120 + (B[5] ? 1500 : 0), T[3] || 0]); }

  // swap the closet lists for the big ones (same list objects, so the rest of the game sees them)
  const swap = (arr, n) => { arr.splice(0, arr.length, ...n); };
  swap(A.HATS, HATS); swap(A.EARRINGS, EARRINGS); swap(A.NECKLACES, NECKLACES); swap(A.OUTFITS, OUTFITS.map(o => [o[0], o[1]]));
  const OUT_PRICE = Object.fromEntries(OUTFITS.map(o => [o[0], o[2]]));
  // guy stuff / girl stuff
  const oldFits = A.fits;
  A.fits = function (kind, id, g) {
    if (!id || id === 'none') return true;
    const L = { hat: HATS, earrings: EARRINGS, necklace: NECKLACES, face: FACE, wrist: WRIST }[kind];
    if (L) { const it = L.find(x => x[0] === id); const who = it && it[it.length - 1]; if (who === 'boy' && g === 'girl') return false; if (who === 'girl' && g === 'boy') return false; return true; }
    if (kind === 'outfit') { const cut = String(id).split('~')[0]; return oldFits ? oldFits('outfit', cut, g) : true; }
    return oldFits ? oldFits(kind, id, g) : true;
  };
  const oldFix = A.fixLook; A.fixLook = L => { for (const k of ['hat', 'earrings', 'necklace', 'face', 'wrist']) if (!A.fits(k, L[k], L.g)) L[k] = 'none'; if (!A.fits('outfit', L.outfit, L.g)) L.outfit = L.g === 'boy' ? 'hoodie~plain' : 'tee~plain'; return L; };
  const oldRandom = A.randomLook;
  A.randomLook = function (rnd) { rnd = rnd || Math.random; const L = oldRandom(rnd), pk = a => a[Math.floor(rnd() * a.length)];
    L.outfit = pk(OUTFITS.filter(o => A.fits('outfit', o[0], L.g)))[0];
    L.hat = rnd() < 0.5 ? pk(HATS.slice(1).filter(x => A.fits('hat', x[0], L.g)))[0] : 'none';
    L.earrings = rnd() < 0.5 ? pk(EARRINGS.slice(1).filter(x => A.fits('earrings', x[0], L.g)))[0] : 'none';
    L.necklace = rnd() < 0.55 ? pk(NECKLACES.slice(1).filter(x => A.fits('necklace', x[0], L.g)))[0] : 'none';
    L.face = rnd() < 0.4 ? pk(FACE.filter(x => /^f(0|1|2|3|4|5|6|8)_(0|1|2)$/.test(x[0])))[0] : 'none'; // grills, gold teeth, a cig or a joint
    L.wrist = rnd() < 0.55 ? pk(WRIST.slice(1).filter(x => A.fits('wrist', x[0], L.g)))[0] : 'none';
    // dressed for the hood: gold chains, grills, gold teeth and watches show up a lot
    if (rnd() < 0.65) { const g = NECKLACES.filter(x => /^n[0139]_/.test(x[0]) && A.fits('necklace', x[0], L.g)); L.necklace = pk(g)[0]; }
    if (rnd() < 0.45) { const g = FACE.filter(x => /^f[0-3]_[0-2]$/.test(x[0])); L.face = pk(g)[0]; }
    if (rnd() < 0.6) { const g = WRIST.filter(x => /^r(0|1|3|5|6|12|13)_[0-5]$/.test(x[0]) && A.fits('wrist', x[0], L.g)); L.wrist = pk(g)[0]; }
    L.eyeItem = rnd() < 0.6 ? pk(EYES)[0] : ''; L.eyeSize = pk(['small', 'normal', 'normal', 'big']); return L; };

  // ---------- 3D: hats, earrings, chains and face pieces ----------
  const World = root.WORLD.World, P = World.prototype;
  const oldHat = P.animeHat, oldEar = P.animeEarrings, oldNeck = P.animeNecklace;
  P.animeHat = function (head, h, toon) {
    if (!h || !/^w:/.test(h[2] || '')) return oldHat.call(this, head, h, toon);
    const [, base, deco] = h[2].split(':'), m = this.m, k = head.kids, M = toon(h[3], { spec: 0.9 }), M2 = toon(h[4], { spec: 1.2 }), MT = toon('#d4af37', { spec: 2.4 }), n = (...a) => k.push(this.node(...a));
    const dome = (y, s, mat, z) => n(m('dome', lathe([[1, 0], [0.97, 0.25], [0.8, 0.6], [0.45, 0.9], [0.0001, 1]], 24)), mat, [0, y, z === undefined ? -0.03 : z], [0, 0, 0], s);
    const brim = (y, r, mat, z, sx) => n(m('cyl', cylinder(1, 1, 1, 28)), mat, [0, y, z || 0], [0, 0, 0], [r * (sx || 1), 0.02, r]);
    let top = 0.42;
    switch (base) {
      case 'fitted': dome(0.17, [0.34, 0.22, 0.35], M); n(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.2, 0.3], [0.12, 0, 0], [0.22, 0.02, 0.2]); break;
      case 'snap': dome(0.17, [0.34, 0.22, 0.35], M); n(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.2, -0.36], [-0.12, 0, 0], [0.22, 0.02, 0.2]); n(m('box', box(1, 1, 1)), M2, [0, 0.24, -0.31], [0.4, 0, 0], [0.12, 0.04, 0.02]); break;
      case 'trucker': dome(0.17, [0.35, 0.25, 0.36], M); n(m('box', box(1, 1, 1)), M2, [0, 0.3, 0.25], [-0.35, 0, 0], [0.32, 0.18, 0.02]); n(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.2, 0.3], [0.12, 0, 0], [0.22, 0.02, 0.2]); break;
      case 'beanie2': dome(0.1, [0.345, 0.3, 0.355], M); n(m('band01', torus(1, 0.1, 32, 8)), M2, [0, 0.12, -0.03], [0, 0, 0], [0.34, 0.45, 0.35]); top = 0.4; break;
      case 'pombeanie': dome(0.1, [0.345, 0.34, 0.355], M); n(m('band01', torus(1, 0.1, 32, 8)), M2, [0, 0.12, -0.03], [0, 0, 0], [0.34, 0.45, 0.35]); n(m('sph', sphere(12)), M2, [0, 0.46, -0.03], [0, 0, 0], [0.08, 0.08, 0.08]); top = 0.52; break;
      case 'bucket': n(m('l_bucket', lathe([[0.42, 0], [0.4, 0.02], [0.3, 0.06], [0.29, 0.2], [0.0001, 0.22]], 28)), M, [0, 0.16, -0.02]); break;
      case 'durag': dome(0.08, [0.355, 0.36, 0.37], M); for (const s of [-1, 1]) n(m('box', box(1, 1, 1)), M, [s * 0.05, -0.1, -0.38], [0.25, 0, s * 0.1], [0.06, 0.4, 0.015]); top = 0.44; break;
      case 'wave': dome(0.1, [0.35, 0.3, 0.36], toon(h[3], { spec: 2.2, shin: 80 })); top = 0.4; break;
      case 'fedora': brim(0.24, 0.44, M); n(m('l_fed', lathe([[0.27, 0], [0.26, 0.14], [0.2, 0.2], [0.0001, 0.18]], 24)), M, [0, 0.25, -0.03]); n(m('band01', torus(1, 0.1, 32, 8)), M2, [0, 0.27, -0.03], [0, 0, 0], [0.27, 0.25, 0.27]); top = 0.45; break;
      case 'kangol': n(m('sph', sphere(20)), M, [0, 0.24, -0.06], [0.15, 0, 0], [0.38, 0.13, 0.38]); n(m('box', box(1, 1, 1)), M2, [0, 0.24, 0.3], [0, 0, 0], [0.05, 0.04, 0.02]); top = 0.36; break;
      case 'cowboy': brim(0.24, 0.56, M, 0, 1.15); n(m('l_cb', lathe([[0.26, 0], [0.25, 0.18], [0.12, 0.24], [0.0001, 0.2]], 24)), M, [0, 0.25, -0.03]); top = 0.48; break;
      case 'beret2': n(m('sph', sphere(24)), M, [-0.06, 0.3, -0.03], [0, 0, -0.3], [0.4, 0.09, 0.38]); top = 0.4; break;
      case 'visor2': n(m('band01', torus(1, 0.1, 32, 8)), M, [0, 0.18, -0.02], [0, 0, 0], [0.34, 0.4, 0.35]); n(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.2, 0.3], [0.15, 0, 0], [0.22, 0.02, 0.2]); top = 0.28; break;
      case 'headband2': n(m('band012', torus(1, 0.12, 32, 8)), M, [0, 0.14, -0.02], [0.05, 0, 0], [0.34, 0.6, 0.35]); top = 0.24; break;
      case 'bandana2': dome(0.13, [0.35, 0.28, 0.36], M); n(m('box', box(1, 1, 1)), M, [0, 0.1, -0.38], [0.5, 0, 0], [0.12, 0.12, 0.02]); top = 0.42; break;
      case 'tophat2': brim(0.27, 0.42, M); n(m('cyl', cylinder(1, 1, 1, 24)), M, [0, 0.28, -0.03], [0, 0, 0], [0.26, 0.36, 0.26]); n(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.29, -0.03], [0, 0, 0], [0.265, 0.06, 0.265]); top = 0.66; break;
      case 'crown2': n(m('cyl', cylinder(1, 1, 1, 32, false)), MT, [0, 0.3, -0.03], [0, 0, 0], [0.24, 0.12, 0.24]); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; n(this.cone(), MT, [Math.sin(a) * 0.24, 0.42, Math.cos(a) * 0.24 - 0.03], [0, 0, 0], [0.04, 0.1, 0.04]); n(m('sph', sphere(8)), M2, [Math.sin(a) * 0.245, 0.34, Math.cos(a) * 0.245 - 0.03], [0, 0, 0], [0.025, 0.025, 0.025]); } top = 0.52; break;
      case 'tiara2': n(m('arc', torus(1, 0.05, 32, 8, Math.PI)), MT, [0, 0.3, 0], [1.3, 0, 0], [0.26, 0.26, 0.26]); for (let i = 0; i < 5; i++) n(m('sph', sphere(8)), M2, [-0.16 + i * 0.08, 0.36 + (i === 2 ? 0.05 : 0), 0.12], [0, 0, 0], [0.025, 0.03, 0.02]); top = 0.42; break;
      case 'halo2': n(m('band01', torus(1, 0.1, 32, 8)), this.mat('#fff3a3', { unlit: true, emis: [0.4, 0.4, 0.2] }), [0, 0.58, -0.03], [0.1, 0, 0], [0.24, 0.4, 0.24]); top = 0.6; break;
      case 'horns2': for (const s of [-1, 1]) n(this.cone(), toon('#7f1d1d', { spec: 1 }), [s * 0.17, 0.3, 0.02], [0.2, 0, -s * 0.5], [0.06, 0.22, 0.06]); top = 0.5; break;
      case 'turban': for (let i = 0; i < 4; i++) n(m('band012', torus(1, 0.12, 32, 8)), i % 2 ? M2 : M, [0, 0.12 + i * 0.07, -0.03], [0.1 * (i % 2 ? 1 : -1), 0, 0], [0.35 - i * 0.03, 0.8, 0.36 - i * 0.03]); top = 0.46; break;
      case 'skimask': dome(0.12, [0.36, 0.3, 0.37], M); n(m('band012', torus(1, 0.12, 32, 8)), M, [0, 0.13, -0.02], [0, 0, 0], [0.36, 0.9, 0.37]); top = 0.42; break;
      case 'hardhat': dome(0.15, [0.37, 0.27, 0.38], toon('#facc15', { spec: 1.4 })); brim(0.16, 0.42, toon('#facc15', { spec: 1.4 }), 0.04); top = 0.42; break;
      case 'pilot': dome(0.1, [0.355, 0.33, 0.37], toon('#5b3a1e', { spec: 0.5 })); for (const s of [-1, 1]) n(m('cyl', cylinder(1, 1, 1, 20)), toon('#9ca3af', { spec: 2 }), [s * 0.12, 0.32, 0.22], [1.4, 0, 0], [0.07, 0.03, 0.07]); top = 0.43; break;
      case 'viking': dome(0.13, [0.35, 0.32, 0.36], toon('#9ca3af', { spec: 2 })); for (const s of [-1, 1]) n(this.cone(), toon('#f5f0e1'), [s * 0.32, 0.36, -0.03], [0, 0, -s * 1.0], [0.05, 0.22, 0.05]); top = 0.45; break;
      case 'catears': for (const s of [-1, 1]) { n(this.cone(), M, [s * 0.18, 0.3, -0.03], [0, 0, -s * 0.3], [0.09, 0.2, 0.04]); n(this.cone(), M2, [s * 0.18, 0.31, 0.0], [0, 0, -s * 0.3], [0.05, 0.13, 0.02]); } top = 0.45; break;
      case 'bunny2': for (const s of [-1, 1]) n(m('capsule', capsule(0.05, 0.36, 12)), M, [s * 0.12, 0.55, -0.05], [0, 0, -s * 0.18], [1, 1, 0.45]); top = 0.6; break;
      case 'bow': for (const s of [-1, 1]) n(m('sph', sphere(14)), M, [s * 0.11, 0.38, -0.12], [0, 0, s * 0.5], [0.13, 0.07, 0.04]); n(m('sph', sphere(10)), M2, [0, 0.38, -0.12], [0, 0, 0], [0.04, 0.04, 0.04]); top = 0.45; break;
      case 'flowercrown': for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; n(m('sph', sphere(10)), i % 2 ? M : M2, [Math.sin(a) * 0.32, 0.22, Math.cos(a) * 0.32 - 0.03], [0, 0, 0], [0.05, 0.04, 0.05]); } top = 0.3; break;
      case 'sailorcap': dome(0.2, [0.32, 0.12, 0.33], toon('#f8fafc')); brim(0.27, 0.36, toon('#f8fafc')); n(m('cyl', cylinder(1, 1, 1, 24)), toon('#111827', { spec: 1.6 }), [0, 0.22, 0.28], [0.15, 0, 0], [0.2, 0.02, 0.16]); top = 0.36; break;
    }
    // the add-on
    const fr = [0, 0.24, 0.3];
    switch (deco) {
      case 'pom': n(m('sph', sphere(12)), M2, [0, top + 0.04, -0.03], [0, 0, 0], [0.07, 0.07, 0.07]); break;
      case 'patch': n(m('cyl', cylinder(1, 1, 1, 18)), M2, fr, [1.5, 0, 0], [0.07, 0.01, 0.07]); break;
      case 'stripe': n(m('band01', torus(1, 0.1, 32, 8)), M2, [0, 0.2, -0.03], [0, 0, 0], [0.352, 0.2, 0.362]); break;
      case 'studs': for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.4; n(m('sph', sphere(6)), toon('#e5e7eb', { spec: 2.6 }), [Math.sin(a) * 0.35, 0.2, Math.cos(a) * 0.35 - 0.03], [0, 0, 0], [0.018, 0.018, 0.018]); } break;
      case 'feather': n(m('sph', sphere(10)), M2, [0.28, top - 0.02, -0.05], [0, 0, -0.6], [0.025, 0.14, 0.01]); break;
      case 'chain': n(m('arc', torus(1, 0.05, 32, 8, Math.PI)), toon('#d4af37', { spec: 2.4 }), [0, 0.2, 0.1], [1.2, 0, 3.14], [0.28, 0.28, 0.28]); break;
      case 'flame': for (let i = 0; i < 3; i++) n(this.cone(), toon(['#f97316', '#facc15', '#ef4444'][i], { spec: 0.6 }), [-0.1 + i * 0.1, 0.3, 0.27], [-0.3, 0, 0], [0.04, 0.12, 0.02]); break;
      case 'leaf': n(m('leafH', { P: [0, 0, 0, -0.5, 0.9, 0, 0, 1.2, 0, 0.5, 0.9, 0], N: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], U: [0, 0, 0, 0, 0, 0, 0, 0], I: [0, 2, 1, 0, 3, 2] }), toon('#3f9a2f', { twoSide: true }), [0, 0.2, 0.33], [-0.2, 0, 0], [0.1, 0.1, 0.1]); break;
      case 'dollar': n(m('box', box(1, 1, 1)), toon('#16a34a', { spec: 1.6 }), fr, [-0.2, 0, 0], [0.04, 0.1, 0.01]); n(m('box', box(1, 1, 1)), toon('#16a34a'), [0, 0.24, 0.3], [-0.2, 0, 0.6], [0.1, 0.02, 0.012]); break;
      case 'star': for (let i = 0; i < 5; i++) n(this.cone(), MT, fr, [1.5, 0, i * 1.256], [0.03, 0.07, 0.01]); break;
      case 'skull': n(m('sph', sphere(12)), toon('#f8fafc'), fr, [0, 0, 0], [0.05, 0.055, 0.02]); for (const s of [-1, 1]) n(m('sph', sphere(8)), toon('#111'), [s * 0.017, 0.25, 0.32], [0, 0, 0], [0.012, 0.012, 0.01]); break;
      case 'pin': for (let i = 0; i < 4; i++) n(m('cyl', cylinder(1, 1, 1, 12)), toon(PAL[i * 3 % PAL.length], { spec: 1.6 }), [-0.15 + i * 0.1, 0.22 + (i % 2) * 0.05, 0.3], [1.4, 0, 0], [0.025, 0.008, 0.025]); break;
      case 'gem': n(m('sph', sphere(8)), toon('#38bdf8', { spec: 3, shin: 200 }), fr, [0, 0, 0.78], [0.04, 0.04, 0.03]); break;
      case 'spikes': for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.6; n(this.cone(), toon('#e5e7eb', { spec: 2.6 }), [Math.sin(a) * 0.2, top - 0.02, Math.cos(a) * 0.2 - 0.05], [0, 0, 0], [0.025, 0.08, 0.025]); } break;
      case 'wings': for (const s of [-1, 1]) n(m('sph', sphere(12)), toon('#f8fafc'), [s * 0.36, 0.24, -0.08], [0, 0, s * 0.6], [0.04, 0.14, 0.02]); break;
      case 'lights': for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; n(m('sph', sphere(6)), this.mat(PAL[(i * 5) % PAL.length], { unlit: true }), [Math.sin(a) * 0.35, 0.18, Math.cos(a) * 0.35 - 0.03], [0, 0, 0], [0.02, 0.02, 0.02]); } break;
    }
  };
  P.animeEarrings = function (head, e, toon, opt) {
    if (!e || !/^w:/.test(e[2] || '')) return oldEar.call(this, head, e, toon, opt);
    const [, shape, bs] = e[2].split(':'), B = EAR_BUILDS[+bs] || EAR_BUILDS[0], sz = B[2] || 1, cnt = B[3] || 1, dangle = !!B[5], m = this.m;
    const M = toon(e[3], { spec: 2.6, shin: 140, outline: 0.004 }), M2 = toon(e[4], { spec: 2.8, shin: 160 });
    opt = opt || {}; const ex = opt.x || 0.3, ey = opt.y === undefined ? -0.1 : opt.y, ez = opt.z || 0;
    for (const s of opt.sides || [-1, 1]) for (let c = 0; c < cnt; c++) {
      const g = this.group([s * ex, ey + c * 0.035, ez]); g.scl = [sz, sz, sz]; head.kids.push(g); const n = (...a) => g.kids.push(this.node(...a));
      const drop = dangle ? 0.05 : 0; if (dangle) n(m('cyl', cylinder(1, 1, 1, 6)), M, [0, -0.025, 0], [0, 0, 0], [0.003, 0.05, 0.003]);
      switch (shape) {
        case 'stud': n(m('sph', sphere(10)), M2, [0, 0, 0.005], [0, 0, 0], [0.016, 0.016, 0.012]); break;
        case 'sqstud': n(m('box', box(1, 1, 1)), M2, [0, 0, 0.005], [0, 0, 0.78], [0.024, 0.024, 0.012]); break;
        case 'diamond': n(m('sph', sphere(6)), toon('#e0f2fe', { spec: 3.2, shin: 220 }), [0, 0, 0.006], [0, 0, 0], [0.02, 0.02, 0.014]); break;
        case 'hoop': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, -0.035, 0], [0, 0, Math.PI / 2]); break;
        case 'bighoop': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, -0.07, 0], [0, 0, Math.PI / 2], [2, 2, 2]); break;
        case 'huggie': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, -0.012, 0], [0, 0, Math.PI / 2], [0.5, 0.5, 0.9]); break;
        case 'cuff': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, 0.05, -0.01], [0, 0, Math.PI / 2], [0.7, 0.7, 0.7]); break;
        default: {
          n(m('sph', sphere(8)), M, [0, 0, 0.006], [0, 0, 0], [0.01, 0.01, 0.01]); const y = -0.04 - drop;
          const S = { cross: () => { n(m('box', box(1, 1, 1)), M2, [0, y, 0.006], [0, 0, 0], [0.012, 0.05, 0.008]); n(m('box', box(1, 1, 1)), M2, [0, y + 0.01, 0.006], [0, 0, 0], [0.032, 0.012, 0.008]); },
            dollar: () => { n(m('box', box(1, 1, 1)), M2, [0, y, 0.006], [0, 0, 0.4], [0.03, 0.01, 0.008]); n(m('box', box(1, 1, 1)), M2, [0, y, 0.006], [0, 0, 0], [0.006, 0.05, 0.008]); },
            dagger: () => { n(this.cone(), M2, [0, y - 0.01, 0.006], [0, 0, 3.14], [0.012, 0.06, 0.006]); n(m('box', box(1, 1, 1)), M, [0, y + 0.02, 0.006], [0, 0, 0], [0.03, 0.008, 0.008]); },
            spike: () => n(this.cone(), M2, [0, y + 0.02, 0.006], [0, 0, 3.14], [0.012, 0.05, 0.012]),
            bar: () => n(m('box', box(1, 1, 1)), M2, [0, y + 0.01, 0.006], [0, 0, 0], [0.008, 0.05, 0.008]),
            chaindrop: () => { for (let i = 0; i < 4; i++) n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, y + 0.02 - i * 0.02, 0.006], [0, i % 2 ? 1.57 : 0, 1.57], [0.2, 0.2, 0.2]); },
            star: () => { for (let i = 0; i < 5; i++) n(this.cone(), M2, [0, y, 0.006], [1.57, 0, i * 1.256], [0.01, 0.03, 0.004]); },
            moon: () => n(m('arc', torus(1, 0.3, 16, 6, Math.PI * 1.3)), M2, [0, y, 0.006], [0, 0, 1], [0.025, 0.025, 0.025]),
            heart: () => { for (const q of [-1, 1]) n(m('sph', sphere(10)), M2, [q * 0.009, y + 0.005, 0.006], [0, 0, q * 0.6], [0.013, 0.02, 0.008]); },
            pearl: () => n(m('sph', sphere(12)), toon('#faf7f0', { spec: 2.4 }), [0, y, 0.006], [0, 0, 0], [0.018, 0.022, 0.018]),
            feather: () => n(m('sph', sphere(10)), M2, [0, y - 0.03, 0.006], [0, 0, 0.1], [0.014, 0.07, 0.004]),
            bolt: () => { n(m('box', box(1, 1, 1)), M2, [0.005, y + 0.01, 0.006], [0, 0, 0.5], [0.008, 0.03, 0.006]); n(m('box', box(1, 1, 1)), M2, [-0.005, y - 0.015, 0.006], [0, 0, 0.5], [0.008, 0.03, 0.006]); },
            leaf: () => n(m('sph', sphere(10)), toon('#3f9a2f'), [0, y, 0.006], [0, 0, 0], [0.018, 0.03, 0.004]),
            skull: () => { n(m('sph', sphere(10)), toon('#f8fafc'), [0, y, 0.006], [0, 0, 0], [0.016, 0.018, 0.012]); },
            dice: () => n(m('box', box(1, 1, 1)), toon('#f8fafc', { spec: 1.2 }), [0, y, 0.006], [0.6, 0.6, 0], [0.02, 0.02, 0.02]),
            spade: () => { n(m('sph', sphere(10)), toon('#111827', { spec: 1.6 }), [0, y, 0.006], [0, 0, 0], [0.016, 0.016, 0.008]); n(this.cone(), toon('#111827'), [0, y + 0.016, 0.006], [0, 0, 0], [0.014, 0.02, 0.006]); },
            chandelier: () => { for (let i = -2; i <= 2; i++) n(m('cyl', cylinder(1, 1, 1, 6)), M2, [i * 0.008, y - 0.02 - (2 - Math.abs(i)) * 0.012, 0.006], [0, 0, 0], [0.003, 0.05 + (2 - Math.abs(i)) * 0.02, 0.003]); },
            tassel: () => { for (let i = 0; i < 6; i++) n(m('cyl', cylinder(1, 1, 1, 6)), M2, [(i - 2.5) * 0.004, y - 0.02, 0.006], [0, 0, 0], [0.002, 0.07, 0.002]); }
          }; (S[shape] || S.bar)();
        }
      }
    }
  };
  P.animeNecklace = function (body, nk, toon, w) {
    if (!nk || !/^w:/.test(nk[2] || '')) return oldNeck.call(this, body, nk, toon, w);
    const [, chain, pend] = nk[2].split(':'), m = this.m, MT = toon(nk[3], { spec: 2.6, shin: 140, outline: 0.004 }), M2 = toon(nk[4], { spec: 2, shin: 120 }), n = (...a) => body.kids.push(this.node(...a));
    w = w || 1; const girlN = w < 1; let py = 1.49, pz = girlN ? 0.255 : 0.235;
    const ring = (th, mat, dy, k) => n(m('nkT' + th, torus(1, th, 40, 8)), mat || MT, [0, 1.68 + (dy || 0), 0.03], [0.54, 0, 0], [0.178 * (k || 1), 0.16, 0.212 * (k || 1)]);
    const beadRing = (cnt, mat, size) => { for (let i = 0; i < cnt; i++) { const a = -1.6 + i * (3.2 / (cnt - 1)), c = Math.cos(a); n(m('sph', sphere(8)), typeof mat === 'function' ? mat(i) : mat, [Math.sin(a) * 0.18, 1.68 - c * 0.214 * Math.sin(0.54), c * 0.214 * Math.cos(0.54) + 0.03], [0, 0, 0], [size, size, size]); } };
    switch (chain) {
      case 'rope': ring(0.11); break; case 'cuban': ring(0.2); break; case 'figaro': ring(0.08); break; case 'tennis': ring(0.1, toon('#e0f2fe', { spec: 3.2, shin: 220 })); break;
      case 'beads': beadRing(22, i => i % 2 ? M2 : MT, 0.02); break;
      case 'choker2': n(m('band012', torus(1, 0.12, 32, 8)), M2, [0, 1.74, -0.005], [0.12, 0, 0], [0.098, 0.1, 0.092]); py = 1.69; pz = 0.095; break;
      case 'pearls2': beadRing(24, toon('#faf7f0', { spec: 2.4 }), 0.018); break;
      case 'tags2': ring(0.08, toon('#9ca3af', { spec: 2 })); break;
      case 'cord': ring(0.07, toon('#3b2314')); break;
      case 'double': ring(0.1); ring(0.1, null, -0.035, 1.1); py = 1.43; pz = girlN ? 0.28 : 0.255; break;
    }
    if (chain === 'tags2' && !pend) for (const q of [-1, 1]) n(m('box', box(1, 1, 1)), toon('#9ca3af', { spec: 2 }), [q * 0.014, py, pz], [0.1, 0, q * 0.15], [0.05, 0.08, 0.006]);
    if (!pend) return;
    const P2 = [0, py, pz], pn = (geo, mat, off, rot, s) => n(geo, mat, [P2[0] + off[0], P2[1] + off[1], P2[2] + off[2]], rot, s);
    const sph = s => m('sph', sphere(10)), bx = () => m('box', box(1, 1, 1)), cyl = () => m('cyl', cylinder(1, 1, 1, 16));
    const PEN = {
      cross: () => { pn(bx(), MT, [0, 0, 0], [0, 0, 0], [0.025, 0.1, 0.012]); pn(bx(), MT, [0, 0.02, 0], [0, 0, 0], [0.07, 0.022, 0.012]); }, dollar: () => { pn(bx(), MT, [0, 0, 0], [0, 0, 0.5], [0.06, 0.02, 0.01]); pn(bx(), MT, [0, 0, 0], [0, 0, 0], [0.012, 0.1, 0.01]); },
      mic: () => { pn(sph(), MT, [0, 0.03, 0], [0, 0, 0], [0.03, 0.03, 0.03]); pn(cyl(), M2, [0, -0.05, 0], [0, 0, 0], [0.012, 0.07, 0.012]); }, crown: () => { pn(cyl(), MT, [0, 0, 0], [1.57, 0, 0], [0.045, 0.012, 0.03]); for (let i = -1; i <= 1; i++) pn(this.cone(), MT, [i * 0.03, 0.035, 0], [0, 0, 0], [0.012, 0.03, 0.008]); },
      moneybag: () => { pn(sph(), toon('#a16207'), [0, 0, 0], [0, 0, 0], [0.04, 0.045, 0.03]); pn(bx(), M2, [0, 0.015, 0.03], [0, 0, 0], [0.012, 0.03, 0.002]); }, ankh: () => { pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0.03, 0], [1.57, 0, 0], [0.6, 0.6, 0.6]); pn(bx(), MT, [0, -0.03, 0], [0, 0, 0], [0.012, 0.07, 0.01]); pn(bx(), MT, [0, 0.0, 0], [0, 0, 0], [0.06, 0.012, 0.01]); },
      spade: () => { pn(sph(), toon('#111827', { spec: 1.6 }), [0, 0, 0], [0, 0, 0], [0.04, 0.035, 0.012]); pn(this.cone(), toon('#111827'), [0, 0.035, 0], [0, 0, 0], [0.035, 0.04, 0.01]); }, dice: () => pn(bx(), toon('#f8fafc', { spec: 1.2 }), [0, 0, 0], [0.5, 0.6, 0], [0.05, 0.05, 0.05]),
      leaf: () => pn(sph(), toon('#3f9a2f'), [0, 0, 0], [0, 0, 0], [0.04, 0.06, 0.008]), lion: () => { pn(sph(), MT, [0, 0, 0], [0, 0, 0], [0.05, 0.05, 0.02]); pn(sph(), M2, [0, 0, 0.015], [0, 0, 0], [0.03, 0.03, 0.01]); },
      piece: () => pn(sph(), MT, [0, 0, 0], [0, 0, 0], [0.05, 0.065, 0.015]), nameplate: () => pn(bx(), MT, [0, 0, 0], [0, 0, 0], [0.14, 0.04, 0.01]), heart: () => { for (const q of [-1, 1]) pn(sph(), M2, [q * 0.02, 0, 0], [0, 0, q * 0.6], [0.03, 0.045, 0.012]); },
      star: () => { for (let i = 0; i < 5; i++) pn(this.cone(), MT, [0, 0, 0], [1.57, 0, i * 1.256], [0.02, 0.06, 0.008]); }, lock: () => { pn(bx(), MT, [0, -0.01, 0], [0, 0, 0], [0.05, 0.045, 0.015]); pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0.02, 0], [1.57, 0, 0], [0.5, 0.5, 0.5]); },
      key: () => { pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0.03, 0], [1.57, 0, 0], [0.5, 0.5, 0.5]); pn(bx(), MT, [0, -0.02, 0], [0, 0, 0], [0.01, 0.07, 0.008]); }, skull: () => pn(sph(), toon('#f8fafc'), [0, 0, 0], [0, 0, 0], [0.04, 0.045, 0.03]),
      medallion: () => pn(cyl(), MT, [0, 0, 0], [1.57, 0, 0], [0.055, 0.01, 0.055]), bullet: () => { pn(cyl(), toon('#b87333', { spec: 2 }), [0, -0.02, 0], [0, 0, 0], [0.012, 0.05, 0.012]); pn(this.cone(), toon('#b87333'), [0, 0.03, 0], [0, 0, 0], [0.012, 0.025, 0.012]); },
      bolt: () => { pn(bx(), M2, [0.01, 0.015, 0], [0, 0, 0.5], [0.015, 0.05, 0.01]); pn(bx(), M2, [-0.01, -0.025, 0], [0, 0, 0.5], [0.015, 0.05, 0.01]); }, moon: () => pn(m('arc', torus(1, 0.3, 16, 6, Math.PI * 1.3)), MT, [0, 0, 0], [0, 0, 1], [0.045, 0.045, 0.045]),
      sun: () => { pn(cyl(), MT, [0, 0, 0], [1.57, 0, 0], [0.035, 0.01, 0.035]); for (let i = 0; i < 8; i++) pn(this.cone(), MT, [Math.sin(i * 0.785) * 0.045, Math.cos(i * 0.785) * 0.045, 0], [0, 0, -i * 0.785], [0.01, 0.02, 0.006]); },
      eye: () => { pn(sph(), toon('#f8fafc'), [0, 0, 0], [0, 0, 0], [0.05, 0.03, 0.01]); pn(sph(), toon('#2563eb'), [0, 0, 0.008], [0, 0, 0], [0.018, 0.018, 0.006]); }, hand: () => { pn(bx(), MT, [0, 0, 0], [0, 0, 0], [0.045, 0.05, 0.012]); for (let i = 0; i < 4; i++) pn(bx(), MT, [-0.018 + i * 0.012, 0.04, 0], [0, 0, 0], [0.009, 0.03, 0.01]); },
      fist: () => pn(bx(), MT, [0, 0, 0], [0, 0, 0.1], [0.055, 0.05, 0.03]), rose: () => { pn(sph(), toon('#dc2626'), [0, 0.02, 0], [0, 0, 0], [0.035, 0.03, 0.03]); pn(cyl(), toon('#16a34a'), [0, -0.04, 0], [0, 0, 0], [0.005, 0.06, 0.005]); },
      diamond: () => pn(m('sph', sphere(6)), toon('#e0f2fe', { spec: 3.2, shin: 220 }), [0, 0, 0], [0, 0, 0.78], [0.04, 0.04, 0.03]), clover: () => { for (let i = 0; i < 4; i++) pn(sph(), toon('#16a34a'), [Math.sin(i * 1.57) * 0.02, Math.cos(i * 1.57) * 0.02, 0], [0, 0, 0], [0.02, 0.02, 0.008]); },
      horseshoe: () => pn(m('arc', torus(1, 0.25, 16, 6, Math.PI * 1.4)), MT, [0, 0, 0], [0, 0, 3.6], [0.04, 0.04, 0.04]), anchor: () => { pn(bx(), MT, [0, 0, 0], [0, 0, 0], [0.012, 0.09, 0.01]); pn(m('arc', torus(1, 0.2, 16, 6, Math.PI)), MT, [0, -0.03, 0], [0, 0, 3.14], [0.035, 0.035, 0.035]); },
      sword: () => { pn(bx(), M2, [0, -0.02, 0], [0, 0, 0], [0.01, 0.1, 0.006]); pn(bx(), MT, [0, 0.03, 0], [0, 0, 0], [0.045, 0.01, 0.01]); }, shield: () => pn(sph(), MT, [0, 0, 0], [0, 0, 0], [0.05, 0.06, 0.012]),
      wing: () => pn(sph(), toon('#f8fafc'), [0, 0, 0], [0, 0, 0.6], [0.03, 0.07, 0.008]), feather: () => pn(sph(), M2, [0, 0, 0], [0, 0, 0.2], [0.015, 0.08, 0.004]), flame: () => { for (let i = 0; i < 3; i++) pn(this.cone(), toon(['#f97316', '#facc15', '#ef4444'][i]), [-0.02 + i * 0.02, 0, 0], [0, 0, 0], [0.015, 0.06, 0.008]); },
      dragon: () => { pn(sph(), toon('#16a34a'), [0, 0, 0], [0, 0, 0.4], [0.06, 0.025, 0.015]); pn(this.cone(), toon('#16a34a'), [0.05, 0.02, 0], [0, 0, -0.8], [0.015, 0.03, 0.01]); }, tooth: () => pn(this.cone(), toon('#faf7f0'), [0, 0, 0], [0, 0, 3.14], [0.02, 0.05, 0.015]), claw: () => pn(this.cone(), toon('#3f3f46'), [0, 0, 0], [0, 0, 2.6], [0.015, 0.06, 0.012]),
      coin: () => pn(cyl(), toon('#d4af37', { spec: 2.6 }), [0, 0, 0], [1.57, 0, 0], [0.04, 0.008, 0.04]), record: () => { pn(cyl(), toon('#111827', { spec: 1.6 }), [0, 0, 0], [1.57, 0, 0], [0.05, 0.006, 0.05]); pn(cyl(), toon('#dc2626'), [0, 0, 0.004], [1.57, 0, 0], [0.018, 0.006, 0.018]); },
      headphones: () => { pn(m('arc', torus(1, 0.15, 16, 6, Math.PI)), MT, [0, 0.01, 0], [0, 0, 0], [0.035, 0.035, 0.035]); for (const q of [-1, 1]) pn(cyl(), M2, [q * 0.035, -0.01, 0], [1.57, 0, 0], [0.015, 0.012, 0.015]); },
      'chain-link': () => { for (let i = 0; i < 3; i++) pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0.03 - i * 0.03, 0], [0, i % 2 ? 1.57 : 0, 1.57], [0.6, 0.6, 0.6]); }, 'padlock-heart': () => { for (const q of [-1, 1]) pn(sph(), MT, [q * 0.018, 0, 0], [0, 0, q * 0.6], [0.026, 0.038, 0.012]); pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0.035, 0], [1.57, 0, 0], [0.4, 0.4, 0.4]); },
      cherry: () => { for (const q of [-1, 1]) pn(sph(), toon('#dc2626', { spec: 1.6 }), [q * 0.018, -0.02, 0], [0, 0, 0], [0.018, 0.018, 0.018]); }, bear: () => { pn(sph(), M2, [0, 0, 0], [0, 0, 0], [0.035, 0.04, 0.02]); for (const q of [-1, 1]) pn(sph(), M2, [q * 0.025, 0.035, 0], [0, 0, 0], [0.012, 0.012, 0.01]); },
      butterfly: () => { for (const q of [-1, 1]) pn(sph(), M2, [q * 0.025, 0, 0], [0, 0, q * 0.4], [0.03, 0.04, 0.006]); }, ring: () => pn(m('hoopE', torus(0.04, 0.007, 20, 6)), MT, [0, 0, 0], [1.57, 0, 0], [0.8, 0.8, 0.8]),
      globe: () => pn(sph(), toon('#2563eb', { spec: 1.4 }), [0, 0, 0], [0, 0, 0], [0.04, 0.04, 0.04]), pyramid: () => pn(this.cone(), MT, [0, 0, 0], [0, 0.78, 0], [0.04, 0.05, 0.04])
    };
    (PEN[pend] || PEN.medallion)();
  };

  // ---------- wrists: g sits on the hand bone in the model's own units (arm along x, toward the elbow is -side) ----------
  P.animeWrist = function (g, it, toon, side) {
    if (!it || it[2] === 'none') return; const [, ty, bs] = it[2].split(':'), B = WR_BUILDS[+bs] || WR_BUILDS[0]; if (!(B[3] || [1]).includes(side)) return;
    const m = this.m, sz = B[7] || 1, iced = B[5], gem = iced === 2 ? null : iced ? toon('#e0f2fe', { spec: 3.4, shin: 240, outline: 0.0008 }) : null;
    const MT = toon(it[3], { spec: 2.6, shin: 150, outline: 0.0008 }), M2 = B[6] ? toon('#e5e7eb', { spec: 2.6, shin: 150, outline: 0.0008 }) : MT, DIAL = toon(it[4], { spec: 1.2, outline: 0.0006 });
    g.scl = [0.48, 0.44, 0.48]; const n = (...a) => g.kids.push(this.node(...a)), X = -side * 0.024, R = 0.03 * sz;
    const band = (th, mat, dx, k) => n(m('wb' + th, torus(1, th, 28, 8)), mat || MT, [X + (dx || 0) * -side, 0, 0], [0, 0, Math.PI / 2], [R * (k || 1), R * (k || 1), R * (k || 1)]);
    const studs = (cnt, mat, dx, k) => { for (let i = 0; i < cnt; i++) { const a = i / cnt * 6.283; n(m('sph', sphere(6)), typeof mat === 'function' ? mat(i) : mat, [X + (dx || 0) * -side, Math.sin(a) * R * (k || 1.12), Math.cos(a) * R * (k || 1.12)], [0, 0, 0], [0.006 * sz, 0.006 * sz, 0.006 * sz]); } };
    const rain = i => toon(['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899'][i % 6], { spec: 3, shin: 220 });
    const face = (shape, r, h) => { // the dial sits on top of the wrist (+y)
      const y = R * 1.0, cyl = () => m('cylc', cylinder(1, 1, 1, shape === 'octa' ? 8 : 24));
      if (shape === 'square' || shape === 'tonneau') { n(m('box', box(1, 1, 1)), M2, [X, y, 0], [0, 0, 0], [r * 2, h, r * (shape === 'tonneau' ? 2.4 : 2)]); n(m('box', box(1, 1, 1)), DIAL, [X, y + h * 0.52, 0], [0, 0, 0], [r * 1.6, 0.001, r * (shape === 'tonneau' ? 2 : 1.6)]); }
      else { n(cyl(), M2, [X, y, 0], [0, shape === 'octa' ? 0.39 : 0, 0], [r, h, r]); n(cyl(), DIAL, [X, y + h, 0], [0, shape === 'octa' ? 0.39 : 0, 0], [r * 0.8, 0.001, r * 0.8]); }
      for (let i = 0; i < 2; i++) n(m('box', box(1, 1, 1)), toon('#f8fafc', { unlit: true }), [X, y + h + 0.0012, 0], [0, i ? 1.0 : 2.6, 0], [0.001, 0.0005, r * (i ? 0.6 : 0.45)]);
      if (gem) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; n(m('sph', sphere(6)), gem, [X + Math.sin(a) * r * 0.9, y + h * 0.9, Math.cos(a) * r * 0.9], [0, 0, 0], [0.003, 0.003, 0.003]); }
      if (iced === 2) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; n(m('sph', sphere(6)), rain(i), [X + Math.sin(a) * r * 0.9, y + h * 0.9, Math.cos(a) * r * 0.9], [0, 0, 0], [0.003, 0.003, 0.003]); }
    };
    switch (ty) {
      case 'pres': band(0.32); face('round', 0.017, 0.008); break; case 'round': band(0.26); face('round', 0.018, 0.007); break;
      case 'diver': band(0.3); face('round', 0.019, 0.009); n(m('wbz', torus(1, 0.15, 24, 6)), toon(it[4], { spec: 1.6 }), [X, R + 0.009, 0], [0, 0, 0], [0.017, 0.017, 0.017]); break;
      case 'octa': band(0.3); face('octa', 0.019, 0.008); break; case 'tonneau': band(0.22, toon('#111827')); face('tonneau', 0.012, 0.008); break;
      case 'icedpres': band(0.32); studs(26, gem || toon('#e0f2fe', { spec: 3.4, shin: 240 })); face('round', 0.018, 0.008); if (!gem) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; n(m('sph', sphere(6)), toon('#e0f2fe', { spec: 3.4, shin: 240 }), [X + Math.sin(a) * 0.016, R + 0.007, Math.cos(a) * 0.016], [0, 0, 0], [0.003, 0.003, 0.003]); } break;
      case 'icedocta': band(0.3); studs(26, toon('#e0f2fe', { spec: 3.4, shin: 240 })); face('octa', 0.02, 0.009); break;
      case 'digital': band(0.28, toon('#111827')); face('square', 0.013, 0.008); break; case 'smart': band(0.26, toon(it[4])); face('square', 0.012, 0.007); break;
      case 'chrono': band(0.28); face('round', 0.02, 0.009); for (const q of [-1, 1]) n(m('cylc', cylinder(1, 1, 1, 10)), M2, [X, R + 0.004, q * 0.021], [Math.PI / 2, 0, 0], [0.002, 0.004, 0.002]); break;
      case 'skeleton': band(0.24, toon('#3b2314')); face('round', 0.018, 0.007); n(m('wbz', torus(1, 0.15, 24, 6)), toon('#b87333', { spec: 2 }), [X, R + 0.0072, 0], [0, 0, 0], [0.008, 0.008, 0.008]); break;
      case 'ladies': band(0.16); face('round', 0.011, 0.006); break;
      case 'cuban': band(0.36); break; case 'icedcuban': band(0.36); studs(22, toon('#e0f2fe', { spec: 3.4, shin: 240 })); break;
      case 'tennis': band(0.12); studs(24, gem || toon('#e0f2fe', { spec: 3.4, shin: 240 }), 0, 1.02); break; case 'rope': band(0.18); band(0.18, null, 0.004, 1.02); break;
      case 'figaro': band(0.15); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; n(m('box', box(1, 1, 1)), MT, [X, Math.sin(a) * R * 1.12, Math.cos(a) * R * 1.12], [a, 0, 0], [0.006, 0.004, 0.01]); } break;
      case 'bangle': band(0.14, null, 0, 1.12); break; case 'bangles': for (let i = 0; i < 5; i++) band(0.1, i % 2 ? M2 : MT, i * 0.006 - 0.012, 1.1 + i * 0.03); break;
      case 'cuff': n(m('cylc', cylinder(1, 1, 1, 24, false)), MT, [X + side * 0.012, 0, 0], [0, 0, Math.PI / 2], [R * 1.08, 0.024, R * 1.08]); break;
      case 'beads': studs(14, i => i % 2 ? MT : toon(it[4], { spec: 1.2 }), 0, 1.0); break;
      case 'charm': band(0.1); for (let i = 0; i < 5; i++) { const a = 3.14 + (i - 2) * 0.5; n(m('sph', sphere(8)), toon(['#f472b6', '#facc15', '#38bdf8', '#a3e635', '#f97316'][i], { spec: 2 }), [X, Math.cos(a) * R * 1.4, Math.sin(a) * R * 1.4], [0, 0, 0], [0.005, 0.005, 0.005]); } break;
      case 'rosary': studs(16, toon('#3b2314', { spec: 0.8 }), 0, 1.0); n(m('box', box(1, 1, 1)), MT, [X, -R * 1.5, 0], [0, 0, 0], [0.003, 0.014, 0.003]); n(m('box', box(1, 1, 1)), MT, [X, -R * 1.45, 0], [0, 0, 0], [0.003, 0.003, 0.009]); break;
      case 'band': band(0.2, toon(it[4], { spec: 0.3 })); break;
      case 'handchain': band(0.08); n(m('cylc', cylinder(1, 1, 1, 6)), MT, [X, R * 0.9, 0], [0, 0, -side * Math.PI / 2], [0.0015, 0.07, 0.0015]); n(m('sph', sphere(8)), toon('#e0f2fe', { spec: 3 }), [X + side * 0.04, R * 0.95, 0], [0, 0, 0], [0.005, 0.005, 0.005]); break;
    }
  };

  // ---------- face pieces (built on the head holder) ----------
  P.animeFace = function (head, f, toon, boy) {
    if (!f || f[2] === 'none') return; const t = f[2].slice(2), m = this.m, M = toon(f[3], { spec: /grillz|tooth|lipring|snake|septum|nose/.test(t) ? 2.8 : 0.5, shin: 140 }), n = (...a) => head.kids.push(this.node(...a));
    const MY = -0.236, MZ = 0.255; // mouth on the holder (measured on the model)
    // something held in the lips: solid pieces laid end to end, pointing out and a little down
    const stick = (parts, r, lit) => {
      const ang = 1.78, b0 = [0.03, MY - 0.002, MZ - 0.012], dir = [0, Math.cos(ang), Math.sin(ang)]; let at = 0;
      for (const [len, col, k, o] of parts) { const rr = r * (k || 1); n(m('cylc', cylinder(1, 1, 1, 14)), toon(col, Object.assign({ outline: 0.0025, spec: 0.3 }, o || {})), [b0[0], b0[1] + dir[1] * at, b0[2] + dir[2] * at], [ang, 0, 0], [rr, len, rr]); at += len; }
      if (lit) { n(m('cylc', cylinder(1, 1, 1, 14)), toon('#8a8a8a', { outline: 0.002 }), [b0[0], b0[1] + dir[1] * at, b0[2] + dir[2] * at], [ang, 0, 0], [r * 0.98, r * 0.9, r * 0.98]); at += r * 0.9;
        n(m('sph', sphere(10)), this.mat('#ff5a14', { unlit: true }), [b0[0], b0[1] + dir[1] * at, b0[2] + dir[2] * at], [0, 0, 0], [r * 0.95, r * 0.95, r * 0.6]);
        for (let i = 0; i < 3; i++) n(m('sph', sphere(8)), this.mat('#d8dde6', { unlit: true, alpha: 0.35 - i * 0.08, blend: true }), [b0[0] + i * 0.012, b0[1] + dir[1] * at + 0.03 + i * 0.035, b0[2] + dir[2] * at], [0, 0, 0], [0.012 + i * 0.006, 0.016 + i * 0.008, 0.012 + i * 0.006]); }
    };
    switch (t) {
      case 'grillz': for (let i = 0; i < 6; i++) n(m('box', box(1, 1, 1)), M, [-0.05 + i * 0.02, MY - 0.004, MZ + 0.005], [0, 0, 0], [0.016, 0.018, 0.01]); break;
      case 'grillzfull': for (const yy of [-0.004, -0.02]) for (let i = 0; i < 7; i++) n(m('box', box(1, 1, 1)), M, [-0.06 + i * 0.02, MY + yy, MZ + 0.005], [0, 0, 0], [0.016, 0.016, 0.01]); break;
      case 'fangs': for (const s of [-1, 1]) n(this.cone(), toon('#faf7f0'), [s * 0.03, MY - 0.004, MZ + 0.008], [0, 0, 3.14], [0.008, 0.025, 0.008]); break;
      case 'goldtooth': n(m('box', box(1, 1, 1)), M, [0.02, MY - 0.006, MZ + 0.006], [0, 0, 0], [0.016, 0.018, 0.01]); break;
      case 'cig': stick([[0.035, '#d9a35b'], [0.075, '#f7f5f0']], 0.009, 1); break; case 'joint': stick([[0.02, '#ede6d6', 0.75], [0.05, '#f4efe4', 0.95], [0.05, '#efe8d6', 1.2]], 0.011, 1); break; case 'blunt': stick([[0.13, '#6a4322', 1, { spec: 0.6 }]], 0.014, 1); break; case 'cigar': stick([[0.03, '#5a321a'], [0.008, '#c9a227', 1.05, { spec: 2 }], [0.11, '#6b3d1f']], 0.02, 1); break;
      case 'toothpick': stick([[0.09, '#d6b98c']], 0.003); break; case 'straw': stick([[0.12, '#f43f5e']], 0.006); break;
      case 'tongue': n(m('sph', sphere(12)), toon('#f472b6'), [0, MY - 0.03, MZ + 0.01], [0.4, 0, 0], [0.03, 0.04, 0.015]); break;
      case 'lipring': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0.02, MY - 0.02, MZ + 0.005], [0, 1.57, 0], [0.4, 0.4, 0.4]); break;
      case 'snakebites': for (const s of [-1, 1]) n(m('sph', sphere(8)), M, [s * 0.03, MY - 0.022, MZ + 0.005], [0, 0, 0], [0.008, 0.008, 0.008]); break;
      case 'septum': n(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [0, MY + 0.06, MZ + 0.03], [0, 1.57, 0], [0.35, 0.35, 0.35]); break;
      case 'nosestud': n(m('sph', sphere(8)), M, [0.022, MY + 0.08, MZ + 0.02], [0, 0, 0], [0.008, 0.008, 0.008]); break;
      case 'mustache': for (const s of [-1, 1]) n(m('sph', sphere(10)), M, [s * 0.026, MY + 0.04, MZ + 0.006], [0, 0, s * 0.3], [0.03, 0.009, 0.01]); break;
      case 'goatee': n(m('sph', sphere(10)), M, [0, MY - 0.05, MZ - 0.01], [0, 0, 0], [0.03, 0.035, 0.02]); break;
      case 'beard': n(m('sph', sphere(16)), M, [0, MY - 0.05, MZ - 0.06], [0, 0, 0], [0.11, 0.06, 0.07]); for (const s of [-1, 1]) n(m('sph', sphere(10)), M, [s * 0.03, MY + 0.03, MZ + 0.005], [0, 0, s * 0.3], [0.035, 0.012, 0.012]); break;
      case 'chinstrap': n(m('arc', torus(1, 0.05, 32, 8, Math.PI)), M, [0, MY + 0.02, MZ - 0.12], [0.3, 0, 3.14], [0.17, 0.12, 0.17]); break;
      case 'stubble': n(m('sph', sphere(16)), toon(f[3], { alpha: 0.35, blend: true }), [0, MY - 0.03, MZ - 0.06], [0, 0, 0], [0.15, 0.07, 0.09]); break;
      case 'lipstick': n(m('sph', sphere(12)), toon(f[3], { spec: 1.2 }), [0, MY, MZ + 0.002], [0, 0, 0], [0.026, 0.007, 0.006]); break;
      case 'gloss': n(m('sph', sphere(12)), toon(f[3], { alpha: 0.6, blend: true, spec: 3, shin: 200 }), [0, MY, MZ + 0.002], [0, 0, 0], [0.026, 0.007, 0.006]); break;
      case 'beauty': n(m('sph', sphere(8)), toon('#3b1d0a'), [0.06, MY + 0.03, MZ - 0.005], [0, 0, 0], [0.006, 0.006, 0.004]); break;
      case 'bandaid': n(m('box', box(1, 1, 1)), toon('#e8c39e'), [0.1, MY + 0.12, MZ - 0.03], [0, 0.3, 0.4], [0.06, 0.02, 0.006]); break;
      case 'scar': n(m('box', box(1, 1, 1)), toon('#b45353'), [-0.1, MY + 0.16, MZ - 0.02], [0, -0.3, 0.9], [0.06, 0.006, 0.004]); break;
    }
  };

  // ---------- eye pictures: drawn over the model's iris spots (two irises, one per half of the picture) ----------
  function eyeCanvas(base, item, sizeId) {
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const k = (EYE_SIZES.find(e => e[0] === sizeId) || EYE_SIZES[1])[2], it = EYES.find(e => e[0] === item);
    for (const cx of [255, 767]) {
      x.save(); x.translate(cx, 255); x.scale(k, k);
      if (!it || it[2] === 0) { x.drawImage(base, cx - 256, 0, 512, 512, -256, -255, 512, 512); x.restore(); continue; }
      const [, , pi, ci] = it, [, c1, c2] = EYE_COLS[ci], pu = PUPILS[pi][0], rx = 118, ry = 135;
      x.save(); x.scale(1, ry / rx); // draw as a circle, stretched to the iris shape
      const g = x.createRadialGradient(0, -20, 10, 0, 0, rx); g.addColorStop(0, c1); g.addColorStop(1, c2);
      if (EYE_COLS[ci][0] === 'Rainbow') { const cg = x.createConicGradient ? x.createConicGradient(0, 0, 0) : null; if (cg) { ['#f43f5e', '#f59e0b', '#facc15', '#22c55e', '#22d3ee', '#6366f1', '#d946ef', '#f43f5e'].forEach((cc, i) => cg.addColorStop(i / 7, cc)); x.fillStyle = cg; } else x.fillStyle = g; } else x.fillStyle = g;
      x.beginPath(); x.arc(0, 0, rx, 0, 6.283); x.fill();
      if (EYE_COLS[ci][0] === 'Galaxy') { x.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = (i * 37 % 100); x.fillRect(Math.cos(a) * r, Math.sin(a) * r, 3, 3); } }
      x.strokeStyle = 'rgba(0,0,0,0.55)'; x.lineWidth = 10; x.beginPath(); x.arc(0, 0, rx - 5, 0, 6.283); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 3; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; x.beginPath(); x.moveTo(Math.cos(a) * 40, Math.sin(a) * 40); x.lineTo(Math.cos(a) * 100, Math.sin(a) * 100); x.stroke(); }
      const D = '#05050a'; x.fillStyle = D; x.strokeStyle = D;
      const poly = pts => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fill(); };
      const star = (r1, r2, nn) => { const pts = []; for (let i = 0; i < nn * 2; i++) { const a = i / (nn * 2) * 6.283 - 1.571, r = i % 2 ? r2 : r1; pts.push([Math.cos(a) * r, Math.sin(a) * r]); } poly(pts); };
      switch (pu) {
        case 'round': x.beginPath(); x.arc(0, 0, 48, 0, 6.283); x.fill(); break;
        case 'cat': x.beginPath(); x.ellipse(0, 0, 14, 100, 0, 0, 6.283); x.fill(); break;
        case 'goat': x.beginPath(); x.ellipse(0, 0, 80, 18, 0, 0, 6.283); x.fill(); break;
        case 'dog': x.beginPath(); x.arc(0, 0, 70, 0, 6.283); x.fill(); break;
        case 'fish': x.beginPath(); x.arc(0, 0, 95, 0, 6.283); x.fill(); x.fillStyle = c1; x.beginPath(); x.arc(0, 0, 100, 0, 6.283); x.lineWidth = 6; x.strokeStyle = c1; x.stroke(); break;
        case 'snake': x.beginPath(); x.ellipse(0, 0, 8, 110, 0, 0, 6.283); x.fill(); break;
        case 'shark': x.beginPath(); x.arc(0, 0, 112, 0, 6.283); x.fill(); break;
        case 'star': star(70, 30, 5); break; case 'flower': star(60, 35, 8); break;
        case 'heart': x.beginPath(); x.moveTo(0, 55); x.bezierCurveTo(-90, -5, -45, -75, 0, -30); x.bezierCurveTo(45, -75, 90, -5, 0, 55); x.fill(); break;
        case 'spiral': x.lineWidth = 9; x.beginPath(); for (let t = 0; t < 22; t += 0.1) { const r = t * 4.6; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.stroke(); break;
        case 'ring': x.lineWidth = 14; x.beginPath(); x.arc(0, 0, 50, 0, 6.283); x.stroke(); break;
        case 'triple': x.lineWidth = 8; for (const r of [25, 55, 85]) { x.beginPath(); x.arc(0, 0, r, 0, 6.283); x.stroke(); } break;
        case 'cross': x.fillRect(-12, -80, 24, 160); x.fillRect(-80, -12, 160, 24); break;
        case 'x': x.rotate(0.785); x.fillRect(-12, -80, 24, 160); x.fillRect(-80, -12, 160, 24); break;
        case 'void': x.fillStyle = '#000'; x.beginPath(); x.arc(0, 0, 100, 0, 6.283); x.fill(); break;
        case 'dot': x.beginPath(); x.arc(0, 0, 14, 0, 6.283); x.fill(); break;
        case 'moon': x.beginPath(); x.arc(0, 0, 55, 0, 6.283); x.fill(); x.fillStyle = c1; x.beginPath(); x.arc(22, -12, 46, 0, 6.283); x.fill(); break;
        case 'diamond': poly([[0, -70], [45, 0], [0, 70], [-45, 0]]); break;
        case 'dollar': x.font = 'bold 150px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 0, 8); break;
        case 'clover': for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(Math.cos(i * 1.571) * 30, Math.sin(i * 1.571) * 30, 28, 0, 6.283); x.fill(); } break;
        case 'slit2': for (const q of [-1, 1]) { x.beginPath(); x.ellipse(q * 30, 0, 10, 85, 0, 0, 6.283); x.fill(); } break;
        case 'bloodshot': x.beginPath(); x.arc(0, 0, 40, 0, 6.283); x.fill(); x.strokeStyle = '#dc2626'; x.lineWidth = 4; for (let i = 0; i < 14; i++) { const a = i * 0.45; x.beginPath(); x.moveTo(Math.cos(a) * 118, Math.sin(a) * 118); x.quadraticCurveTo(Math.cos(a + 0.2) * 95, Math.sin(a + 0.2) * 95, Math.cos(a) * 80, Math.sin(a) * 80); x.stroke(); } break;
        case 'glow': { const gg = x.createRadialGradient(0, 0, 5, 0, 0, 90); gg.addColorStop(0, '#ffffff'); gg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gg; x.beginPath(); x.arc(0, 0, 90, 0, 6.283); x.fill(); break; }
      }
      x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.arc(-38, -45, 20, 0, 6.283); x.fill(); x.beginPath(); x.arc(30, 40, 8, 0, 6.283); x.fill();
      x.restore(); x.restore();
    }
    return c;
  }
  // outfit patterns, painted where the clothes go
  const PATF = {
    plain: () => 0, stripes: (X, Y) => Math.floor(Y * 40) % 2, pinstripe: X => Math.abs((X * 50) % 1) < 0.12 ? 1 : 0, camo: (X, Y, Z) => (Math.sin(X * 37 + Math.sin(Y * 23) * 2) + Math.sin(Y * 41 + Z * 17) > 0.6 ? 1 : Math.sin(X * 19 - Y * 31) > 0.7 ? 2 : 0),
    flames: (X, Y) => Y < 0.9 + 0.06 * Math.sin(X * 60) * Math.sin(Y * 30 + X * 9) ? 1 : 0, checker: (X, Y, Z) => (Math.floor(X * 25) + Math.floor(Y * 25) + Math.floor(Z * 25)) & 1, plaid: (X, Y) => (Math.floor(X * 30) % 3 === 0 || Math.floor(Y * 30) % 3 === 0) ? 1 : 0,
    polka: (X, Y) => { const a = X * 40, b = Y * 40; return Math.hypot(a - Math.round(a), b - Math.round(b)) < 0.25 ? 1 : 0; }, tiedye: (X, Y) => Math.floor((Math.hypot(X, Y - 0.95) * 60 + Math.atan2(X, Y - 0.95) * 2)) % 3, gradient: (X, Y) => Y > 1.0 ? 1 : Y > 0.92 ? 2 : 0,
    chevron: (X, Y) => Math.floor(Y * 30 + Math.abs(X) * 30) % 2, leopard: (X, Y, Z) => Math.sin(X * 70) * Math.sin(Y * 70 + Z * 30) > 0.6 ? 1 : 0, zebra: (X, Y) => Math.sin(X * 15 + Y * 90 + Math.sin(X * 40) * 2) > 0.3 ? 1 : 0, tiger: (X, Y) => Math.sin(Y * 70 + Math.sin(X * 30) * 3) > 0.75 ? 1 : 0,
    snake: (X, Y) => { const a = X * 60, b = Y * 60 + (Math.floor(a) % 2) * 0.5; return Math.abs(b - Math.round(b)) < 0.12 || Math.abs(a - Math.round(a)) < 0.1 ? 1 : 0; }, galaxy: (X, Y, Z) => (Math.sin(X * 400 + Y * 900) * Math.sin(Y * 700 + Z * 500) > 0.97 ? 2 : Math.sin(X * 11 + Y * 7) > 0.3 ? 1 : 0),
    marble: (X, Y) => Math.abs(Math.sin(X * 30 + Math.sin(Y * 20) * 4)) < 0.12 ? 1 : 0, money: (X, Y) => (Math.floor(X * 20) + Math.floor(Y * 14)) % 4 === 0 ? 1 : 0, lightning: (X, Y) => Math.abs(X - (Math.abs(((Y * 20) % 2) - 1) - 0.5) * 0.06) < 0.012 ? 1 : 0,
    stars: (X, Y) => { const a = X * 30, b = Y * 30; const d = Math.hypot(a - Math.round(a), b - Math.round(b)); return d < 0.12 ? 1 : 0; }, diamonds: (X, Y) => (Math.abs((X * 25) % 1 - 0.5) + Math.abs((Y * 25) % 1 - 0.5)) < 0.3 ? 1 : 0, waves: (X, Y) => Math.floor(Y * 35 + Math.sin(X * 60) * 1.2) % 2,
    zigzag: (X, Y) => Math.floor(Y * 30 + Math.abs(((X * 40) % 2) - 1)) % 2, splatter: (X, Y, Z) => Math.sin(X * 97 + Z * 31) * Math.sin(Y * 83) * Math.sin(X * 13 + Y * 29) > 0.3 ? 1 : 0, halftone: (X, Y) => { const a = X * 60, b = Y * 60; return Math.hypot(a - Math.round(a), b - Math.round(b)) < (Y - 0.78) * 1.4 ? 1 : 0; },
    circuit: (X, Y) => (Math.abs((X * 30) % 1) < 0.07 && Math.floor(Y * 12) % 2) || (Math.abs((Y * 30) % 1) < 0.07 && Math.floor(X * 12) % 2) ? 1 : 0, bricks: (X, Y) => { const r = Math.floor(Y * 30); return Math.abs((Y * 30) % 1) < 0.1 || Math.abs((X * 15 + (r % 2) * 0.5) % 1) < 0.06 ? 1 : 0; },
    honeycomb: (X, Y) => Math.abs(Math.sin(X * 60) + Math.sin((X * 0.5 + Y * 0.866) * 60) + Math.sin((-X * 0.5 + Y * 0.866) * 60)) < 0.4 ? 1 : 0, argyle: (X, Y) => ((Math.abs((X * 12) % 1 - 0.5) + Math.abs((Y * 8) % 1 - 0.5)) < 0.5 ? 1 : 0) + (Math.abs(((X + Y) * 30) % 1) < 0.05 ? 1 : 0),
    houndstooth: (X, Y) => ((Math.floor(X * 40) + Math.floor(Y * 40)) % 4 < 2) !== ((Math.floor(X * 80) + Math.floor(Y * 80)) % 2 === 0) ? 1 : 0, triangles: (X, Y) => ((X * 25) % 1) > ((Y * 25) % 1) ? 1 : 0, rings: (X, Y) => Math.floor(Math.hypot(X, Y - 0.95) * 50) % 2, crosses: (X, Y) => (Math.abs((X * 20) % 1 - 0.5) < 0.08 && Math.abs((Y * 20) % 1 - 0.5) < 0.3) || (Math.abs((Y * 20) % 1 - 0.5) < 0.08 && Math.abs((X * 20) % 1 - 0.5) < 0.3) ? 1 : 0,
    dots: (X, Y) => { const a = X * 80, b = Y * 80; return Math.hypot(a - Math.round(a), b - Math.round(b)) < 0.2 ? 1 : 0; }, racing: X => Math.abs(X) < 0.03 && Math.abs(X) > 0.012 ? 1 : 0, split: X => X > 0 ? 1 : 0, sleeves: (X, Y, Z, arm) => arm ? 1 : 0, panels: (X, Y) => Y > 0.98 ? 1 : 0,
    jersey: (X, Y, Z, arm) => arm && Math.abs(X) > 0.25 ? 1 : Y > 1.05 ? 1 : 0, number: (X, Y, Z) => Z < 0 && Math.abs(X) < 0.06 && Y > 0.9 && Y < 1.05 && (Math.abs(X) > 0.04 || Math.abs(Y - 0.975) < 0.01 || Math.abs(Y - 0.92) < 0.01 || Math.abs(Y - 1.03) < 0.01) ? 1 : 0,
    skulls: (X, Y) => { const a = X * 18, b = Y * 18, u = a - Math.round(a), v = b - Math.round(b); return Math.hypot(u, v) < 0.2 && !(Math.hypot(u - 0.07, v) < 0.05 || Math.hypot(u + 0.07, v) < 0.05) ? 1 : 0; }, leaves: (X, Y) => { const a = X * 14, b = Y * 14, u = a - Math.round(a), v = b - Math.round(b); return (u * u * 8 + v * v * 2) < 0.12 && Math.abs(u) > 0.02 ? 1 : 0; },
    spades: (X, Y) => { const a = X * 16, b = Y * 16, u = a - Math.round(a), v = b - Math.round(b); return (Math.hypot(u - 0.08, v + 0.05) < 0.11 || Math.hypot(u + 0.08, v + 0.05) < 0.11 || (v > -0.05 && Math.abs(u) < 0.2 - v * 0.9 && v < 0.2)) ? 1 : 0; }, dice: (X, Y) => { const a = X * 10, b = Y * 10, u = a - Math.floor(a), v = b - Math.floor(b); return u < 0.06 || v < 0.06 ? 1 : Math.hypot(u - 0.5, v - 0.5) < 0.1 ? 2 : 0; },
    barcode: (X, Y) => Y > 0.95 && Y < 1.05 && Math.sin(X * 400) * Math.sin(X * 170) > 0 ? 1 : 0, glitch: (X, Y) => Math.sin(Math.floor(Y * 60) * 12.9) > 0.6 ? 1 : Math.sin(Math.floor(Y * 60) * 7.3) > 0.85 ? 2 : 0, ombre: (X, Y) => (Y * 10) % 1 < (Y - 0.8) * 3 ? 1 : 0,
    rainbow: (X, Y) => 3 + Math.floor(Y * 25) % 6, drip: (X, Y) => Y > 1.03 - Math.max(0, Math.sin(X * 70)) * 0.08 ? 1 : 0, smoke: (X, Y, Z) => Math.sin(X * 25 + Math.sin(Y * 20 + Z * 10) * 3) * Math.sin(Y * 15) > 0.35 ? 1 : 0
  };
  const RAINBOW = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255));
  function patternColor(id, X, Y, Z, arm, C1, C2) {
    const p = String(id || '').split('~')[1]; if (!p || p === 'plain' || !PATF[p]) return C1;
    const v = PATF[p](X, Y, Z, arm); if (!v) return C1; if (v === 2) return C1.map((c, i) => (c + C2[i]) / 2 * 0.7 + 0.15); if (v >= 3) return RAINBOW[(v - 3) % 6]; return C2;
  }
  // the cut name (tee, hoodie…) for code that only knows the 10 cuts
  const cutOf = o => String(o || 'tee').split('~')[0];
  if (A.draw) { const d0 = A.draw; A.draw = function (L, ...r) { return d0.call(this, Object.assign({}, L, { outfit: cutOf(L && L.outfit) }), ...r); }; }
  if (P.buildAnime) { const b0 = P.buildAnime; P.buildAnime = function (L) { const r = b0.call(this, L ? Object.assign({}, L, { outfit: cutOf(L.outfit) }) : L); return r; }; }
  if (P.outfitTex) { const t0 = P.outfitTex; P.outfitTex = function (L, ...r) { return t0.call(this, Object.assign({}, L, { outfit: cutOf(L.outfit) }), ...r); }; }

  root.WARDROBE = { WRIST, eyeCanvas, patternColor, cutOf, HATS, EARRINGS, NECKLACES, OUTFITS, OUT_PRICE, EYES, PUPILS, EYE_COLS, EYE_SIZES, FACE, PATTERNS, CUTS };
})(window);
