/* Spades rules and computer players. Same seats and teams as Bid Whist: 0 = you, 1 = left, 2 = partner, 3 = right.
   52 cards, 13 each. Everyone bids how many tricks they'll take (0 = Nil). Spades are always trump and can't be led until one is played.
   Team makes its bid: 10 points per trick bid + 1 per extra trick (a "bag"). 10 bags = −100. Set = −10 per trick bid.
   Nil: +100 if that player takes no tricks, −100 if they take any. First team to 500 wins (or a team that falls to −200 loses). */
(function (root) {
  const SUITS = ['S', 'H', 'D', 'C'];
  const RN = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  const teamOf = p => p % 2;
  const DEF = { target: 500, nilOn: true, bagLimit: 10 };
  function shuffle(a, rnd) { rnd = rnd || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function deck(jk) { const d = []; for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ s, r, id: (RN[r] || r) + s }); if (jk) d.push({ s: 'S', r: 18, j: 'B', id: 'BJ' }, { s: 'S', r: 17, j: 'L', id: 'LJ' }); return d; } // hood: 54 cards, the jokers are spades
  class Spades {
    constructor(rules, rnd) { this.kind = 'spades'; this.rules = Object.assign({}, DEF, rules || {}); this.rnd = rnd || Math.random; this.scores = [0, 0]; this.bags = [0, 0]; this.dealer = Math.floor(this.rnd() * 4); this.handNo = 0; this.winner = null; this.trump = 'S'; this.dir = 'up'; }
    newHand() {
      this.handNo++; this.dealer = (this.dealer + 1) % 4;
      const jk = !!this.rules.jokers, d = shuffle(deck(jk), this.rnd); this.hands = [[], [], [], []];
      for (let i = 0; i < 52; i++) this.hands[(this.dealer + 1 + i) % 4].push(d[i]);
      this.kitty = jk ? d.slice(52) : null; this.kittyP = jk ? this.hands.findIndex(h => h.some(c => c.id === '2C')) : -1; // whoever has the 2 of clubs swaps 2 cards with the kitty
      this.hands.forEach(h => this.sortHand(h));
      this.phase = 'bid'; this.bids = [undefined, undefined, undefined, undefined]; this.turn = (this.dealer + 1) % 4; this.bidCount = 0;
      this.taken = [0, 0, 0, 0]; this.books = [0, 0]; this.tricks = []; this.trick = []; this.played = []; this.broken = false; this.lastTrick = null; this.handResult = null; this.contract = null; this.voids = [{}, {}, {}, {}];
      return this;
    }
    sortHand(h) { const o = { S: 0, H: 1, C: 2, D: 3 }; h.sort((a, b) => o[a.s] !== o[b.s] ? o[a.s] - o[b.s] : this.pw(b) - this.pw(a)); return h; }
    effSuit(c) { return c.s; }
    power(c) { return this.pw(c); }
    pw(c) { if (this.rules && this.rules.jokers) { if (c.id === 'BJ') return 18; if (c.id === 'LJ') return 17; if (c.id === '2S') return 16; } return c.r; } // hood: big joker, little joker, deuce of spades, then ace
    takeKitty(p, out) { if (!this.kitty || p !== this.kittyP) return; const h = this.hands[p]; h.push(...this.kitty); this.kitty = []; for (const id of out) { const i = h.findIndex(c => c.id === id); if (i >= 0) this.kitty.push(h.splice(i, 1)[0]); } while (h.length > 13) this.kitty.push(h.pop()); this.sortHand(h); }
    aiKitty(p) { const h = this.hands[p].concat(this.kitty || []); return h.filter(c => c.s !== 'S').sort((a, b) => this.pw(a) - this.pw(b)).slice(0, 2).map(c => c.id); }
    ledSuit() { return this.trick.length ? this.trick[0].c.s : null; }
    placeBid(p, n) {
      if (this.phase !== 'bid' || p !== this.turn) throw new Error('Not your turn to bid.');
      n = Math.max(0, Math.min(13, Math.round(+n || 0))); if (n === 0 && !this.rules.nilOn) n = 1;
      this.bids[p] = n; this.bidCount++;
      if (this.bidCount >= 4) { this.phase = 'play'; this.turn = (this.dealer + 1) % 4; this.leader = this.turn; this.contract = { bids: this.bids.slice() }; return 'won'; }
      this.turn = (this.turn + 1) % 4; return 'next';
    }
    legalPlays(p) {
      const h = this.hands[p];
      if (!this.trick.length) { if (this.broken) return h.slice(); const non = h.filter(c => c.s !== 'S'); return non.length ? non : h.slice(); }
      const led = this.ledSuit(), f = h.filter(c => c.s === led); return f.length ? f : h.slice();
    }
    beats(a, b, led) { if (a.s === b.s) return this.pw(a) > this.pw(b); if (a.s === 'S') return true; return false; }
    trickWinner(trick) { trick = trick || this.trick; const led = trick[0].c.s; let w = trick[0]; for (const t of trick.slice(1)) if (this.beats(t.c, w.c, led)) w = t; return w; }
    playCard(p, id) {
      if (this.phase !== 'play' || p !== this.turn) throw new Error('Not your turn.');
      const h = this.hands[p], i = h.findIndex(c => c.id === id); if (i < 0) throw new Error('That card isn’t in your hand.');
      if (!this.legalPlays(p).some(c => c.id === id)) throw new Error(this.trick.length ? 'You have to follow suit.' : 'Spades aren’t broken yet.');
      const c = h[i], led = this.ledSuit(); if (led && c.s !== led) this.voids[p][led] = true;
      h.splice(i, 1); this.trick.push({ p, c }); this.played.push(c); if (c.s === 'S') this.broken = true;
      if (this.trick.length < 4) { this.turn = (p + 1) % 4; return { done: false }; }
      const w = this.trickWinner(); this.taken[w.p]++; this.books[teamOf(w.p)]++;
      this.lastTrick = { cards: this.trick.slice(), winner: w.p }; this.tricks.push(this.lastTrick); this.trick = []; this.leader = w.p; this.turn = w.p;
      if (this.tricks.length === 13) this.endHand();
      return { done: true, winner: w.p };
    }
    endHand() {
      const pts = [0, 0], detail = [{}, {}];
      for (const t of [0, 1]) {
        const ps = [t, t + 2]; let bid = 0, got = 0, nil = 0;
        for (const p of ps) { if (this.bids[p] === 0) { nil += this.taken[p] === 0 ? 100 : -100; got += 0; } else { bid += this.bids[p]; } got += this.taken[p]; }
        let s = nil, bags = 0;
        if (bid > 0) { if (got >= bid) { s += bid * 10 + (got - bid); bags = got - bid; } else s -= bid * 10; }
        else bags = got;
        this.bags[t] += bags; if (this.bags[t] >= this.rules.bagLimit) { s -= 100; this.bags[t] -= this.rules.bagLimit; detail[t].bagPenalty = true; }
        pts[t] = s; Object.assign(detail[t], { bid, got, nil, bags, made: bid === 0 || got >= bid });
      }
      this.scores[0] += pts[0]; this.scores[1] += pts[1];
      this.handResult = { pts, detail, team: 0, made: detail[0].made, got: detail[0].got, need: detail[0].bid };
      const T = this.rules.target;
      const bost = this.rules.boston ? [0, 1].find(t => detail[t].got >= 13) : undefined;
      if (bost !== undefined) { this.handResult.boston = true; this.handResult.team = bost; this.phase = 'gameEnd'; this.winner = bost; return; }
      if (this.scores[0] >= T || this.scores[1] >= T || this.scores[0] <= -200 || this.scores[1] <= -200) {
        this.phase = 'gameEnd';
        this.winner = this.scores[0] <= -200 ? 1 : this.scores[1] <= -200 ? 0 : (this.scores[0] === this.scores[1] ? null : (this.scores[0] > this.scores[1] ? 0 : 1));
        if (this.winner === null) this.phase = 'handEnd';
      } else this.phase = 'handEnd';
    }
    // ---------- computer players ----------
    aiBid(p) {
      const h = this.hands[p]; let est = 0;
      for (const c of h) { if (c.s === 'S') { if (this.pw(c) >= 12) est += 1; else if (this.pw(c) >= 9) est += 0.5; } else { const len = h.filter(x => x.s === c.s).length; if (this.pw(c) === 14) est += len <= 5 ? 1 : 0.6; else if (this.pw(c) === 13) est += len <= 4 ? 0.7 : 0.3; } }
      const sp = h.filter(c => c.s === 'S').length; if (sp >= 4) est += (sp - 3) * 0.6;
      for (const s of ['H', 'D', 'C']) { const n = h.filter(c => c.s === s).length; if (n === 0 && sp >= 2) est += 0.8; else if (n === 1 && sp >= 2) est += 0.4; }
      let n = Math.round(est);
      if (n === 0 && this.rules.nilOn && !h.some(c => c.s === 'S' && this.pw(c) >= 11) && !h.some(c => this.pw(c) === 14)) return 0;
      return Math.max(1, Math.min(13, n));
    }
    aiPlay(p) {
      const L = this.legalPlays(p), nil = this.bids[p] === 0, partner = (p + 2) % 4, partnerNil = this.bids[partner] === 0;
      const low = a => a.slice().sort((a, b) => (a.s === 'S') - (b.s === 'S') || this.pw(a) - this.pw(b))[0], high = a => a.slice().sort((a, b) => this.pw(b) - this.pw(a))[0];
      if (!this.trick.length) { if (nil) return low(L); const aces = L.filter(c => this.pw(c) === 14 && c.s !== 'S'); if (aces.length) return aces[0]; return partnerNil ? high(L) : low(L); }
      const w = this.trickWinner(), led = this.ledSuit(), win = L.filter(c => this.beats(c, w.c, led));
      if (nil) { const under = L.filter(c => !this.beats(c, w.c, led)); return under.length ? high(under) : low(L); }
      if (w.p === partner && !partnerNil) { const nonWin = L.filter(c => !this.beats(c, w.c, led)); return low(nonWin.length ? nonWin : L); }
      if (win.length) { const team = teamOf(p), need = (this.bids[p] || 0) + (this.bids[partner] || 0); if (this.books[team] >= need && !partnerNil && this.trick.length < 3) return low(L); return win.sort((a, b) => (a.s === 'S') - (b.s === 'S') || this.pw(a) - this.pw(b))[0]; }
      return low(L);
    }
  }
  root.SPADES = { Spades };
})(window);
