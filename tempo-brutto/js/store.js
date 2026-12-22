// Save data, settings, economy. localStorage first; if the page runs as a
// claude.ai artifact with a database, the save also follows you between devices.
(function (root) {
  const TB = root.TB, { CARDS, ALL, RARITY, EL } = TB;
  const KEY = 'tempo-brutto:save', SKEY = 'tempo-brutto:settings', MKEY = 'tempo-brutto:match';
  const R = Math.random, pick = a => a[Math.floor(R() * a.length)];
  const read = k => { try { return JSON.parse(root.localStorage.getItem(k)); } catch (e) { return null; } };
  const write = (k, v) => { try { v === null ? root.localStorage.removeItem(k) : root.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  // Every "two good ways to do it" question became one of these.
  const OPTIONS = {
    look:     { name: 'Look', def: 'print', opts: { print: 'Matchbox print', glass: 'Night glass' }, help: 'Flat misprinted inks by day, or glowing stained glass by night.' },
    pictures: { name: 'Pictures', def: 'made', opts: { drawn: 'Drawings', made: 'Generated' }, help: 'Generated pictures are used where they exist in the art folder. Anything missing falls back to a drawing.' },
    boxes:    { name: 'Opponent\'s cards', def: 'sealed', opts: { sealed: 'Sealed', open: 'Open' }, help: 'Sealed: both sides reveal together. Open: you see their cards before you lay yours, which is easier.' },
    length:   { name: 'Match length', def: 'full', opts: { full: '6 turns', quick: '4 turns' }, help: 'Quick matches start with four cards and more matches to burn. They pay two thirds.' },
    prices:   { name: 'Market prices', def: 'moving', opts: { moving: 'Moving', steady: 'Steady' }, help: 'Moving prices follow the forecast after every match. Steady prices never change.' },
    stakes:   { name: 'Raising the stakes', def: 'on', opts: { on: 'On', off: 'Off' }, help: 'Lets either side double what the match is worth.' },
    hand:     { name: 'Your hand', def: 'fan', opts: { fan: 'Fan', row: 'Row' }, help: 'Held like real cards, or laid flat.' },
    motion:   { name: 'Animation', def: 'full', opts: { full: 'Full', brisk: 'Fast', calm: 'Calm' }, help: 'Calm removes shaking, flashes and flying weather.' },
    sound:    { name: 'Sound', def: 'on', opts: { on: 'On', off: 'Off' }, help: 'Strikes, thunder, coins.' },
    ambience: { name: 'Background weather', def: 'on', opts: { on: 'On', off: 'Off' }, help: 'Quiet rain and wind that follows the match.' },
    hints:    { name: 'Hints', def: 'on', opts: { on: 'On', off: 'Off' }, help: 'Shows which phenomena a card would cause before you lay it, once you have discovered them.' },
  };
  const set = {};
  for (const k in OPTIONS) set[k] = OPTIONS[k].def;
  if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) set.motion = 'calm';
  const ss = read(SKEY) || {}; for (const k in ss) if (OPTIONS[k] && OPTIONS[k].opts[ss[k]]) set[k] = ss[k];

  function fresh() {
    const own = {}; [...TB.STARTER, ...TB.STARTER_EXTRA].forEach(c => own[c] = 1);
    return { v: 1, rev: 0, embers: 150, own, fin: {}, isNew: {}, decks: [{ name: 'Mixed skies', cards: TB.STARTER.slice() }, { name: 'Second deck', cards: [] }, { name: 'Third deck', cards: [] }], deck: 0,
      beaten: {}, curios: [], curio: null, covers: ['plain'], cover: 'plain', phen: {}, errands: [], pity: 0, tour: 0,
      stat: { played: 0, wins: 0, losses: 0, streak: 0, bestStreak: 0, bestPuddles: 0, bestMoves: 0, bestFreeze: 0, bestKills: 0, sold: 0, bought: 0, bundles: 0, bigWins: 0, embers: 0 },
      market: null, tutorial: 0 };
  }
  const st = { set, OPTIONS, d: null, persistent: true, onadopt: null, inMatch: false };
  function hydrate(d) {
    const f = fresh(); const o = Object.assign(f, d || {}); o.stat = Object.assign(fresh().stat, (d && d.stat) || {});
    // drop anything a later version removed, keep everything else
    for (const id in o.own) if (!CARDS[id]) delete o.own[id];
    o.decks.forEach(k => { k.cards = k.cards.filter(c => o.own[c]); });
    if (!o.market) o.market = newMarket(o); for (const id of ALL) if (!o.market.p[id]) o.market.p[id] = [1];
    while (o.errands.length < 3) o.errands.push(newErrand(o));
    return o;
  }

  // --- market --------------------------------------------------------------
  const avail = (d, id) => !CARDS[id].lock || !!d.beaten[CARDS[id].lock];
  function newMarket(d) {
    const m = { p: {}, front: pick(Object.keys(EL)), dir: 1, left: 3, stalls: [], day: 0 };
    ALL.forEach(id => { let x = .8 + R() * .4; m.p[id] = Array.from({ length: 12 }, () => (x = step(x, 0))); });
    m.stalls = newStalls(d); return m;
  }
  const step = (x, push) => Math.min(2, Math.max(.5, Math.round((x + (1 - x) * .12 + (R() - .5) * .16 + push) * 1000) / 1000));
  function newStalls(d) {
    const out = []; const w = { c: 10, u: 7, r: 3, l: .7 };
    const pool = ALL.filter(id => avail(d, id));
    while (out.length < 6) {
      let t = pool.reduce((s, id) => s + (out.some(o => o.id === id) ? 0 : w[CARDS[id].rar] * (d.own[id] ? 1 : 2.4)), 0) * R();
      for (const id of pool) { if (out.some(o => o.id === id)) continue; t -= w[CARDS[id].rar] * (d.own[id] ? 1 : 2.4); if (t <= 0) { out.push({ id, sold: false }); break; } }
    }
    return out;
  }
  st.mult = id => set.prices === 'steady' ? 1 : st.d.market.p[id][st.d.market.p[id].length - 1];
  st.price = id => Math.max(5, Math.round(RARITY[CARDS[id].rar].price * st.mult(id)));
  st.sellPrice = id => Math.max(3, Math.round(st.price(id) * .6));
  st.available = id => avail(st.d, id);
  st.tickMarket = () => { // once per finished match
    const m = st.d.market; m.day++;
    if (--m.left < 0) { m.front = pick(Object.keys(EL).filter(e => e !== m.front)); m.dir = R() < .6 ? 1 : -1; m.left = 2 + Math.floor(R() * 3); }
    ALL.forEach(id => { const h = m.p[id]; const push = CARDS[id].el === m.front && R() < .8 ? m.dir * (.06 + R() * .1) : 0; h.push(step(h[h.length - 1], push)); if (h.length > 16) h.shift(); });
    m.stalls = newStalls(st.d);
  };
  const nudge = (id, by) => { if (set.prices === 'steady') return; const h = st.d.market.p[id]; h[h.length - 1] = Math.min(2, Math.max(.5, h[h.length - 1] * (1 + by))); };
  st.buy = i => { const o = st.d.market.stalls[i], c = o && st.price(o.id); if (!o || o.sold || st.d.embers < c) return false; st.d.embers -= c; o.sold = true; st.gain(o.id); st.d.stat.bought++; nudge(o.id, .06); st.save(); return true; };
  st.sell = id => { if (st.spare(id) < 1) return 0; const c = st.sellPrice(id); st.d.own[id]--; st.d.embers += c; st.d.stat.sold++; nudge(id, -.07); st.save(); return c; };
  st.reroll = () => { const c = 20; if (st.d.embers < c) return false; st.d.embers -= c; st.d.market.stalls = newStalls(st.d); st.save(); return true; };

  // --- collection ----------------------------------------------------------
  st.gain = id => { const first = !st.d.own[id]; st.d.own[id] = (st.d.own[id] || 0) + 1; if (first) st.d.isNew[id] = 1; return first; };
  st.spare = id => Math.max(0, (st.d.own[id] || 0) - 1);
  st.count = () => ALL.filter(id => st.d.own[id]).length;
  st.fuse = id => { const l = st.d.fin[id] || 0, nx = TB.FINISH[l + 1]; if (!nx || st.spare(id) < nx.need) return false; st.d.own[id] -= nx.need; st.d.fin[id] = l + 1; st.save(); return true; };
  st.openBundle = (kind, el) => {
    const b = TB.BUNDLES[kind]; if (st.d.embers < b.price) return null; st.d.embers -= b.price; st.d.stat.bundles++;
    const out = []; let sure = b.sure;
    // every fifth bundle without a rare holds one
    if (!sure && st.d.pity >= 4) sure = 'r';
    for (let i = 0; i < b.n; i++) {
      let t = R(), rar = 'c'; for (const k of Object.keys(b.odds)) { t -= b.odds[k]; if (t <= 0) { rar = k; break; } }
      if (i === b.n - 1 && sure && !out.some(c => 'rl'.includes(CARDS[c.id].rar)) && !'rl'.includes(rar)) rar = 'r';
      let pool = []; for (const q of [rar, 'r', 'u', 'c']) { pool = ALL.filter(id => CARDS[id].rar === q && avail(st.d, id) && (!el || CARDS[id].el === el) && !out.some(o => o.id === id)); if (pool.length) break; }
      const missing = pool.filter(id => !st.d.own[id]), id = missing.length && R() < .5 ? pick(missing) : pick(pool);
      out.push({ id, first: st.gain(id) });
    }
    st.d.pity = out.some(c => 'rl'.includes(CARDS[c.id].rar)) ? 0 : st.d.pity + 1;
    out.sort((a, b) => 'curl'.indexOf(CARDS[a.id].rar) - 'curl'.indexOf(CARDS[b.id].rar)); st.save(); return out;
  };

  // --- errands and feats ---------------------------------------------------
  function newErrand(d) { const used = d.errands.map(e => e.k), t = pick(TB.ERRANDS.filter(e => !used.includes(e.k))); const n = t.n[0] + Math.floor(R() * (t.n[1] - t.n[0] + 1)); return { k: t.k, n, got: 0 }; }
  st.errand = e => { const t = TB.ERRANDS.find(x => x.k === e.k); return { text: t.text(e.n), pay: t.pay(e.n), done: e.got >= e.n }; };
  st.claim = i => { const e = st.d.errands[i], q = st.errand(e); if (!q.done) return 0; st.d.embers += q.pay; st.d.stat.embers += q.pay; st.d.errands.splice(i, 1); st.d.errands.splice(i, 0, newErrand(st.d)); st.save(); return q.pay; };
  st.featValue = f => f.stat === 'phenFound' ? Object.keys(st.d.phen).length : f.stat === 'keepers' ? Object.keys(st.d.beaten).length : st.d.stat[f.stat] || 0;
  st.checkFeats = () => { const got = []; TB.FEATS.forEach(f => { if (!st.d.curios.includes(f.curio) && st.featValue(f) >= f.n) { st.d.curios.push(f.curio); if (!st.d.curio) st.d.curio = f.curio; got.push(f); } }); return got; };

  // Everything a finished match changes, in one place.
  st.finish = (g, { opp, stake, folded, quick, tour }) => {
    const d = st.d, me = g.s.sides[0], S = d.stat, won = folded ? folded === 'them' : g.s.winner === 0, draw = !folded && g.s.winner < 0;
    const rows = []; let e = 0; const add = (t, n) => { if (n) { rows.push([t, n]); e += n; } };
    const base = quick ? 30 : 45;
    if (won) { add(folded ? 'They folded' : 'Won the match', base); if (stake > 1) add(`Stakes at ${stake}`, base * (stake - 1)); }
    else if (draw) add('A draw', 20);
    else { add('Turned up anyway', 12); if (stake > 1) add(`Stakes at ${stake}`, -10 * stake); }
    if (!folded) g.s.lanes.forEach((L, l) => { if (L.place === 'market' && g.leader(l) === 0) add('Night Market', 20); });
    let prize = null, cover = null;
    const k = opp.keeper && TB.KEEPERS.find(x => x.id === opp.keeper);
    if (won && k && !d.beaten[k.id]) { d.beaten[k.id] = 1; prize = k.prize; st.gain(prize); add(`First win over ${k.name}`, 60); if (k.cover && !d.covers.includes(k.cover)) { d.covers.push(k.cover); cover = k.cover; } }
    if (won && d.curio === 'coin') add('Lucky Coin', Math.round(e * .25));
    const found = [...new Set(me.stat.phens)].filter(p => !d.phen[p]); found.forEach(p => { d.phen[p] = 1; });
    if (found.length) add(`Discovered ${found.map(p => TB.PHEN[p].name).join(', ')}`, 15 * found.length);
    e = Math.max(e, -d.embers); d.embers += e; if (e > 0) S.embers += e;
    S.played++; if (won) { S.wins++; S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak); if (stake >= 4) S.bigWins++; } else if (!draw) { S.losses++; S.streak = 0; }
    S.bestMoves = Math.max(S.bestMoves, me.stat.moves); S.bestFreeze = Math.max(S.bestFreeze, me.stat.freezes); S.bestKills = Math.max(S.bestKills, me.stat.kills);
    S.bestPuddles = Math.max(S.bestPuddles, g.all(0).filter(c => c.id === 'puddle').length);
    const big = folded ? 0 : [0, 1, 2].filter(l => g.leader(l) === 0 && g.total(l, 0) >= 20).length;
    const inc = { win: won ? 1 : 0, phen: me.stat.phens.length, big, move: me.stat.moves, freeze: me.stat.freezes, ...me.stat.played };
    d.errands.forEach(x => { x.got = Math.min(x.n, x.got + (inc[x.k] || 0)); });
    const feats = st.checkFeats(); st.tickMarket(); st.saveMatch(null); st.save();
    return { won, draw, rows, total: e, prize, cover, feats, found };
  };

  // --- persistence ---------------------------------------------------------
  let cloud = null, timer = 0, busy = false, dirty = false;
  st.save = () => { st.d.rev++; st.persistent = write(KEY, st.d); push(); };
  st.saveSettings = () => write(SKEY, set);
  st.saveMatch = m => write(MKEY, m); st.loadMatch = () => read(MKEY);
  st.export = () => btoa(unescape(encodeURIComponent(JSON.stringify(st.d))));
  st.import = t => { try { const d = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); if (!d || !d.own || !d.decks || !d.stat || !Number.isFinite(d.embers)) return false; const rev = st.d.rev; st.d = hydrate(d); st.d.rev = Math.max(rev, d.rev || 0); st.saveMatch(null); st.save(); return true; } catch (e) { return false; } };
  st.reset = () => { const rev = st.d.rev; st.d = hydrate(null); st.d.rev = rev; st.saveMatch(null); st.save(); };
  st.load = () => { st.d = hydrate(read(KEY)); link(); };

  function push() { if (!cloud) return; dirty = true; clearTimeout(timer); timer = setTimeout(flush, 1500); }
  async function flush() {
    if (busy || !dirty || !cloud) return; busy = true; dirty = false;
    try { await cloud.set({ rev: st.d.rev, save: JSON.stringify(st.d) }); st.cloud = 'on'; } catch (e) { st.cloud = 'failed'; }
    busy = false; if (dirty) push();
  }
  async function link() {
    if (!root.claude || !root.claude.use) return;
    try {
      const [db, user] = await Promise.all([root.claude.use('db'), root.claude.use('user')]); if (!db || !user) return;
      const id = await user.id(); if (!id) return;
      const doc = db.doc(`data/users/${id}/main`), snap = await doc.get();
      if (snap.metadata && snap.metadata.fromCache) return; // not sure what is stored: leave it alone
      const there = snap.exists ? snap.data() : null;
      const settle = () => {
        if (there && there.rev > st.d.rev) { st.d = hydrate(JSON.parse(there.save)); write(KEY, st.d); if (st.onadopt) st.onadopt(); }
        cloud = doc; st.cloud = 'on'; if (!there || there.rev < st.d.rev) push();
      };
      if (st.inMatch) st.afterMatch = settle; else settle();
    } catch (e) { /* the local save still works */ }
  }
  TB.store = st;
  if (typeof module !== 'undefined') module.exports = st;
})(typeof window !== 'undefined' ? window : globalThis);
