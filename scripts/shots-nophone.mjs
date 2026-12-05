// d-14: home services section (no compare card); m-14: mobile menu open (no phone link). Needs the server on :4321.
import { chromium, devices } from '@playwright/test';
const b = await chromium.launch();
let p = await (await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage();
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
const s = (await p.$$('section'))[3];
await s.scrollIntoViewIfNeeded();
await s.screenshot({ path: 'docs/olea-shots/d-14.png' });
console.log('header tel links', await p.$$eval('header a[href^="tel:"]', (e) => e.length));
p = await (await b.newContext({ ...devices['Pixel 7'], reducedMotion: 'reduce' })).newPage();
await p.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
await p.click('#menuBtn');
await p.waitForTimeout(300);
await p.screenshot({ path: 'docs/olea-shots/m-14.png' });
console.log('mobile header tel links', await p.$$eval('header a[href^="tel:"]', (e) => e.length), 'bottom bar tel', await p.$$eval('.mobile-bar a[href^="tel:"]', (e) => e.length));
await b.close();
