/* Game gear in the shop: dice, domino sets, chess sets, checker caps, Run the Block pieces and houses, Scrabble tiles, basketballs and crates.
   The more ghetto (and the more it shines) the more it costs. Each entry: [id, name, price, look]. */
(function (root) {
  'use strict';
  const G = {
    g_dice: { name: '🎲 Dice', list: [
      ['bone', 'Plain white', 0, { bg: '#f7f7f7', pip: '#c0182a', edge: '#222' }],
      ['red', 'Casino red', 2500, { bg: '#c0182a', pip: '#ffffff', edge: '#5a0b14' }],
      ['blk', 'Black & gold', 6000, { bg: '#151515', pip: '#f2c94c', edge: '#000' }],
      ['glow', 'Glow in the dark', 9000, { bg: '#b9ff5c', pip: '#1b3a00', edge: '#3f7a00', glow: '#b9ff5c' }],
      ['chewed', 'Chewed-up crackhead dice', 15000, { bg: '#d9cfae', pip: '#3d2f1a', edge: '#6b5a3a', dirt: 1 }],
      ['henny', 'Cognac bottle dice', 22000, { bg: '#b4651e', pip: '#fff3d6', edge: '#4a2508', glass: 1 }],
      ['weed', 'Kush dice', 30000, { bg: '#2f7d32', pip: '#d4f5a0', edge: '#123d14', leaf: 1 }],
      ['money', 'Hundred-dollar dice', 45000, { bg: '#c9dcb8', pip: '#1e5631', edge: '#2e4a2a', bill: 1 }],
      ['gold', 'Solid gold dice', 70000, { bg: '#f2c94c', pip: '#5a3d00', edge: '#a37b00', shine: 1 }],
      ['ice', 'Iced-out diamond dice', 120000, { bg: '#dff6ff', pip: '#1565c0', edge: '#7fb3e0', shine: 1, ice: 1 }]] },
    g_dom: { name: '🁫 Dominoes', list: [
      ['bone', 'Bone white', 0, { bg: '#f7f3ea', pip: '#111', edge: '#222' }],
      ['blk', 'Black with white dots', 3000, { bg: '#161616', pip: '#ffffff', edge: '#000' }],
      ['jail', 'Jailhouse (carved soap)', 12000, { bg: '#e6e1cf', pip: '#6b5a3a', edge: '#9b8f6a', dirt: 1 }],
      ['red', 'Candy red', 15000, { bg: '#b3001b', pip: '#fff', edge: '#4a0010' }],
      ['gold', 'Gold slabs', 60000, { bg: '#f2c94c', pip: '#3a2700', edge: '#a37b00', shine: 1 }],
      ['ice', 'Iced-out dominoes', 110000, { bg: '#e6f7ff', pip: '#0d47a1', edge: '#7fb3e0', shine: 1, ice: 1 }]] },
    g_chess: { name: '♟ Chess set', list: [
      ['street', 'Eastside red (your side)', 0, { a: '#d32f2f', b: '#f4f4f4' }],
      ['green', 'Money green', 8000, { a: '#2e7d32', b: '#e8f5e9' }],
      ['purple', 'Purple drank', 14000, { a: '#7b1fa2', b: '#f3e5f5' }],
      ['gold', 'All-gold everything', 55000, { a: '#c9a227', b: '#fff4cc' }],
      ['ice', 'Iced-out (diamond) set', 100000, { a: '#4fc3f7', b: '#e1f5fe' }]] },
    g_ck: { name: '⛀ Checker caps', list: [
      ['henny', 'Cognac caps', 0, { bg: 'radial-gradient(circle,#ffde59 0 30%,#d4a017 31% 60%,#9b7300 61%)', txt: 'HENNY', col: '#5a3d00' }],
      ['soda', 'Grape soda caps', 3000, { bg: 'radial-gradient(circle,#c39bd3 0 30%,#7d3c98 31% 60%,#4a235a 61%)', txt: 'GRAPE', col: '#fff' }],
      ['forty', 'Forty-ounce caps', 8000, { bg: 'radial-gradient(circle,#f5f5f5 0 30%,#c62828 31% 60%,#7f0000 61%)', txt: '40 OZ', col: '#fff' }],
      ['crown', 'Purple bag caps', 18000, { bg: 'radial-gradient(circle,#f2c94c 0 30%,#5e35b1 31% 60%,#311b92 61%)', txt: 'CROWN', col: '#fff' }],
      ['chip', 'Poker chips', 26000, { bg: 'repeating-conic-gradient(#111 0 20deg,#fff 20deg 40deg)', txt: '$', col: '#d32f2f' }],
      ['gold', 'Gold coins', 65000, { bg: 'radial-gradient(circle,#fff3b0 0 25%,#f2c94c 26% 60%,#a37b00 61%)', txt: '$100', col: '#5a3d00' }]] },
    g_tok: { name: '🏚️ Run the Block piece', list: [
      ['cap', 'Fitted cap', 0, { e: '🧢' }], ['cart', 'Shopping cart', 2500, { e: '🛒' }], ['dog', 'Pit bull', 6000, { e: '🐕' }], ['forty', 'Forty in a bag', 9000, { e: '🍺' }],
      ['shoe', 'J’s', 14000, { e: '👟' }], ['car', 'Old school coupe', 25000, { e: '🚗' }], ['bag', 'Money bag', 40000, { e: '💰' }], ['crown', 'Crown', 75000, { e: '👑' }], ['gem', 'Diamond', 120000, { e: '💎' }]] },
    g_house: { name: '🏚️ Run the Block houses', list: [
      ['plain', 'Boarded-up (plain)', 0, { roof: '#4a3a2a', wall: '#8a7a66', board: '#c9a46a', car: '#5dade2', mansion: '#b8860b' }],
      ['graffiti', 'Spray-painted trap spots', 10000, { roof: '#222', wall: '#6d6d6d', board: '#ff2e7e', car: '#00e676', mansion: '#ff2e7e', tag: 1 }],
      ['burnt', 'Burnt-out crack houses', 16000, { roof: '#1a1a1a', wall: '#3b2f28', board: '#6b4a2b', car: '#ff7043', mansion: '#555', soot: 1 }],
      ['candy', 'Candy-paint dope boy houses', 35000, { roof: '#6a1b9a', wall: '#ce93d8', board: '#ffd54f', car: '#e91e63', mansion: '#9c27b0' }],
      ['gold', 'Gold-everything supplier spots', 80000, { roof: '#a37b00', wall: '#f2c94c', board: '#fff3b0', car: '#f2c94c', mansion: '#f2c94c' }]] },
    g_tile: { name: '🔤 Word tiles', list: [
      ['wood', 'Wood', 0, { bg: 'linear-gradient(#f3e2b8,#e0c690)', fg: '#2a1a08', sh: '#8a6a35' }],
      ['card', 'Cardboard (dollar store)', 2000, { bg: 'linear-gradient(#d8c3a5,#c2a77f)', fg: '#4a3520', sh: '#7a6040' }],
      ['graf', 'Graffiti', 15000, { bg: 'linear-gradient(#222,#000)', fg: '#00e5ff', sh: '#ff2e7e' }],
      ['money', 'Money green', 25000, { bg: 'linear-gradient(#cfe3c0,#9fc28a)', fg: '#1e5631', sh: '#2e4a2a' }],
      ['gold', 'Gold tiles', 60000, { bg: 'linear-gradient(#fff3b0,#f2c94c)', fg: '#5a3d00', sh: '#a37b00' }],
      ['ice', 'Iced-out tiles', 100000, { bg: 'linear-gradient(#ffffff,#bfe9ff)', fg: '#0d47a1', sh: '#7fb3e0' }]] },
    g_ball: { name: '🏀 Basketball', list: [
      ['flat', 'Half-flat ball', 0, { c: '#d35400', line: '#3a1a00', flat: 1 }], ['ball', 'Regular ball', 2500, { c: '#e67e22', line: '#2b1300' }],
      ['abc', 'Red, white & blue ABA ball', 9000, { c: '#e8e8e8', line: '#1565c0', stripes: ['#c62828', '#1565c0'] }], ['black', 'Black & gold', 20000, { c: '#151515', line: '#f2c94c' }],
      ['gold', 'Gold ball', 55000, { c: '#f2c94c', line: '#7a5a00' }], ['ice', 'Iced-out ball', 100000, { c: '#dff6ff', line: '#1565c0' }]] },
    g_crate: { name: '🧺 Crate (the hoop)', list: [
      ['milk', 'Milk crate', 0, { c: '#e53935' }], ['blue', 'Blue milk crate', 2000, { c: '#1e88e5' }], ['green', 'Green crate', 4000, { c: '#43a047' }],
      ['tire', 'Bike rim (no net)', 12000, { c: '#555', rim: 1 }], ['chain', 'Chain net rim', 30000, { c: '#9e9e9e', rim: 1, chain: 1 }], ['gold', 'Gold crate', 60000, { c: '#f2c94c' }]] },
    g_coin: { name: '🪙 Pitchin’ coin', list: [
      ['penny', 'Rusty penny', 0, { c: '#b5652b', e: '#6e3512', t: '1¢' }], ['quarter', 'Quarter', 1500, { c: '#d4d8db', e: '#80878c', t: '25¢' }],
      ['nickel', 'Buffalo nickel', 6000, { c: '#bfb9a8', e: '#6f6a5c', t: '5¢' }], ['half', 'Half dollar', 15000, { c: '#e6e9ec', e: '#6d757b', t: '50¢' }],
      ['silver', 'Silver dollar', 35000, { c: '#f4f6f8', e: '#9aa3ab', t: '$1', shine: 1 }], ['gold', 'Gold coin', 70000, { c: '#f2c94c', e: '#8a6400', t: '$', shine: 1 }],
      ['ice', 'Iced-out coin', 120000, { c: '#e3f7ff', e: '#4aa3df', t: '💎', shine: 1 }]] }
  };
  const ORDER = Object.keys(G);
  const by = (cat, id) => { const C = G[cat]; if (!C) return null; return C.list.find(x => x[0] === id) || C.list[0]; };
  root.GEAR = { G, ORDER, by, look: (cat, id) => (by(cat, id) || [])[3] || {}, price: (cat, id) => { const x = by(cat, id); return x && x[0] === id ? x[2] : 0; } };
})(window);
