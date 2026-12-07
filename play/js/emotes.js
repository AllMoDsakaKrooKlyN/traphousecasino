/* 100 grown-folks emotes. Tap 😈 in a game, pick one, and your character does it at the table:
   twerk, shimmy, wine, roll a blunt, rip the bong, take a shot, talk trash and the rest. Everyone online sees it. */
(function (root) {
  // [id, emoji, label, move]
  const L = [
    // smoke session
    ['roll', '🌀', 'Roll a blunt', 'roll'], ['rolljoint', '🌀', 'Roll a joint', 'rolljoint'], ['bongrip', '💨', 'Rip the bong', 'bong'], ['bighit', '😮‍💨', 'Big hit', 'bighit'],
    ['puffpass', '🔁', 'Puff puff pass', 'smoke'], ['homejoint', '🌿', 'Hit the joint', 'smoke'], ['smokering', '⭕', 'Blow smoke rings', 'rings'], ['cough', '🤧', 'Coughing fit', 'cough'], ['faded', '😵‍💫', 'Faded', 'woozy'],
    ['highaf', '🥴', 'High as hell', 'woozy'], ['munchies', '🍔', 'Got the munchies', 'eat'], ['lightup', '🔥', 'Light it up', 'light'], ['cigar', '🚬', 'Puff the cigar', 'smoke'],
    ['hookah', '💨', 'Hookah hit', 'bighit'], ['greeneyes', '👀', 'Eyes low', 'sleepy'], ['couchlock', '🛋️', 'Couch locked', 'leanback'], ['420', '🍁', '4:20', 'armsup'],
    // drinking
    ['shot', '🥃', 'Take a shot', 'shot'], ['chug', '🍺', 'Chug it', 'chug'], ['cheers', '🥂', 'Cheers!', 'cheers'], ['popbottle', '🍾', 'Pop a bottle', 'popbottle'],
    ['sip', '🍷', 'Sip wine', 'sip'], ['pourout', '🫗', 'Pour one out', 'pourout'], ['tipsy', '🥴', 'Tipsy', 'woozy'], ['drunk', '🍻', 'Drunk', 'woozy'],
    ['hiccup', '😮', 'Hiccup', 'hiccup'], ['refill', '🔁', 'Refill me', 'point'], ['nightcap', '🍸', 'Nightcap', 'sip'], ['bottoms', '🍶', 'Bottoms up', 'chug'],
    // dancing & body
    ['twerk', '🍑', 'Twerk', 'twerk'], ['shimmy', '💃', 'Shake the chest', 'shimmy'], ['wine', '🌀', 'Wine it up', 'wine'], ['bodyroll', '🐍', 'Body roll', 'wine'],
    ['grind', '🔥', 'Grind', 'grind'], ['bounce', '🍑', 'Bounce it', 'bounce'], ['lapdance', '🪑', 'Chair dance', 'grind'], ['shoulders', '🕺', 'Shoulder lean', 'shoulders'],
    ['raise', '🙌', 'Raise the roof', 'armsup'], ['twostep', '🕺', 'Two-step', 'sway'], ['milly', '🙆', 'Milly rock', 'milly'], ['dougie', '😎', 'Dougie', 'sway'],
    ['nae', '👋', 'Nae nae', 'wave'], ['hiphop', '🎧', 'Head bob', 'bob'], ['hips', '💃', 'Hips don’t lie', 'wine'], ['flex', '💪', 'Flex', 'flex'],
    ['sexy', '😏', 'Sexy pose', 'pose'], ['hairflip', '💁', 'Hair flip', 'hairflip'], ['blowkiss', '😘', 'Blow a kiss', 'kiss'], ['wink', '😉', 'Wink', 'wink'],
    ['lickslips', '👅', 'Lick the lips', 'wink'], ['bite', '😈', 'Bite the lip', 'wink'], ['thirsty', '🥵', 'Thirsty', 'fan'], ['hot', '🔥', 'It’s hot in here', 'fan'],
    // trash talk & card table
    ['boston', '💯', 'BOSTON!', 'armsup'], ['run', '🏃', 'Run it!', 'slam'], ['renege', '🚨', 'RENEGE!', 'point'], ['slap', '👋', 'Slap the table', 'slam'],
    ['spades', '♠️', 'Spades, baby', 'slam'], ['setem', '⬇️', 'Set ’em!', 'point'], ['books', '📚', 'Count the books', 'count'], ['scared', '😱', 'Scared money', 'shake'],
    ['clown', '🤡', 'Clown move', 'point'], ['trash', '🗑️', 'Trash hand', 'facepalm'], ['cap', '🧢', 'Cap!', 'headshake'], ['sideeye', '👀', 'Side eye', 'sideeye'],
    ['middle', '🖕', 'Flip ’em off', 'middle'], ['boot', '🥾', 'Get the boot', 'point'], ['mic', '🎤', 'Mic drop', 'micdrop'], ['crown', '👑', 'Crown me', 'flex'],
    ['money', '💸', 'Make it rain', 'rain'], ['broke', '🪫', 'Broke', 'shrug'], ['pay', '💵', 'Pay up', 'beckon'], ['hurry', '⏳', 'Play already', 'tap'],
    ['sleepy', '😴', 'Wake me up', 'sleepy'], ['bored', '🥱', 'Boring', 'leanback'], ['think', '🤔', 'Thinking', 'think'], ['bet', '🤝', 'Bet', 'nod'],
    ['facepalm', '🤦', 'Facepalm', 'facepalm'], ['laugh', '😂', 'Dying laughing', 'laugh'], ['cry', '😭', 'Crying', 'cry'], ['mad', '😤', 'Mad', 'slam'],
    ['shrug', '🤷', 'Whatever', 'shrug'], ['clap', '👏', 'Clap back', 'clap'], ['nod', '👍', 'Respect', 'nod'], ['no', '🙅', 'Hell no', 'headshake'],
    ['shush', '🤫', 'Shh…', 'shush'], ['callme', '🤙', 'Call me', 'call'], ['bye', '👋', 'Bye Felicia', 'wave'], ['comehere', '👉', 'Come here', 'beckon'],
    ['sus', '🤨', 'Sus', 'sideeye'], ['salty', '🧂', 'Salty', 'headshake'], ['gg', '🏆', 'GG', 'armsup'], ['grown', '🔞', 'Grown folks only', 'pose'],
    ['chill', '😎', 'Chillin’', 'leanback'], ['vibes', '🎶', 'Vibin’', 'sway'], ['lit', '🔥', 'It’s lit', 'armsup'], ['periodt', '💅', 'Periodt', 'nails'],
    ['bless', '🙏', 'Blessed', 'pray'], ['devil', '😈', 'Up to no good', 'rub'], ['pervy', '😏', 'Freaky', 'wink'], ['stretch', '🙆', 'Stretch', 'armsup']
  ];
  const EMOTES = L.map(([id, emoji, label, move]) => ({ id, emoji, label, move }));
  const byId = id => EMOTES.find(e => e.id === id);
  const active = [null, null, null, null];

  // the moves: each sets the body, spine and arms for time u (0..1) of the emote; s = seconds since it started
  const W = Math.sin, PI = Math.PI;
  const MOVES = {
    // bent over the table with both hands planted flat on it; only the hips/butt pop up and down (the upper body counters it so the hands never leave the table)
    // a real twerk: up out of the chair into a low squat, feet wide and toes out, flat back leaned forward, hands on the knees; the booty pops up and drops on the beat (arch the back, then let it go) while the knees bounce
    twerk(P, u, s, l, E) { const L = P.parts.legs; if (L && !E.legs0) { E.legs0 = L.map(g => [g[0] && g[0].rot && g[0].rot.slice(), g[1] && g[1].rot && g[1].rot.slice()]); E.pos0 = (P.pos || [0, 0, 0]).slice(); E.rot0 = (P.rot || [0, 0, 0]).slice(); } P.__legE = E;
      { const up = Math.min(1, s * 3), F = P.parts.feet || []; // stand up out of the seat, turn around, and keep both feet planted on the floor
        if (E.g0 == null && F[0] && F[0].world) E.g0 = Math.min(...F.map(f => f.world ? f.world[13] : 1e9)); E.dy = E.dy || 0;
        if (E.g0 != null && s > 0.05 && F[0] && F[0].world) { const fy = Math.min(...F.map(f => f.world ? f.world[13] : 1e9)); E.dy -= (fy - E.g0) * 0.5 / ((P.parent && P.parent.scl && P.parent.scl[1]) || 1); }
        P.pos = [E.pos0[0], E.pos0[1] + E.dy, E.pos0[2]]; P.rot = [E.rot0[0], E.rot0[1] + Math.PI * up, E.rot0[2]]; }
      const k = W(s * 15), pop = (k > 0 ? k : k * 0.35) * 0.42, b = Math.abs(W(s * 7.5)) * 0.06, sq = Math.min(1, s * 3);
      if (L) L.forEach((g, i) => { const sd = i ? -1 : 1; if (g[0]) g[0].rot = [-1.45 - sq * (0.3 + b) + pop, sd * 0.12 * sq, sd * 0.38 * sq]; if (g[1]) g[1].rot = [1.45 - sq * (0.67 - b * 1.6), 0, 0]; });
      lean(P, 0.62 * sq); bone(P, 'hips', [-pop, 0, 0]); bone(P, 'spine', [0.18 + pop * 0.55, 0, 0]); bone(P, 'chest', [0.08, 0, 0]); P.parts.head.rot = [-0.55, 0, 0]; arms(P, [-0.55, 0, 0.32], [-0.35, 0, 0]); },
    shimmy(P, u, s) { bone(P, 'upperChest', [-0.12, W(s * 22) * 0.32, 0]); bone(P, 'chest', [0, W(s * 22) * 0.18, 0]); arms(P, [-0.9, 0, 0.5], [-1.2, 0, 0]); },
    wine(P, u, s) { const a = s * 6; P.parts.body.rot = [W(a) * 0.14, 0, Math.cos(a) * 0.16]; bone(P, 'spine', [-W(a) * 0.12, 0, -Math.cos(a) * 0.2]); arms(P, [-2.7, 0, 0.35], [-0.5, 0, 0]); },
    grind(P, u, s) { const a = s * 7; P.parts.body.pos[2] += W(a) * 0.08; P.parts.body.rot = [W(a) * 0.18, 0, 0]; bone(P, 'spine', [-W(a) * 0.2, 0, 0]); arms(P, [-2.9, 0, 0.3], [-0.3, 0, 0]); },
    bounce(P, u, s) { P.parts.body.pos[1] += Math.abs(W(s * 11)) * 0.18; bone(P, 'chest', [W(s * 11) * 0.08, 0, 0]); arms(P, [-1.0, 0, 0.6], [-1.3, 0, 0]); },
    shoulders(P, u, s) { bone(P, 'leftShoulder', [0, 0, W(s * 9) * 0.25]); bone(P, 'rightShoulder', [0, 0, -W(s * 9 + PI) * 0.25]); P.parts.body.rot = [0, 0, W(s * 4.5) * 0.1]; },
    sway(P, u, s) { P.parts.body.rot = [0, W(s * 4) * 0.12, W(s * 4) * 0.12]; arms(P, [-1.0 + W(s * 8) * 0.3, 0, 0.3], [-1.4, 0, 0]); },
    milly(P, u, s) { P.parts.body.rot = [0, W(s * 5) * 0.2, 0]; armsLR(P, [-1.6 + W(s * 5) * 0.8, 0, 0.6], [-1.2, 0, 0], [-1.6 - W(s * 5) * 0.8, 0, 0.6], [-1.2, 0, 0]); },
    bob(P, u, s) { P.parts.head.rot = [W(s * 9) * 0.25, 0, 0]; bone(P, 'chest', [W(s * 9) * 0.06, 0, 0]); },
    armsup(P, u, s) { arms(P, [-2.9 + W(s * 10) * 0.15, 0, 0.25], [-0.25, 0, 0]); P.parts.body.pos[1] += Math.abs(W(s * 10)) * 0.06; },
    flex(P, u, s) { arms(P, [-1.6, 0, 1.3], [-1.9 - W(s * 8) * 0.2, 0, 0]); bone(P, 'chest', [-0.12, 0, 0]); },
    pose(P, u, s) { lean(P, -0.15); armsLR(P, [-2.6, 0, 0.6], [-1.9, 0, 0], [-0.3, 0, 0.5], [-0.4, 0, 0]); P.parts.body.rot = [0, 0, 0.12]; },
    hairflip(P, u, s) { const k = W(Math.min(1, u * 2.5) * PI); P.parts.head.rot = [-0.3 * k, 0, 0.5 * k]; armsLR(P, [-2.6, 0, 0.5], [-1.6, 0, 0], null, null); },
    kiss(P, u, s) { const k = u < 0.5 ? 1 : W(u * PI); armsLR(P, [-1.2 - 0.8 * k, 0, -0.3], [-2.3 + u * 1.5, 0, 0], null, null); },
    wink(P, u, s) { P.parts.head.rot = [0, 0, 0.18]; if (P.setBlink) P.setBlink(W(s * 6) > 0.2); },
    fan(P, u, s) { armsLR(P, [-1.3, 0, -0.2], [-2.0 + W(s * 18) * 0.4, 0, 0], null, null); P.parts.head.rot = [-0.2, 0, 0]; },
    slam(P, u, s) { const k = Math.abs(W(s * 9)); lean(P, 0.2); arms(P, [-1.6 + k * 0.6, 0, 0.1], [-0.4, 0, 0]); },
    point(P, u, s) { armsLR(P, [-1.6, 0, -0.1], [-0.15, 0, 0], null, null); lean(P, 0.1); },
    count(P, u, s) { armsLR(P, [-1.2, 0, -0.1], [-1.2 + W(s * 8) * 0.3, 0, 0], null, null); P.parts.head.rot = [0.3, 0, 0]; },
    shake(P, u, s) { P.parts.body.rot = [0, 0, W(s * 40) * 0.05]; arms(P, [-1.4, 0, 0.6], [-1.8, 0, 0]); },
    facepalm(P, u, s) { armsLR(P, [-1.5, 0, -0.5], [-2.3, 0, 0], null, null); P.parts.head.rot = [0.35, 0, 0]; lean(P, 0.15); },
    headshake(P, u, s) { P.parts.head.rot = [0, W(s * 14) * 0.4, 0]; },
    nod(P, u, s) { P.parts.head.rot = [W(s * 8) * 0.3, 0, 0]; },
    sideeye(P, u, s) { P.parts.head.rot = [-0.1, 0.45, 0.08]; lean(P, -0.1); },
    middle(P, u, s) { armsLR(P, [-2.1, 0, -0.2], [-0.8, 0, 0], null, null); P.parts.body.pos[1] += Math.abs(W(s * 6)) * 0.03; },
    micdrop(P, u, s) { armsLR(P, u < 0.6 ? [-1.8, 0, -0.2] : [-0.6, 0, 0.1], [-0.3, 0, 0], null, null); P.parts.head.rot = [-0.2, 0, 0]; },
    rain(P, u, s) { armsLR(P, [-2.0, 0, -0.3], [-0.8 + W(s * 14) * 0.3, 0, 0], null, null); },
    shrug(P, u, s) { const k = W(Math.min(1, u * 3) * PI / 2); bone(P, 'leftShoulder', [0, 0, 0.3 * k]); bone(P, 'rightShoulder', [0, 0, -0.3 * k]); arms(P, [-0.7, 0, 0.7 * k], [-1.6, 0, 0]); P.parts.head.rot = [0, 0, 0.15]; },
    beckon(P, u, s) { armsLR(P, [-1.4, 0, -0.1], [-1.0 + W(s * 10) * 0.6, 0, 0], null, null); },
    tap(P, u, s) { armsLR(P, [-1.3, 0, 0.1], [-0.5 + Math.abs(W(s * 14)) * 0.2, 0, 0], null, null); P.parts.head.rot = [0.2, 0, 0.1]; },
    sleepy(P, u, s) { P.parts.head.rot = [0.45 + W(s * 2) * 0.05, 0, 0.1]; lean(P, 0.15); if (P.setBlink) P.setBlink(true); },
    leanback(P, u, s) { lean(P, -0.35); arms(P, [-0.2, 0, 0.6], [-0.8, 0, 0]); P.parts.head.rot = [-0.15, 0, 0]; },
    think(P, u, s) { armsLR(P, [-1.2, 0, -0.4], [-2.3, 0, 0], null, null); P.parts.head.rot = [0.05, 0.15, 0.15]; },
    laugh(P, u, s) { lean(P, -0.3 + Math.abs(W(s * 12)) * 0.1); arms(P, [-0.9, 0, 0.4], [-1.6, 0, 0]); P.parts.head.rot = [-0.3, 0, 0]; },
    cry(P, u, s) { arms(P, [-1.4, 0, -0.45], [-2.3, 0, 0]); P.parts.head.rot = [0.35, 0, 0]; P.parts.body.rot = [0, 0, W(s * 20) * 0.03]; },
    clap(P, u, s) { arms(P, [-1.4, 0, -0.35 + Math.abs(W(s * 14)) * 0.3], [-1.3, 0, 0]); },
    shush(P, u, s) { armsLR(P, [-1.3, 0, -0.45], [-2.4, 0, 0], null, null); },
    call(P, u, s) { armsLR(P, [-1.1, 0, -0.2], [-2.5, 0, 0], null, null); P.parts.head.rot = [0, 0, 0.25]; },
    wave(P, u, s) { armsLR(P, [-2.6, 0, 0.3], [-0.6 + W(s * 12) * 0.5, 0, 0], null, null); },
    nails(P, u, s) { armsLR(P, [-1.0, 0, -0.4], [-1.9, 0, 0], null, null); P.parts.head.rot = [0.25, 0, 0]; },
    pray(P, u, s) { arms(P, [-1.3, 0, -0.45], [-1.9, 0, 0]); P.parts.head.rot = [0.25, 0, 0]; },
    rub(P, u, s) { arms(P, [-1.2, 0, -0.35 + W(s * 16) * 0.06], [-1.4, 0, 0]); lean(P, 0.15); },
    // smoking & drinking: hand up to the mouth, then smoke or a drink
    smoke(P, u, s, l, E) { toMouth(P, u < 0.55 ? 1 : 0); if (!E.done && u > 0.55) { E.done = 1; PARTY.exhale(l, false); } },
    bighit(P, u, s, l, E) { toMouth(P, u < 0.55 ? 1 : 0); lean(P, u < 0.55 ? -0.1 : 0.1); bone(P, 'chest', [u < 0.55 ? -0.15 * u * 2 : 0, 0, 0]); if (!E.done && u > 0.55) { E.done = 1; PARTY.exhale(l, true); setTimeout(() => PARTY.exhale(l, true), 450); } },
    bong(P, u, s, l, E) { lean(P, u < 0.5 ? 0.35 : -0.25); arms(P, u < 0.5 ? [-1.3, 0, -0.25] : [-0.8, 0, 0.3], [-1.2, 0, 0]); if (u > 0.5) { P.parts.body.rot = [0, 0, W(s * 30) * 0.04 * (1 - u)]; } if (!E.done && u > 0.5) { E.done = 1; PARTY.exhale(l, true); setTimeout(() => PARTY.exhale(l, true), 300); setTimeout(() => PARTY.exhale(l, true), 700); } },
    cough(P, u, s, l, E) { lean(P, 0.2 + Math.abs(W(s * 14)) * 0.15); arms(P, [-1.3, 0, -0.4], [-2.2, 0, 0]); if (!E.done) { E.done = 1; PARTY.exhale(l, false); setTimeout(() => PARTY.exhale(l, false), 600); } },
    rings(P, u, s, l, E) { P.parts.head.rot = [-0.25, 0, 0]; if (!E.n || s > E.n * 0.6) { E.n = (E.n || 0) + 1; PARTY.exhale(l, false); } },
    woozy(P, u, s) { const a = s * 2.4; P.parts.body.rot = [W(a) * 0.06, 0, Math.cos(a) * 0.16]; P.parts.head.rot = [0.1, W(a * 1.3) * 0.25, Math.cos(a) * 0.2]; },
    eat(P, u, s) { toMouth(P, Math.abs(W(s * 6)) > 0.4 ? 1 : 0.6); },
    light(P, u, s, l, E) { arms(P, [-1.3, 0, -0.4], [-2.1, 0, 0]); if (!E.done && u > 0.4) { E.done = 1; PARTY.exhale(l, false); } },
    roll(P, u, s, l, E) { arms(P, [-1.1, 0, -0.4], [-1.1 + W(s * 10) * 0.15, 0, 0]); P.parts.head.rot = [0.4, 0, 0]; if (!E.done && u > 0.92) { E.done = 1; PARTY.spawn('blunt', l); } },
    rolljoint(P, u, s, l, E) { arms(P, [-1.1, 0, -0.4], [-1.1 + W(s * 10) * 0.15, 0, 0]); P.parts.head.rot = [0.4, 0, 0]; if (!E.done && u > 0.92) { E.done = 1; PARTY.spawn('joint', l); } },
    shot(P, u, s) { toMouth(P, u > 0.2 && u < 0.7 ? 1 : 0); P.parts.head.rot = [u > 0.3 && u < 0.7 ? -0.55 : 0, 0, 0]; },
    chug(P, u, s) { toMouth(P, u < 0.85 ? 1 : 0); P.parts.head.rot = [u < 0.85 ? -0.5 : 0, 0, 0]; lean(P, u < 0.85 ? -0.2 : 0); },
    sip(P, u, s) { toMouth(P, u > 0.2 && u < 0.6 ? 1 : 0.4); P.parts.head.rot = [-0.12, 0, 0]; },
    cheers(P, u, s) { armsLR(P, [-2.4, 0, -0.3], [-0.6, 0, 0], null, null); },
    pourout(P, u, s) { armsLR(P, [-1.5, 0, 0.4], [-0.5, 0.8 * Math.min(1, u * 2), 0], null, null); P.parts.head.rot = [0.3, 0, 0]; },
    hiccup(P, u, s) { P.parts.body.pos[1] += (W(s * 5) > 0.95 ? 0.08 : 0); P.parts.head.rot = [0, 0, 0.1]; }
  };
  function lean(P, a) { const r = P.parts.body.rot || [0, 0, 0]; P.parts.body.rot = [r[0] + a, r[1], r[2]]; }
  function bone(P, n, r) { const b = P.parts.bones && P.parts.bones[n]; if (b) { b.rot = r; b.__emo = 1; } }
  function arms(P, sh, el) { for (const a of P.parts.arms || []) { a.sh.rot = [sh[0], sh[1] * a.s, sh[2] * a.s]; a.el.rot = [el[0], el[1] * a.s, el[2]]; } }
  function armsLR(P, sh1, el1, sh2, el2) { for (const a of P.parts.arms || []) { const [sh, el] = a.s === -1 ? [sh1, el1] : [sh2, el2]; if (!sh) continue; a.sh.rot = [sh[0], sh[1], sh[2] * a.s]; a.el.rot = [el[0], el[1] * a.s, el[2]]; } }
  function toMouth(P, k) { const T = [-0.4, -0.6, 0, -0.6, -1.3, -0.95, 0.6]; armsLR(P, [T[0] + T[1] * k, T[6] * k, T[2] + T[3] * k], [T[4] + T[5] * k, 0, 0], null, null); }


  // ---------- things in the hand: a blunt, a bottle, a glass, a bong, cash, a phone... built small and held in the right hand ----------
  const PROP_BY_MOVE = { smoke: 'blunt', bighit: 'blunt', rings: 'blunt', light: 'blunt', roll: 'blunt', rolljoint: 'joint', bong: 'bong', shot: 'shot', chug: 'beer', sip: 'wine', cheers: 'rocks', pourout: 'forty', popbottle: 'champagne', spray: 'champagne', eat: 'food', rain: 'cash', countmoney: 'cash', call: 'phone', micdrop: 'mic', throwit: 'ball', sniff: 'bill' };
  const PROP_WORDS = [[/break down|smell this pack|top shelf|pack the bowl/i, 'bud'], [/cigar/i, 'cigar'], [/\bcig|chain smoke/i, 'cig'], [/joint|cone|paper/i, 'joint'], [/vape|hookah/i, 'vape'], [/dab hit|bong/i, 'bong'], [/lean|double cup|red cup|jungle juice|cup/i, 'cup'], [/wine|nightcap/i, 'wine'], [/martini|margarita|cocktail|sunrise|fruity/i, 'cocktail'], [/rocks|neat/i, 'rocks'], [/forty|40/i, 'forty'], [/beer|cold one/i, 'beer'], [/champagne|bottle/i, 'champagne'], [/henny|patr|jack|shot|tequila|moonshine/i, 'shot'], [/water/i, 'water'], [/edible|brownie|chocolate/i, 'brownie'], [/banana|strawberry|snack|munchies|shroom/i, 'food'], [/money|cash|stack|pay me|pack came/i, 'cash'], [/phone|dial|text|dms/i, 'phone']];
  const NO_PROP = { 'Pass it left': 0 };
  function propFor(e) { if (e.prop !== undefined) return e.prop; const base = PROP_BY_MOVE[e.move]; if (!base || e.label in NO_PROP) return null; for (const [re, k] of PROP_WORDS) if (re.test(e.label)) return k; return base; }
  function buildProp(W3, kind) {
    const { cylinder, sphere, box, lathe } = root.G3, m = W3.m, M = (c, o) => W3.mat(c, o), n = (...a) => W3.node(...a), g = W3.group(), k = g.kids;
    const glass = M('#e6f3ff', { alpha: 0.35, spec: 2, shin: 140, blend: true }), ember = M('#ff6a1a', { unlit: true, emis: [0.7, 0.25, 0] });
    const stick = (len, r, col, tipCol) => { k.push(n(m('cyl', cylinder(1, 1, 1, 12)), col, [0, -len / 2, 0], [0, 0, 0], [r, len, r])); k.push(n(m('sph', sphere(10)), ember, [0, len / 2, 0], [0, 0, 0], [r, r * 0.7, r])); if (tipCol) k.push(n(m('cyl', cylinder(1, 1, 1, 12)), tipCol, [0, -len / 2, 0], [0, 0, 0], [r * 1.03, 0.04, r * 1.03])); g.isStick = 1; };
    const bottle = (col, h, lab) => { k.push(n(m('btl' + h, lathe([[0.0001, 0], [0.065, 0], [0.068, h * 0.62], [0.03, h * 0.82], [0.024, h], [0.0001, h]], 18)), M(col, { alpha: 0.9, blend: true, spec: 2, shin: 120 }), [0, -h * 0.35, 0])); if (lab) k.push(n(m('cyl', cylinder(1, 1, 1, 18)), M(lab, { spec: 0.4 }), [0, -h * 0.25, 0], [0, 0, 0], [0.07, h * 0.22, 0.07])); };
    const budQ = sid => { if (!root.WEED || !root.WEED.budTex) return; const t = root.WEED.budTex(W3, sid), mt = W3.mat([1, 1, 1], { tex: t, cut: 0.4, twoSide: true, spec: 0.3 }); for (const ry of [0, Math.PI / 2]) k.push(n(m('box', box(1, 1, 1)), mt, [0, 0, 0], [0, ry, 0], [0.16, 0.16, 0.002])); };
    if (kind === 'bud') { budQ(buildProp.sid); return g; }
    switch (kind) {
      case 'blunt': stick(0.3, 0.028, M('#5a3a1e', { spec: 0.5 })); break;
      case 'joint': stick(0.26, 0.02, M('#f4f1ea', { spec: 0.1 })); break;
      case 'cig': stick(0.22, 0.016, M('#f6f6f6', { spec: 0.2 }), M('#d98a3a', { spec: 0.2 })); break;
      case 'cigar': stick(0.34, 0.036, M('#6b3d1f', { spec: 0.4 }), M('#c9a227', { spec: 1.4 })); break;
      case 'vape': k.push(n(m('box', box(1, 1, 1)), M('#2b2f3a', { spec: 1.6, shin: 90 }), [0, 0, 0], [0, 0, 0], [0.06, 0.2, 0.035])); k.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#7a5cff', { spec: 1.2 }), [0, 0.12, 0], [0, 0, 0], [0.018, 0.05, 0.018])); break;
      case 'bong': k.push(n(m('pbong', lathe([[0.0001, 0], [0.11, 0], [0.12, 0.03], [0.11, 0.1], [0.05, 0.17], [0.04, 0.2], [0.04, 0.52], [0.055, 0.55]], 20)), M('#9fd8ff', { alpha: 0.45, blend: true, spec: 2.4, shin: 160 }), [0, -0.22, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#c0c6cf', { spec: 2 }), [0.07, -0.13, 0], [0, 0, -0.8], [0.012, 0.14, 0.012])); k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M('#3d8b3d', { alpha: 0.7, blend: true }), [0, -0.2, 0], [0, 0, 0], [0.1, 0.05, 0.1])); break;
      case 'shot': k.push(n(m('pshot', lathe([[0.04, 0], [0.05, 0.11], [0.044, 0.11], [0.034, 0.015], [0.0001, 0.015]], 16)), glass, [0, -0.04, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M('#b8732a', { alpha: 0.85, blend: true }), [0, -0.025, 0], [0, 0, 0], [0.042, 0.07, 0.042])); break;
      case 'rocks': k.push(n(m('procks', lathe([[0.08, 0], [0.085, 0.15], [0.078, 0.15], [0.072, 0.02], [0.0001, 0.02]], 18)), glass, [0, -0.06, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M('#a0521c', { alpha: 0.85, blend: true }), [0, -0.04, 0], [0, 0, 0], [0.075, 0.07, 0.075])); break;
      case 'wine': k.push(n(m('pwine', lathe([[0.06, 0], [0.065, 0.005], [0.008, 0.015], [0.008, 0.13], [0.05, 0.16], [0.07, 0.24], [0.064, 0.3], [0.06, 0.3], [0.064, 0.24], [0.0001, 0.165]], 18)), glass, [0, -0.12, 0])); k.push(n(m('sph', sphere(12)), M('#7a0f2a', { alpha: 0.85, blend: true }), [0, 0.06, 0], [0, 0, 0], [0.06, 0.045, 0.06])); break;
      case 'cocktail': k.push(n(m('pmart', lathe([[0.05, 0], [0.008, 0.01], [0.008, 0.12], [0.1, 0.24], [0.094, 0.24], [0.0001, 0.13]], 18)), glass, [0, -0.1, 0])); k.push(n(m('sph', sphere(10)), M('#ff7aa8', { alpha: 0.8, blend: true }), [0, 0.09, 0], [0, 0, 0], [0.07, 0.03, 0.07])); break;
      case 'cup': k.push(n(m('pcup', lathe([[0.08, 0], [0.11, 0.26], [0.115, 0.27], [0.105, 0.27], [0.075, 0.02], [0.0001, 0.02]], 18)), M('#d71e28', { spec: 0.9, twoSide: true }), [0, -0.12, 0])); k.push(n(m('cyl', cylinder(1, 1, 1, 16)), M('#7b3fa0', { alpha: 0.9 }), [0, 0.1, 0], [0, 0, 0], [0.1, 0.004, 0.1])); break;
      case 'water': bottle('#bfe6ff', 0.34, '#2a7de1'); break;
      case 'beer': bottle('#6b3d12', 0.36, '#e8d9a8'); break;
      case 'forty': k.push(n(m('pbag', lathe([[0.0001, 0], [0.09, 0], [0.1, 0.04], [0.09, 0.32], [0.07, 0.36], [0.0001, 0.36]], 10)), M('#a47148', { spec: 0.1 }), [0, -0.2, 0])); k.push(n(m('pneck', lathe([[0.06, 0], [0.04, 0.08], [0.026, 0.16], [0.0001, 0.17]], 14)), M('#5b3a17', { alpha: 0.9, blend: true, spec: 2 }), [0, 0.16, 0])); break;
      case 'champagne': bottle('#1f4d2b', 0.46, '#e7c56a'); k.push(n(m('cyl', cylinder(1, 1, 1, 12)), M('#e7c56a', { spec: 2 }), [0, 0.28, 0], [0, 0, 0], [0.03, 0.05, 0.03])); break;
      case 'cash': for (let i = 0; i < 4; i++) k.push(n(m('box', box(1, 1, 1)), M(i % 2 ? '#3f8f4e' : '#5aa867', { spec: 0.2 }), [0, 0, i * 0.012 - 0.02], [0, 0, 0], [0.11, 0.24, 0.01])); k.push(n(m('box', box(1, 1, 1)), M('#f2e6b8'), [0, 0, 0], [0, 0, 0], [0.112, 0.04, 0.056])); break;
      case 'bill': k.push(n(m('cyl', cylinder(1, 1, 1, 10)), M('#6fae6a', { spec: 0.2 }), [0, 0, 0], [0, 0, 0], [0.018, 0.2, 0.018])); break;
      case 'phone': k.push(n(m('box', box(1, 1, 1)), M('#15171c', { spec: 1.8, shin: 100 }), [0, 0, 0], [0, 0, 0], [0.09, 0.19, 0.012])); k.push(n(m('box', box(1, 1, 1)), M('#3aa0ff', { unlit: true }), [0, 0, 0.007], [0, 0, 0], [0.08, 0.17, 0.002])); break;
      case 'mic': k.push(n(m('cyl', cylinder(1, 1, 1, 14)), M('#222', { spec: 1.4 }), [0, -0.04, 0], [0, 0, 0], [0.025, 0.2, 0.025])); k.push(n(m('sph', sphere(14)), M('#9aa3ad', { spec: 2, shin: 120 }), [0, 0.1, 0], [0, 0, 0], [0.05, 0.05, 0.05])); break;
      case 'ball': k.push(n(m('sph', sphere(14)), M('#f7f7f2', { spec: 1.2 }), [0, 0, 0], [0, 0, 0], [0.045, 0.045, 0.045])); break;
      case 'brownie': k.push(n(m('box', box(1, 1, 1)), M('#4a2a16', { spec: 0.3 }), [0, 0, 0], [0, 0, 0], [0.12, 0.05, 0.12])); break;
      case 'food': k.push(n(m('box', box(1, 1, 1)), M('#e9b44c', { spec: 0.3 }), [0, 0, 0], [0, 0, 0.3], [0.14, 0.03, 0.2])); k.push(n(m('sph', sphere(8)), M('#c0392b'), [0.02, 0.02, 0.03], [0, 0, 0], [0.025, 0.01, 0.025])); break;
      default: return null;
    }
    return g;
  }
  const PROP_HOLD = { pos: [0, -0.03, -0.02], rot: [Math.PI, 0, 0], stickRot: [1.57, 0, 0], sc: 0.35 };
  const held = [null, null, null, null];
  function dropProp(l) { const h = held[l]; if (!h) return; held[l] = null; const i = h.arm.hand.kids.indexOf(h.g); if (i >= 0) h.arm.hand.kids.splice(i, 1); }
  function holdProp(l, P, E) {
    dropProp(l); const kind = propFor(E.e); if (!kind) return; const api = root.PARTY && PARTY.api(); if (!api) return;
    const arm = (P.parts.arms || []).find(a => a.s === -1); if (!arm || !arm.hand) return;
    const W3 = api.W3(); buildProp.sid = E.strain; const it = buildProp(W3, kind); if (!it) return;
    const H = PROP_HOLD, g = W3.group(H.pos.slice(), (it.isStick ? H.stickRot : H.rot).slice()); g.scl = [H.sc, H.sc, H.sc]; g.kids.push(it); arm.hand.kids.push(g); held[l] = { g, arm, E };
  }

  // called for every player every frame, right after the normal pose
  function animate(pl, l, t, dt) {
    const E = active[l], P = pl.P; if (!P) return;
    if (held[l] && held[l].E !== E) dropProp(l);
    if (E && !E.propDone) { E.propDone = 1; try { holdProp(l, P, E); } catch (e) {} }
    if (P.__legE && P.__legE !== E) { const E0 = P.__legE; P.__legE = null; if (E0.pos0) P.pos = E0.pos0; if (E0.rot0) P.rot = E0.rot0; if (E0.legs0 && P.parts.legs) P.parts.legs.forEach((g, i) => { const o = E0.legs0[i] || []; if (g[0] && o[0]) g[0].rot = o[0]; if (g[1] && o[1]) g[1].rot = o[1]; }); }
    if (!E) { if (P.__emoDirty) { P.__emoDirty = 0; P.parts.body.rot = [0, 0, 0]; for (const k in P.parts.bones || {}) P.parts.bones[k].rot = [0, 0, 0]; } return; }
    const s = (performance.now() - E.t0) / 1000, u = s / E.dur;
    if (u >= 1) { active[l] = null; dropProp(l); return; }
    P.__emoDirty = 1; P.parts.body.rot = [0, 0, 0]; for (const k in P.parts.bones || {}) P.parts.bones[k].rot = [0, 0, 0];
    const m = MOVES[E.e.move] || MOVES.nod; try { m(P, u, s * (E.e.spd || 1), l, E); } catch (e) {}
  }
  const DUR = { twerk: 5, shimmy: 4, wine: 5, grind: 5, bounce: 4, roll: 6, rolljoint: 5, bong: 4.5, bighit: 4, rings: 4, woozy: 4.5, chug: 3.2, armsup: 3, sway: 4.5, milly: 4.5, shoulders: 4 };
  function play(l, id, strain) {
    const e = byId(id), api = root.PARTY && PARTY.api(); if (!e || !api) return;
    if (l === 0 && root.WEED && root.WEED.fxHit && /^(smoke|bighit|rings|light|bong|cough|woozy)$/.test(e.move) && !/cig|hookah|vape cloud/i.test(e.label)) root.WEED.fxHit(22, e.move === 'bighit' || e.move === 'bong' ? 1.4 : 1); // smoking emotes get you high too
    active[l] = { e, t0: performance.now(), dur: e.dur || DUR[e.move] || 3, strain };
    const at = api.seatXY(l); GADGETS.play({ id: 'emote', icon: e.emoji, kind: 'pop', color: '#fff' }, at, at, e.label);
    if (e.move === 'roll' || e.move === 'rolljoint') api.bubble(l, '🌀 Rolling up…', 3000);
  }
  function menu() {
    const api = PARTY.api(); if (!api) return;
    api.dialog('<h3>😈 Do something</h3><div id="emGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;max-height:58vh;overflow:auto;text-align:center">' +
      EMOTES.map(e => '<button class="btn ghost" data-em="' + e.id + '" style="padding:6px 4px;font-size:13px;line-height:1.15"><div style="font-size:24px">' + e.emoji + '</div>' + api.esc(e.label) + '</button>').join('') + '</div>', [['Close', 'btn ghost']]);
    for (const b of document.querySelectorAll('#emGrid [data-em]')) b.onclick = () => { document.getElementById('dlg').classList.remove('on'); api.sfx('click'); play(0, b.dataset.em); api.send('emote.' + b.dataset.em + ':0'); };
  }
  // the computer players do things now and then
  let aiT = 8;
  function ai(dt) { const api = PARTY.api(); if (!api || api.mode() !== 'game' || api.online()) return; aiT -= dt; if (aiT > 0) return; aiT = 10 + Math.random() * 18; const l = 1 + Math.floor(Math.random() * 3); if (!active[l]) play(l, EMOTES[Math.floor(Math.random() * EMOTES.length)].id); }
  root.EMOTES = { propFor, PROP_HOLD, EMOTES, byId, play, menu, animate, ai, active, MOVES, DUR, help: { lean, bone, arms, armsLR, toMouth } };
})(window);
