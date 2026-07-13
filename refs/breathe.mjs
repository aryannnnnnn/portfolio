import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1280,height:820}});
p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(1200);
// scroll through to trigger all reveals + depth
await p.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,90));} });
await p.waitForTimeout(500);
const stuck=await p.evaluate(()=>[...document.querySelectorAll('.reveal')].filter(e=>!e.classList.contains('in')).length);
const depth=await p.evaluate(()=>getComputedStyle(document.body).getPropertyValue('--depth'));
const has=await p.evaluate(()=>({cursor:!!document.querySelector('.cur-ret'),ambient:!!document.querySelector('.ambient'),cut:!!document.querySelector('.crt-cut')}));
// ambient drawing? sample a margin pixel over a couple frames
await p.mouse.move(640,400); await p.waitForTimeout(300);
await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(800);
await p.screenshot({path:'refs/breathe-hero.png'});
// world crossing: click, grab mid, then verify swap
const before=await p.evaluate(()=>document.documentElement.getAttribute('data-theme'));
await p.click('#themeToggle');
await p.waitForTimeout(230);
await p.screenshot({path:'refs/breathe-cross.png'});   // mid CRT cut
await p.waitForTimeout(500);
const after=await p.evaluate(()=>document.documentElement.getAttribute('data-theme'));
await p.screenshot({path:'refs/breathe-real.png'});
console.log('reveal stuck(hidden):',stuck,'| --depth at bottom:',depth.trim());
console.log('elements:',JSON.stringify(has));
console.log('world cross:',before,'→',after);
console.log('errors:',errs.length?errs:'none');
await b.close();
