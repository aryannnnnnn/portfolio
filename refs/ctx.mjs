import { chromium } from 'playwright';
const url='http://localhost:8791/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist']});
const errs=[]; const p=await b.newPage({viewport:{width:1280,height:820}});
p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text());});
await p.goto(url,{waitUntil:'networkidle'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'networkidle'});
await p.waitForTimeout(1000);
// select the bio text (to show ::selection color)
await p.evaluate(()=>{const el=document.querySelector('.bio');const r=document.createRange();r.selectNodeContents(el);getSelection().removeAllRanges();getSelection().addRange(r);});
// right-click near center
await p.mouse.move(430,470);
await p.mouse.click(430,470,{button:'right'});
await p.waitForTimeout(250);
const menuShown=await p.evaluate(()=>document.querySelector('.ctx').classList.contains('show'));
const itemCount=await p.evaluate(()=>document.querySelectorAll('.ctx .ctx-item').length);
const copyEnabled=await p.evaluate(()=>!document.querySelector('.ctx .ctx-item').getAttribute('aria-disabled'));
const selBg=await p.evaluate(()=>{const s=getComputedStyle(document.documentElement).getPropertyValue('--accent');return s.trim();});
await p.screenshot({path:'refs/ctx-menu.png'});
// shift+contextmenu should NOT show our menu (native fallback)
await p.evaluate(()=>document.querySelector('.ctx').classList.remove('show'));
await p.evaluate(()=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,shiftKey:true,clientX:400,clientY:400});const d=window.getEventListeners;dispatchEvent(e);});
await p.waitForTimeout(150);
const shiftShown=await p.evaluate(()=>document.querySelector('.ctx').classList.contains('show'));
console.log('menu shown:',menuShown,'| items:',itemCount,'| copy enabled(sel):',copyEnabled,'| --accent:',selBg);
console.log('shift-bypass (menu stays hidden):',!shiftShown);
console.log('errors:',errs.length?errs:'none');
await b.close();
