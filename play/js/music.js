/* Music for the table: 200 songs made right in the app (beats, chords, bass and a melody, all generated from each
   song's own seed, so nothing is copyrighted), playing at random or picked by the player. Players can also play
   a song file they own from their phone. Songs 1–12 are free; the rest are bought with coins. */
(function (root) {
  const STYLES = ['Boom bap', 'Trap', 'Lo-fi', 'R&B', 'Jazz lounge', 'G-funk', 'Drill', 'Soul', 'Afrobeat', 'House', 'Go-go', 'Chill'];
  const W1 = ['Midnight', 'Smoke', 'Velvet', 'Corner', 'Gold', 'Neon', 'Back Porch', 'Spades', 'Boston', 'Liquor Store', 'Late Night', 'Summer', 'Cookout', 'Block', 'Uptown', 'Downtown', 'Kitty', 'Joker', 'Cognac', 'Purple', 'Big Body', 'Brownstone', 'Ice', 'Paper', 'Hazy', 'Southside', 'Eastside', 'Westside', 'Northside', 'Velour'];
  const W2 = ['Shuffle', 'Groove', 'Bounce', 'Ride', 'Dreams', 'Hustle', 'Vibes', 'Session', 'Blues', 'Run', 'Slide', 'Cruise', 'Glow', 'Fade', 'Talk', 'Steppers', 'Smoke Break', 'Last Hand', 'Renege', 'Table Talk'];
  const SONGS = [];
  for (let i = 0; i < 200; i++) { const st = STYLES[i % STYLES.length]; SONGS.push({ id: i, name: W1[(i * 7) % W1.length] + ' ' + W2[(i * 11 + Math.floor(i / 20)) % W2.length], style: st, price: i < 12 ? 0 : 1500 + (i % 5) * 500 }); }
  // per-style settings: tempo, swing, scale, drum feel
  const FEEL = { 'Boom bap': [88, .58, 'minor', 'bap'], 'Trap': [140, .5, 'minor', 'trap'], 'Lo-fi': [76, .6, 'dorian', 'lofi'], 'R&B': [72, .55, 'dorian', 'rnb'], 'Jazz lounge': [110, .64, 'dorian', 'jazz'], 'G-funk': [94, .56, 'mixo', 'funk'], 'Drill': [142, .5, 'minor', 'drill'], 'Soul': [84, .6, 'major', 'bap'], 'Afrobeat': [104, .52, 'dorian', 'afro'], 'House': [122, .5, 'minor', 'house'], 'Go-go': [100, .6, 'mixo', 'gogo'], 'Chill': [80, .55, 'major', 'lofi'] };
  // the car stereo: beats only (no words), 30 in each kind; the last 10 of each only go for Suspicious Bags
  const STEREO = [['Trap', 'Trap', 142, 'minor', 'trap'], ['Drill', 'Drill', 142, 'minor', 'drill'], ['Boom bap', 'Boom bap', 90, 'minor', 'bap'], ['G-funk', 'G-funk', 94, 'mixo', 'funk'], ['Bounce', 'New Orleans bounce', 100, 'minor', 'bounce'],
    ['Crunk', 'Crunk', 76, 'minor', 'crunk'], ['Screwed', 'Chopped & screwed', 62, 'minor', 'trap'], ['Jersey', 'Jersey club', 140, 'minor', 'jersey'], ['Phonk', 'Phonk', 130, 'minor', 'phonk'], ['Detroit', 'Detroit', 100, 'minor', 'detroit'],
    ['Bay', 'Bay slaps', 102, 'mixo', 'funk'], ['Memphis', 'Memphis', 70, 'minor', 'phonk'], ['Lo-fi', 'Lo-fi', 76, 'dorian', 'lofi'], ['Slow jams', 'R&B slow jams', 66, 'dorian', 'rnb'], ['Go-go', 'Go-go', 100, 'mixo', 'gogo']];
  STEREO.forEach(c => { FEEL['Stereo ' + c[0]] = [c[2], c[4] === 'bap' || c[4] === 'lofi' ? 0.58 : 0.5, c[3], c[4]]; });
  const SW1 = ['Trunk', 'Block', 'Midnight', 'Slab', 'Candy', 'Knock', 'Rattle', 'Big Body', 'Corner', 'Swang', 'Supreme', 'Boulevard', 'Hood', 'Late Night', 'Southside'], SW2 = ['Rattle', 'Knock', 'Ride', 'Bounce', 'Smoke', 'Creep', 'Cruise', 'Slide', 'Thump', 'Wave'];
  const STEREO_SONGS = {};
  STEREO.forEach((c, ci) => { STEREO_SONGS[c[0]] = []; for (let k = 0; k < 30; k++) { const id = SONGS.length, sg = { id, name: SW1[(k * 7 + ci) % 15] + ' ' + SW2[(k * 3 + ci) % 10] + (k >= 20 ? ' (top tier)' : ''), style: 'Stereo ' + c[0], cat: c[0], price: k < 20 ? 1500 + k * 150 : 0, stereo: 1 }; SONGS.push(sg); STEREO_SONGS[c[0]].push(sg); if (k >= 20 && root.BAGS) BAGS.add('song', String(id), BAGS.tier(k - 20 + (k >= 28 ? 30 : 0))); } });
  const SCALES = { minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], mixo: [0, 2, 4, 5, 7, 9, 10] };
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  let AC = null, master = null, timer = null, cur = null, stepAt = 0, step = 0, own = null, vol = 0.5, onChange = null;
  function ctx() { if (!AC) { AC = new (root.AudioContext || root.webkitAudioContext)(); master = AC.createGain(); master.gain.value = vol * 0.35; master.connect(AC.destination); } if (AC.state === 'suspended') AC.resume(); return AC; }
  function noise(t, len, gain, hp) { const b = AC.createBuffer(1, Math.ceil(AC.sampleRate * len), AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = AC.createGain(); g.gain.value = gain; s.connect(f); f.connect(g); g.connect(master); s.start(t); }
  function kick(t, g) { const o = AC.createOscillator(), a = AC.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.32); o.connect(a); a.connect(master); o.start(t); o.stop(t + 0.35); }
  function tone(t, f, len, g, type, cut) { const o = AC.createOscillator(), a = AC.createGain(), fl = AC.createBiquadFilter(); o.type = type || 'triangle'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.value = cut || 2200; a.gain.setValueAtTime(0.0001, t); a.gain.exponentialRampToValueAtTime(g, t + 0.015); a.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(fl); fl.connect(a); a.connect(master); o.start(t); o.stop(t + len + 0.05); }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function plan(song) {
    const r = rng(song.id * 9973 + 17), F = FEEL[song.style], sc = SCALES[F[2]], root = 45 + Math.floor(r() * 10);
    const progs = [[0, 5, 3, 4], [0, 3, 4, 3], [0, 6, 5, 4], [1, 4, 0, 0], [0, 4, 5, 3], [5, 3, 0, 4], [0, 2, 3, 4], [3, 4, 0, 5]];
    const prog = progs[Math.floor(r() * progs.length)];
    const chord = d => [0, 2, 4, 6].map(k => { const i = d + k; return root + 12 + sc[i % 7] + 12 * Math.floor(i / 7); });
    const motif = Array.from({ length: 16 }, () => r() < 0.55 ? Math.floor(r() * 7) : -1);
    const FIX = { bounce: [0, 3, 6, 8, 10, 11, 14], crunk: [0, 6, 7, 8, 14], jersey: [0, 3, 6, 8, 10, 12, 13, 14], phonk: [0, 3, 8, 10], detroit: [0, 2, 6, 8, 10] }[F[3]];
    const kickPat = Array.from({ length: 16 }, (_, i) => FIX ? FIX.includes(i) : i === 0 || (F[3] === 'house' ? i % 4 === 0 : r() < (i % 4 === 0 ? 0.5 : 0.14)));
    const snarePat = Array.from({ length: 16 }, (_, i) => F[3] === 'drill' ? i === 6 || i === 14 : F[3] === 'afro' ? i === 4 || i === 10 || i === 14 : F[3] === 'bounce' || F[3] === 'jersey' ? i === 4 || i === 12 || i === 15 : F[3] === 'crunk' ? i === 4 || i === 12 || i === 13 : i === 4 || i === 12);
    return { F, sc, root, prog, chord, motif, kickPat, snarePat, bpm: F[0] + Math.floor(r() * 9) - 4, r };
  }
  function tick() {
    if (!cur || !AC) return; const P = cur.p, spb = 60 / P.bpm / 4;
    while (stepAt < AC.currentTime + 0.25) {
      const i = step % 16, bar = Math.floor(step / 16), sw = i % 2 ? (P.F[1] - 0.5) * spb * 2 : 0, t = stepAt + sw, deg = P.prog[bar % 4];
      if (P.kickPat[i]) kick(t, 0.9);
      if (P.snarePat[i]) { noise(t, 0.18, 0.5, 1200); tone(t, 190, 0.08, 0.25, 'triangle'); }
      const hat = P.F[3] === 'phonk' ? i % 4 === 2 : P.F[3] === 'trap' || P.F[3] === 'drill' || P.F[3] === 'detroit' || P.F[3] === 'memphis' ? (i % 2 === 0 || (bar % 2 && i > 11)) : i % 2 === 0; if (hat) noise(t, P.F[3] === 'trap' ? 0.03 : 0.05, 0.18, 7000);
      if (i === 0 || (P.F[3] === 'jazz' && i === 8)) P.chord(deg).forEach((m, k) => tone(t + k * 0.012, hz(m), spb * (P.F[3] === 'house' ? 3 : 14), 0.07, P.F[3] === 'rnb' || P.F[3] === 'lofi' ? 'sine' : 'triangle', 1800));
      if (i % 4 === 0 || (P.F[3] === 'funk' && i % 4 === 3)) tone(t, hz(P.root + P.sc[deg % 7] - (/trap|drill|crunk|phonk/.test(P.F[3]) ? 12 : 0)), spb * (/trap|crunk/.test(P.F[3]) ? 6 : 3), /crunk|phonk|bounce/.test(P.F[3]) ? 0.4 : 0.32, P.F[3] === 'funk' ? 'sawtooth' : 'sine', 700);
      if (P.F[3] === 'phonk' && (i === 0 || i === 6 || i === 10)) tone(t, hz(P.root + 36 + P.sc[(deg + 4) % 7]), spb * 0.8, 0.07, 'square', 4000); // the cowbell
      if (bar % 4 >= 2 && P.motif[i] >= 0) { const d = deg + P.motif[i]; tone(t, hz(P.root + 24 + P.sc[d % 7] + 12 * Math.floor(d / 7)), spb * 1.6, 0.09, P.F[3] === 'funk' ? 'square' : 'triangle', 3000); }
      stepAt += spb; step++;
      if (step >= 16 * 32) { next(); return; } // about a minute and a half to three minutes per song
    }
  }
  function playSong(song, atSec) { stopOwn(); ctx(); cur = { song, p: plan(song) }; const spb0 = 60 / cur.p.bpm / 4; step = atSec > 0 ? Math.min(16 * 31, Math.floor(atSec / spb0)) : 0; stepAt = AC.currentTime + 0.1; clearInterval(timer); timer = setInterval(tick, 100); onChange && onChange(); }
  function stop() { clearInterval(timer); timer = null; cur = null; stopOwn(); onChange && onChange(); }
  let pool = () => SONGS.slice(0, 12);
  function next() { const L = pool(); if (!L.length) return stop(); playSong(L[Math.floor(Math.random() * L.length)]); }
  function stopOwn() { if (own) { own.pause(); own = null; } }
  function playOwn(file, atSec) { stop(); const a = new Audio(file instanceof Blob ? URL.createObjectURL(file) : file); if (atSec > 0) a.currentTime = atSec; a.volume = vol; a.onended = () => { own = null; onChange && onChange(); }; a.play().catch(() => {}); own = a; own.title = file.name; onChange && onChange(); }
  function setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (master) master.gain.value = vol * 0.35; if (own) own.volume = vol; }
  function castStream() { try { ctx(); const d = AC.createMediaStreamDestination(); master.connect(d); return d.stream; } catch (e) { return null; } } // the music, for the TV
  root.MUSIC = { castStream, SONGS, STYLES, STEREO, STEREO_SONGS, playSong, stop, next, playOwn, setVolume, get playing() { return cur ? cur.song : own ? { name: own.title || 'Your song', style: 'Your music' } : null; }, setPool(f) { pool = f; }, onChange(f) { onChange = f; } };
})(window);
