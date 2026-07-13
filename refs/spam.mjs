import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1240,height:820}});
p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.clear()}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.keyboard.press('Enter'); await p.waitForTimeout(700);
const naviCount=()=>p.evaluate(()=>document.querySelectorAll('#consoleOut .navi').length);
const afterGreet=await naviCount();
// rapid scroll through everything within a few seconds
await p.evaluate(async()=>{ for(const y of [900,1800,2700,3600,4200]){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,250));} });
await p.waitForTimeout(600);
const afterScroll=await naviCount();
// quiet toggle then more scrolling -> should add nothing
await p.click('#motionToggle');
await p.evaluate(async()=>{ for(const y of [0,2000,4000]){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,250));} });
await p.waitForTimeout(600);
const afterQuiet=await naviCount();
const sample=await p.evaluate(()=>[...document.querySelectorAll('#consoleOut .navi')].map(n=>n.textContent));
console.log('navi lines — after greet:',afterGreet,'| after rapid scroll:',afterScroll,'| after quiet+scroll:',afterQuiet);
console.log('lines:', JSON.stringify(sample));
console.log('errors:', errs.length?errs:'none');
await b.close();
