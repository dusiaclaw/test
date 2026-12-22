// Paints tools/paint-airlock.html in headless Chromium and saves it as the game's background.
// Usage: node tools/bake.js   (needs Playwright)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'paint-airlock.html'));
  await page.waitForFunction(() => document.title === 'ok', null, { timeout: 120000 });
  const url = await page.evaluate(() => {
    const o = document.createElement('canvas'); o.width = 1920; o.height = 1080;
    const g = o.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.drawImage(document.querySelector('canvas'), 0, 0, 1920, 1080);
    return o.toDataURL('image/webp', 0.88);
  });
  fs.writeFileSync(path.join(__dirname, '../img/airlock.webp'), Buffer.from(url.split(',')[1], 'base64'));
  await browser.close();
})();
