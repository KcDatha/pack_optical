// Re-shoots docs/olea-shots (d-01..d-09 desktop, m-01..m-09 mobile) from a running server on :4321 (node scripts/serve-dist.mjs).
import { chromium, devices } from '@playwright/test';
const b = await chromium.launch();
for (const [pre, opts] of [['d', { viewport: { width: 1440, height: 900 } }], ['m', { ...devices['Pixel 7'] }]]) {
  const c = await b.newContext({ ...opts, colorScheme: 'light', reducedMotion: 'reduce' });
  const p = await c.newPage();
  await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  const all = await p.$$('section');
  const pick = [0, 1, 2, 3, 4, 5, 7, all.length - 1].map((i) => all[i]);
  for (let i = 0; i < pick.length; i++) {
    await pick[i].scrollIntoViewIfNeeded();
    await pick[i].screenshot({ path: `docs/olea-shots/${pre}-0${i + 1}.png` });
  }
  await (await p.$('footer.site')).screenshot({ path: `docs/olea-shots/${pre}-09.png` });
  console.log(pre, 'sections', all.length, 'hscroll', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth), 'giant', await p.$$eval('.giant', (e) => e.length));
}
await b.close();
