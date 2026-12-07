/* The 3D room: table, players (with clothes and accessories), things on the table, cards on the table. */
(function (root) {
  const { lathe, sphere, cylinder, capsule, torus, box, plane, cardQuad } = G3;
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; };
  const shade = (c, k) => c.map(v => Math.max(0, Math.min(1, v * k)));

  // ---------- catalog (what you can wear and put on the table) ----------
  const CAT = {
    skin: ['#f6d2b8', '#eab894', '#d39a6a', '#b97a4c', '#9a5f38', '#7a4628', '#5b3220', '#3f2416'],
    hairColor: ['#121014', '#2b1c14', '#4a2c1a', '#7a4a24', '#b07a3c', '#d9b26a', '#9a9a9e', '#efefef', '#7d1f2b', '#2a4fb8', '#d24a9a', '#2f8a5a'],
    colors: ['#14161c', '#f4f4f6', '#c8102e', '#1d4ed8', '#16a34a', '#f59e0b', '#7c3aed', '#ec4899', '#0ea5e9', '#78350f', '#6b7280', '#065f46', '#9f1239', '#facc15', '#fb923c', '#1e293b'],
    hair: [['bald', 'Bald'], ['buzz', 'Buzz cut'], ['waves', 'Waves'], ['fade', 'High top'], ['afro', 'Afro'], ['puffs', 'Puffs'], ['locs', 'Locs'], ['braids', 'Braids'], ['bun', 'Bun'], ['ponytail', 'Ponytail'], ['long', 'Long'], ['curly', 'Curly']],
    beard: [['none', 'None'], ['stubble', 'Stubble'], ['goatee', 'Goatee'], ['mustache', 'Mustache'], ['full', 'Full beard']],
    top: [['tee', 'T-shirt'], ['hoodie', 'Hoodie'], ['suit', 'Suit & tie'], ['jersey', 'Jersey'], ['polo', 'Polo'], ['tank', 'Tank top'], ['jacket', 'Leather jacket'], ['sweater', 'Sweater']],
    hat: [['none', 'None'], ['cap', 'Ball cap'], ['capback', 'Cap backwards'], ['beanie', 'Beanie'], ['fedora', 'Fedora'], ['durag', 'Durag'], ['bucket', 'Bucket hat'], ['crown', 'Crown'], ['headband', 'Headband']],
    glasses: [['none', 'None'], ['round', 'Round'], ['square', 'Square'], ['shades', 'Shades'], ['aviators', 'Aviators']],
    chain: [['none', 'None'], ['gold', 'Gold chain'], ['silver', 'Silver chain'], ['cuban', 'Cuban link'], ['pendant', 'Chain + pendant']],
    earrings: [['none', 'None'], ['studs', 'Diamond studs'], ['hoops', 'Gold hoops']],
    watch: [['none', 'None'], ['gold', 'Gold watch'], ['silver', 'Silver watch'], ['black', 'Black watch']],
    items: [['mug', 'Coffee mug'], ['soda', 'Soda can'], ['redcup', 'Red cup'], ['water', 'Water bottle'], ['lemonade', 'Long Island iced tea'], ['chips', 'Bowl of chips'], ['wings', 'Plate of wings'], ['pizza', 'Pizza slice'], ['trophy', 'Trophy'], ['candle', 'Candle'], ['phone', 'Phone'], ['money', 'Stack of cash'], ['pokerchips', 'Poker chips'], ['dice', 'Dice'], ['headphones', 'Headphones'], ['speaker', 'Speaker']],
    felt: [['#0f6b3f', 'Classic green'], ['#164e9a', 'Royal blue'], ['#8b1a2b', 'Wine red'], ['#4b2a7a', 'Purple'], ['#1b1d22', 'Midnight black'], ['#0e6f74', 'Teal'], ['#7a5a12', 'Gold'], ['#5a3a22', 'Brown leather']],
    room: (root.PLACES ? root.PLACES.PLACES.map(p => [p.id, p.name]) : [['lounge', 'Lounge'], ['club', 'Night club'], ['porch', 'Back porch'], ['penthouse', 'Penthouse']])
  };
  const NAMES = ['Dre', 'Keisha', 'Marcus', 'Tasha', 'Big Mike', 'Nia', 'Jerome', 'Aaliyah', 'Tyrone', 'Monique', 'Darnell', 'Imani', 'Reggie', 'Shonda', 'Uncle Ray', 'Aunt Pat', 'Cedric', 'Brianna', 'Rasheed', 'Toya'];
  function randomLook(rnd) {
    rnd = rnd || Math.random; const pick = a => a[Math.floor(rnd() * a.length)];
    const pk = a => pick(a)[0];
    return { skin: Math.floor(rnd() * 8), hair: pk(CAT.hair.filter(h => h[0] !== 'bald' || rnd() < 0.4)), hairColor: Math.floor(rnd() * (rnd() < 0.85 ? 5 : 12)), beard: rnd() < 0.45 ? pk(CAT.beard) : 'none',
      top: pk(CAT.top), color: Math.floor(rnd() * 16), color2: Math.floor(rnd() * 16), hat: rnd() < 0.45 ? pk(CAT.hat) : 'none', glasses: rnd() < 0.35 ? pk(CAT.glasses) : 'none',
      chain: rnd() < 0.35 ? pk(CAT.chain) : 'none', earrings: rnd() < 0.3 ? pk(CAT.earrings) : 'none', watch: rnd() < 0.4 ? pk(CAT.watch) : 'none', number: 1 + Math.floor(rnd() * 99) };
  }
  const DEFAULT_LOOK = { eyes: 0, skin: 4, hair: 'waves', hairColor: 0, beard: 'stubble', top: 'hoodie', color: 3, color2: 1, hat: 'none', glasses: 'none', chain: 'gold', earrings: 'none', watch: 'gold', number: 23 };

  class World {
    constructor(R) {
      this.R = R; this.meshes = {}; this.texCache = {}; this.t = 0;
      const m = (k, g) => this.meshes[k] || (this.meshes[k] = R.mesh(g));
      this.m = m;
      this.blobTex = R.texture(this.blobCanvas());
    }
    node(mesh, mat, pos, rot, scl, kids) { return { mesh, mat, pos: pos || [0, 0, 0], rot: rot || [0, 0, 0], scl: scl || [1, 1, 1], kids: kids || [] }; }
    group(pos, rot, kids) { return { pos: pos || [0, 0, 0], rot: rot || [0, 0, 0], scl: [1, 1, 1], kids: kids || [] }; }
    mat(color, o) { return Object.assign({ color: typeof color === 'string' ? hex(color) : color, spec: 0.25, shin: 24, rim: 0.3 }, o || {}); }
    blobCanvas() { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; }
    blob(w, d, a) { return this.node(this.m('plane1', plane(1, 1)), { color: [1, 1, 1], tex: this.blobTex, alpha: a || 1, unlit: true, blend: true }, [0, 0.004, 0], [0, 0, 0], [w, 1, d]); }
    canvasTex(key, w, h, draw) { if (this.texCache[key]) return this.texCache[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return (this.texCache[key] = this.R.texture(c)); }

    // ---------- the room and table ----------
    buildRoom(opts) {
      const R = this.R, m = this.m; opts = opts || {};
      const fst = String(opts.felt || '#0f6b3f').split('~'), felt = hex(fst[0]), fstyle = fst[1] || '', room = opts.room || 'lounge';
      const feltTex = this.canvasTex('felt' + opts.felt, 512, 512, (x, w, h) => {
        x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
        const img = x.getImageData(0, 0, w, h); for (let i = 0; i < img.data.length; i += 4) { const n = 225 + Math.random() * 30; img.data[i] = img.data[i + 1] = img.data[i + 2] = n; } x.putImageData(img, 0, 0);
        const g = x.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.strokeStyle = 'rgba(255,255,255,.22)'; x.lineWidth = 6; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.36, h * 0.36, 0, 0, Math.PI * 2); x.stroke();
        x.lineWidth = 2; x.beginPath(); x.ellipse(w / 2, h / 2, w * 0.33, h * 0.33, 0, 0, Math.PI * 2); x.stroke();
        x.fillStyle = 'rgba(255,255,255,.16)'; x.font = 'bold 44px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.save(); x.translate(w / 2, h / 2); x.scale(1, 1.55); x.fillText('BID  WHIST', 0, 0); x.restore();
        if (fstyle && root.FELT_STYLE) root.FELT_STYLE(x, w, h, fstyle);
      });
      const woodTex = this.canvasTex('wood', 256, 256, (x, w, h) => { x.fillStyle = '#5a3520'; x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(${30 + Math.random() * 60},${15 + Math.random() * 30},10,${0.15 + Math.random() * 0.3})`; x.lineWidth = 1 + Math.random() * 3; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * 0.3, y + Math.random() * 10 - 5, w * 0.7, y + Math.random() * 10 - 5, w, y); x.stroke(); } });
      const place = root.PLACES ? root.PLACES.byId(room) : null, painted = !!(place && place.paint);
      const floorTex = painted ? this.canvasTex('floorP' + room, 512, 512, root.PLACES.floorPaint(room)) : this.canvasTex('floor' + room, 512, 512, (x, w, h) => {
        const base = { lounge: '#3a2418', club: '#121018', porch: '#5b4632', penthouse: '#2a2a30' }[room];
        x.fillStyle = base; x.fillRect(0, 0, w, h);
        if (room === 'club') { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(255,255,255,.04)' : 'rgba(120,60,255,.08)'; x.fillRect(i * 64, j * 64, 64, 64); } }
        else for (let i = 0; i < 16; i++) { x.fillStyle = `rgba(0,0,0,${0.08 + (i % 3) * 0.05})`; x.fillRect(0, i * 32, w, 2); for (let k = 0; k < 4; k++) x.fillRect(((i * 97 + k * 131) % 512), i * 32, 2, 32); }
      });
      const wallTex = painted ? (this.texCache['wallP' + room] || (this.texCache['wallP' + room] = this.R.texture(root.PLACES.wallCanvas(room)))) : this.canvasTex('wall' + room, 512, 256, (x, w, h) => {
        const pal = { lounge: ['#2a1a22', '#3a2430'], club: ['#0b0a14', '#1a1030'], porch: ['#1d2633', '#2a3a4c'], penthouse: ['#101626', '#1c2440'] }[room];
        const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, pal[0]); g.addColorStop(1, pal[1]); x.fillStyle = g; x.fillRect(0, 0, w, h);
        if (room === 'penthouse' || room === 'porch') { for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,${200 + Math.random() * 55},${120 + Math.random() * 100},${Math.random() * 0.8})`; x.fillRect(Math.random() * w, h * 0.25 + Math.random() * h * 0.45, 2, 2); } }
        if (room === 'club') { for (let i = 0; i < 24; i++) { x.fillStyle = ['rgba(255,40,200,.35)', 'rgba(40,200,255,.35)', 'rgba(160,80,255,.35)'][i % 3]; x.fillRect(i * w / 24, h * 0.15, 3, h * 0.6); } }
        if (room === 'lounge') { for (let i = 0; i < 12; i++) { x.strokeStyle = 'rgba(255,200,140,.08)'; x.strokeRect(i * w / 12 + 6, h * 0.2, w / 12 - 12, h * 0.55); } }
      });
      const scene = this.group([0, 0, 0], [0, 0, 0], []);
      scene.kids.push(this.node(m('plane40', plane(40, 40)), this.mat([1, 1, 1], { tex: floorTex, spec: 0.15, shin: 30 })));
      // the walls (a big cylinder seen from inside)
      const wallG = cylinder(16, 16, 12, 48, false); for (let i = 0; i < wallG.N.length; i++) wallG.N[i] = -wallG.N[i];
      for (let i = 0; i < wallG.U.length; i += 2) wallG.U[i] *= painted ? 2 : 6;
      for (let i = 0; i < wallG.I.length; i += 3) { const t = wallG.I[i + 1]; wallG.I[i + 1] = wallG.I[i + 2]; wallG.I[i + 2] = t; }
      scene.kids.push(this.node(m(painted ? 'wallsP' : 'walls', wallG), this.mat([1, 1, 1], { tex: wallTex, spec: 0, rim: 0, unlit: true })));
      // the cast poster on the wall (inside rooms)
      if (!painted && root.ANIME) { const pt = this.texCache.poster || (this.texCache.poster = this.R.texture(root.ANIME.poster(1024, 640))); scene.kids.push(this.node(m('plane1', plane(1, 1)), this.mat([1, 1, 1], { tex: pt, unlit: true, twoSide: true }), [0, 6.2, -15.6], [Math.PI / 2, 0, 0], [8, 1, 5])); }
      // table
      const table = this.group([0, 0, 0]);
      table.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 64)), this.mat(felt, { tex: feltTex, spec: 0.05, shin: 8, rim: 0.1, sheen: 0.25 }), [0, 0.93, 0], [0, 0, 0], [5.0, 0.07, 3.3]));
      table.kids.push(this.node(m('rim', torus(1, 0.045, 96, 16)), fstyle && root.FELT_RIM && root.FELT_RIM[fstyle] ? this.mat(root.FELT_RIM[fstyle], { spec: 3.2, shin: 220 }) : this.mat([1, 1, 1], { tex: woodTex, spec: 0.6, shin: 50 }), [0, 1.0, 0], [0, 0, 0], [5.05, 2.0, 3.35]));
      if (fstyle && root.FELT_ICE && root.FELT_ICE[fstyle]) { const ice = this.mat(root.FELT_ICE[fstyle], { spec: 3.9, shin: 320 }); for (let i = 0; i < 72; i++) { const a = i / 72 * 6.283; table.kids.push(this.node(m('sph6', sphere(6)), ice, [Math.cos(a) * 5.05, 1.045, Math.sin(a) * 3.35], [0, 0, 0], [0.05, 0.05, 0.05])); } }
      table.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 64)), this.mat([1, 1, 1], { tex: woodTex, spec: 0.5, shin: 40 }), [0, 0.78, 0], [0, 0, 0], [5.1, 0.16, 3.4]));
      table.kids.push(this.node(m('pedestal', lathe([[1.1, 0], [1.0, 0.08], [0.35, 0.2], [0.28, 0.5], [0.35, 0.78]], 32)), this.mat('#2a1a12', { spec: 0.4 }), [0, 0, 0]));
      scene.kids.push(table);
      scene.kids.push(this.blob(13.5, 9.5, 0.9));
      // hanging lamp
      const lamp = this.group([0, 6.8, 0.3]);
      lamp.kids.push(this.node(m('lampshade', lathe([[0.02, 0.7], [0.25, 0.65], [0.9, 0.05], [0.95, 0]], 32)), this.mat('#1a1a1a', { spec: 0.8, shin: 60, twoSide: true })));
      lamp.kids.push(this.node(m('sph', sphere(20)), this.mat('#fff4d8', { unlit: true }), [0, 0.1, 0], [0, 0, 0], [0.28, 0.2, 0.28]));
      lamp.kids.push(this.node(m('cord', cylinder(0.02, 0.02, 1, 6)), this.mat('#111'), [0, 0.7, 0], [0, 0, 0], [1, 6, 1]));
      scene.kids.push(lamp);
      this.scene = scene; this.table = table;
      this.cardLayer = this.group(); scene.kids.push(this.cardLayer);
      this.itemLayer = this.group(); scene.kids.push(this.itemLayer);
      return scene;
    }

    // ---------- a 3D player ----------
    buildPlayer(look, opts) {
      if (root.ANIME && (!look || look.anime)) return root.MAYA && root.MAYA.ready && !root.__noMaya ? root.MAYA.build(this, look) : this.buildAnime(look);
      const m = this.m, L = Object.assign({}, DEFAULT_LOOK, look || {});
      const skin = hex(CAT.skin[L.skin] || CAT.skin[4]), hairC = hex(CAT.hairColor[L.hairColor] || CAT.hairColor[0]);
      const c1 = hex(CAT.colors[L.color] || CAT.colors[3]), c2 = hex(CAT.colors[L.color2] || CAT.colors[1]);
      const skinM = this.mat(skin, { spec: 0.22, shin: 18, rim: 0.25, sheen: 0.08 });
      const hairM = this.mat(hairC, { spec: 0.35, shin: 30, rim: 0.2 });
      const gold = this.mat('#f2c14e', { spec: 1.3, shin: 70, rim: 0.4, emis: [0.05, 0.035, 0] }), silver = this.mat('#d9dde4', { spec: 1.3, shin: 80, rim: 0.4 });
      const topTex = this.topTexture(L);
      const clothM = this.mat([1, 1, 1], { tex: topTex, spec: L.top === 'jacket' ? 0.7 : 0.12, shin: L.top === 'jacket' ? 40 : 10, rim: 0.3, sheen: L.top === 'jacket' ? 0 : 0.15 });
      const sleeveM = this.mat(L.top === 'suit' ? hex('#1b1d24') : (L.top === 'jacket' ? shade(c1, 0.9) : c1), { spec: L.top === 'jacket' ? 0.7 : 0.12, shin: 20, sheen: 0.12 });
      const P = this.group(); P.parts = {};
      const body = this.group([0, 0, 0]); P.kids.push(body); P.parts.body = body;
      // torso
      body.kids.push(this.node(m('torso', lathe([[0.27, 0.45], [0.32, 0.75], [0.36, 1.15], [0.41, 1.48], [0.39, 1.62], [0.28, 1.74], [0.12, 1.82]], 32)), clothM, [0, 0, 0], [0, -Math.PI / 2, 0], [1, 1, 0.74]));
      // neck + head
      const neck = this.node(m('neck', cylinder(0.11, 0.1, 0.24, 16)), skinM, [0, 1.74, 0.01]); body.kids.push(neck);
      const head = this.group([0, 2.2, 0.02]); body.kids.push(head); P.parts.head = head;
      head.kids.push(this.node(m('sph', sphere(32)), skinM, [0, 0, 0], [0, 0, 0], [0.315, 0.355, 0.33]));
      head.kids.push(this.node(m('sph', sphere(28)), skinM, [0, -0.15, 0.06], [0, 0, 0], [0.24, 0.18, 0.25])); // jaw
      for (const s of [-1, 1]) head.kids.push(this.node(m('sph', sphere(12)), skinM, [s * 0.33, -0.02, 0], [0, 0, 0], [0.055, 0.09, 0.05]));
      head.kids.push(this.node(m('sph', sphere(14)), this.mat(shade(skin, 0.93), { spec: 0.3 }), [0, -0.04, 0.33], [0, 0, 0], [0.055, 0.07, 0.055])); // nose
      const eyes = [], irisC = L.eyes === 1 ? '#3b6ea8' : L.eyes === 2 ? '#3f7a3a' : '#4a2a14';
      for (const s of [-1, 1]) {
        const eye = this.group([s * 0.115, 0.04, 0.275]); head.kids.push(eye); eyes.push(eye);
        eye.kids.push(this.node(m('sph', sphere(18)), this.mat('#fbfaf7', { spec: 0.5, shin: 60, rim: 0 }), [0, 0, 0], [0, 0, 0], [0.058, 0.055, 0.035]));
        const pupil = this.group([0, -0.004, 0.026]); eye.kids.push(pupil); eye.pupil = pupil;
        pupil.kids.push(this.node(m('sph', sphere(14)), this.mat(irisC, { spec: 0.6, shin: 60, rim: 0 }), [0, 0, 0], [0, 0, 0], [0.031, 0.033, 0.012]));
        pupil.kids.push(this.node(m('sph', sphere(10)), this.mat('#050505', { spec: 1.5, shin: 120, rim: 0 }), [0, 0, 0.005], [0, 0, 0], [0.016, 0.017, 0.009]));
        pupil.kids.push(this.node(m('sph', sphere(8)), this.mat('#ffffff', { unlit: true }), [-0.01, 0.012, 0.012], [0, 0, 0], [0.007, 0.007, 0.004]));
        // upper eyelid (skin) gives a calm, natural look
        const lid = this.node(m('sph', sphere(16)), skinM, [0, 0.05, 0.0], [-0.3, 0, 0], [0.064, 0.028, 0.04]); eye.kids.push(lid); eye.lid = lid;
        head.kids.push(this.node(m('brow', box(1, 1, 1)), this.mat(shade(hairC, 0.85), { spec: 0.1 }), [s * 0.12, 0.135, 0.29], [0.25, s * 0.12, s * -0.1], [0.12, 0.018, 0.025]));
      }
      P.parts.eyes = eyes;
      const lipC = shade(skin, 0.72).map((v, i) => Math.min(1, v * (i === 0 ? 1.18 : 0.92)));
      const mouth = this.group([0, -0.155, L.beard === 'full' ? 0.33 : 0.3]); head.kids.push(mouth); P.parts.mouth = mouth;
      mouth.kids.push(this.node(m('smile', torus(0.055, 0.008, 16, 8, Math.PI)), this.mat('#3a1416', { spec: 0.2 }), [0, 0.012, 0.004], [Math.PI / 2 + 0.2, 0, Math.PI], [1, 1, 0.6]));
      mouth.kids.push(this.node(m('lip', capsule(0.018, 0.06, 10)), this.mat(lipC, { spec: 0.7, shin: 40 }), [-0.048, 0.016, 0], [0, 0, -Math.PI / 2], [1, 1, 0.8]));
      mouth.kids.push(this.node(m('lip2', capsule(0.022, 0.05, 10)), this.mat(lipC, { spec: 0.8, shin: 40 }), [-0.042, -0.012, -0.002], [0, 0, -Math.PI / 2], [1, 1, 0.85]));
      this.addHair(head, L.hair, hairM, L.hat);
      this.addBeard(head, L.beard, hairM);
      this.addHat(head, L.hat, c1, c2, gold);
      this.addGlasses(head, L.glasses, gold);
      if (L.earrings === 'studs') for (const s of [-1, 1]) head.kids.push(this.node(m('sph', sphere(10)), this.mat('#eaf6ff', { spec: 2, shin: 120, emis: [0.15, 0.17, 0.2] }), [s * 0.345, -0.09, 0.0], [0, 0, 0], [0.022, 0.022, 0.022]));
      if (L.earrings === 'hoops') for (const s of [-1, 1]) head.kids.push(this.node(m('hoop', torus(0.045, 0.008, 20, 6)), gold, [s * 0.35, -0.14, 0], [0, 0, Math.PI / 2], [1, 1, 1]));
      // clothes extras
      this.addTopExtras(body, L, c1, c2, gold);
      if (L.chain !== 'none') this.addChain(body, L.chain, L.chain === 'silver' ? silver : gold);
      // arms
      P.parts.arms = [];
      for (const s of [-1, 1]) {
        const sh = this.group([s * 0.4, 1.56, 0]); body.kids.push(sh);
        const upperM = (L.top === 'tank') ? skinM : sleeveM, foreM = (['tee', 'jersey', 'polo', 'tank'].includes(L.top)) ? skinM : sleeveM;
        sh.kids.push(this.node(m('sph', sphere(16)), upperM, [0, 0, 0], [0, 0, 0], [0.125, 0.125, 0.125]));
        sh.kids.push(this.node(m('upper', capsule(0.105, 0.42, 16)), upperM, [0, -0.42, 0]));
        if (['tee', 'jersey', 'polo'].includes(L.top)) sh.kids.push(this.node(m('upperS', capsule(0.092, 0.42, 16)), skinM, [0, -0.47, 0], [0, 0, 0], [1, 0.5, 1]));
        const el = this.group([0, -0.44, 0]); sh.kids.push(el);
        el.kids.push(this.node(m('fore', capsule(0.088, 0.4, 16)), foreM, [0, -0.4, 0]));
        const hand = this.group([0, -0.46, 0]); el.kids.push(hand);
        hand.kids.push(this.node(m('sph', sphere(16)), skinM, [0, -0.02, 0], [0, 0, 0], [0.085, 0.11, 0.06])); hand.kids.push(this.node(m('thumb', capsule(0.028, 0.07, 8)), skinM, [s * -0.06, 0.0, 0.03], [0.4, 0, s * 0.7]));
        if (s === -1 && L.watch !== 'none') { const wm = L.watch === 'gold' ? gold : L.watch === 'silver' ? silver : this.mat('#141414', { spec: 0.8 }); el.kids.push(this.node(m('watch', torus(0.093, 0.02, 20, 8)), wm, [0, -0.33, 0])); el.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), this.mat('#0d1a2a', { spec: 1.4, shin: 90 }), [0, -0.33, 0.1], [Math.PI / 2, 0, 0], [0.05, 0.02, 0.05])); }
        P.parts.arms.push({ sh, el, hand, s });
      }
      // cards held in the hands
      const fan = this.group([0, 1.3, 0.58], [Math.PI / 2 - 0.35, 0, 0]); body.kids.push(fan); P.parts.fan = fan;
      P.look = L; this.pose(P, 0);
      return P;
    }
    // An anime player in 3D: real body, head, hair and accessories, with anime eyes, cel shading and ink outlines.
    buildAnime(look) {
      const A = root.ANIME, L = Object.assign({}, A.DEFAULT, look || {}), m = this.m, girl = L.g === 'girl';
      const toon = (c, o) => this.mat(c, Object.assign({ toon: 2, outline: 0.006, spec: 0.4, shin: 36 }, o || {}));
      const skinH = A.SKIN[L.skin] || A.SKIN[1], hairH = A.HAIRC[L.hairColor] || A.HAIRC[0], c1H = A.OUTC[L.color] || A.OUTC[0], c2H = A.OUTC[L.color2] || A.OUTC[1];
      const skinRGB = hex(skinH), skinM = toon(skinH, { spec: 0.12, sheen: 1, outline: 0.005 }), hairM = toon(hairH, { spec: 1.2, outline: 0.009 }), hairM2 = toon(A.shade(hairH, 0.82), { spec: 0.8, outline: 0.008 });
      const out1 = L.outfit === 'suit' ? '#20232d' : L.outfit === 'leather' ? '#17171b' : c1H;
      const clothM = toon([1, 1, 1], { tex: this.outfitTex(L, out1, c2H), spec: L.outfit === 'leather' ? 0.9 : 0.1 }), sleeveM = toon(out1, { spec: L.outfit === 'leather' ? 0.9 : 0.1 });
      const P = this.group(); P.parts = {}; P.anime3d = true; P.scl = [1.22, 1.22, 1.22]; P.standY = -0.4; /* the old fallback model already stands on its own feet */
      const body = this.group([0, 0, 0]); P.kids.push(body); P.parts.body = body;
      const w = girl ? 0.88 : 1;
      // torso, neck and head: sculpted, with soft lifelike anime shading (HUMAN in human.js)
      const Hm = root.HUMAN, soft = (c, o) => this.mat(c, Object.assign({ toon: 2, outline: 0.006, spec: 0.25, shin: 30, rim: 0.3 }, o || {}));
      const skinS = soft(skinH, { sheen: 1, spec: 0.12, shin: 24, outline: 0.005 });
      const clothS = soft([1, 1, 1], { tex: this.outfitTex(L, out1, c2H), spec: L.outfit === 'leather' ? 0.8 : 0.12, shin: L.outfit === 'leather' ? 50 : 20 });
      body.kids.push(this.node(m('torso_' + (girl ? 'g' : 'b'), Hm.torsoGeo(girl)), clothS, [0, 0, 0]));
      if (L.outfit === 'armor') for (const s of [-1, 1]) body.kids.push(this.node(m('sph', sphere(20)), soft(c2H, { spec: 1.2, shin: 60 }), [s * 0.4 * w, 1.56, 0], [0, 0, 0], [0.19, 0.12, 0.19]));
      if (L.outfit === 'hoodie') body.kids.push(this.node(m('hood', torus(1, 0.35, 32, 10)), soft(out1), [0, 1.7, -0.08], [0.35, 0, 0], [0.22, 0.24, 0.19]));
      if (L.outfit === 'school' || L.outfit === 'sailor') body.kids.push(this.node(m('box', box(1, 1, 1)), soft(c2H), [0, 1.5, 0.2], [0.15, 0, Math.PI / 4], [0.07, 0.07, 0.025]));
      body.kids.push(this.node(m('neckH', Hm.neckGeo()), skinS, [0, 0, 0]));
      const head = this.group([0, 2.17, 0.04], [0, 0, 0], []); head.scl = [1.2, 1.2, 1.2]; body.kids.push(head); P.parts.head = head;
      const fkey = JSON.stringify([L.g, L.eyes, L.eyeStyle, L.mouth, L.skin, L.hairColor]);
      const fTex = this.texCache['hf' + fkey] || (this.texCache['hf' + fkey] = this.R.texture(Hm.faceCanvas(L, A, false)));
      const fTexB = this.texCache['hfb' + fkey] || (this.texCache['hfb' + fkey] = this.R.texture(Hm.faceCanvas(L, A, true)));
      const faceMat = soft([1, 1, 1], { tex: fTex, sheen: 1, spec: 0.1, shin: 24, outline: 0.005, lineColor: hex(A.shade(skinH, 0.35)) });
      head.kids.push(this.node(m('headH_' + (girl ? 'g' : 'b'), Hm.headGeo(girl)), faceMat, [0, 0, 0]));
      for (const s of [-1, 1]) head.kids.push(this.node(m('earH', Hm.earGeo()), skinS, [s * 0.238, -0.04, -0.03], [0, s * 1.35, s * 0.08]));
      P.parts.face = { mat: faceMat, tex: fTex, texB: fTexB };
      P.parts.eyes = [{ pupil: {}, scl: [1, 1, 1] }];
      this.humanHair(head, L, girl, soft, hairH);
      this.animeHat(head, A.find(A.HATS, L.hat), toon);
      this.animeEarrings(head, A.find(A.EARRINGS, L.earrings), toon, { sides: L.g === 'boy' ? [1] : [-1, 1] });
      this.animeNecklace(body, A.find(A.NECKLACES, L.necklace), toon, w);
      // arms and hands
      P.parts.arms = [];
      for (const s of [-1, 1]) {
        const sh = this.group([s * 0.4 * w, 1.56, 0]); body.kids.push(sh);
        const bare = L.outfit === 'tee', upperM = sleeveM, foreM = bare ? skinM : sleeveM;
        sh.kids.push(this.node(m('sph', sphere(16)), upperM, [0, 0, 0], [0, 0, 0], [0.12 * w, 0.12, 0.12 * w]));
        sh.kids.push(this.node(m('upper', capsule(0.1, 0.42, 16)), upperM, [0, -0.42, 0], [0, 0, 0], [w, 1, w]));
        const el = this.group([0, -0.44, 0]); sh.kids.push(el);
        el.kids.push(this.node(m('fore', capsule(0.085, 0.4, 16)), foreM, [0, -0.4, 0], [0, 0, 0], [w, 1, w]));
        if (L.outfit === 'track' || L.outfit === 'tech') el.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), toon(c2H), [0, -0.3, 0], [0, 0, 0], [0.09 * w, 0.05, 0.09 * w]));
        const hand = this.group([0, -0.46, 0]); el.kids.push(hand);
        hand.kids.push(this.node(m('sph', sphere(16)), skinM, [0, -0.02, 0], [0, 0, 0], [0.08 * w, 0.1, 0.055]));
        hand.kids.push(this.node(m('thumb', capsule(0.026, 0.07, 8)), skinM, [s * -0.06, 0.0, 0.03], [0.4, 0, s * 0.7]));
        P.parts.arms.push({ sh, el, hand, s });
      }
      const fan = this.group([0, 1.3, 0.58], [Math.PI / 2 - 0.35, 0, 0]); body.kids.push(fan); P.parts.fan = fan;
      P.look = L; this.pose(P, 0);
      return P;
    }
    humanHair(head, L, girl, soft, hairH) {
      const Hm = root.HUMAN, A = root.ANIME, m = this.m, H = L.hair, g = girl ? 'g' : 'b';
      const hTex = this.texCache['hair' + hairH] || (this.texCache['hair' + hairH] = this.R.texture(Hm.hairCanvas(hairH, A)));
      const line = hex(A.shade(hairH, 0.35));
      const M = soft([1, 1, 1], { tex: hTex, spec: 0.55, shin: 40, outline: 0.0035, lineColor: line, twoSide: true });
      const M2 = soft([0.88, 0.88, 0.9], { tex: hTex, spec: 0.45, shin: 36, outline: 0.0035, lineColor: line, twoSide: true });
      const lim = { buzz: [0.6, 1.4, 1.95], slick: [0.55, 1.45, 2.0], tied: [0.55, 1.45, 2.0], undercut: [0.5, 1.05, 1.5] }[H] || [0.7, 1.45, 2.05];
      head.kids.push(this.node(m('capH_' + g + lim.join('_'), Hm.capGeo(girl, lim[0], lim[1], lim[2])), soft([1, 1, 1], { tex: hTex, spec: 0.5, shin: 40, outline: 0.004, lineColor: line }), [0, 0, 0]));
      const plan = Hm.hairPlan(H, girl);
      const tail = (th, phi, n, drop, spread, tie) => { for (let i = 0; i < n; i++) { const k = n === 1 ? 0 : i / (n - 1) - 0.5; plan.push({ th: th + k * spread, phi0: phi - 0.1, phi1: phi, drop: drop * (1 - Math.abs(k) * 0.25), w: 0.075, d: 0.03, out: 0.16 + Math.abs(k) * 0.04, lean: 0.12, sway: k * 0.4, flick: 0.04 }); }
        if (tie) head.kids.push(this.node(m('sph', sphere(12)), soft(tie, { spec: 0.6 }), Hm.scalp(th, phi, girl).map(v => v * 1.06), [0, 0, 0], [0.04, 0.04, 0.04])); };
      if (H === 'pony') tail(Math.PI, 0.85, 7, 0.75, 0.5, '#2b2b33');
      if (H === 'tied') tail(Math.PI, 1.1, 5, 0.55, 0.4, '#2b2b33');
      if (H === 'twin') for (const s of [-1, 1]) tail(s * 1.85, 0.62, 6, 0.85, 0.45, '#ff5d8f');
      if (H === 'side') tail(1.7, 0.75, 7, 0.7, 0.45, '#ffd166');
      if (H === 'buns') for (const s of [-1, 1]) head.kids.push(this.node(m('sph', sphere(20)), M, Hm.scalp(s * 0.95, 0.42, girl).map(v => v * 1.08), [0, 0, 0], [0.1, 0.1, 0.1]));
      const key = 'lk_' + g + '_' + H;
      plan.forEach((o, i) => head.kids.push(this.node(m(key + i, Hm.lockGeo(o, girl)), i % 3 === 1 ? M2 : M, [0, 0, 0])));
    }
    facePatch() {
      if (this._fp) return this._fp;
      const P = [], N = [], U = [], I = [], NA = 16, NY = 12, a0 = -0.8, a1 = 0.8, y0 = 0.17, y1 = -0.27;
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) {
        const a = a0 + (a1 - a0) * i / NA, y = y0 + (y1 - y0) * j / NY;
        const k1 = Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.02) / 0.34, 2))), r1x = 0.29 * k1, r1z = 0.3 * k1;
        const k2 = Math.sqrt(Math.max(0, 1 - Math.pow((y + 0.15) / 0.18, 2))), r2x = 0.19 * k2, r2z = 0.21 * k2;
        const xa = Math.sin(a), za = Math.cos(a), z1 = za * r1z, z2 = 0.05 + za * r2z, x1 = xa * r1x, x2 = xa * r2x;
        const useJaw = z2 > z1; const px = (useJaw ? x2 : x1) * 1.03, pz = (useJaw ? z2 : z1) * 1.03 + 0.004;
        P.push(px, y, pz); N.push(xa, 0, za); U.push(i / NA, j / NY);
      }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
      return (this._fp = { P, N, U, I });
    }
    outfitTex(L, c1, c2) {
      const key = 'ot_' + L.outfit + c1 + c2;
      return this.canvasTex(key, 256, 128, (x, w, h) => {
        x.fillStyle = c1; x.fillRect(0, 0, w, h); const o = L.outfit;
        x.fillStyle = 'rgba(0,0,0,.25)';
        if (o === 'tech' || o === 'leather' || o === 'track' || o === 'hoodie') { x.fillRect(w * 0.49, 0, 3, h); }
        if (o === 'tech') { x.fillStyle = c2; x.fillRect(0, h * 0.78, w, 8); x.fillStyle = '#111'; x.fillRect(w * 0.43, 0, w * 0.14, h * 0.55); }
        if (o === 'track') { x.fillStyle = c2; x.fillRect(w * 0.18, 0, 6, h); x.fillRect(w * 0.8, 0, 6, h); }
        if (o === 'school' || o === 'sailor' || o === 'suit') { x.fillStyle = o === 'suit' ? '#f4f5f8' : o === 'sailor' ? '#1e3a8a' : '#f4f5f8'; x.beginPath(); x.moveTo(w * 0.38, 0); x.lineTo(w * 0.5, h * 0.55); x.lineTo(w * 0.62, 0); x.fill(); x.fillStyle = c2; x.fillRect(w * 0.48, h * 0.05, w * 0.04, h * 0.5); }
        if (o === 'kimono') { x.fillStyle = c2; x.save(); x.translate(w * 0.5, 0); x.rotate(0.5); x.fillRect(-6, 0, 12, h * 1.4); x.restore(); x.fillRect(0, h * 0.72, w, 16); for (let i = 0; i < 18; i++) { x.fillStyle = 'rgba(255,255,255,.2)'; x.beginPath(); x.arc((i * 47) % w, (i * 31) % h, 5, 0, 7); x.fill(); } }
        if (o === 'armor') { x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(w * 0.35, h * 0.1, w * 0.3, h * 0.6); x.fillStyle = '#7ee7ff'; x.beginPath(); x.arc(w * 0.5, h * 0.35, 9, 0, 7); x.fill(); }
        if (o === 'tee') { x.fillStyle = c2; x.font = 'bold 40px Arial'; x.textAlign = 'center'; x.fillText('★', w * 0.5, h * 0.55); }
      });
    }
    cone() { return this.m('acone', lathe([[1, 0], [0.82, 0.35], [0.45, 0.75], [0.0001, 1]], 12)); }
    // put a pointed lock of hair at p, pointing along rot (it grows along +y before rotating), size [w, len, depth]
    lock(head, M, p, rot, s) { head.kids.push(this.node(this.cone(), M, p, rot, s)); }
    animeHair(head, L, M, M2, girl) {
      const m = this.m, H = L.hair, R = Math.PI;
      if (H === 'buzz') { head.kids.push(this.node(m('sph', sphere(28)), M, [0, 0.07, -0.02], [0, 0, 0], [0.305, 0.31, 0.31])); return; }
      // the hair over the skull (sits back so the face stays open)
      head.kids.push(this.node(m('sph', sphere(28)), M, [0, 0.08, -0.045], [0, 0, 0], [0.315, 0.33, 0.325]));
      if (H === 'slick' || H === 'undercut' || H === 'tied') { for (let i = -3; i <= 3; i++) this.lock(head, M, [i * 0.06, 0.3, 0.05], [-1.9, i * 0.12, 0], [0.07, 0.42, 0.05]); }
      if (H !== 'slick' && H !== 'tied') {
        // bangs: locks that fall over the forehead
        const n = girl ? 8 : 6, spread = 0.27;
        for (let i = 0; i < n; i++) { const k = i / (n - 1) - 0.5, curtain = H === 'curtain' ? (k < 0 ? -0.4 : 0.4) : 0;
          this.lock(head, i % 2 ? M2 : M, [k * spread * 2, 0.33, 0.2 - Math.abs(k) * 0.12], [R - 0.55, 0, k * 0.55 + curtain], [0.052, (girl ? 0.2 : 0.18) - Math.abs(k) * 0.05, 0.03]); }
        // side locks framing the face
        const sl = girl ? (H === 'short' ? 0.32 : H === 'bob' ? 0.36 : 0.44) : 0.3;
        for (const s of [-1, 1]) { this.lock(head, M, [s * 0.27, 0.1, 0.07], [R - 0.05, 0, -s * 0.12], [0.075, sl, 0.04]); this.lock(head, M2, [s * 0.24, 0.12, 0.15], [R - 0.15, 0, -s * 0.05], [0.055, sl * 0.8, 0.03]); }
      }
      if (H === 'spiky' || H === 'wolf' || H === 'messy' || H === 'short') {
        const n = H === 'spiky' ? 11 : 9, up = H === 'spiky' ? 0.42 : 0.28;
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; this.lock(head, i % 2 ? M2 : M, [Math.sin(a) * 0.17, 0.28, -0.05 + Math.cos(a) * 0.13], [Math.cos(a) * -0.9 - 0.2, 0, Math.sin(a) * 0.9], [0.09, up, 0.06]); }
        if (H === 'wolf') for (const s of [-1, 0, 1]) this.lock(head, M, [s * 0.12, -0.02, -0.25], [R - 0.3, 0, s * 0.3], [0.09, 0.34, 0.05]);
      }
      if (H === 'undercut') for (let i = 0; i < 5; i++) this.lock(head, M2, [-0.1 + i * 0.07, 0.34, 0.02], [-0.6, 0, -0.8], [0.08, 0.34, 0.05]);
      if (H === 'bob') { head.kids.push(this.node(m('sph', sphere(24)), M, [0, -0.03, -0.11], [0, 0, 0], [0.355, 0.3, 0.29])); }
      if (H === 'long' || H === 'hime') { head.kids.push(this.node(m('lathe_long', lathe([[0.0001, -1.2], [0.26, -1.15], [0.33, -0.8], [0.33, -0.3], [0.27, 0.0]], 24)), M, [0, 0.0, -0.1], [0, 0, 0], [1, 1, 0.55])); if (H === 'hime') for (const s of [-1, 1]) this.lock(head, M2, [s * 0.27, 0.02, 0.1], [R, 0, 0], [0.07, 0.5, 0.05]); }
      if (H === 'twin') for (const s of [-1, 1]) { head.kids.push(this.node(m('sph', sphere(12)), this.mat('#ff5d8f', { toon: true }), [s * 0.27, 0.22, -0.08], [0, 0, 0], [0.05, 0.05, 0.05])); this.lock(head, M, [s * 0.3, 0.2, -0.1], [R - 0.15, 0, -s * 0.35], [0.11, 0.95, 0.08]); }
      if (H === 'pony') { head.kids.push(this.node(m('sph', sphere(12)), M2, [0, 0.25, -0.3], [0, 0, 0], [0.06, 0.06, 0.06])); this.lock(head, M, [0, 0.25, -0.32], [R - 0.45, 0, 0], [0.12, 0.85, 0.08]); }
      if (H === 'side') this.lock(head, M, [0.26, 0.18, -0.15], [R - 0.25, 0, -0.45], [0.12, 0.8, 0.08]);
      if (H === 'tied') this.lock(head, M, [0, 0.12, -0.32], [R - 0.3, 0, 0], [0.08, 0.6, 0.06]);
      if (H === 'buns') for (const s of [-1, 1]) head.kids.push(this.node(m('sph', sphere(20)), M, [s * 0.2, 0.33, -0.08], [0, 0, 0], [0.12, 0.12, 0.12]));
    }
    // the stick-up kid ski mask: knit, with eye holes (and a mouth hole on the cheap one)
    skiMask(head, tier) { const m = this.m, col = { 1: '#1f2937', 2: '#111111', 3: '#0b0b0b' }[tier] || '#111', key = 'skiMask7_' + tier, tex = this.canvasTex ? this.canvasTex(key, 256, 128, (x, w, h) => { x.fillStyle = col; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.07)'; x.lineWidth = 2; for (let i = 0; i < w; i += 6) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); }
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; const ey = h * 0.335; x.beginPath(); x.ellipse(w * 0.25, ey, w * 0.085, h * 0.06, 0, 0, 7); x.fill(); if (tier === 1) { x.beginPath(); x.ellipse(w * 0.25, h * 0.19, w * 0.04, h * 0.035, 0, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; if (tier === 3) { x.strokeStyle = '#b91c1c'; x.lineWidth = 3; x.beginPath(); x.ellipse(w * 0.25, ey, w * 0.09, h * 0.062, 0, 0, 7); x.stroke(); } }) : null;
      head.kids.push(this.node(m('skiM', lathe([[0.0001, -1], [0.62, -0.88], [0.92, -0.55], [1, 0], [0.97, 0.3], [0.86, 0.6], [0.6, 0.86], [0.0001, 1]], 32)), this.mat([1, 1, 1], { tex, toon: 2, spec: 0.1, outline: 0.006, cut: 0.5, alpha: 1 }), [0, 0.02, -0.02], [0, 0, 0], [0.355, 0.4, 0.37]));
      if (tier >= 2) head.kids.push(this.node(m('sph', sphere(10)), this.mat(col, { toon: 2 }), [0, 0.43, -0.03], [0, 0, 0], [0.06, 0.05, 0.06])); }
    animeHat(head, h, toon) {
      if (!h || h[2] === 'none') return; const m = this.m, t = h[2], M = toon(h[3], { spec: 0.9 }), M2 = toon(h[4], { spec: 1.2 }), R = Math.PI, k = head.kids;
      const dome = (y, s, mat) => k.push(this.node(m('dome', lathe([[1, 0], [0.97, 0.25], [0.8, 0.6], [0.45, 0.9], [0.0001, 1]], 24)), mat, [0, y, -0.03], [0, 0, 0], s));
      const disc = (y, r, mat, rx) => k.push(this.node(m('cyl', cylinder(1, 1, 1, 32)), mat, [0, y, 0.02], [rx || 0, 0, 0], [r, 0.02, r]));
      if (t === 'cap' || t === 'visor') { if (t === 'cap') dome(0.17, [0.34, 0.22, 0.35], M); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.2, 0.3], [0.15, 0, 0], [0.22, 0.02, 0.2])); if (t === 'visor') k.push(this.node(m('band006', torus(1, 0.06, 32, 8)), M, [0, 0.2, -0.02], [0, 0, 0], [0.33, 0.4, 0.33])); }
      else if (t === 'beanie') { dome(0.12, [0.345, 0.32, 0.355], M); k.push(this.node(m('band01', torus(1, 0.1, 32, 8)), M2, [0, 0.14, -0.03], [0, 0, 0], [0.34, 0.5, 0.35])); k.push(this.node(m('sph', sphere(12)), M2, [0, 0.46, -0.03], [0, 0, 0], [0.07, 0.07, 0.07])); }
      else if (t === 'beret') k.push(this.node(m('sph', sphere(24)), M, [-0.05, 0.3, -0.03], [0, 0, -0.25], [0.38, 0.09, 0.37]));
      else if (t === 'cat') for (const s of [-1, 1]) { k.push(this.node(this.cone(), M, [s * 0.18, 0.3, -0.03], [0, 0, -s * 0.3], [0.09, 0.2, 0.04])); k.push(this.node(this.cone(), M2, [s * 0.18, 0.31, 0.0], [0, 0, -s * 0.3], [0.05, 0.13, 0.02])); }
      else if (t === 'bunny') for (const s of [-1, 1]) k.push(this.node(m('capsule', capsule(0.05, 0.36, 12)), M, [s * 0.12, 0.55, -0.05], [0, 0, -s * 0.18], [1, 1, 0.45]));
      else if (t === 'crown' || t === 'tiara') { const big = t === 'crown'; k.push(this.node(m('cyl', cylinder(1, 1, 1, 32, false)), M, [0, 0.33, -0.03], [0, 0, 0], [big ? 0.2 : 0.24, big ? 0.1 : 0.03, big ? 0.2 : 0.24])); for (let i = 0; i < (big ? 8 : 5); i++) { const a = big ? i / 8 * Math.PI * 2 : -0.8 + i * 0.4; k.push(this.node(this.cone(), M, [Math.sin(a) * (big ? 0.2 : 0.24), big ? 0.38 : 0.34, -0.03 + Math.cos(a) * (big ? 0.2 : 0.24)], [0, 0, 0], [0.035, big ? 0.12 : 0.07, 0.035])); } k.push(this.node(m('sph', sphere(10)), M2, [0, big ? 0.36 : 0.36, big ? 0.2 : 0.24], [0, 0, 0], [0.03, 0.03, 0.03])); }
      else if (t === 'phones') { k.push(this.node(m('arc', torus(1, 0.05, 32, 8, Math.PI)), M, [0, 0.02, -0.02], [0, 0, 0], [0.34, 0.42, 0.34])); for (const s of [-1, 1]) k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M2, [s * 0.33, 0.0, 0], [0, 0, Math.PI / 2], [0.1, 0.05, 0.1])); }
      else if (t === 'bandana') k.push(this.node(m('band012', torus(1, 0.12, 32, 8)), M, [0, 0.18, -0.02], [0.1, 0, 0], [0.33, 0.5, 0.34]));
      else if (t === 'witch' || t === 'tophat') { disc(0.28, 0.46, M); if (t === 'witch') k.push(this.node(this.cone(), M, [0, 0.29, -0.04], [-0.25, 0, 0], [0.26, 0.6, 0.26])); else { k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M, [0, 0.48, 0], [0, 0, 0], [0.25, 0.38, 0.25])); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M2, [0, 0.34, 0], [0, 0, 0], [0.255, 0.07, 0.255])); } }
      else if (t === 'horns') for (const s of [-1, 1]) k.push(this.node(this.cone(), M, [s * 0.17, 0.3, 0.02], [0.2, 0, -s * 0.5], [0.06, 0.22, 0.06]));
      else if (t === 'halo') k.push(this.node(m('band01', torus(1, 0.1, 32, 8)), this.mat(h[3], { unlit: true, emis: [0.4, 0.4, 0.2] }), [0, 0.58, -0.03], [0.1, 0, 0], [0.24, 0.4, 0.24]));
      else if (t === 'goggles') { k.push(this.node(m('band006', torus(1, 0.06, 32, 8)), toon('#222'), [0, 0.2, -0.02], [0.2, 0, 0], [0.34, 0.5, 0.35])); for (const s of [-1, 1]) k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M2, [s * 0.11, 0.28, 0.26], [1.1, 0, 0], [0.08, 0.05, 0.08])); }
      else if (t === 'flower') { for (let i = 0; i < 5; i++) { const a = i * 1.256; k.push(this.node(m('sph', sphere(10)), M, [0.24 + Math.cos(a) * 0.04, 0.22 + Math.sin(a) * 0.04, 0.12], [0, 0, 0], [0.035, 0.035, 0.02])); } k.push(this.node(m('sph', sphere(10)), M2, [0.24, 0.22, 0.13], [0, 0, 0], [0.025, 0.025, 0.02])); }
      else if (t === 'ribbon') { for (const s of [-1, 1]) k.push(this.node(m('sph', sphere(14)), M, [s * 0.08, 0.36, -0.12], [0, 0, s * 0.5], [0.09, 0.05, 0.03])); k.push(this.node(m('sph', sphere(10)), M2, [0, 0.36, -0.12], [0, 0, 0], [0.03, 0.03, 0.03])); }
    }
    animeEarrings(head, e, toon, opt) {
      if (!e || e[2] === 'none') return; const m = this.m, t = e[2], M = toon(e[3], { spec: 2, outline: 0.006 }), M2 = toon(e[4], { spec: 2, outline: 0.006 });
      opt = opt || {}; const ex = opt.x || 0.3, ey = opt.y === undefined ? -0.1 : opt.y, ez = opt.z || 0;
      // guys wear one, in the left ear (their left is +x: they face +z)
      for (const s of opt.sides || [-1, 1]) {
        const x = s * ex, y = ey;
        const g = this.group([0, 0, ez]); head.kids.push(g); const headOrig = head; head = g;
        if (t === 'hoop') head.kids.push(this.node(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [x, y - 0.04, 0], [0, 0, Math.PI / 2]));
        else if (t === 'cuff') head.kids.push(this.node(m('hoopE', torus(0.04, 0.007, 20, 6)), M, [x, 0.0, -0.01], [0, 0, Math.PI / 2], [0.7, 0.7, 0.7]));
        else if (t === 'stud') head.kids.push(this.node(m('sph', sphere(10)), M, [x, y, 0.01], [0, 0, 0], [0.018, 0.018, 0.018]));
        else { head.kids.push(this.node(m('sph', sphere(8)), M, [x, y, 0.01], [0, 0, 0], [0.012, 0.012, 0.012])); head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 6)), M, [x, y - 0.035, 0.01], [0, 0, 0], [0.004, 0.06, 0.004]));
          const shape = { star: 'box', moon: 'sph', cross: 'box', feather: 'sph', chain: 'box', gem: 'sph', heart: 'sph', bolt: 'box', drop: 'sph' }[t] || 'sph';
          head.kids.push(this.node(m(shape, shape === 'box' ? box(1, 1, 1) : sphere(12)), t === 'gem' || t === 'drop' ? M2 : M, [x, y - 0.075, 0.01], [0, 0, t === 'star' || t === 'bolt' ? 0.78 : 0], t === 'feather' ? [0.018, 0.05, 0.01] : t === 'chain' ? [0.008, 0.06, 0.008] : [0.024, 0.026, 0.014])); }
        head = headOrig;
      }
    }
    animeNecklace(body, n, toon, w) {
      if (!n || n[2] === 'none') return; const m = this.m, t = n[2], M = toon(n[3], { spec: 1.8, outline: 0.006 }), M2 = toon(n[4], { spec: 2, outline: 0.006 });
      if (t === 'choker' || t === 'bell') { body.kids.push(this.node(m('band012', torus(1, 0.12, 32, 8)), M, [0, 1.84, 0.01], [0, 0, 0], [0.105, 0.1, 0.105])); if (t === 'bell') body.kids.push(this.node(m('sph', sphere(14)), toon('#f2c14e', { spec: 2 }), [0, 1.8, 0.115], [0, 0, 0], [0.03, 0.03, 0.03])); return; }
      if (t === 'pearls' || t === 'beads') { for (let i = 0; i < 18; i++) { const a = -1.4 + i * (2.8 / 17), r = 0.2 * w; body.kids.push(this.node(m('sph', sphere(10)), t === 'pearls' ? toon('#fbfaf5', { spec: 2.5 }) : (i % 2 ? M : M2), [Math.sin(a) * r, 1.72 - Math.cos(a * 0.9) * 0.06 + 0.06, Math.cos(a) * r * 0.75 + 0.05], [0, 0, 0], [0.022, 0.022, 0.022])); } return; }
      body.kids.push(this.node(m('chainT', torus(1, 0.02, 40, 6)), M, [0, 1.7, 0.04], [0.55, 0, 0], [0.2 * w, 0.2, 0.16]));
      const shape = { heart: 'sph', star: 'box', moon: 'sph', tags: 'box', gem: 'sph', key: 'box', skull: 'sph', cross: 'box', chain: null }[t];
      if (shape) body.kids.push(this.node(m(shape, shape === 'box' ? box(1, 1, 1) : sphere(14)), t === 'gem' ? M2 : M, [0, 1.56, 0.28 * w], [0, 0, t === 'star' ? 0.78 : 0], t === 'tags' ? [0.05, 0.08, 0.01] : t === 'cross' ? [0.025, 0.08, 0.012] : [0.045, 0.045, 0.02]));
    }
    topTexture(L) {
      const key = 'top_' + L.top + L.color + '_' + L.color2 + '_' + L.number;
      return this.canvasTex(key, 256, 128, (x, w, h) => {
        const c1 = CAT.colors[L.color], c2 = CAT.colors[L.color2];
        const mainC = L.top === 'suit' ? '#1b1d24' : c1;
        x.fillStyle = mainC; x.fillRect(0, 0, w, h);
        // shading folds
        for (let i = 0; i < 12; i++) { x.fillStyle = `rgba(0,0,0,${0.03 + Math.random() * 0.04})`; x.fillRect(Math.random() * w, 0, 6 + Math.random() * 10, h); }
        const fx = w * 0.5; // the front of the body
        if (L.top === 'jersey') { x.fillStyle = c2; x.fillRect(0, h * 0.82, w, 6); x.fillRect(fx + w / 4 - 6, 0, 12, h); x.fillRect(fx - w / 4 - 6, 0, 12, h); x.font = 'bold 46px Arial Black, Arial'; x.textAlign = 'center'; x.fillStyle = c2; x.strokeStyle = '#fff'; x.lineWidth = 3; x.save(); x.translate(fx, h * 0.55); x.scale(-0.55, 1); x.strokeText(L.number, 0, 0); x.fillText(L.number, 0, 0); x.restore(); for (const bx of [0, w]) { x.save(); x.translate(bx, h * 0.55); x.scale(-0.55, 1); x.font = 'bold 54px Arial Black, Arial'; x.strokeText(L.number, 0, 0); x.fillText(L.number, 0, 0); x.restore(); } }
        if (L.top === 'suit') { x.fillStyle = '#f5f5f5'; x.beginPath(); x.moveTo(fx - 16, h); x.lineTo(fx, h * 0.55); x.lineTo(fx + 16, h); x.fill(); x.beginPath(); x.moveTo(fx - 14, h * 0.12); x.lineTo(fx, h * 0.55); x.lineTo(fx + 14, h * 0.12); x.lineTo(fx, h * 0.02); x.fill(); x.fillStyle = c1; x.beginPath(); x.moveTo(fx - 4, h * 0.06); x.lineTo(fx + 4, h * 0.06); x.lineTo(fx + 7, h * 0.62); x.lineTo(fx, h * 0.72); x.lineTo(fx - 7, h * 0.62); x.fill(); }
        if (L.top === 'hoodie') { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(fx - 26, h * 0.62, 52, h * 0.3); x.fillStyle = c2; x.font = 'bold 18px Arial'; x.textAlign = 'center'; x.save(); x.translate(fx, h * 0.42); x.scale(-1, 1); x.fillText('SPADES', 0, 0); x.restore(); }
        if (L.top === 'tee') { x.fillStyle = c2; x.beginPath(); x.arc(fx, h * 0.45, 16, 0, Math.PI * 2); x.fill(); x.fillStyle = mainC; x.font = 'bold 22px Georgia'; x.textAlign = 'center'; x.fillText('♠', fx, h * 0.45 + 8); }
        if (L.top === 'polo') { x.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { x.beginPath(); x.arc(fx, h * 0.12 + i * 10, 2.2, 0, 7); x.fill(); } x.fillStyle = c2; x.fillRect(fx + 18, h * 0.3, 10, 8); }
        if (L.top === 'jacket') { x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(fx - 1, 0, 2, h); for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(255,255,255,.04)'; x.fillRect(Math.random() * w, Math.random() * h, 20, 2); } x.fillStyle = c2; x.fillRect(fx - 20, h * 0.1, 10, h * 0.9); }
        if (L.top === 'sweater') { x.strokeStyle = c2; x.lineWidth = 4; for (let i = 0; i < 3; i++) { x.beginPath(); for (let k = 0; k <= w; k += 16) x.lineTo(k, h * (0.35 + i * 0.12) + ((k / 16) % 2 ? 6 : -6)); x.stroke(); } }
        if (L.top === 'tank') { x.fillStyle = c2; x.fillRect(0, h * 0.86, w, 5); }
      });
    }
    addHair(head, style, hairM, hat) {
      const m = this.m; if (style === 'bald') return;
      const cap = (sc, y) => head.kids.push(this.node(m('hcap', lathe([[0.985, 0.12], [0.94, 0.36], [0.72, 0.7], [0.39, 0.92], [0.0001, 1]], 24)), hairM, [0, y || 0.02, -0.01], [0, 0, 0], sc || [0.345, 0.37, 0.355]));
      if (style === 'buzz' || style === 'waves') { head.kids.push(this.node(m('hcap', lathe([[0.985, 0.12], [0.94, 0.36], [0.72, 0.7], [0.39, 0.92], [0.0001, 1]], 24)), style === 'waves' ? this.mat(hairM.color, { spec: 1.1, shin: 45, sheen: 0.35 }) : hairM, [0, 0.0, -0.012], [0, 0, 0], [0.336, 0.375, 0.348])); return; }
      if (style === 'fade') { cap([0.343, 0.37, 0.352]); if (hat === 'none') head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), hairM, [0, 0.22, -0.02], [0, 0, 0], [0.3, 0.32, 0.3])); return; }
      if (style === 'afro') { if (hat === 'none' || hat === 'headband') head.kids.push(this.node(m('sph', sphere(28)), this.mat(hairM.color, { spec: 0.08, shin: 6, sheen: 0.3 }), [0, 0.22, -0.14], [0, 0, 0], [0.5, 0.45, 0.42])); else cap(); return; }
      if (style === 'puffs') { cap(); if (hat === 'none') for (const s of [-1, 1]) head.kids.push(this.node(m('sph', sphere(20)), this.mat(hairM.color, { spec: 0.08, sheen: 0.3 }), [s * 0.26, 0.3, -0.05], [0, 0, 0], [0.2, 0.2, 0.2])); return; }
      if (style === 'curly') { cap(); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; head.kids.push(this.node(m('sph', sphere(10)), this.mat(hairM.color, { spec: 0.1, sheen: 0.3 }), [Math.cos(a) * 0.3, 0.12 + Math.sin(i * 2.1) * 0.05 + 0.1 * (Math.sin(a) < 0 ? 1 : 0.4), Math.sin(a) * 0.3 - 0.04], [0, 0, 0], [0.12, 0.12, 0.12])); } return; }
      cap();
      if (style === 'locs' || style === 'braids') {
        const n = style === 'locs' ? 16 : 10, r = style === 'locs' ? 0.04 : 0.035, len = style === 'locs' ? 0.62 : 0.55;
        for (let i = 0; i < n; i++) { const a = Math.PI * (0.05 + 0.9 * i / (n - 1)); const x = Math.cos(a) * 0.33, z = -Math.sin(a) * 0.32; head.kids.push(this.node(m('loc' + style, capsule(r, len, 8)), hairM, [x, -0.62 + 0.18, z], [0.1 * -Math.sin(a), 0, -0.12 * Math.cos(a)])); }
        if (style === 'braids') for (let i = 0; i < 5; i++) head.kids.push(this.node(m('hoop', torus(1, 0.022, 32, 6, Math.PI)), this.mat(shade(hairM.color, 1.4)), [-0.16 + i * 0.08, 0.05, -0.02], [Math.PI / 2, Math.PI / 2, 0], [0.37, 0.37, 0.37]));
        return;
      }
      if (style === 'bun' && hat === 'none') head.kids.push(this.node(m('sph', sphere(20)), hairM, [0, 0.4, -0.12], [0, 0, 0], [0.16, 0.14, 0.16]));
      if (style === 'ponytail') head.kids.push(this.node(m('tail', capsule(0.08, 0.4, 12)), hairM, [0, -0.32, -0.36], [0.35, 0, 0]));
      if (style === 'long') head.kids.push(this.node(m('longhair', lathe([[0.36, -0.75], [0.37, -0.3], [0.36, 0], [0.0001, 0.05]], 24)), hairM, [0, 0.05, -0.05], [0, 0, 0], [1, 1, 0.9]));
    }
    addBeard(head, b, hairM) {
      const m = this.m;
      if (b === 'stubble') head.kids.push(this.node(m('sph', sphere(24)), this.mat(hairM.color, { alpha: 0.4, spec: 0 }), [0, -0.15, 0.065], [0, 0, 0], [0.245, 0.185, 0.255]));
      if (b === 'goatee') head.kids.push(this.node(m('sph', sphere(16)), hairM, [0, -0.25, 0.25], [0, 0, 0], [0.08, 0.09, 0.07]));
      if (b === 'mustache' || b === 'goatee' || b === 'full') head.kids.push(this.node(m('mst', capsule(0.025, 0.14, 8)), hairM, [-0.07, -0.11, 0.315], [0, 0, -Math.PI / 2]));
      if (b === 'full') head.kids.push(this.node(m('sph', sphere(24)), this.mat(hairM.color, { spec: 0.1, sheen: 0.2 }), [0, -0.19, 0.07], [0, 0, 0], [0.27, 0.2, 0.265]));
    }
    addHat(head, h, c1, c2, gold) {
      const m = this.m, cm = this.mat(c1, { spec: 0.2, sheen: 0.15 }), cm2 = this.mat(c2, { spec: 0.2 });
      const dome = (sc, y, mat) => head.kids.push(this.node(m('dome', lathe([[1.0, -0.02], [1, 0.05], [0.86, 0.5], [0.5, 0.88], [0.0001, 1]], 24)), mat || cm, [0, y, -0.01], [0, 0, 0], sc));
      if (h === 'cap' || h === 'capback') { dome([0.36, 0.3, 0.37], 0.12); const back = h === 'capback'; head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), cm2, [0, 0.13, back ? -0.38 : 0.38], [back ? -0.12 : 0.12, 0, 0], [0.26, 0.018, 0.2])); head.kids.push(this.node(m('sph', sphere(8)), cm2, [0, 0.42, 0], [0, 0, 0], [0.03, 0.02, 0.03])); }
      if (h === 'beanie') { dome([0.37, 0.38, 0.38], 0.08); head.kids.push(this.node(m('hoop', torus(1, 0.12, 32, 8)), cm, [0, 0.12, -0.01], [0, 0, 0], [0.34, 0.6, 0.35])); head.kids.push(this.node(m('sph', sphere(12)), cm2, [0, 0.47, 0], [0, 0, 0], [0.08, 0.08, 0.08])); }
      if (h === 'fedora') { head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), cm, [0, 0.13, 0], [0, 0, 0], [0.58, 0.02, 0.6])); head.kids.push(this.node(m('fedcrown', lathe([[0.33, 0], [0.31, 0.2], [0.26, 0.28], [0.0001, 0.27]], 24)), cm, [0, 0.14, 0])); head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), cm2, [0, 0.15, 0], [0, 0, 0], [0.335, 0.06, 0.335])); }
      if (h === 'durag') { dome([0.36, 0.38, 0.37], 0.03, this.mat(c1, { spec: 1.1, shin: 50 })); head.kids.push(this.node(m('box', box(1, 1, 1)), this.mat(c1, { spec: 1.1, shin: 50 }), [0, -0.12, -0.4], [0.3, 0, 0], [0.12, 0.42, 0.02])); }
      if (h === 'bucket') { dome([0.37, 0.32, 0.38], 0.1); head.kids.push(this.node(m('bucketbrim', lathe([[0.36, 0.06], [0.5, -0.05]], 24)), this.mat(c1, { twoSide: true }), [0, 0.13, 0])); }
      if (h === 'crown') { head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), gold, [0, 0.27, 0], [0, 0, 0], [0.28, 0.12, 0.28])); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; head.kids.push(this.node(m('spike', cylinder(0.05, 0.001, 0.13, 6)), gold, [Math.cos(a) * 0.26, 0.39, Math.sin(a) * 0.26])); head.kids.push(this.node(m('sph', sphere(8)), this.mat(i % 2 ? '#d61f3c' : '#2563eb', { spec: 1.5, shin: 90 }), [Math.cos(a) * 0.29, 0.33, Math.sin(a) * 0.29], [0, 0, 0], [0.03, 0.03, 0.03])); } }
      if (h === 'headband') head.kids.push(this.node(m('hoop', torus(1, 0.07, 32, 8)), cm, [0, 0.2, -0.01], [0, 0, 0], [0.34, 0.8, 0.355]));
    }
    addGlasses(head, g, gold) {
      if (g === 'none') return; const m = this.m;
      const frame = g === 'aviators' ? gold : this.mat(g === 'round' ? '#3a2a1a' : '#111', { spec: 0.9, shin: 60 });
      const lens = this.mat(g === 'shades' || g === 'aviators' ? '#101418' : '#cfe3ff', { alpha: g === 'shades' || g === 'aviators' ? 0.88 : 0.22, spec: 2, shin: 120, blend: true });
      for (const s of [-1, 1]) {
        const seg = g === 'square' ? 4 : 24, rot = g === 'square' ? Math.PI / 4 : 0;
        const sc = g === 'aviators' ? [1.05, 1, 1.2] : g === 'shades' ? [1.15, 1, 0.9] : [1, 1, 1];
        head.kids.push(this.node(m('rim' + seg, torus(0.075, 0.012, seg, 6)), frame, [s * 0.125, 0.05, 0.345], [Math.PI / 2, rot, 0], sc));
        head.kids.push(this.node(m('cyl', cylinder(1, 1, 1, seg === 4 ? 4 : 20)), lens, [s * 0.125, 0.05, 0.345], [Math.PI / 2, rot, 0], [0.072 * sc[0], 0.005, 0.072 * sc[2]]));
        head.kids.push(this.node(m('box', box(1, 1, 1)), frame, [s * 0.255, 0.06, 0.18], [0, 0, 0], [0.015, 0.02, 0.33]));
      }
      head.kids.push(this.node(m('box', box(1, 1, 1)), frame, [0, 0.06, 0.35], [0, 0, 0], [0.1, 0.015, 0.015]));
    }
    addChain(body, kind, metal) {
      const m = this.m, thick = kind === 'cuban' ? 0.03 : 0.016;
      body.kids.push(this.node(m('chain' + kind, torus(0.2, thick, 40, kind === 'cuban' ? 5 : 6)), metal, [0, 1.68, 0.1], [0.55, 0, 0], [1.05, 1, 1.25]));
      if (kind === 'pendant') { body.kids.push(this.node(m('sph', sphere(12)), metal, [0, 1.47, 0.36], [0, 0, 0], [0.06, 0.07, 0.025])); body.kids.push(this.node(m('sph', sphere(10)), this.mat('#e8f4ff', { spec: 2.5, shin: 140, emis: [0.2, 0.22, 0.25] }), [0, 1.47, 0.385], [0, 0, 0], [0.03, 0.035, 0.01])); }
    }
    addTopExtras(body, L, c1, c2, gold) {
      const m = this.m;
      if (L.top === 'hoodie') { body.kids.push(this.node(m('hood', torus(0.22, 0.09, 24, 10)), this.mat(c1, { sheen: 0.15 }), [0, 1.78, -0.12], [0.9, 0, 0], [1, 1, 1.1])); for (const s of [-1, 1]) body.kids.push(this.node(m('cyl', cylinder(1, 1, 1, 6)), this.mat(c2), [s * 0.07, 1.42, 0.335], [0.15, 0, 0], [0.012, 0.28, 0.012])); }
      if (L.top === 'polo' || L.top === 'jacket') body.kids.push(this.node(m('collar', torus(0.17, 0.045, 24, 8, Math.PI * 1.6)), this.mat(L.top === 'jacket' ? shade(c1, 0.8) : c2, { spec: L.top === 'jacket' ? 0.7 : 0.1 }), [0, 1.78, 0.02], [0.25, -Math.PI * 0.7, 0], [1, 1.3, 1]));
      if (L.top === 'suit') for (const s of [-1, 1]) body.kids.push(this.node(m('box', box(1, 1, 1)), this.mat('#23262f', { spec: 0.4 }), [s * 0.13, 1.5, 0.315], [0.12, s * 0.35, s * -0.35], [0.07, 0.36, 0.02]));
      if (L.top === 'sweater') body.kids.push(this.node(m('hoop', torus(1, 0.05, 32, 8)), this.mat(c2), [0, 1.78, 0.01], [0.15, 0, 0], [0.15, 1, 0.14]));
    }
    // set the arms in "holding cards" pose; reach = 0..1 how far the right arm stretches to the middle of the table
    pose(P, reach, t, relax) {
      t = t || 0;
      const arms = P.parts.arms; if (!arms) return;
      if (relax) { for (const a of arms) { a.sh.rot = [-0.42 + Math.sin(t + a.s) * 0.02, 0, a.s * 0.04]; a.el.rot = [-1.05, -a.s * 0.45, 0]; } if (P.parts.fan) P.parts.fan.hidden = true; return; }
      for (const a of arms) {
        const r = a.s === 1 ? reach : 0;
        a.sh.rot = [-0.55 - r * 0.75, 0, a.s * (0.32 - r * 0.15)];
        a.el.rot = [-1.15 + r * 0.95, 0, 0];
        a.sh.rot[2] -= a.s * 0.12; // bring hands together
        a.el.rot[1] = -a.s * 0.35 * (1 - r);
      }
      if (P.parts.fan) P.parts.fan.hidden = false;
    }

    // ---------- things on the table ----------
    buildItem(kind) {
      const m = this.m, g = this.group(), k = g.kids, M = (c, o) => this.mat(c, o);
      const glass = M('#dfefff', { alpha: 0.35, spec: 2, shin: 120, blend: true });
      switch (kind) {
        case 'mug': k.push(this.node(m('mug', lathe([[0.16, 0], [0.17, 0.02], [0.17, 0.3], [0.15, 0.3], [0.15, 0.04], [0.0001, 0.04]], 24)), M('#f3efe9', { spec: 0.9, shin: 60 }))); k.push(this.node(m('mughandle', torus(0.08, 0.022, 16, 8, Math.PI)), M('#f3efe9', { spec: 0.9 }), [0.17, 0.16, 0], [Math.PI / 2, 0, -Math.PI / 2])); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M('#3b1f10', { spec: 1, shin: 80 }), [0, 0.25, 0], [0, 0, 0], [0.15, 0.01, 0.15])); break;
        case 'soda': k.push(this.node(m('can', lathe([[0.1, 0], [0.12, 0.03], [0.12, 0.32], [0.1, 0.36], [0.0001, 0.36]], 24)), M('#d1192e', { spec: 1.4, shin: 80 }))); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M('#c9ccd3', { spec: 1.5, shin: 90 }), [0, 0.33, 0], [0, 0, 0], [0.1, 0.03, 0.1])); break;
        case 'redcup': k.push(this.node(m('redcup', lathe([[0.12, 0], [0.17, 0.4], [0.18, 0.42], [0.165, 0.42], [0.11, 0.03], [0.0001, 0.03]], 24)), M('#d71e28', { spec: 0.9, shin: 50, twoSide: true }))); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M('#f1d9a8', { spec: 0.8 }), [0, 0.32, 0], [0, 0, 0], [0.15, 0.005, 0.15])); break;
        case 'water': k.push(this.node(m('bottle', lathe([[0.1, 0], [0.11, 0.05], [0.11, 0.42], [0.06, 0.52], [0.045, 0.56], [0.045, 0.6], [0.0001, 0.6]], 20)), glass)); k.push(this.node(m('cyl', cylinder(1, 1, 1, 16)), M('#2563eb'), [0, 0.58, 0], [0, 0, 0], [0.05, 0.05, 0.05])); k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M('#60a5fa', { spec: 0.5 }), [0, 0.2, 0], [0, 0, 0], [0.112, 0.1, 0.112])); break;
        case 'lemonade': k.push(this.node(m('glass', lathe([[0.12, 0], [0.13, 0.02], [0.15, 0.45], [0.14, 0.45], [0.12, 0.03], [0.0001, 0.03]], 24)), glass)); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M('#c9822b', { alpha: 0.85, blend: true, spec: 0.8 }), [0, 0.03, 0], [0, 0, 0], [0.125, 0.33, 0.125])); k.push(this.node(m('cyl', cylinder(1, 1, 1, 24)), M('#facc15', { spec: 0.4 }), [0.1, 0.42, 0], [0, 0, Math.PI / 2], [0.07, 0.01, 0.07])); break;
        case 'chips': k.push(this.node(m('bowl', lathe([[0.12, 0], [0.26, 0.12], [0.3, 0.16], [0.28, 0.16], [0.0001, 0.04]], 24)), M('#1f2937', { spec: 1, shin: 60, twoSide: true }))); for (let i = 0; i < 14; i++) k.push(this.node(m('sph', sphere(8)), M('#f2b84b', { spec: 0.6 }), [Math.cos(i * 2.4) * 0.16 * (i % 3 / 2 + 0.3), 0.15 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.16 * (i % 3 / 2 + 0.3)], [i, i * 0.7, 0], [0.07, 0.012, 0.06])); break;
        case 'wings': k.push(this.node(m('plate', lathe([[0.0001, 0], [0.3, 0.0], [0.36, 0.05], [0.34, 0.05], [0.0001, 0.02]], 32)), M('#ffffff', { spec: 0.8, twoSide: true }))); for (let i = 0; i < 6; i++) k.push(this.node(m('wing', capsule(0.045, 0.12, 10)), M('#b4501b', { spec: 0.9, shin: 40 }), [Math.cos(i) * 0.16, 0.06, Math.sin(i) * 0.16], [Math.PI / 2, i, 0])); break;
        case 'pizza': k.push(this.node(m('slice', cylinder(0.32, 0.32, 0.04, 3)), M('#f3b33d', { spec: 0.4 }), [0, 0.01, 0], [0, 0.3, 0], [1, 1, 0.6])); for (let i = 0; i < 4; i++) k.push(this.node(m('cyl', cylinder(1, 1, 1, 14)), M('#b91c1c'), [Math.cos(i * 1.7) * 0.08, 0.05, Math.sin(i * 1.7) * 0.06], [0, 0, 0], [0.04, 0.01, 0.04])); break;
        case 'trophy': k.push(this.node(m('trophy', lathe([[0.17, 0], [0.17, 0.08], [0.1, 0.1], [0.05, 0.14], [0.04, 0.3], [0.09, 0.36], [0.2, 0.55], [0.21, 0.6], [0.19, 0.6], [0.0001, 0.42]], 24)), M('#f2c14e', { spec: 1.6, shin: 90, emis: [0.06, 0.04, 0] }))); for (const s of [-1, 1]) k.push(this.node(m('tro_h', torus(0.08, 0.018, 16, 6, Math.PI)), M('#f2c14e', { spec: 1.6, shin: 90 }), [s * 0.2, 0.47, 0], [Math.PI / 2, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2])); break;
        case 'candle': k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M('#f8f1e3', { spec: 0.3, sheen: 0.4 }), [0, 0, 0], [0, 0, 0], [0.09, 0.35, 0.09])); k.push(this.node(m('sph', sphere(12)), M('#ffd27a', { unlit: true }), [0, 0.43, 0], [0, 0, 0], [0.035, 0.08, 0.035])); k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M('#7c5a3a'), [0, -0.01, 0], [0, 0, 0], [0.15, 0.03, 0.15])); break;
        case 'plant': k.push(this.node(m('pot', lathe([[0.12, 0], [0.17, 0.3], [0.18, 0.32], [0.0001, 0.3]], 20)), M('#b45a35', { spec: 0.2 }))); for (let i = 0; i < 9; i++) k.push(this.node(m('sph', sphere(10)), M(i % 2 ? '#2f8a4a' : '#3fa35c', { spec: 0.4 }), [Math.cos(i * 1.3) * 0.1, 0.42 + (i % 3) * 0.06, Math.sin(i * 1.3) * 0.1], [i, i * 0.5, 0.4], [0.06, 0.18, 0.03])); break;
        case 'phone': k.push(this.node(m('box', box(1, 1, 1)), M('#111317', { spec: 1.2, shin: 80 }), [0, 0.012, 0], [0, 0.4, 0], [0.18, 0.02, 0.36])); k.push(this.node(m('box', box(1, 1, 1)), M('#1e3a8a', { spec: 1.5, shin: 120, emis: [0.05, 0.1, 0.25] }), [0, 0.023, 0], [0, 0.4, 0], [0.16, 0.002, 0.33])); break;
        case 'money': for (let i = 0; i < 5; i++) k.push(this.node(m('box', box(1, 1, 1)), M(i % 2 ? '#6aa66e' : '#7cb982', { spec: 0.15 }), [0, 0.02 + i * 0.035, 0], [0, i * 0.15, 0], [0.36, 0.03, 0.17])); k.push(this.node(m('box', box(1, 1, 1)), M('#c08a2a'), [0, 0.1, 0], [0, 0.6, 0], [0.06, 0.16, 0.18])); break;
        case 'pokerchips': for (let s = 0; s < 3; s++) for (let i = 0; i < 5 + s; i++) k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M(['#c8102e', '#111', '#1d4ed8'][s], { spec: 0.8, shin: 40 }), [s * 0.17 - 0.17, i * 0.035, (s % 2) * 0.1], [0, 0, 0], [0.08, 0.03, 0.08])); break;
        case 'dice': for (let i = 0; i < 2; i++) { const d = this.group([i * 0.17 - 0.08, 0.06, 0], [0, i * 0.8 + 0.3, 0]); d.kids.push(this.node(m('box', box(1, 1, 1)), M('#f8f8f8', { spec: 1 }), [0, 0, 0], [0, 0, 0], [0.12, 0.12, 0.12])); for (let p = 0; p < (i ? 5 : 3); p++) d.kids.push(this.node(m('sph', sphere(8)), M('#111'), [((p % 3) - 1) * 0.035, 0.06, (Math.floor(p / 3) - 0.3) * 0.04], [0, 0, 0], [0.012, 0.006, 0.012])); k.push(d); } break;
        case 'headphones': k.push(this.node(m('hp', torus(0.17, 0.02, 24, 8, Math.PI)), M('#111', { spec: 0.8 }), [0, 0.04, 0], [Math.PI / 2, 0, 0])); for (const s of [-1, 1]) k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M('#111', { spec: 0.8 }), [s * 0.17, 0.05, 0], [0, 0, Math.PI / 2], [0.09, 0.06, 0.09])); break;
        case 'speaker': k.push(this.node(m('box', box(1, 1, 1)), M('#1f2328', { spec: 0.6 }), [0, 0.18, 0], [0, 0, 0], [0.26, 0.36, 0.2])); for (const y of [0.1, 0.27]) k.push(this.node(m('cyl', cylinder(1, 1, 1, 20)), M('#4b5563', { spec: 1 }), [0, y, 0.1], [Math.PI / 2, 0, 0], [0.08, 0.01, 0.08])); k.push(this.node(m('sph', sphere(8)), M('#22d3ee', { unlit: true }), [0.09, 0.33, 0.1], [0, 0, 0], [0.012, 0.012, 0.012])); break;
        case 'donuts': k.push(this.node(m('box', box(1, 1, 1)), M('#f5e6c8', { spec: 0.2 }), [0, 0.03, 0], [0, 0.2, 0], [0.5, 0.06, 0.34])); for (let i = 0; i < 3; i++) k.push(this.node(m('donut', torus(0.06, 0.035, 20, 10)), M(['#ec4899', '#7c3aed', '#8b5a2b'][i], { spec: 0.6 }), [i * 0.15 - 0.15, 0.09, (i % 2) * 0.05], [0, 0, 0])); break;
      }
      g.kids.unshift(this.blob(0.7, 0.7, 0.8));
      return g;
    }

    // ---------- cards lying on the table ----------
    tableCard(faceTex, backTex) {
      const g = this.group();
      // top face (shows the face texture), bottom (back texture): two quads
      g.kids.push(this.node(this.m('cardTop', { P: [-0.5, 0.006, -0.7, 0.5, 0.006, -0.7, 0.5, 0.006, 0.7, -0.5, 0.006, 0.7], N: [0,1,0,0,1,0,0,1,0,0,1,0], U: [0, 0, 1, 0, 1, 1, 0, 1], I: [0, 2, 1, 0, 3, 2] }), { color: [1, 1, 1], tex: faceTex, spec: 0.35, shin: 40, rim: 0 }));
      g.kids.push(this.node(this.m('cardBot', { P: [-0.5, 0, -0.7, 0.5, 0, -0.7, 0.5, 0, 0.7, -0.5, 0, 0.7], N: [0,-1,0,0,-1,0,0,-1,0,0,-1,0], U: [1, 0, 0, 0, 0, 1, 1, 1], I: [0, 1, 2, 0, 2, 3] }), { color: [1, 1, 1], tex: backTex, spec: 0.35, shin: 40, rim: 0 }));
      g.kids.push(this.node(this.m('plane1', plane(1, 1)), { color: [1, 1, 1], tex: this.blobTex, alpha: 0.55, unlit: true, blend: true }, [0.03, -0.004, 0.04], [0, 0, 0], [1.35, 1, 1.7]));
      return g;
    }
    fanCards(P, n, backTex) {
      const fan = P.parts.fan; fan.kids = [];
      const show = Math.min(n, 12);
      for (let i = 0; i < show; i++) {
        const a = (i - (show - 1) / 2) * 0.13;
        const c = this.node(this.m('cardTop', { P: [-0.5, 0.006, -0.7, 0.5, 0.006, -0.7, 0.5, 0.006, 0.7, -0.5, 0.006, 0.7], N: [0,1,0,0,1,0,0,1,0,0,1,0], U: [0, 0, 1, 0, 1, 1, 0, 1], I: [0, 2, 1, 0, 3, 2] }), { color: [1, 1, 1], tex: backTex, spec: 0.3, rim: 0, twoSide: true }, [Math.sin(a) * 0.2, i * 0.004, -Math.cos(a) * 0.2 + 0.2], [0, -a, 0], [0.26, 1, 0.26]);
        fan.kids.push(c);
      }
    }
  }
  root.WORLD = { World, CAT, NAMES, randomLook, DEFAULT_LOOK, hex };
})(window);
