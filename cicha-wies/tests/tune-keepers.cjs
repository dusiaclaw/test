// Hill-climbs each keeper's deck (keeping its theme) toward a target difficulty
// against a strong starter-deck player. Prints decks to paste into data.js.
const TB = require('../js/data.js'); const play = require('./balance.cjs');
const themes = { jadzia:['kitchen'],zenon:['fence'],krysia:['road'],walenty:['choir'],bozena:['office'],gawron:['fence','road'],eulalia:['choir','kitchen'],dusza:['office','fence'],warsaw:['road','choir'],onufry:['kitchen','fence','road','choir','office'] };
const target = { jadzia:.75,zenon:.68,krysia:.62,walenty:.58,bozena:.54,gawron:.5,eulalia:.46,dusza:.44,warsaw:.42,onufry:.38 };
let r = 11; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
const only = process.argv[2];
const T1 = ['s1','s3','s4','r1','r4','r8','w2','w3','f2','f5','t1','t6'], T2 = ['s1','s3','s6','r1','r3','r8','w1','w3','f1','f7','t3','t6'];
for (const k of TB.KEEPERS) { if (only && k.id !== only) continue;
  const order = TB.KEEPERS.indexOf(k), foe = order < 5 ? T1 : T2;
  const wr = (d, n, off) => { let w = 0; for (let i = 0; i < n; i++) if (play(foe, d, .75, k.skill, off + i, false, k.curio).s.winner === 0) w++; return w / n; };
  let best = k.deck.slice(), bv = wr(best, 80, 1); const t = target[k.id], first = bv;
  const main = themes[k.id], need = main.length === 1 ? 7 : main.length === 2 ? 8 : 0;
  for (let it = 0; it < 70 && bv > t + .03; it++) {
    const d = best.slice(), out = pick(d.map((_, i) => i).filter(i => d[i] !== k.prize));
    const pool = TB.ALL.filter(c => !d.includes(c) && (TB.CARDS[c].rar !== 'l' || c === k.prize)); d[out] = pick(pool);
    if (d.filter(c => main.includes(TB.CARDS[c].el)).length < need) continue;
    if (!d.includes(k.prize)) d[(out + 1) % 12] = k.prize;
    if (new Set(d).size < 12) continue;
    const v = wr(d, 80, 1); if (v < bv) { best = d; bv = v; }
  }
  console.log(k.id, 'player win', first.toFixed(2), '->', wr(best, 150, 5000).toFixed(2), 'target', t, JSON.stringify(best).replace(/"/g, "'"));
}
