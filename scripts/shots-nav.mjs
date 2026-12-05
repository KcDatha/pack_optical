import { chromium } from '@playwright/test';
const b = await chromium.launch(); const p = await (await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'})).newPage();
for (const u of ['/','/our-practice/','/services/','/services/contact-lens-fittings/','/services/dry-eye-treatment/','/services/aesthetics-med-spa/','/eyewear/','/blog/','/blog/can-dry-eye-cause-blurry-vision/','/visit/','/book/']) {
  await p.goto('http://localhost:4321'+u);
  const a = await p.$$eval('header nav.main a[aria-current="page"]', e=>e.map(x=>x.textContent));
  const c = await p.$$eval('header nav.main a.active', e=>e.length);
  console.log(u, JSON.stringify(a), c);
}
for (const [u,n] of [['/services/dry-eye-treatment/','d-11'],['/services/aesthetics-med-spa/','d-12']]) { await p.goto('http://localhost:4321'+u,{waitUntil:'networkidle'}); await p.screenshot({path:`docs/olea-shots/${n}.png`}); }
await p.goto('http://localhost:4321/',{waitUntil:'networkidle'}); await p.screenshot({path:'docs/olea-shots/d-10.png'});
await b.close();
