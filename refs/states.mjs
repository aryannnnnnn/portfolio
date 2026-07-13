import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1280,height:820}});
p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(700);

async function ctxItems(){ // fire contextmenu, return items (or 'native' if our menu not shown)
  await p.evaluate(()=>document.querySelector('.ctx').classList.remove('show'));
  await p.evaluate(()=>dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:400,clientY:400})));
  await p.waitForTimeout(80);
  return p.evaluate(()=>{const m=document.querySelector('.ctx'); if(!m.classList.contains('show'))return 'native(no custom menu)'; return [...m.querySelectorAll('.ctx-item')].map(i=>i.querySelector('span').textContent);});
}
const consoleVis=()=>p.evaluate(()=>{const c=document.querySelector('.console');return getComputedStyle(c).display!=='none';});

console.log('WIRED  console visible:', await consoleVis());
console.log('WIRED  menu:', JSON.stringify(await ctxItems()));
// switch to real
await p.evaluate(()=>window.applyWorld('real')); await p.waitForTimeout(200);
console.log('REAL   console visible:', await consoleVis());
console.log('REAL   menu:', JSON.stringify(await ctxItems()));
// back to wired + plain mode
await p.evaluate(()=>window.applyWorld('wired'));
await p.click('#plainToggle'); await p.waitForTimeout(200);
console.log('PLAIN  console visible:', await consoleVis());
console.log('PLAIN  menu:', JSON.stringify(await ctxItems()));
console.log('errors:',errs.length?errs:'none');
await b.close();
