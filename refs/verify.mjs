import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const browser = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const errs = [];
function hook(p){ p.on('console',m=>{if(m.type()==='error')errs.push(m.text());}); p.on('pageerror',e=>errs.push('PAGEERR '+e.message)); return p; }

// boot (fresh)
const d = hook(await browser.newPage({ viewport:{width:1440,height:820} }));
await d.goto(url,{waitUntil:'domcontentloaded'});
await d.waitForTimeout(900);
await d.screenshot({ path:'refs/w-boot.png' });
await d.keyboard.press('Enter');
await d.waitForTimeout(2200);                       // let name decode finish
await d.evaluate(()=>window.scrollTo(0,0));
await d.screenshot({ path:'refs/w-hero.png' });     // viewport, wired
const px = await d.evaluate(()=>{const c=document.getElementById('gl');const g=c.getContext('webgl');const a=new Uint8Array(4);g.readPixels(c.width>>1,c.height>>1,1,1,g.RGBA,g.UNSIGNED_BYTE,a);return[...a];});

// real world
await d.click('#themeToggle'); await d.waitForTimeout(700);
await d.screenshot({ path:'refs/w-real.png' });
await d.click('#themeToggle'); await d.waitForTimeout(400);

// full page (trigger + settle decodes)
await d.evaluate(async()=>{ for(let y=0;y<document.body.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,120));} window.scrollTo(0,0); });
await d.waitForTimeout(1200);
await d.screenshot({ path:'refs/w-full.png', fullPage:true });

// console persona
await d.fill('#consoleInput','who'); await d.press('#consoleInput','Enter');
await d.fill('#consoleInput','projects'); await d.press('#consoleInput','Enter');
await d.waitForTimeout(400);

// mobile
const m = hook(await browser.newPage({ viewport:{width:390,height:844} }));
await m.goto(url,{waitUntil:'domcontentloaded'});
await m.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await m.reload({waitUntil:'domcontentloaded'});
await m.waitForTimeout(1400);
await m.screenshot({ path:'refs/w-mobile.png', fullPage:true });

console.log('core px:', JSON.stringify(px));
console.log('errors:', errs.length?errs:'none');
await browser.close();
