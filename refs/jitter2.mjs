import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1280,height:820}});
p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(900);
const r = await p.evaluate(async () => {
  const btn = document.querySelector('.hero-actions .btn');
  const wBefore = btn.getBoundingClientRect().width;
  const widths=[];
  for(let i=0;i<15;i++){ btn.dispatchEvent(new PointerEvent('pointerenter')); widths.push(Math.round(btn.getBoundingClientRect().width*100)/100); await new Promise(r=>requestAnimationFrame(r)); }
  const btnSpread = Math.round((Math.max(...widths)-Math.min(...widths))*100)/100;
  const btnAnimated = !!btn._animating || btn.querySelector('.gx')!==null;
  // nav link should still scramble
  const nav = document.querySelector('.nav-links a[data-scramble]');
  nav.dispatchEvent(new PointerEvent('pointerenter'));
  await new Promise(r=>requestAnimationFrame(r)); await new Promise(r=>requestAnimationFrame(r));
  const navScrambling = nav.querySelector('.gx')!==null || nav.querySelector('span[style]')!==null;
  return { wBefore:Math.round(wBefore*100)/100, btnSpread, btnAnimated, navScrambling };
});
console.log('button hover — width spread:',r.btnSpread,'px | button animated:',r.btnAnimated);
console.log('nav link still scrambles:',r.navScrambling);
console.log('errors:',errs.length?errs:'none');
await b.close();
