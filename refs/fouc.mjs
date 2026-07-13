import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport:{width:900,height:600} });
await p.goto(url,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1');localStorage.setItem('world','real')}catch(e){}});
// reload; read theme + bg as early as possible
await p.reload({waitUntil:'commit'});
const early = await p.evaluate(()=>({
  theme: document.documentElement.getAttribute('data-theme'),
  bg: getComputedStyle(document.body).backgroundColor
})).catch(()=>({theme:'(too early)',bg:''}));
console.log('at commit:', JSON.stringify(early));
await b.close();
