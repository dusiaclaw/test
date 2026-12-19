// Headless simulation test: node tests/sim.test.mjs
import { createMatch, startMatch, step } from '../js/sim/match.js';
import { pack, unpack } from '../js/sim/state.js';
import { PL, PD } from '../js/sim/constants.js';

function run(cfg, seconds, inputFn) {
  const s = createMatch(cfg); startMatch(s);
  const counts = {}; const phases = {};
  let maxStuck = 0, stuck = 0, lastX = 0;
  for (let k = 0; k < seconds * 60; k++) {
    step(s, inputFn ? inputFn(s, k) : [null, null]);
    for (const e of s.events) counts[e.type] = (counts[e.type] || 0) + 1;
    phases[s.phase] = (phases[s.phase] || 0) + 1;
    for (const p of s.players) if (!Number.isFinite(p.x + p.y)) throw new Error('NaN player at tick ' + k);
    if (!Number.isFinite(s.ball.x + s.ball.y + s.ball.z)) throw new Error('NaN ball at tick ' + k);
    if (Math.abs(s.ball.x - lastX) < 0.001 && s.phase === 'play') stuck++; else stuck = 0;
    maxStuck = Math.max(maxStuck, stuck); lastX = s.ball.x;
    if (s.phase === 'fulltime') break;
  }
  return { s, counts, phases, maxStuck };
}

let fail = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };

// CPU vs CPU full match (2 x 60 s)
for (const diff of ['easy', 'normal', 'hard']) {
  const { s, counts, phases, maxStuck } = run({ halfLength: 60, humans: [false, false], difficulty: diff }, 200);
  console.log(diff, 'score', s.score, 'half', s.half, 'events', JSON.stringify(counts), 'stats', JSON.stringify(s.stats));
  ok(s.phase === 'fulltime', diff + ': reaches full time');
  ok((counts.pass || 0) > 20, diff + ': passes happen');
  ok((counts.kick || 0) + (counts.pass || 0) > 25, diff + ': kicks happen');
  ok(maxStuck < 60 * 8, diff + ': ball never frozen in play > 8 s (max ' + (maxStuck / 60).toFixed(1) + ' s)');
  ok(s.score[0] + s.score[1] < 25, diff + ': score plausible');
}

// set pieces happen over several matches
{
  const tot = {}; let goals = 0, outs = 0;
  for (let k = 0; k < 6; k++) {
    const { s, phases, counts } = run({ halfLength: 90, humans: [false, false] }, 400);
    for (const p in phases) tot[p] = (tot[p] || 0) + 1;
    goals += s.score[0] + s.score[1];
    outs += counts.whistle || 0;
  }
  console.log('phases seen in 6 matches', JSON.stringify(tot), 'goals', goals);
  ok(outs >= 6 * 4, 'whistles incl. set pieces occur (' + outs + ')'); ok((tot.throwin||0) + (tot.goalkick||0) + (tot.corner||0) >= 2, 'set pieces occur'); ok(goals >= 3, 'goals are scored');
}

// pack / unpack round trip
{
  const { s } = run({ halfLength: 60, humans: [true, false] }, 20, () => [{ mx: 1, my: 0, pass: false, shoot: false }, null]);
  const a = pack(s); const json = JSON.stringify(a);
  const g = unpack(JSON.parse(json), createMatch({}));
  ok(Math.abs(g.ball.x - s.ball.x) < 0.01 && Math.abs(g.players[7].y - s.players[7].y) < 0.01, 'pack/unpack round trip');
  ok(json.length < 900, 'snapshot size ' + json.length + ' bytes');
}

// human dribbles right and shoots at an empty-ish goal
{
  const s = createMatch({ halfLength: 120, humans: [true, false] }); startMatch(s);
  let shot = false;
  for (let k = 0; k < 60 * 12 && !shot; k++) {
    const i = s.active[0], p = s.players[i];
    const own = s.ball.owner === i;
    let inp = { mx: 0, my: 0, pass: false, shoot: false };
    if (s.phase === 'kickoff') inp.pass = (k % 20) < 10;
    else if (!own) { const dx = s.ball.x - p.x, dy = s.ball.y - p.y, d = Math.hypot(dx, dy) || 1; inp.mx = dx / d; inp.my = dy / d; }
    else if (p.x < 62) { inp.mx = 1; inp.my = (24 - p.y) / 10; }
    else { inp.shoot = (k % 60) < 40; }
    step(s, [inp, null]);
    if (s.events.some(e => e.type === 'kick')) shot = true;
  }
  ok(shot, 'human can dribble and shoot');
}
console.log(fail ? fail + ' FAILED' : 'all passed');
process.exit(fail ? 1 : 0);
