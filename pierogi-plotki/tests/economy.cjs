// How long does a collection take? node tests/economy.cjs
const TB = require('../js/data.js'); require('../js/engine.js'); const st = require('../js/store.js'); const { Game, KEEPERS, ALL, CARDS } = TB;
st.load();
const med = a => a.sort((x, y) => x - y)[a.length >> 1], R = 40, half = [], full = [], flip = [];
for (let r = 0; r < R; r++) {
  st.reset(); let n = 0, k = 0, h = 0;
  while (st.count() < 50 && n < 600) {
    n++; const won = Math.random() < .55, keep = n % 3 === 0 && k < 10; const g = Game.create({ decks: [[], []], seed: n });
    const els = ['kitchen', 'fence', 'road', 'choir', 'office']; for (let i = 0; i < 8; i++) g.s.sides[0].stat.played[els[Math.floor(Math.random() * 5)]]++; g.s.sides[0].stat.phens = ['nameday', 'eve', 'speech', 'letter']; g.s.winner = won ? 0 : 1;
    st.finish(g, { opp: keep ? { keeper: KEEPERS[k].id } : {}, stake: 1 }); if (won && keep) k++;
    st.d.errands.forEach((e, i) => st.claim(i));
    st.d.market.stalls.forEach((o, i) => { if (!st.d.own[o.id] && st.d.grosze >= st.price(o.id)) st.buy(i); }); if (st.d.grosze >= 330) st.openBundle('penny');
    if (st.count() >= 25 && !h) h = n;
  }
  half.push(h); full.push(n);
}
console.log(`half the cards after ${med(half)} games, all 50 after ${med(full)} (median of ${R})`);
// A trader who only follows the forecast, with nothing but one game between trades
for (let r = 0; r < R; r++) { st.reset(); st.d.grosze = 1000; const held = {}; for (let n = 0; n < 60; n++) { const m = st.d.market; m.stalls.forEach((o, i) => { if (CARDS[o.id].el === m.front && m.dir > 0 && st.buy(i)) held[o.id] = 1; }); ALL.forEach(c => { while (st.spare(c) && st.mult(c) > 1.35) st.sell(c); }); st.tickMarket(); } flip.push(st.d.grosze + ALL.reduce((s, c) => s + st.spare(c) * st.sellPrice(c), 0) - 1000); }
console.log(`trading alone over 60 games: ${med(flip)} grosze`);
