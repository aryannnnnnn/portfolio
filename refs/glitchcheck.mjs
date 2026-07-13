import { chromium } from 'playwright';
const url = 'file://' + process.cwd() + '/index.html';
const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport:{width:1440,height:820} });
await p.goto(url,{waitUntil:'domcontentloaded'});
await p.evaluate(()=>{try{localStorage.setItem('booted','1')}catch(e){}});
await p.reload({waitUntil:'domcontentloaded'});
await p.waitForTimeout(600);

async function hoverProbe(){
  const link = p.locator('a[data-scramble]').first();
  await link.hover();
  await p.waitForTimeout(60);                    // mid-scramble window
  return await link.evaluate(el => el.querySelectorAll('.gx').length);
}
// wired
const wiredGx = await hoverProbe();
// switch to real
await p.click('#themeToggle'); await p.waitForTimeout(300);
await p.mouse.move(10,10);
const realGx = await hoverProbe();
console.log('wired hover gx (expect >0):', wiredGx, '| real hover gx (expect 0):', realGx);
await b.close();
