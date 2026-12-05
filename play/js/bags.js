/* Suspicious Bags: the second currency (a stuffed duffel bag, nobody knows what's in it). Only sold for real money.
   Every shop category gets its own set of top-tier stuff (diamonds, platinum, gold, jewels) that only costs bags.
   Other files register their bag-only things here: BAGS.add(category, id, bags). */
(function (root) {
  'use strict';
  const COST = {};
  // the luxe materials everything bag-tier is made of: [name, main color, accent/stone color]
  const LUXE = [ // [name, metal, stone]
    ['VVS diamond', '#f4f6f8', '#eaf8ff'], ['Platinum & diamond', '#e5e4e2', '#eaf8ff'], ['24k gold & diamond', '#ffcc33', '#eaf8ff'], ['Rose gold & diamond', '#f0a98f', '#eaf8ff'],
    ['Black diamond', '#1a1c24', '#4a5060'], ['Pink diamond', '#f0a98f', '#ffb3d6'], ['Canary diamond', '#ffcc33', '#ffe23a'], ['Blue diamond', '#e5e4e2', '#7cc8ff'],
    ['Ruby & gold', '#ffcc33', '#c4102b'], ['Sapphire & platinum', '#e5e4e2', '#1d4fd8'], ['Emerald & gold', '#ffcc33', '#08965a'], ['Amethyst & platinum', '#e5e4e2', '#8b46d6'],
    ['Blood diamond', '#ffcc33', '#d0021b'], ['Tanzanite & gold', '#ffcc33', '#4d5bd1'], ['Onyx & gold', '#ffcc33', '#0d0d10'], ['Pearl & platinum', '#e5e4e2', '#f8f5ee'],
    ['Champagne diamond', '#ffcc33', '#f3d9a8'], ['Iced-out white gold', '#f4f6f8', '#eaf8ff'], ['Opal & gold', '#ffcc33', '#bfe3dc'], ['Jade & gold', '#ffcc33', '#00a86b']];
  const tier = i => [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 5][i % 40]; // most cost 1 bag (the cheapest pack); the crazy ones a few more
  const add = (cat, id, n) => { (COST[cat] = COST[cat] || {})[String(id)] = Math.max(1, Math.round(n || 1)); };
  const cost = (cat, id) => (COST[cat] && COST[cat][String(id)]) || 0;
  const is = (cat, id) => !!cost(cat, id);
  // the duffel bag icon: black duffel, lumpy (something's in it), zipper and a "?" tag
  const SVG = '<svg viewBox="0 0 64 44" width="1.35em" height="0.95em" style="vertical-align:-0.18em;filter:drop-shadow(0 1px 1px rgba(0,0,0,.6))" aria-label="Suspicious Bag"><path d="M18 12c0-7 28-7 28 0" fill="none" stroke="#2b2b2b" stroke-width="4" stroke-linecap="round"/><path d="M6 18c0-6 6-8 26-8s26 2 26 8l2 16c0 6-6 8-28 8S4 40 4 34z" fill="#23262d" stroke="#0d0e11" stroke-width="2"/><path d="M14 22c4 6 10 7 16 4M34 30c5 3 11 2 15-3" fill="none" stroke="#3a3e48" stroke-width="3" stroke-linecap="round"/><path d="M8 17h48" stroke="#c9a227" stroke-width="2" stroke-dasharray="3 2"/><circle cx="54" cy="17" r="2.6" fill="#e6c34a"/><rect x="40" y="26" width="13" height="11" rx="2" fill="#f2e6c2" stroke="#8a7a50"/><text x="46.5" y="35" font-size="10" font-weight="900" text-anchor="middle" fill="#7a1010" font-family="Arial">?</text></svg>';
  const html = (n, small) => '<span class="bagAmt" style="display:inline-flex;align-items:center;gap:3px;font-weight:900;color:#ffe08a' + (small ? ';font-size:.92em' : '') + '">' + SVG + (n === '' || n === undefined ? '' : '<span>' + (isNaN(Number(n)) ? String(n) : Number(n).toLocaleString()) + '</span>') + '</span>';
  // the bootleg man's own stuff: only he sells it (it shows in your closet once you own it); coin prices live here
  const BL = { list: {}, coin: {} };
  BL.add = (cat, id, coins) => { (BL.list[cat] = BL.list[cat] || new Set()).add(String(id)); if (coins) (BL.coin[cat] = BL.coin[cat] || {})[String(id)] = coins; };
  BL.is = (cat, id) => !!(BL.list[cat] && BL.list[cat].has(String(id)));
  BL.price = (cat, id) => (BL.coin[cat] && BL.coin[cat][String(id)]) || 0;
  // one-of-one things (the owner's developer fit): never sold, never shown to anybody else
  BL.secret = new Set(); BL.hide = (cat, id) => { BL.secret.add(cat + ':' + id); BL.add(cat, id, 999999999); }; BL.isSecret = (cat, id) => BL.secret.has(cat + ':' + id);
  root.BOOTLEG = BL;
  root.BAGS = { COST, LUXE, tier, add, cost, is, SVG, html };
})(window);
