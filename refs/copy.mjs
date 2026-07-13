import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:820}});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(800);
const r=await p.evaluate(()=>{
  const el=document.querySelector('.bio');const rng=document.createRange();rng.selectNodeContents(el);
  getSelection().removeAllRanges();getSelection().addRange(rng);
  const selLen=String(getSelection()).trim().length;
  dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:400,clientY:460}));
  const first=document.querySelector('.ctx .ctx-item');
  return {selLen, copyDisabled: first.getAttribute('aria-disabled')};
});
console.log(JSON.stringify(r));
await b.close();
