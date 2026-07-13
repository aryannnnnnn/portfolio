import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:820}});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.mouse.move(500,420);
await p.waitForTimeout(1500);   // at rest, top of page
const vis=await p.evaluate(()=>{
  const n=document.querySelector('.name'); const r=n.getBoundingClientRect();
  return {nameIn:n.classList.contains('in'), nameOpacity:getComputedStyle(n).opacity, top:r.top, depth:getComputedStyle(document.body).getPropertyValue('--depth').trim()};
});
await p.screenshot({path:'refs/clean-hero.png'});
console.log(JSON.stringify(vis));
await b.close();
