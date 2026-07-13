import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1280,height:820}});
p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(900);
// trigger scramble on the ENTER button, sample width every frame ~300ms
const res = await p.evaluate(async () => {
  const el = document.querySelector('.hero-actions .btn'); // ENTER
  const w0 = el.getBoundingClientRect().width;
  el.dispatchEvent(new PointerEvent('pointerenter'));
  const widths = [];
  for (let i=0;i<20;i++){ widths.push(Math.round(el.getBoundingClientRect().width*100)/100); await new Promise(r=>requestAnimationFrame(r)); }
  await new Promise(r=>setTimeout(r,900));
  return { base:Math.round(w0*100)/100, min:Math.min(...widths), max:Math.max(...widths), animatingAfter: !!el._animating };
});
const spread = Math.round((res.max-res.min)*100)/100;
console.log('ENTER width — base:',res.base,'min:',res.min,'max:',res.max,'| spread:',spread,'px');
console.log('still animating after 1s (should be false):', res.animatingAfter);
console.log('errors:',errs.length?errs:'none');
await b.close();
