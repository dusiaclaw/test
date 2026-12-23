// Opponent: tries candidate turns on a clone of the table and keeps the one with
// the best chance of holding two places. Skill widens the search, cuts the noise.
// It never sees your hand, your deck order or the cards you have just laid.
(function (root) {
  const TB = root.TB, { Game, CARDS } = TB;

  function blind(g, me) { // what the AI is allowed to know
    const c = g.clone(), foe = c.s.sides[1 - me];
    foe.hand = []; foe.deck = [];
    c.s.sides[me].deck = c.shuffle(c.s.sides[me].deck);
    c.s.lanes.forEach(L => { L.cards[1 - me] = L.cards[1 - me].filter(x => x.up); });
    return c;
  }

  function chance(g, me) {
    const left = g.s.plan.length - g.s.turn, spread = 1.1 + 2.1 * left;
    const p = [0, 1, 2].map(l => 1 / (1 + Math.exp(-(g.total(l, me) - g.total(l, 1 - me)) / spread)));
    const [a, b, c] = p;
    return a * b * c + a * b * (1 - c) + a * (1 - b) * c + (1 - a) * b * c;
  }

  function score(g, me, spent) {
    let v = chance(g, me); const left = g.s.plan.length - g.s.turn, sd = g.s.sides[me];
    if (left > 0) {
      v += .012 * spent + .02 * sd.nextEnergy + .02 * sd.nextCheap - .02 * g.s.sides[1 - me].nextEnergy;
      for (let l = 0; l < 3; l++) {
        for (const c of g.up(l, me)) { if (!c.frozen && (c.id === 's2' || c.id === 'r2' || c.id === 'w3')) v += .012 * left; if (c.id === 'f9' && !c.frozen) v += .05; if (c.id === 'f3') v -= .012 * left; }
        if (g.room(l, me) === 0) v -= .015 * left; // keep somewhere to go
      }
    }
    return v;
  }

  // Every affordable set of cards, each with random placements.
  function candidates(g, me, budget) {
    const sd = g.s.sides[me], out = [[]], seen = new Set(['']);
    const cards = sd.hand, open = [0, 1, 2].filter(l => g.canPlay(l, me));
    if (!open.length) return out;
    for (const c of cards) if (g.cost(c) <= sd.energy) for (const l of open) out.push([{ uid: c.uid, l }]);
    for (let t = 0; t < budget * 3 && out.length < budget; t++) {
      let e = sd.energy; const used = [0, 0, 0], plays = [];
      for (const c of g.shuffle(cards.slice())) {
        const k = g.cost(c); if (k > e) continue;
        const o = open.filter(l => g.room(l, me) > used[l]); if (!o.length) break;
        const l = g.pick(o); used[l]++; e -= k; plays.push({ uid: c.uid, l });
      }
      const key = plays.map(p => p.uid + ':' + p.l).join(); if (!seen.has(key)) { seen.add(key); out.push(plays); }
    }
    return out;
  }

  function plan(g, me, skill = 1) {
    const base = blind(g, me); base.s.rng = (g.s.rng ^ 0x9E3779B9) >>> 0;
    const list = candidates(base, me, Math.round(16 + 110 * skill * skill));
    let best = [], bv = -1;
    for (const plays of list) {
      const c = base.clone(); const e0 = c.s.sides[me].energy;
      c.commit(me, plays); const spent = e0 - c.s.sides[me].energy;
      for (const _ of c.resolve()) { /* drain */ }
      const v = score(c, me, spent) + (base.rnd() - .5) * 1.2 * (1 - skill) ** 1.5;
      if (v > bv) { bv = v; best = plays; }
    }
    return { plays: best, chance: bv };
  }

  // Stakes: a doubling cube, used by both sides.
  const wantsDouble = (g, me, skill) => { const p = chance(blind(g, me), me); return g.s.turn >= 3 && p > .72 && p < .985; };
  const wantsFold = (g, me, skill) => chance(blind(g, me), me) < .14 + .06 * skill && g.s.turn >= 3;

  TB.AI = { plan, chance, blind, wantsDouble, wantsFold };
  if (typeof module !== 'undefined') module.exports = TB.AI;
})(typeof window !== 'undefined' ? window : globalThis);
