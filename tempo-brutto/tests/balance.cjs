// AI v AI: node tests/balance.cjs [games] [cards|keepers] [part 0-2]. Prints win rate per card, place and keeper.
const TB = require('../js/data.js'); require('../js/engine.js'); require('../js/ai.js');
const { Game, AI, ALL, CARDS, KEEPERS } = TB, N = +process.argv[2] || 1500;
let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
function play(d0, d1, s0, s1, seed, quick, foeCurio) {
  const g = Game.create({ decks: [d0, d1], seed, quick, curios: [null, foeCurio || null] });
  while (!g.s.over) { Game.drain(g.start()); const a = AI.plan(g, 0, s0).plays, b = AI.plan(g, 1, s1).plays; g.commit(0, a); g.commit(1, b); Game.drain(g.resolve()); }
  return g;
}
module.exports = play;
if (require.main === module) {
  const what = process.argv[3] || 'all';
  if (what !== 'keepers') {
  const st = {}, ph = {}; ALL.forEach(i => st[i] = [0, 0, 0]);
  const deck = () => { const a = ALL.slice(), o = []; while (o.length < 12) o.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return o; };
  let draws = 0, phens = 0;
  for (let n = 0; n < N; n++) {
    const d = [deck(), deck()], g = play(d[0], d[1], .7, .7, n + 1), w = g.s.winner;
    if (w < 0) draws++;
    for (const i of [0, 1]) { g.s.sides[i].stat.phens.forEach(k => { ph[k] = ph[k] || [0, 0]; ph[k][0]++; if (w === i) ph[k][1]++; phens++; });
      const held = new Set([...g.s.sides[i].deck, ...g.s.sides[i].hand.map(c => c.id)]);
      for (const c of d[i]) if (!held.has(c)) { st[c][0]++; if (w === i) st[c][1]++; } }
  }
  console.log(`draws ${draws}/${N}, phenomena per side ${(phens / N / 2).toFixed(1)}`);
  console.log(ALL.map(i => [i, (100 * st[i][1] / st[i][0]).toFixed(0), st[i][0], CARDS[i].name]).sort((a, b) => b[1] - a[1]).map(x => x.join('\t')).join('\n'));
  console.log(Object.entries(ph).map(([k, v]) => `${k} ${v[0]} ${(100 * v[1] / v[0]).toFixed(0)}%`).join(' | '));
  }
  if (what !== 'cards') for (const [n, k] of KEEPERS.entries()) { if (process.argv[4] && n % 3 !== +process.argv[4]) continue; let w = 0; const M = Math.min(150, N / 8); for (let g = 0; g < M; g++) if (play(TB.STARTER, k.deck, .85, k.skill, 900 + g, false, k.curio).s.winner === 0) w++; console.log(`starter deck v ${k.name}: ${(100 * w / M).toFixed(0)}%`); }
}
