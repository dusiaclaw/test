// Everything outside a match: home, cards, market, almanac, settings.
(function () {
  const TB = window.TB, { CARDS, ALL, RARITY, EL, PHEN, KEEPERS, CURIOS, COVERS, FINISH, BUNDLES, $, $$, esc, h, sfx, fx } = TB, st = TB.store;
  const mid = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const calm = () => st.set.motion === 'calm', ember = '<i class="ember" aria-hidden="true"></i>';
  const pay = n => `<span class="pay">${ember}${n}</span>`;
  const S = {}; let cur = 'home', deckEdit = null, filt = { el: '', own: 'all', sort: 'cost' }, frontPick = 'sun', selling = false;
  const NAV = [['home', 'Play'], ['cards', 'Cards'], ['market', 'Market'], ['almanac', 'Almanac'], ['settings', 'Settings']];

  TB.go = (to, keep) => {
    if (TB.match.active()) return; cur = S[to] ? to : 'home'; document.body.classList.remove('in-match'); fx.weather([]); TB.ambience(0, 0);
    const y = scrollY; $('#screen').innerHTML = ''; S[cur](); TB.chrome(); if (!keep) scrollTo(0, 0); else scrollTo(0, y);
    if (!keep && !calm()) $('#screen').animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: 'ease-out' });
  };
  TB.chrome = () => {
    const news = { home: st.d.errands.some(e => st.errand(e).done), cards: Object.keys(st.d.isNew).length > 0 };
    $('#nav').innerHTML = NAV.map(([k, n]) => `<button data-go="${k}" class="${k === cur ? 'on' : ''}" ${k === cur ? 'aria-current="page"' : ''}><span class="n-i n-${k}">${navIcon[k]}</span>${n}${news[k] ? '<i class="dot"></i>' : ''}</button>`).join('');
    $('#purse').innerHTML = `${ember}<b>${st.d.embers}</b><span class="sr">embers</span>`;
  };
  const navIcon = { home: '<svg viewBox="0 0 24 24"><path d="M12 3C16 8 17 11 14 14V21H10V14C7 11 8 8 12 3Z"/></svg>', cards: '<svg viewBox="0 0 24 24"><path d="M4 7L13 4L18 17L9 20ZM15 5L21 6L19 16"/></svg>', market: '<svg viewBox="0 0 24 24"><path d="M3 10L5 4H19L21 10ZM5 10V20H19V10M9 20V14H15V20"/></svg>', almanac: '<svg viewBox="0 0 24 24"><path d="M12 6Q8 3 3 5V19Q8 17 12 20Q16 17 21 19V5Q16 3 12 6ZV20"/></svg>', settings: '<svg viewBox="0 0 24 24"><path d="M4 7H20M4 12H20M4 17H20M8 5V9M16 10V14M10 15V19"/></svg>' };
  document.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { sfx('tap'); TB.closeDialog(); deckEdit = null; TB.go(b.dataset.go); } });

  // --- home ----------------------------------------------------------------
  const deckOk = (d = st.d.decks[st.d.deck]) => d.cards.length === 12;
  const more = d => { const n = 12 - d.cards.length; return n === 1 ? '1 more card' : `${n} more cards`; };
  const isOpen = i => i === 0 || !!st.d.beaten[KEEPERS[i - 1].id];
  S.home = () => {
    const d = st.d, nx = KEEPERS.findIndex(k => !d.beaten[k.id]), k = KEEPERS[nx < 0 ? KEEPERS.length - 1 : nx], saved = st.loadMatch(), dk = d.decks[d.deck];
    $('#screen').append(h(`<div class="home">
      <section class="hero"><div class="h-box"><div class="h-draw">${HERO}</div><div class="h-strike"></div></div>
        <div class="h-t"><h1>Tempo Brutto</h1><p>Collect the weather. Keep it in matchboxes. Let it out on people.</p>
        ${saved ? `<button class="btn go xl" id="resume">Resume your match</button>` : ''}
        <button class="btn ${saved ? 'ghost' : 'go'} xl" id="next">${nx < 0 ? 'Play The Weatherman again' : `Play ${esc(k.name)}`}</button>
        <button class="btn ghost xl" id="street">Street match</button>
        <p class="h-deck">Playing with <button class="lk" data-go="cards">${esc(dk.name)}</button>${deckOk() ? '' : `, which needs ${more(dk)}`}. <button class="lk" id="rules">How to play</button></p></div></section>
      <section class="band errands"><h2>Errands</h2><div class="e-list">${d.errands.map((e, i) => { const q = st.errand(e); return `<div class="errand ${q.done ? 'done' : ''}"><div><b>${esc(q.text)}</b><div class="bar"><i style="width:${100 * e.got / e.n}%"></i></div></div>${q.done ? `<button class="btn sm" data-claim="${i}">Collect ${pay(q.pay)}</button>` : `<span class="e-n">${e.got} of ${e.n}</span>${pay(q.pay)}`}</div>`; }).join('')}</div></section>
      <section class="band road"><h2>The keepers' road</h2><p>Beat a keeper to win their favourite card. After that it can turn up at the market.</p><div class="r-strip">${KEEPERS.map((x, i) => `<button class="kp el-${x.el} ${d.beaten[x.id] ? 'done' : isOpen(i) ? 'next' : 'shut'}" data-k="${i}"><span class="pic">${TB.art('keeper', x.id)}</span><b>${isOpen(i) ? esc(x.name) : 'Further on'}</b><span>${d.beaten[x.id] ? 'Beaten' : isOpen(i) ? 'Waiting' : 'Locked'}</span></button>`).join('')}</div></section></div>`));
    const play = o => { if (!deckOk()) { TB.toast(`Your deck needs ${more(dk)}.`); deckEdit = d.deck; return TB.go('cards'); } if (st.loadMatch()) return TB.dialog(`<h2>Start a new match?</h2><p>You have a match in progress. Starting another one drops it, without a penalty.</p><div class="row"><button class="btn" id="yn">Start new match</button><button class="btn ghost" data-close>Keep it</button></div>`).querySelector('#yn').addEventListener('click', () => { TB.closeDialog(); st.saveMatch(null); TB.match.begin(o); }); TB.match.begin(o); };
    const kOpp = x => ({ keeper: x.id, name: x.name, what: x.what, el: x.el, skill: x.skill, deck: x.deck, curio: x.curio, cover: x.cover, hi: x.hi, win: x.win, lose: x.lose });
    if (saved) $('#resume').onclick = () => TB.match.resume();
    $('#next').onclick = () => play(kOpp(k)); $('#street').onclick = () => play(street()); $('#rules').onclick = TB.rules;
    $$('[data-claim]').forEach(b => b.onclick = () => { const p = mid(b), n = st.claim(+b.dataset.claim); if (n) { sfx('coin'); fx.fly(p, mid($('#purse')), 10); TB.go('home', true); } });
    $$('[data-k]').forEach(b => b.onclick = () => { const i = +b.dataset.k, x = KEEPERS[i]; if (!isOpen(i)) return TB.toast(`Beat ${KEEPERS[i - 1].name} first.`); const el = TB.dialog(`<div class="big keeper"><span class="pic el-${x.el}">${TB.art('keeper', x.id)}</span><div class="big-t"><h2>${esc(x.name)}</h2><p>${esc(x.what)}</p>${x.curio ? `<p>Carries a <b>${CURIOS[x.curio].name}</b>: ${esc(CURIOS[x.curio].text)}</p>` : ''}<p>${d.beaten[x.id] ? 'Beaten. Rematches pay the normal rate.' : `First win: <b>${esc(CARDS[x.prize].name)}</b>, ${RARITY[CARDS[x.prize].rar].name.toLowerCase()}, and 60 embers.`}</p></div></div><div class="row"><button class="btn go" id="kgo">${d.beaten[x.id] ? 'Play a rematch' : 'Play'}</button></div>`); $('#kgo', el).onclick = () => { TB.closeDialog(); play(kOpp(x)); }; });
    const cur = $('.kp.next'); if (cur) { const s = $('.r-strip'); s.scrollLeft = cur.offsetLeft - s.clientWidth / 2 + 60; }
  };
  // Street rivals scale with how many matches you have won
  function street() {
    const lv = Math.min(1, st.d.stat.wins / 45), w = { c: 10, u: 3 + 7 * lv, r: 1 + 6 * lv, l: lv > .5 ? 1.500 : 0 }, els = Object.keys(EL).sort(() => Math.random() - .5), mains = els.slice(0, 2), deck = [];
    while (deck.length < 12) { const p = ALL.filter(c => !deck.includes(c) && (deck.length > 8 || mains.includes(CARDS[c].el)) && deck.filter(x => CARDS[x].cost === CARDS[c].cost).length < 4); let t = p.reduce((s, c) => s + w[CARDS[c].rar], 0) * Math.random(); for (const c of p) if ((t -= w[CARDS[c].rar]) <= 0) { deck.push(c); break; } }
    return { name: TB.RIVALS[Math.floor(Math.random() * TB.RIVALS.length)], what: `Seems fond of ${EL[mains[0]].name} and ${EL[mains[1]].name}.`, el: mains[0], skill: .35 + .6 * lv, deck, cover: 'stripe' };
  }

  // --- cards: collection and decks -----------------------------------------
  const sorts = { cost: (a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].power - CARDS[b].power, rarity: (a, b) => 'lruc'.indexOf(CARDS[a].rar) - 'lruc'.indexOf(CARDS[b].rar), name: (a, b) => CARDS[a].name.localeCompare(CARDS[b].name) };
  S.cards = () => {
    const d = st.d, ed = deckEdit !== null, dk = d.decks[d.deck];
    const list = ALL.filter(c => (!filt.el || CARDS[c].el === filt.el) && (filt.own === 'all' || (filt.own === 'have') === !!d.own[c])).sort(sorts[filt.sort]);
    const curve = [1, 2, 3, 4, 5, 6].map(n => dk.cards.filter(c => CARDS[c].cost === n).length), mx = Math.max(3, ...curve);
    $('#screen').append(h(`<div class="cards ${ed ? 'editing' : ''}">
      <section class="deckbar"><div class="tabs" role="tablist">${d.decks.map((k, i) => `<button role="tab" aria-selected="${i === d.deck}" class="${i === d.deck ? 'on' : ''}" data-deck="${i}">${esc(k.name)} <span>${k.cards.length}/12</span></button>`).join('')}</div>
        <div class="d-row"><div class="d-cards">${Array.from({ length: 12 }, (_, i) => { const c = dk.cards.slice().sort(sorts.cost)[i]; return c ? TB.cardHTML(c, { tag: 'button', fin: d.fin[c], cls: 'mini', attr: `data-c="${c}" data-in="1" aria-label="${esc(CARDS[c].name)}"` }) : '<span class="slot"></span>'; }).join('')}</div>
        <div class="d-side"><div class="curve" role="img" aria-label="Cards by cost">${curve.map((n, i) => `<span><i style="height:${100 * n / mx}%"></i><b>${i + 1}</b></span>`).join('')}</div>
        <div class="d-btns">${ed ? '<button class="btn sm" id="done">Done</button><button class="btn sm ghost" id="fill">Fill for me</button><button class="btn sm ghost" id="clear">Empty</button><button class="btn sm ghost" id="ren">Rename</button>' : '<button class="btn sm" id="edit">Edit deck</button><button class="btn sm ghost" id="kit">Curio and cover</button>'}</div></div></div></section>
      <section class="coll"><div class="c-head"><h1>${ed ? 'Tap cards to add or remove' : `${st.count()} of ${ALL.length} cards`}</h1><div class="chips">${['', ...Object.keys(EL)].map(e => `<button class="chip ${e ? 'el-' + e : ''} ${filt.el === e ? 'on' : ''}" data-el="${e}" aria-pressed="${filt.el === e}">${e ? TB.ICON[e] + EL[e].name : 'All'}</button>`).join('')}</div>
        <div class="selects"><label>Show <select id="fown"><option value="all">all cards</option><option value="have">cards I have</option><option value="miss">missing cards</option></select></label><label>Sort by <select id="fsort"><option value="cost">cost</option><option value="rarity">rarity</option><option value="name">name</option></select></label></div></div>
      <div class="grid">${list.map(c => { const n = d.own[c] || 0, k = CARDS[c]; return n ? TB.cardHTML(c, { tag: 'button', fin: d.fin[c], cls: ed && dk.cards.includes(c) ? 'in' : '', attr: `data-c="${c}" aria-label="${esc(k.name)}, ${n} owned"`, extra: `${n > 1 ? `<span class="c-n">×${n}</span>` : ''}${d.isNew[c] ? '<span class="c-new">New</span>' : ''}` }) : TB.cardHTML(c, { tag: 'button', cls: 'miss', attr: `data-c="${c}" aria-label="${esc(k.name)}, missing"` }); }).join('') || '<p class="empty">Nothing here with these filters.</p>'}</div></section></div>`));
    $('#fown').value = filt.own; $('#fsort').value = filt.sort;
    $('#fown').onchange = e => { filt.own = e.target.value; TB.go('cards', true); }; $('#fsort').onchange = e => { filt.sort = e.target.value; TB.go('cards', true); };
    $$('[data-el]').forEach(b => b.onclick = () => { filt.el = b.dataset.el; TB.go('cards', true); });
    $$('[data-deck]').forEach(b => b.onclick = () => { d.deck = +b.dataset.deck; if (ed) deckEdit = d.deck; st.save(); TB.go('cards', true); });
    const on = (id, f) => { const b = $(id); if (b) b.onclick = f; };
    on('#edit', () => { deckEdit = d.deck; filt.own = 'have'; TB.go('cards', true); }); on('#done', () => { deckEdit = null; filt.own = 'all'; if (!deckOk()) TB.toast(`This deck still needs ${more(dk)}.`); TB.go('cards', true); });
    on('#clear', () => { dk.cards = []; st.save(); TB.go('cards', true); }); on('#fill', () => { autofill(dk); st.save(); sfx('lay'); TB.go('cards', true); });
    on('#ren', () => { const el = TB.dialog(`<h2>Rename deck</h2><form><label for="dn">Name</label><input id="dn" maxlength="22" value="${esc(dk.name)}"><div class="row"><button class="btn">Save name</button></div></form>`); $('#dn').select(); $('form', el).onsubmit = e => { e.preventDefault(); const v = $('#dn').value.trim(); if (v) { dk.name = v; st.save(); } TB.closeDialog(); TB.go('cards', true); }; });
    on('#kit', kit);
    $$('.cards .card').forEach(b => b.onclick = () => { const c = b.dataset.c; if (!ed) return detail(c); if (!d.own[c]) return detail(c); if (dk.cards.includes(c)) { dk.cards = dk.cards.filter(x => x !== c); sfx('pick'); } else if (dk.cards.length >= 12) return TB.toast('A deck holds 12 cards. Remove one first.'); else { dk.cards.push(c); sfx('lay'); } st.save(); TB.go('cards', true); });
  };
  function autofill(dk) { // a sane curve, leaning on whatever is already in there
    const want = [0, 3, 3, 2, 2, 1, 1], val = c => ({ c: 1, u: 1.300, r: 1.500, l: 1.600 }[CARDS[c].rar]) + Math.random() * .5 + (dk.cards.some(x => CARDS[x].el === CARDS[c].el) ? .35 : 0);
    const pool = ALL.filter(c => st.d.own[c] && !dk.cards.includes(c)).map(c => [c, val(c)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    for (const strict of [1, 0]) for (const c of pool) { if (dk.cards.length >= 12) return; if (dk.cards.includes(c)) continue; if (!strict || dk.cards.filter(x => CARDS[x].cost === CARDS[c].cost).length < want[CARDS[c].cost]) dk.cards.push(c); }
  }
  function spark(id) { const p = st.d.market.p[id].slice(-12), W = 120, H = 34, lo = Math.min(...p) - .05, hi = Math.max(...p) + .05, q = p.map((v, i) => [i * W / (p.length - 1), H - (v - lo) / (hi - lo) * H]); const up = p[p.length - 1] >= p[0]; return `<svg class="spark ${up ? 'up' : 'dn'}" viewBox="-3 -4 ${W + 6} ${H + 8}" role="img" aria-label="Price over the last ${p.length} matches"><path d="M${q.map(a => a.map(n => n.toFixed(1)).join(' ')).join('L')}"/><circle cx="${q[q.length - 1][0]}" cy="${q[q.length - 1][1]}" r="3.500"/></svg>`; }
  function detail(c) {
    const d = st.d, n = d.own[c] || 0, sp = st.spare(c), lv = d.fin[c] || 0, nx = FINISH[lv + 1], k = CARDS[c]; delete d.isNew[c]; st.save();
    const lockK = k.lock && !d.beaten[k.lock] && KEEPERS.find(x => x.id === k.lock);
    const el = TB.dialog(TB.bigCard(c, lv, `<div class="own"><p>${n ? `You have ${n}${sp ? `, ${sp} spare` : ''}. Finish: ${FINISH[lv].name}.` : lockK ? `Beat ${esc(lockK.name)} to win it.` : 'Not in your collection yet. Look for it at the market or in bundles.'}</p>${st.set.prices === 'moving' && !lockK ? `<div class="pr">${spark(c)}<span>Market price ${pay(st.price(c))}</span></div>` : ''}
      <div class="row">${n && nx ? `<button class="btn sm" id="fuse" ${sp < nx.need ? 'disabled' : ''}>Make it ${nx.name} (${sp}/${nx.need} spares)</button>` : ''}${sp ? `<button class="btn sm ghost" id="sell">Sell a spare for ${pay(st.sellPrice(c))}</button>` : ''}</div></div>`), { onclose: () => { if (cur === 'cards' || cur === 'market') TB.go(cur, true); } });
    const f = $('#fuse', el), s = $('#sell', el);
    if (f) f.onclick = () => { if (st.fuse(c)) { sfx('legend'); const p = mid($('.card', el)); fx.sparks(p.x, p.y, 50); $('.card', el).className = TB.cardCls(c, st.d.fin[c]) + ' huge'; setTimeout(() => { if (el.isConnected) detail(c); }, 700); } };
    if (s) s.onclick = () => sell(c, s, () => detail(c));
  }
  function sell(c, b, then) { const p = mid(b), n = st.sell(c); if (!n) return; sfx('coin'); fx.fly(p, mid($('#purse')), 7); TB.toast(`Sold ${CARDS[c].name} for ${n} embers.`); feats(); TB.chrome(); then(); }
  function feats() { const g = st.checkFeats(); if (g.length) { st.save(); TB.toast(`${CURIOS[g[0].curio].name} found! It is in your almanac.`); sfx('find'); } }
  function kit() {
    const d = st.d, el = TB.dialog(`<h2>Curio</h2><p>Carry one into every match.</p><div class="pick">${d.curios.length ? d.curios.map(c => `<button class="curio ${d.curio === c ? 'on' : ''}" data-cu="${c}" aria-pressed="${d.curio === c}">${TB.art('curio', c)}<div><b>${esc(CURIOS[c].name)}</b><span>${esc(CURIOS[c].text)}</span></div></button>`).join('') : '<p class="empty">None yet. The almanac lists what each one takes.</p>'}</div>
      <h2>Matchbox cover</h2><p>What the back of your cards looks like.</p><div class="covers">${Object.keys(COVERS).map(c => { const have = d.covers.includes(c), v = COVERS[c]; return `<button class="cov ${d.cover === c ? 'on' : ''} ${have ? '' : 'shut'}" data-cv="${c}" aria-pressed="${d.cover === c}"><span class="card down el-sun">${TB.cardBack(c)}</span><b>${esc(v.name)}</b><span>${have ? (d.cover === c ? 'In use' : 'Use') : v.price ? pay(v.price) : `Beat ${esc(KEEPERS.find(k => k.id === v.from).name)}`}</span></button>`; }).join('')}</div>`);
    $$('[data-cu]', el).forEach(b => b.onclick = () => { d.curio = d.curio === b.dataset.cu ? null : b.dataset.cu; st.save(); sfx('lay'); kit(); });
    $$('[data-cv]', el).forEach(b => b.onclick = () => { const c = b.dataset.cv, v = COVERS[c]; if (!d.covers.includes(c)) { if (!v.price) return TB.toast(`Beat ${KEEPERS.find(k => k.id === v.from).name} to unlock it.`); if (d.embers < v.price) return TB.toast(`You need ${v.price - d.embers} more embers.`); d.embers -= v.price; d.covers.push(c); sfx('coin'); TB.chrome(); } d.cover = c; st.save(); sfx('lay'); kit(); });
  }

  // --- market --------------------------------------------------------------
  S.market = () => {
    const d = st.d, m = d.market, mv = st.set.prices === 'moving', spares = ALL.filter(c => st.spare(c)).sort((a, b) => st.sellPrice(b) - st.sellPrice(a));
    const chg = id => { const p = m.p[id], a = p[p.length - 1], b = p[p.length - 2] || a; return Math.round((a / b - 1) * 100); };
    $('#screen').append(h(`<div class="market"><section class="awning"><div class="canopy"></div><h1>Night market</h1><p>${mv ? `Forecast: <b class="el-${m.front}">${TB.ICON[m.front]}${EL[m.front].name}</b> cards look set to ${m.dir > 0 ? 'rise' : 'fall'}. Prices move after every match, and forecasts are only mostly right.` : 'Prices are steady. You can turn moving prices on in settings.'}</p></section>
      <section class="stalls"><div class="s-grid">${m.stalls.map((o, i) => { const c = o.id, k = CARDS[c], p = st.price(c), q = chg(c); return `<div class="stall ${o.sold ? 'sold' : ''}">${TB.cardHTML(c, { tag: 'button', fin: 0, attr: `data-see="${c}" aria-label="Look at ${esc(k.name)}"`, extra: d.own[c] ? '' : '<span class="c-new">Missing</span>' })}<div class="s-t">${mv ? `${spark(c)}<span class="chg ${q >= 0 ? 'up' : 'dn'}">${q > 0 ? '+' : ''}${q}%</span>` : ''}</div><button class="btn sm" data-buy="${i}" ${o.sold ? 'disabled' : ''} ${d.embers < p ? 'data-poor="1"' : ''}>${o.sold ? 'Sold' : `Buy ${pay(p)}`}</button></div>`; }).join('')}</div><div class="row mid"><button class="btn ghost sm" id="reroll">New stalls ${pay(20)}</button><span>They also change after every match.</span></div></section>
      <section class="bundles"><h2>Matchbox bundles</h2><div class="b-grid">${Object.keys(BUNDLES).map(b => { const B = BUNDLES[b]; return `<div class="bundle b-${b} ${B.pick ? 'el-' + frontPick : ''}"><div class="bx"><div class="bx-l">${B.pick ? TB.ICON[frontPick] : b === 'gilt' ? TB.ICON.storm : TB.ICON.sun}<b>${B.name}</b></div><div class="bx-s"></div></div><p>${B.text}</p>${B.pick ? `<div class="chips tight">${Object.keys(EL).map(e => `<button class="chip el-${e} ${e === frontPick ? 'on' : ''}" data-front="${e}" aria-label="${EL[e].name}" aria-pressed="${e === frontPick}">${TB.ICON[e]}</button>`).join('')}</div>` : ''}<p class="odds">${Object.keys(B.odds).map(r => `${RARITY[r].name} ${Math.round(B.odds[r] * 100)}%`).join(', ')}</p><button class="btn" data-bundle="${b}">Open ${pay(B.price)}</button></div>`; }).join('')}</div><p class="note">Five bundles in a row never pass without a rare: ${d.pity >= 4 ? 'your next one holds one' : `at most ${4 - d.pity} more without`}. Legendary cards only appear once you have beaten their keeper.</p></section>
      <section class="spares"><h2>Sell spares</h2>${spares.length ? `<div class="sp-list">${spares.map(c => { const q = chg(c); return `<div class="sp el-${CARDS[c].el}"><span class="th">${TB.art('card', c)}</span><div><b>${esc(CARDS[c].name)}</b><span>${st.spare(c)} spare${mv ? `, <i class="chg ${q >= 0 ? 'up' : 'dn'}">${q > 0 ? '+' : ''}${q}%</i>` : ''}</span></div><button class="btn sm ghost" data-sell="${c}">Sell ${pay(st.sellPrice(c))}</button></div>`; }).join('')}</div>` : '<p class="empty">No spares yet. Second copies show up here, to sell or to turn into finishes.</p>'}</section></div>`));
    const poor = n => { TB.toast(`You need ${n - d.embers} more embers.`); sfx('block'); };
    $$('[data-see]').forEach(b => b.onclick = () => detail(b.dataset.see));
    $$('[data-buy]').forEach(b => b.onclick = () => { const i = +b.dataset.buy, o = m.stalls[i], p = st.price(o.id); if (d.embers < p) return poor(p); const c = b.closest('.stall').querySelector('.card'), P = mid(c); if (st.buy(i)) { sfx('coin'); fx.burst(CARDS[o.id].el, P.x, P.y, 26); TB.toast(`${CARDS[o.id].name} is yours.`); TB.go('market', true); } });
    $$('[data-sell]').forEach(b => b.onclick = () => sell(b.dataset.sell, b, () => TB.go('market', true)));
    $$('[data-front]').forEach(b => b.onclick = () => { frontPick = b.dataset.front; TB.go('market', true); });
    $('#reroll').onclick = () => { if (st.reroll()) { sfx('draw'); TB.go('market', true); } else poor(20); };
    $$('[data-bundle]').forEach(b => b.onclick = () => { const k = b.dataset.bundle; if (d.embers < BUNDLES[k].price) return poor(BUNDLES[k].price); openBundle(k, BUNDLES[k].pick ? frontPick : null); });
  };
  // Slide the drawer, then turn the cards over one by one
  function openBundle(k, el) {
    const got = st.openBundle(k, el); if (!got) return; TB.chrome(); sfx('drawer');
    const v = TB.dialog(`<div class="opening b-${k} ${el ? 'el-' + el : ''}"><div class="box"><div class="lid"><b>${BUNDLES[k].name}</b><i></i></div></div><div class="pulls">${got.map((g, i) => `<button class="pull" data-i="${i}" aria-label="Turn over card ${i + 1}">${TB.cardHTML(g.id, { cls: 'down', fin: 0, extra: TB.cardBack(st.d.cover) + (g.first ? '<span class="c-new">New</span>' : '') })}</button>`).join('')}</div><div class="row mid"><button class="btn" id="allup">Turn all</button></div></div>`, { cls: 'dark', onclose: () => TB.go('market', true) });
    const lid = $('.lid', v), pulls = $$('.pull', v); let left = got.length;
    if (!calm()) { $('.box', v).animate([{ transform: 'translateY(30px) rotate(-5deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 }); lid.animate([{ transform: 'none' }, { transform: 'none', offset: .3 }, { transform: 'translateX(-105%)' }], { duration: 900, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }); pulls.forEach((p, i) => p.animate([{ transform: 'translateY(-150px) scale(.35)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 640 + i * 110, fill: 'backwards', easing: 'cubic-bezier(.2,1.300,.4,1)' })); } else lid.style.opacity = 0;
    const turn = async i => {
      const p = pulls[i], c = $('.card', p); if (!c.classList.contains('down') || p.dataset.b) return; p.dataset.b = 1; const g = got[i], r = CARDS[g.id].rar, el = CARDS[g.id].el;
      if (!calm()) { if (r === 'r' || r === 'l') await c.animate([{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.080)' }, { transform: 'rotate(4deg) scale(1.120)' }, { transform: 'scale(1.150)' }], { duration: r === 'l' ? 900 : 480 }).finished; await c.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg)' }], { duration: 120 }).finished; }
      c.classList.remove('down'); if (!calm()) c.animate([{ transform: 'rotateY(-90deg)' }, { transform: 'none' }], { duration: 180 });
      sfx(r === 'l' ? 'legend' : r === 'r' ? 'find' : 'strike'); const m = mid(c); fx.burst(el, m.x, m.y, { c: 10, u: 20, r: 46, l: 90 }[r], r === 'l' ? 2 : 1); if (r === 'l') fx.confetti();
      p.append(h(`<span class="p-r r-${r}">${RARITY[r].name}</span>`)); p.setAttribute('aria-label', CARDS[g.id].name); if (--left === 0) { const b = $('#allup', v); if (b) { b.textContent = 'Done'; b.onclick = TB.closeDialog; } feats(); }
    };
    pulls.forEach((p, i) => p.onclick = () => turn(i)); $('#allup', v).onclick = async () => { for (let i = 0; i < pulls.length; i++) { turn(i); await new Promise(r => setTimeout(r, calm() ? 0 : 260)); } };
  }

  // --- almanac -------------------------------------------------------------
  S.almanac = () => {
    const d = st.d, s = d.stat, nP = Object.keys(d.phen).length;
    const who = p => p.pair ? p.pair.map(e => `<span class="el-${e}">${TB.ICON[e]}</span>`).join('') : p.same ? `<span class="q">?</span>`.repeat(3) : `<span class="q">?</span>`.repeat(4);
    $('#screen').append(h(`<div class="almanac"><section><h1>Phenomena</h1><p>Two different weathers of yours in the same place react. Each place has room for two reactions per side, and the rarest two come on top of that. You have seen ${nP} of 12.</p><div class="ph">${Object.keys(PHEN).map(k => { const p = PHEN[k], on = d.phen[k]; return `<div class="phen ${on ? '' : 'un'}"><div class="who">${on && !p.pair ? (p.same ? ['sun', 'sun', 'sun'] : ['sun', 'rain', 'wind', 'storm']).map(e => `<span class="el-${e}">${TB.ICON[e]}</span>`).join('') : who(p)}</div><b>${on ? esc(p.name) : 'Not seen yet'}</b><span>${on ? esc(p.text) : p.pair ? 'You know the ingredients.' : p.same ? 'Stubbornness might do it.' : 'Try putting everything in one place.'}</span></div>`; }).join('')}</div></section>
      <section><h1>Curios</h1><p>Carry one into a match. You have ${d.curios.length} of 10.</p><div class="cu">${TB.FEATS.map(f => { const on = d.curios.includes(f.curio), v = Math.min(f.n, st.featValue(f)), c = CURIOS[f.curio]; return `<button class="curio ${on ? '' : 'un'} ${d.curio === f.curio ? 'on' : ''}" data-cu="${f.curio}" ${on ? '' : 'aria-disabled="true"'}>${TB.art('curio', f.curio)}<div><b>${esc(c.name)}</b><span>${esc(c.text)}</span><em>${on ? (d.curio === f.curio ? 'Carried' : 'Tap to carry') : `${esc(f.text)} (${v}/${f.n})`}</em></div></button>`; }).join('')}</div></section>
      <section><h1>Your record</h1><dl class="rec">${[['Matches', s.played], ['Won', s.wins], ['Win rate', s.played ? Math.round(100 * s.wins / s.played) + '%' : '0%'], ['Best streak', s.bestStreak], ['Embers earned', s.embers], ['Bundles opened', s.bundles], ['Cards sold', s.sold], ['Keepers beaten', Object.keys(d.beaten).length]].map(([a, b]) => `<div><dd>${b}</dd><dt>${a}</dt></div>`).join('')}</dl></section></div>`));
    $$('[data-cu]').forEach(b => b.onclick = () => { const c = b.dataset.cu; if (!d.curios.includes(c)) return TB.toast(TB.FEATS.find(f => f.curio === c).text + ' to find this.'); d.curio = d.curio === c ? null : c; st.save(); sfx('lay'); TB.go('almanac', true); });
  };

  // --- settings ------------------------------------------------------------
  const rows = () => Object.keys(st.OPTIONS).map(k => { const o = st.OPTIONS[k]; return `<div class="opt"><div><b id="o-${k}">${o.name}</b><p>${esc(o.help)}</p></div><div class="seg" role="radiogroup" aria-labelledby="o-${k}">${Object.keys(o.opts).map(v => `<button role="radio" aria-checked="${st.set[k] === v}" class="${st.set[k] === v ? 'on' : ''}" data-set="${k}" data-v="${v}">${o.opts[v]}</button>`).join('')}</div></div>`; }).join('');
  function wire(root) {
    $$('[data-set]', root).forEach(b => b.onclick = () => {
      const k = b.dataset.set, v = b.dataset.v; st.set[k] = v; st.saveSettings(); applyLook(); sfx('tap'); $$(`[data-set="${k}"]`, root).forEach(x => { const on = x.dataset.v === v; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      if (k === 'length' && TB.match.active()) TB.toast('Counts from your next match.'); if (TB.match.active()) TB.match.refresh();
    });
  }
  const applyLook = TB.applyLook = () => { document.documentElement.dataset.look = st.set.look; document.documentElement.dataset.motion = st.set.motion; if (fx.colours) fx.colours(); };
  TB.settingsDialog = () => wire(TB.dialog(`<h2>Settings</h2><div class="opts">${rows()}</div>`));
  S.settings = () => {
    const made = Object.keys(window.ART_MANIFEST || {}).length;
    $('#screen').append(h(`<div class="settings"><div class="row" style="justify-content:space-between;margin:0"><h1>Settings</h1><claude-share></claude-share></div><div class="opts">${rows()}</div><p class="note">${made ? `${made} generated pictures found.` : 'No generated pictures yet, so everything uses drawings. Run generate_images.py to add them.'}</p>
      <h2>Your save</h2><p>${st.cloud === 'on' ? 'Saved in this browser and to your account.' : st.persistent ? 'Saved in this browser.' : 'This browser is blocking storage, so progress ends when you close the page. Copy a save code to keep it.'} A save code moves everything to another device.</p>
      <textarea id="code" rows="3" aria-label="Save code" placeholder="Paste a save code here, or copy yours"></textarea><div class="row"><button class="btn sm" id="copy">Copy my save code</button><button class="btn sm ghost" id="load">Load this code</button><button class="btn sm ghost" id="wipe">Start over</button></div></div>`));
    wire($('#screen'));
    $('#copy').onclick = async () => { const t = $('#code'); t.value = st.export(); t.select(); try { await navigator.clipboard.writeText(t.value); TB.toast('Save code copied.'); } catch (e) { TB.toast('Select the code and copy it.'); } };
    const sure = (t, p, b, f) => { const el = TB.dialog(`<h2>${t}</h2><p>${p}</p><div class="row"><button class="btn" id="sy">${b}</button><button class="btn ghost" data-close>Cancel</button></div>`); $('#sy', el).onclick = () => { TB.closeDialog(); f(); }; };
    $('#load').onclick = () => { const v = $('#code').value; if (!v.trim()) return TB.toast('Paste a save code first.'); sure('Load this save?', 'It replaces your current cards and embers.', 'Load save', () => { if (st.import(v)) { TB.toast('Save loaded.'); TB.go('home'); } else TB.toast('That code is incomplete or damaged. Copy it again in full.'); }); };
    $('#wipe').onclick = () => sure('Start over?', 'Your cards, embers and curios are deleted. This can\'t be undone.', 'Delete and start over', () => { st.reset(); TB.go('home'); });
  };

  TB.rules = () => TB.dialog(`<h2>How to play</h2><ol class="rules">
    <li><b>Hold two of three places.</b> Each place counts the power of your cards there. After the last turn, whoever leads in two places wins. If places are level, total power decides.</li>
    <li><b>Matches pay for cards.</b> You get one on turn 1, two on turn 2, and so on. Unused matches are lost.</li>
    <li><b>Both sides reveal together.</b> Whoever is ahead turns their cards over first, which can be a disadvantage.</li>
    <li><b>Weathers react.</b> Two different weathers of yours in one place cause a phenomenon. Each place has room for two of these per side, so the order you lay cards in matters. There are 12 to discover.</li>
    <li><b>Frozen</b> cards lose their text, can't move and count 2 less.</li>
    <li><b>Raise the stakes</b> to double the reward. The other side can fold instead.</li></ol>
    <p>Keys: 1, 2 or 3 lays the selected card, E ends the turn.</p>`);

  const HERO = `<svg viewBox="0 0 300 380" class="art" aria-hidden="true"><defs><clipPath id="hc"><rect x="16" y="16" width="268" height="348"/></clipPath></defs><rect width="300" height="380" class="aw"/><g clip-path="url(#hc)"><rect width="300" height="380" class="a2"/><g class="h-rays">${(() => { let s = ''; for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, b = a + Math.PI / 14; s += `M150 150L${150 + 340 * Math.cos(a)} ${150 + 340 * Math.sin(a)}L${150 + 340 * Math.cos(b)} ${150 + 340 * Math.sin(b)}Z`; } return `<path class="a3" d="${s}"/>`; })()}</g>
    <g class="a1"><circle cx="150" cy="130" r="58"/></g><g class="ln" transform="translate(4 3)"><circle cx="150" cy="130" r="58"/></g>
    <g class="h-rain sw3" stroke-width="5">${Array.from({ length: 16 }, (_, i) => `<path d="M${40 + (i * 61) % 230} ${218 + (i * 37) % 90}l-8 22"/>`).join('')}</g>
    <g class="h-cloud"><path class="aw" d="M66 222C28 222 28 170 70 172C70 126 128 112 150 148C176 116 232 134 230 176C274 172 276 222 236 222Z"/><path class="ln" transform="translate(4 3)" d="M66 222C28 222 28 170 70 172C70 126 128 112 150 148C176 116 232 134 230 176C274 172 276 222 236 222Z"/><path class="sk" stroke-width="6" stroke-linecap="round" d="M104 172L128 180M196 172L172 180M126 206Q150 190 174 206"/><g class="ak"><circle cx="122" cy="190" r="5"/><circle cx="178" cy="190" r="5"/></g></g>
    <path class="a1 h-bolt" d="M176 220L132 282H158L140 338L200 262H170L192 220Z"/><path class="ak" d="M0 336Q70 312 150 332T300 322V380H0Z"/></g><rect x="16" y="16" width="268" height="348" class="sk" stroke-width="5"/></svg>`;
})();
