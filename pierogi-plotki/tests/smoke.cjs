// Plays the real page in Chromium: node tests/smoke.cjs [outdir for screenshots]
// Each check runs in its own browser context, all at once.
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const URL = 'file://' + path.resolve(__dirname, '../index.html'), OUT = process.argv[2];
const ready = p => p.waitForFunction(() => TB.match.debug() && !TB.match.debug().busy, null, { timeout: 25000 });
const checks = {
  async 'drag, tap, take back and keys lay cards'(p) {
    await p.click('#next'); await ready(p);
    const lane = async l => (await p.locator('.lane').nth(l).boundingBox());
    await p.evaluate(() => { const M = TB.match.debug(); M.g.s.sides[0].energy = 20; }); // enough to lay several
    const plan = () => p.evaluate(() => TB.match.debug().plan.map(x => x.l));
    let c = await p.locator('#hand .card').first().boundingBox(), L = await lane(1);
    await p.mouse.move(c.x + 20, c.y + 40); await p.mouse.down(); await p.mouse.move(L.x + 40, L.y + 200, { steps: 6 }); await p.mouse.up();
    assert.deepEqual(await plan(), [1], 'dragging lays a card'); await p.waitForTimeout(350);
    await p.locator('#hand .card').first().click({ position: { x: 20, y: 60 } }); await p.keyboard.press('3'); { const got = await plan(); assert.deepEqual(got, [1, 2], 'key 3 lays a card: ' + JSON.stringify([got, await p.evaluate(() => [TB.match.debug().sel, document.querySelector('#toast').textContent, TB.match.debug().g.s.sides[0].hand.map(c => c.id)])])); }; await p.waitForTimeout(350);
    await p.locator('.lane').nth(1).locator('.slots.me .card').click(); assert.deepEqual(await plan(), [2], 'tapping a laid card returns it'); await p.waitForTimeout(350);
    await p.click('#undo'); assert.deepEqual(await plan(), [], 'take back'); await p.waitForTimeout(350);
    await p.locator('#hand .card').first().click({ position: { x: 20, y: 60 } }); await p.locator('.lane').nth(0).locator('.panel').click(); assert.deepEqual(await plan(), [0], 'tap then tap a place');
    await p.evaluate(() => TB.match.debug().g.s.sides[0].energy); await p.click('#end'); await ready(p);
    assert.equal(await p.evaluate(() => TB.match.debug().g.s.turn), 2);
  },
  async 'a full game pays out, and reloading resumes it'(p) {
    await p.evaluate(() => { TB.store.set.stakes = 'off'; TB.store.saveSettings(); }); await p.click('#next'); await ready(p);
    for (let t = 0; t < 6; t++) {
      await ready(p); await p.evaluate(() => { const M = TB.match.debug(); M.plan = TB.AI.plan(M.g, 0, .9).plays; });
      if (t === 2) { const before = await p.evaluate(() => JSON.stringify(TB.match.debug().g.s.lanes)); await p.reload(); await p.click('#resume'); await ready(p); assert.equal(await p.evaluate(() => JSON.stringify(TB.match.debug().g.s.lanes)), before, 'resumed match differs'); await p.evaluate(() => { const M = TB.match.debug(); M.plan = TB.AI.plan(M.g, 0, .9).plays; }); }
      await p.click('#end');
    }
    await p.waitForSelector('.result', { timeout: 25000 }); await p.waitForTimeout(1700); await shot(p, 'result');
    assert.equal(await p.evaluate(() => TB.store.d.stat.played), 1); assert.equal(await p.evaluate(() => TB.store.loadMatch()), null);
  },
  async 'raising, folding and giving up end properly'(p) {
    await p.click('#next'); await ready(p); await p.click('#stake'); await p.click('#ry');
    await p.waitForFunction(() => document.querySelector('.result') || (TB.match.debug() && !TB.match.debug().busy)); assert(await p.evaluate(() => !TB.match.debug() || TB.match.debug().stake === 2));
    await p.click('#menu'); await p.click('#mf'); await p.waitForSelector('.result'); assert.equal(await p.evaluate(() => TB.store.d.stat.losses), 1); assert.equal(await p.evaluate(() => TB.store.d.grosze), 142);
    await p.click('#rhome'); await p.waitForSelector('.home');
  },
  async 'open cards and quick games'(p) {
    await p.evaluate(() => { Object.assign(TB.store.set, { boxes: 'open', length: 'quick', stakes: 'off', hand: 'row' }); }); await p.click('#next'); await ready(p);
    assert(await p.evaluate(() => TB.match.debug().g.s.lanes.some(L => L.cards[1].some(c => !c.up))), 'their cards are laid before yours'); assert.equal(await p.locator('.slots.foe .down').count(), 0); await shot(p, 'open');
    for (let t = 0; t < 4; t++) { await ready(p); await p.click('#end'); } await p.waitForSelector('.result', { timeout: 25000 });
  },
  async 'market: buy, sell, bundles, spares'(p) {
    await p.evaluate(() => { TB.store.d.grosze = 3000; TB.store.d.own.s1 = 4; TB.store.save(); TB.go('market'); });
    const own = () => p.evaluate(() => Object.values(TB.store.d.own).reduce((a, b) => a + b, 0)), n = await own();
    await p.locator('[data-buy]').first().click(); assert.equal(await own(), n + 1); await p.locator('[data-sell="s1"]').click(); assert.equal(await own(), n);
    await p.locator('[data-see]').nth(1).click(); await p.waitForSelector('.big'); await shot(p, 'detail'); await p.keyboard.press('Escape');
    await p.locator('[data-bundle="gilt"]').click(); await p.waitForTimeout(1500); await p.click('#allup'); await p.waitForTimeout(2600); await shot(p, 'bundle'); assert.equal(await own(), n + 4);
    assert.equal(await p.locator('.pull .down').count(), 0); await p.click('#allup'); assert.equal(await p.locator('.veil').count(), 0);
  },
  async 'decks, finishes, curios, save codes, settings'(p) {
    await p.evaluate(() => { const d = TB.store.d; d.own.s1 = 9; d.curios = ['pig', 'fork']; TB.store.save(); TB.go('cards'); });
    await p.click('[data-deck="1"]'); await p.click('#edit'); await p.click('#fill'); assert.equal(await p.evaluate(() => TB.store.d.decks[1].cards.length), 12); await shot(p, 'edit'); await p.locator('.d-cards .card').first().click(); assert.equal(await p.evaluate(() => TB.store.d.decks[1].cards.length), 11); await p.click('#done');
    await p.locator('.grid [data-c="s1"]').click(); await p.click('#fuse'); assert.equal(await p.evaluate(() => TB.store.d.fin.s1), 1); await p.waitForTimeout(900); await p.keyboard.press('Escape');
    await p.click('#kit'); await p.click('[data-cu="pig"]'); assert.equal(await p.evaluate(() => TB.store.d.curio), 'pig'); await shot(p, 'kit'); await p.keyboard.press('Escape');
    await p.evaluate(() => TB.go('settings')); const code = await p.evaluate(() => { const c = TB.store.export(); TB.store.reset(); return c; }); assert.equal(await p.evaluate(() => TB.store.d.fin.s1), undefined);
    await p.fill('#code', code); await p.click('#load'); await p.click('#sy'); assert.equal(await p.evaluate(() => TB.store.d.fin.s1), 1);
    await p.evaluate(() => TB.go('settings')); await p.fill('#code', 'nonsense'); await p.click('#load'); await p.click('#sy'); assert.equal(await p.evaluate(() => TB.store.d.fin.s1), 1, 'a bad code changes nothing');
    await p.click('[data-set="look"][data-v="poster"]'); assert.equal(await p.evaluate(() => document.documentElement.dataset.look), 'poster');
  },
  async 'generated pictures replace drawings, and can be switched off'(p) {
    await p.evaluate(() => { window.ART_MANIFEST = { 'card/s1': '../../icons/icon-192.png' }; TB.go('cards'); });
    await p.waitForFunction(() => { const i = document.querySelector('.d-cards img'); return i && i.naturalWidth > 0; }); assert.equal(await p.locator('.d-cards img').count(), 1);
    await p.evaluate(() => { TB.store.set.pictures = 'drawn'; TB.go('cards'); }); assert.equal(await p.locator('.d-cards img').count(), 0);
  },
  async 'account save: newest wins, an unsure read never overwrites'(p) {
    const mock = (stored, cached) => p.addInitScript(([stored, cached]) => { window.__sets = []; const doc = { get: async () => ({ exists: !!stored, data: () => stored, metadata: { fromCache: cached } }), set: async d => { window.__sets.push(d); } }; window.claude = { use: async n => n === 'db' ? { doc: () => doc } : { id: async () => 'u1' } }; }, [stored, cached]);
    const old = await p.evaluate(() => { TB.store.d.grosze = 777; TB.store.d.rev = 50; TB.store.save(); return JSON.stringify(TB.store.d); });
    await p.evaluate(() => localStorage.clear()); await mock({ rev: 51, save: old }, false); await p.reload();
    await p.waitForFunction(() => TB.store.d.grosze === 777); await p.evaluate(() => { TB.store.d.grosze = 800; TB.store.save(); }); await p.waitForFunction(() => window.__sets.length === 1); assert.equal(await p.evaluate(() => JSON.parse(window.__sets[0].save).grosze), 800);
    await mock({ rev: 3, save: old }, false); await p.reload(); await p.waitForFunction(() => window.__sets.length === 1); assert.equal(await p.evaluate(() => TB.store.d.grosze), 800, 'older account save must not win');
    await mock(null, true); await p.reload(); await p.evaluate(() => TB.store.save()); await p.waitForTimeout(1900); assert.equal(await p.evaluate(() => window.__sets.length), 0, 'cached read must block writes');
  },
  async 'Pickle walks to the food, and can stay home'(p) {
    await p.click('#next'); await ready(p); await p.evaluate(() => { const M = TB.match.debug(), g = M.g; g.s.sides[1].hand = []; const c = g.make('s4', 0); c.up = true; g.s.lanes[2].cards[0].push(c); TB.match.refresh(); });
    await p.click('#end'); await ready(p); assert.deepEqual(await p.evaluate(() => TB.match.debug().g.s.dog), { l: 2, i: 0 });
    const x = await p.evaluate(() => { const d = document.querySelector('#dog').getBoundingClientRect(), l = document.querySelectorAll('.lane')[2].getBoundingClientRect(); return d.left > l.left - 8 && d.right < l.right; }); assert(x, 'the dog is drawn in the third place');
    assert(await p.evaluate(() => { const g = TB.match.debug().g; return +document.querySelectorAll('.lane')[2].querySelector('.sc.me').textContent === g.total(2, 0); })); await shot(p, 'dog'); await p.click('#dog'); await p.waitForSelector('.dlg h2'); await p.keyboard.press('Escape');
    await p.click('#menu'); await p.click('#mf'); await p.click('#rhome'); await p.evaluate(() => { TB.store.set.dog = 'off'; }); await p.click('#next'); await ready(p); assert.equal(await p.locator('#dog').isVisible(), false);
  },
  // split in two so it finishes with the rest
  'nothing overflows on phones': p => fits(p, [[360, 640], [375, 667], [390, 844], [844, 390]]),
  'nothing overflows on big screens': p => fits(p, [[768, 1024], [1024, 700], [1280, 720], [1600, 1000]]),
};
async function fits(p, sizes) {
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h });
      for (const s of ['home', 'cards', 'market', 'almanac', 'settings']) { await p.evaluate(s => TB.go(s), s); const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(o <= 0, `${s} is ${o}px too wide at ${w}x${h}`); }
      await p.evaluate(() => { TB.store.saveMatch(null); TB.store.set.motion = 'calm'; TB.go('home'); }); await p.click('#street'); await ready(p);
      const bad = await p.evaluate(() => { const g = TB.match.debug().g; // worst case: full table, seven cards
        g.s.lanes.forEach(L => { L.shown = true; [0, 1].forEach(i => { while (L.cards[i].length < 4) { const c = g.make('w10', i); c.up = true; L.cards[i].push(c); } }); }); g.s.sides[0].deck.push('s1', 's2', 's3', 's4', 't6', 't5', 'r3'); while (g.drawOne(0)); g.s.sides[0].energy = 7; TB.match.refresh();
        const q = s => [...document.querySelectorAll(s)].map(e => [s, e.getBoundingClientRect()]), out = [];
        [...q('.lane'), ...q('.m-foot .btn'), ...q('.m-top button'), ...q('#hand .card')].forEach(([s, r]) => { if (r.left < -6 || r.right > innerWidth + 6 || r.top < -2 || r.bottom > innerHeight + 14) out.push(`${s} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); });
        const hit = (a, b) => { const x = q(a)[0][1], y = q(b); return y.some(([, r]) => r.top < x.bottom - 3 && r.left < x.right && r.right > x.left && r.bottom > x.top); }; if (hit('.lane .slots.me', '.m-foot .btn')) out.push('footer covers cards'); return out; });
      await shot(p, `full-${w}x${h}`); assert.equal(bad.join(' | '), '', `match at ${w}x${h}: ${bad.slice(0, 6).join(' | ')}`); await p.evaluate(() => { document.querySelector('#menu').click(); document.querySelector('#mf').click(); });
    }
}
const shot = (p, n) => OUT ? p.screenshot({ path: path.join(OUT, `t-${n}.png`) }) : null;
(async () => {
  const b = await chromium.launch(); let bad = 0; const only = process.argv[3];
  await Promise.all(Object.entries(checks).filter(([n]) => !only || n.includes(only)).map(async ([name, f]) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(), errs = []; p.setDefaultTimeout(9000);
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    try { await p.goto(URL); await p.evaluate(() => { TB.store.set.motion = 'brisk'; TB.store.set.lang = 'en'; TB.setLang('en'); TB.store.set.stakes = 'on'; TB.store.saveSettings(); }); await f(p); assert.deepEqual(errs, []); console.log('ok   ' + name); } catch (e) { bad++; console.log('FAIL ' + name + '\n     ' + String(e.message).slice(0, 700) + (errs.length ? '\n     ' + errs.join('\n     ') : '')); }
    await c.close();
  })); await b.close(); process.exit(bad ? 1 : 0);
})();
