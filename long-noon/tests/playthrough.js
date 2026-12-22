// Plays the whole scene in headless Chromium with real clicks. Usage: node tests/playthrough.js [screenshot-folder]
const { chromium } = require('playwright'), path = require('path'), assert = require('assert');
const shots = process.argv[2];
const url = 'file://' + path.join(__dirname, '../index.html');
const VERB = { eye: [40, -28], hand: [-40, -28], mouth: [0, 48] };
let browser;

async function open(options = { viewport: { width: 1280, height: 720 } }) {
  const page = await (await browser.newContext(options)).newPage(), errors = [];
  page.on('pageerror', e => errors.push(String(e))); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await page.goto(url); await page.waitForFunction(() => Game.speech, null, { timeout: 20000 });
  const t = { page, errors,
    shot: n => shots && page.screenshot({ path: path.join(shots, n + '.png') }),
    idle: () => page.waitForFunction(() => !Game.busy && !Game.hero.target, null, { timeout: 30000 }),
    // Skips speech until control returns, choices appear, or a card shows.
    async skip() {
      for (let i = 0; i < 500; i++) {
        const s = await page.evaluate(() => Game.choices ? 'choices' : Game.card ? 'card' : !Game.busy && !Game.hero.target ? 'idle' : Game.speech ? 'speech' : 'wait');
        if (s !== 'speech' && s !== 'wait') return s; if (s === 'speech') await page.keyboard.press('Space'); await page.waitForTimeout(60);
      }
      throw new Error('stuck');
    },
    async verb(x, y, v) {
      await page.mouse.click(x, y); const d = await page.evaluate(() => Game.dial && { x: Game.dial.x, y: Game.dial.y, n: Game.dial.spot.name }); assert(d, `no dial at ${x},${y}`);
      await page.mouse.click(d.x + VERB[v][0], d.y + VERB[v][1]); await page.waitForTimeout(80); return [d.n, await t.skip()];
    } };
  return t;
}

async function story() {
  const t = await open(), { page } = t; await page.waitForTimeout(900); await t.shot('1-intro'); assert.equal(await t.skip(), 'idle');
  await page.mouse.click(760, 670); await page.waitForTimeout(550); await t.shot('2-walking'); await t.idle();
  const x = await page.evaluate(() => Game.hero.x); assert(Math.abs(x - 760) < 2, 'walk target missed: ' + x);
  await page.mouse.click(400, 670); await page.waitForTimeout(1100); await t.shot('3-robot-peeks'); assert(await page.evaluate(() => Airlock.robot.lid) > .5, 'robot should peek'); await t.idle();
  await t.verb(140, 300, 'hand'); assert.deepEqual(await page.evaluate(() => Game.items), ['key']);
  await page.reload(); await page.waitForFunction(() => typeof Game !== 'undefined' && !document.getElementById('msg')); assert.deepEqual(await page.evaluate(() => Game.items), ['key'], 'save lost');
  await page.mouse.click(1168, 48); await page.waitForTimeout(1200); await t.shot('5-reveal');
  await page.mouse.click(58, 662); await page.mouse.click(550, 370); assert.equal(await t.skip(), 'idle'); assert.deepEqual(await page.evaluate(() => Game.items), ['key'], 'wrong use must keep the key');
  await page.mouse.click(58, 662); await page.mouse.click(1010, 330);
  await page.waitForFunction(() => Airlock.robot.key, null, { timeout: 15000 }); await page.waitForTimeout(600); await t.shot('6-winding');
  await page.waitForFunction(() => Game.speech && Game.speech.who === 'robot', null, { timeout: 15000 }); await page.waitForTimeout(500); await t.shot('7-robot-talks');
  assert.equal(await t.skip(), 'choices'); await t.shot('8-choices');
  for (const k of ['1', '2']) { await page.keyboard.press(k); await page.waitForTimeout(80); assert.equal(await t.skip(), 'choices'); }
  await page.keyboard.press('3'); await page.waitForTimeout(80); assert.equal(await t.skip(), 'card'); await page.waitForTimeout(1300); await t.shot('9-card');
  await page.mouse.click(640, 400); await t.idle(); assert(await page.evaluate(() => Game.flags.saw && Game.flags.awake && !Game.items.length));
  await t.verb(1010, 330, 'eye'); await t.verb(1010, 330, 'hand');
  await page.mouse.click(1236, 48); await page.waitForFunction(() => Game.choices); await page.keyboard.press('1'); await page.waitForTimeout(100); assert(!await page.evaluate(() => Game.flags.awake), 'restart kept progress');
  return t.errors;
}

const spots = list => async () => { // every object answers every action
  const t = await open(); await t.skip();
  for (const [n, x, y] of list) for (const v of ['eye', 'mouth', 'hand']) { const [name, s] = await t.verb(x, y, v); assert.equal(name, n); assert.equal(s, 'idle'); }
  return t.errors;
};

async function phone() {
  const t = await open({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }), { page } = t;
  for (let i = 0; i < 300 && await page.evaluate(() => Game.busy); i++) { await page.touchscreen.tap(422, 100); await page.waitForTimeout(100); }
  const k = 390 / 720, ox = (844 - 1280 * k) / 2; await page.touchscreen.tap(ox + 1010 * k, 330 * k); await page.waitForTimeout(300); assert(await page.evaluate(() => !!Game.dial), 'touch did not open the dial'); await t.shot('10-phone');
  return t.errors;
}

(async () => {
  browser = await chromium.launch(); let failed = false;
  const parts = { story, 'spots A': spots([['Robot', 1010, 330], ['Screen', 1192, 230], ['Barrel', 1240, 640]]), 'spots B': spots([['Space suit', 140, 300], ['Old mine', 550, 370], ['Sun', 700, 200]]), phone };
  await Promise.all(Object.entries(parts).map(async ([n, f]) => { try { assert.deepEqual(await f(), []); console.log('pass', n); } catch (e) { failed = true; console.error('FAIL', n, e); } }));
  await browser.close(); process.exit(failed ? 1 : 0);
})();
