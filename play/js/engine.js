/* Bid Whist rules and computer players.
   Seats: 0 = you (bottom), 1 = left, 2 = partner (top), 3 = right. Play goes 0 → 1 → 2 → 3.
   Teams: 0 = you + partner (seats 0 and 2), 1 = the other two (seats 1 and 3). */
(function (root) {
  const SUITS = ['S', 'H', 'D', 'C'];
  const SUIT_NAME = { S: 'Spades', H: 'Hearts', D: 'Diamonds', C: 'Clubs' };
  const RANK_NAME = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
  const MODE_NAME = { up: 'Uptown', down: 'Downtown', nt: 'No Trump' };
  const DEFAULT_RULES = {
    minBid: 3,            // lowest bid (books over six)
    dealerStuck: true,    // if everyone passes, the dealer has to bid; otherwise redeal
    ntDouble: true,       // No Trump scores double
    boston: 'win',        // taking all 13 books: 'win' = wins the game, 'double' = double points
    setRule: 'minus',     // going set: 'minus' = lose the bid, 'others' = the other team gets it
    target: 7,            // points to win
    jokersInNT: 'low'     // in No Trump the jokers can't win a trick
  };

  const teamOf = p => p % 2;
  const cardId = c => c.j ? (c.j === 'B' ? 'BJ' : 'LJ') : (RANK_NAME[c.r] || c.r) + c.s;
  const cardName = c => c.j ? (c.j === 'B' ? 'Big Joker' : 'Little Joker') : ({ 11: 'Jack', 12: 'Queen', 13: 'King', 14: 'Ace' }[c.r] || c.r) + ' of ' + SUIT_NAME[c.s];

  function makeDeck() {
    const d = [];
    for (const s of SUITS) for (let r = 2; r <= 14; r++) d.push({ s, r, id: (RANK_NAME[r] || r) + s });
    d.push({ s: 'J', r: 16, j: 'B', id: 'BJ' }, { s: 'J', r: 15, j: 'L', id: 'LJ' });
    return d;
  }
  function shuffle(a, rnd) { rnd = rnd || Math.random; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // How strong a card is in a direction (higher = stronger). Downtown: A is best, then 2, 3 … K is worst.
  const dirPower = (r, dir) => dir === 'down' ? (r === 14 ? 14 : 15 - r) : r;
  const bidValue = b => b ? b.n * 3 + ({ up: 0, down: 1, nt: 2 }[b.mode]) : -1;
  const bidText = b => b ? b.n + ' ' + MODE_NAME[b.mode] : 'Pass';

  class Game {
    constructor(rules, rnd) { this.rules = Object.assign({}, DEFAULT_RULES, rules || {}); this.rnd = rnd || Math.random; this.scores = [0, 0]; this.dealer = Math.floor(this.rnd() * 4); this.handNo = 0; this.log = []; this.winner = null; }

    // ---------- dealing and bidding ----------
    newHand() {
      this.handNo++; this.dealer = (this.dealer + 1) % 4;
      const d = shuffle(makeDeck(), this.rnd);
      this.hands = [[], [], [], []];
      for (let i = 0; i < 48; i++) this.hands[(this.dealer + 1 + i) % 4].push(d[i]);
      this.kitty = d.slice(48);
      this.hands.forEach(h => this.sortHand(h));
      this.phase = 'bid'; this.bids = [undefined, undefined, undefined, undefined]; this.high = null;
      this.turn = (this.dealer + 1) % 4; this.bidCount = 0;
      this.contract = null; this.trump = null; this.dir = 'up'; this.books = [0, 0]; this.tricks = [];
      this.trick = []; this.played = []; this.discards = []; this.lastTrick = null; this.handResult = null;
      this.voids = [{}, {}, {}, {}];
      return this;
    }
    sortHand(h, trump, dir) {
      const order = { J: 0, S: 1, H: 2, C: 3, D: 4 };
      const t = trump || this.trump;
      h.sort((a, b) => {
        const sa = a.j ? (t ? t : 'J') : a.s, sb = b.j ? (t ? t : 'J') : b.s;
        const oa = sa === t ? -1 : order[sa], ob = sb === t ? -1 : order[sb];
        if (oa !== ob) return oa - ob;
        return this.power(b, dir) - this.power(a, dir);
      });
      return h;
    }
    legalBids(p) {
      const out = [], minV = bidValue(this.high);
      const forced = this.rules.dealerStuck && p === this.dealer && !this.high;
      for (let n = this.rules.minBid; n <= 7; n++) for (const mode of ['up', 'down', 'nt']) { const b = { n, mode }; if (bidValue(b) > minV) out.push(b); }
      return { bids: out, canPass: !forced };
    }
    placeBid(p, b) {
      if (this.phase !== 'bid' || p !== this.turn) throw new Error('Not your turn to bid.');
      const L = this.legalBids(p);
      if (!b) { if (!L.canPass) throw new Error('The dealer has to bid.'); }
      else if (!L.bids.some(x => x.n === b.n && x.mode === b.mode)) throw new Error('That bid is too low.');
      this.bids[p] = b || null; if (b) this.high = { n: b.n, mode: b.mode, p };
      this.bidCount++; this.log.push({ t: 'bid', p, b: b || null });
      if (this.bidCount >= 4) {
        if (!this.high) { this.phase = 'redeal'; return 'redeal'; }
        this.contract = this.high; this.phase = 'kitty'; this.turn = this.high.p;
        this.hands[this.high.p].push(...this.kitty); this.sortHand(this.hands[this.high.p]);
        return 'won';
      }
      this.turn = (this.turn + 1) % 4; return 'next';
    }
    // The bid winner throws away 6 cards and names trump (or, for No Trump, uptown or downtown).
    finishKitty(p, discardIds, choice) {
      if (this.phase !== 'kitty' || p !== this.contract.p) throw new Error('Not your kitty.');
      const h = this.hands[p];
      if (discardIds.length !== 6) throw new Error('Throw away exactly 6 cards.');
      const out = [];
      for (const id of discardIds) { const i = h.findIndex(c => c.id === id); if (i < 0) throw new Error('That card isn’t in your hand.'); out.push(h.splice(i, 1)[0]); }
      this.discards = out;
      if (this.contract.mode === 'nt') { this.trump = null; this.dir = choice === 'down' ? 'down' : 'up'; }
      else { if (!SUITS.includes(choice)) throw new Error('Pick a trump suit.'); this.trump = choice; this.dir = this.contract.mode; }
      this.books[teamOf(p)] = 1; // the kitty counts as the first book
      this.hands.forEach(hh => this.sortHand(hh));
      this.phase = 'play'; this.leader = p; this.turn = p; this.trick = [];
      this.log.push({ t: 'trump', p, trump: this.trump, dir: this.dir });
    }

    // ---------- card strength ----------
    effSuit(c) { if (c.j) return this.trump ? this.trump : 'J'; return c.s; }
    power(c, dir) {
      dir = dir || this.dir;
      if (c.j) return this.trump ? (c.j === 'B' ? 100 : 99) : -1;
      return dirPower(c.r, dir);
    }
    ledSuit() { const first = this.trick.find(t => this.effSuit(t.c) !== 'J'); return first ? this.effSuit(first.c) : null; }
    legalPlays(p) {
      const h = this.hands[p], led = this.ledSuit();
      if (!this.trick.length || !led) return h.slice();
      const follow = h.filter(c => this.effSuit(c) === led);
      return follow.length ? follow : h.slice();
    }
    beats(a, b, led) {
      // does card a beat card b (b is currently winning)?
      const sa = this.effSuit(a), sb = this.effSuit(b);
      if (sa === 'J') return false;
      if (sb === 'J') return true;
      if (this.trump) { if (sa === this.trump && sb !== this.trump) return true; if (sb === this.trump && sa !== this.trump) return false; }
      if (sa !== sb) return sa === led && sb !== led;
      return this.power(a) > this.power(b);
    }
    trickWinner(trick) {
      trick = trick || this.trick; const led = (() => { const f = trick.find(t => this.effSuit(t.c) !== 'J'); return f ? this.effSuit(f.c) : null; })();
      let w = trick[0];
      for (const t of trick.slice(1)) if (this.beats(t.c, w.c, led)) w = t;
      return w;
    }
    playCard(p, id) {
      if (this.phase !== 'play' || p !== this.turn) throw new Error('Not your turn.');
      const h = this.hands[p], i = h.findIndex(c => c.id === id); if (i < 0) throw new Error('That card isn’t in your hand.');
      const c = h[i];
      if (!this.legalPlays(p).some(x => x.id === id)) throw new Error('You have to follow suit.');
      const led = this.ledSuit();
      if (led && this.effSuit(c) !== led) this.voids[p][led] = true;
      h.splice(i, 1); this.trick.push({ p, c }); this.played.push(c);
      if (this.trick.length < 4) { this.turn = (p + 1) % 4; return { done: false }; }
      const w = this.trickWinner(); this.books[teamOf(w.p)]++;
      this.lastTrick = { cards: this.trick.slice(), winner: w.p }; this.tricks.push(this.lastTrick);
      this.trick = []; this.leader = w.p; this.turn = w.p;
      if (this.tricks.length === 12) this.endHand();
      return { done: true, winner: w.p };
    }
    endHand() {
      const R = this.rules, c = this.contract, bt = teamOf(c.p), other = 1 - bt, got = this.books[bt], need = 6 + c.n;
      const mult = (c.mode === 'nt' && R.ntDouble) ? 2 : 1;
      let pts = [0, 0], made = got >= need, boston = got >= 13;
      if (made) { pts[bt] = (got - 6) * mult; if (boston && R.boston === 'double') pts[bt] *= 2; }
      else if (R.setRule === 'others') pts[other] = c.n * mult; else pts[bt] = -c.n * mult;
      this.scores[0] += pts[0]; this.scores[1] += pts[1];
      this.handResult = { team: bt, made, got, need, pts, boston };
      this.phase = 'handEnd';
      if (made && boston && R.boston === 'win') this.winner = bt;
      else if (this.scores[0] >= R.target || this.scores[1] >= R.target) this.winner = this.scores[0] === this.scores[1] ? bt : (this.scores[0] > this.scores[1] ? 0 : 1);
      else if (this.scores[0] <= -R.target) this.winner = 1; else if (this.scores[1] <= -R.target) this.winner = 0;
      if (this.winner !== null) this.phase = 'gameEnd';
    }

    // ---------- computer players ----------
    // Rough number of books a hand can win playing it a certain way.
    estimate(hand, mode, suit) {
      const dir = mode === 'nt' ? suit : mode; // for nt, "suit" is the direction
      const byS = { S: [], H: [], D: [], C: [] }; let jok = 0;
      for (const c of hand) { if (c.j) jok++; else byS[c.s].push(dirPower(c.r, dir)); }
      for (const s in byS) byS[s].sort((a, b) => b - a);
      let t = 0;
      const topRun = arr => { let n = 0, want = 14; for (const v of arr) { if (v === want) { n++; want--; } else break; } return n; };
      if (mode === 'nt') {
        for (const s of SUITS) { const a = byS[s], run = topRun(a); t += run; if (run >= 2 && a.length > 4) t += (a.length - 4) * 0.7; else if (run === 1 && a[1] === 12) t += 0.4; else if (!run && a[0] === 13 && a.length >= 2) t += 0.5; }
        return t;
      }
      const tr = byS[suit], trumps = tr.length + jok;
      t += jok * 0.95;
      let want = 14; for (const v of tr) { if (v === want) { t += 1; want--; } else if (v >= 12) { t += 0.55; } }
      t += Math.max(0, trumps - 4) * 0.85;
      for (const s of SUITS) { if (s === suit) continue; const a = byS[s]; if (a[0] === 14) t += 0.9; if (a[0] === 14 && a[1] === 13) t += 0.7; else if (a[0] === 13 && a.length >= 2) t += 0.35; if (a.length <= 1 && trumps >= 4) t += 0.5 * (2 - a.length); }
      return t;
    }
    bestPlan(hand) {
      let best = null;
      for (const mode of ['up', 'down']) for (const s of SUITS) { const v = this.estimate(hand, mode, s); if (!best || v > best.v) best = { v, mode, choice: s }; }
      for (const d of ['up', 'down']) { const v = this.estimate(hand, 'nt', d) + 0.4; if (v > best.v) best = { v, mode: 'nt', choice: d }; }
      return best;
    }
    aiBid(p) {
      const L = this.legalBids(p), plan = this.bestPlan(this.hands[p]);
      // my likely books + partner + kitty help + the kitty book
      const partnerBid = this.bids[(p + 2) % 4];
      let est = plan.v + 1.3 + 1.0 + (partnerBid ? 1.2 : 0);
      if (plan.mode === 'nt') est += 0.3;
      let n = Math.floor(est - 6 + 0.25);
      const want = L.bids.filter(b => b.mode === plan.mode && b.n <= Math.max(n, 0));
      if (want.length) return want[0];
      if (!L.canPass) return L.bids.find(b => b.mode === plan.mode) || L.bids[0];
      return null;
    }
    aiKitty(p) {
      const h = this.hands[p].slice(), c = this.contract;
      let best = null;
      if (c.mode === 'nt') { for (const d of ['up', 'down']) { const v = this.estimate(h, 'nt', d); if (!best || v > best.v) best = { v, choice: d }; } }
      else for (const s of SUITS) { const v = this.estimate(h, c.mode, s); if (!best || v > best.v) best = { v, choice: s }; }
      const choice = best.choice, dir = c.mode === 'nt' ? choice : c.mode, trump = c.mode === 'nt' ? null : choice;
      const cnt = {}; h.forEach(x => { if (!x.j) cnt[x.s] = (cnt[x.s] || 0) + 1; });
      const keep = x => {
        if (x.j) return trump ? 1000 : -50;
        const pw = dirPower(x.r, dir);
        if (x.s === trump) return 500 + pw;
        let v = pw * 3; if (pw === 14) v += 60; if (pw === 13 && cnt[x.s] >= 2) v += 15;
        if (c.mode === 'nt') v += cnt[x.s] * 4; else v -= (6 - cnt[x.s]) * 2;
        return v;
      };
      const order = h.slice().sort((a, b) => keep(a) - keep(b));
      return { discard: order.slice(0, 6).map(x => x.id), choice };
    }
    remainingAbove(card) {
      // are there unplayed cards (not in my hand) of the same suit that beat this card?
      const s = this.effSuit(card), pw = this.power(card), seen = new Set(this.played.map(c => c.id).concat(this.discards.map(c => c.id)));
      return makeDeck().some(c => !seen.has(c.id) && c.id !== card.id && this.effSuit(c) === s && this.power(c) > pw);
    }
    aiPlay(p) {
      const legal = this.legalPlays(p), h = this.hands[p];
      const lowest = arr => arr.slice().sort((a, b) => this.cheap(a) - this.cheap(b))[0];
      const bidTeam = this.contract ? teamOf(this.contract.p) : -1;
      if (!this.trick.length) {
        const trumps = this.trump ? h.filter(c => this.effSuit(c) === this.trump) : [];
        if (trumps.length && teamOf(p) === bidTeam) {
          const top = trumps.slice().sort((a, b) => this.power(b) - this.power(a))[0];
          const othersHaveTrump = [1, 3].some(o => !this.voids[(p + o) % 4][this.trump]);
          if (!this.remainingAbove(top) && othersHaveTrump) return top;
        }
        // a sure winner in a side suit
        const sure = legal.filter(c => this.effSuit(c) !== this.trump && this.effSuit(c) !== 'J' && !this.remainingAbove(c));
        if (sure.length) return sure.sort((a, b) => this.power(b) - this.power(a))[0];
        if (trumps.length >= 3 && teamOf(p) === bidTeam) return trumps.slice().sort((a, b) => this.power(b) - this.power(a))[0];
        // otherwise lead low from the longest side suit
        const side = legal.filter(c => this.effSuit(c) !== this.trump && this.effSuit(c) !== 'J');
        const pool = side.length ? side : legal;
        const cnt = {}; pool.forEach(c => { cnt[this.effSuit(c)] = (cnt[this.effSuit(c)] || 0) + 1; });
        const longS = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
        return lowest(pool.filter(c => this.effSuit(c) === longS));
      }
      const led = this.ledSuit(), w = this.trickWinner(), partnerWinning = teamOf(w.p) === teamOf(p), last = this.trick.length === 3;
      const winners = legal.filter(c => this.beats(c, w.c, led || this.effSuit(c)));
      if (partnerWinning && (last || !this.remainingAbove(w.c) && !(this.trump && this.effSuit(w.c) !== this.trump && this.trick.length === 1))) return lowest(legal);
      if (winners.length) {
        const sorted = winners.slice().sort((a, b) => this.cheap(a) - this.cheap(b));
        if (last) return sorted[0];
        const boss = sorted.filter(c => !this.remainingAbove(c));
        if (boss.length) return boss[0];
        if (this.effSuit(sorted[0]) === this.trump && this.effSuit(w.c) !== this.trump) return sorted[0];
        return partnerWinning ? lowest(legal) : sorted[sorted.length - 1];
      }
      return lowest(legal);
    }
    // how "expensive" a card is to give up (lower = throw it first)
    cheap(c) {
      if (c.j) return this.trump ? 200 + this.power(c) : -10;
      let v = this.power(c); if (this.effSuit(c) === this.trump) v += 100; return v;
    }
  }

  const BW = { Game, makeDeck, shuffle, SUITS, SUIT_NAME, MODE_NAME, DEFAULT_RULES, teamOf, cardId, cardName, bidText, bidValue, dirPower };
  if (typeof module !== 'undefined' && module.exports) module.exports = BW; else root.BW = BW;
})(typeof window !== 'undefined' ? window : globalThis);
