// usage: node scripts/shots-fix.mjs <suffix>  (server on :4321)
import { chromium } from '@playwright/test';
const s = process.argv[2] || 'x';
const b = await chromium.launch();
for (const [w,h] of [[1440,900],[390,844]]) {
  const c = await b.newContext({ viewport:{width:w,height:h}, reducedMotion:'reduce', isMobile:w<500, hasTouch:w<500 }); const p = await c.newPage();
  await p.goto('http://localhost:4321/',{waitUntil:'networkidle'});
  await p.screenshot({ path:`/private/tmp/claude-501/-Users-gurudatha-Pack-optical-Med-Spa/f8df59cd-8b10-49e8-b570-3bf03b4a3b22/scratchpad/hero-${w}-${s}.png` });
  console.log(w, await p.evaluate(()=>{const l=document.querySelector('.hero-loc').getBoundingClientRect();const f=document.querySelector('.chat-fab')?.getBoundingClientRect();const m=document.querySelector('.mobile-bar');const mb=m&&getComputedStyle(m).display!=='none'?m.getBoundingClientRect().top:null;return {locRight:l.right,locBottom:l.bottom,fabLeft:f&&f.width?f.left:null,barTop:mb,vw:innerWidth}}));
}
await b.close();
