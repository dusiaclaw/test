// Rules engine. No DOM. All state is plain JSON (cheap to clone for the AI);
// everything that changes the table is a generator that yields one event per
// visible change, so the UI can animate it and tests can just drain it.
(function (root) {
  const TB = root.TB;
  const { CARDS, PHEN, PLACES } = TB;

  const DOG = 3;   // what Pickle adds to the side he sits with
  const PAIRS = 2; // reactions between two groups, per side per place

  class Game {
    constructor(state) { this.s = state; }

    static create({ decks, curios = [null, null], seed = 1, quick = false, places, dog = true }) {
      const s = {
        rng: (seed >>> 0) || 1, uid: 1, turn: 0,
        plan: quick ? [2, 3, 5, 6] : [1, 2, 3, 4, 5, 6],
        moves: 0, kills: 0, over: false, winner: null, lanes: [], sides: [],
        dog: dog ? { l: 1, i: -1 } : null, // where Pickle is, and whose side he is on
      };
      const g = new Game(s);
      const pl = places || g.shuffle(Object.keys(PLACES)).slice(0, 3);
      s.lanes = pl.map(p => ({ place: p, shown: false, closed: false, cards: [[], []], extra: [0, 0], did: [{}, {}], drew: [false, false], full: false }));
      s.sides = decks.map((d, i) => ({
        deck: g.shuffle(d.slice()), hand: [], energy: 0, nextEnergy: 0, cheap: 0, nextCheap: 0,
        curio: curios[i] || null, phen: 0, choir: 0,
        stat: { moves: 0, freezes: 0, kills: 0, phens: [], played: { kitchen: 0, fence: 0, road: 0, choir: 0, office: 0 } },
      }));
      s.sides.forEach((sd, i) => { const n = (quick ? 4 : 3) + (sd.curio === 'whistle' ? 1 : 0); for (let k = 0; k < n; k++) g.drawOne(i); });
      return g;
    }

    clone() { return new Game(JSON.parse(JSON.stringify(this.s))); }

    // --- helpers -----------------------------------------------------------
    rnd() { // mulberry32, state kept in s so clones and replays agree
      let t = (this.s.rng = (this.s.rng + 0x6D2B79F5) >>> 0);
      t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    pick(a) { return a.length ? a[Math.floor(this.rnd() * a.length)] : null; }
    shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    get last() { return this.s.turn >= this.s.plan.length; }
    make(id, own) { const c = CARDS[id]; return { uid: this.s.uid++, id, own, base: c.power, bonus: 0, frozen: false, up: false, moved: 0 }; }
    drawOne(i) { const sd = this.s.sides[i]; if (!sd.deck.length || sd.hand.length >= 7) return null; const c = this.make(sd.deck.pop(), i); sd.hand.push(c); return c; }
    cap(l) { return this.s.lanes[l].place === 'shop' && this.s.lanes[l].shown ? 2 : 4; }
    room(l, i) { return this.cap(l) - this.s.lanes[l].cards[i].length; }
    canPlay(l, i) { return !this.s.lanes[l].closed && this.room(l, i) > 0; }
    cost(c) { const k = CARDS[c.id].cost, cheap = this.s.sides[c.own].cheap; return cheap ? Math.max(Math.min(1, k), k - cheap) : k; }
    up(l, i) { return this.s.lanes[l].cards[i].filter(c => c.up); }
    laneOf(c) { return this.s.lanes.findIndex(L => L.cards[c.own].some(x => x.uid === c.uid)); }
    has(l, i, id) { return this.up(l, i).some(c => c.id === id && !c.frozen); }
    newest(list) { return list.length ? list[list.length - 1] : null; }
    strongest(l, i) { return this.up(l, i).reduce((b, c) => !b || this.pow(c, l) > this.pow(b, l) ? c : b, null); }
    weakest(l, i, not) { return this.up(l, i).filter(c => c !== not).reduce((b, c) => !b || this.pow(c, l) < this.pow(b, l) ? c : b, null); }
    all(i) { return [0, 1, 2].flatMap(l => this.up(l, i)); }
    next(l, i) { for (const d of [1, 2]) { const n = (l + d) % 3; if (this.room(n, i) > 0) return n; } return -1; }

    pow(c, l = this.laneOf(c)) {
      if (l < 0) return c.base + c.bonus;
      const L = this.s.lanes[l], d = CARDS[c.id], me = c.own, en = 1 - me;
      let p = c.base + c.bonus;
      if (!c.frozen) {
        if (c.id === 's5' && this.up(l, me).length === 1) p += 3;
        if (c.id === 's8') p += 2 * this.up(l, en).length;
        if (c.id === 'r8' && this.up(l, me).some(x => CARDS[x.id].el === 'kitchen')) p += 2;
        if (c.id === 'w8') p += this.s.moves;
      } else if (!this.has(l, me, 'r3')) p -= 2;
      for (const x of this.up(l, me)) if (x.id === 's9' && !x.frozen && x !== c) p += 2;
      if (L.shown) {
        if (L.place === 'stop' && (d.el === 'fence' || d.el === 'road')) p += 1;
        if (L.place === 'hall' && d.el === 'choir') p -= 2;
        if (L.place === 'tower' && d.cost >= 4) p += 2;
        if (L.place === 'chapel') p += d.el === 'choir' ? 1 : -1;
      }
      return p;
    }
    total(l, i) {
      const L = this.s.lanes[l];
      let t = L.extra[i]; for (const c of this.up(l, i)) t += this.pow(c, l);
      for (const c of this.up(l, i)) if (c.id === 's10' && !c.frozen) t *= 2;
      const d = this.s.dog; if (d && d.l === l && d.i === i) t += DOG;
      return t;
    }
    leader(l) { const d = this.total(l, 0) - this.total(l, 1); return d > 0 ? 0 : d < 0 ? 1 : -1; }
    standing() {
      let w = [0, 0], t = [0, 0];
      for (let l = 0; l < 3; l++) { const k = this.leader(l); if (k >= 0) w[k]++; t[0] += this.total(l, 0); t[1] += this.total(l, 1); }
      const win = w[0] !== w[1] ? (w[0] > w[1] ? 0 : 1) : t[0] !== t[1] ? (t[0] > t[1] ? 0 : 1) : -1;
      return { places: w, totals: t, winner: win };
    }

    // --- mutations ---------------------------------------------------------
    *add(c, n, why) {
      const l = this.laneOf(c); if (l < 0 || !n) return;
      if (n < 0 && this.has(l, c.own, 'r3')) { yield { k: 'block', c, l }; return; }
      c.bonus += n; yield { k: 'pow', c, l, n, why };
    }
    *place(l, i, n) { this.s.lanes[l].extra[i] += n; yield { k: 'extra', l, i, n }; }
    safe(c, l) { return this.has(l, c.own, 'f6'); }
    *freeze(c, by) {
      const l = this.laneOf(c); if (l < 0 || c.frozen) return;
      const L = this.s.lanes[l];
      if ((L.shown && L.place === 'hall') || (by !== c.own && this.safe(c, l))) { yield { k: 'block', c, l }; return; }
      c.frozen = true; this.s.sides[by].stat.freezes++; yield { k: 'freeze', c, l };
    }
    *destroy(c, by) {
      const l = this.laneOf(c); if (l < 0) return;
      if (by !== c.own && this.safe(c, l)) { yield { k: 'block', c, l }; return; }
      yield { k: 'kill', c, l };
      const a = this.s.lanes[l].cards[c.own]; a.splice(a.indexOf(a.find(x => x.uid === c.uid)), 1);
      this.s.kills++; this.s.sides[by].stat.kills++;
      yield { k: 'gone', c, l };
      for (const i of [0, 1]) for (const x of this.all(i)) if (x.id === 't2' && !x.frozen) yield* this.add(x, 2);
      if (c.id === 't7' && !c.frozen) for (const x of this.all(c.own)) yield* this.add(x, 2);
    }
    *move(c, to, by) {
      const l = this.laneOf(c); if (l < 0 || to < 0 || to === l || this.room(to, c.own) <= 0) return false;
      if (c.frozen || (by !== c.own && this.safe(c, l))) { yield { k: 'block', c, l }; return false; }
      const a = this.s.lanes[l].cards[c.own]; a.splice(a.findIndex(x => x.uid === c.uid), 1);
      this.s.lanes[to].cards[c.own].push(c);
      c.moved++; this.s.moves++; this.s.sides[c.own].stat.moves++;
      yield { k: 'move', c, l: to, from: l };
      if (c.id === 'w2') yield* this.add(c, 3);
      if (c.moved === 1 && this.s.sides[c.own].curio === 'bell') yield* this.add(c, 1);
      yield* this.arrive(c, to);
      yield* this.react(to, c.own);
      return true;
    }
    *spawn(id, l, i) {
      if (this.room(l, i) <= 0) return;
      const c = this.make(id, i); c.up = true; this.s.lanes[l].cards[i].push(c);
      yield { k: 'spawn', c, l }; yield* this.arrive(c, l); yield* this.react(l, i);
    }
    *arrive(c, l) {
      for (const x of this.up(l, 1 - c.own)) if (x.id === 'f4' && !x.frozen) yield* this.add(c, -1);
      const L = this.s.lanes[l];
      if (L.shown && L.place === 'pitch' && !L.full && this.up(l, c.own).length === 4) { L.full = true; yield { k: 'placefx', l }; yield* this.place(l, c.own, 4); }
    }
    // Pickle follows food: at the end of each turn he goes to the side of a place
    // with the most Kitchen cards. On a tie he stays, or waits in the middle.
    *walkDog() {
      const d = this.s.dog; if (!d) return;
      const food = (l, i) => this.up(l, i).filter(c => CARDS[c.id].el === 'kitchen').length;
      let best = 0, at = []; for (let l = 0; l < 3; l++) for (const i of [0, 1]) { const n = food(l, i); if (n > best) { best = n; at = [[l, i]]; } else if (n && n === best) at.push([l, i]); }
      if (at.length !== 1) { if (!at.length || at.some(a => a[0] === d.l && a[1] === d.i)) return; const pl = [...new Set(at.map(a => a[0]))]; if (d.i < 0 && !(pl.length === 1 && pl[0] !== d.l)) return; at = [[pl.length === 1 ? pl[0] : d.l, -1]]; }
      const [l, i] = at[0]; if (d.l === l && d.i === i) return;
      d.l = l; d.i = i; yield { k: 'dog', l, i };
    }
    *draw(i) { const c = this.drawOne(i); if (c) yield { k: 'draw', c, i }; }

    full(l, i) { return Object.keys(this.s.lanes[l].did[i]).filter(k => PHEN[k].pair).length >= PAIRS; }
    // Events for side i at place l: each once, and at most two pairs, so the
    // order you lay cards in decides which ones you get.
    *react(l, i) {
      const L = this.s.lanes[l], sd = this.s.sides[i];
      for (let guard = 0; guard < 14; guard++) {
        const els = this.up(l, i).map(c => CARDS[c.id].el), set = new Set(els);
        const key = Object.keys(PHEN).find(k => {
          if (L.did[i][k]) return false; const p = PHEN[k];
          if (p.pair) return !this.full(l, i) && set.has(p.pair[0]) && set.has(p.pair[1]);
          if (p.same) return [...set].some(e => els.filter(x => x === e).length >= p.same);
          return set.size >= p.diff;
        });
        if (!key) return;
        L.did[i][key] = 1; sd.phen++; sd.stat.phens.push(key);
        const times = L.shown && L.place === 'radio' ? 2 : 1;
        for (let t = 0; t < times; t++) {
          yield { k: 'phen', key, l, i, again: t > 0 };
          yield* this.phen(key, l, i);
        }
        if (sd.phen === 1 && sd.curio === 'glass') { yield { k: 'curio', i }; yield* this.place(l, i, 2); }
      }
    }
    *phen(key, l, i) {
      const e = 1 - i;
      switch (key) {
        case 'nameday': for (const c of this.up(l, i)) yield* this.add(c, 1); break;
        case 'picnic': yield* this.draw(i); yield* this.place(l, i, 1); break;
        case 'eve': for (const c of this.all(i)) if (c.frozen) { c.frozen = false; yield { k: 'eve', c, l: this.laneOf(c) }; } yield* this.place(l, i, 2); break;
        case 'health': { const c = this.strongest(l, e); if (c) yield* this.add(c, -3); break; }
        case 'chase': { const c = this.weakest(l, e); if (c) { yield* this.add(c, -1); yield* this.move(c, this.next(l, e), i); } break; }
        case 'shame': for (const c of this.up(l, e)) yield* this.add(c, -1); break;
        case 'letter': yield* this.place(l, i, 3); break;
        case 'march': { const c = this.strongest(l, e); if (c) yield* this.freeze(c, i); break; }
        case 'works': { const c = this.weakest(l, e); if (c && this.pow(c, l) <= 2) yield* this.destroy(c, i); break; }
        case 'speech': for (let n = 0; n < 3; n++) { const c = this.pick(this.up(n, e)); if (c) yield* this.add(c, -1); } break;
        case 'family': yield* this.place(l, i, 4); break;
        case 'wedding': yield* this.place(l, i, 5); break;
      }
    }

    // --- card Reveals ------------------------------------------------------
    *reveal(c, l) {
      const i = c.own, e = 1 - i, fx = REVEAL[c.id];
      if (!fx) return;
      if (this.has(l, e, 'r9')) { yield { k: 'block', c, l }; return; }
      const L = this.s.lanes[l], n = L.shown && L.place === 'culture' ? 2 : 1;
      for (let k = 0; k < n; k++) { if (this.laneOf(c) < 0) return; yield { k: 'act', c, l }; yield* fx.call(this, c, this.laneOf(c), i, e); }
    }

    // --- turn structure ----------------------------------------------------
    *start() {
      const s = this.s; s.turn++;
      if (s.turn === 1) for (const [i, sd] of s.sides.entries()) if (sd.curio === 'phone') { yield { k: 'curio', i }; yield* this.spawn('rumour', Math.floor(this.rnd() * 3), i); }
      const L = s.lanes[s.turn - 1];
      if (s.turn <= 3 && L && !L.shown) {
        L.shown = true; yield { k: 'place', l: s.turn - 1 };
        // Two spaces only: anything already here beyond that stays put.
      }
      for (const [i, sd] of s.sides.entries()) {
        sd.energy = Math.max(0, s.plan[s.turn - 1] + sd.nextEnergy + (sd.curio === 'hen' && s.turn === 2 ? 1 : 0) + (sd.curio === 'lantern' && this.last ? 1 : 0));
        sd.nextEnergy = 0; sd.cheap = sd.nextCheap; sd.nextCheap = 0;
        yield* this.draw(i);
      }
      if (this.last) for (const i of [0, 1]) {
        for (const c of this.all(i)) if (c.id === 'f9' && !c.frozen) yield* this.add(c, 6);
        if (s.sides[i].curio === 'shoe' && [0, 1, 2].filter(l => this.leader(l) === 1 - i).length >= 2) { yield { k: 'curio', i }; for (const c of this.all(i)) yield* this.add(c, 1); }
      }
      yield { k: 'ready' };
    }

    // plays: [{uid, l}] in order. Returns those accepted.
    commit(i, plays) {
      const sd = this.s.sides[i], ok = [];
      for (const p of plays) {
        const c = sd.hand.find(x => x.uid === p.uid); if (!c) continue;
        const k = this.cost(c);
        if (k > sd.energy || !this.canPlay(p.l, i)) continue;
        sd.energy -= k; sd.hand.splice(sd.hand.indexOf(c), 1); c.up = false;
        this.s.lanes[p.l].cards[i].push(c); ok.push(c);
      }
      return ok;
    }

    *resolve() {
      const st = this.standing(); let first = st.winner; if (first < 0) first = this.rnd() < .5 ? 0 : 1;
      yield { k: 'order', first };
      for (const i of [first, 1 - first]) {
        const q = this.s.lanes.flatMap(L => L.cards[i].filter(c => !c.up)).sort((a, b) => (a.seq || a.uid) - (b.seq || b.uid));
        for (const c of q) {
          const l = this.laneOf(c); if (l < 0) continue;
          // a card counts as newest from the moment it is turned over
          const a = this.s.lanes[l].cards[i]; a.splice(a.indexOf(c), 1); const at = a.findIndex(x => !x.up); a.splice(at < 0 ? a.length : at, 0, c);
          c.up = true; const el = CARDS[c.id].el; this.s.sides[i].stat.played[el]++;
          yield { k: 'flip', c, l };
          yield* this.arrive(c, l);
          if (el === 'choir' && this.s.sides[i].curio === 'fork' && !this.s.sides[i].choir++) { yield { k: 'curio', i }; yield* this.add(c, 2); }
          yield* this.reveal(c, l);
          const now = this.laneOf(c); if (now >= 0) yield* this.react(now, i);
          const L = this.s.lanes[l];
          if (L.shown && L.place === 'post' && !L.drew[i]) { L.drew[i] = true; yield { k: 'placefx', l }; yield* this.draw(i); }
        }
      }
      // end of turn
      for (const i of [first, 1 - first]) for (const c of this.all(i)) {
        const l = this.laneOf(c); if (l < 0 || c.frozen) continue;
        if (c.id === 's2') yield* this.add(c, 1);
        if (c.id === 'f3') yield* this.add(c, -1);
        if (c.id === 'r2') { const x = this.pick(this.up(l, i).filter(y => y !== c)); if (x) yield* this.add(x, 1); }
        if (c.id === 'w3' && (yield* this.move(c, this.next(l, i), i))) yield* this.add(c, 1);
        if (c.id === 'w10') {
          let to = -1, worst = 0;
          for (let n = 0; n < 3; n++) { const d = this.total(n, i) - this.total(n, 1 - i); if (n !== l && d < worst && this.room(n, i) > 0) { worst = d; to = n; } }
          if (to >= 0 && (yield* this.move(c, to, i))) yield* this.add(c, 1);
        }
      }
      const crossing = [];
      for (let l = 0; l < 3; l++) {
        const L = this.s.lanes[l]; if (!L.shown) continue;
        if (L.place === 'garden') for (const i of [0, 1]) for (const c of this.up(l, i)) if (CARDS[c.id].el === 'kitchen') yield* this.add(c, 1);
        if (L.place === 'cross') for (const i of [first, 1 - first]) { const c = this.newest(this.up(l, i)); if (c) crossing.push([c, l]); }
      }
      for (const [c, l] of crossing) if (this.laneOf(c) === l) yield* this.move(c, this.next(l, c.own), c.own);
      yield* this.walkDog();
      if (this.last) { this.s.over = true; this.s.winner = this.standing().winner; }
      yield { k: 'end' };
    }
  }

  const REVEAL = {
    *s1(c, l, i) { for (const x of this.up(l, i)) if (x !== c) yield* this.add(x, 1); },
    *s3(c, l, i) { const x = this.newest(this.up(l, i).filter(y => y !== c)); if (x) yield* this.add(x, 2); },
    *s6(c, l, i, e) { const x = this.strongest(l, e); if (x) yield* this.add(c, Math.max(0, this.pow(x, l) - this.pow(c, l))); },
    *s7(c, l, i, e) { for (const x of this.up(l, e)) yield* this.add(x, -1); for (const x of this.up(l, i)) if (x !== c && CARDS[x.id].el === 'kitchen') yield* this.add(x, 1); },
    *r1(c, l, i) { for (const n of [0, 1, 2]) if (n !== l && this.canPlay(n, i)) yield* this.spawn('rumour', n, i); },
    *r5(c, l, i) { for (const n of [0, 1, 2]) if (this.canPlay(n, i)) yield* this.spawn('rumour', n, i); for (const x of this.all(i)) if (x.id === 'rumour') yield* this.add(x, 1); },
    *r6(c, l, i, e) { let n = 0; for (const x of [...this.up(l, i), ...this.up(l, e)]) if (x !== c && CARDS[x.id].cost <= 1) { yield* this.destroy(x, i); if (this.laneOf(x) < 0) n++; } yield* this.add(c, n); },
    *r7(c, l, i, e) { const a = this.up(l, i); const x = a[a.indexOf(c) - 1]; if (x && x.id !== 'r7' && REVEAL[x.id]) { yield { k: 'act', c: x, l }; yield* REVEAL[x.id].call(this, x, l, i, e); } },
    *r10(c, l, i) { yield* this.add(c, this.all(i).filter(x => x !== c && CARDS[x.id].el === 'fence').length); },
    *w1(c, l, i) { const x = this.newest(this.up(l, i).filter(y => y !== c)); if (x && (yield* this.move(x, this.next(l, i), i))) yield* this.add(x, 2); },
    *w4(c, l, i, e) { const x = this.newest(this.up(l, e)); if (x) yield* this.move(x, this.next(l, e), i); },
    *w5(c, l, i) { this.s.sides[i].nextCheap = 1; yield { k: 'boon', c, l }; },
    *w6(c, l, i) { yield* this.add(c, 2 * [0, 1, 2].filter(n => this.leader(n) === 1 - i).length); },
    *w7(c, l, i) { for (const n of [0, 1, 2]) if (n !== l) { const x = this.newest(this.up(n, i)); if (x && (yield* this.move(x, l, i))) yield* this.add(x, 1); } },
    *w9(c, l, i) { for (const x of this.all(i)) if (this.laneOf(x) !== l) yield* this.add(x, x.moved ? 2 : 1); },
    *f1(c, l, i, e) { const x = this.newest(this.up(l, e).filter(y => !y.frozen)); if (x) yield* this.freeze(x, i); },
    *f2(c, l, i, e) { for (const x of this.up(l, e)) yield* this.add(x, -1); },
    *f7(c, l, i, e) { for (const x of this.up(l, e)) yield* this.freeze(x, i); },
    *f8(c, l, i, e) { for (const x of this.all(e)) if (x.frozen) yield* this.add(x, -2); },
    *f10(c, l) { this.s.lanes[l].closed = true; yield { k: 'close', l }; },
    *t1(c, l, i, e) { const x = this.pick(this.up(l, e)); if (x) yield* this.add(x, -2); },
    *t3(c, l, i, e) { const x = this.weakest(l, e); if (x && this.pow(x, l) <= 3) yield* this.destroy(x, i); },
    *t4(c, l, i) { const x = this.weakest(l, i, c); if (x) { yield* this.destroy(x, i); yield* this.add(c, 4); } },
    *t5(c, l, i) { this.s.sides[i].nextEnergy += 1; yield { k: 'boon', c, l }; },
    *t8(c, l, i, e) { this.s.sides[e].nextEnergy -= 1; yield { k: 'boon', c, l }; },
    *t9(c, l, i, e) { for (const x of [...this.up(l, i), ...this.up(l, e)]) if (x !== c) { const to = this.pick([0, 1, 2].filter(n => n !== l && this.room(n, x.own) > 0)); if (to !== null) yield* this.move(x, to, i); } },
    *t10(c, l, i, e) { for (const n of [0, 1, 2]) { const x = this.strongest(n, e); if (x) yield* this.add(x, -3); } },
  };

  Game.drain = gen => { const out = []; for (const e of gen) out.push(e); return out; };
  TB.Game = Game; TB.REVEAL = REVEAL;
  if (typeof module !== 'undefined') module.exports = Game;
})(typeof window !== 'undefined' ? window : globalThis);
