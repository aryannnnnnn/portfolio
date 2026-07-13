import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport:{width:1440,height:760} });
await p.goto(url,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(1600);
await p.screenshot({ path:'refs/z-hero-light.png' });   // viewport, not fullPage
const px = await p.evaluate(()=>{const c=document.getElementById('gl');const gl=c.getContext('webgl');const a=new Uint8Array(4);gl.readPixels(c.width>>1,c.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);return [...a];});
await p.click('#themeToggle'); await p.waitForTimeout(800);
await p.screenshot({ path:'refs/z-hero-dark.png' });
console.log('center px:', JSON.stringify(px));
await b.close();
