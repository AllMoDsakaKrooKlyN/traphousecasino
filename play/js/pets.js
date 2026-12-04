/* Pets: the animals people really have with them in the hood (pit bulls, Rottweilers, Chihuahuas, a parrot on the shoulder…).
   Your pet comes with you to every game and sits by your seat. Dress them up: collars, chains, leashes, vests, hats, shades.
   Every category has its own top tier (Suspicious Bags only) and the bootleg man has his own. */
(function (root) {
  'use strict';
  const G3x = root.G3; if (!G3x) return;
  const { sphere, cylinder, box, torus, capsule } = G3x;
  const BG = root.BAGS, BL = root.BOOTLEG, LX = BG ? BG.LUXE : [['VVS diamond', '#f4f6f8', '#eaf8ff']], lx = i => LX[((i % LX.length) + LX.length) % LX.length];
  // ---------- the animals: [id, name, price, spec] ----------
  // spec: kind (dog/cat/bird/snake/lizard), size, coat, coat2 (patches/chest), nose, ears (crop/floppy/up/bat/rose), tail (dock/whip/curl/fluff), build (stocky/lean/tiny/fluffy), snout (short/long/flat)
  const BREEDS = [
    ['pit', 'Pit bull', 'dog', 0.95, { ears: 'rose', tail: 'whip', build: 'stocky', snout: 'mid' }, [['blue', 'Blue nose', '#6b7787', '#e8e8e8', '#4a5260'], ['red', 'Red nose', '#a0522d', '#f0e0d0', '#8a4a3a'], ['brindle', 'Brindle', '#5a3a22', '#e8d8c8', '#2a2020'], ['white', 'White', '#f2efe8', '#f2efe8', '#d48a8a'], ['black', 'Black', '#18181b', '#e8e8e8', '#111'], ['fawn', 'Fawn', '#c99a62', '#f4e6d2', '#3a2a20']], 0],
    ['bully', 'American bully', 'dog', 0.9, { ears: 'crop', tail: 'whip', build: 'bully', snout: 'short' }, [['tri', 'Tri-color', '#2a2a2e', '#c98a4a', '#111'], ['lilac', 'Lilac', '#9a8a94', '#ece4ea', '#6a5a66'], ['choc', 'Chocolate', '#5a3a26', '#efe3d6', '#3a2618'], ['merle', 'Merle', '#7a8494', '#2a2a30', '#333']], 15000],
    ['rott', 'Rottweiler', 'dog', 1.08, { ears: 'floppy', tail: 'dock', build: 'stocky', snout: 'mid', points: 1 }, [['std', 'Black & tan', '#18181b', '#a0522d', '#111']], 12000],
    ['chi', 'Chihuahua', 'dog', 0.42, { ears: 'bat', tail: 'curl', build: 'tiny', snout: 'short' }, [['tan', 'Tan', '#d2a46a', '#f5e6d0', '#3a2a20'], ['black', 'Black & tan', '#1e1e22', '#c98a4a', '#111'], ['white', 'White', '#f4f1ea', '#f4f1ea', '#d48a8a'], ['choc', 'Chocolate', '#5a3a26', '#c98a4a', '#3a2618']], 0],
    ['shep', 'German shepherd', 'dog', 1.12, { ears: 'up', tail: 'fluff', build: 'lean', snout: 'long', saddle: 1 }, [['std', 'Black & tan', '#b07a3c', '#1a1a1d', '#111'], ['black', 'All black', '#18181b', '#2a2a2e', '#111']], 12000],
    ['dobe', 'Doberman', 'dog', 1.12, { ears: 'up', tail: 'dock', build: 'lean', snout: 'long', points: 1 }, [['std', 'Black & rust', '#18181b', '#a0522d', '#111'], ['red', 'Red & rust', '#6b2e1e', '#c06a3a', '#3a1a10']], 14000],
    ['corso', 'Cane Corso', 'dog', 1.18, { ears: 'crop', tail: 'dock', build: 'stocky', snout: 'short' }, [['black', 'Black', '#1a1a1d', '#2a2a2e', '#111'], ['blue', 'Blue', '#5a6270', '#6a7280', '#3a4250']], 25000],
    ['husky', 'Husky', 'dog', 1.0, { ears: 'up', tail: 'fluff', build: 'fluffy', snout: 'long', mask: 1 }, [['std', 'Gray & white', '#6b7280', '#f4f4f2', '#111'], ['red', 'Red & white', '#a0522d', '#f4f4f2', '#111']], 15000],
    ['frenchie', 'French bulldog', 'dog', 0.55, { ears: 'bat', tail: 'dock', build: 'bully', snout: 'flat' }, [['fawn', 'Fawn', '#d2a46a', '#f0e0c8', '#111'], ['blue', 'Blue', '#6b7787', '#d8dce2', '#333'], ['brindle', 'Brindle', '#3a2a20', '#e8d8c8', '#111']], 18000],
    ['bulldog', 'English bulldog', 'dog', 0.62, { ears: 'rose', tail: 'dock', build: 'bully', snout: 'flat', jowls: 1 }, [['white', 'White & fawn', '#f2efe8', '#c99a62', '#111']], 15000],
    ['yorkie', 'Yorkie', 'dog', 0.4, { ears: 'up', tail: 'fluff', build: 'fluffy', snout: 'short' }, [['std', 'Blue & tan', '#3a4250', '#c9a26a', '#111']], 8000],
    ['poodle', 'Poodle', 'dog', 0.75, { ears: 'floppy', tail: 'fluff', build: 'fluffy', snout: 'long' }, [['white', 'White', '#f4f1ea', '#f4f1ea', '#111'], ['black', 'Black', '#18181b', '#18181b', '#111'], ['apricot', 'Apricot', '#e0a870', '#e0a870', '#3a2a20']], 9000],
    ['boxer', 'Boxer', 'dog', 1.0, { ears: 'floppy', tail: 'dock', build: 'lean', snout: 'short' }, [['fawn', 'Fawn', '#c98a4a', '#f4efe6', '#111']], 9000],
    ['mutt', 'Block mutt', 'dog', 0.85, { ears: 'floppy', tail: 'whip', build: 'lean', snout: 'mid' }, [['brown', 'Brown', '#7a5a3a', '#d8c8a8', '#2a2020'], ['spotted', 'Spotted', '#f0ece4', '#3a2a20', '#111']], 0],
    ['cat', 'Alley cat', 'cat', 0.5, { ears: 'up', tail: 'whip', build: 'lean', snout: 'short' }, [['black', 'Black', '#16161a', '#16161a', '#e8b4b4'], ['orange', 'Orange tabby', '#d97b2b', '#f2d2a2', '#e8b4b4'], ['gray', 'Gray', '#7a7f88', '#d8dce2', '#e8b4b4'], ['calico', 'Calico', '#f2efe8', '#d97b2b', '#e8b4b4']], 3000],
    ['parrot', 'Macaw (parrot)', 'bird', 0.6, { }, [['red', 'Scarlet', '#d41f2b', '#f5c518', '#1e4fd8'], ['blue', 'Blue & gold', '#1e6fd8', '#f5c518', '#111']], 20000],
    ['cockatoo', 'Cockatoo', 'bird', 0.5, { crest: 1 }, [['white', 'White', '#f4f4f2', '#f5e04a', '#111']], 15000],
    ['pigeon', 'Racing pigeon', 'bird', 0.35, { }, [['gray', 'Gray', '#8a909a', '#5a8a7a', '#c06070']], 2000],
    ['rooster', 'Fighting rooster', 'bird', 0.55, { comb: 1 }, [['red', 'Red', '#a03a1a', '#1a4a2a', '#d4a017']], 6000],
    ['python', 'Ball python', 'snake', 0.7, { }, [['std', 'Brown', '#7a5a2a', '#3a2a14', '#111'], ['albino', 'Albino', '#f4ead2', '#f2c94c', '#d84a4a']], 18000],
    ['iguana', 'Iguana', 'lizard', 0.6, { }, [['green', 'Green', '#3f8a3a', '#7ab84a', '#111']], 9000]];
  const PETS = [['none', 'No pet', 0, { kind: 'none' }]];
  BREEDS.forEach(([b, bn, kind, size, sp, coats, base]) => coats.forEach(([c, cn, coat, coat2, nose], k) => PETS.push([b + '_' + c, cn + ' ' + bn.toLowerCase(), base + k * 1500, Object.assign({ kind, size, coat, coat2, nose, breed: b }, sp)])));
  // ---------- dress them up ----------
  const COLS = [['black', '#16161a'], ['red', '#c8102e'], ['blue', '#1e4fd8'], ['pink', '#ff5fa2'], ['green', '#1f7a3a'], ['purple', '#6a1fb0'], ['white', '#f4f4f2'], ['orange', '#f06a14'], ['camo', '#5c6b3d'], ['brown', '#6b3e1f']];
  const METAL = [['gold', '#d4af37'], ['silver', '#c9ced6'], ['rose gold', '#e8a08a'], ['black steel', '#2a2d33']];
  const mk = (styles, cols, base, nameFn) => { const L = []; styles.forEach(s => cols.forEach(c => L.push([s[0] + '_' + c[0], nameFn ? nameFn(s, c) : c[0].replace(/^./, q => q.toUpperCase()) + ' ' + s[1], Math.round(s[2] * base / 50) * 50, { s: s[0], c: c[1] }]))); return L; };
  const COLLARS = [['none', 'No collar', 0, { s: 'none' }]].concat(mk([['leather', 'leather collar', 1], ['spiked', 'spiked collar', 2.5], ['studded', 'studded collar', 2], ['nylon', 'nylon collar', 0.6]], COLS, 600), mk([['chain', 'chain collar', 4], ['cuban', 'Cuban link collar', 8]], METAL, 1500, (s, c) => c[0].replace(/^./, q => q.toUpperCase()) + ' ' + s[1]));
  const LEASHES = [['none', 'No leash', 0, { s: 'none' }]].concat(mk([['rope', 'rope leash', 1], ['leather', 'leather leash', 1.5], ['nylon', 'nylon leash', 0.8]], COLS, 500), mk([['chain', 'chain leash', 4]], METAL, 1500, (s, c) => c[0].replace(/^./, q => q.toUpperCase()) + ' chain leash'));
  const VESTS = [['none', 'Nothing', 0, { s: 'none' }]].concat(mk([['hoodie', 'hoodie', 2], ['sweater', 'sweater', 1.6], ['harness', 'harness', 1.2], ['tee', 'tee', 1], ['jersey', 'jersey', 2.2], ['puffer', 'puffer jacket', 3]], COLS, 700));
  const HATS = [['none', 'No hat', 0, { s: 'none' }]].concat(mk([['fitted', 'fitted cap', 1.5], ['bandana', 'bandana', 0.8], ['beanie', 'beanie', 1], ['durag', 'durag', 1.2]], COLS, 600));
  const SHADES = [['none', 'No shades', 0, { s: 'none' }]].concat(mk([['shades', 'shades', 1], ['round', 'round shades', 1.2], ['goggles', 'doggles', 1.6]], COLS.slice(0, 6), 700));
  const TAGS = [['none', 'No tag', 0, { s: 'none' }]].concat(mk([['bone', 'bone tag', 1], ['heart', 'heart tag', 1], ['dollar', '$ tag', 1.6], ['crown', 'crown tag', 2]], METAL, 900, (s, c) => c[0].replace(/^./, q => q.toUpperCase()) + ' ' + s[1]));
  const G = { p_pet: { name: '🐶 Pet', list: PETS }, p_collar: { name: '⭕ Collar', list: COLLARS }, p_leash: { name: '🦮 Leash', list: LEASHES }, p_vest: { name: '🧥 Fit', list: VESTS }, p_hat: { name: '🧢 Hat', list: HATS }, p_shades: { name: '🕶️ Shades', list: SHADES }, p_tag: { name: '🏷️ Tag', list: TAGS } };
  // top tier (bags, 40 each) and the bootleg man's own (100 each)
  if (BG && BL) {
    const LUXS = { p_collar: [['icedcuban', 'iced Cuban link collar'], ['icedspike', 'diamond spiked collar'], ['tennis', 'tennis collar'], ['paveleather', 'pavé leather collar']], p_leash: [['icedchain', 'iced chain leash'], ['goldrope', 'gold rope leash']], p_vest: [['mink', 'mink coat'], ['icedvest', 'rhinestone vest'], ['goldpuffer', 'gold puffer'], ['velvet', 'velvet hoodie']], p_hat: [['crown', 'crown'], ['icedfitted', 'iced fitted cap'], ['tiara', 'tiara']], p_shades: [['icedshades', 'iced shades'], ['goldaviator', 'gold aviators']], p_tag: [['icedbone', 'iced bone tag'], ['nameplate', 'iced nameplate'], ['icedcrown', 'iced crown tag'], ['icedmoney', 'iced $ tag']] };
    for (const cat in LUXS) { const L0 = G[cat].list, S = LUXS[cat];
      for (let i = 0; i < 40; i++) { const L = lx(i * 3 + cat.length), st = S[i % S.length], id = 'lx' + i; L0.push([id, L[0] + ' ' + st[1], 0, { s: st[0], c: L[1], ice: L[2], lux: 1 }]); BG.add(cat, id, BG.tier(i)); }
      for (let i = 0; i < 100; i++) { const id = 'bl' + i, bag = i >= 50;
        if (bag) { const L = lx(i * 7 + cat.length), st = S[(i * 3) % S.length]; L0.push([id, L[0] + ' ' + st[1] + ' (bootleg)', 0, { s: st[0], c: L[1], ice: L[2], lux: 1 }]); BG.add(cat, id, BG.tier(i - 50)); BL.add(cat, id); }
        else { const src = L0[1 + (i * 7) % Math.min(L0.length - 1, 60)]; L0.push([id, 'Bootleg ' + src[1].replace(/^./, q => q.toLowerCase()), 0, Object.assign({}, src[3], { c: '#' + [i * 37 % 200 + 30, i * 91 % 200 + 30, i * 53 % 200 + 30].map(v => v.toString(16).padStart(2, '0')).join('') })]); BL.add(cat, id, 1500 + i * 80); } } }
    // pets: top-tier animals with jeweled coats, and the bootleg man's rare colors
    const LP = [['pit', 'pit bull', 'dog', 0.95, BREEDS[0][4]], ['rott', 'Rottweiler', 'dog', 1.08, BREEDS[2][4]], ['corso', 'Cane Corso', 'dog', 1.18, BREEDS[6][4]], ['bully', 'American bully', 'dog', 0.9, BREEDS[1][4]], ['chi', 'Chihuahua', 'dog', 0.42, BREEDS[3][4]], ['dobe', 'Doberman', 'dog', 1.12, BREEDS[5][4]], ['frenchie', 'French bulldog', 'dog', 0.55, BREEDS[8][4]], ['parrot', 'macaw', 'bird', 0.6, {}], ['python', 'python', 'snake', 0.7, {}], ['cat', 'cat', 'cat', 0.5, BREEDS[14][4]]];
    const RARE = [['Platinum', '#d8dce2', '#ffffff', '#9aa3b0'], ['Gold', '#e8b830', '#fff0b0', '#7a5a10'], ['Black diamond', '#14161c', '#4a5060', '#000'], ['Snow', '#ffffff', '#eaf8ff', '#d48a8a'], ['Champagne', '#e8d2a8', '#fff6e6', '#6a4a2a'], ['Blue fawn', '#8a94a8', '#e6eaf0', '#5a6478'], ['Silver merle', '#b8c0cc', '#3a3f4a', '#333'], ['Red merle', '#b0603a', '#f0d8c8', '#5a2a1a'], ['Lilac tri', '#a898a8', '#d8a878', '#5a4a5a'], ['Ghost white', '#f6f6f6', '#e0e0e0', '#c8a0a0']];
    for (let i = 0; i < 40; i++) { const P = LP[i % 10], R = RARE[(i * 3 + Math.floor(i / 10)) % 10], id = 'lx' + i; PETS.push([id, R[0] + ' ' + P[1] + ' (iced collar)', 0, Object.assign({ kind: P[2], size: P[3], coat: R[1], coat2: R[2], nose: R[3], breed: P[0], lux: lx(i) }, P[4])]); BG.add('p_pet', id, 1 + BG.tier(i)); }
    for (let i = 0; i < 100; i++) { const id = 'bl' + i, bag = i >= 50, P = LP[(i * 7) % 10], R = RARE[(i * 3) % 10];
      if (bag) { PETS.push([id, R[0] + ' ' + P[1] + ' (bootleg, iced)', 0, Object.assign({ kind: P[2], size: P[3], coat: R[1], coat2: R[2], nose: R[3], breed: P[0], lux: lx(i * 7) }, P[4])]); BG.add('p_pet', id, 1 + BG.tier(i - 50)); BL.add('p_pet', id); }
      else { const B = BREEDS[i % 14], c = B[5][(i * 3) % B[5].length]; PETS.push([id, 'Bootleg ' + c[1].toLowerCase() + ' ' + B[1].toLowerCase() + ' #' + (i + 1), 0, Object.assign({ kind: B[2], size: B[3] * (0.9 + (i % 5) * 0.05), coat: c[2], coat2: c[3], nose: c[4], breed: B[0] }, B[4])]); BL.add('p_pet', id, 6000 + i * 200); } }
  }
  const ORDER = Object.keys(G);
  const byId = (cat, v) => { const g = G[cat]; return g ? g.list.find(x => x[0] === v) || null : null; };
  const price = (cat, v) => { const x = byId(cat, v); return x ? x[2] : 0; };
  const DEFAULT = {}; ORDER.forEach(k => DEFAULT[k] = G[k].list[0][0]);
  const cfgOf = c => { const o = Object.assign({}, DEFAULT); if (c) for (const k of ORDER) if (c[k] && byId(k, c[k])) o[k] = c[k]; return o; };
  const pack = c => { const f = cfgOf(c), o = {}; ORDER.forEach(k => { if (f[k] !== DEFAULT[k]) o[k.slice(2)] = f[k]; }); return o; };
  const unpack = o => { const c = {}; if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (G['p_' + k]) c['p_' + k] = String(o[k]).slice(0, 40); }); return cfgOf(c); };

  // ---------- the 3D animal (faces +z, stands on y=0) ----------
  function build(W3, cfgIn) {
    const c = cfgOf(cfgIn), P = byId('p_pet', c.p_pet), sp = P[3]; const g = W3.group(); g.anim = { t: Math.random() * 10, kind: sp.kind }; if (sp.kind === 'none') return g;
    const m = W3.m, toon = (col, o) => W3.mat(col, Object.assign({ toon: 2, spec: 0.5, shin: 40, outline: 0.008 }, o || {}));
    const coat = toon(sp.coat), coat2 = toon(sp.coat2), noseM = toon(sp.nose || '#111', { spec: 1.6 }), eyeM = toon('#120c08', { spec: 2.4, shin: 200, outline: 0 });
    const root2 = W3.group([0, 0, 0]); root2.scl = [sp.size, sp.size, sp.size]; g.kids.push(root2); const K = root2.kids;
    const N = (mesh, mat, p, r, s, par) => { const n = W3.node(mesh, mat, p, r || [0, 0, 0], s || [1, 1, 1]); (par || K).push(n); return n; };
    const S = (mat, p, s, par) => N(m('sph', sphere(16)), mat, p, [0, 0, 0], s, par), C = (mat, p, s, r, par) => N(m('cyl', cylinder(1, 1, 1, 12)), mat, p, r, s, par);
    const A = g.anim; let neckAt = [0, 0.75, 0.45];
    if (sp.kind === 'dog' || sp.kind === 'cat') {
      const bd = sp.build, wide = bd === 'stocky' || bd === 'bully' ? 1.18 : bd === 'tiny' ? 0.95 : bd === 'fluffy' ? 1.1 : 1, legH = bd === 'bully' ? 0.28 : bd === 'tiny' ? 0.28 : bd === 'lean' ? 0.42 : 0.34, cat = sp.kind === 'cat';
      const by = legH + 0.16, bl = cat ? 0.34 : bd === 'tiny' ? 0.3 : 0.4; // body: deep chest up front, hips in back, a belly between
      S(coat, [0, by + 0.02, bl * 0.5], [0.2 * wide, 0.2 * wide, 0.22]); S(coat, [0, by, -bl * 0.5], [0.17 * wide, 0.17 * wide, 0.2]); N(m('cyl', cylinder(1, 1, 1, 14)), coat, [0, by - 0.005, -bl * 0.5], [1.57, 0, 0], [0.165 * wide, bl, 0.15 * wide]);
      S(coat2, [0, by - 0.05, bl * 0.62], [0.14 * wide, 0.15 * wide, 0.12]); // chest patch
      if (sp.saddle) S(coat2, [0, by + 0.07, 0], [0.16 * wide, 0.12, 0.34]);
      if (bd === 'fluffy') { S(coat, [0, by + 0.06, bl * 0.6], [0.23, 0.22, 0.18]); S(coat, [0, by, -bl * 0.55], [0.2, 0.19, 0.2]); }
      const legs = []; for (const [x, z] of [[-0.11, bl * 0.55], [0.11, bl * 0.55], [-0.11, -bl * 0.55], [0.11, -bl * 0.55]]) { const lg = W3.group([x * wide, legH, z]); K.push(lg); const pt = sp.points ? coat2 : coat;
        N(m('sph', sphere(10)), coat, [0, 0.03, 0], [0, 0, 0], [0.075 * wide, 0.11, 0.09], lg.kids); // shoulder / thigh
        N(m('cyl', cylinder(1, 0.85, 1, 10)), coat, [0, -legH, 0], [0, 0, 0], [0.04 * wide, legH, 0.04 * wide], lg.kids); N(m('cyl', cylinder(1, 1, 1, 10)), pt, [0, -legH, 0], [0, 0, 0], [0.042 * wide, legH * 0.35, 0.042 * wide], lg.kids);
        N(m('sph', sphere(10)), pt, [0, -legH + 0.018, 0.025], [0, 0, 0], [0.05 * wide, 0.028, 0.065], lg.kids); legs.push(lg); }
      A.legs = legs;
      N(m('cyl', cylinder(1, 0.8, 1, 12)), coat, [0, by + 0.05, bl * 0.62], [0.75, 0, 0], [0.1 * wide, 0.2, 0.1 * wide]); // neck
      // head
      const head = W3.group([0, by + 0.22, bl * 0.62 + 0.17]); K.push(head); A.head = head; neckAt = [0, by + 0.1, bl * 0.62 + 0.08];
      const hs = cat ? 0.13 : bd === 'tiny' ? 0.15 : bd === 'bully' ? 0.15 : 0.13, hn = (mesh, mat, p, r, s) => N(mesh, mat, p, r, s, head.kids);
      hn(m('sph', sphere(16)), coat, [0, 0, 0], [0, 0, 0], [hs * (bd === 'bully' || bd === 'stocky' ? 1.22 : 1), hs * 0.95, hs * 1.05]); if (bd === 'bully' || bd === 'stocky') for (const s2 of [-1, 1]) hn(m('sph', sphere(12)), coat, [s2 * hs * 0.6, -hs * 0.25, hs * 0.35], [0, 0, 0], [hs * 0.55, hs * 0.5, hs * 0.5]); // cheeks
      const sn = sp.snout === 'long' ? 0.17 : sp.snout === 'flat' ? 0.05 : sp.snout === 'short' ? 0.08 : 0.12, sw2 = bd === 'bully' || bd === 'stocky' ? 0.095 : 0.065;
      hn(m('sph', sphere(14)), sp.mask || sp.points ? coat2 : coat, [0, -0.04, hs * 0.7 + sn * 0.45], [0, 0, 0], [sw2, 0.06, sn * 0.65 + 0.04]); hn(m('sph', sphere(12)), sp.mask || sp.points ? coat2 : coat, [0, -0.085, hs * 0.65 + sn * 0.35], [0, 0, 0], [sw2 * 0.8, 0.03, sn * 0.5 + 0.03]); // muzzle + jaw
      hn(m('sph', sphere(10)), noseM, [0, -0.02, hs * 0.7 + sn * 1.05 + 0.03], [0, 0, 0], [0.03, 0.022, 0.022]);
      if (sp.jowls) for (const s of [-1, 1]) hn(m('sph', sphere(10)), coat2, [s * 0.07, -0.1, hs * 0.7 + sn * 0.5], [0, 0, 0], [0.06, 0.06, 0.06]);
      if (sp.points || sp.mask) for (const s of [-1, 1]) hn(m('sph', sphere(8)), coat2, [s * hs * 0.45, hs * 0.48, hs * 0.8], [0, 0, 0], [0.02, 0.015, 0.01]); // eyebrow dots
      for (const s of [-1, 1]) { hn(m('sph', sphere(10)), eyeM, [s * hs * 0.45, hs * 0.22, hs * 0.85], [0, 0, 0], [0.022, 0.024, 0.016]); hn(m('sph', sphere(6)), W3.mat('#ffffff', { unlit: true }), [s * hs * 0.45 + 0.006, hs * 0.22 + 0.008, hs * 0.85 + 0.013], [0, 0, 0], [0.006, 0.006, 0.004]); }
      // ears
      const E = sp.ears, eg = [];
      for (const s of [-1, 1]) { const ear = W3.group([s * hs * 0.62, hs * 0.72, -0.01]); head.kids.push(ear); eg.push(ear);
        if (E === 'up' || E === 'crop' || E === 'bat') N(W3.cone(), coat, [0, E === 'bat' ? 0.07 : 0.06, 0], [0, 0, -s * (E === 'bat' ? 0.55 : 0.18)], E === 'bat' ? [0.065, 0.14, 0.025] : E === 'crop' ? [0.032, 0.1, 0.018] : [0.05, 0.11, 0.025], ear.kids);
        else if (E === 'rose') N(m('sph', sphere(10)), coat, [s * 0.03, 0.0, 0.02], [0.3, 0, s * 0.8], [0.06, 0.035, 0.05], ear.kids);
        else N(m('sph', sphere(10)), coat, [s * 0.05, -0.08, 0.0], [0, 0, s * 0.25], [0.035, 0.11, 0.07], ear.kids); }
      A.ears = eg;
      if (cat) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) hn(m('cyl', cylinder(1, 1, 1, 4)), toon('#f4f4f2', { outline: 0 }), [s * 0.06, -0.04, hs * 0.9 + 0.08], [0, 0, s * (1.4 + (k - 1) * 0.15)], [0.002, 0.12, 0.002]); // whiskers
      // tail
      const tail = W3.group([0, by + 0.08, -bl * 0.62 - 0.08]); K.push(tail); A.tail = tail;
      if (sp.tail === 'curl') N(m('tTail', torus(1, 0.25, 16, 6)), coat, [0, 0.08, -0.02], [1.57, 0, 0], [0.07, 0.07, 0.07], tail.kids);
      else if (sp.tail === 'fluff') N(m('sph', sphere(12)), coat, [0, 0.02, -0.2], [0.5, 0, 0], [0.07, 0.07, 0.22], tail.kids);
      else if (sp.tail === 'dock') N(m('sph', sphere(8)), coat, [0, 0.03, -0.02], [0, 0, 0], [0.04, 0.04, 0.05], tail.kids);
      else N(m('cyl', cylinder(1, 0.4, 1, 8)), coat, [0, 0, 0], [-2.4, 0, 0], [0.03, cat ? 0.42 : 0.3, 0.03], tail.kids);
      A.headY = head.pos[1];
    } else if (sp.kind === 'bird') {
      const body = S(coat, [0, 0.28, 0], [0.12, 0.16, 0.12]); body.rot = [0.35, 0, 0]; S(coat2, [0, 0.24, 0.05], [0.09, 0.1, 0.08]);
      const head = W3.group([0, 0.46, 0.04]); K.push(head); A.head = head; S(coat, [0, 0, 0], [0.085, 0.085, 0.085], head.kids);
      N(W3.cone(), toon(sp.nose === '#1e4fd8' ? '#2a2a2a' : sp.coat === '#8a909a' ? '#3a3a3a' : '#e8d8b0'), [0, -0.01, 0.1], [1.4, 0, 0], [0.03, 0.07, 0.03], head.kids);
      for (const s of [-1, 1]) { N(m('sph', sphere(8)), W3.mat('#f8f8f8', { toon: 2, outline: 0 }), [s * 0.05, 0.02, 0.06], [0, 0, 0], [0.025, 0.025, 0.015], head.kids); N(m('sph', sphere(6)), eyeM, [s * 0.056, 0.02, 0.072], [0, 0, 0], [0.012, 0.012, 0.008], head.kids); }
      if (sp.crest) for (let k = 0; k < 4; k++) N(W3.cone(), coat2, [0, 0.08 + k * 0.01, -0.02 - k * 0.02], [-0.6 - k * 0.2, 0, 0], [0.02, 0.1, 0.01], head.kids);
      if (sp.comb) { for (let k = 0; k < 3; k++) N(m('sph', sphere(8)), toon('#d41f2b'), [0, 0.085, 0.03 - k * 0.03], [0, 0, 0], [0.012, 0.03, 0.015], head.kids); N(m('sph', sphere(8)), toon('#d41f2b'), [0, -0.06, 0.06], [0, 0, 0], [0.015, 0.03, 0.012], head.kids); }
      const wings = []; for (const s of [-1, 1]) { const w = W3.group([s * 0.11, 0.32, 0]); K.push(w); N(m('sph', sphere(12)), sp.nose === '#1e4fd8' ? toon('#1e4fd8') : coat, [0, -0.04, -0.06], [0.4, 0, 0], [0.03, 0.13, 0.17], w.kids); wings.push(w); } A.wings = wings;
      N(m('box', box(1, 1, 1)), sp.nose === '#1e4fd8' ? toon('#1e4fd8') : coat2, [0, 0.16, -0.2], [0.9, 0, 0], [0.08, 0.3, 0.015]); // tail feathers
      for (const s of [-1, 1]) C(toon('#5a5a5a'), [s * 0.04, 0.0, 0], [0.01, 0.13, 0.01]);
      // the perch it sits on
      neckAt = [0, 0.38, 0.06]; root2.scl = [sp.size * 1.7, sp.size * 1.7, sp.size * 1.7]; root2.pos = [0, 1.05, 0];
      const wood = toon('#6b4226'); g.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), wood, [0, 0, 0], [0, 0, 0], [0.03, 1.05, 0.03])); g.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), wood, [0.25, 1.02, 0], [0, 0, 1.57], [0.025, 0.5, 0.025])); g.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 16)), wood, [0, 0, 0], [0, 0, 0], [0.22, 0.04, 0.22])); // a perch stand
    } else if (sp.kind === 'snake') {
      for (let i = 0; i < 26; i++) { const a = i * 0.48, r = 0.28 - i * 0.008, y = 0.06 + Math.max(0, i - 16) * 0.035; S(i % 3 ? coat : coat2, [Math.cos(a) * r, y, Math.sin(a) * r], [0.07 - i * 0.001, 0.06, 0.07 - i * 0.001]); }
      const head = W3.group([0.02, 0.42, 0.12]); K.push(head); A.head = head; S(coat, [0, 0, 0.03], [0.07, 0.05, 0.1], head.kids); for (const s of [-1, 1]) N(m('sph', sphere(6)), eyeM, [s * 0.04, 0.02, 0.07], [0, 0, 0], [0.012, 0.012, 0.01], head.kids);
      A.tongue = N(m('box', box(1, 1, 1)), toon('#c8102e', { outline: 0 }), [0, -0.01, 0.15], [0, 0, 0], [0.008, 0.004, 0.06], head.kids); neckAt = [0.02, 0.36, 0.1];
    } else if (sp.kind === 'lizard') {
      S(coat, [0, 0.12, 0], [0.12, 0.08, 0.3]); for (let i = 0; i < 6; i++) N(W3.cone(), coat2, [0, 0.2, 0.2 - i * 0.07], [0, 0, 0], [0.015, 0.05, 0.015]);
      const head = W3.group([0, 0.16, 0.34]); K.push(head); A.head = head; S(coat, [0, 0, 0], [0.08, 0.06, 0.11], head.kids); for (const s of [-1, 1]) N(m('sph', sphere(6)), eyeM, [s * 0.05, 0.02, 0.05], [0, 0, 0], [0.012, 0.012, 0.01], head.kids);
      N(m('cyl', cylinder(1, 0.2, 1, 8)), coat, [0, 0.1, -0.28], [-1.57, 0, 0], [0.05, 0.55, 0.05]); for (const [x, z] of [[-0.13, 0.15], [0.13, 0.15], [-0.13, -0.15], [0.13, -0.15]]) C(coat, [x, 0, z], [0.03, 0.1, 0.03], [0, 0, x > 0 ? -0.6 : 0.6]); neckAt = [0, 0.14, 0.26];
    }
    // ---------- the drip ----------
    const ICE = col => W3.mat(col, { toon: 2, spec: 3.9, shin: 320, outline: 0 }), MET = col => W3.mat(col, { toon: 2, spec: 3.2, shin: 220, outline: 0.004 });
    const neck = W3.group(neckAt); if (A.head && (sp.kind === 'dog' || sp.kind === 'cat')) K.push(neck); else K.push(neck);
    const CO = byId('p_collar', c.p_collar)[3], dog = sp.kind === 'dog' || sp.kind === 'cat', nr = dog ? (sp.build === 'stocky' || sp.build === 'bully' ? 0.15 : 0.12) : 0.07;
    if (dog && (CO.s !== 'none' || sp.lux)) { const col = CO.s === 'none' ? sp.lux[1] : CO.c, met = /chain|cuban|iced|tennis/.test(CO.s) || CO.lux || sp.lux, M = met ? MET(col) : toon(col);
      N(m('pcol', torus(1, /cuban|iced/.test(CO.s) ? 0.2 : 0.12, 28, 8)), M, [0, 0, 0], [1.2, 0, 0], [nr, nr, nr * 0.9], neck.kids);
      if (CO.s === 'spiked' || CO.s === 'icedspike') for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; N(W3.cone(), CO.s === 'icedspike' ? ICE(CO.ice) : MET('#d9dde3'), [Math.cos(a) * nr * 1.05, Math.sin(a) * nr * 0.45, Math.sin(a) * nr * 0.9], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.57], [0.015, 0.04, 0.015], neck.kids); }
      if (CO.ice || sp.lux) for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; N(m('sph6', sphere(6)), ICE(CO.ice || sp.lux[2]), [Math.cos(a) * nr * 1.02, Math.sin(a) * nr * 0.37 + 0.005, Math.sin(a) * nr * 0.92 + 0.004], [0, 0, 0], [0.014, 0.014, 0.011], neck.kids); }
      if (CO.s === 'studded') for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; N(m('sph6', sphere(6)), MET('#d9dde3'), [Math.cos(a) * nr * 1.02, Math.sin(a) * nr * 0.37, Math.sin(a) * nr * 0.92], [0, 0, 0], [0.012, 0.012, 0.01], neck.kids); } }
    const TG = byId('p_tag', c.p_tag)[3];
    if (dog && TG.s !== 'none') { const M = TG.ice ? ICE(TG.ice) : MET(TG.c), tp = [0, -nr * 0.55, nr * 0.85];
      if (/bone/.test(TG.s)) { N(m('box', box(1, 1, 1)), M, tp, [0, 0, 0], [0.07, 0.025, 0.01], neck.kids); for (const s of [-1, 1]) N(m('sph', sphere(8)), M, [s * 0.035, tp[1], tp[2]], [0, 0, 0], [0.018, 0.022, 0.01], neck.kids); }
      else if (/nameplate/.test(TG.s)) N(m('box', box(1, 1, 1)), M, tp, [0, 0, 0], [0.11, 0.035, 0.01], neck.kids);
      else N(m('cyl', cylinder(1, 1, 1, 14)), M, tp, [1.57, 0, 0], [0.032, 0.01, 0.032], neck.kids);
      if (TG.ice) for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; N(m('sph6', sphere(6)), MET(TG.c), [tp[0] + Math.cos(a) * 0.04, tp[1] + Math.sin(a) * 0.035, tp[2] - 0.003], [0, 0, 0], [0.008, 0.008, 0.006], neck.kids); } }
    const LE = byId('p_leash', c.p_leash)[3];
    if (dog && LE.s !== 'none') { const M = /chain|gold|iced/.test(LE.s) ? MET(LE.c) : toon(LE.c), segs = 7; // the leash hangs from the collar down to the floor and lies there
      const P0 = [neckAt[0] + 0.04, neckAt[1] - nr * 0.6, neckAt[2] + 0.06], P1 = [neckAt[0] + 0.3, 0.015, neckAt[2] + 0.3]; // a links-of-beads leash hanging from the collar to the floor
      for (let i = 0; i <= 36; i++) { const k = i / 36, sag = Math.sin(k * Math.PI) * 0.05, p = [P0[0] + (P1[0] - P0[0]) * k, Math.max(0.015, P0[1] + (P1[1] - P0[1]) * Math.min(1, k * 1.3) - sag), P0[2] + (P1[2] - P0[2]) * k]; N(m('sph', sphere(8)), M, p, [0, 0, 0], [0.016, 0.016, 0.016]); }
      for (let i = 1; i <= 6; i++) N(m('sph', sphere(8)), M, [P1[0] + i * 0.03, 0.015, P1[2] + i * 0.012], [0, 0, 0], [0.016, 0.016, 0.016]); void segs;
      if (LE.ice) for (let i = 0; i < 10; i++) N(m('sph6', sphere(6)), ICE(LE.ice), [neckAt[0] + 0.05 + 0.03 * i, Math.max(0.02, neckAt[1] - nr * 0.5 - (neckAt[1] - 0.03) * Math.min(1, i / 10 * 1.6)), neckAt[2] + 0.05 + i * 0.025], [0, 0, 0], [0.012, 0.012, 0.012]); }
    const VE = byId('p_vest', c.p_vest)[3];
    if (dog && VE.s !== 'none') { const by = (A.legs ? A.legs[0].pos[1] : 0.4) + 0.2, M = VE.lux ? MET(VE.c) : toon(VE.c, { spec: 0.4 }), w = sp.build === 'stocky' || sp.build === 'bully' ? 1.2 : 1;
      if (VE.s === 'harness') { N(m('pcol', torus(1, 0.12, 28, 8)), M, [0, by, 0.15], [1.57, 0, 0], [0.26 * w, 0.24 * w, 0.26], K); N(m('box', box(1, 1, 1)), M, [0, by + 0.21 * w, 0.05], [0, 0, 0], [0.06, 0.02, 0.3]); }
      else { N(m('sph', sphere(16)), VE.s === 'mink' ? toon(VE.c, { spec: 0.2 }) : M, [0, by + 0.015, 0.05], [0, 0, 0], [0.255 * w, 0.235 * w, 0.36]); if (VE.s === 'hoodie') N(m('sph', sphere(12)), M, [0, by + 0.18, 0.32], [0, 0, 0], [0.16, 0.08, 0.1]); if (VE.s === 'jersey') N(m('box', box(1, 1, 1)), toon('#f4f4f2'), [0, by + 0.25 * w, -0.05], [0, 0, 0], [0.08, 0.005, 0.1]);
        if (VE.s === 'icedvest' || VE.ice) for (let i = 0; i < 30; i++) { const a = (i / 30) * 3.14, z = -0.2 + (i % 6) * 0.08; N(m('sph6', sphere(6)), ICE(VE.ice || '#eaf8ff'), [Math.cos(a) * 0.25 * w, by + Math.sin(a) * 0.235 * w + 0.02, z], [0, 0, 0], [0.012, 0.012, 0.012]); } } }
    const HA = byId('p_hat', c.p_hat)[3], SH = byId('p_shades', c.p_shades)[3], head = A.head;
    if (head && HA.s !== 'none') { const hs = 0.17, M = HA.lux ? MET(HA.c) : toon(HA.c), hk = (mesh, mat, p, r, s) => N(mesh, mat, p, r, s, head.kids);
      if (HA.s === 'crown' || HA.s === 'tiara') { hk(m('pcrn', cylinder(1, 1, 1, 18, false)), M, [0, hs * 0.85, 0], [0, 0, 0], [0.07, 0.05, 0.07]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; hk(W3.cone(), M, [Math.sin(a) * 0.07, hs * 0.85 + 0.07, Math.cos(a) * 0.07], [0, 0, 0], [0.014, 0.035, 0.014]); hk(m('sph6', sphere(6)), ICE(HA.ice || '#eaf8ff'), [Math.sin(a) * 0.072, hs * 0.85 + 0.03, Math.cos(a) * 0.072], [0, 0, 0], [0.011, 0.011, 0.009]); } }
      else if (HA.s === 'bandana') hk(m('sph', sphere(12)), M, [0, hs * 0.55, -0.02], [0, 0, 0], [hs * 1.05, hs * 0.55, hs * 1.05]);
      else { hk(m('sph', sphere(14)), M, [0, hs * 0.6, -0.01], [0, 0, 0], [hs * 0.95, hs * 0.6, hs * 0.95]); if (HA.s === 'fitted' || HA.s === 'icedfitted') hk(m('cyl', cylinder(1, 1, 1, 18)), M, [0, hs * 0.55, hs * 0.9], [0.15, 0, 0], [0.09, 0.008, 0.08]);
        if (HA.ice) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; hk(m('sph6', sphere(6)), ICE(HA.ice), [Math.sin(a) * hs * 0.95, hs * 0.62, Math.cos(a) * hs * 0.95 - 0.01], [0, 0, 0], [0.01, 0.01, 0.008]); } } }
    if (head && SH.s !== 'none') { const F = SH.lux ? MET(SH.c) : toon(SH.c === '#f4f4f2' ? '#16161a' : SH.c), Lm = W3.mat('#0b0b10', { spec: 3, shin: 200, alpha: 0.88, blend: true }), z = sp.kind === 'dog' || sp.kind === 'cat' ? 0.16 : 0.08, ex = sp.kind === 'bird' ? 0.05 : 0.068, ey = sp.kind === 'bird' ? 0.02 : 0.035;
      for (const s of [-1, 1]) { N(m('cyl', cylinder(1, 1, 1, SH.s === 'round' ? 18 : 6)), Lm, [s * ex, ey, z], [1.57, 0, 0], [0.04, 0.008, 0.032], head.kids); N(m('pshr', torus(1, 0.12, 18, 6)), F, [s * ex, ey, z + 0.004], [1.57, 0, 0], [0.04, 0.04, 0.032], head.kids); }
      N(m('box', box(1, 1, 1)), F, [0, ey + 0.01, z], [0, 0, 0], [0.05, 0.008, 0.008], head.kids); if (SH.ice) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.5; N(m('sph6', sphere(6)), ICE(SH.ice), [s * ex + Math.sin(a) * 0.045, ey + Math.cos(a) * 0.038, z + 0.01], [0, 0, 0], [0.008, 0.008, 0.006], head.kids); } }
    return g;
  }
  // alive: breathing, tail wag, looking around, ears flick, wings ruffle, snake tongue
  function tick(g, dt) {
    const A = g && g.anim; if (!A) return; A.t += dt; const t = A.t;
    if (A.tail) A.tail.rot = [0.2, Math.sin(t * (A.kind === 'cat' ? 1.5 : 9)) * (A.kind === 'cat' ? 0.4 : 0.6), 0];
    if (A.head) { const look = Math.sin(t * 0.37) * 0.5 + Math.sin(t * 1.3) * 0.1; A.head.rot = [Math.sin(t * 0.8) * 0.06, look, Math.sin(t * 0.5) * 0.05]; if (A.headY !== undefined) A.head.pos[1] = A.headY + Math.sin(t * 2.2) * 0.008; }
    if (A.ears && Math.sin(t * 0.9) > 0.97) A.ears.forEach((e, i) => e.rot = [0, 0, (i ? -1 : 1) * 0.25]); else if (A.ears) A.ears.forEach(e => e.rot = [0, 0, 0]);
    if (A.wings) { const fl = Math.sin(t * 0.6) > 0.95 ? Math.sin(t * 30) * 0.5 : 0; A.wings.forEach((w, i) => w.rot = [0, 0, (i ? -1 : 1) * (0.05 + fl)]); }
    if (A.tongue) A.tongue.scl = [0.008, 0.004, Math.sin(t * 3) > 0.6 ? 0.06 : 0.001];
  }
  function randomPet(seed) { let s = (seed || 1) >>> 0; const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; if (r() < 0.55) return cfgOf({}); const L = PETS.filter(x => x[0] !== 'none' && !/^(lx|bl)\d/.test(x[0])); const p = L[Math.floor(r() * L.length)][0], o = { p_pet: p }; if (r() < 0.6) o.p_collar = COLLARS[1 + Math.floor(r() * 50)][0]; return cfgOf(o); }
  function petScene(W3, cfg) {
    const m = W3.m, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, outline: 0.01 }, o || {}));
    const floor = W3.canvasTex('petFloor', 512, 512, (x, w, h) => { x.fillStyle = '#5b3a24'; x.fillRect(0, 0, w, h); for (let i = 0; i < h; i += 32) { x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, i, w, 2); } for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.05 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 40, 2); } });
    scene.kids.push(W3.node(m('plane40', G3x.plane(40, 40)), W3.mat([1, 1, 1], { tex: floor, spec: 0.2 })));
    const wall = W3.canvasTex('petWall', 512, 256, (x, w, h) => { x.fillStyle = '#2e3440'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd35a'; x.font = 'bold 40px Impact'; x.textAlign = 'center'; x.fillText('BEWARE OF DOG', w / 2, 70); x.fillStyle = '#c8102e'; x.font = 'bold 20px Impact'; x.fillText('NO TRESPASSING · WE DON’T CALL 911', w / 2, 104); });
    scene.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat([1, 1, 1], { tex: wall, unlit: true }), [0, 4, -7], [0, 0, 0], [24, 8, 0.2]));
    scene.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 40)), toon('#7a1020'), [0, 0, 0], [0, 0, 0], [2.4, 0.04, 2.4])); // a rug
    const kind0 = (byId('p_pet', cfgOf(cfg).p_pet) || [0, 0, 0, {}])[3].kind, sc = kind0 === 'bird' ? 1.5 : 2.6, spin = W3.group([0, 0.04, 0], [0, -0.5, 0]); spin.scl = [sc, sc, sc]; scene.kids.push(spin); const pet = build(W3, cfg); spin.kids.push(pet); scene.pet = pet; scene.spin = spin;
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  root.PETS = { petScene, G, ORDER, byId, price, DEFAULT, cfgOf, pack, unpack, build, tick, randomPet };
})(window);
