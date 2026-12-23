// The match screen: planning (drag, tap or keys), then playing the engine's events back.
(function () {
  const TB = window.TB, t = TB.t, { Game, AI, CARDS, PLACES, PHEN, $, $$, esc, h, sfx, fx } = TB, st = TB.store;
  let M = null; // the running match
  const speed = () => ({ full: 1, brisk: .5, calm: .8 }[st.set.motion]);
  const wait = ms => new Promise(r => setTimeout(r, ms * speed()));
  const calm = () => st.set.motion === 'calm';
  const rect = el => el.getBoundingClientRect(), mid = el => { const r = rect(el); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const anim = (el, k, o) => el.animate(k, { duration: 300 * speed(), easing: 'cubic-bezier(.2,.8,.3,1)', ...o, ...(o && o.duration ? { duration: o.duration * speed() } : {}) });

  function begin(opp) {
    const d = st.d, quick = st.set.length === 'quick';
    const g = Game.create({ decks: [d.decks[d.deck].cards, opp.deck], curios: [d.curio, opp.curio || null], dog: st.set.dog === 'on', seed: (Math.random() * 2 ** 31) | 0, quick });
    start({ s: g.s, opp, stake: 1, raised: [false, false], quick, fresh: true, cover: d.cover });
  }
  const resume = () => { const m = st.loadMatch(); if (m) start(m); return !!m; };

  // Names and lines follow the language, even for a match saved in the other one
  const local = o => { const k = TB.KEEPERS.find(x => x.id === o.keeper); if (k) for (const f of ['name', 'what', 'hi', 'win', 'lose']) o[f] = k[f]; else if (o.riv !== undefined) { o.name = TB.RIVALS[o.riv].name; const [a, b] = o.likes.map(e => TB.EL[e].name); o.what = t(`Seems fond of ${a} and ${b}.`, `Lubi grupy: ${a} i ${b}.`); } return o; };
  const eggs = n => t(n === 1 ? '1 egg' : `${n} eggs`, TB.num(n, 'jajko', 'jajka', 'jajek'));
  function start(m) {
    M = { g: new Game(m.s), opp: m.opp, stake: m.stake, raised: m.raised, quick: m.quick, cover: m.cover, plan: [], els: new Map(), sel: null, busy: true, foeDone: !!m.foeDone };
    st.inMatch = true; document.body.classList.add('in-match');
    const o = local(M.opp);
    $('#screen').innerHTML = `<section id="match" class="hand-${st.set.hand}">
      <header class="m-top"><button class="m-foe" id="foe"><span class="pic el-${o.el}">${TB.art('keeper', o.keeper || 'rival')}</span><span><b id="foename"></b><span id="foeinfo"></span></span></button>
        <div class="m-turn" id="turn" role="img"></div>
        <button class="stake" id="stake"><span id="stk"></span></button><button class="ico" id="menu" aria-label="${t(`Game menu`, `Menu gry`)}"><i></i><i></i><i></i></button></header>
      <div class="m-board">${[0, 1, 2].map(l => `<div class="lane" data-l="${l}" role="group"><div class="slots foe"></div><button class="panel" data-l="${l}"><span class="p-art"></span><span class="sc foe">0</span><span class="p-mid"><b class="p-name"></b><span class="p-text"></span></span><span class="sc me">0</span></button><div class="slots me"></div></div>`).join('')}<button id="dog" hidden>${TB.art('dog', 'pickle')}</button></div>
      <div class="m-info" id="info" aria-live="polite"></div>
      <div class="m-hand" id="hand"></div>
      <footer class="m-foot"><div class="m-matches" id="matches" role="img"></div><button class="btn ghost" id="undo"></button><button class="btn go" id="end"></button></footer></section>`;
    $$('.lane').forEach(L => { $$('.slots', L).forEach(s => { for (let i = 0; i < 4; i++) s.append(h('<span class="slot"></span>')); }); });
    $('#end').onclick = endTurn; $('#undo').onclick = () => { if (!M.busy) { M.plan = []; M.sel = null; sfx('pick'); render(); } };
    $('#stake').onclick = raise; $('#menu').onclick = menu; $('#foe').onclick = () => TB.dialog(`<div class="big keeper"><span class="pic el-${o.el}">${TB.art('keeper', o.keeper || 'rival')}</span><div class="big-t"><h2>${esc(o.name)}</h2><p>${esc(o.what || t(`Just passing through.`, `Tylko przechodzi.`))}</p>${o.curio ? `<p><b>${TB.CURIOS[o.curio].name}.</b> ${esc(TB.CURIOS[o.curio].text)} ${t('This one works for them.', 'Ten działa dla rywala.')}</p>` : ''}</div></div>`);
    $('#match').addEventListener('pointerdown', down);
    $('#match').addEventListener('click', click);
    $('#match').addEventListener('keydown', e => { const c = e.target.closest('.card'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tap(+c.dataset.u); } });
    render();
    if (m.fresh) intro(); else { M.busy = false; render(); info(); }
  }

  async function intro() {
    const o = M.opp, me = M, c = h(`<div class="versus"><div class="vs-card el-${o.el}">${TB.art('keeper', o.keeper || 'rival')}</div><div><b>${esc(o.name)}</b><p>${esc(o.hi || t(`Lovely fence. Shame if somebody talked about it.`, `Ładny płot. Szkoda by było, gdyby ktoś zaczął gadać.`))}</p></div></div>`);
    $('#match').append(c); sfx('strike');
    if (!calm()) { anim(c.firstElementChild, [{ transform: 'translateX(-60vw) rotate(-14deg)' }, { transform: 'rotate(-3deg)' }], { duration: 520 }); anim(c.lastElementChild, [{ transform: 'translateX(60vw)' }, { transform: 'none' }], { duration: 520 }); }
    await wait(1900); if (M !== me) return; await anim(c, [{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' }).finished; c.remove();
    if (M === me) nextTurn();
  }

  // --- drawing the table ---------------------------------------------------
  const shownPlace = l => M.g.s.lanes[l].shown || M.g.s.sides[0].curio === 'map';
  function cardEl(c) {
    let el = M.els.get(c.uid);
    if (!el) {
      el = h(`<div class="${TB.cardCls(c.id, c.own === 0 ? st.d.fin[c.id] || 0 : 0)}" data-u="${c.uid}" tabindex="0" role="button">${TB.face(c.id, { fin: c.own === 0 ? st.d.fin[c.id] || 0 : 0 })}${TB.cardBack(c.own === 0 ? M.cover : M.opp.cover || 'plain')}<span class="c-ice"></span></div>`);
      M.els.set(c.uid, el);
    }
    return el;
  }
  const planned = uid => M.plan.find(p => p.uid === uid);
  const spent = () => M.plan.reduce((s, p) => s + M.g.cost(M.g.s.sides[0].hand.find(c => c.uid === p.uid)), 0);
  const free = l => M.g.canPlay(l, 0) && M.g.room(l, 0) - M.plan.filter(p => p.l === l).length > 0;

  function render({ flip = true } = {}) {
    if (!M) return; const g = M.g, s = g.s, before = new Map();
    if (flip && !calm()) M.els.forEach((el, u) => { if (el.isConnected && !el.classList.contains('drag')) before.set(u, rect(el)); });
    const live = new Set();
    s.lanes.forEach((L, l) => {
      const le = $$('.lane')[l], shown = shownPlace(l);
      le.classList.toggle('hid', !shown); le.classList.toggle('closed', L.closed); le.classList.toggle('two', L.place === 'shop' && L.shown);
      const pn = $('.panel', le); if (pn.dataset.p !== (shown ? L.place : '')) { pn.dataset.p = shown ? L.place : ''; $('.p-art', pn).innerHTML = shown ? TB.art('place', L.place) : ''; $('.p-name', pn).textContent = shown ? PLACES[L.place].name : t(`Not here yet`, `Jeszcze zamknięte`); $('.p-text', pn).textContent = shown ? PLACES[L.place].text : t(`Opens on turn ${l + 1}`, `Otwarcie w turze ${l + 1}`); }
      const tt = [g.total(l, 0), g.total(l, 1)];
      for (const [i, q] of [[0, '.me'], [1, '.foe']]) {
        const sc = $('.sc' + q, le); if (sc.textContent !== String(tt[i])) { sc.textContent = tt[i]; if (!calm()) anim(sc, [{ scale: 1.5 }, { scale: 1 }], { duration: 260 }); }
        const cards = L.cards[i].slice(); if (i === 0) for (const p of M.plan) if (p.l === l) cards.push(s.sides[0].hand.find(c => c.uid === p.uid));
        $$('.slot', $('.slots' + q, le)).forEach((sl, k) => {
          const c = cards[k], cur = sl.firstElementChild;
          if (!c) { if (cur) cur.remove(); return; }
          const el = cardEl(c); if (cur !== el) { if (cur) cur.remove(); sl.append(el); } live.add(c.uid);
          const staged = !!planned(c.uid), dn = !c.up && !staged; const pw = c.up ? g.pow(c, l) : CARDS[c.id].power;
          el.classList.toggle('down', dn && !(i === 1 && st.set.boxes === 'open')); el.classList.toggle('staged', staged || (dn && i === 1)); el.classList.toggle('ice', c.frozen); el.classList.remove('sel', 'cant');
          const pe = $('.c-pow', el); pe.textContent = pw; pe.classList.toggle('hi', pw > CARDS[c.id].power); pe.classList.toggle('lo', pw < CARDS[c.id].power);
          el.style.cssText = ''; el.setAttribute('aria-label', el.classList.contains('down') ? t('Face-down card', 'Zakryta karta') : `${CARDS[c.id].name}, ${t('power', 'siła')} ${pw}${c.frozen ? t(', speechless', ', bez głosu') : ''}`);
        });
      }
      const w = g.leader(l); le.classList.toggle('win0', w === 0); le.classList.toggle('win1', w === 1);
      le.classList.toggle('can', !M.busy && M.sel !== null && free(l));
      pn.setAttribute('aria-label', `${shown ? PLACES[L.place].name : t('Hidden place', 'Ukryte miejsce')}: ${t('you', 'ty')} ${tt[0]}, ${t('them', 'rywal')} ${tt[1]}`);
    });
    const hand = s.sides[0].hand.filter(c => !planned(c.uid)), he = $('#hand'), left = s.sides[0].energy - spent();
    hand.forEach((c, i) => {
      const el = cardEl(c); live.add(c.uid); if (he.children[i] !== el) he.insertBefore(el, he.children[i] || null);
      const k = g.cost(c), n = hand.length, o = i - (n - 1) / 2;
      el.classList.remove('down', 'staged', 'ice'); el.classList.toggle('cant', !M.busy && k > left); el.classList.toggle('sel', M.sel === c.uid);
      $('.c-cost', el).textContent = k; $('.c-cost', el).classList.toggle('lo', k < CARDS[c.id].cost); $('.c-pow', el).textContent = CARDS[c.id].power; $('.c-pow', el).classList.remove('hi', 'lo');
      if (!el.classList.contains('drag')) el.style.cssText = st.set.hand === 'fan' ? `--r:${o * Math.min(7, 26 / n)}deg;--y:${Math.abs(o) ** 1.700 * 2.200}px;--n:${n}` : `--r:0deg;--y:0px;--n:${n}`;
      el.setAttribute('aria-label', `${CARDS[c.id].name}, ${t('costs', 'koszt')} ${k}, ${t('power', 'siła')} ${CARDS[c.id].power}. ${CARDS[c.id].text}`);
    });
    he.style.setProperty('--n', hand.length);
    M.els.forEach((el, u) => { if (!live.has(u)) { el.remove(); M.els.delete(u); } });
    if (before.size) M.els.forEach((el, u) => {
      const a = before.get(u); if (!a || el.classList.contains('drag')) return; const b = rect(el), dx = a.left + a.width / 2 - b.left - b.width / 2, dy = a.top + a.height / 2 - b.top - b.height / 2;
      if (Math.abs(dx) + Math.abs(dy) > 3) anim(el, [{ translate: `${dx}px ${dy}px`, scale: a.width / b.width, zIndex: 9 }, { translate: '0 0', scale: 1, zIndex: 9 }], { duration: 340 });
    });
    const T = $('#turn'); T.innerHTML = s.plan.map((_, i) => `<i class="${i + 1 < s.turn ? 'was' : i + 1 === s.turn ? 'now' : ''}"></i>`).join(''); T.setAttribute('aria-label', t(`Turn ${s.turn} of ${s.plan.length}`, `Tura ${s.turn} z ${s.plan.length}`));
    const en = s.sides[0].energy, mx = $('#matches'), sp = en - left; mx.innerHTML = Array.from({ length: en }, (_, i) => TB.eggSvg(i >= en - sp ? 'lit' : '')).join('') || `<span>${t('No eggs left', 'Nie ma już jajek')}</span>`; mx.setAttribute('aria-label', t(`${left} of ${en} eggs left`, `Jajka: ${left} z ${en}`));
    $('#foename').textContent = M.opp.name; $('#foeinfo').textContent = t(`${s.sides[1].hand.length} in hand`, `Na ręce: ${s.sides[1].hand.length}`); $('#undo').textContent = t('Take back', 'Cofnij');
    $('#undo').disabled = M.busy || !M.plan.length; $('#end').disabled = M.busy; $('#end').textContent = g.last ? t(`Last turn`, `Ostatnia tura`) : t(`End turn`, `Koniec tury`);
    const sk = $('#stake'); sk.hidden = st.set.stakes === 'off'; $('#stk').textContent = t(`Wager ${M.stake}`, `Stawka ${M.stake}`); sk.classList.toggle('hot', M.stake > 1); sk.disabled = M.busy || M.raised[0]; sk.title = M.raised[0] ? t(`You have already raised`, `Już podbijałeś stawkę`) : t(`Raise the wager`, `Podbij stawkę`);
    dogAt(); weather();
  }
  // Pickle sits on the corner of a place, on the side he likes best right now
  function dogAt() {
    const d = M.g.s.dog, e = $('#dog'); e.hidden = !d; if (!d) return; const b = rect($('.m-board')), p = rect($$('.lane')[d.l].querySelector('.panel')), s = e.offsetWidth;
    e.style.left = (d.i < 0 ? p.right - s - 2 : p.left - 3) - b.left + 'px'; e.style.top = (d.i === 0 ? p.bottom - s + 9 : d.i === 1 ? p.top - 11 : p.top - 6) - b.top + 'px'; e.setAttribute('aria-label', t('Pickle the dog', 'Pies Ogórek'));
  }
  const dogInfo = () => { const d = M.g.s.dog; TB.dialog(`<div class="big keeper"><span class="pic el-road">${TB.art('dog', 'pickle')}</span><div class="big-t"><h2>${t('Pickle', 'Ogórek')}</h2><p>${t('Nobody owns him. After each turn he walks to whoever has the most Kitchen cards in one place, and adds 3 to their total there. If two sides tie, he stays where he is or waits in the middle.', 'Nie ma właściciela. Po każdej turze idzie do tego, kto ma w jednym miejscu najwięcej kart Kuchni, i dodaje mu tam 3. Przy remisie zostaje albo czeka pośrodku.')}</p><p><b>${d.i === 0 ? t('He is on your side.', 'Jest po twojej stronie.') : d.i === 1 ? t('He is on their side.', 'Jest po stronie rywala.') : t('He has not picked a side.', 'Jeszcze nie wybrał strony.')}</b></p></div></div>`); };
  function weather() {
    const list = []; let w = 0;
    M.g.s.lanes.forEach((L, l) => { for (const i of [0, 1]) { const n = {}; M.g.up(l, i).forEach(c => { const e = CARDS[c.id].el; n[e] = (n[e] || 0) + 1; }); const box = rect($$('.lane')[l].querySelector(i ? '.slots.foe' : '.slots.me')); for (const e in n) { list.push({ rect: box, el: e, n: n[e] }); if (e === 'road') w += n[e]; } } });
    fx.weather(list); TB.ambience(1, .2 + Math.min(.8, w / 5));
  }
  // The strip above the hand: what is selected, or what to do
  function info(html) {
    if (!M) return; const el = $('#info'); if (html !== undefined) { el.innerHTML = html; return; }
    const c = M.sel !== null && M.g.s.sides[0].hand.find(x => x.uid === M.sel);
    if (c) { const k = CARDS[c.id]; el.innerHTML = `<b>${esc(k.name)}.</b> ${esc(k.text) || t(`No effect. It just stands there.`, `Bez efektu. Po prostu stoi.`)}`; return; }
    if (st.d.tutorial < 1 && !M.busy) { el.innerHTML = tips()[Math.min(M.g.s.turn, 6) - 1] || ''; return; }
    el.textContent = M.busy ? '' : M.g.last ? t(`Last turn. Hold two of the three places.`, `Ostatnia tura. Utrzymaj dwa z trzech miejsc.`) : '';
  }
  const tips = () => t([
    'Drag a card onto a place, or tap it and then the place. It costs as many eggs as the number in its corner.', 'Two different groups of yours in the same place cause an event. Try Kitchen next to Fence.', 'You get one more egg each turn. Places change the rules, so read them.', 'The numbers in the middle are the totals. Yours is the lower one. Pickle the dog adds 3, and he follows Kitchen cards.', 'You only need two places out of three. Give one up if it is lost.', 'Last turn. Whoever holds two places wins.'], [
    'Przeciągnij kartę na miejsce albo stuknij kartę, a potem miejsce. Kosztuje tyle jajek, ile pokazuje liczba w rogu.', 'Dwie różne twoje grupy w tym samym miejscu wywołują wydarzenie. Spróbuj Kuchni obok Płotu.', 'Co turę masz o jedno jajko więcej. Miejsca zmieniają zasady, więc czytaj opisy.', 'Liczby pośrodku to sumy. Twoja jest na dole. Pies Ogórek dodaje 3 i chodzi za kartami Kuchni.', 'Wystarczą dwa miejsca z trzech. Przegrane możesz odpuścić.', 'Ostatnia tura. Wygrywa ten, kto trzyma dwa miejsca.']);

  // Which discovered events would this card cause there?
  function hints(uid) {
    $$('.hint').forEach(e => e.remove()); if (uid === null || st.set.hints === 'off') return;
    const c = M.g.s.sides[0].hand.find(x => x.uid === uid); if (!c) return;
    M.g.s.lanes.forEach((L, l) => {
      if (!free(l)) return; const here = [...M.g.up(l, 0).map(x => x.id), ...M.plan.filter(p => p.l === l && p.uid !== uid).map(p => M.g.s.sides[0].hand.find(x => x.uid === p.uid).id)].map(i => CARDS[i].el), all = [...here, CARDS[c.id].el];
      const ok = a => Object.keys(PHEN).filter(k => { const p = PHEN[k]; return p.pair ? p.pair.every(e => a.includes(e)) : p.same ? a.some(e => a.filter(x => x === e).length >= p.same) : new Set(a).size >= p.diff; });
      const was = ok(here), news = ok(all).filter(k => !was.includes(k) && !L.did[0][k] && (!PHEN[k].pair || !M.g.full(l, 0)));
      if (news.length) $$('.lane')[l].append(h(`<span class="hint">${news.map(k => st.d.phen[k] ? esc(PHEN[k].name) : t(`Something new`, `Coś nowego`)).filter((x, i, a) => a.indexOf(x) === i).join(', ')}</span>`));
    });
  }

  // --- input ---------------------------------------------------------------
  let drag = null, justDragged = 0;
  function down(e) {
    if (!M || M.busy || e.button) return; const el = e.target.closest('.card'); if (!el) return; const uid = +el.dataset.u;
    if (!M.g.s.sides[0].hand.some(c => c.uid === uid)) return;
    drag = { el, uid, x: e.clientX, y: e.clientY, on: false, id: e.pointerId };
    addEventListener('pointermove', mv, { passive: false }); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  }
  function mv(e) {
    if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.hypot(dx, dy) < 8) return; drag.on = true; drag.r = rect(drag.el); M.sel = drag.uid; drag.el.classList.add('drag'); $('#match').classList.add('dragging'); sfx('pick'); hints(drag.uid); info(); drag.px = e.clientX; }
    e.preventDefault(); const tilt = Math.max(-16, Math.min(16, (e.clientX - drag.px) * 1.400)); drag.px = e.clientX;
    drag.el.style.translate = `${dx}px ${dy - 18}px`; drag.el.style.rotate = `${tilt}deg`;
    const l = laneAt(e.clientX, e.clientY); $$('.lane').forEach((L, i) => { L.classList.toggle('over', i === l); L.classList.toggle('no', i === l && !okDrop(i, drag.uid)); });
  }
  const laneAt = (x, y) => $$('.lane').findIndex(L => { const r = rect(L); return x > r.left && x < r.right && y > r.top && y < r.bottom + 14; });
  function okDrop(l, uid) { const c = M.g.s.sides[0].hand.find(x => x.uid === uid), p = planned(uid); const k = M.g.cost(c); return (p && p.l === l) || (free(l) && M.g.s.sides[0].energy - spent() + (p ? k : 0) >= k); }
  function cancel() { finishDrag(-1); } function up(e) { if (drag && e.pointerId === drag.id) finishDrag(drag.on ? laneAt(e.clientX, e.clientY) : -2); }
  function finishDrag(l) {
    const d = drag; drag = null; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel); if (!d || !d.on) return;
    justDragged = performance.now(); const from = rect(d.el); d.el.classList.remove('drag'); d.el.style.translate = d.el.style.rotate = ''; $('#match').classList.remove('dragging'); $$('.lane').forEach(L => L.classList.remove('over', 'no')); M.sel = null; hints(null);
    if (l >= 0) lay(d.uid, l, true); else { if (planned(d.uid)) M.plan = M.plan.filter(p => p.uid !== d.uid); render({ flip: false }); }
    const b = rect(d.el); if (!calm()) anim(d.el, [{ translate: `${from.left - b.left + (from.width - b.width) / 2}px ${from.top - b.top + (from.height - b.height) / 2}px`, scale: from.width / b.width }, { translate: '0 0', scale: 1 }], { duration: 200 });
    info();
  }
  function lay(uid, l, noflip) {
    if (!M.g.s.sides[0].hand.some(c => c.uid === uid)) return;
    if (!okDrop(l, uid)) { const c = M.g.s.sides[0].hand.find(x => x.uid === uid); TB.toast(M.g.s.lanes[l].closed ? t('This place is closed.', 'To miejsce jest zamknięte.') : !free(l) ? t('No space left here.', 'Nie ma tu już miejsca.') : t(`Costs ${eggs(M.g.cost(c))}.`, `Koszt: ${eggs(M.g.cost(c))}.`)); sfx('block'); M.sel = null; render({ flip: !noflip }); return; }
    M.plan = M.plan.filter(p => p.uid !== uid); M.plan.push({ uid, l }); M.sel = null; hints(null); sfx('lay'); render({ flip: !noflip }); info();
    const el = M.els.get(uid), m = mid(el); fx.burst('k', m.x, m.y + 20, 5, .4);
  }
  function tap(uid) {
    if (performance.now() - justDragged < 250) return; const el = M.els.get(uid);
    if (el && el.classList.contains('down')) return TB.toast(t(`Face down until both sides have finished.`, `Zakryta, dopóki obie strony nie skończą.`));
    const inHand = M.g.s.sides[0].hand.some(c => c.uid === uid);
    if (M.busy || !inHand) { const c = M.g.s.lanes.flatMap(L => [...L.cards[0], ...L.cards[1]]).find(x => x.uid === uid) || M.g.s.sides[0].hand.find(x => x.uid === uid); if (c && !M.busy) TB.dialog(TB.bigCard(c.id, 0, c.frozen ? t(`<p><b>Speechless.</b> Its text is switched off, it can't move, and it counts 2 less.</p>`, `<p><b>Bez głosu.</b> Jej tekst nie działa, nie może się przenosić i liczy się o 2 mniej.</p>`) : '')); return; }
    if (planned(uid)) { M.plan = M.plan.filter(p => p.uid !== uid); sfx('pick'); M.sel = null; render(); info(); return; }
    M.sel = M.sel === uid ? null : uid; sfx('pick'); render({ flip: false }); hints(M.sel); info();
  }
  function click(e) {
    if (!M) return; const c = e.target.closest('.card'), L = e.target.closest('.lane'); if (performance.now() - justDragged < 250) return;
    if (M.sel !== null && L && !M.busy && !(c && M.g.s.sides[0].hand.some(x => x.uid === +c.dataset.u))) return lay(M.sel, +L.dataset.l);
    if (e.target.closest('#dog') && !M.busy) return M.sel !== null ? lay(M.sel, M.g.s.dog.l) : dogInfo();
    if (c) return tap(+c.dataset.u);
    if (e.target.closest('.panel') && L && !M.busy) place(+L.dataset.l);
    else if (M.sel !== null && !e.target.closest('.m-foot')) { M.sel = null; hints(null); render({ flip: false }); info(); }
  }
  function place(l) {
    const L = M.g.s.lanes[l], shown = shownPlace(l), did = i => Object.keys(L.did[i]).map(k => PHEN[k].name).join(', ') || t(`None yet`, `Jeszcze nic`);
    TB.dialog(shown ? `<div class="pl-big">${TB.art('place', L.place)}</div><h2>${esc(PLACES[L.place].name)}</h2><p>${esc(PLACES[L.place].text)}</p>${L.closed ? `<p>${t(`<b>Closed.</b> Nobody can play here any more.`, `<b>Zamknięte.</b> Nikt już nie może tu zagrać.`)}</p>` : ''}<dl class="kv"><dt>${t(`Your events here`, `Twoje wydarzenia tutaj`)}</dt><dd>${did(0)}</dd><dt>${t(`Their events here`, `Wydarzenia rywala tutaj`)}</dt><dd>${did(1)}</dd></dl>` : `<h2>${t(`Not here yet</h2><p>This place opens on turn ${l + 1}. You can already play here, if you like surprises.`, `Jeszcze zamknięte</h2><p>To miejsce otwiera się w turze ${l + 1}. Możesz tu już grać, jeśli lubisz niespodzianki.`)}</p>`);
  }
  addEventListener('keydown', e => {
    if (!M || M.busy || TB.dialogOpen() || e.metaKey || e.ctrlKey) return;
    if (e.key === 'e' || e.key === 'E') endTurn(); else if (M.sel !== null && '123'.includes(e.key)) lay(M.sel, +e.key - 1); else if (e.key === 'Escape') { M.sel = null; hints(null); render(); info(); }
  });

  // --- turns ---------------------------------------------------------------
  async function nextTurn() {
    const me = M; M.busy = true; info('');
    await play(M.g.start()); if (M !== me) return;
    const opp = M.opp, sk = opp.skill;
    if (st.set.stakes === 'on' && !M.raised[1] && M.stake < 4 && AI.wantsDouble(M.g, 1, sk) && Math.random() < .3 + .4 * sk) { if (!(await theyRaise())) return; }
    if (M !== me) return;
    M.foeDone = st.set.boxes === 'open'; if (M.foeDone) M.g.commit(1, AI.plan(M.g, 1, sk).plays);
    M.busy = false; M.plan = []; save(); render(); info(); if (!M.g.last || M.stake) sfx('tap');
    if (M.g.last && !calm()) anim($('#end'), [{ scale: 1 }, { scale: 1.080 }, { scale: 1 }], { duration: 500, iterations: 2 });
  }
  const save = () => st.saveMatch({ s: M.g.s, opp: M.opp, stake: M.stake, raised: M.raised, quick: M.quick, cover: M.cover, foeDone: M.foeDone });

  async function endTurn() {
    if (!M || M.busy) return; const me = M; M.busy = true; M.sel = null; hints(null); info('');
    // A match is struck for every card laid
    const ms = $$('#matches .lit'); for (const m of ms) { m.classList.add('burn'); const p = mid(m); fx.sparks(p.x, p.y - 12, 7); } if (ms.length) sfx('strike');
    // The opponent decides before your cards touch the table, so it can't peek
    const foe = M.foeDone ? null : AI.plan(M.g, 1, M.opp.skill).plays;
    M.g.commit(0, M.plan); M.plan = []; if (foe) M.g.commit(1, foe);
    render(); await wait(ms.length ? 520 : 260); if (M !== me) return;
    await play(M.g.resolve()); if (M !== me) return;
    if (M.g.s.over) { await wait(500); if (M === me) finish(); } else { await wait(180); if (M === me) nextTurn(); }
  }

  async function raise() {
    if (!M || M.busy || M.raised[0]) return; const me = M;
    TB.dialog(`<h2>${t(`Raise the wager to ${M.stake * 2}?</h2><p>The winner's grosze are doubled, and losing costs you more. The other side can accept or back down. You can only do this once.`, `Podbić stawkę do ${M.stake * 2}?</h2><p>Zwycięzca dostaje dwa razy więcej groszy, a przegrana kosztuje cię więcej. Rywal może się zgodzić albo wycofać. Możesz to zrobić tylko raz.`)}</p><div class="row"><button class="btn" id="ry">${t(`Raise to ${M.stake * 2}`, `Podbij do ${M.stake * 2}`)}</button><button class="btn ghost" data-close>${t(`Not now`, `Nie teraz`)}</button></div>`);
    $('#ry').onclick = async () => {
      TB.closeDialog(); M.raised[0] = true; M.busy = true; sfx('raise'); render(); await wait(700); if (M !== me) return;
      if (AI.wantsFold(M.g, 1, M.opp.skill)) { banner(t('They back down', 'Rywal się wycofuje'), t('They would rather not find out.', 'Woli się nie przekonywać.')); await wait(1500); if (M === me) finish('them'); return; }
      M.stake *= 2; stakeFx(); banner(t(`Wager at ${M.stake}`, `Stawka ${M.stake}`), t('They accept.', 'Rywal się zgadza.')); await wait(1100); if (M !== me) return; M.busy = false; save(); render(); info();
    };
  }
  function theyRaise() {
    return new Promise(res => {
      const me = M; M.raised[1] = true; sfx('raise');
      const loss = 10 * M.stake * 2 - 12, el = TB.dialog(`<div class="big keeper"><span class="pic el-${M.opp.el}">${TB.art('keeper', M.opp.keeper || 'rival')}</span><div class="big-t"><h2>${t(`${esc(M.opp.name)}: wager raised to ${M.stake * 2}</h2><p>Accept, and winning pays double while losing costs you ${loss} grosze. Back down, and the game ends here as a loss at the current wager.`, `${esc(M.opp.name)}: stawka rośnie do ${M.stake * 2}</h2><p>Jeśli się zgodzisz, wygrana zapłaci podwójnie, a przegrana zabierze ci ${loss} gr. Jeśli się wycofasz, gra kończy się przegraną przy obecnej stawce.`)}</p></div></div><div class="row"><button class="btn" id="ay">${t(`Accept`, `Zgoda`)}</button><button class="btn ghost" id="an">${t(`Back down`, `Wycofaj się`)}</button></div>`, { lock: true });
      $('#ay', el).onclick = () => { TB.closeDialog(); if (M !== me) return res(false); M.stake *= 2; stakeFx(); render(); res(true); };
      $('#an', el).onclick = () => { TB.closeDialog(); res(false); if (M === me) finish('me'); };
    });
  }
  function stakeFx() { const e = $('#stake'); sfx('strike'); const p = mid(e); fx.sparks(p.x, p.y, 34); if (!calm()) anim(e, [{ rotate: '0deg', scale: 1 }, { rotate: '-8deg', scale: 1.350 }, { rotate: '0deg', scale: 1 }], { duration: 480 }); }
  function menu() {
    if (!M) return; TB.dialog(`<h2>${t(`Game menu`, `Menu gry`)}</h2><div class="stack"><button class="btn" data-close>${t(`Keep playing`, `Graj dalej`)}</button><button class="btn ghost" id="mr">${t(`How to play`, `Jak grać`)}</button><button class="btn ghost" id="ms">${t(`Settings`, `Ustawienia`)}</button><button class="btn ghost" id="mf">${t(`Give up this game`, `Poddaj tę grę`)}</button></div>`);
    $('#mr').onclick = TB.rules; $('#ms').onclick = () => TB.settingsDialog(); $('#mf').onclick = () => { TB.closeDialog(); finish('me'); };
  }

  // --- playing events back -------------------------------------------------
  async function play(gen) {
    const me = M; let quiet = 0;
    for (const e of gen) {
      if (M !== me) return;
      try { await show(e); } catch (err) { console.error(err); }
      if (++quiet > 400) break;
    }
    if (M === me) render();
  }
  const elOf = c => M.els.get(c.uid);
  function floatN(el, txt, k = '') { if (!el) return; const m = mid(el), f = h(`<span class="float ${k}">${txt}</span>`); f.style.left = m.x + 'px'; f.style.top = m.y + 'px'; document.body.append(f); f.animate(calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'translate(-50%,-20%) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-90%) scale(1.150)', opacity: 1, offset: .25 }, { transform: 'translate(-50%,-150%) scale(1)', opacity: 0 }], { duration: 850, easing: 'ease-out' }).finished.then(() => f.remove()); }
  function shake(p = 5) { if (calm()) return; $('.m-board').animate(Array.from({ length: 7 }, (_, i) => ({ transform: i === 6 ? 'none' : `translate(${(Math.random() - .5) * 2 * p}px,${(Math.random() - .5) * 2 * p}px)` })), { duration: 320 }); }
  function banner(txt, sub = '', l = -1) {
    const b = h(`<div class="banner"><b>${esc(txt)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div>`), host = l >= 0 ? $$('.lane')[l] : $('.m-board'); if (l >= 0) b.classList.add('in-lane'); host.append(b);
    b.animate(calm() ? [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .85 }, { opacity: 0 }] : [{ transform: 'translate(-50%,-50%) rotate(-8deg) scale(.2)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(-3deg) scale(1.080)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-50%) rotate(-3deg) scale(1)', opacity: 1, offset: .82 }, { transform: 'translate(-50%,-70%) rotate(-3deg) scale(1)', opacity: 0 }], { duration: 1500 * speed(), easing: 'ease-out' }).finished.then(() => b.remove());
  }
  async function show(e) {
    const el = e.c && elOf(e.c), el0 = e.c && CARDS[e.c.id].el;
    switch (e.k) {
      case 'flip': {
        const d = el || (render(), elOf(e.c)); if (!d) { render(); return; }
        const hidden = d.classList.contains('down') || e.c.own === 0; sfx('strike');
        if (!calm()) { await anim(d, [{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(90deg) scale(1.180)' }], { duration: 130, easing: 'ease-in' }).finished; if (!M) return; }
        render({ flip: true }); const m = mid(d); fx.burst(el0, m.x, m.y, 14 + CARDS[e.c.id].cost * 3, .7 + CARDS[e.c.id].cost * .1);
        if (hidden && !calm()) anim(d, [{ transform: 'rotateY(-90deg) scale(1.180)' }, { transform: 'rotateY(0) scale(1)' }], { duration: 190 });
        if (CARDS[e.c.id].cost >= 5) { shake(3 + CARDS[e.c.id].cost); sfx(el0 === 'choir' ? 'bell' : 'drum'); }
        if (CARDS[e.c.id].rar === 'l') { sfx('legend'); banner(CARDS[e.c.id].name, CARDS[e.c.id].text, -1); await wait(900); }
        return wait(340);
      }
      case 'act': if (el && !calm()) anim(el, [{ scale: 1 }, { scale: 1.140 }, { scale: 1 }], { duration: 260 }); return wait(150);
      case 'pow': render({ flip: false }); floatN(elOf(e.c), (e.n > 0 ? '+' : '') + e.n, e.n < 0 ? 'bad' : ''); sfx(e.n > 0 ? 'up' : 'down'); if (e.n < 0 && el && !calm()) anim(el, [{ translate: '0' }, { translate: '-5px' }, { translate: '5px' }, { translate: '0' }], { duration: 200 }); return wait(190);
      case 'extra': render({ flip: false }); floatN($$('.lane')[e.l].querySelector(e.i ? '.sc.foe' : '.sc.me'), '+' + e.n); sfx('up'); return wait(220);
      case 'move': sfx('move'); render(); return wait(400);
      case 'spawn': { render(); const s = elOf(e.c); sfx('lay'); if (s) { const m = mid(s); fx.burst('fence', m.x, m.y, 8, .5); if (!calm()) anim(s, [{ scale: .1, opacity: 0 }, { scale: 1.150, opacity: 1 }, { scale: 1 }], { duration: 260 }); } return wait(200); }
      case 'kill': if (el) { const m = mid(el); sfx('kill'); fx.burst('ember', m.x, m.y, 26, 1.200); shake(5); await anim(el, calm() ? [{ opacity: 1 }, { opacity: 0 }] : [{ filter: 'brightness(1)', scale: 1 }, { filter: 'brightness(2.500)', scale: 1.150, offset: .3 }, { filter: 'brightness(.2)', scale: .3, rotate: '30deg', opacity: 0 }], { duration: 380, fill: 'forwards' }).finished; } return;
      case 'gone': render(); return wait(120);
      case 'freeze': render({ flip: false }); sfx('freeze'); if (el) { const m = mid(el); fx.burst('choir', m.x, m.y, 14, .7); } return wait(300);
      case 'thaw': render({ flip: false }); return wait(160);
      case 'block': sfx('block'); floatN(el, t(`Blocked`, `Zablokowane`), 'word'); return wait(320);
      case 'boon': sfx('up'); floatN(el, { w5: t('Next turn: cheaper', 'Następna tura: taniej'), t5: t('Next turn: +1 egg', 'Następna tura: +1 jajko'), t8: t('Next turn: -1 egg', 'Następna tura: -1 jajko') }[e.c.id], 'word'); return wait(420);
      case 'draw': if (e.i === 0) { sfx('draw'); render(); const d = elOf(e.c); if (d && !calm()) anim(d, [{ translate: '40vw 60px', rotate: '30deg', opacity: 0 }, { translate: '0 0', rotate: '0deg', opacity: 1 }], { duration: 320 }); return wait(170); } render({ flip: false }); return;
      case 'place': { render(); const p = $$('.lane')[e.l].querySelector('.panel'); sfx('place'); if (!calm()) anim(p, [{ transform: 'rotateX(90deg)' }, { transform: 'rotateX(-14deg)', offset: .7 }, { transform: 'none' }], { duration: 480 }); return wait(520); }
      case 'placefx': { const p = $$('.lane')[e.l].querySelector('.panel'); if (!calm()) anim(p, [{ scale: 1 }, { scale: 1.080 }, { scale: 1 }], { duration: 320 }); return wait(200); }
      case 'close': render(); banner(t(`Closed`, `Zamknięte`), '', e.l); shake(8); sfx('freeze'); return wait(700);
      case 'curio': { const o = M.g.s.sides[e.i].curio; banner(TB.CURIOS[o].name, e.i ? t('Theirs', 'Rywala') : t('Yours', 'Twój')); sfx('find'); return wait(900); }
      case 'phen': {
        const L = $$('.lane')[e.l], r = rect(L), mine = e.i === 0, a = rect(L.querySelector(mine ? '.slots.me' : '.slots.foe')), b = rect(L.querySelector(mine ? '.slots.foe' : '.slots.me')), first = mine && !st.d.phen[e.key] && !M.g.s.sides[0].stat.phens.slice(0, -1).includes(e.key) && !e.again;
        fx.phen(e.key, r, { x: a.left + a.width / 2, y: a.top + a.height / 2, far: b.top + b.height / 2, el: CARDS[(M.g.newest(M.g.up(e.l, e.i)) || { id: 's1' }).id].el }, (first ? 1.500 : 1.050) * speed());
        if (e.key === 'health' || e.key === 'works' || e.key === 'wedding') sfx('drum'); sfx(first ? 'find' : 'phen'); if (e.key === 'wedding' || e.key === 'works') shake(9);
        banner(PHEN[e.key].name, first ? t('New! ', 'Nowe! ') + PHEN[e.key].text : PHEN[e.key].text, e.l); return wait(first ? 1300 : 780);
      }
      case 'dog': { sfx('bark'); render({ flip: false }); const D = $('#dog'); if (!calm()) anim(D.firstElementChild, [0, -16, 0, -13, 0, -9, 0].map((y, i) => ({ transform: `translateY(${y}px) rotate(${i % 2 ? -7 : 5}deg)` })), { duration: 620 }); await wait(640); if (M && e.i >= 0) floatN(D, '+3', e.i ? 'bad' : ''); return wait(260); }
      case 'order': case 'ready': return;
      case 'end': render(); return wait(150);
    }
  }

  // --- result --------------------------------------------------------------
  async function finish(folded) {
    const m = M; if (!m) return; m.busy = true; M = null; TB.closeDialog(); fx.weather([]); TB.ambience(0, 0);
    const res = st.finish(m.g, { opp: m.opp, stake: m.stake, folded, quick: m.quick }); if (st.d.tutorial < 1) { st.d.tutorial = 1; st.save(); }
    st.inMatch = false; if (st.afterMatch) { const f = st.afterMatch; st.afterMatch = null; f(); }
    const o = local(m.opp), title = res.won ? t(`The village is yours`, `Wieś jest twoja`) : res.draw ? t(`Nobody gives way`, `Nikt nie ustąpił`) : folded === 'me' ? t(`You backed down`, `Wycofujesz się`) : t(`Outtalked`, `Zagadali cię`);
    const pr = res.prize ? `<div class="prize"><div class="p-card">${TB.cardHTML(res.prize)}</div><div><h3>${esc(CARDS[res.prize].name)}: ${t('yours', 'twoja')}</h3><p>${TB.ALL.filter(c => CARDS[c].lock === o.keeper).length > 0 ? t(`It can now turn up at the market and in baskets too.`, `Teraz może się też trafić na targu i w koszykach.`) : ''}</p>${res.cover ? `<p>${t(`New card back: <b>`, `Nowy rewers kart: <b>`)}${esc(TB.COVERS[res.cover].name)}</b>.</p>` : ''}</div></div>` : '';
    const el = h(`<div class="result ${res.won ? 'won' : 'lost'}"><div class="r-in"><div class="r-top"><span class="pic el-${o.el}">${TB.art('keeper', o.keeper || 'rival')}</span><div><h1>${title}</h1><p>${esc(o.name)}: “${esc(res.won ? o.lose || t(`Beginner\'s luck. We will say no more.`, `Szczęście początkującego. Ani słowa więcej.`) : res.draw ? t(`Same time tomorrow?`, `Jutro o tej samej porze?`) : o.win || t(`I will tell your grandmother.`, `Powiem twojej babci.`))}”</p></div></div>
      <div class="r-lanes">${m.g.s.lanes.map((L, l) => { const w = m.g.leader(l); return `<div class="${w === 0 ? 'w' : w === 1 ? 'l' : ''}">${TB.art('place', L.place)}<b>${esc(PLACES[L.place].name)}</b><span>${m.g.total(l, 0)} : ${m.g.total(l, 1)}</span></div>`; }).join('')}</div>${pr}
      <ul class="r-rows">${res.rows.map(r => `<li><span>${esc(r[0])}</span><b>${r[1] > 0 ? '+' : ''}${r[1]}</b></li>`).join('')}<li class="sum"><span>${t('Grosze', 'Grosze')}</span><b id="rsum">0</b></li></ul>
      ${res.feats.length ? `<div class="r-feats">${res.feats.map(f => `<div class="curio">${TB.art('curio', f.curio)}<div><b>${t('Found', 'Znalezione')}: ${esc(TB.CURIOS[f.curio].name)}</b><span>${esc(TB.CURIOS[f.curio].text)}</span></div></div>`).join('')}</div>` : ''}
      <div class="row"><button class="btn go" id="ragain">${res.won && o.keeper ? t(`Continue`, `Dalej`) : t(`Play again`, `Zagraj znowu`)}</button><button class="btn ghost" id="rhome">${t(`Leave`, `Wyjdź`)}</button></div></div></div>`);
    $('#screen').innerHTML = ''; $('#screen').append(el); document.body.classList.remove('in-match'); TB.chrome(); sfx(res.won ? 'win' : 'lose'); if (res.won) fx.confetti();
    $('#rhome').onclick = () => TB.go('home'); $('#ragain').onclick = () => { if (res.won && o.keeper) TB.go('home'); else begin(o); };
    if (!calm()) $$('.r-rows li,.r-lanes>div,.prize,.r-feats>div', el).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 180 + i * 90, fill: 'backwards', easing: 'ease-out' }));
    const sum = $('#rsum'), n = res.total, t0 = performance.now(), dur = calm() ? 1 : 900; const tick = now => { const k = Math.min(1, Math.max(0, (now - t0 - 500) / dur)); sum.textContent = (n > 0 ? '+' : '') + Math.round(n * k); if (k < 1 && sum.isConnected) requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    if (n > 0) setTimeout(() => { const p = $('#purse'); if (sum.isConnected && p) fx.fly(mid(sum), mid(p), 12, () => sfx('coin')); }, 700);
  }

  TB.match = { begin, resume, active: () => !!M, refresh: () => { if (!M) return; local(M.opp); $('#match').className = 'hand-' + st.set.hand; M.els.forEach(e => e.remove()); M.els.clear(); $$('.panel').forEach(p => p.dataset.p = '?'); $('#dog').innerHTML = TB.art('dog', 'pickle'); render({ flip: false }); info(); }, debug: () => M };
  addEventListener('resize', () => { if (M) { dogAt(); weather(); } });
})();
